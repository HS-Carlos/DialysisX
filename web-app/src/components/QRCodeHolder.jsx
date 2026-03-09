import styles from './QRCodeHolder.module.css'

function QRCodeHolder() {
  return (
    <div
      aria-label="QR code placeholder"
      className={styles.holder}
    >
      QR code goes here
    </div>
  )
}

export default QRCodeHolder
