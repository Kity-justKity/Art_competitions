import styles from "./styles.module.css";
import {useEffect, useState, useReducer} from "react";
import { useNavigate } from 'react-router-dom';
import WorkService from '@/api/WorkService.jsx';
import { useAuth } from '@/context/AuthContext';
import WorkPreview from '@/components/WorkPreview/WorkPreview.jsx';
import EvaluationTable from '@/components/EvaluationTable/EvaluationTable.jsx';

import FollowingWorkService from '@/api/FollowingWorkService.jsx';
import FollowingCompetitionService from '@/api/FollowingCompetitionService.jsx';
import ExtendCompetitionForm from '@/components/ExtendCompetitionForm/ExtendCompetitionForm.jsx';
import EvaluationForm from '@/components/EvaluationForm/EvaluationForm.jsx';
import CompetitionService from '@/api/CompetitionService.jsx';

import {NavLink} from "react-router-dom";

import TokenManagement from '@/components/TokenManagement/TokenManagement.jsx';
import TokenAccessModal from '@/components/TokenAccessModal/TokenAccessModal.jsx';



const CompetitionDetail = ({competition, setCompetition, currentStage, canEdit, isCreator}) =>{

    const ALLOWED_VOTER_TYPE_LABELS = {
        ВП: 'Все посетители сайта',
        АП: 'Авторизованные пользователи',
        УК: 'Участники конкурса',
        ДС: 'Доступ по ссылке',
    };
    
    const ALLOWED_PARTICIPANT_TYPE_LABELS = {
        АП: 'Авторизованные пользователи',
        ДС: 'Доступ по ссылке',
    };
    
    const VOTING_SYSTEM_LABELS = {
        ЗП: 'Система за/против',
        БС: 'Балльная система',
    };
    
    const WINNER_DETERMINATION_SYSTEM_LABELS = {
        ПР: 'Перейти порог',
        НБ: 'Набрать наивысший балл',
    };

    const [works, setWorks] = useState({});
    const { user } = useAuth();
    const [filteredWorks, setFilteredWorks] = useState({});
    const [activeStageId, setActiveStageId] = useState();
    // competition.stages[0]?.id || null
    const [activeStage, setActiveStage] = useState();
    const [accessModal, setAccessModal] = useState({ open: false, type: '' });
    // competition?.stages[0] || null
    const [activeTab, setActiveTab] = useState('all');
    const [myWorks, setMyWorks] = useState([]);
    const [worksForTable, setWorksForTable] = useState();
    
    const [onlyStage, setOnlyStage] = useState();
    const [evaluateIds, setEvaluateIds] = useState([]);
    const [updateFlag, forceUpdate] = useReducer((x) => x + 1, 0);
    const [conditionTypes, setConditionTypes] = useState([]);
    const [conditionsByType, setConditionsByType] = useState({});
    const [materialTypes, setMaterialTypes] = useState([]);
    const [materialsByType, setMaterialsByType] = useState({});

    const navigate = useNavigate();

    const [showEditForm, setShowEditForm] = useState(false);
    const [showVoteForm, setShowVoteForm] = useState(false);
    const [displayMode, setDisplayMode] = useState('grid'); // 'grid' или 'table'
  

    const calculateAverageEvaluations = (works) => {
        console.log('works', works);
        return works.map(work => {
        if (!work.evaluations || work.evaluations.length === 0) {
            return { ...work, averageEvaluations: {} };
        }
        
        // Группируем оценки по критериям
        const evaluationsByCriterion = work.evaluations.reduce((acc, evaluation) => {
            if (!acc[evaluation.evaluation_criterion]) {
            acc[evaluation.evaluation_criterion] = [];
            }
            acc[evaluation.evaluation_criterion].push(evaluation.evaluation);
            return acc;
        }, {});
        
        // Рассчитываем среднее для каждого критерия
        const averageEvaluations = Object.entries(evaluationsByCriterion).reduce((acc, [criterionId, evaluations]) => {
            acc[criterionId] = evaluations.reduce((sum, val) => sum + val, 0) / evaluations.length;
            return acc;
        }, {});
        
        return { ...work, averageEvaluations };
        });
    };

    // const [winners, setWinners] = useState([]);

    // console.log();


    const [inMarkbook, setInMarkbook] = useState(false);
    const checkMarkbooks = async () => {
        if (user){
            try {
                
                const respData = await FollowingCompetitionService.check(competition.id);
                if (respData) {
                    setInMarkbook(true);

                }
            } catch (err) {
                console.log(err.message);
            }
        }
    };

    const addMarkbook = async () => {      
        try {
            await FollowingCompetitionService.post({competition: competition.id})
            setInMarkbook(true)
        } catch (err) {
            console.log(err.message);
        }

    };

    const delMarkbook = async () => {
        try {
            await FollowingCompetitionService.delete({competition: competition.id})
            setInMarkbook(false)
        } catch (err) {
            console.log(err.message);
        }
        
    };

    const handleMarkbook = () =>{
        if (inMarkbook){
            delMarkbook();
        } else {
            addMarkbook();
        }
    }

    const handleEditDate = () => {
        setShowEditForm(true);
    };

    const handleCancelEdit = () => {
        setShowEditForm(false);
    };

    const handleDateUpdated = async (updatedStage) => {
        const updatedStages = competition.stages.map(stage => 
            stage.id === updatedStage.id ? { ...stage, ...updatedStage } : stage
        );
    
        setCompetition({ ...competition, stages: updatedStages });
        setShowEditForm(false);
    };


    // const getTypeText = (code, choices) => {
    //     return choices[code] || code;
    // };


    // const fetchWinners = async () => {
    //     try {        
    //         // const winnersData = await WorkService.getWinners(

    //         //     activeStageId
    //         // );

    //         const winnersData = await WorkService.getAll(

    //             activeStageId
    //         );
    //         console.log('-----winnersData', winnersData)
    //         www = true
    //         setWinners(winnersData);       
    //     } catch (error) {
    //         console.error('Ошибка загрузки данных:', error);
    //     }
    // };

    useEffect(() => {
        if (activeStage?.status === 'completed') {
            console.log('этот этап завершён')
            setActiveTab('winners')
            // fetchWinners();
        }
    }, [activeStageId]);

    // const filterWorks = async (worksData) => {
    //     const newMyWorks = [];

    //     for (const stage of Object.keys(worksData)) {
    //         for (const work of worksData[stage]) {
    //             if (user && work.participant.user_id === user.data.id) {
    //                 newMyWorks.push(work);
    //             }

    //             let is_auth = false
    //             if (user){
    //                 is_auth = true
    //                 try {
    //                     const check_data = await FollowingWorkService.check(work.id);
    //                     work.is_viewed = check_data?.is_viewed || false;
    //                     work.is_following = check_data?.is_following || false;
    //                 } catch (error) {
    //                     console.error('Error checking work status:', error);
    //                     work.is_viewed = false;
    //                     work.is_following = false;
    //                     continue; 
    //                 }
    //             }

    //             try {
    //                 const currEvaluationData = await WorkService.count_evol(work.id);
    //                 work.curr_evaluation = currEvaluationData.total_votes;

    //                 const checkEvolData = await WorkService.check_evaluated(work.id, is_auth);
    //                 work.is_evaluated = checkEvolData.is_evaluated;
                    
    //             } catch (error) {
    //                 console.error('Error checking work evaluation:', error);
    //                 continue; 
    //             }

    //         }
    //     }

    //     setMyWorks(newMyWorks);
    // };

    const filterWorks = async (worksData) => {
        const newMyWorks = [];
        const updatedWorks = {}; 
    

        for (const stage of Object.keys(worksData)) {
            updatedWorks[stage] = [];
            
            for (const work of worksData[stage]) {

                const updatedWork = { ...work };
    
                if (user && updatedWork.participant.user_id === user.data.id) {
                    newMyWorks.push(updatedWork);
                }
    
                let is_auth = false;
                if (user) {
                    is_auth = true;
                    try {
                        const check_data = await FollowingWorkService.check(updatedWork.id);
                        updatedWork.is_viewed = check_data?.is_viewed || false;
                        updatedWork.is_following = check_data?.is_following || false;
                    } catch (error) {
                        console.error('Error checking work status:', error);
                        updatedWork.is_viewed = false;
                        updatedWork.is_following = false;
                    }
                }
    
                try {
                    const currEvaluationData = await WorkService.count_evol(updatedWork.id);
                    updatedWork.curr_evaluation = currEvaluationData.total_votes;
    
                    const checkEvolData = await WorkService.check_evaluated(updatedWork.id, is_auth);
                    updatedWork.is_evaluated = checkEvolData.is_evaluated;
                    // console.log('-----name ', updatedWork.name, '-- is_evaluated --', updatedWork.is_evaluated);
                } catch (error) {
                    console.error('Error checking work evaluation:', error);
                }
    
                updatedWorks[stage].push(updatedWork); 
            }
        }
    

        setWorks(updatedWorks); 
        setMyWorks(newMyWorks); 
    };

    const fetchWorks = async () => {
        try {
            const workData = await WorkService.getAll({ competition: competition?.id });
            console.log();
            
            const groupedWorks = {};
            workData.forEach(work => {
 
                const stage = work.competition_stage.id;
                if (!groupedWorks[stage]) {
                    groupedWorks[stage] = [];
                }
                groupedWorks[stage].push(work);
            });
            setWorks(groupedWorks);
            filterWorks(groupedWorks);

            if (!competition.many_stages){
                const only_id = competition.stages[0]?.id;
                setOnlyStage(only_id);
            }
        } catch (error) {
            console.error('Ошибка загрузки работ:', error);
        }
    };

    useEffect(() => {
        checkMarkbooks();
        fetchWorks();
        setActiveStageId(currentStage)
        console.log('currentStage', currentStage)
    }, []);

    const fetchConditions = async (actStage) => {
        try {
            // const typesResponse = await ConditionService.getTypes();
            const conditionsData = actStage?.conditions;
            // setConditionTypes(typesResponse.data);
            
            const groupedConditions = {};
            const types = [];
            const groupedMaterials = {};
            const typesMat = [];
            console.log(conditionsData);
            conditionsData.forEach(condition => {
                const type = condition.condition_type;
                let words = type.name.split(' ')
                const lastWord = words[words.length - 1];
                if (lastWord === "материалы"){
                    if (!groupedMaterials[type.id]) {
                        groupedMaterials[type.id] = [];
                        typesMat.push(type);
                    }
                    groupedMaterials[type.id].push(condition);

                } else if (type.id != 1){
                    if (!groupedConditions[type.id]) {
                        groupedConditions[type.id] = [];
                        types.push(type);
                    }
                    groupedConditions[type.id].push(condition);
                }
                
            });
            setConditionTypes(types);
            setConditionsByType(groupedConditions);
            setMaterialTypes(typesMat);
            setMaterialsByType(groupedMaterials);
            //console.log(groupedConditions);
        } catch (error) {
            console.error('Ошибка загрузки условий:', error);
        }
    };

    useEffect(() => {
        setActiveStage(competition.stages.find(s => s.id === activeStageId))
        fetchConditions(competition.stages.find(s => s.id === activeStageId));
        
    }, [activeStageId]);


    useEffect(() => {
        if (!works) return;
        
        const newFilteredWorks = {};
        
        Object.keys(works).forEach(stage => {
            newFilteredWorks[stage] = works[stage].filter(work => {
                // console.log('work.participant.user_id', work.participant.user_id)
                // console.log('user.data.id', user?.data.id)
                // console.log('work.status == "Р"', user && work.participant.user_id == user.data.id && work.status == 'Р')
                // console.log('activeTab', activeTab);
                switch (activeTab) {
                    case 'published':
                        return isCreator ? work.status == 'О' :
                        (user && work.participant.user_id === user.data.id && work.status == 'О');
                    case 'consideration':
                        console.log('consideration');
                        return isCreator ? work.status == 'Р' : (user && work.participant.user_id == user.data.id && work.status == 'Р');
                    case 'correction':
                        return isCreator ? work.status == 'И' :
                        (user && work.participant.user_id === user.data.id && work.status == 'И');
                    case 'disqualified':
                        return isCreator ? work.status == 'Д' :
                        (user && work.participant.user_id === user.data.id && work.status == 'Д');
                    case 'winners':
                        
                        return work.winner;

                    case 'viewed':
                        return work.is_viewed;
                    case 'following':
                        return work.is_following;
                    case 'my':
                        console.log('work.participant.user_id', work.participant.user_id);
                        console.log('user?.id', user?.data.id);
                        
                        return user && work.participant.user_id == user?.data.id;
                    
                    default:
                        // console.log('work.status != Д;')
                        return work.status != 'Д';


                }
            });
            // console.log('newFilteredWorks[stage]', newFilteredWorks[stage])
            
        });
        // console.log('newFilteredWorks', newFilteredWorks)
        setFilteredWorks(newFilteredWorks);
        setWorksForTable(calculateAverageEvaluations(newFilteredWorks[activeStageId] || []));
        // console.log('filteredWorks[0]?.name', filteredWorks[0]?.name)
    }, [activeTab, works, user]);



    const updateWork = (updatedWork) => {
        setWorks(prevWorks => {
            const newWorks = {...prevWorks};
            Object.keys(newWorks).forEach(stage => {
                newWorks[stage] = newWorks[stage].map(work => 
                work.id === updatedWork.id ? {...work, ...updatedWork} : work
                );
            });
            return newWorks;
        });
        console.log('------------должен быть перерендер, updateWork')
        forceUpdate();
    };


    // const incrementEvaluation = (incrementValue) => {
    //     setWorks(prevWorks => {
    //         const newWorks = { ...prevWorks };
    //         Object.keys(newWorks).forEach(stage => {
    //             newWorks[stage] = newWorks[stage].map(work => {
    //                 if (work.is_evaluated) {
    //                     return { 
    //                         ...work, 
    //                         curr_evaluation: work.curr_evaluation + incrementValue 
    //                     };
    //                 }
    //                 return work;
    //             });
    //         });
    //         return newWorks;
    //     });
    // };

    const incrementEvaluation = (incrementValue, idw) => {
        setWorks(prevWorks => {
            const newWorks = { ...prevWorks };
            Object.keys(newWorks).forEach(stage => {
                newWorks[stage] = newWorks[stage].map(work => {
                    if(idw){
                        if (work.id == idw) {
                            return { 
                                ...work, 
                                curr_evaluation: work.curr_evaluation + incrementValue 
                            };
                        }
                    } else {
                        if (work.is_evaluated) {
                            return { 
                                ...work, 
                                curr_evaluation: work.curr_evaluation + incrementValue 
                            };
                        }
                    }
                    return work;
                });
            });
            return newWorks;
        });
        forceUpdate();
    };

    const handleVoteClick = async (n_token) => {
        if (competition.allowed_voter_type === 'ДС') {
            const params = new URLSearchParams(window.location.search);
            let token = params.get('vote_token');
            if (!token) {
                token = n_token
            }
            
            if (!token) {
                setAccessModal({
                    open: true,
                    type: 'vote',
                    
                });
                return;
            }

            const type = 'vote_token'
            const comp = competition.id
            try{
                const check_token = await CompetitionService.check_token({type, token, comp});
            
            
            if (!check_token.right){
                setAccessModal({
                    open: true,
                    type: 'vote',
                   
                });
                return;
            }
        } catch {
            console.log();
        }
        } 
        handleTokenVoteSubmit()
        

    };

    const handleTokenVoteSubmit = () => {
        setShowVoteForm(true)

        // const params = new URLSearchParams(window.location.search);
        // params.set(`${accessModal.type}_token`, token);
        // navigate(`${window.location.pathname}/${activeStageId}/submission?participate_token=${token}`);
    };

    const handleParticipateClick = () => {
        if (competition.allowed_participant_type === 'ДС' && competition.participate_token) {
            const params = new URLSearchParams(window.location.search);
            const token = params.get('participate_token');
            
            if (!token) {
                setAccessModal({
                    open: true,
                    type: 'participate',
                    // redirectTo: `/competition/${competition.id}/${activeStageId}/submission?participate_token=${token}`
                });
                return;
            }
        } else {
            navigate(`/competition/${competition.id}/${activeStageId}/submission`);
        }
    };
    
    const handleTokenSubmit = (token) => {
        // Добавляем токен к URL и перезагружаем страницу
        const params = new URLSearchParams(window.location.search);
        params.set(`${accessModal.type}_token`, token);
        navigate(`${window.location.pathname}/${activeStageId}/submission?participate_token=${token}`);
    };

    // const addEvaluateIds = (index) => {
    //     setEvaluateIds([...evaluateIds, index]);
    // };

    // const removeEvaluateIds = (index) => {
    //     setEvaluateIds(evaluateIds.filter((i) => i !== index));
    // };

    const handleEditClick = () => {
        navigate(`/competition/${competition.id}/edit`);
    }

    return (
<>
        {showEditForm ? (
            <ExtendCompetitionForm 
            idc={competition.id}
                stage={activeStage}
                onCancel={handleCancelEdit}
                onSuccess={handleDateUpdated}
            />
        ) : (
        <div className={styles.competitionContainer}>

            <div className={styles.competitionHeader}>
                <div className={styles.competitionHead}>
                <button className={styles.bookmark_btn}  onClick={() =>  handleMarkbook()}>
                    {/* <img src={import.meta.env.VITE_API_URL + "bookmark.png"} alt="В закладки"/> */}
                    {inMarkbook ? 'Убрать из закладок' : 'В закладки' }
                </button>
                <h1>{competition.name}</h1>
                </div>
                <p>{competition.description}</p>
                
                <div className={styles.competitionInfo}>
                    <div className={styles.infoBlock}>
                        <h3>Параметры конкурса</h3>
                        <p><strong>Создатель: </strong> {competition.creator}</p>
                        <p><strong>Кто может просматривать: </strong> 
                        {ALLOWED_VOTER_TYPE_LABELS[competition.allowed_viewer_type]}</p>
                        {/* <p><strong>Кто может голосовать:</strong> {competition.allowed_voter_type}</p>
                        <p><strong>Кто может участвовать:</strong> {competition.allowed_participant_type}</p>
                        <p><strong>Система голосования:</strong> {competition.voting_system}</p>
                        <p><strong>Система определения победителей:</strong> {competition.winner_determination_system}</p> */}
                        <p>
                        <strong>Кто может голосовать: </strong>
                        {ALLOWED_VOTER_TYPE_LABELS[competition.allowed_voter_type] || competition.allowed_voter_type}
                        </p>
                        <p>
                        <strong>Кто может участвовать: </strong>
                        {ALLOWED_PARTICIPANT_TYPE_LABELS[competition.allowed_participant_type] || competition.allowed_participant_type}
                        </p>
                        <p>
                        <strong>Система голосования: </strong>
                        {VOTING_SYSTEM_LABELS[competition.voting_system] || competition.voting_system}
                        </p>
                        
                        <p><strong>Участие с несколькими работами: </strong> {competition.prohibit_multiple_participation ? 'Запрещено' : 'Разрешено'}</p>
                        <p>
                        <strong>Система определения победителей: </strong>
                        {WINNER_DETERMINATION_SYSTEM_LABELS[competition.winner_determination_system] || competition.winner_determination_system}
                        </p>

                        {competition.voting_system == 'ЗП' && (<>
                        {competition.min_votes && <p><strong>Минимальное количество голосов: </strong> {competition.min_votes}</p>}
                        {competition.number_of_winners && <p><strong>Количество победителей: </strong> {competition.number_of_winners}</p>}
                        </>)}

                    </div>
                </div>
                {isCreator && (competition.allowed_viewer_type === 'ДС' || competition.allowed_voter_type === 'ДС' || competition.allowed_participant_type === 'ДС') &&
                <div className={styles.Management}>
                    <TokenManagement competition={competition} />
                </div>}
                {isCreator && canEdit && <>
                <button className={styles.editButton} onClick={() => handleEditClick()} >
                        изменить параметры
                        </button>
                        {/* <button className={styles.editButton} onClick={() => handleEditClick()} >
                        удалить конкурс
                        </button> */}
                        </>}
            </div>


            {competition.stages.length > 1 && (
                <div className={styles.stageTabs}>
                    {competition.stages.map(stage => (
                        <button
                            key={stage.id}
                            className={`${styles.stageTab} ${activeStageId === stage.id ? styles.active : ''}`}
                            onClick={() => setActiveStageId(stage.id)}
                        >
                            {stage.name}
                        </button>
                    ))}
                </div>
            )}

            {competition.stages.length > 0 && (
                <div className={styles.stageInfo}>
                    <h2>{activeStage?.name || competition.stages[0].name}</h2>
                    <div className={styles.stageDates}>
                        {/* <p><strong>Текущая стадия:</strong> {activeStage.status}</p> */}
                        <p><strong>Прием работ:</strong> {new Date(activeStage?.start_of_submission_applications || competition.stages[0].start_of_submission_applications).toLocaleDateString()} - {new Date(activeStage?.end_of_submission_applications || competition.stages[0].end_of_submission_applications).toLocaleDateString()}</p>
                        <p><strong>Голосование:</strong> {new Date(activeStage?.start_of_voting || competition.stages[0].start_of_voting).toLocaleDateString()} - {new Date(activeStage?.end_of_voting || competition.stages[0].end_of_voting).toLocaleDateString()}</p>
                    </div>


                    <div className={styles.stageConditions}>
                        <h3>Условия участия</h3>
                        
                        {conditionTypes.map(type => (
                            <div key={type.id} className={styles.condition_type_group}>
                                <h4>{type.name}</h4>
                                {conditionsByType[type.id]?.map(condition => (
                                    <div key={condition.id} className={styles.filter_group}>
                                        <p>
                                            {condition.name}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                    {materialTypes.length > 0 && 
                    <div className={styles.filter_section}>
                    <h3>Материалы</h3>

                    {materialTypes.map(type => (
                        <div key={type.id} className={styles.condition_type_group}>
                            <h4>{type.name}</h4>
                            {materialsByType[type.id]?.map(condition => (
                                <div key={condition.id} className={styles.filter_group}>
                                    <p>
                                        {condition.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ))}
                    </div>}

                    <div className={styles.stageCriteria}>
                        <h3>Критерии оценки</h3>
                        
                        {/* {activeStage?.criteria.map(criterion => (
                            <div key={criterion.id} className={styles.criterion}>
                                <h4>{criterion.name}</h4>
                              
                                    <div className={styles.criterion_group}>
                                        <p>
                                            {criterion.description}
                                        </p>
                                        <p>
                                            {criterion.max_evaluation}
                                        </p>
                                        <p>
                                            {criterion.threshold}
                                        </p>
                                    </div>
                               
                            </div>
                        ))} */}
                        {competition?.voting_system == 'БС' && activeStage?.criteria.length > 0 && (<>
                        <table className={styles.criteriaTable}>
                        <thead>
                            <tr>
                            <th>Название</th>
                            <th>Описание критерия</th>
                            <th>Максимальная оценка</th>
                            <th>Порог</th>
                            </tr>
                        </thead>
                        <tbody>
                            {activeStage?.criteria.map(criterion => (
                            <tr key={criterion.id}>
                                <td>{criterion.name}</td>
                                <td>{criterion.description}</td>
                                <td>{criterion.max_evaluation}</td>
                                <td>{criterion.threshold}</td>
                            </tr>
                            ))}
                        </tbody>
                        </table>
                        </>)}
                    </div>


                    {activeStage?.status === 'created' && 
                    (<>
                        <h3>Прием заявок еще не начат</h3>
                        {isCreator ? (<>
                            </>) : (<>
                            <p>Вы сможете подать заявку для участия с {new Date(activeStage?.start_of_submission_applications).toLocaleDateString()}</p>
                            </>) }
                    </>)}

                    {activeStage?.status === 'submission'  && 
                    (<>
                        <h3>Идет прием заявок</h3>
                        {isCreator ? (<>

                        <button className={styles.editButton} onClick={() => handleEditDate()} >
                        продлить прием заявок
                        </button>
                        </>) : (<>

                        <p>Вы можете подать заявку для участия до {new Date(activeStage?.end_of_submission_applications).toLocaleDateString()}</p>
                        {user ? (
                        // <NavLink to={'/competition/' + competition.id + '/' + activeStageId + '/submission'}>
                        <button className={styles.submitWorkButton} onClick={() => handleParticipateClick()} >
                            Подать заявку
                        </button>
                        /* </NavLink> */
                        ): (<>
                        Чтобы участвовать в конкурсе необходиом авторизоваться
                        </>)}
                        </>)
                        }
                    </>)}

                    {activeStage?.status === 'voting'  && (<>
                    <h3>Идет голосование</h3>
                    {isCreator ? (<>
                        <button className={styles.editButton} onClick={() => handleEditDate()} >
                        продлить голосование
                        </button>
                        </>) : (<>
                        {console.log('competition?.voting_system', competition?.voting_system)}
                       {competition?.voting_system === 'БС' && (<>
                        showVoteForm ? 
                        <button className={styles.submitWorkButton} onClick={() => setShowVoteForm(false)} >
                            Отменить
                        </button> :
                        <button className={styles.submitWorkButton} onClick={() => handleVoteClick()} >
                            Оценить работы
                        </button></>)}</>)

                        }
                    </>)}
                    {activeStage?.status === 'completed'  && (<><h3>Голосование завершено</h3></>)}
                

                </div>
            )}

            {/* == */}

            {!showVoteForm ? (<>

            <div className={styles.workTabs}>

                {activeStage?.status === 'submission' && (<>
                {(user && myWorks.length > 0 || isCreator) && (<>
                    <button
                        className={`${styles.workTab} ${activeTab === 'published' ? styles.active : ''}`}
                        onClick={() => setActiveTab('published')}
                    >
                        Одобренные заявки
                    </button>
                    <button
                        className={`${styles.workTab} ${activeTab === 'consideration' ? styles.active : ''}`}
                        onClick={() => setActiveTab('consideration')}
                    >
                        {isCreator ? 'Требуют рассмотрения' : 'Отправлены на рассмотрение'}
                    </button>
                    <button
                        className={`${styles.workTab} ${activeTab === 'correction' ? styles.active : ''}`}
                        onClick={() => setActiveTab('correction')}
                    >
                        {isCreator ? 'Отправлены на исправление' : 'Требуют исправления'}
                    </button>
                    <button
                        className={`${styles.workTab} ${activeTab === 'disqualified' ? styles.active : ''}`}
                        onClick={() => setActiveTab('disqualified')}
                    >
                        Отклонённые заявки
                    </button>
            
                </>)}
                </>)}


                {(activeStage?.status === 'voting' || activeStage?.status === 'completed') && (<>
                {activeStage?.status === 'completed' &&                     
                    <button
                        className={`${styles.workTab} ${activeTab === 'winners' ? styles.active : ''}`}
                        onClick={() => setActiveTab('winners')}
                    >
                        Победители
                    </button>}
                    <button
                        className={`${styles.workTab} ${activeTab === 'all' ? styles.active : ''}`}
                        onClick={() => setActiveTab('all')}
                    >
                        Все работы
                    </button>
                {isCreator ? (<>

                    <button
                        className={`${styles.workTab} ${activeTab === 'following' ? styles.active : ''}`}
                        onClick={() => setActiveTab('following')}
                    >
                        Закладки
                    </button>
                    {activeStage?.status === 'voting' &&  (<>                   
                    <button
                        className={`${styles.workTab} ${activeTab === 'consideration' ? styles.active : ''}`}
                        onClick={() => setActiveTab('consideration')}
                    >
                        Жалобы
                    </button>
                    <button
                        className={`${styles.workTab} ${activeTab === 'correction' ? styles.active : ''}`}
                        onClick={() => setActiveTab('correction')}
                    >
                        Отправлены на исправление
                    </button></>)
                    }
                    <button
                        className={`${styles.workTab} ${activeTab === 'disqualified' ? styles.active : ''}`}
                        onClick={() => setActiveTab('disqualified')}
                    >
                        Дисквалифицированы
                    </button>

                </>) : (<>

                    <button
                        className={`${styles.workTab} ${activeTab === 'viewed' ? styles.active : ''}`}
                        onClick={() => setActiveTab('viewed')}
                    >
                        Просмотренные
                    </button>

                    <button
                        className={`${styles.workTab} ${activeTab === 'following' ? styles.active : ''}`}
                        onClick={() => setActiveTab('following')}
                    >
                        Закладки
                    </button>

                    {user && myWorks.length > 0 && (
                        <button
                            className={`${styles.workTab} ${activeTab === 'my' ? styles.active : ''}`}
                            onClick={() => setActiveTab('my')}
                        >
                            Мои работы
                        </button>
                    )}
                
                </>)}
                </>)}                
            </div>
            {competition.show_current_evaluation && competition?.voting_system == 'БС' &&
            <div className={styles.displayModeToggle}>
                <button
                className={`${styles.displayModeButton} ${displayMode === 'grid' ? styles.active : ''}`}
                onClick={() => setDisplayMode('grid')}
                >
                <i className="fas fa-th-large"></i> Лента работ
                </button>
                <button
                className={`${styles.displayModeButton} ${displayMode === 'table' ? styles.active : ''}`}
                onClick={() => setDisplayMode('table')}
                >
                <i className="fas fa-table"></i> Таблица оценок
                </button>
            </div>}

            { activeStage?.status !== 'created' && (
                <>
                <div className={styles.worksGrid}>
                {filteredWorks[activeStageId]?.length > 0 ? (


                    displayMode === 'grid' ? (
                        <div className={styles.worksGrid}>
                        {filteredWorks[activeStageId]
                        .map(work => (
                            <WorkPreview key={`${work.id}-${work.curr_evaluation}`}
                            // key={work.id} 
                            work={work} updateWork={updateWork} idc={competition.id} ids={activeStageId}
                                showMarkbook={true} isCreator={isCreator} show_current_evaluation={competition.show_current_evaluation}
                                status={activeStage?.status} incrementEvaluation={incrementEvaluation} forceUpdate={forceUpdate}
                                showVote={competition?.voting_system == 'ЗП'}

                            />
                        ))}
                        </div>
                    ) : (
                        <EvaluationTable 
                        works={worksForTable}
                        criteria={activeStage.criteria}
                        showCurrentEvaluation={competition.show_current_evaluation}
                        isCreator={isCreator}
                        />
                    )
                    
                    



                ) : (<>
                    {((user && myWorks.length > 0) || isCreator)  && (<><p>Нет работ для отображения</p></>) }
                    
                    </>)}
                </div>
                </>
            )
            
            }

            </>) : (<>
            
                <EvaluationForm 
                works={filteredWorks[activeStageId]} 
                criteria={activeStage?.criteria} 
                stageId={activeStageId}
                setShowVoteForm={setShowVoteForm}
                />
            </>)}
            <TokenAccessModal
                open={accessModal.open}
                onClose={() => setAccessModal({ ...accessModal, open: false })}
                onCloseOk={() => setAccessModal({ ...accessModal, open: false })}
                onTokenSubmit={accessModal.type == 'participate' ? handleTokenSubmit : handleVoteClick}
                accessType={accessModal.type}
            />
        </div>)}</>
    );
};

export default CompetitionDetail;