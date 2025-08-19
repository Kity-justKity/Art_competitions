import api from './axiosConfig'

const LevOfCriticismService = {
    getAll: async () =>{
        try{
            const response = await api.get('/levofcriticism/', {}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

}

export default LevOfCriticismService
