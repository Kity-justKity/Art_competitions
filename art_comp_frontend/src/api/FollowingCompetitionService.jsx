import api from './axiosConfig'


const FollowingCompetitionService = {
    get: async () =>{
        try{
            const response = await api.get('/followingcompetition/');
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    check: async (competitionId) =>{
        try{
            const response = await api.get(`/followingcompetition/check/?competition=${competitionId}`,
            // const response = await api.get(`/followingcompetition/check/`,
            //     {params: {competition: competitionId}},
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data.exists;
        }
        catch (err){
            console.log(err);
        }
        
    },

    post: async (data) =>{
        try{
            const response = await api.post('/followingcompetition/', 
                data,
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
                );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    delete: async (data) =>{
        try{
            await api.delete('/followingcompetition/remove/',{
                data,
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
        });
        }
        catch (err){
            console.log(err);
        }
        
    }
}

export default FollowingCompetitionService