import MuxPlayer from '@mux/mux-player-react'

function Stream() {
    const playbackId = 'YOUR_MUX_PLAYBACK_ID' // from your backend/Mux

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