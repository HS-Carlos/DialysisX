import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import * as signalR from '@microsoft/signalr'
import MuxPlayer from '@mux/mux-player-react'
import useVideoSelection from '../hooks/useVideoSelection'

const BASE_SPEED_KMH = 15

function Stream() {
    const playbackId = useVideoSelection()
    const playerRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (!playbackId) return

        const token = sessionStorage.getItem('token')
        const username = sessionStorage.getItem('username')

        const connection = new signalR.HubConnectionBuilder()
            .withUrl('/gamehub', { accessTokenFactory: () => token ?? '' })
            .withAutomaticReconnect()
            .build()

        connection.on('ReceiveSessionState', (playerStates) => {
            const me = playerStates.find(p => p.userId === username)
            if (me && playerRef.current) {
                const rate = Math.max(0.25, Math.min(2.0, me.speed / BASE_SPEED_KMH))
                playerRef.current.playbackRate = rate
            }
        })

        connection.start()
            .then(() => connection.invoke('JoinSession', playbackId))
            .catch(console.error)

        return () => {
            connection.invoke('LeaveSession', playbackId).catch(() => {})
            connection.stop()
        }
    }, [playbackId])

    if (!playbackId) {
        return (
            <section>
                <h2>Stream</h2>
                <p>Waiting for session to start...</p>
            </section>
        )
    }

    return (
        <section>
            <h2>Stream</h2>
            <MuxPlayer
                ref={playerRef}
                playbackId={playbackId}
                streamType="on-demand"
                autoPlay
                muted
                controls
                style={{ width: '100%', maxWidth: 960, aspectRatio: '16 / 9' }}
            />
            <button
                onClick={() => navigate(`/leaderboard?sessionId=${encodeURIComponent(playbackId)}`)}
                style={{ marginTop: '1rem', padding: '0.5rem 1.2rem', cursor: 'pointer' }}
            >
                View Leaderboard
            </button>
        </section>
    )
}

export default Stream