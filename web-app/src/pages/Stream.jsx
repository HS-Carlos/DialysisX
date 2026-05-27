import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as signalR from '@microsoft/signalr'
import MuxPlayer from '@mux/mux-player-react'

// --- HELPER FUNCTIONS ---

function getUserIdFromToken(token) {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4))
        return JSON.parse(atob(base64 + pad)).sub ?? ''
    } catch {
        return ''
    }
}

function getRankSuffix(rank) {
    if (rank % 10 === 1 && rank % 100 !== 11) return 'st';
    if (rank % 10 === 2 && rank % 100 !== 12) return 'nd';
    if (rank % 10 === 3 && rank % 100 !== 13) return 'rd';
    return 'th';
}

function getRankStyles(rank) {
    switch(rank) {
        case 1: return { bg: '#FFDF00', color: '#000', label: 'LEADER' };
        case 2: return { bg: '#C0C0C0', color: '#000', label: 'CHASING' };
        case 3: return { bg: '#CD7F32', color: '#fff', label: 'PELOTON' };
        default: return { bg: '#222', color: '#fff', label: 'PELOTON' };
    }
}


// --- MAIN COMPONENT ---

function Stream() {
    const navigate = useNavigate()
    const playerRef = useRef(null)

    const handleLogout = () => {
        // The useEffect cleanup will stop the SignalR connection on unmount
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
        pointerEvents: 'auto'
    }

    // Core States
    const [session, setSession] = useState(null) 
    const [currentSpeed, setCurrentSpeed] = useState(0)
    const [playbackRate, setPlaybackRate] = useState(1)

    // Pre-calculate average speed for the video
    const videoDuration = session?.duration || 1; // seconds
    const videoDistance = session?.distance || 20; // km

    // Store average speed in a ref so SignalR always reads the latest value
    const averageSpeedRef = useRef(videoDistance / (videoDuration/3600)); // km/h

    useEffect(() => {
        if (session) {
            // session.duration / 3600 converts seconds to hours
            averageSpeedRef.current = Math.round(session.distance / (session.duration / 3600));
            console.log("Video Duration (s):", session.duration, "Video Distance (km):", session.distance, "Average Speed (km/h):", averageSpeedRef.current);
        }
    }, [session]);
    
    // Multiplayer States
    const [allTimestamps, setAllTimestamps] = useState({})
    const [playerNames, setPlayerNames] = useState({})
    const [isFinished, setIsFinished] = useState(false)

    // Current User Info
    const token = sessionStorage.getItem('token') ?? ''
    const username = sessionStorage.getItem('username') ?? ''
    const userId = getUserIdFromToken(token)

    // Fetch Lobby Data
    const fetchActiveSession = async () => {
        try {
            const response = await fetch('/lobby/active', {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            if (response.ok) {
                const data = await response.json()
                if (data && data.playbackId && data.gameId) {
                    return { 
                        playbackId: data.playbackId, 
                        gameId: data.gameId,
                        duration: data.duration, 
                        distance: data.distance
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching active session:', error)
        }
        return null
    }

    // SignalR Initialization
    useEffect(() => {
        let connection = null
        let pollingInterval = null 
        let timestampInterval = null 

        const initializeFlow = async () => {
            // Register ourselves in the names dictionary
            setPlayerNames(prev => ({ ...prev, [userId]: username }))

            const activeSession = await fetchActiveSession()
            if (activeSession) {
                setSession(activeSession)
            }

            connection = new signalR.HubConnectionBuilder()
                .withUrl('/gamehub', { accessTokenFactory: () => token })
                .withAutomaticReconnect()
                .build()

            // 1. SPEED LISTENER
            connection.on('UpdatePlaybackSpeed', (videoPlayrate) => {
                const speed = (videoPlayrate * averageSpeedRef.current).toFixed(1);
                setCurrentSpeed(speed);
                setPlaybackRate(videoPlayrate);
                console.log("Speed {km/h}:", speed, "Playback Rate:", videoPlayrate);
            });

            // 2. MULTIPLAYER TIMESTAMPS LISTENER
            connection.on('UpdateTimestamps', (timestamps) => {
                setAllTimestamps(timestamps);
            });

            // 3. NEW USER JOINED LISTENER (To grab their names for the leaderboard)
            connection.on('UserJoined', (joinedUserId, joinedUserName) => {
                setPlayerNames(prev => ({ ...prev, [joinedUserId]: joinedUserName }));
            });

            // 4. END GAME LISTENER
            connection.on('GameFinished', (finishedGameId) => {
                setIsFinished(true);
            });

            try {
                await connection.start()
                console.log("Connected to GameHub.")
            } catch (err) {
                console.error("SignalR Connection Error:", err)
                return
            }

            const tryJoinActiveGame = async () => {
                const sessionToJoin = activeSession || await fetchActiveSession()
                
                if (sessionToJoin) {
                    setSession(sessionToJoin) 
                    
                    if (connection.state === signalR.HubConnectionState.Connected) {
                        try {
                            await connection.invoke('JoinGame', sessionToJoin.gameId, userId, username, 'browser')
                            
                            // Send our video timestamp to the server every 2 seconds
                            if (!timestampInterval) {
                                timestampInterval = setInterval(() => {
                                    if (playerRef.current && connection.state === signalR.HubConnectionState.Connected) {
                                        const currentTime = Math.floor(playerRef.current.currentTime || 0);
                                        connection.invoke('UpdateVideoTimestamp', sessionToJoin.gameId, userId, currentTime, 'browser')
                                            .catch(err => console.error("Timestamp send error:", err));
                                    }
                                }, 500);
                            }
                        } catch (err) {
                            console.error("Failed to join game:", err)
                        }
                    }
                    return true 
                }
                return false
            }

            const foundOnLoad = await tryJoinActiveGame()

            if (!foundOnLoad) {
                pollingInterval = setInterval(async () => {
                    const foundNow = await tryJoinActiveGame()
                    if (foundNow) {
                        clearInterval(pollingInterval)
                    }
                }, 1500)
            }
        }

        initializeFlow()

        return () => {
            if (pollingInterval) clearInterval(pollingInterval)
            if (timestampInterval) clearInterval(timestampInterval)
            if (connection) connection.stop()
        }
    }, [])


    // --- DERIVED MULTIPLAYER DATA ---

    // Convert the raw timestamps dictionary into a sorted array of players
    const rankedPlayers = Object.entries(allTimestamps)
        .sort((a, b) => b[1] - a[1])
        .map(([id, time], index) => {
            const progress = Math.max(0, Math.min(100, (time / videoDuration) * 100));
            return {
                id,
                rank: index + 1,
                time,
                progress,
                name: playerNames[id] || `Player ${id.substring(0, 4)}`,
                isMe: id === userId
            }
        });

    // Find our own stats
    const myData = rankedPlayers.find(p => p.isMe);
    const racePosition = myData ? myData.rank : 1;
    const progressPercentage = myData ? myData.progress : 0;
    const rankStyle = getRankStyles(racePosition);


    // --- RENDERING ---

    if (!session) {
        return (
            <section style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#000', color: '#fff', gap: '1.5rem' }}>
                <p>Waiting for the race coordinator to assign a stage...</p>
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
            
            {/* Player Container */}
            <div style={{ width: '100%', height: '100%', pointerEvents: 'none' }}>
                <MuxPlayer
                    ref={playerRef}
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
                        '--controls': 'none',
                        opacity: isFinished ? 0.3 : 1
                    }}
                />
            </div>

            {/* UI Overlay - Classic Sports Broadcast Style */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%', 
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between', 
                pointerEvents: 'none',
                fontFamily: '"Trebuchet MS", "Lucida Sans Unicode", "Lucida Grande", "Lucida Sans", Arial, sans-serif'
            }}>
                
                {/* Top Section: Ranking & Leaderboard */}
                <div style={{ padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    
                    {/* Current Position Badge */}
                    <div style={{
                        background: rankStyle.bg,
                        color: rankStyle.color,
                        padding: '10px 20px',
                        border: '3px solid #fff',
                        borderRadius: '4px',
                        boxShadow: '4px 4px 0px rgba(0,0,0,0.8)',
                        display: 'inline-block',
                        textAlign: 'center',
                        minWidth: '120px'
                    }}>
                        <div style={{ 
                            fontSize: '0.9rem', 
                            fontWeight: 'bold', 
                            textTransform: 'uppercase', 
                            letterSpacing: '2px',
                            borderBottom: `1px solid ${rankStyle.color}`,
                            paddingBottom: '4px',
                            marginBottom: '4px'
                        }}>
                            {rankStyle.label}
                        </div>
                        <div style={{ fontSize: '3.5rem', fontWeight: '900', lineHeight: '1' }}>
                            {racePosition}
                            <span style={{fontSize: '1.5rem', verticalAlign: 'top'}}>{getRankSuffix(racePosition)}</span>
                        </div>
                    </div>

                    {/* TOP RIGHT: Leaderboard + Logout */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                        <button onClick={handleLogout} style={logoutButtonStyle}>Logout</button>
                        {rankedPlayers.length > 0 && (
                            <div style={{
                                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                                border: '2px solid #444',
                                borderRadius: '8px',
                                padding: '15px 20px',
                                minWidth: '220px',
                                color: 'white',
                                boxShadow: '4px 4px 0px rgba(0,0,0,0.6)'
                            }}>
                                <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', color: '#FFDF00', borderBottom: '1px solid #555', paddingBottom: '5px', textTransform: 'uppercase' }}>
                                    Live Standings
                                </h3>
                                {rankedPlayers.slice(0, 5).map(p => (
                                    <div key={p.id} style={{
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        margin: '6px 0',
                                        fontSize: '1.1rem',
                                        color: p.isMe ? '#FFDF00' : '#ddd', 
                                        fontWeight: p.isMe ? 'bold' : 'normal'
                                    }}>
                                        <span>#{p.rank} {p.name}</span>
                                        <span>{Math.floor(p.time)}s</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Bar: Progress Road and Speedometer */}
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '30px', 
                    width: '100%',
                    backgroundColor: 'rgba(20, 20, 20, 0.95)', 
                    borderTop: '6px solid #FFDF00', 
                    padding: '15px 30px',
                    boxSizing: 'border-box'
                }}>
                    
                    {/* The Track (Progress Bar) */}
                    <div style={{ 
                        flexGrow: 1, 
                        position: 'relative', 
                        height: '50px', 
                        display: 'flex', 
                        alignItems: 'center' 
                    }}>
                        {/* Asphalt Road */}
                        <div style={{ 
                            width: '100%', 
                            height: '12px', 
                            backgroundColor: '#444', 
                            position: 'relative',
                            borderTop: '2px solid #222',
                            borderBottom: '2px solid #222'
                        }}>
                            {/* Dashed Center Line */}
                            <div style={{ 
                                width: '100%', 
                                height: '2px', 
                                position: 'absolute', 
                                top: '3px', 
                                backgroundImage: 'repeating-linear-gradient(90deg, #fff, #fff 15px, transparent 15px, transparent 30px)' 
                            }} />
                        </div>

                        {/* Finish Line Checkers */}
                        <div style={{ 
                            position: 'absolute', 
                            right: 0, 
                            height: '24px', 
                            width: '12px', 
                            backgroundImage: 'repeating-conic-gradient(#000 0% 25%, #fff 0% 50%)',
                            backgroundSize: '6px 6px',
                            border: '2px solid #000' 
                        }} />

                        {/* MULTIPLAYER TELEMETRY MARKERS */}
                        {rankedPlayers.map(p => (
                            <div key={p.id} style={{
                                position: 'absolute',
                                left: `${p.progress}%`,
                                transform: 'translateX(-50%)',
                                bottom: '13px', 
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                transition: 'left 0.5s ease-out',
                                zIndex: p.isMe ? 20 : 10,
                                opacity: p.isMe ? 1 : 0.85
                            }}>
                                {/* Floating Nametag */}
                                <div style={{
                                    fontSize: '0.65rem',
                                    backgroundColor: p.isMe ? '#FFDF00' : 'rgba(0,0,0,0.8)',
                                    color: p.isMe ? '#000' : '#fff',
                                    padding: '3px 8px',
                                    borderRadius: '4px',
                                    whiteSpace: 'nowrap',
                                    fontWeight: 'bold',
                                    marginBottom: '6px',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                    border: p.isMe ? '2px solid #000' : '1px solid #555'
                                }}>
                                    {p.isMe ? 'YOU' : p.name}
                                </div>
                                
                                {/* Sleek Telemetry Dot */}
                                <div style={{
                                    width: p.isMe ? '24px' : '16px',
                                    height: p.isMe ? '24px' : '16px',
                                    backgroundColor: p.isMe ? '#FFDF00' : '#E0E0E0',
                                    border: p.isMe ? '4px solid #111' : '3px solid #333',
                                    borderRadius: '50%',
                                    boxShadow: p.isMe ? '0 0 12px #FFDF00, 2px 2px 6px rgba(0,0,0,0.8)' : '2px 2px 4px rgba(0,0,0,0.8)'
                                }} />
                            </div>
                        ))}
                    </div>

                    {/* Speedometer Box */}
                    <div style={{ 
                        backgroundColor: '#E8E8E8',
                        color: '#000',
                        padding: '10px 20px',
                        border: '4px solid #111',
                        borderRadius: '6px',
                        minWidth: '150px',
                        textAlign: 'right',
                        boxShadow: 'inset 3px 3px 0px rgba(0,0,0,0.1), 4px 4px 0px rgba(0,0,0,0.8)'
                    }}>
                        <div style={{ 
                            fontSize: '0.8rem', 
                            fontWeight: 'bold', 
                            textTransform: 'uppercase', 
                            color: '#444',
                            letterSpacing: '1px'
                        }}>
                            Current Speed
                        </div>
                        <div style={{ 
                            fontSize: '2.5rem', 
                            fontWeight: '900', 
                            fontFamily: 'monospace',
                            color: '#b30000' 
                        }}>
                            {currentSpeed} <span style={{ fontSize: '1.2rem', color: '#111' }}>km/h</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- END GAME OVERLAY --- */}
            {isFinished && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.85)',
                    zIndex: 100,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontFamily: '"Trebuchet MS", sans-serif'
                }}>
                    <h1 style={{fontSize: '4.5rem', color: '#FFDF00', marginBottom: '5px', textShadow: '4px 4px 0px rgba(0,0,0,0.8)'}}>RACE FINISHED</h1>
                    <h2 style={{fontSize: '1.5rem', color: '#ccc', marginBottom: '40px', textTransform: 'uppercase', letterSpacing: '4px'}}>Final Standings</h2>
                    
                    <div style={{ 
                        backgroundColor: '#111', 
                        padding: '30px', 
                        borderRadius: '10px', 
                        width: '500px', 
                        border: '3px solid #333',
                        boxShadow: '0px 10px 30px rgba(0,0,0,0.8)'
                    }}>
                        {rankedPlayers.map(p => (
                            <div key={p.id} style={{
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                fontSize: '1.5rem', 
                                padding: '15px 10px', 
                                borderBottom: '1px solid #333',
                                color: p.isMe ? '#FFDF00' : 'white', 
                                fontWeight: p.isMe ? 'bold' : 'normal',
                                backgroundColor: p.isMe ? 'rgba(255, 223, 0, 0.1)' : 'transparent',
                                borderRadius: '4px'
                            }}>
                                <span>#{p.rank} <span style={{marginLeft: '15px'}}>{p.name} {p.isMe ? '(You)' : ''}</span></span>
                                <span>{Math.floor(p.time / 60)}:{(Math.floor(p.time) % 60).toString().padStart(2, '0')}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
        </section>
    )
}

export default Stream
