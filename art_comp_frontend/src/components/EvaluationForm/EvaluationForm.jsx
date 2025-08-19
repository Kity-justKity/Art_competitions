import styles from "./styles.module.css";

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/context/AuthContext';
import VoteService from '@/api/VoteService.jsx';
import { toast } from 'react-toastify';

const EvaluationForm = ({ works, criteria, stageId, setShowVoteForm }) => {
    const showToast = () => {
        toast("Оценки успешно сохранены!", { autoClose: 3000});
      };
    const { register, handleSubmit, formState: { errors }, setValue } = useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        const fetchExistingEvaluations = async () => {
        try {
            let is_auth = true
            if (!user) {
                is_auth = false;
            }
            // const response = await axios.get(`/api/evaluations/?stage_id=${stageId}`);
            const existingEvaluations = await VoteService.get({stageId}, is_auth);
            
            
            // Заполняем форму существующими оценками
            existingEvaluations.forEach(evaluation => {
            setValue(
                `work_${evaluation.work}_criterion_${evaluation.evaluation_criterion}`, 
                evaluation.evaluation
            );
            });
        } catch (err) {
            console.error('Ошибка загрузки оценок:', err);
        } finally {
            setIsLoadingExisting(false);
        }
        };
    
        fetchExistingEvaluations();
    }, [stageId, setValue]);

    const onSubmit = async (data) => {
        setIsLoading(true);
        setError(null);
        setSuccess(false);
        let is_auth = true
        if (!user) {
            is_auth = false;
        }
        
        try {
        const evaluations = works.flatMap(work => 
            criteria.map(criterion => ({
            evaluation_criterion: criterion.id,
            work: work.id,
            evaluation: parseInt(data[`work_${work.id}_criterion_${criterion.id}`]),
            stage_id: stageId
            }))
        );
        console.log('evaluations', evaluations)
        const resp_data = await VoteService.post_two(evaluations, is_auth);
        showToast();
        setShowVoteForm(false);
        setSuccess(true);
        } catch (err) {
        setError(err.response?.data?.error || 'Произошла ошибка при сохранении оценок');
        } finally {
        setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        {error && <div className={styles.alertDanger}>{error}</div>}
                
        <table className={styles.table}>
            <thead>
            <tr>
                <th className={styles.th}>Работа</th>
                {criteria.map(criterion => (
                <th key={criterion.id} className={styles.th}>
                    <div className={styles.criterionHeader}>
                    <span>{criterion.name}</span>
                    <span className={styles.maxValue}>Макс. {criterion.max_evaluation}</span>
                    </div>
                </th>
                ))}
            </tr>
            </thead>
            <tbody>
            {works.map(work => (
                <tr key={work.id} className={styles.tr}>
                <td className={styles.td}>
                    <div className={styles.workPreview}>
                    <h4 className={styles.workTitle}>{work.title}</h4>
                    
                    {work.images[0] && 
                    <img src={work.images[0]?.file} alt={work.title} className={styles.workImage} />}
                    </div>
                </td>
                {criteria.map(criterion => (
                    <td key={`${work.id}-${criterion.id}`} className={styles.td}>
                    <input
                        type="number"
                        min="0"
                        max={criterion.max_evaluation}
                        {...register(`work_${work.id}_criterion_${criterion.id}`, {
                        required: 'Обязательное поле',
                        min: { value: 0, message: 'Минимальная оценка: 0' },
                        max: { 
                            value: criterion.max_evaluation, 
                            message: `Максимальная оценка: ${criterion.max_evaluation}`
                        }
                        })}
                        className={styles.input}
                    />
                    {errors[`work_${work.id}_criterion_${criterion.id}`] && (
                        <span className={styles.error}>
                        {errors[`work_${work.id}_criterion_${criterion.id}`].message}
                        </span>
                    )}
                    </td>
                ))}
                </tr>
            ))}
            </tbody>
        </table>
        
        <button 
            type="submit" 
            className={styles.submitButton}
            disabled={isLoading}
        >
            {isLoading ? 'Сохранение...' : 'Сохранить оценки'}
        </button>
        </form>
    );
};

export default EvaluationForm;