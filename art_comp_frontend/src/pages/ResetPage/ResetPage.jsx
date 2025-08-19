import {useEffect, useState, useRef} from "react";

const ResetPage = () =>{
    
    function generateSessionKey() {
        return Math.random().toString(36).substr(2, 9);
    }

    useEffect(() => {

        localStorage.setItem('hasVoted', 'false');
        // async ()=>{
        //     await VoteService.deleteAnon();
        // }
        let key = sessionStorage.getItem('sessionKey');
        if (!key) {
        key = generateSessionKey();
        sessionStorage.setItem('sessionKey', key);
        }
        
    }, []);



    return(
        <>удаляем voter
        </>
    )


}

export default ResetPage