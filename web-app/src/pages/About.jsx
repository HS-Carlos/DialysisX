import React from 'react';
import styles from './About.module.css';

const About = () => {
  return (
    <div className={styles.about}>
      <h1 className={styles.title}>Our Technical Story</h1>

      {/* ── STATS ROW ── */}
      <div className={styles.statsRow}>
        <div className={styles.stat}>
          <span className={styles.statNumber}>4K</span>
          <span className={styles.statLabel}>Video Quality</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statNumber}>Real-time</span>
          <span className={styles.statLabel}>Multiplayer Sync</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statNumber}>JWT</span>
          <span className={styles.statLabel}>Secure Authentication</span>
        </div>
      </div>

      {/* ── CONTENT SECTIONS ── */}
      <div className={styles.section}>
        <h2>Project Mission</h2>
        <p>Our primary mission is to transform clinical routines into a fun, shared community activity. By turning physical therapy into a game, we aim to boost patient motivation and make the long treatment hours pass quickly and enjoyably. We believe that a positive, social experience can lead to better treatment adherence and overall well-being.</p>
      </div>

      <div className={styles.section}>
        <h2>The Technology</h2>
        <p>DialysisX utilizes a <strong>Distributed World State</strong> to manage a synchronized "Peloton" experience in real-time. This allows multiple tablets in the same ward to share a collective state, so patients see each other cycling together in a unified virtual environment. Our backend architecture ensures that every participant feels present and connected through a high-performance event-driven system built on ASP.NET Core and SignalR.</p>
      </div>

      <div className={styles.section}>
        <h2>The Experience</h2>
        <p>To ensure a smooth and high-performance journey, we designed a clean, 1D <strong>Race Progress Overlay</strong> rather than relying on heavy 2D rendering. As you pedal, the system calculates your physical speed against the route's baseline to dynamically adjust the 4K video playback. Meanwhile, our live telemetry timeline maps your relative position against other patients in the ward in real-time, creating a highly engaging, competitive experience without compromising video fidelity.</p>
      </div>

      {/* ── THE TEAM ── */}
      <div className={styles.teamCard}>
        <h2 className={styles.teamTitle}>The Team</h2>
        <p>DialysisX was designed and built by Group 17 at the University of Southern Denmark, Sønderborg, as part of the Bachelor of Science in Software Engineering, 4th Semester, Spring 2026. The project combines distributed systems, real-time networking, mobile development, and clinical research to address a real problem faced by patients every day.</p>
      </div>
    </div>
  );
};

export default About;