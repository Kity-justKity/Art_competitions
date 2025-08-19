import styles from "./styles.module.css";
import {useEffect, useState} from "react";
import ConditionService from '@/api/ConditionService.jsx';
//import DatePicker from 'react-datepicker';
import CustomDatePicker from '@/components/CustomDatePicker/CustomDatePicker.jsx';
import 'react-datepicker/dist/react-datepicker.css';

const CompetitionsFilter = ({setParams}) =>{
    const [conditionTypes, setConditionTypes] = useState([]);
    const [conditionsByType, setConditionsByType] = useState({});
    const [materialTypes, setMaterialTypes] = useState([]);
    const [materialsByType, setMaterialsByType] = useState({});
    const [isFullView, setIsFullView] = useState(false);



//
    const [dateRange, setDateRange] = useState({
        submissionStart: null,
        submissionEnd: null,
        votingStart: null,
        votingEnd: null
    });


    const handleDateChange = (name, date) => {
        setDateRange(prev => ({
            ...prev,
            [name]: date
        }));
    };
//

    

    const fetchConditions = async () => {
        try {
            // const typesResponse = await ConditionService.getTypes();
            const conditionsData = await ConditionService.getAll();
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
        fetchConditions();
    }, []);

    const handleChange = (e) => {
        // const { name, value } = e.target;
        // setFormData((prevData) => ({ ...prevData, [name]: value }));
    };


    const handleFilters = (e) => {
        e.preventDefault();

        // for (const el in e.target.elements){
        //     console.log(`${el}: ${e.target.elements[el]}`);
        // }
        let i = 0;
        let curr_filters = {};
        let curr_conditions = [];
        //curr_filters['conditions'] = []
        for (const el in e.target.elements){
            if (i >= e.target.length & i < e.target.length * 2 - 1 ){
                const el_value = e.target.elements[el].value;
                // console.log(`${el}: ${el_value}`);
                // console.log(e.target.elements[el].type);

                
                if (el_value &&  (e.target.elements[el].type != 'checkbox' || e.target.elements[el].checked)) {
                    if (el.startsWith('condition_')){
                        //curr_filters['conditions'].push(el.replace('condition_', ''));
                        curr_conditions.push(el.replace('condition_', ''));
                    }
                    else{
                        curr_filters[el] = el_value;
                    }
                }
            }
            i++;
        }


        if (dateRange.submissionStart) {
            curr_filters['start_of_submission_applications'] = dateRange.submissionStart.toISOString().split('T')[0];
        }
        if (dateRange.submissionEnd) {
            curr_filters['end_of_submission_applications'] = dateRange.submissionEnd.toISOString().split('T')[0];
        }
        if (dateRange.votingStart) {
            curr_filters['start_of_voting'] = dateRange.votingStart.toISOString().split('T')[0];
        }
        if (dateRange.votingEnd) {
            curr_filters['end_of_voting'] = dateRange.votingEnd.toISOString().split('T')[0];
        }


        setParams(prev => ({ ...prev, filters: curr_filters, conditions:  curr_conditions}))
        ////setFilters(curr_filters);

    };

    const handleReset = () => {
        document.getElementById('filterForm').reset()
        //очистить дейтпикер
        //заново отобразить все конкурсы
        setParams({
            search: [],
            filters: {}, 
            conditions: []
        })
    };

    return(
        <div className={styles.sidebar}>
            <h3>Фильтры поиска</h3>
            {/* <form onSubmit={handleFilters} id="filterForm">
                <p>
                    <label>Name</label><br/>
                    <input type="text" name="username"   />
                </p>

                    <label>Age</label><br/>
                    <input type="number" name="userage"  />                  
                

                <input type="submit" value="Применить" />
            </form> */}

            <div className={styles.filter_container}>
                <form onSubmit={handleFilters} id="filterForm">
                    <div className={styles.filter_section}>
                        <h3>Основные параметры</h3>
                        
                        {/* <div className={styles.filter_group}>
                            <label>Тип зрителей:</label>
                            <select name="allowed_viewer_type">
                                <option value="">Все</option>
                                <option value="ВП">Все посетители сайта</option>
                                <option value="АП">Авторизованные пользователи</option>
                                <option value="УК">Участники конкурса</option>
                                <option value="ДС">Доступ по ссылке</option>
                            </select>
                        </div> */}

                        <div className={styles.filter_group}>
                            <label>Тип участников:</label>
                            <select name="allowed_participant_type">
                                <option value="">Не выбрано</option>
                                <option value="АП">Авторизованные пользователи</option>
                                <option value="ДС">Доступ по ссылке</option>
                            </select>
                        </div>
                        
                        <div className={styles.filter_group}>
                            <label>Тип голосующих:</label>
                            <select name="allowed_voter_type">
                                <option value="">Не выбрано</option>
                                <option value="ВП">Все посетители сайта</option>
                                <option value="АП">Авторизованные пользователи</option>
                                <option value="УК">Участники конкурса</option>
                                <option value="ДС">Доступ по ссылке</option>
                            </select>
                        </div>
                        
                        <div className={styles.filter_group}>
                            <label>Система голосования:</label>
                            <select name="voting_system">
                                <option value="">Не выбрано</option>
                                <option value="ЗП">Система за/против</option>
                                <option value="БС">Балльная система</option>
                            </select>
                        </div>
                        

                        <div className={styles.filter_group}>
                            <label>Текущая стадия:</label>
                            <select name="current_stage">
                                <option value="">Не выбрано</option>
                                <option value="С">Конкурс создан</option>
                                <option value="П">Приём заявок</option>
                                <option value="Г">Голосование</option>
                                <option value="З">Конкурс завершён</option>
                            </select>
                        </div>

                        
                        {/* <div className={styles.filter_group}>
                            <label>
                                <input 
                                    type="checkbox" 
                                    name="anonymous_voting" 
                                />
                                Анонимное голосование
                            </label>
                        </div> */}
                    </div>
                    
                    <div className={styles.filter_section}>
                        <h3>Условия участия</h3>
                        
                        {conditionTypes.map(type => (
                            <div key={type.id} className={styles.condition_type_group}>
                                <h4>{type.name}</h4>
                                {conditionsByType[type.id]?.map(condition => (
                                    <div key={condition.id} className={styles.filter_group}>
                                        <label>
                                            <input 
                                                type="checkbox" 
                                                name={`condition_${condition.id}`}
                                            />
                                            {condition.name}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>


                    {isFullView && (<>

                    <div className={styles.filter_section}>
                    <h3>Материалы</h3>

                    {materialTypes.map(type => (
                        <div key={type.id} className={styles.condition_type_group}>
                            <h4>{type.name}</h4>
                            {materialsByType[type.id]?.map(condition => (
                                <div key={condition.id} className={styles.filter_group}>
                                    <label>
                                        <input 
                                            type="checkbox" 
                                            name={`condition_${condition.id}`}
                                        />
                                        {condition.name}
                                    </label>
                                </div>
                            ))}
                        </div>
                    ))}
                    </div>

                    

                    <div className={styles.filter_section}>
                        <h3>Даты проведения</h3>
                        
                        <div className={styles.date_filter_group}>
                            <h4>Прием заявок</h4>
                            <div className={styles.date_range}>
                                <div className={styles.date_picker}>
                                    <label>С:</label>
                                    <CustomDatePicker
                                        selected={dateRange.submissionStart}
                                        onChange={(date) => handleDateChange('submissionStart', date)}
                                        selectsStart
                                        startDate={dateRange.submissionStart}
                                        endDate={dateRange.submissionEnd}
                                        placeholderText="Дата начала"
                                        className={styles.date_input}
                                    />
                                </div>
                                <div className={styles.date_picker}>
                                    <label>По:</label>
                                    <CustomDatePicker
                                        selected={dateRange.submissionEnd}
                                        onChange={(date) => handleDateChange('submissionEnd', date)}
                                        selectsEnd
                                        startDate={dateRange.submissionStart}
                                        endDate={dateRange.submissionEnd}
                                        minDate={dateRange.submissionStart}
                                        maxDate={dateRange.votingStart}
                                        placeholderText="Дата окончания"
                                        className={styles.date_input}
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <div className={styles.date_filter_group}>
                            <h4>Голосование</h4>
                            <div className={styles.date_range}>
                                <div className={styles.date_picker}>
                                    <label>С:</label>
                                    <CustomDatePicker
                                        selected={dateRange.votingStart}
                                        onChange={(date) => handleDateChange('votingStart', date)}
                                        selectsStart
                                        startDate={dateRange.votingStart}
                                        endDate={dateRange.votingEnd}
                                        minDate={dateRange.submissionEnd}
                                        placeholderText="Дата начала"
                                        className={styles.date_input}
                                    />
                                </div>
                                <div className={styles.date_picker}>
                                    <label>По:</label>
                                    <CustomDatePicker
                                        selected={dateRange.votingEnd}
                                        onChange={(date) => handleDateChange('votingEnd', date)}
                                        selectsEnd
                                        startDate={dateRange.votingStart}
                                        endDate={dateRange.votingEnd}
                                        minDate={dateRange.votingStart}
                                        placeholderText="Дата окончания"
                                        className={styles.date_input}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    </>
                    )}

                    <button className={styles.fullview_btn}  onClick={() => setIsFullView(!isFullView)}>
                            
                            {isFullView ? 'Свернуть' : 'Показать все параметры'}
                    </button>
                    
                    <div className={styles.filter_actions}>
                        <button type="submit" className={styles.apply_button}>
                            Применить фильтры
                        </button>
                        <button 
                            type="button" 
                            className={styles.reset_button}
                            onClick={() => handleReset()}
                        >
                            Сбросить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CompetitionsFilter