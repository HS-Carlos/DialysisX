import { useEffect, useRef, useState } from 'react'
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
    const playerRef = useRef(null)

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

        let connection = null
        let pollingInterval = null // <-- Add this to track the interval

        const initializeFlow = async () => {
            // First: Check if a game is ALREADY running
            const activeSession = await fetchActiveSession()
            if (activeSession) {
                setSession(activeSession)
            }

            // Second: Connect to SignalR to listen for real-time events
            connection = new signalR.HubConnectionBuilder()
                .withUrl('/gamehub', { accessTokenFactory: () => token })
                .withAutomaticReconnect()
                .build()

            // Handle speed updates (sent from mobile via coordinator)
            connection.on('UpdatePlaybackSpeed', (speed) => {
                if (playerRef.current) {
                    playerRef.current.playbackRate = Math.max(0.25, Math.min(2.0, speed))
                }
            })

            // Telemetry formatting
            connection.on('UpdateTelemetry', (data) => {
                if (data.position !== undefined) setRacePosition(data.position)
                if (data.progress !== undefined) setProgressPercentage(Math.max(0, Math.min(100, data.progress)))
                if (data.speedKmH !== undefined) setCurrentSpeed(data.speedKmH)
            })

            // When the lobby owner clicks Start Game
            connection.on('GameStarted', async (gameId) => {
                console.log(`GameStarted event received for gameId: ${gameId}. Fetching video info...`)
                // The Hub only gives us the gameId. Fetch the playbackId from the backend.
                const newSession = await fetchActiveSession()
                if (newSession) {
                    setSession(newSession)
                    // Now that we have the session UI active, join the SignalR game group
                    connection.invoke('JoinGame', newSession.gameId, userId, username, 'browser').catch(console.error)
                }
            })

            await connection.start()
                .then(() => console.log("Connected to GameHub."))
                .catch(console.error)

            // Create a small helper function trying to join the active session
            const tryJoinActiveGame = async () => {
                const activeSession = await fetchActiveSession()
                if (activeSession) {
                    setSession(activeSession) // This automatically updates the screen UI
                    // Now that we know the ID, join the specific game chat group
                    if (connection.state === signalR.HubConnectionState.Connected) {
                        connection.invoke('JoinGame', activeSession.gameId, userId, username, 'browser').catch(console.error)
                    }
                    return true 
                }
                return false
            }

            // Fire it once instantly 
            const foundOnLoad = await tryJoinActiveGame()

            // If not found yet, start checking the backend every 3 seconds
            if (!foundOnLoad) {
                pollingInterval = setInterval(async () => {
                    const foundNow = await tryJoinActiveGame()
                    if (foundNow) {
                        // Game started! Clear the interval so we stop asking
                        clearInterval(pollingInterval)
                    }
                }, 1500)
            }
        }

        initializeFlow()

        // Important: cleanup the interval and connection if the user leaves the page early
        return () => {
            if (pollingInterval) clearInterval(pollingInterval)
            if (connection) connection.stop()
        }
    }, [])

    if (!session) {
        return (
            <section style={{ padding: '2rem', display: 'flex', justifyContent: 'center', height: '100vh', backgroundColor: '#000', color: '#fff' }}>
                <p>Waiting for the coordinator to assign a session...</p>
            </section>
        )
    }

    return (
        <section style={{ 
            width: '100vw', 
            height: '100vh', 
            overflow: 'hidden', 
            position: 'absolute', // Ensures it covers the entire window
            top: 0, 
            left: 0, 
            backgroundColor: '#000' 
        }}>
            
            {/* Player Container: Takes full screen, pointer-events: none to ignore all touches/clicks */}
            <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
                <MuxPlayer
                    ref={playerRef}
                    playbackId={session.playbackId}
                    streamType="on-demand"
                    autoPlay
                    muted
                    nohotkeys={true}
                    style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        '--controls': 'none' 
                    }}
                />
            </div>

            {/* UI Overlay */}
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
                {/* Current Position */}
                <div style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '10px', textShadow: '2px 2px 4px rgba(0,0,0,0.7)' }}>
                    {racePosition}
                </div>

                {/* Progress Bar and Speed Indicator */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', width: '100%' }}>
                    
                    {/* Progress Bar */}
                    <div style={{ 
                        flexGrow: 1, 
                        height: '6px', 
                        backgroundColor: 'rgba(255, 255, 255, 0.4)', 
                        position: 'relative',
                        borderRadius: '3px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.5)'
                    }}>
                        {/* Progress Point */}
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

                    {/* Speed Indicator */}
                    <div style={{ fontSize: '1.5rem', fontWeight: '600', textShadow: '1px 1px 3px rgba(0,0,0,0.7)' }}>
                        {currentSpeed} km/h
                    </div>
                </div>
            </div>
            
        </section>
    )
}

export default Stream