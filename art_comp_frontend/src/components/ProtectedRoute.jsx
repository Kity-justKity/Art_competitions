import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    // console.log('внутри ProtectedRoute до load')
    // if (loading) {
    //     return <div>Загрузка...</div>;
    // }
    // console.log('внутри ProtectedRoute после load')
    if (!user) {
        return <Navigate to="/competitions" replace />;
    }

    return children;
};

export default ProtectedRoute