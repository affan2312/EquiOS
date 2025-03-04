import React, { useState } from 'react';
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
import './auth.css';
import { registerUser } from '../../utils/apiServices';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        user_id: '',
        user_type: 'Rider',
        dob: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    const handleRegister = async (e) => {
        e.preventDefault();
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
                navigate('/login');
            } else {
                toast.error(response?.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            if (error?.error === "Validation error") {
                toast.error("Email already exists");
            } else {
                toast.error(error?.error || 'Registration failed');
            }
        }
    }

    return (
        <div className="auth-container" style={{ 
            // minHeight: '100vh',
            // maxHeight: '100vh',
            overflowY: 'auto'
        }}>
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
                        Create Account
                    </Typography>

                    <Box component="form" onSubmit={handleRegister} sx={{ mt: 1, width: '100%' }}>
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
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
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
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
                        />
                        <TextField
                            margin="normal"
                            fullWidth
                            id="riderId"
                            label="Rider ID"
                            name="riderId"
                            value={formData.riderId}
                            onChange={handleChange}
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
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
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="email"
                            label="Email Address"
                            name="email"
                            autoComplete="email"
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
                            autoComplete="new-password"
                            value={formData.password}
                            onChange={handleChange}
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
                        />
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
                            Sign Up
                        </Button>

                        <Box sx={{ textAlign: 'center' }}>
                            <Link 
                                href="/login"
                                variant="body2"
                                sx={{
                                    color: '#1a237e',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    '&:hover': { textDecoration: 'underline' }
                                }}
                            >
                                Already have an account? Sign In
                            </Link>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </div>
    );
}

export default Register; 