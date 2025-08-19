import {useEffect, useState, useRef} from "react";
import CompetitionService from '@/api/CompetitionService.jsx';
import WorkForm from '@/components/WorkForm/WorkForm.jsx';
import { useParams } from "react-router-dom";
import { useAuth } from '@/context/AuthContext';




const SubmissionPage = () =>{
    const [competition, setCompetition] = useState();
    const {idc, ids} = useParams();

    const { user } = useAuth();

    const getCompetition = async () => {
        try {
            const data = await CompetitionService.getOne(idc);




            
            
            setCompetition(data);
            console.log(data)
        } catch (err) {
            console.log(err.message);
        }
    };

    useEffect(() => {
        getCompetition();
    },[]);


    return(
        <>{competition && 
            (competition.creator != user?.data.username) ?
            (
            // <>создание заявки на конкурс {competition.name} --- стадия {competition.stages.find(s => s.id == ids)?.name}</>
            <WorkForm   ids={ids} idc={idc} createMode={true}/>
        ) : (<>Вы не можете участвовать в своем конкурсе</>)
        }
        {/* {console.log('competition', competition)}
        {console.log('user', user)} */}

        </>
    )

}

export default SubmissionPage