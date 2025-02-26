import React, { useContext, useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Link,
  CssBaseline,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { AuthContext } from '../../context/authContext';
import './auth.css';
import { loginUser, registerUser,sendRestPasswordEmail  } from '../../utils/apiServices';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Navigate, useNavigate } from 'react-router-dom';
// import { loginUser, registerUser } from '../../utils/apiServices';
const Auth = () => {
    const { dispatch } = useContext(AuthContext);
    const [isLogin, setIsLogin] = useState(true);
    const [isResetPassword, setIsResetPassword] = useState(false);
    const [newPassword, setNewPassword] = useState({
        password: '',
        confirmPassword: ''
    });
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        user_id: '',
        user_type: 'Rider',
        dob: ''
    });

    const navigate = useNavigate();


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLogin) {
            await handleLogin();
        } else {
            await handleRegister();
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    const handleLogin = async () => {
        try {
            const response = await loginUser(formData);
            console.log(response);
            if (response?.success === true) {
                toast.success('Login successful');
                dispatch({
                    type:'LOGIN',
                    payload:{
                        user_relation:response?.data?.data?.rider_relation ? response?.data?.data?.rider_relation : null,
                        user:response?.data?.data?.user,
                        accessToken:response?.data?.data?.token,
                        refreshToken:response?.data?.data?.refresh_token,
                    }
                })
                navigate('/archive');
            } else {
                toast.error(response?.error || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            toast.error('Login failed');
        }
    }

    const handleRegister = async () => {
        try {
            if (formData.password !== formData.confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }
            
            const registrationData = {
                ...formData,
                user_id: formData.riderId
            };
            delete registrationData.confirmPassword;
            
            const response = await registerUser(registrationData);
            if (response?.success === true) {
                toast.success('Registration successful');
                setIsLogin(true);
            } else {
                toast.error(response?.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error); 
            toast.error('Registration failed');
        }
    }

    const handleResetPassword = async () => {
        try {
            const resetResponse = await sendRestPasswordEmail({
                email: formData.email
            });

            if (resetResponse?.success === true) {
                toast.success('Password reset link sent to your email');
                setIsResetPassword(false);
                setNewPassword({ password: '', confirmPassword: '' });
            } else {
                toast.error(resetResponse?.error || 'Password reset failed');
            }
        } catch (error) {
            console.error('Reset password error:', error);
            toast.error('Password reset failed');
        }
    };

    return (
        <div className="auth-container">
            <ToastContainer position='bottom-left'/>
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
                        {isResetPassword ? 'Reset Password' : (isLogin ? 'Welcome Back!' : 'Create Account')}
                    </Typography>

                    {!isResetPassword ? (
                        // Regular Login/Signup Form
                        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
                            {!isLogin && (
                                <>
                                    <TextField
                                        margin="normal"
                                        required
                                        fullWidth
                                        id="name"
                                        label="Full Name"
                                        name="name"
                                        autoComplete="name"
                                        autoFocus
                                        value={formData.name}
                                        onChange={handleChange}
                                        sx={{ 
                                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                            borderRadius: 1
                                        }}
                                    />
                                    <TextField
                                        margin="normal"
                                        required
                                        fullWidth
                                        id="dob"
                                        label="Date of Birth"
                                        name="dob"
                                        type="date"
                                        value={formData.dob}
                                        onChange={handleChange}
                                        InputLabelProps={{
                                            shrink: true,
                                        }}
                                        sx={{ 
                                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                            borderRadius: 1
                                        }}
                                    />
                                    <TextField
                                        margin="normal"
                                        fullWidth
                                        id="riderId"
                                        label="Rider ID"
                                        name="riderId"
                                        value={formData.riderId}
                                        onChange={handleChange}
                                        sx={{ 
                                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                            borderRadius: 1
                                        }}
                                    />
                                    <Box sx={{ 
                                        mt: 2,
                                        display: 'flex',
                                        alignItems: 'center',
                                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                        borderRadius: 1,
                                        padding: 2
                                    }}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.user_type === 'Rider'}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        user_type: e.target.checked ? 'Rider' : 'Rider_Relation'
                                                    })}
                                                />
                                            }
                                            label="I am registering as a rider"
                                        />
                                    </Box>
                                </>
                            )}
                            
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="email"
                                label="Email Address"
                                name="email"
                                autoComplete="email"
                                autoFocus={isLogin}
                                value={formData.email}
                                onChange={handleChange}
                                sx={{ 
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    borderRadius: 1
                                }}
                            />
                            
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Password"
                                type="password"
                                id="password"
                                autoComplete={isLogin ? "current-password" : "new-password"}
                                value={formData.password}
                                onChange={handleChange}
                                sx={{ 
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    borderRadius: 1
                                }}
                            />

                            {!isLogin && (
                                <TextField
                                    margin="normal"
                                    required
                                    fullWidth
                                    name="confirmPassword"
                                    label="Confirm Password"
                                    type="password"
                                    id="confirmPassword"
                                    autoComplete="new-password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    sx={{ 
                                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                        borderRadius: 1
                                    }}
                                />
                            )}

                            {isLogin && (
                                <Box sx={{ textAlign: 'right', mt: 1 }}>
                                    <Link
                                        component="button"
                                        variant="body2"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setIsResetPassword(true);
                                        }}
                                        sx={{
                                            color: '#1a237e',
                                            textDecoration: 'none',
                                            fontWeight: 500,
                                            '&:hover': {
                                                textDecoration: 'underline'
                                            }
                                        }}
                                    >
                                        Reset Password?
                                    </Link>
                                </Box>
                            )}

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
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
                                {isLogin ? 'Sign In' : 'Sign Up'}
                            </Button>

                            <Box sx={{ textAlign: 'center' }}>
                                <Link 
                                    component="button"
                                    variant="body2"
                                    onClick={() => setIsLogin(!isLogin)}
                                    sx={{
                                        color: '#1a237e',
                                        textDecoration: 'none',
                                        fontWeight: 500,
                                        '&:hover': {
                                            textDecoration: 'underline'
                                        }
                                    }}
                                >
                                    {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                                </Link>
                            </Box>
                        </Box>
                    ) : (
                        // Reset Password Form
                        <Box sx={{ mt: 1, width: '100%' }}>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="email"
                                label="Email Address"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                sx={{ 
                                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                    borderRadius: 1
                                }}
                            />
                            <Button
                                fullWidth
                                variant="contained"
                                onClick={handleResetPassword}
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
                                Send Reset Link
                            </Button>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => {
                                    setIsResetPassword(false);
                                    setNewPassword({ password: '', confirmPassword: '' });
                                }}
                                sx={{ mb: 2 }}
                            >
                                Cancel
                            </Button>
                        </Box>
                    )}
                </Box>
            </Container>
        </div>
    );
}

export default Auth;