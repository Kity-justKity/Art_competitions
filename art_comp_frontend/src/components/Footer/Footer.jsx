import {NavLink} from "react-router-dom";
import styles from "./styles.module.css";


const Footer = () =>{


    return (
        

        <footer className={styles.footer}>
        <h4>Руководства по использованию веб-сервиса</h4>
        <nav className={styles.nav}>
            <NavLink to="/manual">Руководство для создателя конкурса</NavLink>
            <NavLink to="/manual">Руководство для участника</NavLink>
            <NavLink to="/manual">Руководство для зрителя</NavLink>
        </nav>

        <div className={styles.contact}>
            <span>Почта для обращений: </span>
            <a href="mailto:support@example.com" className={styles.emailLink}>art.comp.support@gmail.com</a>
        </div>
       </footer>
      );
}

export default Footer