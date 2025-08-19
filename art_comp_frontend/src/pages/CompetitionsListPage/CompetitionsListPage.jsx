import styles from "./styles.module.css";
import {useEffect, useState} from "react";
import CompetitionPreview from '@/components/CompetitionPreview/CompetitionPreview.jsx';
import CompetitionsFilter from '@/components/CompetitionsFilter/CompetitionsFilter.jsx';
import CompetitionService from '@/api/CompetitionService.jsx';

import { useAuth } from '@/context/AuthContext';




const CompetitionsListPage = () =>{
    const [competitions, setCompetitions] = useState(null);
    // const [inMarkbook, setInMarkbook] = useState(false);
    // const [search, setSearch] = useState([]);
    // const [filters, setFilters] = useState({
    //     // status: 'submission',
    // });
    const [params, setParams] = useState({
        search: [],
        filters: {}, 
        conditions: []
    })

    const updateCompetition = (updatedCompetition) => {
        setCompetitions(prevCompetitions => 
            prevCompetitions.map(competition => 
                {console.log('обновляем конкурс');
                competition?.id == updatedCompetition?.id 
                    ? updatedCompetition 
                    : competition}
            )
        );
    };




    console.log(params.search)
    // console.log(params.filters)
    const [isFullView, setIsFullView] = useState(false);
    const { user } = useAuth();



    const getCompetitions = async () => {
        //let params = { search, filters }
        console.log('=====getCompetitions====');
        try {
            const data = await CompetitionService.getAll(params);
            setCompetitions(data || []);
            //JSON.stringify(data)
        } catch (err) {
            console.log(err.message);
            setCompetitions([]);
        }
    };

    // const checkMarkbooks = async () => {
    //     try {
    //         const data = await FollowingCompetitionService.getAll(user.username);
    //         setInMarkbook(data);
    //         console.log('InMarkbook(data)  ---  ', data);
    //     } catch (err) {
    //         console.log(err.message);
    //     }
    // };

    useEffect(() => {
        getCompetitions();
    }, 
    //[search, filters]
    [params]
    );

    // useEffect(() => {
    //     checkMarkbooks();
    //     console.log('-------должно вызваться один раз-------------')
    // }, []);

    // const handleIsFullView = (newFilters) => {
    //     setIsFullView(prev => ({ ...prev, ...newFilters }));
    // };

    const handleSearch = (e) => {
        // setSearch(prev => ({ ...prev, ...newSearch }));
        e.preventDefault();
        // const data = encodeURIComponent(e.target.search.value)



        setParams(prev => ({ ...prev, search: e.target.search.value.split(" ") }))
        ////setSearch(e.target.search.value.split(" "));


        console.log(JSON.stringify(e.target.search.value));
        // console.log(JSON.stringify(data));
        console.log(`данные формы поиска:  ${e.target.search.value}`)
    };

    const handleFilters = (e) => {
        // setFilters(prev => ({ ...prev, ...newFilters }));
        e.preventDefault();

        // for (const el in e.target.elements){
        //         console.log(`${el}: ${e.target.elements[el]}`);
        //     }
        


        let i = 0;
        let curr_filters = {};
        for (const el in e.target.elements){
            if (i >= e.target.length & i < e.target.length * 2 - 1 ){
                const el_value = e.target.elements[el].value;
                // console.log(`${el}: ${el_value}`);
                if (el_value && e.target.elements[el].checked) {
                    curr_filters[el] = el_value;
                }
            }
            i++;
        }

        // console.log(curr_filters);

        setParams(prev => ({ ...prev, filters: curr_filters }))
        ////setFilters(curr_filters);

        // console.log(`данные формы фильтров:\n ${e.target.elements.namedItem()}`)


        // const form = document.getElementById('filterForm');
        // const elements = form.elements;
        // for (let el in elements){
        //     console.log(el);
        // }

        // for (let i = e.target.length; i < e.target.length * 2 ; i++){
        //     console.log(`${i}: ${e.target.elements[i]}`)
        // }
    };



    return(
        <>
        <CompetitionsFilter setParams={setParams} /> 
        {/* handleFilters={handleFilters} filters={filters} */}

        <div className={styles.main_content}>
            <div className={styles.search_container}>
                <form onSubmit={handleSearch}>
                    <input type="text" name="search" className={styles.search_input} placeholder="Поиск"/>
                    <input type="submit" value="Найти" className={styles.search_button}/>
                </form>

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
                    <CompetitionPreview key={comp.id} comp={comp} isFullView={isFullView} updateCompetition={updateCompetition}/>
                ))}
                </>
            ) : <h2>Не найдено конкурсов с данными фильтрами</h2>}
                </ul>
)}
            </div>
            </div>
        </div>


        
        </>
    )
}

export default CompetitionsListPage