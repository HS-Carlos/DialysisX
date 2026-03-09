import { NavLink } from 'react-router-dom'
import styles from './Navigation.module.css'

function Navigation() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <h1 className={styles.logo}>DialysisX</h1>
        <nav className={styles.nav}>
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            About
          </NavLink>
          <NavLink
            to="/login"
            className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            Log In
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Navigation
