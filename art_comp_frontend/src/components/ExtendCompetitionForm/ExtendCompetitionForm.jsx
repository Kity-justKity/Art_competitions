import styles from "./styles.module.css";
import {useState} from "react";
import { useForm } from 'react-hook-form';
import CustomDatePicker from '@/components/CustomDatePicker/CustomDatePicker.jsx';
import { isBefore } from 'date-fns';

import CompetitionService from '@/api/CompetitionService.jsx';



function formatDateForServer(date) {
    if (!date) return null;
    if(typeof date == 'string') return date;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

const ExtendCompetitionForm = ({ idc, stage, onCancel, onSuccess}) => {
    const [updatedStage, setUpdatedStage] = useState(stage);
    const [today] = useState(new Date());
  
    const { handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
        // name: competition.name,
        stages: [{
            id: stage.id,
            start_of_submission_applications: stage.start_of_submission_applications,
            end_of_submission_applications: stage.end_of_submission_applications,
            start_of_voting: stage.start_of_voting,
            end_of_voting: stage.end_of_voting
        }]
        }
    });

    

    const getMinDate = (type) => {
         switch (type) {
            case 'submission_start':
                return today; 
            
            case 'submission_end':
                return stage.end_of_submission_applications 
                    ? new Date(stage.end_of_submission_applications)
                    : today;
            
            case 'voting_start':
                return stage.start_of_voting 
                    ? new Date(stage.start_of_voting)
                    : today;

            case 'voting_end':
                return stage.end_of_voting 
                    ? new Date(stage.end_of_voting)
                    : new Date(today.setDate(today.getDate() + 1)); // Завтра

            default:
                return null;
        }
    };


    const onSubmit = async (formData) => {
        try {
            console.log('------updatedStage ------', updatedStage)
            const formattedData = {
                stages: [{
                    id: updatedStage.id,
                    start_of_submission_applications: formatDateForServer(updatedStage.start_of_submission_applications),
                    end_of_submission_applications: formatDateForServer(updatedStage.end_of_submission_applications),
                    start_of_voting: formatDateForServer(updatedStage.start_of_voting),
                    end_of_voting: formatDateForServer(updatedStage.end_of_voting)
                }]
            };
            console.log('------formattedData ------', formattedData)
            await CompetitionService.update(idc, formattedData);
            onSuccess(formattedData);
        } catch (err) {
            console.log(err.message);
        }
        
    };

    // const handleStageChange = (field, value) => {
    //     const updatedSt = updatedStage;
    //     updatedSt[field] = value;
    //     setUpdatedStage(updatedSt);
    // };

    const handleStageChange = (field, date) => {
        setUpdatedStage(prev => ({
            ...prev,
            [field]: date
        }));
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
    };

    // const submissionStarted = stage.start_of_submission_applications && isBefore(stage.start_of_submission_applications, today);

    const canEditSubmission = stage.start_of_submission_applications && isBefore(stage.start_of_submission_applications, today) 
    && stage.end_of_submission_applications && isBefore(today, stage.end_of_submission_applications);
    const canEditVoting = stage.start_of_voting && isBefore(stage.start_of_voting, today) 
    && stage.end_of_voting && isBefore(today, stage.end_of_voting);

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <h2>Продление сроков конкурса</h2>
        
        <h3>
            Название этапа: {stage.name}
            </h3>

        <div className="date-grid">
                       <div className={styles.form_group}>
                <label>Начало приема заявок</label>
                <CustomDatePicker
                    selected={updatedStage.start_of_submission_applications || null}
                    onChange={(date) => handleStageChange('start_of_submission_applications', date)}
                    type="submission_start"
                    stage={updatedStage}
                    required
                    disabled
                />
                </div>

                <div className={styles.form_group}>
                <label>Окончание приема заявок</label>
                <CustomDatePicker
                    selected={updatedStage.end_of_submission_applications || null}
                    onChange={(date) => handleStageChange('end_of_submission_applications', date)}
                    type="submission_end"
                    nminDate={getMinDate('submission_end')}
                    stage={updatedStage}
                    required
                    disabled={!canEditSubmission}
                />
                </div>

                <div className={styles.form_group}>
                <label>Начало голосования</label>
                <CustomDatePicker
                    selected={updatedStage.start_of_voting || null}
                    onChange={(date) => handleStageChange('start_of_voting', date)}
                    type="voting_start"
                    nminDate={getMinDate('voting_start')}
                    stage={updatedStage}
                    required
                    disabled={!canEditSubmission}
                />
                </div>

                <div className={styles.form_group}>
                <label>Окончание голосования</label>
                <CustomDatePicker
                    selected={updatedStage.end_of_voting || null}
                    onChange={(date) => handleStageChange('end_of_voting', date)}
                    type="voting_end"
                    nminDate={getMinDate('voting_end')}
                    stage={updatedStage}
                    required
                    disabled={!canEditVoting && !canEditSubmission}
                />
                </div>
            </div>
        
        {/* <div className={styles.formGroup}>
            <label>Начало приема заявок</label>
            <input 
            type="date" 
            {...register('stages.0.start_of_submission_applications', { required: true })}
            defaultValue={formatDate(stage.start_of_submission_applications)}
            disabled
            />
        </div>

        <div className={styles.formGroup}>
            <label>Новое окончание приема заявок</label>
            <input 
            type="date" 
            {...register('stages.0.end_of_submission_applications', { required: true })}
            min={formatDate(stage.start_of_submission_applications)}
            />
            {errors.stages?.[0]?.end_of_submission_applications && (
            <span className={styles.error}>Укажите дату окончания</span>
            )}
        </div>

        <div className={styles.formGroup}>
            <label>Начало голосования</label>
            <input 
            type="date" 
            {...register('stages.0.start_of_voting', { required: true })}
            defaultValue={formatDate(stage.start_of_voting)}
            disabled
            />
        </div>

        <div className={styles.formGroup}>
            <label>Новое окончание голосования</label>
            <input 
            type="date" 
            {...register('stages.0.end_of_voting', { required: true })}
            min={formatDate(stage.start_of_voting)}
            />
            {errors.stages?.[0]?.end_of_voting && (
            <span className={styles.error}>Укажите дату окончания</span>
            )}
        </div> */}

        
        <button type="button"
                onClick={onCancel}
                className={styles.cancelButton}
            >
                Отмена
            </button>
        <button type="submit" className={styles.submitButton}>
            Продлить сроки
        </button>
        </form>
    );
};

export default ExtendCompetitionForm;