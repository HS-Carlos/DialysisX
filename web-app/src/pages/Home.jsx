import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Home.module.css';

const Home = () => {
  return (
    <div className={styles.homeContainer}>
      <div className={styles.content}>
        <h1 className={styles.headline}>Transforming Clinical Routines into Shared Adventures</h1>
        <p className={styles.bodyText}>
          DialysisX makes treatment less boring and lonely by turning physical therapy into a game. Ride through beautiful 4K virtual worlds alongside your fellow patients.
        </p>
        <Link to="/login" className={styles.ctaButton}>Get Started</Link>
      </div>
      <div className={styles.featuresGrid}>
        <div className={styles.featureCard}>
          <h3>Visual Engine</h3>
          <p>Experience world-class 4K city cycling routes without the overhead of a heavy 3D engine.</p>
        </div>
        <div className={styles.featureCard}>
          <h3>Social Overlay</h3>
          <p>See your teammates in real-time with synchronized avatars and dynamic name overlays.</p>
        </div>
        <div className={styles.featureCard}>
          <h3>Route Flexibility</h3>
          <p>Teams have the freedom to choose specific cities or scenic paths that interest them most.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
