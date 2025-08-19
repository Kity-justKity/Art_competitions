import { useState, useEffect } from 'react';
import VoteService from '@/api/VoteService.jsx';
import styles from './styles.module.css';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ReCAPTCHA from 'react-google-recaptcha';
import { useAuth } from '@/context/AuthContext';
import ReactDOM from 'react-dom';

const VoteButton = ({ workId, isEvaluated, setIsEvaluated, currEvaluation, setCurrEvaluation, handleIncrementW, handleIncrement, incrementEvaluation, updateWork, work }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [captcha, setCaptcha] = useState(null);
    const [showCaptcha, setShowCaptcha] = useState(false);
    const [hasVotedBefore, setHasVotedBefore] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        // localStorage.setItem('hasVoted', false);
        const votedBefore = localStorage.getItem('hasVoted');
        // console.log('1votedBefore', votedBefore);
        if (votedBefore == 'true') {
            // console.log('2votedBefore', votedBefore);
            setHasVotedBefore(true);
        }
      }, []);


    const showToast = (message) => {
        console.log('====внутри showToast=====', message);
        toast(message, { autoClose: 3000});
      };

    const handleVote = async (captchaToken = null) => {
        setIsLoading(true);
        // setCaptcha(captchaToken);
        try {
            const token_data = {};
            let is_auth = true

            if (!user) {
                console.log('неавторизованный пользователь');
                is_auth = false;
                console.log('hasVotedBefore', hasVotedBefore);
                if (!hasVotedBefore) {
                    console.log('не голосовал раньше');
                    if (!captchaToken && !captcha) {
                        console.log('!captcha', captcha);
                        // alert('Пожалуйста, подтвердите что вы не робот');
                        // return;
                        setShowCaptcha(true);
                        throw new Error('Пожалуйста, подтвердите что вы не робот');
                    }
                    // if (captchaToken != null) {
                    //     token_data.captcha_token = captchaToken; // Используем токен капчи, если он был передан
                    //     console.log('===captchaToken===');

                    // } else {
                    //     console.log('===captcha===');
                    //     token_data.captcha_token = captcha; // В противном случае используем существующий токен
                    // }
                    console.log('--берем капчу', captchaToken);
                    // token_data.captcha_token = captcha;
                    token_data.captcha_token = captchaToken || captcha;
                }
            }
        


            const data = await VoteService.post(workId, token_data, is_auth);

            if (!user && !hasVotedBefore) {
                console.log('должно стать правда hasVotedBefore', hasVotedBefore);
                localStorage.setItem('hasVoted', true);
                setHasVotedBefore(true);
            }

            if (data?.message.length > 0){
                showToast(data?.message);
            }
            // console.log('showToast(data?.message);', data?.message)

            if(data.change){
                console.log('---------change---------')
                handleIncrement(data.vote_change);
            } else {
                if (data.accepted) {
                    console.log('---------accepted---------');
                    console.log('---------data.vote_change---------', data.vote_change);
                    console.log('---------work.curr_evaluation + data.vote_change---------', work.curr_evaluation + data.vote_change);
                    const evol = work.curr_evaluation + data.vote_change;
                    // updateWork({
                    //     ...work,
                    //     curr_evaluation: evol
                    // });
                    handleIncrementW(data.vote_change);
                    // changeEvaluation(data.vote_change, work.id);
                    // setCurrEvaluation(evol);
                    console.log('---------work.curr_evaluation---------', work.curr_evaluation);
                    setCurrEvaluation(currEvaluation + data.vote_change)
                }
            }
            // updateWork({
            //     ...work,
            //     is_evaluated: !work.is_evaluated
            // });


            // setIsEvaluated(!isEvaluated)

        } catch (error) {
            console.error('Ошибка при голосовании: ' + (error.response?.data?.error || error.message));
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div>

            {!user && showCaptcha && !hasVotedBefore && (
                // <div className="captcha-container">
                // <ReCAPTCHA
                //     sitekey="YOUR_RECAPTCHA_KEY"
                //     onChange={setCaptcha}
                // />
                // </div>

                ReactDOM.createPortal(
                    <div className={styles.modalOverlay}>
                        <div className={styles.modal}>
                            <ReCAPTCHA
                            sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" 
                            onChange={(token) => {
                                    setCaptcha(token);
                                    handleVote(token);
                                    setShowCaptcha(false);
                                    
                                }
                            }
                            />
                        </div>
                    </div>,
                    document.body 
                )

                // <div className="captcha-container">
                // <div className="g-recaptcha" data-sitekey="YOUR_SITE_KEY" 
                //         data-callback={(token) => setCaptcha(token)}></div>
                // </div>
            )}

            <button 
                className={`${styles.actionButton} ${styles.rateButton}`}
                onClick={() => handleVote()} 
                disabled={isLoading}
            >
                {isLoading ? 'Обработка...' : 
                work.is_evaluated ? 'Отменить оценку' : 'Оценить'}
            </button>
           
        </div>
    );
};

export default VoteButton;