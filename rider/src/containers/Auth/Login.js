import React, { useContext, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    Link,
    CssBaseline,
} from '@mui/material';
import { AuthContext } from '../../context/authContext';
import './auth.css';
import { loginUser } from '../../utils/apiServices';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const { dispatch } = useContext(AuthContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await loginUser(formData);
            if (response?.success === true) {
                await dispatch({
                    type: 'LOGIN',
                    payload: {
                        user_relation: response?.data?.data?.rider_relation ? response?.data?.data?.rider_relation : null,
                        user: response?.data?.data?.user,
                        accessToken: response?.data?.data?.token,
                        refreshToken: response?.data?.data?.refresh_token,
                    }
                });
                toast.success('Login successful');
                setTimeout(() => {
                    window.location.href = '/archive';
                }, 10);
            } else {
                toast.error(response?.error || 'Login failed');
                setLoading(false);
            }
        } catch (error) {
            console.error('Login error:', error);
            toast.error('Login failed');
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <ToastContainer position='bottom-left' />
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
                        Welcome Back!
                    </Typography>

                    <Box component="form" onSubmit={handleLogin} sx={{ mt: 1, width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email Address"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            value={formData.email}
                            onChange={handleChange}
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
                        />
                        
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Password"
                            type="password"
                            id="password"
                            autoComplete="current-password"
                            value={formData.password}
                            onChange={handleChange}
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
                        />

                        <Box sx={{ textAlign: 'right', mt: 1 }}>
                            <Link
                                href="/reset-password"
                                variant="body2"
                                sx={{
                                    color: '#1a237e',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    '&:hover': { textDecoration: 'underline' }
                                }}
                            >
                                Reset Password?
                            </Link>
                        </Box>

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            disabled={loading}
                            sx={{ 
                                mt: 3, 
                                mb: 2,
                                height: '48px',
                                backgroundColor: '#1a237e',
                                '&:hover': { backgroundColor: '#0d47a1' },
                                fontWeight: 600
                            }}
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </Button>

                        <Box sx={{ textAlign: 'center' }}>
                            <Link 
                                href="/register"
                                variant="body2"
                                sx={{
                                    color: '#1a237e',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    '&:hover': { textDecoration: 'underline' }
                                }}
                            >
                                Don't have an account? Sign Up
                            </Link>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </div>
    );
}

export default Login; 