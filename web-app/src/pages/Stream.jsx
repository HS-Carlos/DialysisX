import { useEffect, useState } from 'react'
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
    // Wait for the server to assign a game and video
    const [session, setSession] = useState(null) // { gameId: string, playbackId: string }

    // Telemetry and Player states
    const [racePosition, setRacePosition] = useState(1)
    const [progressPercentage, setProgressPercentage] = useState(0)
    const [currentSpeed, setCurrentSpeed] = useState(0)
    
    // Controls the actual video speed
    const [playbackRate, setPlaybackRate] = useState(1)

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
        let pollingInterval = null 

        const initializeFlow = async () => {

            console.log("=====================================");
            console.log("BROWSER USER ID:", userId);
            console.log("BROWSER USERNAME:", username);
            console.log("=====================================");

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

            connection.on('UpdatePlaybackSpeed', (incomingSpeed) => {
                console.log("⚡ SPEED UPDATE RECEIVED FROM HUB:", incomingSpeed)
                
                // 1. The incoming speed is ALREADY km/h! Update the UI directly.
                // Rounding it so you don't get "23.34567 km/h" on screen.
                setCurrentSpeed(Math.round(incomingSpeed));

                // 2. Convert km/h into a video multiplier. 
                // Assuming 25 km/h equals normal 1.0x video speed.
                const videoMultiplier = incomingSpeed / 25.0;

                // 3. Clamp the video speed so it doesn't break the HTML5 player.
                // Even if they pedal at 60km/h, the video won't go faster than 2.0x.
                const clampedRate = Math.max(0.25, Math.min(2.0, videoMultiplier));
                setPlaybackRate(clampedRate);
            });

            try {
                await connection.start()
                console.log("✅ Connected to GameHub.")
            } catch (err) {
                console.error("❌ SignalR Connection Error:", err)
                return
            }

            // Create a small helper function trying to join the active session
            const tryJoinActiveGame = async () => {
                const sessionToJoin = activeSession || await fetchActiveSession()
                
                if (sessionToJoin) {
                    setSession(sessionToJoin) 
                    
                    if (connection.state === signalR.HubConnectionState.Connected) {
                        try {
                            await connection.invoke('JoinGame', sessionToJoin.gameId, userId, username, 'browser')
                            console.log(`🎮 Successfully joined game ${sessionToJoin.gameId} as browser`)
                        } catch (err) {
                            console.error("❌ Failed to join game:", err)
                        }
                    }
                    return true 
                }
                return false
            }

            // Fire it once instantly 
            const foundOnLoad = await tryJoinActiveGame()

            // If not found yet, start checking the backend every 1.5 seconds
            if (!foundOnLoad) {
                console.log("⏳ No active game found. Polling...")
                pollingInterval = setInterval(async () => {
                    const foundNow = await tryJoinActiveGame()
                    if (foundNow) {
                        clearInterval(pollingInterval)
                    }
                }, 1500)
            }
        }

        initializeFlow()

        // Important: cleanup the interval and connection if the user leaves the page early
        return () => {
            if (pollingInterval) clearInterval(pollingInterval)
            if (connection) {
                console.log("🛑 Cleaning up SignalR connection")
                connection.stop()
            }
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
            position: 'absolute', 
            top: 0, 
            left: 0, 
            backgroundColor: '#000' 
        }}>
            
            {/* Player Container */}
            <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
                <MuxPlayer
                    playbackId={session.playbackId}
                    streamType="on-demand"
                    autoPlay
                    muted
                    nohotkeys={true}
                    playbackRate={playbackRate}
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