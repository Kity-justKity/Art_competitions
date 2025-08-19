import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import styles from "./styles.module.css";


// const AuthModal = ({ onClose, showRegister = true }) => {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [email, setEmail] = useState('');
//   const [isRegister, setIsRegister] = useState(showRegister);
//   const { login, register } = useAuth();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     // if (isRegister) {
//     //   await register({ username, email, password });
//     // } else {
//     //   await login(username, password);
//     // }
//     if (isRegister) {
//         await login(username, password);
//       } else {
//         await register({ username, email, password });
//       }
//     onClose();
//   };

//   return (
//     <div className="modal-overlay">
//       <div className="modal">
//         <h2>{isRegister ? 'Вход' : 'Регистрация'}</h2>
//         <form onSubmit={handleSubmit}>
//           <input
//             type="text"
//             placeholder="Логин"
//             value={username}
//             onChange={(e) => setUsername(e.target.value)}
//             required
//           />
//           {!isRegister && (
//             <input
//               type="email"
//               placeholder="Email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           )}
//           <input
//             type="password"
//             placeholder="Пароль"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//           <button type="submit">
//             {isRegister ? 'Войти' : 'Зарегистрироваться'}
//           </button>
//           <button
//             type="button"
//             onClick={() => setIsRegister(!isRegister)}
//           >
//             {isRegister ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
//           </button>
//           <button type="button" onClick={onClose}>
//             Закрыть
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };




const AuthModal = ({ onClose, showRegister = false }) => {
    const [mode, setMode] = useState(showRegister ? 'register' : 'login');
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [registerData, setRegisterData] = useState({ 
        username: '', 
        email: '', 
        password: '', 
        code: '' 
    });
    const [resetData, setResetData] = useState({ 
        email: '', 
        code: '', 
        newPassword: '' 
    });
    const [registerStep, setRegisterStep] = useState(1);
    const [resetStep, setResetStep] = useState(0);

    const { login, register, requestPasswordReset, verify } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const { user, is_verified } = await login(loginData.username, loginData.password);
            if (is_verified) {
                onClose();
                console.log('is_verified')
            }
            else{
                setRegisterData({...registerData, username: user.username, email: user.email})
                setMode('register');
                setRegisterStep(2);
            }
            } catch (error) {
            console.error('Ошибка входа:', error);
            }
    };

    const handleRegisterStep1 = async (e) => {
        e.preventDefault();
        try {
        await register({
            username: registerData.username,
            email: registerData.email,
            password: registerData.password
        });
        setRegisterStep(2);
        } catch (error) {
        console.error('Ошибка регистрации:', error);
        }
    };

    //   const handleRegisterStep2 = async (e) => {
    //     e.preventDefault();
    //     try {
    //       await register({
    //         email: registerData.email,
    //         verification_code: registerData.code
    //       });
    //       onClose();
    //     } catch (error) {
    //       console.error('Ошибка подтверждения:', error);
    //     }
    //   };


    const handleRegisterStep2 = async (e) => {
        e.preventDefault();
        const { success, error } = await verify(
            registerData.email, registerData.code
        );
        if (success) {
        onClose();
        } else {
            console.error('Ошибка подтверждения:', error);
        }
    };

    const handlePasswordReset = async (e) => {
        e.preventDefault();
        try {
        if (resetStep === 1) {
            await requestPasswordReset(resetData.email);
            setResetStep(2);
        } else if (resetStep === 2) {
            console.log( resetData.email, resetData.code, resetData.newPassword)
            await requestPasswordReset(
            resetData.email
            // reset_code: resetData.code,
            // new_password: resetData.newPassword
            );
            setMode('login');
            setResetStep(0);
        }
        } catch (error) {
        console.error('Ошибка сброса пароля:', error);
        }
    };

    const renderForm = () => {
        switch (mode) {
        case 'login':
            return (
            <form className={styles.authForm} onSubmit={handleLogin}>
                <input
                className={styles.authInput}
                type="text"
                placeholder="Логин"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                required
                />
                <input
                className={styles.authInput}
                type="password"
                placeholder="Пароль"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                required
                />
                <button type="submit" className={`${styles.authButton} ${styles.primaryButton}`}>
                Войти
                </button>
                <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setMode('register')}
                >
                Нет аккаунта? Зарегистрироваться
                </button>
                <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setMode('reset')}
                >
                Забыли пароль?
                </button>
            </form>
            );
        
        case 'register':
            return registerStep === 1 ? (
            <form className={styles.authForm} onSubmit={handleRegisterStep1}>
                <input
                className={styles.authInput}
                type="text"
                placeholder="Логин"
                value={registerData.username}
                onChange={(e) => setRegisterData({...registerData, username: e.target.value})}
                required
                />
                <input
                className={styles.authInput}
                type="email"
                placeholder="Email"
                value={registerData.email}
                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                required
                />
                <input
                className={styles.authInput}
                type="password"
                placeholder="Пароль"
                value={registerData.password}
                onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                required
                />
                <button type="submit" className={`${styles.authButton} ${styles.primaryButton}`}>
                Зарегистрироваться
                </button>
                <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setMode('login')}
                >
                Уже есть аккаунт? Войти
                </button>
            </form>
            ) : (
            <form className={styles.authForm} onSubmit={handleRegisterStep2}>
                <p className={styles.codeMessage}>Код подтверждения отправлен на {registerData.email}</p>
                <input
                className={styles.authInput}
                type="text"
                placeholder="Код подтверждения"
                value={registerData.code}
                onChange={(e) => setRegisterData({...registerData, code: e.target.value})}
                required
                />
                <button type="submit" className={`${styles.authButton} ${styles.primaryButton}`}>
                Подтвердить
                </button>
                <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setRegisterStep(1)}
                >
                Назад
                </button>
            </form>
            );
        
        case 'reset':
            return resetStep === 0 ? (
            <div className={styles.authForm}>
                <button
                type="button"
                className={`${styles.authButton} ${styles.secondaryButton}`}
                onClick={() => setResetStep(1)}
                >
                Сбросить пароль
                </button>
                <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setMode('login')}
                >
                Назад ко входу
                </button>
            </div>
            ) : (
            <form className={styles.authForm} onSubmit={handlePasswordReset}>
                {resetStep === 1 && (
                <input
                    className={styles.authInput}
                    type="email"
                    placeholder="Ваш email"
                    value={resetData.email}
                    onChange={(e) => setResetData({...resetData, email: e.target.value})}
                    required
                />
                )}
                {resetStep === 2 && (
                <>
                    <input
                    className={styles.authInput}
                    type="text"
                    placeholder="Код из письма"
                    value={resetData.code}
                    onChange={(e) => setResetData({...resetData, code: e.target.value})}
                    required
                    />
                    <input
                    className={styles.authInput}
                    type="password"
                    placeholder="Новый пароль"
                    value={resetData.newPassword}
                    onChange={(e) => setResetData({...resetData, newPassword: e.target.value})}
                    required
                    />
                </>
                )}
                <button 
                type="submit" 
                className={`${styles.authButton} ${styles.primaryButton}`}
                >
                {resetStep === 1 ? 'Отправить код' : 'Сменить пароль'}
                </button>
                <button
                type="button"
                className={styles.toggleButton}
                onClick={() => resetStep === 1 ? setResetStep(0) : setResetStep(1)}
                >
                Назад
                </button>
            </form>
            );
        
        default:
            return null;
        }
    };

    return (
        <div className={styles.modalOverlay}>
        <div className={styles.modal}>
            <button className={styles.closeButton} onClick={onClose}>×</button>
            <h2 className={styles.modalTitle}>
            {mode === 'login' && 'Вход'}
            {mode === 'register' && (registerStep === 1 ? 'Регистрация' : 'Подтверждение')}
            {mode === 'reset' && 'Сброс пароля'}
            </h2>
            {renderForm()}
        </div>
        </div>
    );
};

export default AuthModal