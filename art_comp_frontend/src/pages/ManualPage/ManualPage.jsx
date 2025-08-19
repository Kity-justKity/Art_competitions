import styles from "./styles.module.css";
import { useState } from "react";

const ManualPage = () => {
    const [activeRole, setActiveRole] = useState('creator');
    const [activeSection, setActiveSection] = useState('creation');

    const manualContent = {
        creator: {
            creation: {
                title: "Создание конкурса",
                content: [
                    "1. Перейдите в раздел «Создать конкурс» в личном кабинете.",
                    "2. Заполните основные параметры:",
                    "- Название и описание конкурса",
                    "- Тип конкурса (публичный/приватный)",
                    "- Этапы конкурса (периоды подачи заявок, голосования)",
                    "- Система оценивания (балльная или «за/против»)",
                    "- Критерии оценивания (если требуется)",
                    "- Настройки доступа (кто может участвовать, голосовать, просматривать работы)",
                    "3. Сохраните конкурс. После создания его можно будет редактировать до начала первого этапа."
                ]
            },
            moderation: {
                title: "Управление работами и модерация",
                content: [
                    "1. В разделе «Мои конкурсы» выберите нужный конкурс.",
                    "2. Просматривайте поданные заявки на участие.",
                    "3. Одобряйте или отклоняйте работы с указанием причины.",
                    "4. Управляйте комментариями: удаляйте нарушающие правила, отвечайте на вопросы.",
                    "5. При выявлении фальсификаций (например, вброс голосов) дисквалифицируйте работу.",
                    "6. Используйте статистику оценок для контроля честности голосования."
                ]
            }
        },
        participant: {
            submission: {
                title: "Создание работы и подача заявки",
                content: [
                    "1. Авторизуйтесь и перейдите в раздел конкурса, где хотите участвовать.",
                    "2. Нажмите «Подать заявку» и заполните форму:",
                    "- Название и описание работы",
                    "- Загрузите изображения (до 10 файлов)",
                    "- Укажите допустимость критики (высокая/средняя/низкая)",
                    "3. Отправьте заявку на модерацию. После одобрения работа станет доступна для голосования."
                ]
            },
            management: {
                title: "Управление работой",
                content: [
                    "1. В личном кабинете во вкладке «Мои работы» можно:",
                    "- Редактировать описание или заменить изображения (до начала голосования)",
                    "- Отозвать заявку (если конкурс ещё не начался)",
                    "- Просматривать оценки и комментарии",
                    "2. Если работа дисквалифицирована, можно подать апелляцию с объяснением."
                ]
            }
        },
        viewer: {
            voting: {
                title: "Оценивание работ",
                content: [
                    "1. Откройте конкурс и выберите работу.",
                    "2. Оцените её по указанным критериям (например, по шкале от 1 до 10).",
                    "3. Голосование может быть анонимным или публичным — в зависимости от настроек конкурса."
                ]
            },
            commenting: {
                title: "Комментирование работ",
                content: [
                    "1. Оставьте комментарий под работой, соблюдая правила конкурса.",
                    "2. Отвечайте на другие комментарии (если разрешено создателем)."
                ]
            },
            reporting: {
                title: "Подача жалобы на работу",
                content: [
                    "1. Если работа или комментарий нарушают правила, нажмите «Пожаловаться».",
                    "2. Укажите причину (например, плагиат, оскорбительный контент).",
                    "3. Жалоба будет рассмотрена создателем конкурса."
                ]
            }
        }
    };

    const roleSections = {
        creator: [
            { id: 'creation', title: 'Создание конкурса' },
            { id: 'moderation', title: 'Модерация работ' }
        ],
        participant: [
            { id: 'submission', title: 'Подача заявки' },
            { id: 'management', title: 'Управление работой' }
        ],
        viewer: [
            { id: 'voting', title: 'Оценивание работ' },
            { id: 'commenting', title: 'Комментирование' },
            { id: 'reporting', title: 'Подача жалоб' }
        ]
    };

    return (
        <div className={styles.manualContainer}>
            <h1>Руководство пользователя</h1>
            
            <div className={styles.roleTabs}>
                <button
                    className={`${styles.roleTab} ${activeRole === 'creator' ? styles.active : ''}`}
                    onClick={() => {
                        setActiveRole('creator');
                        setActiveSection('creation');
                    }}
                >
                    Для создателей
                </button>
                <button
                    className={`${styles.roleTab} ${activeRole === 'participant' ? styles.active : ''}`}
                    onClick={() => {
                        setActiveRole('participant');
                        setActiveSection('submission');
                    }}
                >
                    Для участников
                </button>
                <button
                    className={`${styles.roleTab} ${activeRole === 'viewer' ? styles.active : ''}`}
                    onClick={() => {
                        setActiveRole('viewer');
                        setActiveSection('voting');
                    }}
                >
                    Для зрителей
                </button>
            </div>

            <div className={styles.sectionTabs}>
                {roleSections[activeRole].map(section => (
                    <button
                        key={section.id}
                        className={`${styles.sectionTab} ${activeSection === section.id ? styles.active : ''}`}
                        onClick={() => setActiveSection(section.id)}
                    >
                        {section.title}
                    </button>
                ))}
            </div>

            <div className={styles.contentArea}>
                <h2>{manualContent[activeRole][activeSection].title}</h2>
                <ul className={styles.instructionsList}>
                    {manualContent[activeRole][activeSection].content.map((item, index) => (
                        <li key={index}>{item}</li>
                    ))}
                </ul>
            </div>
{/* 
            <div className={styles.additionalInfo}>
                <h3>Дополнительные возможности</h3>
                <ul>
                    <li><strong>Избранное:</strong> Добавляйте понравившиеся конкурсы и работы в закладки</li>
                    <li><strong>Уведомления:</strong> Получайте оповещения о новых комментариях, оценках или изменениях в конкурсах</li>
                    <li><strong>Фильтры:</strong> Используйте поиск по названию, критериям или этапам для удобной навигации</li>
                </ul>
                <p>Для технической поддержки обратитесь в раздел «Помощь» или на почту администрации.</p>
            </div> */}
        </div>
    );
};

export default ManualPage;