import styles from './About.module.css'

function About() {
  return (
    <section className={styles.card}>
      <h2>About</h2>
      <p>
        Keep static app information here, such as clinical usage notes,
        compliance text, or team details.
      </p>
    </section>
  )
}

export default About
