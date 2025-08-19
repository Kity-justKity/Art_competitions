import React, { useState } from 'react';
import { Modal, Box, TextField, Button, Typography, Paper } from '@mui/material';

const TokenAccessModal = ({ open, onClose, onCloseOk, onTokenSubmit, accessType }) => {
    const [token, setToken] = useState('');
    
    const handleSubmit = () => {
        onTokenSubmit(token);
        onCloseOk();
    };
    
    const getTitle = () => {
        switch(accessType) {
            case 'view': return 'Доступ к просмотру конкурса';
            case 'participate': return 'Доступ к участию в конкурсе';
            case 'vote': return 'Доступ к голосованию';
            default: return 'Требуется доступ';
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 400,
                p: 3,
            }}>
                <Paper elevation={3} sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>{getTitle()}</Typography>
                    <Typography variant="body1" gutterBottom>
                        Введите токен доступа, который вы получили от организатора:
                    </Typography>
                    <TextField
                        fullWidth
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        margin="normal"
                    />
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button onClick={()=> onClose()} sx={{ mr: 1 }}>Отмена</Button>
                        <Button variant="contained" onClick={()=> handleSubmit()}>Подтвердить</Button>
                    </Box>
                </Paper>
            </Box>
        </Modal>
    );
};

export default TokenAccessModal;