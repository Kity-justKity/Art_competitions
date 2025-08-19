import styles from "./styles.module.css";
import {useEffect, useState} from "react";

import CompetitionPreview from '@/components/CompetitionPreview/CompetitionPreview.jsx';
import CompetitionService from '@/api/CompetitionService.jsx';

const BookmarkPage = () =>{
    const [competitions, setCompetitions] = useState(null);
    const [isFullView, setIsFullView] = useState(false);

    const getCompetitions = async () => {
        //let params = { search, filters }
        console.log('=====getCompetitions====');
        try {
            const data = await CompetitionService.getBm();
            setCompetitions(data || []);
        } catch (err) {
            console.log(err.message);
            setCompetitions([]);
        }
    };

    useEffect(() => {
        getCompetitions();
    }, 
    //[search, filters]
    []
    );

    return(
        <>
        <div className={styles.main_content}>
        <h2>Закладки конкурсов</h2>
            <div className={styles.search_container}>
                <div className={styles.display_options}>
                    <button 
                        // className="info-toggle" title="Кратко" onClick={/*() => setIsFullView(!isFullView)*/}
                        //<img src="info-icon.png" alt="Кратко"/>
                        className={styles.view_toggle} 
                        title={isFullView ? "Краткий вид" : "Подробный вид"}
                        onClick={() => setIsFullView(!isFullView)}
                        >
                        {/* <img 
                            src={isFullView ? "/icons/view-compact.svg" : "/icons/view-expanded.svg"} 
                            alt="Переключить вид"
                        /> */}
                        {isFullView ? "Краткий вид" : "Подробный вид"}

                    </button>
                </div>
            </div>

            <div className={styles.competition_list_container}>
            
            <div>
            {competitions === null ? (
    <div>Загрузка...</div>)
    : (

                <ul className={styles.competition_list}>
                {(competitions && competitions.length > 0) ? (
                <>
                    
                {competitions
                .filter(comp => comp?.id)
                .map((comp) => (
                    //(comp.allowed_viewer_type != 'ДС') &&
                    <CompetitionPreview key={comp.id} comp={comp} isFullView={isFullView} />
                ))}
                </>
            ) : <h2>Вы еще не добавили ни одного конкурса в закладки</h2>}
                </ul>
)}
            </div>
            </div>
        </div>


        
        </>
    )
}

export default BookmarkPage