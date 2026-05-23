import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as signalR from '@microsoft/signalr'
import MuxPlayer from '@mux/mux-player-react'

function getUserIdFromToken(token) {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4))
        return JSON.parse(atob(base64 + pad)).sub ?? ''
    } catch {
        return ''
    }
}

function Stream() {
    const navigate = useNavigate()
    const playerRef = useRef(null)
    const hubConnRef = useRef(null)
    const lastSentTime = useRef(0)

    const handleLogout = () => {
        if (hubConnRef.current) hubConnRef.current.stop()
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('username')
        navigate('/login')
    }

    const logoutButtonStyle = {
        background: 'rgba(0,0,0,0.45)',
        border: '1px solid rgba(255,255,255,0.4)',
        color: 'white',
        fontSize: '0.9rem',
        padding: '0.4rem 1rem',
        borderRadius: '2rem',
        cursor: 'pointer',
    }

    // Wait for the server to assign a game and video
    const [session, setSession] = useState(null) // { gameId: string, playbackId: string }

    // Telemetry states
    const [racePosition, setRacePosition] = useState(1)
    const [progressPercentage, setProgressPercentage] = useState(0)
    const [currentSpeed, setCurrentSpeed] = useState(0)

    // Helper to fetch the active session from the API
    const fetchActiveSession = async () => {
        try {
            const token = sessionStorage.getItem('token')
            const response = await fetch('/lobby/active', {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            if (response.ok) {
                const data = await response.json()
                if (data && data.playbackId && data.gameId) {
                    return { playbackId: data.playbackId, gameId: data.gameId }
                }
            }
        } catch (error) {
            console.error('Error fetching active session:', error)
        }
        return null
    }

    useEffect(() => {
        const token = sessionStorage.getItem('token') ?? ''
        const username = sessionStorage.getItem('username') ?? ''
        const userId = getUserIdFromToken(token)

        const initializeFlow = async () => {
            // First: Check if a game is ALREADY running
            const activeSession = await fetchActiveSession()
            if (activeSession) {
                setSession(activeSession)
            }

            // Second: Connect to SignalR
            const connection = new signalR.HubConnectionBuilder()
                .withUrl('/gamehub', { accessTokenFactory: () => token })
                .withAutomaticReconnect()
                .build()
                
            hubConnRef.current = connection

            // Update local state and map speed values to playback rate (Assuming ~20km/h is 1x speed)
            connection.on('UpdatePlaybackSpeed', (speed) => {
                if (playerRef.current) {
                    playerRef.current.playbackRate = Math.max(0.25, Math.min(2.0, speed / 20))
                }
                setCurrentSpeed(Math.round(speed))
            })

            // Backend sends dictionary of all current timestamps. Calculate position vs others
            connection.on('UpdateTimestamps', (timestamps) => {
                const myTime = timestamps[userId] || 0
                let rank = 1
                for (const uid in timestamps) {
                    if (timestamps[uid] > myTime) {
                        rank++
                    }
                }
                setRacePosition(rank)
            })

            // When the lobby owner clicks Start Game
            connection.on('GameStarted', async (gameId) => {
                console.log(`GameStarted event received for gameId: ${gameId}. Fetching video info...`)
                const newSession = await fetchActiveSession()
                if (newSession) {
                    setSession(newSession)
                    connection.invoke('JoinGame', newSession.gameId, userId, username, 'browser').catch(console.error)
                }
            })

            // Cleanup when game finishes
            connection.on('GameFinished', (gameId) => {
                console.log(`Game ${gameId} has finished!`)
            })

            await connection.start()
                .then(() => {
                    console.log("Connected to GameHub.")
                    if (activeSession) {
                        connection.invoke('JoinGame', activeSession.gameId, userId, username, 'browser').catch(console.error)
                    }
                })
                .catch(console.error)
        }

        initializeFlow()

        return () => {
            if (hubConnRef.current) {
                hubConnRef.current.stop()
            }
        }
    }, [])

    if (!session) {
        return (
            <section style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#000', color: '#fff', gap: '1.5rem' }}>
                <p>Waiting for the coordinator to assign a session...</p>
                <button onClick={handleLogout} style={logoutButtonStyle}>Logout</button>
            </section>
        )
    }

    return (
        <section style={{ 
            width: '100vw', 
            height: '100vh', 
            overflow: 'hidden', 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            backgroundColor: '#000' 
        }}>
            
            <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
                <MuxPlayer
                    ref={playerRef}
                    playbackId={session.playbackId}
                    streamType="on-demand"
                    autoPlay
                    muted
                    nohotkeys={true}
                    onTimeUpdate={(e) => {
                        const currentTime = e.target.currentTime;
                        const duration = e.target.duration;
                        
                        // Update UI bar based on total completion automatically
                        if (duration) {
                            setProgressPercentage((currentTime / duration) * 100);
                        }
                        
                        // Broadcast timestamp roughly every 2 seconds to the rest of the players
                        const currentSec = Math.floor(currentTime);
                        if (currentSec !== lastSentTime.current && currentSec % 2 === 0) {
                            lastSentTime.current = currentSec;
                            const userId = getUserIdFromToken(sessionStorage.getItem('token'));
                            
                            if (hubConnRef.current?.state === signalR.HubConnectionState.Connected) {
                                hubConnRef.current.invoke('UpdateVideoTimestamp', session.gameId, userId, currentSec, 'browser').catch(console.error);
                            }
                        }
                    }}
                    style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        '--controls': 'none' 
                    }}
                />
            </div>

            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                padding: '30px',
                boxSizing: 'border-box',
                zIndex: 10,
                color: 'white',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                pointerEvents: 'none'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', textShadow: '2px 2px 4px rgba(0,0,0,0.7)' }}>
                        P{racePosition}
                    </div>
                    <button onClick={handleLogout} style={{ ...logoutButtonStyle, pointerEvents: 'auto' }}>
                        Logout
                    </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', width: '100%' }}>
                    
                    <div style={{ 
                        flexGrow: 1, 
                        height: '6px', 
                        backgroundColor: 'rgba(255, 255, 255, 0.4)', 
                        position: 'relative',
                        borderRadius: '3px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.5)'
                    }}>
                        <div style={{
                            width: '16px',
                            height: '16px',
                            backgroundColor: 'white',
                            borderRadius: '50%',
                            position: 'absolute',
                            top: '50%',
                            left: `${progressPercentage}%`,
                            transform: 'translate(-50%, -50%)',
                            transition: 'left 0.2s linear',
                            boxShadow: '0 0 8px rgba(255,255,255,0.8)'
                        }} />
                    </div>

                    <div style={{ fontSize: '1.5rem', fontWeight: '600', textShadow: '1px 1px 3px rgba(0,0,0,0.7)', whiteSpace: 'nowrap' }}>
                        {currentSpeed} km/h
                    </div>
                </div>
            </div>
            
        </section>
    )
}

export default Stream