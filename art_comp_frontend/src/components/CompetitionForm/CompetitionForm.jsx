import styles from "./styles.module.css";
import {useEffect, useState} from "react";
import { useForm, useWatch } from 'react-hook-form';
import CustomDatePicker from '@/components/CustomDatePicker/CustomDatePicker.jsx';
import ConditionService from '@/api/ConditionService.jsx';
import { format, isBefore, parseISO } from 'date-fns';

function formatDateForServer(date) {
    if (!date) return null;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

const CompetitionForm = ({apiSend, createMode, initialData}) =>{
    const [conditionTypes, setConditionTypes] = useState([]);
    const [conditionsByType, setConditionsByType] = useState({});
    const [hasStartedStages, setHasStartedStages] = useState(false);
    const [today] = useState(new Date());

    const form = useForm(createMode &&
        {
            defaultValues: {
                allowed_voter_type: 'ВП',
                allowed_viewer_type: 'ВП',
                allowed_participant_type: 'АП',
                voting_system: 'ЗП',
                number_of_winners: 5,
                winner_determination_system: 'НБ',
                min_votes: 2,
            }
        }
    );

    const { control, register, setValue, handleSubmit, formState: { errors }, watch, reset } = form;
    //console.log(watch("allowed_viewer_type"))
    
    // const { register, handleSubmit, control, formState: { errors } } = useForm(
    //     {
    //         defaultValues: {
    //             allowed_voter_type: 'ВП',
    //             allowed_viewer_type: 'ВП',
    //             voting_system: 'ЗП'
    //         }
    //     }
    // );
//condition_ids

    const default_criterion = {
        name: "ЗП",
        description: "Критерий за/против",
        max_evaluation: 1,
    }
    //const [createCompetition] = useCreateCompetitionMutation();
    const [stages, setStages] = useState([{ name: 'Основной этап', conditions: [],  criteria: []}]);

    useEffect(() => {
        if (!createMode && initialData) {
            reset({
                ...initialData,
                stages: undefined
            });


            const processedStages = initialData.stages.map(stage => ({
                ...stage,
                start_of_submission_applications: stage.start_of_submission_applications ? parseISO(stage.start_of_submission_applications) : null,
                end_of_submission_applications: stage.end_of_submission_applications ? parseISO(stage.end_of_submission_applications) : null,
                start_of_voting: stage.start_of_voting ? parseISO(stage.start_of_voting) : null,
                end_of_voting: stage.end_of_voting ? parseISO(stage.end_of_voting) : null,
                conditions: stage.conditions ? stage.conditions.map(c => ({ id: c.id })) : [],
                criteria: stage.criteria || []
            }));

            console.log('initialData.stages', initialData.stages)

            setStages(processedStages);

            const started = processedStages.some(stage => 
                stage.start_of_submission_applications && 
                isBefore(stage.start_of_submission_applications, today)
            );
            setHasStartedStages(started);
        }
    }, [initialData, createMode, reset]);

    
    const onSubmit = async (data) => {
        console.log('------data ------', data)
        if (watch("voting_system") === "ЗП"){
            setValue('winner_determination_system', 'НБ');
        }
        try {
        const formattedData = {
            ...data,
            stages: stages.map(stage => ({
            ...stage,
            // start_of_submission_applications: stage.start_of_submission_applications.toISOString().split('T')[0],
            // end_of_submission_applications: stage.end_of_submission_applications.toISOString().split('T')[0],
            // start_of_voting: stage.start_of_voting.toISOString().split('T')[0],
            // end_of_voting: stage.end_of_voting.toISOString().split('T')[0],
            start_of_submission_applications: formatDateForServer(stage.start_of_submission_applications),
            end_of_submission_applications: formatDateForServer(stage.end_of_submission_applications),
            start_of_voting: formatDateForServer(stage.start_of_voting),
            end_of_voting: formatDateForServer(stage.end_of_voting),
            condition_ids: stage.conditions.map(cond => cond.id),
            criteria: stage.criteria.map(criterion => ({
                name: criterion.name,
                description: criterion.description || '', 
                max_evaluation: criterion.max_evaluation,
                threshold: criterion.threshold || null 
            }))
            }))
        };

        console.log('------formattedData ------', formattedData)
        apiSend(formattedData)
        } catch (err) {
        console.error('Failed to create competition:', err);
        }
    };

    const addStage = () => {
        setStages([...stages, { conditions: [], criteria: [] }]);
    };

    const removeStage = (index) => {
        setStages(stages.filter((_, i) => i !== index));
    };


    const addCondition = (stageIndex) => {
        const updatedStages = [...stages];
        updatedStages[stageIndex].conditions.push({ id: '' });
        setStages(updatedStages);
    };

    const removeCondition = (stageIndex, condIndex) => {
        const updatedStages = [...stages];
        updatedStages[stageIndex].conditions.splice(condIndex, 1);
        setStages(updatedStages);
    };


    const addCriterion = (stageIndex) => {
        const updatedStages = [...stages];
        updatedStages[stageIndex].criteria.push({
        name: '',
        description: '',
        max_evaluation: 1,
        threshold: null
        });
        setStages(updatedStages);
    };

    const removeCriterion = (stageIndex, critIndex) => {
        const updatedStages = [...stages];
        updatedStages[stageIndex].criteria.splice(critIndex, 1);
        setStages(updatedStages);
    };

    const handleCriterionChange = (stageIndex, critIndex, field, value) => {
        const updatedStages = [...stages];
        updatedStages[stageIndex].criteria[critIndex][field] = value;
        setStages(updatedStages);
    };

    const handleStageChange = (index, field, value) => {
        const updatedStages = [...stages];
        updatedStages[index][field] = value;
        setStages(updatedStages);
    };

    const handleConditionChange = (stageIndex, condIndex, value) => {
        const updatedStages = [...stages];
        updatedStages[stageIndex].conditions[condIndex].id = value;
        setStages(updatedStages);
    };


    const fetchConditions = async () => {
        try {
            const conditionsData = await ConditionService.getAll();
            
            const groupedConditions = {};
            const types = [];
            console.log(conditionsData);
            conditionsData.forEach(condition => {
                const type = condition.condition_type;
                if (type.id != 1){
                    if (!groupedConditions[type.id]) {
                        groupedConditions[type.id] = [];
                        types.push(type);
                    }
                    groupedConditions[type.id].push(condition);
                }
            });
            setConditionTypes(types);
            setConditionsByType(groupedConditions);
        } catch (error) {
            console.error('Ошибка загрузки условий:', error);
        }
    };

    useEffect(() => {
        fetchConditions();
    }, []);

    return(
        <form onSubmit={handleSubmit(onSubmit)} className={styles.competition_form} 
        onClick={(e) => {
            console.log('Form clicked', e.target);
            e.stopPropagation();
          }}>
            <h2>{createMode ? 'Создание нового конкурса' : 'Редактирование конкурса'}</h2>

            {hasStartedStages && (
                <div className={styles.warning}>
                    Некоторые этапы уже начались. Вы можете изменять только даты окончания текущего этапа 
                    и параметры будущих этапов.
                </div>
            )}
            
            <div className={styles.form_section}>
                <h3>Основная информация</h3>
                <div className={styles.form_group}>
                <label>Название конкурса</label>
                <input {...register('name', { required: true })} disabled={!createMode && hasStartedStages} />
                {errors.name && <span className="error">Это поле обязательно</span>}
                </div>
                
                <div className={styles.form_group}>
                <label>Описание</label>
                <textarea {...register('description', { required: true })} rows={4} disabled={!createMode && hasStartedStages} />
                {errors.description && <span className="error">Это поле обязательно</span>}
                </div>
                

                <div className={styles.form_group}>
                <label>Тип зрителей</label>

                <div className={styles.radio_group}>
                    <label className={styles.radio_option}>
                    <input type="radio" value="ВП" {...register('allowed_viewer_type', { required: 'Выберите тип зрителей' })} disabled={!createMode && hasStartedStages} />
                    <span>Все посетители сайта</span>
                    </label>
                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="АП" {...register('allowed_viewer_type')} disabled={!createMode && hasStartedStages} />
                    <span>Авторизованные пользователи</span>
                    </label>
                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="ДС" {...register('allowed_viewer_type')} disabled={!createMode && hasStartedStages} />
                    <span>Доступ по ссылке</span>
                    </label>
                </div>

                </div>

                <div className={styles.form_group}>
                <label>Тип участников голосования</label>

                <div className={styles.radio_group}>
                    <label className={styles.radio_option}>
                    <input type="radio" value="ВП" {...register('allowed_voter_type', { required: 'Выберите тип участников голосования' })} disabled={!createMode && hasStartedStages} />
                    <span>Все посетители сайта</span>
                    </label>
                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="АП" {...register('allowed_voter_type')} disabled={!createMode && hasStartedStages} />
                    <span>Авторизованные пользователи</span>
                    </label>

                    <label className={styles.radio_option}>
                    <input type="radio" value="УК" {...register('allowed_voter_type')} disabled={!createMode && hasStartedStages} />
                    <span>Доступ по ссылке</span>
                    </label>
                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="ДС" {...register('allowed_voter_type')} disabled={!createMode && hasStartedStages} />
                    <span>Доступ по ссылке</span>
                    </label>
                </div>



                {
                watch("allowed_voter_type") === "АП" && 
                (<span className="notice">Данный параметр не рекомендуется, так как может ограничить количество голосов</span>)}
                </div>

                
                <div className={styles.form_group}>
                <label>Тип участников конкурса</label>

                <div className={styles.radio_group}>
                    
                    
                    <label className={styles.radio_option}>
                    <input
                        type="radio"
                        value="АП"
                        {...register('allowed_participant_type', { required: 'Выберите тип участников конкурса' })}
                        disabled={!createMode && hasStartedStages}
                    />
                    <span>Авторизованные пользователи</span>
                    </label>

                    
                    <label className={styles.radio_option}>
                    <input
                        type="radio"
                        value="ДС"
                        {...register('allowed_participant_type')}
                        disabled={!createMode && hasStartedStages}
                    />
                    <span>Доступ по ссылке</span>
                    </label>
                </div>



                </div>

                <div className={styles.form_group}>
                <label>
                    <input type="checkbox" {...register('prohibit_multiple_participation')} disabled={!createMode && hasStartedStages} />
                    Запретить участие с несколькими работами
                </label>
                
                {/* <span className="help-block">Запретить участие с несколькими работами</span> */}
                </div>

                <div className={styles.form_group}>
                <label>Система голосования:</label>

                <div className={styles.radio_group}>
                    
                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="ЗП" {...register('voting_system', { required: 'Выберите тип системы голосования' })} disabled={!createMode && hasStartedStages} />
                    <span>Система за/против</span>
                    </label>

                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="БС" {...register('voting_system')} disabled={!createMode && hasStartedStages} />
                    <span>Балльная система</span>
                    </label>
                </div>
                </div>


                {/* ------------------------ */}
                {watch("voting_system") === "ЗП" && (
                <div className={styles.form_group}>
  
                <label className="col-sm-2 control-label ">
                    Минимальное количество голосов при оценивании работ
                </label>
                <div className="col-sm-10">
                <input className="form-control" type="number" {...register('min_votes', { required: true })} disabled={!createMode && hasStartedStages}/>
                </div>
                </div>)}
                
                {watch("voting_system") === "БС" && (
                <div className="form-group">               
                    <label className="col-sm-2 control-label ">Система определения победителей</label>
                <div className={styles.radio_group}>
                    <label className={styles.radio_option}>
                    <input type="radio" value="ПР" {...register('winner_determination_system', { required: 'Выберите тип системы определения пбедителей' })} disabled={!createMode && hasStartedStages}/>
                    <span>Перейти порог</span>
                    </label>

                    
                    <label className={styles.radio_option}>
                    <input type="radio" value="НБ" {...register('winner_determination_system')} disabled={!createMode && hasStartedStages} />
                    <span>Набрать наивысший балл</span>
                    </label>
                </div>
                </div>
                )}
       

                {watch("winner_determination_system") === "НБ" && (
                <div className={styles.form_group}>
  
                    <label className="col-sm-2 control-label ">
                    Количество победителей
                    </label>
                <div className="col-sm-10">
                    <input className="form-control" type="number"  {...register('number_of_winners')} disabled={!createMode && hasStartedStages}/>
                </div>
                </div>
                )}

                {watch("voting_system") === "ЗП" && (
                <div className={styles.form_group}>
                <div className="col-sm-10">
                <input type="checkbox" {...register('show_current_evaluation')} disabled={!createMode && hasStartedStages}/>
                <label className="col-sm-2 control-label ">Показывать зрителям текущие оценки</label>
                
                </div>
                </div>)}

            </div>


                {/* ------------------------ проверить чтобы везде был register*/}
            
            <div className={styles.form_section}>
                <h3>Этапы конкурса</h3>
                {stages.map((stage, stageIndex) => {
                    const submissionStarted = stage.start_of_submission_applications && isBefore(stage.start_of_submission_applications, today);
                    const canEditSubmission = stage.start_of_submission_applications && isBefore(stage.start_of_submission_applications, today) 
                    && stage.end_of_submission_applications && isBefore(today, stage.end_of_submission_applications);
                    const canEditVoting = stage.start_of_voting && isBefore(stage.start_of_voting, today) 
                    && stage.end_of_voting && isBefore(today, stage.end_of_voting);
                    const canEditStage = createMode || !submissionStarted;
                    
                    return(


                <div key={stageIndex} className={styles.stage_card}>
                    <h4>Этап {stageIndex + 1}</h4>

                    {stageIndex != '0' && canEditStage &&
                    (<button type="button" onClick={() => removeStage(stageIndex)} className={styles.remove_btn}>
                    Удалить этап
                    </button>) 
                    }
                    
                    <div className={styles.form_group}>
                    <label>Название этапа</label>
                    <input
                        value={stage.name || ''}
                        onChange={(e) => handleStageChange(stageIndex, 'name', e.target.value)}
                        required
                        disabled={!canEditStage}
                    />
                    </div>
                    
                    <div className="date-grid">
                    
                    <div className={styles.form_group}>
                        <label>Начало приема заявок</label>
                        <CustomDatePicker
                            selected={stage.start_of_submission_applications || null}
                            onChange={(date) => handleStageChange(stageIndex, 'start_of_submission_applications', date)}
                            type="submission_start"
                            stage={stage}
                            required
                            disabled={!createMode && !canEditStage}
                        />
                        </div>

                        <div className={styles.form_group}>
                        <label>Окончание приема заявок</label>
                        <CustomDatePicker
                            selected={stage.end_of_submission_applications || null}
                            onChange={(date) => handleStageChange(stageIndex, 'end_of_submission_applications', date)}
                            type="submission_end"
                            stage={stage}
                            required
                            disabled={!createMode && !canEditSubmission && !canEditStage}
                        />
                        </div>

                        <div className={styles.form_group}>
                        <label>Начало голосования</label>
                        <CustomDatePicker
                            selected={stage.start_of_voting || null}
                            onChange={(date) => handleStageChange(stageIndex, 'start_of_voting', date)}
                            type="voting_start"
                            stage={stage}
                            required
                            disabled={!createMode && !canEditSubmission && !canEditStage}
                        />
                        </div>

                        <div className={styles.form_group}>
                        <label>Окончание голосования</label>
                        <CustomDatePicker
                            selected={stage.end_of_voting || null}
                            onChange={(date) => handleStageChange(stageIndex, 'end_of_voting', date)}
                            type="voting_end"
                            stage={stage}
                            required
                            disabled={!createMode && !canEditVoting && !canEditSubmission && !canEditStage}
                        />
                        </div>
                    </div>

                    {/* ------------------------- */}
                    {canEditStage && (
                    <div className={styles.conditions_section}>
                    <h5>Условия этапа</h5>
                    
                    <button type="button" onClick={() => addCondition(stageIndex)} className={styles.add_btn}>
                        Добавить условие
                    </button>
                    
                    {stage.conditions.map((condition, condIndex) => (
                        <div key={condIndex} className={styles.condition_item}>
                        <select
                            value={condition.id || ''}
                            onChange={(e) => handleConditionChange(stageIndex, condIndex, e.target.value)}
                            required
                        >



                            <option value="">Выберите условие</option>
                            {conditionTypes.map(type => (
                            <optgroup key={type.id} label={type.name}>
                                {conditionsByType[type.id]?.map(cond => (
                                <option key={cond.id} value={cond.id}>
                                    {cond.name}
                                </option>
                                ))}
                            </optgroup>
                            ))}

                        </select>
                        {canEditStage && (
                        <button 
                            type="button" 
                            onClick={() => removeCondition(stageIndex, condIndex)}
                            className={styles.remove_btn}
                        >
                            ×
                        </button>)}
                        </div>
                    ))}
                    </div>)}

                    {watch("voting_system") === "БС" && (
                    <div className={styles.criteria_section}>
                    <h5>Критерии оценки</h5>
                    {canEditStage && (
                    <button type="button" onClick={() => addCriterion(stageIndex)} className={styles.add_btn}>
                        Добавить критерий
                    </button>)}


                    {stage.criteria.map((criterion, critIndex) => (
                        <div key={critIndex} className={styles.criterion_item}>
                        <div className={styles.criterion_row}>
                            <div className={styles.form_group}>
                            <label>Название критерия</label>
                            <input
                                type="text"
                                value={criterion.name || ''}
                                onChange={(e) => handleCriterionChange(
                                stageIndex, 
                                critIndex, 
                                'name', 
                                e.target.value
                                )}
                                required
                            />
                            </div>

                            <div className={styles.form_group}>
                            <label>Описание</label>
                            <input
                                type="text"
                                value={criterion.description || ''}
                                onChange={(e) => handleCriterionChange(
                                stageIndex,
                                critIndex,
                                'description',
                                e.target.value
                                )}
                            />
                            </div>
                        </div>

                        <div className={styles.criterion_row}>
                            <div className={styles.form_group}>
                            <label>Макс. оценка</label>
                            <input
                                type="number"
                                min="1"
                                value={criterion.max_evaluation || 1}
                                onChange={(e) => handleCriterionChange(
                                stageIndex,
                                critIndex,
                                'max_evaluation',
                                parseInt(e.target.value) || 1
                                )}
                                required
                            />
                            </div>
                            
                            {watch("winner_determination_system") === "ПР" && (
                            <div className={styles.form_group}>
                            <label>Порог</label>
                            <input
                                type="number"
                                min="0"
                                value={criterion.threshold || ''}
                                onChange={(e) => handleCriterionChange(
                                stageIndex,
                                critIndex,
                                'threshold',
                                e.target.value ? parseInt(e.target.value) : null
                                )}
                            />
                            </div>)}

                            <button
                            type="button"
                            onClick={() => removeCriterion(stageIndex, critIndex)}
                            className={styles.remove_btn}
                            >
                            ×
                            </button>
                        </div>
                        </div>
                    ))}
                    </div>)}



                </div>
                )})}
                
                {(createMode || !hasStartedStages) && (
                <button type="button" onClick={addStage} className={styles.add_btn}>
                Добавить этап
                </button>)}
            </div>
            
            <button type="submit" className={styles.submit_btn}
            onClick={(e) => {
                console.log('Button clicked', e);
                e.preventDefault();
                handleSubmit(onSubmit)();
              }}
            >{createMode ? 'Создать конкурс' : 'Изменить конкурс'}</button>
            </form>

        

    );
}

export default CompetitionForm