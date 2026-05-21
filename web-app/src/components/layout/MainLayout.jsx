import React from 'react';
import Navigation from './Navigation';
import styles from './MainLayout.module.css';

const MainLayout = ({ children }) => {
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
