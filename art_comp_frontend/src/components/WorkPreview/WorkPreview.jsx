import styles from './styles.module.css';
import { useState, useEffect, useRef } from 'react';
import {NavLink} from "react-router-dom";
import FollowingWorkService from '@/api/FollowingWorkService.jsx';
import WorkService from '@/api/WorkService.jsx';
import { useAuth } from '@/context/AuthContext';
import VoteButton from '@/components/VoteButton/VoteButton.jsx';



const WorkPreview = ({ work, updateWork, idc, ids, showMarkbook, showVote, isCreator, show_current_evaluation, status, incrementEvaluation, forceUpdate}) => {
    const [isAuthor, setIsAuthor] = useState();
    const [isEvaluated, setIsEvaluated] = useState();
    const [isHovered, setIsHovered] = useState(false);
    const [currEvaluation, setCurrEvaluation] = useState();
    
    // const [isFavorite, setIsFavorite] = useState(false);
    const [inMarkbook, setInMarkbook] = useState(false);
    // const [showReportModal, setShowReportModal] = useState(false);
    // const [work, setWork] = useState(initialWork);
    const cardRef = useRef(null);
    const { user } = useAuth();

    useEffect(() => {
        setIsAuthor(user?.data.id === work.participant.user_id)
        // const checkVisibility = () => {
        //     if (cardRef.current) {
        //     const rect = cardRef.current.getBoundingClientRect();
        //     const isInUpperHalf = rect.top < window.innerHeight / 2;
            
        //     if (isInUpperHalf && !work.is_viewed) {
        //         // onMarkAsViewed(work.id);
        //         // и если еще не просмотрена
        //     }
        //     }
        // };
        // window.addEventListener('scroll', checkVisibility);

        const fetchEvol = async () => {

            try {
                const currEvaluationData = await WorkService.count_evol(work.id);
                setCurrEvaluation(currEvaluationData.total_votes);
            } catch (error) {
                console.error('Ошибка:', error);
            }
        }

        if (show_current_evaluation){
            fetchEvol();
        }

        const checkhEvol = async () => {
            let is_auth = false
            if (user){
                is_auth = true
            }
            try {
                const checkEvolData = await WorkService.check_evaluated(work.id, is_auth);
                setIsEvaluated(checkEvolData.is_evaluated);
            } catch (error) {
                console.error('Ошибка:', error);
            }
        }


        // checkhEvol();

        // return () => {
        //     window.removeEventListener('scroll', checkVisibility);
        // };
    }, [work]);


    // work.id, onMarkAsViewed

    // useEffect( async () => {
    //     const check_data = await FollowingWorkService.check(work.id);
    //     console.log('check_data', check_data);
    //     work.is_following = check_data?.is_following || false;
    //     setInMarkbook(work.is_following);
    // }, []);

    


    const addMarkbook = async () => {   
        if (!work.is_viewed){
            try {
                await FollowingWorkService.post({work: work.id})
                console.log(`добавлена в просмотренное ${work.id} работа`)
                // setWork(prev => ({
                //     ...prev,
                //     is_viewed: true
                // }));
                updateWork({
                    ...work,
                    is_viewed: true
                });
                // work.is_viewed = true

            } catch (err) {
                console.log(err.message);
            }
        }
        
        try {
            await FollowingWorkService.patch({work: work.id})
            console.log(`добавлена в закладки ${work.id} работа`)
            // setWork(prev => ({
            //     ...prev,
            //     is_following: true
            // }));
            updateWork({
                ...work,
                is_following: true
            });
            // work.is_following = true
            // setInMarkbook(true)
        } catch (err) {
            console.log(err.message);
        }

    };

    const delMarkbook = async () => {
        try {
            await FollowingWorkService.delete({work: work.id})
            console.log(`удалена из закладок ${work.id} работа`)
            // setWork(prev => ({
            //     ...prev,
            //     is_following: false
            // }));
            updateWork({
                ...work,
                is_following: false
            });
            // work.is_following = false
            // setInMarkbook(false)
        } catch (err) {
            console.log(err.message);
        }
        
    };

    const handleMarkbook = () =>{
        if (work.is_following){
            delMarkbook();
        } else {
            addMarkbook();
        }
    }


    const handleIncrementW = (value) => {
        incrementEvaluation(value, work.id);
        forceUpdate();
    };

    const handleIncrement = (value) => {
        incrementEvaluation(value);
        forceUpdate();
    };
    // const handleAddToFavorites = () => {
    // setIsFavorite(!isFavorite);
    // // если еще не просмотрена то вызываем пост
    // // и в любом случае вызываем пут для обновления поля из фоловинг
    // // ??и добавляем сам конкурс в избранное
    


    // // onAddToFavorites(work.id);
    // };

    // const handleReport = () => {
    // setShowReportModal(true);
    // };

    // const handleRate = () => {
    // console.log('Rating work:', work.id);
    // };

    return (
    <div 
    
        className={styles.workCard}
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
    >

        <div className={styles.workImageContainer}>
        <NavLink to={`/competition/${idc}/${ids}/work/${work.id}`}>
        <img 

        
          
            
                        src={work.images[0]?.file} 
                        alt={work.name} 
                        className={styles.workImage}/>

        
        </NavLink>
        

        {isHovered && (
            <>

            <div className={styles.workTitle}>
                {work.name} 
            </div>

            <div className={styles.authorInfo}>
                <img 
                src={work.participant.user_avatar} 
                className={styles.avatar}
                />
                {/* {console.log(work)} */}
                <span className={styles.username}>
                {work.participant.username} 
                </span>
            </div>
            
            {/* <button 
                className={`${styles.actionButton} ${styles.favoriteButton} ${isFavorite ? styles.active : ''}`}
                onClick={handleAddToFavorites}
            >
                }
                В закладки
            </button> */}
            

            {!isAuthor && <>

            {showMarkbook &&
            <button className={styles.bookmark_btn}  onClick={() =>  handleMarkbook()}>
                {/* <img src={import.meta.env.VITE_API_URL + "bookmark.png"} alt="В закладки"/> */}
                {/* {console.log(work.name)}
                {console.log(work.is_viewed)} */}

                {work.is_following ? 'Убрать из закладок' : 'В закладки' }
            </button>}
            </>}
            


            <div>

            <div className={styles.evaluationContainer}>

            {show_current_evaluation && work.curr_evaluation != 0 &&
            <span className={styles.currentEvaluation}>
                {/* {work.curr_evaluation} */}
                {currEvaluation}
                {/* {console.log('work.id', work.id)}
                {console.log('currEvaluation', currEvaluation)} */}
            </span>}
            
            
            { !isCreator && !isAuthor && status != 'completed' && showVote &&
            
            // <button 
            //     className={`${styles.actionButton} ${styles.rateButton}`}
            //     onClick={handleRate}
            // >
            //     {/* <RateReviewIcon /> */}
            //     Оценить
            // </button>
            <VoteButton 
            key={`${work.id}-${work.curr_evaluation}`}
            workId={work.id} 
            isEvaluated={isEvaluated} setIsEvaluated={setIsEvaluated} currEvaluation={currEvaluation} setCurrEvaluation={setCurrEvaluation} 
            incrementEvaluation={incrementEvaluation} handleIncrementW={handleIncrementW} handleIncrement={handleIncrement}
            updateWork={updateWork} work={work} />
            }

            </div>
            </div>
            
            </>
        )}
        </div>
        

        {/* <div className={styles.workInfo}>
        <h3 className={styles.workTitle}>{work.name}</h3>
        {work.description && (
            <p className={styles.workDescription}>{work.description}</p>
        )}
        </div> */}
        
{/* 
        <ReportModal 
        open={showReportModal}
        onClose={() => setShowReportModal(false)}
        workId={work.id}
        /> */}
    </div>
    );
};

export default WorkPreview;