import styles from "./styles.module.css";
import {useEffect, useState} from "react";
import FollowingCompetitionService from '@/api/FollowingCompetitionService.jsx';
import { useAuth } from '@/context/AuthContext';
import {NavLink} from "react-router-dom";
import { toast } from 'react-toastify';


const CompetitionPreview = ({comp, isFullView, updateCompetition}) =>{
    const [isFullViewLocal, setIsFullViewLocal] = useState(isFullView);
    const [inMarkbook, setInMarkbook] = useState(false);
    const [currentStage, setCurrentStage] = useState();
    const [activeStageId, setActiveStageId] = useState(currentStage || comp?.stages[0]?.id || null);
    const [activeStage, setActiveStage] = useState(comp?.stages[currentStage] || comp?.stages[0] || null);
    const { user } = useAuth();
    const checkMarkbooks = async () => {
        if (!user) {
            return
        }
        try {

            const respData = await FollowingCompetitionService.check(comp?.id);
            // console.log('проверили закладки', comp.id)
            // console.log(respData);
            if (respData) {
                setInMarkbook(true);
                // console.log('закладка есть', comp.id)
            }
        } catch (err) {
            console.log(err.message);
        }
    };

    const addMarkbook = async () => {      
        try {
            await FollowingCompetitionService.post({competition: comp?.id})
            console.log(`добавлен в закладки ${comp?.id} конкурс`)
            setInMarkbook(true)
        } catch (err) {
            console.log(err.message);
        }

    };

    const delMarkbook = async () => {
        try {
            await FollowingCompetitionService.delete({competition: comp?.id})
            console.log(`удалили из закладок ${comp?.id} конкурс`)
            setInMarkbook(false)
        } catch (err) {
            console.log(err.message);
        }
        
    };

    useEffect(() => {
        checkMarkbooks();

        const now = new Date();
        let currentStage = null;



        const updatedCompetition = {
            ...comp,
            stages: comp?.stages.map(stage => {
            let updatedStage = { ...stage };
            const startSubmission = new Date(stage.start_of_submission_applications);
            const endSubmission = new Date(stage.end_of_submission_applications);
            const endVoting = new Date(stage.end_of_voting);
            // console.log('endSubmission', endSubmission)
            // console.log('now', now)
        
            if (now < startSubmission) {
                console.log('createff')
                updatedStage.status = 'created';
            } else if (now <= endSubmission) {
                currentStage = updatedStage;
                updatedStage.status = 'submission';
            } else if (now <= endVoting) {
                currentStage = updatedStage;
                updatedStage.status = 'voting';
            } else {
                updatedStage.status = 'completed';
            }
        
            return updatedStage;
            })
        };

        if (!currentStage && updatedCompetition.stages.length > 0) {
            currentStage = updatedCompetition.stages[updatedCompetition.stages.length - 1];
            {console.log('currentStage----------', currentStage)}
        }
        // {console.log('до ----------', comp)}
        // updateCompetition(updatedCompetition);
        comp = updatedCompetition;
        // {console.log('updatedCompetition ----------', updatedCompetition)}
        // {console.log('после ----------', comp)}
        setCurrentStage(currentStage?.id);
        setActiveStageId(currentStage?.id)
        // console.log('-------проверили избранное-------------', comp.id)
    }, []);

    useEffect(() => {       
        setIsFullViewLocal(isFullView);
    },[isFullView]);

    useEffect(() => {
        setActiveStage(comp?.stages.find(s => s.id === activeStageId))
    }, [activeStageId]);


    const showToast = () => {
        toast("Авторизуйтесь, чтобы добавить конкурс в избранное", { autoClose: 3000});
    };


    const handleMarkbook = () =>{
        if (!user){
            showToast();
            return
        }

        if (inMarkbook){
            delMarkbook(comp?.id);
        } else {
            addMarkbook(comp?.id);
        }
    }

    return(
        <li key={comp?.id} className={styles.competition_card}>
            <div className={styles.competition_card_header}>
                <button className={styles.bookmark_btn}  onClick={() =>  handleMarkbook()}>
                    {/* <img src={import.meta.env.VITE_API_URL + "bookmark.png"} alt="В закладки"/> */}
                    {inMarkbook ? 'Убрать из закладок' : 'В закладки' }
                </button>
                <NavLink to={'/competition/' + comp?.id}>
                <h3 className={styles.competition_title}>
                    {comp?.name}
                </h3>
                </NavLink>

            </div>

<p className={styles.competition_description}>
            {comp?.description}
        </p>
        
        <div className={styles.competition_main_info}>
            {/* <p className={styles.section_label}>Общая информация</p> */}
            
            <div className={styles.info_row}>
                <span className={styles.info_label}>Создатель:</span>
                <span className={styles.info_value}>{comp?.creator}</span>
            </div>

            {isFullViewLocal && (<>
            
            <div className={styles.info_row}>
                <span className={styles.info_label}>Тип голосования:</span>
                <span className={styles.info_value}>
                    {comp?.voting_system === 'ЗП' ? 'Система за/против' : 'Балльная система'}
                </span>
            </div>
            </>)}
        </div>
        
        <div className={styles.competition_stage_info}>

        {comp?.stages.length > 1 && (<>
            <p className={styles.section_label}>Текущий этап</p>
            
            <div className={styles.info_row}>
                <span className={styles.info_label}>Название:</span>
                <span className={styles.info_value}>{activeStage?.name}</span>
            </div>
            </>)}
            <div className={styles.info_row}>
                <span className={styles.info_label}>Статус:</span>
                <span className={styles.info_value}>
                    {activeStage?.status === 'submission' ? 'Идёт подача заявок' : 
                     activeStage?.status === 'voting' ? 'Идёт голосование' : 
                     activeStage?.status === 'completed' ? 'Завершён' : 
                    //  activeStage?.status === 'created' && 
                     'Создан'}
                </span>
            </div>

            {isFullViewLocal && (<>
            
            <div className={styles.info_row}>
                <span className={styles.info_label}>Даты:</span>
                <div className={styles.info_values_column}>
                    <span className={styles.info_value}>
                        {activeStage?.start_of_submission_applications} - {activeStage?.end_of_submission_applications}
                    </span>
                    {activeStage?.status === 'voting' || activeStage?.status === 'completed' ? (
                        <span className={styles.info_value}>
                            Голосование: {activeStage?.start_of_voting} - {activeStage?.end_of_voting}
                        </span>
                    ) : null}
                </div>
            </div>
            
            <p className={styles.section_label}>Условия участия</p>
            {activeStage?.conditions.map(condition => (
                <div key={condition.id} className={styles.info_row}>
                    <span className={styles.info_label}>{condition.condition_type.name}:</span>
                    <span className={styles.info_value}>{condition.name}</span>
                </div>
            ))}
            </>)}
        </div>
            <button className={styles.fullview_btn}  onClick={() => setIsFullViewLocal(!isFullViewLocal)}>
                    {/* <img src={import.meta.env.VITE_API_URL + "bookmark.png"} alt="Подробнее"/> */}
                    {isFullViewLocal ? 'Свернуть' : 'Подробнее'}
            </button>

            {comp?.stages.length > 1 && (
                <div className={styles.stageTabs}>
                    {comp?.stages.map((stage, index) => (
                        <button
                            key={stage.id}
                            className={`${styles.stageTab} ${activeStageId === stage.id ? styles.active : ''}`}
                            onClick={() => setActiveStageId(stage.id)}
                        >
                            
                            {index + 1}
                        </button>
                    ))}
                </div>
            )}
        </li>
    )
}

export default CompetitionPreview