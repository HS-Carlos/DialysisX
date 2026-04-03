import React from 'react';
import Navigation from './Navigation';
import styles from './MainLayout.module.css';

const MainLayout = ({ children }) => {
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
