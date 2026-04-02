import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import QRCodeHolder from '../components/QRCodeHolder.jsx'
import styles from './Login.module.css'

const POLL_INTERVAL_MS = 2000
const API_BASE = '/api/auth'

function Login() {
  const [qrToken, setQrToken] = useState(null)
  const [error, setError] = useState(null)
  const pollRef = useRef(null)
  const navigate = useNavigate()

  async function fetchNewSession() {
    setQrToken(null)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/qr-session`, { method: 'POST' })
      if (!res.ok) throw new Error('Could not create QR session')
      const data = await res.json()
      setQrToken(data.token)
    } catch {
      setError('Could not connect to server. Make sure the backend is running.')
    }
  }

  useEffect(() => {
    fetchNewSession()
  }, [])

  // Start polling once we have a token
  useEffect(() => {
    if (!qrToken) return

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/qr-status/${qrToken}`)
        if (!res.ok) return
        const data = await res.json()

        if (data.status === 'authenticated') {
          clearInterval(pollRef.current)
          // Store the JWT for the session
          sessionStorage.setItem('token', data.token)
          sessionStorage.setItem('username', data.username)
          navigate('/stream')
        } else if (data.status === 'expired') {
          clearInterval(pollRef.current)
          fetchNewSession()
        }
      } catch {
        // Silently ignore network hiccups during polling
      }
    }, POLL_INTERVAL_MS)

    return () => clearInterval(pollRef.current)
  }, [qrToken, navigate])

  return (
    <section className={styles.card}>
      <h2>Login</h2>
      <h3>Scan the QR code with your app to start the session</h3>
      {error ? (
        <p className={styles.error}>{error}</p>
      ) : (
        <QRCodeHolder token={qrToken} />
      )}
      <button className={styles.refreshButton} onClick={fetchNewSession}>
        Refresh QR
      </button>
    </section>
  )
}

export default Login
