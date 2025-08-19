import {NavLink} from "react-router-dom";
import styles from "./styles.module.css";
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import AuthModal from '@/components/AuthModal/AuthModal.jsx';

const Header = () =>{
    const { user, logout } = useAuth();
    const [showAuthModal, setShowAuthModal] = useState(false);





    return (
        
        <header className={styles.header}>
            {/* {console.log('=========рендер хедера=========')} */}
        <h1>Конкурсы</h1>
        <nav className={styles.nav}>
            <NavLink to="/competitions">Найти конкурс</NavLink>
            <NavLink to="/competition/create">Создать конкурс</NavLink>
            <NavLink to="/competitions/bookmarks">
            {/* <img src="bookmark-icon.png" alt="Избранные" className={styles.icon}/>  */}
            Закладки
            </NavLink>



            {user ? (
            <div className={styles.dropdown}>
                <NavLink to="/profile" className={styles.nav_link + ' ' + styles.profile_link}>
                {/* <img 
                    src={user.avatar || '/default-avatar.png'} 
                    alt="Личный кабинет" 
                    className={styles.icon}
                /> */}
                Личный кабинет
                {/* <span className={styles.notification_count}>3</span>  */}
                </NavLink>
                <div className={styles.dropdown_content}>
                <NavLink to="/profile/personaldata">Личная информация</NavLink>
                <NavLink to="/profile/created_competitions">Созданные конкурсы</NavLink>
                <NavLink to="/profile/participating_competitions">Участие в конкурсах</NavLink>
                <button onClick={logout}>Выйти</button>
                </div>
            </div>
            ) : (
            <button onClick={() => setShowAuthModal(true)}>Войти</button>
            )}

            
        </nav>
        {showAuthModal && (
            <AuthModal onClose={() => setShowAuthModal(false)} />
        )}
        </header>
    );
}

export default Header