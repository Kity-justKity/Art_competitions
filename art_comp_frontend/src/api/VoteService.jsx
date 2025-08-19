import api from './axiosConfig'


const VoteService = {

    // check: async (competitionId) =>{
    //     try{
    //         const response = await api.get(`/followingcompetition/check/?competition=${competitionId}`,
    //         // const response = await api.get(`/followingcompetition/check/`,
    //         //     {params: {competition: competitionId}},
    //             {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
    //         );
    //         return response.data.exists;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    // post: async (workId) =>{
    //     try{
    //         const response = await api.post('/voter/evaluate/?work=' + workId, 
                
    //             {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
    //             );
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },
    get: async (params, is_auth) =>{
        console.log('---------is_auth---------', is_auth);
        try{
            const config = {
                params, 
                ...(is_auth && {
                    headers: { 
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}` 
                    }
                })
            };
            const response = await api.get('/voter/get_evaluations/', config);
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },


    post: async (workId, data, is_auth) =>{
        try{
            const response = await api.post('/voter/evaluate/', 
                {work: workId,
                captcha_token: data
                },
                is_auth &&
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}

                );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    // post: async (workId, data, is_auth) =>{
    //     try{
    //         const response = await api.post('/voter/evaluate/', 
    //             {work: workId,
    //             captcha_token: data
    //             },
    //             is_auth &&
    //             {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}

    //             );
    //         return response.data;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    post_two: async (data, is_auth) =>{
        try{
            const response = await api.post('/voter/evaluate_two/', 
                data,
                is_auth &&
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}

                );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    // deleteAnon: async () =>{
    //     try{
    //         await api.delete('/voter/delete_anon');
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // }

}

export default VoteService