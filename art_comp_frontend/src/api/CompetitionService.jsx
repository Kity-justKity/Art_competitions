import api from './axiosConfig'

const CompetitionService = {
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
            const response = await api.get('/competition/', {params}
                // ,{
                //     headers: {
                //       'Content-Type': 'application/json'
                //     }
                // }
            );

            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getBm: async () =>{
        try{
            const response = await api.get('/competition/bookmark',
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );

            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getCr: async () =>{
        try{
            const response = await api.get('/competition/created',
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getPr: async () =>{
        try{
            const response = await api.get('/competition/participating',
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getOne: async (pk) =>{
        try{
            const response = await api.get(`/competition/${pk}/`);
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    post: async (data) =>{
        try{
            const response = await api.post('/competition/', 
                data,
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    check_token: async (data) =>{
        try{
            const response = await api.post('/competition/check_token/', 
                data,
                
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    update: async (pk, data) =>{
        try{
            const response = await api.patch(`/competition/${pk}/`, 
                data
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    // update: async (pk, data) =>{
    //     try{
    //         const response = await api.put(`/competition/${pk}/`, data);
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    // update: async (id, data) => {
    //     const response = await api.put(`/competitions/${id}/`, data);
    //     return response.data;
    // },

    delete: async (pk) =>{
        try{
            const response = await api.delete(`/competition/${pk}/`);
        }
        catch (err){
            console.log(err);
        }
        
    },

    completeVoting: async (stageId) => {
        try {
            const response = await api.post(`/competition-stage/${stageId}/complete_voting/`);
            return response.data;
        } catch (err) {
            console.log(err);
        }
    }
}

export default CompetitionService

// ? может лучше отслеживать ошибки при вызове на самой странице и в catch отображать компонент типа "страница не найдена"