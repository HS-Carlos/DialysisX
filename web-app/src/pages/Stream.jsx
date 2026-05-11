import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import * as signalR from '@microsoft/signalr'
import MuxPlayer from '@mux/mux-player-react'
import useVideoSelection from '../hooks/useVideoSelection'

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
    const session = useVideoSelection()
    const playerRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        if (!session) return

        const token = sessionStorage.getItem('token') ?? ''
        const username = sessionStorage.getItem('username') ?? ''
        const userId = getUserIdFromToken(token)

        const connection = new signalR.HubConnectionBuilder()
            .withUrl('/gamehub', { accessTokenFactory: () => token })
            .withAutomaticReconnect()
            .build()

        connection.on('UpdatePlaybackSpeed', (speed) => {
            if (playerRef.current) {
                playerRef.current.playbackRate = Math.max(0.25, Math.min(2.0, speed))
            }
        })

        connection.start()
            .then(() => connection.invoke('JoinGame', session.gameId, userId, username, 'browser'))
            .catch(console.error)

        return () => { connection.stop() }
    }, [session?.gameId])

    if (!session) {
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
                playbackId={session.playbackId}
                streamType="on-demand"
                autoPlay
                muted
                controls
                style={{ width: '100%', maxWidth: 960, aspectRatio: '16 / 9' }}
            />
            <button
                onClick={() => navigate(`/leaderboard?sessionId=${encodeURIComponent(session.playbackId)}`)}
                style={{ marginTop: '1rem', padding: '0.5rem 1.2rem', cursor: 'pointer' }}
            >
                View Leaderboard
            </button>
        </section>
    )
}

export default Stream