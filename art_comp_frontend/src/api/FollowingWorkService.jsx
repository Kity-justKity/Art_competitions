import api from './axiosConfig'


const FollowingWorkService = {
    get: async () =>{
        try{
            const response = await api.get('/followingcompetition/');
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    check: async (workid) =>{
        try{
            const response = await api.get(`/viewedwork/check/?work=${workid}`,
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
            );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    // check_following: async (workid) =>{
    //     try{
    //         const response = await api.get(`/viewedwork/check_following/?work=${workid}`,
    //             {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
    //         );
    //         return response.data.exists;
    //     }
    //     catch (err){
    //         console.log(err);
    //     }
        
    // },

    post: async (data) =>{
        try{
            const response = await api.post('/viewedwork/', 
                data,
                {headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },}
                );
            return response.data;
        }
        catch (err){
            console.log(err);
        }
        
    },

    patch: async (data) =>{
        try{
            const response = await api.patch('/viewedwork/following/', 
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
            await api.delete('/viewedwork/remove/',{
                data,
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
        });
        }
        catch (err){
            console.log(err);
        }
        
    }
}

export default FollowingWorkService