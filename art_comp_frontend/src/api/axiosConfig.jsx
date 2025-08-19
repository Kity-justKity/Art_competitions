import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL, 
    headers: {
        'Content-Type': 'application/json; charset=utf-8', 
        'Accept': 'application/json'
    },
    withCredentials: true,
})

api.interceptors.response.use(
    (response) => response,
    async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        const refreshToken = localStorage.getItem('refreshToken');
        
        if (refreshToken) {
            // console.log('!!Есть рефреш')
        try {
            // console.log('refreshToken')
            const response = await api.post('/auth/refresh/', { refresh: refreshToken });
            const { access, refresh } = response.data;
            // const response = await api.post('/api/token/refresh/', { refresh: refreshToken });
            localStorage.setItem('accessToken', access);
            if (refresh) {  // Если бэкенд вернул новый рефреш
                localStorage.setItem('refreshToken', refresh);
            }
            // localStorage.setItem('accessToken', response.data.access);
            originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
            return api(originalRequest);  
        } catch (refreshError) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            window.location.href = '/';
        }
        }
    }
    return Promise.reject(error);
    }
);



export default api