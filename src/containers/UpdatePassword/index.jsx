import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    CssBaseline
} from '@mui/material';
import { updatePassword } from '../../utils/apiServices';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const UpdatePassword = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [token, setToken] = useState(null);
    const [newPassword, setNewPassword] = useState({
        password: '',
        confirmPassword: ''
    });

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const urlToken = params.get('token');
        if (!urlToken) {
            toast.error('Invalid or missing token');
            navigate('/');
            return;
        }
        setToken(urlToken);
    }, [navigate, location]);

    const handlePasswordUpdate = async () => {
        try {
            if (newPassword.password !== newPassword.confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }

            const response = await updatePassword({
                token: token,
                password: newPassword.password
            });

            if (response?.success === true) {
                toast.success('Password updated successfully');
                setTimeout(() => {
                    navigate('/');
                }, 2000);
            } else {
                toast.error(response?.error || 'Password update failed');
            }
        } catch (error) {
            console.error('Password update error:', error);
            toast.error('Failed to update password');
        }
    };

    return (
        <div className="auth-container">
            <ToastContainer position="bottom-left" />
            <Container component="main" maxWidth="xs">
                <CssBaseline />
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        padding: 3,
                        borderRadius: 2,
                        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(255, 255, 255, 0.18)'
                    }}
                >
                    <Box sx={{ mb: 3 }}>
                        <img 
                            src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
                            alt="Equios Logo"
                            style={{ 
                                width: '120px',
                                height: 'auto',
                                marginBottom: '10px'
                            }}
                        />
                    </Box>

                    <Typography 
                        component="h1" 
                        variant="h5" 
                        sx={{ 
                            mb: 3,
                            fontWeight: 600,
                            color: '#1a237e'
                        }}
                    >
                        Update Password
                    </Typography>

                    <Box sx={{ mt: 1, width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="newPassword"
                            label="New Password"
                            type="password"
                            value={newPassword.password}
                            onChange={(e) => setNewPassword({...newPassword, password: e.target.value})}
                            sx={{ 
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                borderRadius: 1
                            }}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="confirmNewPassword"
                            label="Confirm New Password"
                            type="password"
                            value={newPassword.confirmPassword}
                            onChange={(e) => setNewPassword({...newPassword, confirmPassword: e.target.value})}
                            sx={{ 
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                borderRadius: 1
                            }}
                        />
                        <Button
                            fullWidth
                            variant="contained"
                            onClick={handlePasswordUpdate}
                            sx={{ 
                                mt: 3, 
                                mb: 2,
                                height: '48px',
                                backgroundColor: '#1a237e',
                                '&:hover': {
                                    backgroundColor: '#0d47a1'
                                },
                                fontWeight: 600
                            }}
                        >
                            Update Password
                        </Button>
                    </Box>
                </Box>
            </Container>
        </div>
    );
};

export default UpdatePassword; 