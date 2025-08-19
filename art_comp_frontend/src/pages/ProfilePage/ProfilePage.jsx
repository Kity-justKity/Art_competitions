import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import styles from "./styles.module.css";

const ProfilePage = () => {
const { user } = useAuth();

return (
    <div className={styles.profileContainer}>
    <div className={styles.sidebar}>
        {/* <div className={styles.profileAvatar}>
        <img 
            src={`http://localhost:8000${user?.data.avatar}`} 
            alt="Аватар" 
            className={styles.avatarImage}
        />
        <h2 className={styles.username}>{user?.data.username}</h2>
        <p className={styles.email}>{user?.data.email}</p>
        </div> */}

        <nav className={styles.navMenu}>
        <NavLink to="personaldata" className={({isActive}) => isActive ? styles.activeLink : styles.link}>
            Личная информация
        </NavLink>
        <NavLink to="created_competitions" className={({isActive}) => isActive ? styles.activeLink : styles.link}>
            Созданные конкурсы
        </NavLink>
        <NavLink to="participating_competitions" className={({isActive}) => isActive ? styles.activeLink : styles.link}>
            Участвую в конкурсах
        </NavLink>
        </nav>
    </div>
    <div className={styles.profileContent}>
        <Outlet />
    </div>
    </div>
);
}

export default ProfilePage;