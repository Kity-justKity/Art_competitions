import {useEffect, useState} from "react";

import { useParams } from "react-router-dom";
import CompetitionService from '@/api/CompetitionService.jsx';
import CompetitionDetail from '@/components/CompetitionDetail/CompetitionDetail.jsx';

import { useAuth } from '@/context/AuthContext';


import { useNavigate } from 'react-router-dom';
import TokenAccessModal from '@/components/TokenAccessModal/TokenAccessModal.jsx';



const CompetitionPage = () =>{
    const [competition, setCompetition] = useState();
    const [currentStage, setCurrentStage] = useState();
    const [canEdit, setCanEdit] = useState(true);
    // const [show, setShow] = useState(false);
    const { user } = useAuth();
    console.log('user', user);
    // const [isCreator, setIsCreator] = useState(false);
    console.log('competition?.creator', competition?.creator);
    console.log('user?.data.username', user?.data.username);
    // const isCreator = 
    const {id} = useParams();
    const navigate = useNavigate();
    const [accessModal, setAccessModal] = useState({ open: false, type: '' });

    const checkParticipate = (comp, ids) => {
        
        if (comp.allowed_participant_type === 'ДС' && comp.participate_token) {
            const params = new URLSearchParams(window.location.search);
            const token = params.get('participate_token');
            // console.log('window.location.pathname', window.location.pathname);
            
            if (token) {
                // navigate(`${window.location.pathname}/${ids}/submission?participate_token=${token}`);
                navigate(`/competition/${comp.id}/${ids}/submission?participate_token=${token}`);
            }
        }
    };

    const checkAccess = (comp) => {
        const params = new URLSearchParams(window.location.search);
        
        if (comp.allowed_viewer_type === 'ДС' && comp.view_token) {
            const token = params.get('view_token');
            if (token !== comp.view_token) {
                setAccessModal({ open: true, type: 'view' });
                return;
            } 
        }
    };

    const getCompetition = async () => {
        try {
            const data = await CompetitionService.getOne(id);

            const now = new Date();
            let currentStage = null;
            let canE = canEdit;


            const updatedCompetition = {
                ...data,
                stages: data.stages.map(stage => {
                const updatedStage = { ...stage };
                const startSubmission = new Date(stage.start_of_submission_applications);
                const endSubmission = new Date(stage.end_of_submission_applications);
                const endVoting = new Date(stage.end_of_voting);
                // console.log('stage', stage.name)
                // console.log('endSubmission', endSubmission)
                // console.log('now', now)
            
                if (now < startSubmission) {
                    // console.log('created', stage.name)
                    updatedStage.status = 'created';
                } else if (now <= endSubmission) {
                    // console.log('submission', stage.name)
                    canE = false;
                    currentStage = updatedStage;
                    updatedStage.status = 'submission';
                } else if (now <= endVoting) {
                    // console.log('voting', stage.name)
                    canE = false;
                    currentStage = updatedStage;
                    updatedStage.status = 'voting';
                } else {
                    // console.log('completed', stage.name)
                    canE = false;
                    updatedStage.status = 'completed';
                    if (!updatedStage.finished){
                        console.log('====вызываем завершение====');
                        CompetitionService.completeVoting(updatedStage.id);
                    }
                }
            
                return updatedStage;
                })
            };

            setCanEdit(canE);

            if (!currentStage && updatedCompetition.stages.length > 0) {
                console.log('----not current stage')
                currentStage = updatedCompetition.stages[updatedCompetition.stages.length - 1];
            } else {
                // setShow(true)
            }
            // {console.log('до ----------', data)}
            setCompetition(updatedCompetition);
            checkParticipate(updatedCompetition, currentStage?.id);
            // setIsCreator(competition?.creator === user?.data.username);
            const isCreator = updatedCompetition?.creator === user?.data.username
            console.log('isCreator', isCreator);
            if (!isCreator){
                console.log('не автор, делаем чек аксес');
                console.log(user);
                console.log('не автор, делаем чек аксес');
                checkAccess(updatedCompetition);
            }
            // {console.log('updatedCompetition ----------', updatedCompetition)}
            // {console.log('после ----------', data)}
            setCurrentStage(currentStage?.id);


            
            //JSON.stringify(data)
        } catch (err) {
            console.log(err.message);
        }
    };

    const handleTokenSubmit = (token) => {
        const params = new URLSearchParams(window.location.search);
        params.set(`${accessModal.type}_token`, token);
        navigate(`${window.location.pathname}?${params.toString()}`);
    };

    useEffect(() => {
        // console.log('-------useEffect--------')
        getCompetition();
        // setStatuses();
    },[user]);

    return(
        <>

        {competition && !accessModal.open ? 
        // <h2>{competition.name}</h2> 
        <CompetitionDetail  competition={competition} canEdit={canEdit} setCompetition={setCompetition} currentStage={currentStage} isCreator={competition.creator == user?.data.username}/>
        : <h2>Конкурс не получен</h2>}
                <TokenAccessModal
                open={accessModal.open}
                onClose={() => navigate('/competition')}
                onCloseOk={() => setAccessModal({ open: false, type: 'view' })}
                onTokenSubmit={handleTokenSubmit}
                accessType={accessModal.type}
                
            />
        </>
    )

}

export default CompetitionPage