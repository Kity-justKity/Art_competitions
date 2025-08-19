import {useEffect, useState} from "react";
import CompetitionService from '@/api/CompetitionService.jsx';
import CompetitionForm from '@/components/CompetitionForm/CompetitionForm.jsx';
import { useNavigate, useParams } from 'react-router-dom';

const CompetitionEditPage = () =>{
    const navigate = useNavigate();
    const {id} = useParams();

    const [competitionData, setCompetitionData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCompetition = async () => {
            try {
                const data = await CompetitionService.getOne(id);
                setCompetitionData(data);
                setLoading(false);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchCompetition();
    }, [id]);

    const handleSubmit = async (formData) => {
        try {
            await CompetitionService.update(id, formData);
            navigate(`/competition/${id}`);
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) return <div>Загрузка...</div>;
    if (error) return <div>Ошибка: {error}</div>;
    if (!competitionData) return <div>Конкурс не найден</div>;

    // const apiSend = async (data) =>{
    //     try {
    //         const responseData = await CompetitionService.post(data);
    //         console.log(responseData);
    //         navigate(`/competition/${responseData.id}`);
    //         // const compId = responseData['id']
    //     } catch (err) {
    //         console.log(err.message);
    //     }
    // }


    // return(
    //     <CompetitionForm apiSend={apiSend} createMode={createMode} /> 
    // );

    return (
        <div>
            <h1>Редактирование конкурса</h1>
            <CompetitionForm 
                apiSend={handleSubmit}
                createMode={false}
                initialData={competitionData}
            />
        </div>
    );
}

export default CompetitionEditPage