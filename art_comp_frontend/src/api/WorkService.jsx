import api from './axiosConfig'

const WorkService = {
    // getAll: async (filters) =>{
    //     try{
    //         const response = await api.get('/competition/', {params: filters});
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },


    getAll: async (params) =>{
        try{
            const response = await api.get('/work/', {params}
                // ,{
                //     headers: {
                //       'Content-Type': 'application/json'
                //     }
                // }
            );
            //if (params){console.log(`отправляем параметры: ${JSON.stringify(params)}`)}
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getOne: async (pk) =>{
        try{
            const response = await api.get(`/work/${pk}/`);
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    count_evol: async (workid) =>{
        try{
            const response = await api.get(`/work/count_evol/?work=${workid}`,
                // {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    check_evaluated: async (workid, is_auth) =>{
        try{
            const response = await api.get(`/work/check_evaluated/?work=${workid}`,
                is_auth && {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getWinners: async (stageId) =>{
        try{
            const response = await api.get(`/work/get_win/?stage=${stageId}`,
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    post: async (data) =>{
        try{
            const response = await api.post('/work/', 
                data,
                {headers: { 
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}` 
                },}
            );
            return response.data;
        }
        catch (err){
            if (err.response?.status === 400) {
                throw new Error(err.response.data.detail || 'Validation error');
            }
            throw err;
        }
        
    },

    patch: async (workId, data) => {
        try {
            const response = await api.patch(`/work/${workId}/`, 
                data, 
                {headers: { 
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}` 
                },}
            );
            return response.data;
        }
        catch (err) {
            if (err.response?.status === 400) {
                throw new Error(err.response.data.detail || 'Validation error');
            }
            throw err;
        }
    },


    // patch: async (pk, data) =>{
    //     try{
    //         const response = await api.patch(`/competition/${pk}/`, data);
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    // delete: async (pk) =>{
    //     try{
    //         const response = await api.delete(`/competition/${pk}/`);
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // }
}

export default WorkService
