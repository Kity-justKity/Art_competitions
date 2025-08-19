import CompetitionService from '@/api/CompetitionService.jsx';
import CompetitionForm from '@/components/CompetitionForm/CompetitionForm.jsx';
import { useNavigate } from 'react-router-dom';

const CompetitionCreatePage = () =>{
    const navigate = useNavigate();
    const createMode = true;

    const apiSend = async (data) =>{
        try {
            const responseData = await CompetitionService.post(data);
            console.log(responseData);
            navigate(`/competition/${responseData.id}`);
        } catch (err) {
            console.log(err.message);
        }
    }


    return(
        <CompetitionForm apiSend={apiSend} createMode={createMode} /> 
    );
}

export default CompetitionCreatePage