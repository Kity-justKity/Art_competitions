import { createContext, useContext, useState, useEffect } from 'react';
import AuthService from '@/api/AuthService.jsx';

// временно, потом перенести в сервис
import api from '@/api/axiosConfig'

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);
const [authError, setAuthError] = useState(null);

useEffect(() => {
    // const loadUser = async () => {
    // const token = localStorage.getItem('accessToken');
    // if (token) {
    //     console.log('токен есть - ', token);
    //     console.log('id пользователя - ', token['user_id']);
    //     try {
    //         const userData = await AuthService.getProfile();
    //         //полчуить пользователя по токену и залогиниться

    //         console.log('показать профиль - ', userData);
    //         setUser(userData);
            
    //     } catch (error) {
    //         console.error('Profile load error:', error);
    //         try {
    //             const refresh = localStorage.getItem('refreshToken');
    //             if (refresh) {
    //             const { access } = await AuthService.refreshToken(refresh);
    //             localStorage.setItem('accessToken', access);
    //             const userData = await AuthService.getProfile();
    //             setUser(userData);
    //             } else {
    //             logout();
    //             }
    //         } catch (e) {
    //             console.error('Token refresh error:', e);
    //             logout();
    //         }
    //     }
    // }
    // setLoading(false);
    // };
    // loadUser();

    const checkAuth = async () => {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        console.log('---проверяем токены---');
        // console.log(accessToken);
        // console.log(refreshToken);
        if (!accessToken && !refreshToken) {
            // Пользователь не авторизован
            ////console.log('---Пользователь не авторизован---');
            return;
        }
        ////console.log('--------');
        try {
            // Проверяем, действителен ли access-токен
            console.log('---Проверяем, действителен ли access-токен---');
            const l_user = await api.get('/profile/', {
            headers: { Authorization: `Bearer ${accessToken}` },
            });
            setUser(l_user);
            console.log('---конец проверки, действителен ли access-токен---');
        } catch (error) {
            if (error.response?.status === 401 && refreshToken) {
                console.log('---Access-токен истек---');
            // Access-токен протух - запрашиваем новый
            try {
                const response = await api.post('/auth/refresh/', { refresh: refreshToken });
                const { access, refresh } = response.data;
                console.log('---Refresh-токен есть, обновляем пару---');
                ////console.log(access);
                ////console.log(refresh);
                localStorage.setItem('accessToken', access);
                if (refresh) {  // Если бэкенд вернул новый refresh
                    localStorage.setItem('refreshToken', refresh);
                }
                const l_user = await api.get('/profile/', {
                    headers: { Authorization: `Bearer ${access}` },
                    });
                setUser(l_user);
            } catch (refreshError) {
                // Refresh-токен недействителен - разлогиниваем
                console.log('---Refresh-токен истек---');
                // localStorage.removeItem('access_token');
                // localStorage.removeItem('refresh_token');
                // window.location.href = '/login';
                console.error('Token refresh error:', refreshError);
                logout();
            }
            }
        }
        //// console.log('----всё проверили ниче не совпало----');
        //setLoading(false);
    };

    checkAuth();
}, []);

const login = async (username, password) => {
    try {
        setAuthError(null);
        const { access, refresh, user, is_verified } = await AuthService.login(username, password);
        // вход с проверкой на верификацию
        //
        console.log('---вошли на сайт---', user);
        if (is_verified){
            console.log('user.is_verified')
            localStorage.setItem('accessToken', access);
            localStorage.setItem('refreshToken', refresh);
            setUser(user);
            //setLoading(false);
        }

        return { success: true , user, is_verified};
        } catch (error) {
        setAuthError(error.response?.data?.detail || 'Ошибка входа');
        return { success: false, error };
        }
};

const register = async (userData) => {
    try {
    setAuthError(null);
    const response = await AuthService.register(userData);
    

    //   if (response.detail === 'Отправлен код доступа') {
    //     return { 
    //       success: true, 
    //       requiresVerification: true,
    //       email: userData.email 
    //     };
    //   }
    

    
    return { success: false };
    } catch (error) {
    setAuthError(error.response?.data?.detail || 'Ошибка регистрации');
    return { success: false, error };
    }
};

const verify = async (email, code) => {
    try {
    setAuthError(null);
    const response = await AuthService.verify({ email, code });
    localStorage.setItem('accessToken', response.access);
    localStorage.setItem('refreshToken', response.refresh);
    setUser(response.user);
    return { success: true };
    } catch (error) {
    setAuthError(error.response?.data?.detail || 'Неверный код подтверждения');
    return { success: false, error };
    }
};

// const update = async (userData) => {
//     try {
//     setAuthError(null);
//     const response = await AuthService.updateProfile(userData);

//     //   localStorage.setItem('accessToken', response.access);
//     //   localStorage.setItem('refreshToken', response.refresh);
//     //   setUser(response.user);
//     return { success: true };
//     } catch (error) {
//     setAuthError(error.response?.data?.detail || 'Неверный код подтверждения');
//     return { success: false, error };
//     }
// };

const requestPasswordReset = async (email) => {
    try {
    setAuthError(null);
    await AuthService.requestPasswordReset({ email });
    return { success: true };
    } catch (error) {
    setAuthError(error.response?.data?.detail || 'Ошибка запроса сброса пароля');
    return { success: false, error };
    }
};

const confirmPasswordReset = async (email, code, newPassword) => {
    try {
    setAuthError(null);
    console.log('email, code, newPassword', email, code, newPassword)
    const response = await AuthService.requestPasswordReset({ 
        email: email, 
        reset_code: code, 
        new_password: newPassword 
    });
    
    if (response.access && response.refresh) {
        localStorage.setItem('accessToken', response.access);
        localStorage.setItem('refreshToken', response.refresh);
        setUser(response.user);
    }
    
    return { success: true };
    } catch (error) {
    setAuthError(error.response?.data?.detail || 'Ошибка сброса пароля');
    return { success: false, error };
    }
};

const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    setAuthError(null);
};

return (
    <>
    {/* {console.log('=========рендер AuthProvider=========')} */}
    <AuthContext.Provider
    
    value={{
        user,
        // loading,
        error: authError,
        login,
        register,
        verify,
        requestPasswordReset,
        confirmPasswordReset,
        logout,
        setUser
    }}
    >
    {children}
    </AuthContext.Provider>
    </>
);
};

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);


//   useEffect(() => {
//     const loadUser = async () => {
//       const token = localStorage.getItem('accessToken');
//       if (token) {
//         try {
//           const userData = await AuthService.getProfile();
//           setUser(userData);
//         } catch (error) {
//             console.log(error);
//             const refresh = localStorage.getItem('refreshToken');
//             if (refresh) {
//                 try {
//                 const { access } = await AuthService.refreshToken(refresh);
//                 localStorage.setItem('accessToken', access);
//                 const userData = await AuthService.getProfile();
//                 setUser(userData);
//                 } catch (e) {
//                     console.log(e);
//                     logout();
//                 }
//             } else {
//                 logout();
//             }
//         }
//       }
//       setLoading(false);
//     };
//     loadUser();
//   }, []);

//   const authLogin = async (username, password) => {
//     const { access, refresh, user } = await AuthService.login(username, password);
//     localStorage.setItem('accessToken', access);
//     localStorage.setItem('refreshToken', refresh);
//     // 
//     console.log('Access token:', access); 
//     console.log('Refresh token:', refresh);
//     console.log('user:', user);
//     // 
//     setUser(user);
//   };

//   const authRegister = async (userData) => {
//     const { access, refresh, user } = await AuthService.register(userData);
//     localStorage.setItem('accessToken', access);
//     localStorage.setItem('refreshToken', refresh);
//     console.log('user:', user);
//     setUser(user);
//   };

//   const logout = () => {
//     localStorage.removeItem('accessToken');
//     localStorage.removeItem('refreshToken');
//     setUser(null);
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         loading,
//         login: authLogin,
//         register: authRegister,
//         logout,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

export const useAuth = () => useContext(AuthContext);