import { QRCodeSVG } from 'qrcode.react'
import styles from './QRCodeHolder.module.css'

function QRCodeHolder({ token }) {
  if (!token) {
    return (
      <div aria-label="QR code loading" className={styles.holder}>
        <span className={styles.loadingText}>Generating QR...</span>
      </div>
    )
  }

  return (
    <div aria-label="QR code" className={styles.holder}>
      <QRCodeSVG value={token} size={200} />
    </div>
  )
}

export default QRCodeHolder
