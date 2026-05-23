import React, { useEffect } from 'react';
import Lottie from 'lottie-react';
import animationData from '../assets/cyclist.json';
import styles from './CyclistTransition.module.css';

const CyclistTransition = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.overlay}>
      <div className={styles.animationWrapper}>
        <Lottie
          animationData={animationData}
          loop={false}
          autoplay={true}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      <p className={styles.loadingText}>Loading your session...</p>
    </div>
  );
};

export default CyclistTransition;
