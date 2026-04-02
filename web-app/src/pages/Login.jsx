import React from 'react';
import styles from './Login.module.css';
import QRCodeHolder from '../components/QRCodeHolder';

const Login = () => {
  return (
    <div className={styles.loginContainer}>
      <h1 className={styles.title}>Login</h1>
      <p className={styles.instruction}>Scan the QR code with your DialysisX tablet to join your team.</p>
      <QRCodeHolder />
    </div>
  );
};

export default Login;