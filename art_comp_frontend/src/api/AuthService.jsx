import api from './axiosConfig'


const AuthService = {
login: async (username, password) => {
    const response = await api.post('/auth/login/', { username, password });
    return response.data;
},

register: async (userData) => {
    const response = await api.post('/auth/register/', userData);
    return response.data;
},

getProfile: async () => {
    const response = await api.get('/profile/');
    return response.data;
},

updateProfile: async (userData) => {
    const response = await api.patch('/profile/', userData,
        {headers: { 
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${localStorage.getItem('accessToken')}` 
        },}
    );
    return response.data;
},

refreshToken: async (refreshToken) => {
    const response = await api.post('/auth/refresh/', { refresh: refreshToken });
    return response.data;
},

verify: async (data) => {
    const response = await api.patch('/auth/verify/', data);
    console.log('отправляем данные в verify');
    console.log(data);
    return response.data;
},

requestPasswordReset: async (data) => {
    const response = await api.post('/auth/password-reset/', data);
    return response.data;
},


// deleteProfile: async () =>{
//     try{
//         const response = await api.delete('/api/profile/');
//     }
//     catch (err){
//         console.log(err);
//     }
// }
}

export default AuthService
