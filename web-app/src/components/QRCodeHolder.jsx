import React from 'react';
import styles from './QRCodeHolder.module.css';

const QRCodeHolder = () => {
  return (
    <div className={styles.qrCodeBox}>
      <p>QR Code Ready for Scan</p>
    </div>
  );
};

export default QRCodeHolder;
