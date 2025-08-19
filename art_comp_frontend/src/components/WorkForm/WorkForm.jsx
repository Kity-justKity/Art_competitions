import styles from "./styles.module.css";
import {useEffect, useState} from "react";
import { useForm } from 'react-hook-form';
import CustomDatePicker from '@/components/CustomDatePicker/CustomDatePicker.jsx';
import LevOfCriticismService from '@/api/LevOfCriticismService.jsx';
import WorkService from '@/api/WorkService.jsx';
import { useNavigate } from 'react-router-dom';
import ConditionService from '@/api/ConditionService.jsx';


const WorkForm = ({ids, idc, apiSend, createMode, initialWorkData, onCancel, onSuccess}) =>{
    const [criticismLevels, setCriticismLevels] = useState([]);
    const [images, setImages] = useState([{ file: null, preview: '' }]);
    const [existingImages, setExistingImages] = useState([]);
    const [imagesToDelete, setImagesToDelete] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [rules, setRules] = useState();
    const [showRules, setShowRules] = useState(false);
    
    const fetchRules = async () => {
        try {

            const rulesData = await ConditionService.getRules();
            setRules(rulesData)
        } catch (error) {
            console.error('Ошибка загрузки правил:', error);
        }
    };

    const navigate = useNavigate();
    const {
        register,
        handleSubmit,
        formState: { errors },
        control,
        setValue,
        watch,
        reset
    } = useForm();

    useEffect(() => {
        const fetchCriticismLevels = async () => {
        try {
            const levels = await LevOfCriticismService.getAll();
            setCriticismLevels(levels);
            if (!createMode && initialWorkData) {
                reset({
                    name: initialWorkData.name,
                    description: initialWorkData.description,
                    lev_of_criticism: initialWorkData.lev_of_criticism.id
                });
                
                if (initialWorkData.images && initialWorkData.images.length > 0) {
                    setExistingImages(initialWorkData.images);
                    const newImages = Array(initialWorkData.images.length).fill({ file: null, preview: '' });
                    setImages(newImages);
                }
            } else if (levels.length > 0) {
            setValue('lev_of_criticism', levels[0].id);
            }
        } catch (err) {
            console.error('Ошибка загрузки уровней критики:', err);
        }
        };
    
        fetchCriticismLevels();
        fetchRules();
    }, [setValue, reset, createMode, initialWorkData]);
    
    const handleAddImageField = () => {
        if (images.length + existingImages.length - imagesToDelete.length < 5) {
        setImages([...images, { file: null, preview: '' }]);
        }
    };
    
    const handleImageChange = (index, e) => {
        const file = e.target.files[0];
        if (!file) return;
    
        const newImages = [...images];
        newImages[index] = {
        file,
        preview: URL.createObjectURL(file)
        };
        setImages(newImages);
    };
    
    const handleRemoveImage = (index) => {
        if (images.length + existingImages.length - imagesToDelete.length > 1) {

            if (index < existingImages.length) {
                setImagesToDelete([...imagesToDelete, existingImages[index].id]);
                const newExisting = [...existingImages];
                newExisting.splice(index, 1);
                setExistingImages(newExisting);
            } 
            else {
                const newImages = [...images];
                newImages.splice(index - existingImages.length, 1);
                setImages(newImages);
            }
        }
    };
    
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        
        try {
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('description', data.description);
        formData.append('lev_of_criticism', data.lev_of_criticism);
        
        if (createMode) {
            formData.append('competition', idc); 
            formData.append('competition_stage', ids);
            
            images.forEach((img, index) => {
                if (img.file) {
                    formData.append(`images[${index}]`, img.file);
                }
            });
            
            const response = await WorkService.post(formData);
            console.log('Работа создана:', response);
            navigate(`/competition/${idc}/${ids}/work/${response.id}`);
        } else {
            formData.append('status', 'Р'); 
            images.forEach((img, index) => {
                if (img.file) {
                    formData.append(`images[${index}]`, img.file);
                }
            });
            
            imagesToDelete.forEach(id => {
                formData.append('delete_images[]', id);
            });
            
            const response = await WorkService.patch(initialWorkData.id, formData);
            onSuccess(response);
            console.log('Работа обновлена:', response);
        }

        } catch (err) {
        console.error('Ошибка работы:', err);
        if (err.response?.data?.detail) {
                console.error(err.response.data.detail);
            } else {
                console.error('Ошибка работы');
            }
        } finally {
        setIsSubmitting(false);
        }
    };
  
    return(
        <div className={styles.container}>
        <h2>{createMode ? 'Создание работы' : 'Редактирование работы'}</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <div className={styles.formGroup}>
            <label>Название работы*</label>
            <input {...register('name', { required: 'Это поле обязательно' })}/>
            {errors.name && <span className={styles.error}>{errors.name.message}</span>}
            </div>

            <div className={styles.formGroup}>
            <label >Описание работы</label>
            <textarea {...register('description')} rows={4} />
            </div>

            <div className={styles.formGroup}>
            <label>Уровень допустимой критики*</label>
            <select {...register('lev_of_criticism', { required: 'Выберите уровень критики' })}>
                {criticismLevels.map(level => (
                <option key={level.id} value={level.id}>
                    {level.name} - {level.description}
                </option>
                ))}
            </select>
            {errors.lev_of_criticism && (
                <span className={styles.error}>{errors.lev_of_criticism.message}</span>
            )}
            </div>



            <div className={styles.imagesSection}>
            <label>Изображения работы*</label>
                    
                    {existingImages.map((image, index) => (
                        <div key={`existing-${image.id}`} className={styles.imageUpload}>
                            <div className={styles.imagePreview}>
                                <img src={image.file} alt={`Предпросмотр ${index + 1}`} />
                            </div>

                            <button 
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className={styles.removeButton}
                            >
                            удалить
                            </button>
                        </div>
                    ))}
                    
                    {images.map((image, index) => (
                        <div key={`new-${index}`} className={styles.imageUpload}>
                            <div className={styles.imagePreview}>
                                {image.preview ? (
                                    <img src={image.preview} alt={`Новое изображение ${index + 1}`} />
                                ) : (
                                    <div className={styles.placeholder}>Изображение {existingImages.length + index + 1}</div>
                                )}
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageChange(index, e)}
                                required={existingImages.length === 0 && index === 0 && createMode}
                            />
                            {(images.length + existingImages.length - imagesToDelete.length) > 1 && 
                            <button 
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className={styles.removeButton}
                            >
                            ×
                            </button>}
                        </div>
                    ))}

                    {(images.length + existingImages.length - imagesToDelete.length) < 5 && (
                        <button
                            type="button"
                            onClick={handleAddImageField}
                            className={styles.addImageButton}
                        >
                            + Добавить дополнительное изображение
                        </button>
                    )}


            <p className={styles.imageHint}>Максимально 5 изображений. Первое изображение будет основным.</p>
            </div>




            {createMode && (<>
                <div className="col-sm-10">
                <input type="checkbox" {...register('admit_rules', { required: 'Для участие в конкурсе необходимо принять правила' })}/> 
                    <span className="help-block">Я принимаю правила участия в конкурсе</span>   
                    <button type="button"
                onClick={() => setShowRules(true)}
                className={styles.cancelButton}
            >
                Ознакомится с правилами участия
            </button>           
                </div>
            </>)}

            {!createMode && 
            <button type="button"
                onClick={onCancel}
                className={styles.cancelButton}
            >
                Отмена
            </button>}

            <button type="submit" disabled={isSubmitting || 
                        (createMode && (!images[0]?.file || watch("admit_rules") === false)) ||
                        (!createMode && existingImages.length === 0 && images.length === 0)}
            className={styles.submitButton}
            >
            {isSubmitting ? 'Отправка...' : (createMode ? 'Создать работу' : 'Сохранить изменения')}
            </button>
        </form>
       
        {showRules && (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
            <div>
                {rules?.map(rule => (
                <p key={rule.id}>
                    <strong>{rule.name}</strong> - {rule.description}
                </p>
                ))}
                <button
                type="button"
                onClick={() => setShowRules(false)}
                className={styles.removeButton}
                >
                ×
                </button>
            </div>
            </div>
        </div>
        )}


        </div>
    )

}

export default WorkForm