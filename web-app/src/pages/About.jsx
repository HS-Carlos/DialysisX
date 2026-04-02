import React from 'react';
import styles from './About.module.css';

const About = () => {
  return (
    <div className={styles.about}>
      <h1 className={styles.title}>Our Technical Story</h1>
      
      <div className={styles.section}>
        <h2>Project Mission</h2>
        <p>Our primary mission is to transform clinical routines into a fun, shared community activity. By turning physical therapy into a game, we aim to boost patient motivation and make the long treatment hours pass quickly and enjoyably. We believe that a positive, social experience can lead to better treatment adherence and overall well-being.</p>
      </div>

      <div className={styles.section}>
        <h2>The Technology</h2>
        <p>DialysisX utilizes a <strong>Distributed World State</strong> to manage a synchronized "Peloton" experience in real-time. This allows multiple tablets in the same ward to share a collective state, so patients see each other cycling together in a unified virtual environment. Our backend architecture ensures that every participant feels present and connected through a high-performance</p>
      </div>

      <div className={styles.section}>
        <h2>The Experience</h2>
        <p>To ensure a smooth and realistic journey, our virtual avatars follow the 2D paths within 4K city cycling videos with high precision. We achieve this through <strong>Linked-List Splines</strong>, which map the route and guide avatars along the natural curves of the road. By using <strong>Linear Interpolation (Lerp)</strong>, we prevent "teleporting" during network lag, making the virtual ride feel natural, immersive, and visually stable.</p>
      </div>
    </div>
  );
};

export default About;
