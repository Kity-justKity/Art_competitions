import api from './axiosConfig'

const ConditionService = {
    // getTypes: async () =>{
    //     try{
    //         const response = await api.get('/condition_type/');
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    getAll: async () =>{
        try{
            const response = await api.get('/condition/');
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    getRules: async () =>{
        try{
            const response = await api.get('/condition/rules');
            console.log('response', response)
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

    // post: async (data) =>{
    //     try{
    //         const response = await api.post('/competition/', data);
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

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

export default ConditionService
