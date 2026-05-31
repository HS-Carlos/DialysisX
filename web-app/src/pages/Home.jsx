import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Home.module.css';
import CyclistTransition from '../components/CyclistTransition';

const phrases = [
  'Turn treatment into adventure.',
  'Ride together. Recover stronger.',
  'Your dialysis session, reimagined.',
];

const Home = () => {
  const navigate = useNavigate();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [openStep, setOpenStep] = useState(null);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setPhraseIndex(i => (i + 1) % phrases.length);
        setVisible(true);
      }, 400);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const toggleStep = (index) => {
    setOpenStep(prev => (prev === index ? null : index));
  };

  const handleEnter = () => {
    setTransitioning(true);
  };

  const handleTransitionComplete = () => {
    navigate('/login');
  };

  const steps = [
    {
      number: '01',
      title: 'Connect',
      description:
        'Scan the QR code on the ward tablet with your phone. Your session starts instantly - no passwords, no friction.',
    },
    {
      number: '02',
      title: 'Ride',
      description:
        'Pedal through real 4K cycling routes from cities around the world. Your speed controls the video. The harder you pedal, the faster you go.',
    },
    {
      number: '03',
      title: 'Compete',
      description:
        'See your fellow patients riding alongside you in real time. Track your position, your distance, and your progress across sessions.',
    },
  ];

  return (
    <>
      {/* ── HERO ── */}
      <div className={styles.homeContainer}>
        <div className={styles.content}>
          <h1 className={`${styles.headline} ${visible ? styles.headlineVisible : styles.headlineHidden}`}>
            {phrases[phraseIndex]}
          </h1>
          <p className={styles.bodyText}>
            DialysisX makes treatment less boring and lonely by turning physical therapy into a game.
            Ride through beautiful 4K virtual worlds alongside your fellow patients.
          </p>
          <button className={styles.ctaButton} onClick={handleEnter}>Get Started</button>
        </div>

        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <h3>Visual Engine</h3>
            <p>Experience world-class 4K city cycling routes without the overhead of a heavy 3D engine.</p>
          </div>
          <div className={styles.featureCard}>
            <h3>Live Peloton Tracker</h3>
            <p>See your teammates in real-time with our synchronized 1D race progress overlay and dynamic leaderboard.</p>
          </div>
          <div className={styles.featureCard}>
            <h3>Route Flexibility</h3>
            <p>Teams have the freedom to choose specific cities or scenic paths that interest them most.</p>
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className={styles.howItWorks}>
        <h2>How It Works</h2>
        <div className={styles.stepsGrid}>
          {steps.map((step, index) => (
            <div
              key={index}
              className={`${styles.stepCard} ${openStep === index ? styles.stepCardOpen : ''}`}
              onClick={() => toggleStep(index)}
            >
              <div className={styles.stepHeader}>
                <span className={styles.stepNumber}>{step.number}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <span className={styles.stepChevron}>{openStep === index ? '−' : '+'}</span>
              </div>
              <div className={styles.stepBody}>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaSectionHeadline}>Ready to ride?</h2>
        <p className={styles.ctaSectionSubtext}>
          Join your ward session and turn treatment time into something worth showing up for.
        </p>
        <button className={styles.ctaSectionButton} onClick={handleEnter}>Enter the Platform</button>
      </section>

      {transitioning && (
        <CyclistTransition onComplete={handleTransitionComplete} />
      )}
    </>
  );
};

export default Home;