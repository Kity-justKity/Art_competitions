import React from 'react';
import DatePicker from 'react-datepicker';
import { registerLocale } from 'react-datepicker';
import ru from 'date-fns/locale/ru';
import 'react-datepicker/dist/react-datepicker.css';

registerLocale('ru', ru);

const CustomDatePicker = ({ 
    selected, 
    onChange, 
    nminDate,
    placeholderText = 'Выберите дату',
    type, 
    stage,
    ...props 
}) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const choseMaxDate = (a, b) => a > b ? a : b;

    const getMinDate = () => {
        switch (type) {
        case 'submission_start':
            return today;
            
        case 'submission_end':
            if (stage.start_of_submission_applications) {
            const minDate = new Date(stage.start_of_submission_applications);
            minDate.setDate(minDate.getDate() + 1); 
            if (nminDate) return choseMaxDate(minDate, nminDate);
            return minDate
            }
            return today;
            
        case 'voting_start':
            if (stage.end_of_submission_applications) {
            const minDate = new Date(stage.end_of_submission_applications);
            minDate.setDate(minDate.getDate() + 1);
            if (nminDate) return choseMaxDate(minDate, nminDate);
            return minDate
            }
            return today;
            
        case 'voting_end':
            if (stage.start_of_voting) {
            const minDate = new Date(stage.start_of_voting);
            minDate.setDate(minDate.getDate() + 1);
            if (nminDate) return choseMaxDate(minDate, nminDate);
            return minDate
            }
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow;
            
        default:
            return null;
        }
    };
    
    const getMaxDate = () => {
        switch (type) {
        case 'submission_start':
            if (stage.end_of_submission_applications) {
            const maxDate = new Date(stage.end_of_submission_applications);
            maxDate.setDate(maxDate.getDate() - 1); 
            return maxDate;
            }
            return null;
            
        case 'submission_end':
            if (stage.start_of_voting) {
            const maxDate = new Date(stage.start_of_voting);
            maxDate.setDate(maxDate.getDate() - 1);
            return maxDate;
            }
            return null;
            
        case 'voting_start':
            if (stage.end_of_voting) {
            const maxDate = new Date(stage.end_of_voting);
            maxDate.setDate(maxDate.getDate() - 1); 
            return maxDate;
            }
            return null;
            
        case 'voting_end':
            return null; 
            
        default:
            return null;
        }
    };

    return (
        <DatePicker
        locale="ru"
        selected={selected}
        onChange={onChange}
        placeholderText={placeholderText}
        dateFormat="dd.MM.yyyy"
        weekStartsOn={1}
        minDate={getMinDate()}
        maxDate={getMaxDate()}
        className="custom_datepicker"
        {...props}
        />
    );
};

export default CustomDatePicker;