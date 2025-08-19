import React, { useState } from 'react';
import { Button, Typography, TextField, Box, Paper, Grid } from '@mui/material';
import api from '@/api/axiosConfig'


const TokenManagement = ({ competition }) => {
    const [tokens, setTokens] = useState({
        view: competition.view_token,
        participate: competition.participate_token,
        vote: competition.vote_token
    });
    
    const regenerateToken = async (type) => {
        try {
            const response = await api.post(`/competitions/${competition.id}/regenerate_token/`, {
                token_type: type
            });
            setTokens(prev => ({
                ...prev,
                [type]: response.data.token
            }));
        } catch (error) {
            console.error('Error regenerating token:', error);
        }
    };
    
    const getTokenLink = (type) => {
        const token = tokens[type];
        if (!token) return 'Сначала сгенерируйте токен';
        
        const baseUrl = window.location.origin;
        return `${baseUrl}/competition/${competition.id}?${type}_token=${token}`;
    };

    return (
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Управление доступом</Typography>
            
            <Grid container spacing={3}>
                {competition.allowed_viewer_type === 'ДС' && (
                    <Grid item xs={12} md={4}>
                        <Box>
                            <Typography variant="subtitle1">Просмотр конкурса</Typography>
                            <TextField
                                value={getTokenLink('view')}
                                fullWidth
                                margin="normal"
                                InputProps={{ readOnly: true }}
                            />
                            <Button 
                                variant="outlined" 
                                onClick={() => regenerateToken('view')}
                                sx={{ mt: 1 }}
                            >
                                Перегенерировать
                            </Button>
                        </Box>
                    </Grid>
                )}
                
                {competition.allowed_participant_type === 'ДС' && (
                    <Grid item xs={12} md={4}>
                        <Box>
                            <Typography variant="subtitle1">Участие в конкурсе</Typography>
                            <TextField
                                value={getTokenLink('participate')}
                                fullWidth
                                margin="normal"
                                InputProps={{ readOnly: true }}
                            />
                            <Button 
                                variant="outlined" 
                                onClick={() => regenerateToken('participate')}
                                sx={{ mt: 1 }}
                            >
                                Перегенерировать
                            </Button>
                        </Box>
                    </Grid>
                )}
                
                {competition.allowed_voter_type === 'ДС' && (
                    <Grid item xs={12} md={4}>
                        <Box>
                            <Typography variant="subtitle1">Голосование</Typography>
                            <TextField
                                value={getTokenLink('vote')}
                                fullWidth
                                margin="normal"
                                InputProps={{ readOnly: true }}
                            />
                            <Button 
                                variant="outlined" 
                                onClick={() => regenerateToken('vote')}
                                sx={{ mt: 1 }}
                            >
                                Перегенерировать
                            </Button>
                        </Box>
                    </Grid>
                )}
            </Grid>
        </Paper>
    );
};

export default TokenManagement;