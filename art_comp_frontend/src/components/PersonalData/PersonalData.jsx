import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import AuthService from '@/api/AuthService';
import styles from "./styles.module.css";

const PersonalData = () => {
    const { user, setUser } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        avatar: null,
        previewAvatar: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        if (user) {
        setFormData({
            username: user.data.username,
            email: user.data.email,
            avatar: null,
            previewAvatar: user.data.avatar
        });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {

        if (!file.type.match('image.*')) {
            setError('Пожалуйста, выберите файл изображения (JPEG, PNG)');
            return;
        }
        
        if (file.size > 2 * 1024 * 1024) {
            setError('Размер файла не должен превышать 2MB');
            return;
        }

        setError(null);
        setFormData(prev => ({
            ...prev,
            avatar: file,
            previewAvatar: URL.createObjectURL(file)
        }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        
        try {
        const formDataToSend = new FormData();
        formDataToSend.append('username', formData.username);
        
        if (formData.avatar) {
            formDataToSend.append('avatar', formData.avatar);
        }

        const response = await AuthService.updateProfile(formDataToSend);
        

        if (response.data?.avatar) {
            setFormData(prev => ({
            ...prev,
            previewAvatar: response.data.avatar
            }));
        }
        
        // setUser(response.data);
        setSuccessMessage('Профиль успешно обновлен');
        setIsEditing(false);
        setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
        console.error('Ошибка при обновлении профиля:', err);
        setError(err.response?.data?.avatar?.[0] || 'Произошла ошибка при обновлении профиля');
        }
    };

    return (
        <div className={styles.personalData}>
        <h2>Личная информация</h2>
        
        {successMessage && <div className={styles.successMessage}>{successMessage}</div>}
        {error && <div className={styles.errorMessage}>{error}</div>}
        
        {!isEditing ? (
            <div className={styles.profileInfo}>
            <div className={styles.avatarContainer}>
                <img 
                src={`http://localhost:8000${formData.previewAvatar}`} 
                alt="Аватар" 
                className={styles.avatar}
                />
            </div>
            <div className={styles.infoContainer}>
            <div className={styles.infoField}>
                <label>Имя пользователя:</label>
                <p>{formData.username}</p>
            </div>
            <div className={styles.infoField}>
                <label>Email:</label>
                <p>{formData.email}</p>
            </div>
            <button 
                onClick={() => setIsEditing(true)}
                className={styles.editButton}
            >
                Редактировать профиль
            </button>
            </div>
            </div>
        ) : (
            <form onSubmit={handleSubmit} className={styles.editForm}>
            <div className={styles.formGroup}>
                <label htmlFor="avatar">Аватар:</label>
                <input
                type="file"
                id="avatar"
                accept="image/jpeg, image/png"
                onChange={handleAvatarChange}
                />
                {formData.previewAvatar && (
                <img 
                    src={formData.previewAvatar.startsWith('blob:') ? 
                    formData.previewAvatar : 
                    `http://localhost:8000${formData.previewAvatar}`} 
                    alt="Предпросмотр" 
                    className={styles.avatarPreview}
                />
                )}
            </div>
            
            <div className={styles.formGroup}>
                <label htmlFor="username">Имя пользователя:</label>
                <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                />
            </div>
            
            <div className={styles.formGroup}>
                <label>Email:</label>
                <p className={styles.emailField}>{formData.email}</p>
            </div>
            
            <div className={styles.formActions}>
                <button type="submit" className={styles.saveButton}>
                Сохранить изменения
                </button>
                <button 
                type="button" 
                onClick={() => {
                    setIsEditing(false);
                    setError(null);
                }}
                className={styles.cancelButton}
                >
                Отмена
                </button>
            </div>
            </form>
        )}
        </div>
    );
};

export default PersonalData;