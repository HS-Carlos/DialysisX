import MuxPlayer from '@mux/mux-player-react'
import useVideoSelection from '../hooks/useVideoSelection'

function Stream() {
    const playbackId = useVideoSelection()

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
                playbackId={playbackId}
                streamType="on-demand"
                autoPlay
                muted
                controls
                style={{ width: '100%', maxWidth: 960, aspectRatio: '16 / 9' }}
            />
        </section>
    )
}

export default Stream