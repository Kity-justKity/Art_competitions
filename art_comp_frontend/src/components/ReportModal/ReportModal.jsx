import styles from './styles.module.css';
import {useEffect, useState} from "react";
import ConditionService from '@/api/ConditionService.jsx';
import ClaimService from '@/api/ClaimService.jsx';
import WorkService from '@/api/WorkService.jsx';
import { useForm } from 'react-hook-form';

const ReportModal = ({ open, onClose, work, competition, ids, setWork, setClaims, complaint, updateAllClaimsStatus, claims, disqualification}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [rules, setRules] = useState();
    
    const status = complaint ? 'Р' : disqualification ? 'Д' : 'И'

    const {
            register,
            handleSubmit,
            formState: { errors },
            setValue,
            watch
        } = useForm();

    const fetchRules = async () => {
        try {
            console.log('получаем правила');
            const rulesData = await ConditionService.getRules();
            setRules(rulesData)
            console.log('получили правила', rulesData)
        } catch (error) {
            console.error('Ошибка загрузки правил:', error);
        }
    };

    useEffect(() => {
        fetchRules();
    }, []);


    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const formattedData = {
                ...data,
                status: status,
                work: work.id
            }
            console.log('перед отправкой');
            const claim_data = await ClaimService.post(formattedData);
            setClaims(prevClaims => [...prevClaims, claim_data]);

            console.log('перед изменением работы');
            const s_data = {status: status};
            const W_data = await WorkService.patch(work.id, s_data);
                    console.log('----data----', W_data);
            console.log('после изменения работы');
            setWork({...work, status: status});
            if (claims){
                await ClaimService.change({work: work.id, status: status});
                updateAllClaimsStatus(status);
            }
        } catch (error) {
            console.error('Ошибка создания жалобы:', error);
        }
        setIsSubmitting(false);
        onClose();
    };

    return (
        <div className={styles.container}>
            <h2>{complaint ? 'Подать жалобу' :  disqualification ? 'Дисквалифицировать' : 'Отправить на исправление'}</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>

                <div className={styles.formGroup}>
                <label>Нарушенное правило</label>
                <select {...register('condition', { required: true })}>
                    {rules?.map(rule => (
                    <option key={rule.id} value={rule.id}>
                        {rule.name} - {rule.description}
                    </option>
                    ))}
                </select>

                </div>
    
                <div className={styles.formGroup}>
                <label >Описание нарушения</label>
                <textarea {...register('description')} rows={4} />
                </div>
    
                

                <button type="button"
                    onClick={() => onClose()}
                    className={styles.cancelButton}
                >
                    Отмена
                </button>
                <button type="submit" disabled={isSubmitting} className={styles.submitButton}>
                {isSubmitting ? 'Отправка...' : 'Отправить'}
                </button>
            </form>

            
        </div>
    );
};

export default ReportModal;