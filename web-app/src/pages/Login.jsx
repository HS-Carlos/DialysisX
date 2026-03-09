import QRCodeHolder from "../components/QRCodeHolder.jsx";
import styles from './Login.module.css'

function Login() {
    return (
        <section className={styles.card}>
            <h2>Login</h2>
            <h3>User your application to log in!</h3>
            <h3>Scan the QR code with your application!</h3>
            <QRCodeHolder></QRCodeHolder>
        </section>
    );
}

export default Login;