import api from './axiosConfig'

const ClaimService = {
    getAll: async (params) =>{
        try{
            const response = await api.get('/claim/', {params});
            // берем только Р и И
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    change: async (params) =>{
        try{
            const response = await api.patch('/claim/change/', {params});
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    // getOne: async () =>{
    //     try{
    //         const response = await api.get('/claim/');
    //         console.log('response', response)
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    // getOne: async (pk) =>{
    //     try{
    //         const response = await api.get(`/competition/${pk}/`);
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    post: async (data) =>{
        try{
            const response = await api.post('/claim/', data);
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },



    // delete: async (pk) =>{
    //     try{
    //         const response = await api.delete(`/competition/${pk}/`);
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // }
}

export default ClaimService
