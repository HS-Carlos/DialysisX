import React from 'react';
import Navigation from './Navigation';
import styles from './MainLayout.module.css';
import useVideoSelection from '../../hooks/useVideoSelection';

const MainLayout = ({ children }) => {
  useVideoSelection();
  
  return (
    <>
      <Navigation />
      <main>
        <div className={styles.card}>
          {children}
        </div>
      </main>
    </>
  );
};

export default MainLayout;
