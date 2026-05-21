import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import styles from './Leaderboard.module.css'

function Leaderboard() {
    const [searchParams] = useSearchParams()
    const sessionId = searchParams.get('sessionId')
    const navigate = useNavigate()

    const [entries, setEntries] = useState([])
    const [message, setMessage] = useState('Loading results...')

    useEffect(() => {
        if (!sessionId) {
            setMessage('No session selected.')
            return
        }
        void loadLeaderboard()
    }, [sessionId])

    async function loadLeaderboard() {
        setMessage('Loading results...')
        try {
            const token = sessionStorage.getItem('token')
            const res = await fetch(`/api/Leaderboard/${encodeURIComponent(sessionId)}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            if (!res.ok) {
                setMessage(`Error: ${res.status}`)
                return
            }
            const data = await res.json()
            const list = data.entries ?? []
            setEntries(list)
            setMessage(list.length > 0 ? '' : 'No results yet.')
        } catch {
            setMessage('Could not load results.')
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Leaderboard</h2>
                <button className={styles.backButton} onClick={() => navigate(-1)}>← Back</button>
            </div>

            {message && <p className={styles.message}>{message}</p>}

            {entries.length > 0 && (
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Player</th>
                            <th>Distance (m)</th>
                            <th>Speed (km/h)</th>
                            <th>Time (s)</th>
                            <th>Finished</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map(entry => (
                            <tr key={entry.userId} className={entry.hasFinished ? styles.finished : ''}>
                                <td>{entry.rank}</td>
                                <td>{entry.userId}</td>
                                <td>{entry.position.toFixed(1)}</td>
                                <td>{entry.speed.toFixed(1)}</td>
                                <td>{entry.hasFinished ? entry.totalTime.toFixed(1) : '—'}</td>
                                <td>{entry.hasFinished ? '✓' : ''}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <button className={styles.refreshButton} onClick={() => void loadLeaderboard()}>
                Refresh
            </button>
        </div>
    )
}

export default Leaderboard
