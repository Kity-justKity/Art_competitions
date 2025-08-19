// import styles from "./styles.module.css";
import {useEffect, useState} from "react";


const ShareLink = ({ competitionId }) => {
    const [link, setLink] = useState('');
    
    const fetchLink = async () => {
    const response = await api.get(`/api/competitions/${competitionId}/share-link/`);
    setLink(response.data.link);
    };

    return (
    <div>
        <button onClick={fetchLink}>Получить ссылку</button>
        {link && (
        <div>
            <input type="text" value={link} readOnly />
            <button onClick={() => navigator.clipboard.writeText(link)}>
            Копировать
            </button>
        </div>
        )}
    </div>
    );
}

export default ShareLink;