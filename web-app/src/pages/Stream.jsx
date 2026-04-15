import MuxPlayer from '@mux/mux-player-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

function Stream() {
    const { id } = useParams()
    const [playbackId, setPlaybackId] = useState('')

    useEffect(() => {
        const fetchVideo = async () => {
            try {
                const response = await fetch(`/api/routes/${id}`)
                if (!response.ok) {
                    throw new Error('Network response was not ok')
                }
                const data = await response.json()
                setPlaybackId(data.playbackId)
            } catch (error) {
                console.error('Error fetching video:', error)
            }
        }

        if (id) {
            fetchVideo()
        }
    }, [id])

    return (
        <section>
            <h2>Live Stream</h2>
            <MuxPlayer
                playbackId={playbackId}
                streamType="live"
                autoPlay
                muted
                controls
                style={{ width: '100%', maxWidth: 960, aspectRatio: '16 / 9' }}
            />
        </section>
    )
}

export default Stream