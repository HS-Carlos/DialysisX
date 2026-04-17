import React from 'react';
import Navigation from './Navigation';
import styles from './MainLayout.module.css';
import useVideoSelection from '../../hooks/useVideoSelection';

const MainLayout = ({ children }) => {
  useVideoSelection();
  
  return (
    <>
      <Navigation />
      <main className={styles.main}>
        {children}
      </main>
    </>
  );
};

export default MainLayout;
