import styles from "./styles.module.css";
import {useEffect, useState, useRef} from "react";
import WorkService from '@/api/WorkService.jsx';
import CommentService from '@/api/CommentService.jsx';
import FollowingWorkService from '@/api/FollowingWorkService.jsx';
import CompetitionService from '@/api/CompetitionService.jsx';
import ClaimService from '@/api/ClaimService.jsx';
import { useParams } from "react-router-dom";
import ReportModal from '@/components/ReportModal/ReportModal.jsx';
import WorkForm from '@/components/WorkForm/WorkForm.jsx'; 
import { useAuth } from '@/context/AuthContext';




const WorkPage = () =>{
    const [competition, setCompetition] = useState();
    const [work, setWork] = useState();
    const [claims, setClaims] = useState([]);
    const [comments, setComments] = useState();
    const [inMarkbook, setInMarkbook] = useState(false);
    const [currentStage, setCurrentStage] = useState();
    const {id, ids, idc} = useParams();
    const [showReportModal, setShowReportModal] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [ReportStatus, setReportStatus] = useState();

    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [newComment, setNewComment] = useState('');
    const commentsRef = useRef(null);
    const { user } = useAuth();
    const isCreator = user?.data.id === competition?.creator_id;
    const isAuthor = user?.data.id === work?.participant.user_id
    // const [isAuthor, setIsAuthor] = useState();
    const [isComplaint, setIsComplaint] = useState();
    const [isDisqualification, setIsDisqualification] = useState(false);
    
    // const handleReport = () => {
    //     setShowReportModal(true);
    // };
    

    const handleEditWork = () => {
        setShowEditForm(true);
    };

    const handleCancelEdit = () => {
        setShowEditForm(false);
    };

    const handleWorkUpdated = async (updatedWork) => {
        setWork(updatedWork);
        setShowEditForm(false);
        // Обновляем статус жалоб, если работа была на исправлении
        // if (work.status === 'И') {
        //     updateAllClaimsStatus('Р');
        //     ClaimService.change({work: work.id, status: 'Р'});
        // }
        try {
            if (claims){
                await ClaimService.change({work: work.id, status: 'Р'});
                updateAllClaimsStatus('Р');
            }
        } catch (error) {
            console.error('Ошибка:', error);
        }
    };


    const addMarkbook = async () => {          
        try {
            await FollowingWorkService.patch({work: work.id})
            console.log(`добавлена в закладки ${work.id} работа`)
            setInMarkbook(true)
        } catch (err) {
            console.log(err.message);
        }

    };

    const delMarkbook = async () => {
        try {
            await FollowingWorkService.delete({work: work.id})
            console.log(`удалена из закладок ${work.id} работа`)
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

    const getWork = async () => {
        try {
            const data = await WorkService.getOne(id);
            
            try {
                const com_data = await CommentService.getAll({work: data.id});
                setComments(com_data);
            } catch (err) {
                console.log(err.message);
            }

            let is_viewed = false;
            try {
                const check_data = await FollowingWorkService.check(data.id);
                  
                is_viewed = check_data?.is_viewed || false;
                if (!is_viewed){
                    console.log(`${data.id} работа еще не была просмотрена`)  
                    try {
                        await FollowingWorkService.post({work: data.id})
                        console.log(`добавлена в просмотренное ${data.id} работа`)    
                    } catch (err) {
                        console.log(err.message);
                    }
                }
                
                setInMarkbook(check_data?.is_following || false);
            } catch (err) {
                console.log(err.message);
            }

            try {
                const claim_data = await ClaimService.getAll({work: data.id});
                if (claim_data) {
                    setClaims(claim_data);
                }
            } catch (err) {
                console.log(err.message);
            }

            setWork(data);

        } catch (err) {
            console.log(err.message);
        }
    };

    const getCompetition = async () => {
            try {
                const data = await CompetitionService.getOne(idc);
                const now = new Date();

                let updateCurrentStage = data.stages.find(s => s.id == ids)
                console.log('CurrentStage', updateCurrentStage)
                updateCurrentStage.startSubmission = new Date(updateCurrentStage.start_of_submission_applications);
                updateCurrentStage.endSubmission = new Date(updateCurrentStage.end_of_submission_applications);
                updateCurrentStage.endVoting = new Date(updateCurrentStage.end_of_voting);
                if (now < updateCurrentStage.startSubmission) {
                    updateCurrentStage.status = 'created';
                } else if (now <= updateCurrentStage.endSubmission) {
                    updateCurrentStage.status = 'submission';
                } else if (now <= updateCurrentStage.endVoting) {
                    updateCurrentStage.status = 'voting';
                } else {
                    updateCurrentStage.status = 'completed';
                }

                console.log('updateCurrentStage.status', updateCurrentStage.status)
                setCurrentStage(updateCurrentStage);
                setCompetition(data);
            } catch (err) {
                console.log(err.message);
            }
        };


    useEffect(() => {
        getWork();
        // получить все клейм для работы, статус которых Р И
        getCompetition();

    },[]);

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        
        try {
        const comment = await CommentService.post({
            work: work.id,
            text: newComment
        });
        
        setComments([...comments, comment]);
        setNewComment('');

        setTimeout(() => {
            commentsRef.current.scrollTop = commentsRef.current.scrollHeight;
        }, 100);
        } catch (error) {
        console.error('Error adding comment:', error);
        }
    };

    const handleDelComment = async (comm_id) => {       
        try {
        const comment = await CommentService.post({
            work: work.id,
            text: newComment
        });
        await CommentService.delete(comm_id);
        setComments(comments.filter(comment => comment.id !== comm_id));
        
        } catch (error) {
        console.error('Error adding comment:', error);
        }
    };

    const updateAllClaimsStatus = (newStatus) => {
        setClaims(prevClaims => 
            prevClaims.map(claim => ({
                ...claim,
                status: newStatus
            }))
        );
    };

    const handleComplaint = async () => {       
        try {

        // const data = await WorkService.patch({status: 'Р'});
        // setWork({...work, status: 'Р'});
        // if (claims){
        //     await ClaimService.change({work: work.id, status: 'Р'});
        //     updateAllClaimsStatus('Р');        
        // }

        //перенести изменение статусов в жалобу, чтобы они обновлялись только при отправке
        setIsComplaint(true)
        setShowReportModal(true);
        } catch (error) {
        console.error('Error:', error);
        }
    };

    const handleDisqualify = async () => {       
        try {
        // const data = {status: 'Д'};
        // const W_data = await WorkService.patch(work.id, data);
        // setWork({...work, status: 'Д'});
        // if (claims){
        //     await ClaimService.change({work: work.id, status: 'Д'});
        //     setClaims([]);     
        //     //установить для всех Д и все очистить
        // }


        setShowReportModal(true);
        setIsDisqualification(true);
        } catch (error) {
        console.error('Error:', error);
        }
    };

    const handleSendCorrection = async () => {       
        try {
        // const data = await WorkService.patch({status: 'И'});
        // setWork({...work, status: 'И'});
        // if (claims){
        //     await ClaimService.change({work: work.id, status: 'И'});
        //     updateAllClaimsStatus('И');
        // }
        //перенести изменение статусов в жалобу, чтобы они обновлялись только при отправке
        setIsComplaint(false)
        setShowReportModal(true);
        // const claim_data = await ClaimService.post({work: data.id});
        // создается claim в репорт модуле и там же обновляются клейм (добавляетяс новый)
        } catch (error) {
        console.error('Error:', error);
        }
    };

    // const handleSendConsideration = async (st) => {  
        
        

    //     try {

    //     // const data = await WorkService.patch({
    //     //     status: 'Р'
    //     // });
    //     // setWork({...work, data});
    //     // setWork({...work, status: 'Р'});
    //     if (claims){
    //         await ClaimService.change({work: work.id, status: 'Р'});
    //         updateAllClaimsStatus('Р');        
    //     }
    //     // редактируется статус клейм и сама работа (не только статус, а и исправления вносятся)
    //     } catch (error) {
    //     console.error('Error:', error);
    //     }
    // };

    const handlePublication = async () => {       
        try {
            console.log('----handlePublication----');
            const data = {status: 'О'};
        const W_data = await WorkService.patch(work.id, data);
        console.log('----data----', W_data);
        setWork({...work, status: 'О'});
        console.log('----work----', work);
        if (claims){
            await ClaimService.change({work: work.id, status: 'О'});
            setClaims([]);              
        }
        } catch (error) {
        console.error('Error:', error);
        }
    };

    // const handleEvaluetion = async () => {       
    //     try {
    //         console.log('----handleEvaluetion----');

    //         const W_data = await WorkService.patch(work.id, data);
    //         console.log('----data----', W_data);
    //         setWork({...work, status: 'О'});
    //         console.log('----work----', work);
    //     } catch (error) {
    //         console.error('Error:', error);
    //     }
    // };


    return(
        // <>Работа {work?.name} ---- {comments && comments[0]?.text}
        // </>

        
        <>
{showEditForm ? (
            <WorkForm 
                initialWorkData={work} 
                createMode={false} 
                onCancel={handleCancelEdit}
                onSuccess={handleWorkUpdated}
            />
        ) : (

        <>
        {work &&  (currentStage?.status === 'voting' || currentStage?.status === 'completed' || isCreator || isAuthor) ? (
        <div className={styles.container}>

            <div className={styles.header}>
                <div className={styles.authorInfo}>
                <img 
                    src={work.participant.user_avatar} 
                    className={styles.avatar}
                />
                <span className={styles.username}>{work.participant.username}</span>
                </div>
                <h1 className={styles.workTitle}>{work.name}</h1>
            </div>


            <div className={styles.content}>

                <div className={styles.imagesBlock}>

                {work.images.length > 1 && (
                    <div className={styles.thumbnails}>
                    {work.images.map((image, index) => (
                        <img
                        key={image.id}
                        src={image.file}
                        alt={`Миниатюра ${index + 1}`}
                        className={`${styles.thumbnail} ${index === activeImageIndex ? styles.active : ''}`}
                        onClick={() => setActiveImageIndex(index)}
                        />
                    ))}
                    </div>
                )}
                

                <div className={styles.mainImageContainer}>
                    <img
                    src={work.images[activeImageIndex].file}
                    alt={work.name}
                    className={styles.mainImage}
                    />
                </div>
                </div>


                <div className={styles.sidebar}>

                {(currentStage?.status === 'voting' || currentStage?.status === 'completed') && (<>

                {!isAuthor && (<>
                <div className={styles.actions}>
                    <button className={styles.bookmark_btn}  onClick={() =>  handleMarkbook()}>
                        {/* <img src={import.meta.env.VITE_API_URL + "bookmark.png"} alt="В закладки"/> */}
                        {inMarkbook ? 'Убрать из закладок' : 'В закладки' }
                    </button>

                    {!isCreator && (<>
                    {competition.voting_system == "ЗП" && (
                    <button className={styles.actionButton}>
                    {/* <StarIcon /> */}
                    <span>Оценить</span>
                    </button>
                    )}
                    
                    <button className={styles.actionButton} onClick={() => handleComplaint()}>
                    {/* <ReportIcon /> */}
                    <span>Пожаловаться</span>
                    </button>
                    </>)}
                </div>
                </>)}

                

                
                <div className={styles.commentsSection}>
                    <h4>Комментарии</h4>
                    <div className={styles.criticismLevel}>
                    Уровень допустимой критики: {work.lev_of_criticism.name}
                    </div>
                    
                    <div className={styles.commentsList} ref={commentsRef}>
                    {comments.length > 0 ? (
                        comments.map(comment => (
                        <div key={comment.id} className={styles.comment}>
                            <div className={styles.commentHeader}>
                            <div className={styles.commentHead}>
                            <img 
                                src={comment.user_avatar} 
                                className={styles.avatar}
                            />
                            {console.log(comment.user_avatar)}
                            <span className={styles.commentUser}>
                                {comment.user_username}
                            </span>
                            </div>
                            {
                            (user?.data.id === comment.user_id || isCreator) && (
                                <button 

                                

                                    onClick={() => handleDelComment(comment.id)}
                                    className={styles.deleteButton}
                                >
                                    Удалить
                                </button>
                            )}
               

                            </div>
                            <div className={styles.commentText}>
                            {comment.text}
                            </div>
                            <div className={styles.commentDate}>
                            {new Date(comment.datetime).toLocaleString()}
                            </div>
                        </div>
                        ))
                    ) : (
                        <div className={styles.noComments}>Нет комментариев</div>
                    )}
                    </div>
                    
                    {currentStage.status === 'voting' && (

                    
                    <div className={styles.newComment}>
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Напишите комментарий..."
                        className={styles.commentInput}
                    />
                    <button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className={styles.sendButton}
                    >
                    отправить
                    </button>
                    </div>
                    )}
                </div>
                </>)}


                {/* {currentStage?.status === 'submission' && (<>

                <div className={styles.commentsSection}>
                    <h4>Чат с {isAuthor ? 'создателем' : 'участником'}</h4>
                    
                    <div className={styles.commentsList} ref={commentsRef}>
                    {comments.length > 0 ? (
                        comments.map(comment => (
                        <div key={comment.id} className={styles.comment}>
                            <div className={styles.commentHeader}>
                            <img 
                                src={comment.user_avatar} 
                                className={styles.avatar}
                            />
                            <span className={styles.commentUser}>
                                {comment.user_username}
                            </span>
                            {
                            (user.data?.id === comment.user_id || isCreator) && (
                                <button 

                                

                                    onClick={() => handleDelComment(comment.id)}
                                    className={styles.deleteButton}
                                >
                                    Удалить
                                </button>
                            )}


                            </div>
                            <div className={styles.commentText}>
                            {comment.text}
                            </div>
                            <div className={styles.commentDate}>
                            {new Date(comment.datetime).toLocaleString()}
                            </div>
                        </div>
                        ))
                    ) : (
                        <div className={styles.noComments}>Нет комментариев</div>
                    )}
                    </div>
                    
                    {currentStage.status === 'voting' && (

                    
                    <div className={styles.newComment}>
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Напишите комментарий..."
                        className={styles.commentInput}
                    />
                    <button 
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className={styles.sendButton}
                    >
                    отправить
                    </button>
                    </div>
                    )}
                </div>
                </>)} */}


                </div>



            </div>
            {work.description && (
            <div className={styles.description}>
            
                <h3>Описание работы</h3>
                <p>{work.description}</p>
                </div>)}

            
            <div className={styles.creationDate}>Работа создана {new Date(work.datetime).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                })}</div>


            {isCreator && (<>
                <h2>Управление работой</h2>
            <div className={styles.creatorActions}>
                
                {work.status == 'О' && (currentStage.status === 'submission' || currentStage.status === 'voting') && (<>
                {/* можно отправить на исправ (создать claim), дисквалифицировать */}
                <button className={styles.actionButton} onClick={() => handleSendCorrection()} >
                {/* <ReportIcon /> */}
                <span>Отправить на исправление</span>
                </button>
                <button className={styles.actionButton} onClick={() => handleDisqualify()} >
                <span>Дисквалифицировать без права исправления</span>
                </button>
                </>)}


                {work.status == 'Р' && (<>
                {currentStage.status === 'submission' && (<>
                <button className={styles.actionButton} onClick={() => handlePublication()}>
                <span>Одобрить</span>
                </button>
                <button className={styles.actionButton} onClick={() => handleSendCorrection()} >
                {/* <ReportIcon /> */}
                <span>Отправить на исправление</span>
                </button>
                <button className={styles.actionButton} onClick={() => handleDisqualify()} >
                <span>Отклонить без права исправления</span>
                </button>
                </>)}

                {currentStage.status === 'voting' && (<>
                <button className={styles.actionButton} onClick={() => handlePublication()} >
                <span>Нарушений не выявлено</span>
                </button>
                <button className={styles.actionButton} onClick={() => handleSendCorrection()} >
                {/* <ReportIcon /> */}
                <span>Отправить на исправление</span>
                </button>
                <button className={styles.actionButton} onClick={() => handleDisqualify()} >
                <span>Дисквалифицировать без права исправления</span>
                </button>
                </>)}

                {/* проверяем есть ли жалобы и рассматриваем жалобы и заявку
                можно одобрить, отправить на исправ, отклонить/дисквалифицировать */}
                </>)}

                

                {work.status == 'И' && (<>
                <button className={styles.actionButton} onClick={() => handlePublication()} >
                <span>Нарушений не выявлено</span>
                </button>
                <button className={styles.actionButton} onClick={() => handleDisqualify()} >
                <span>Дисквалифицировать без права исправления</span>
                </button>
                {/* можно одобрить, изменить на исправ, отклонить/дисквалифицировать */}
                </>)}

                {work.status == 'Д' &&(<>
                <button className={styles.actionButton} onClick={() => handlePublication()} >
                <span>Отменить дисквалифицикацию</span>
                </button>
                </>)}
            
            </div>
        </>)}



            {isAuthor && (<>
                <h2>Управление работой</h2>
                <div className={styles.creatorActions}>
                {/* всегда можно удалить */}

                {/* можно изменить если прием заявок, когда уже голосование идет, менять нельзя */}
                {((work.status == 'О' && currentStage.status === 'submission') || work.status == 'И') && (<>
                {/* можно изменить, тогда будет статус Р  */}
                <button className={styles.actionButton} onClick={() => handleEditWork()} >
                <span>Редактировать</span>
                </button>
                </>)}

              
                {/* {work.status == 'И' && (<> */}
                    
                {/* <button className={styles.actionButton} onClick={() => handleEditWork()} >
                <span>Удалить работу</span>
                </button> */}
                {/* </>)} */}


                </div></>)}



            {(isAuthor || isCreator) && claims.length > 0 &&(<div className={styles.claimList}>
                <h2>Нарушения правил:</h2>
                {claims.map(claim => (<div key={claim.id} className={styles.claim}>

                    <p>Нарушенное условие: {claim.condition_name}</p>
                    <p>Статус: {claim.status}</p>
                    <p>Описание: {claim.description}</p>
                    </div>
                ))}
            </div>)}



                {showReportModal && 
            <ReportModal open={showReportModal} onClose={() => setShowReportModal(false)} work={work} ids={ids} setWork={setWork}
            competition={competition} setClaims={setClaims} complaint={isComplaint} updateAllClaimsStatus={updateAllClaimsStatus}
            claims={claims} disqualification={isDisqualification}
            />}
        </div>
        ) : (<> Работа не найдена
        </>)}
        </>)}
        </>
    )

}

export default WorkPage