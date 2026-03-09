import Navigation from './Navigation.jsx'
import styles from './MainLayout.module.css'

function MainLayout({ children }) {
  return (
    <div className={styles.page}>
      <Navigation />
      <main className={styles.content}>{children}</main>
    </div>
  )
}

export default MainLayout
