import React, { useState } from 'react';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    Link,
    CssBaseline,
} from '@mui/material';
import './auth.css';
import { sendRestPasswordEmail } from '../../utils/apiServices';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const ResetPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');

    const handleResetPassword = async (e) => {
        e.preventDefault();
        try {
            const resetResponse = await sendRestPasswordEmail({ email });

            if (resetResponse?.success === true) {
                toast.success('Password reset link sent to your email');
                navigate('/login');
            } else {
                toast.error(resetResponse?.error || 'Password reset failed');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            toast.error(error?.error || 'Password reset failed');
        }
    };

    return (
        <div className="auth-container">
            <ToastContainer position='bottom-left'/>
            <Container component="main" maxWidth="xs">
                <CssBaseline />
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    padding: 3,
                    borderRadius: 2,
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.18)'
                }}>
                    <Box sx={{ mb: 3 }}>
                        <img 
                            src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
                            alt="Equios Logo"
                            style={{ width: '120px', height: 'auto', marginBottom: '10px' }}
                        />
                    </Box>

                    <Typography component="h1" variant="h5" sx={{ mb: 3, fontWeight: 600, color: '#1a237e' }}>
                        Reset Password
                    </Typography>

                    <Box component="form" onSubmit={handleResetPassword} sx={{ mt: 1, width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email Address"
                            name="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
                        />

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            sx={{ 
                                mt: 3, 
                                mb: 2,
                                height: '48px',
                                backgroundColor: '#1a237e',
                                '&:hover': { backgroundColor: '#0d47a1' },
                                fontWeight: 600
                            }}
                        >
                            Send Reset Link
                        </Button>

                        <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => navigate('/login')}
                            sx={{ mb: 2 }}
                        >
                            Back to Login
                        </Button>
                    </Box>
                </Box>
            </Container>
        </div>
    );
}

export default ResetPassword; 