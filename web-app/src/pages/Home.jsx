import styles from './Home.module.css'

function Home() {
  return (
    <section className={styles.card}>
      <h2>Home</h2>
      <p>
        This is your main route. Add your dashboard, patient list, or QR flow
        here.
      </p>
    </section>
  )
}

export default Home
