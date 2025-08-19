import api from './axiosConfig'

const MessageService = {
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
            const response = await api.get('/message/', {params}
            
            );
            console.log('response', response);
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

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
            const response = await api.post('/message/', 
                data,
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },


    delete: async (pk) =>{
        try{
            await api.delete(`/message/${pk}/`);
        }
        catch (err){
            console.log(err);
        }
        
    }
}

export default MessageService
