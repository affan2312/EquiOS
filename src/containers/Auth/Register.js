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
    Checkbox,
    CircularProgress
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
        user_type: 'Rider_Relation',
        dob: ''
    });
    const [loading, setLoading] = useState(false);
    const [isInternational, setIsInternational] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    // Update validation function to handle both formats
    const isValidRiderId = (id) => {
        if (isInternational) {
            return /^\d{8}$/.test(id); // Tests for exactly 8 digits
        }
        return /^P\d{6}$/.test(id); // Tests for P followed by exactly 6 digits
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            if (formData.password !== formData.confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }
            
            if (formData.user_type === 'Rider') {
                if (!formData.riderId) {
                    toast.error('Rider ID is required for riders');
                    return;
                }
                if (!isValidRiderId(formData.riderId)) {
                    toast.error('Invalid Rider ID format. Must be P followed by 6 digits');
                    return;
                }
            }
            
            setLoading(true);
            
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
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container" style={{ 
            minHeight: '100vh',
            backgroundColor: '#f5f5f5',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            overflowY: 'auto'
        }}>
            <ToastContainer position='bottom-left'/>
            <Container 
                component="main" 
                maxWidth="xs"
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    pt: { xs: '40px', sm: 0 }, // Padding top only on mobile
                    pb: { xs: '40px', sm: 0 }, // Padding bottom only on mobile
                    marginTop: { xs: 3, sm: 4 }
                }}
            >
                <CssBaseline />
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    padding: { xs: 2, sm: 3 },
                    borderRadius: 2,
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    width: '100%'
                }}>
                    <Box sx={{ 
                        mb: 3,
                        mt: 2,
                        width: '100%',
                        height: '60px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <img 
                            src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
                            alt="Equios Logo"
                            style={{ 
                                maxWidth: '120px',
                                maxHeight: '100%',
                                width: 'auto',
                                height: 'auto',
                                objectFit: 'contain',
                                display: 'block'
                            }}
                        />
                    </Box>

                    <Typography component="h1" variant="h5" sx={{ mb: 3, fontWeight: 600, color: '#1a237e' }}>
                        Create Account
                    </Typography>

                    <Box component="form" onSubmit={handleRegister} sx={{ 
                        mt: 1, 
                        width: '100%',
                        px: { xs: 1, sm: 2 }, // Responsive padding left/right
                        '& .MuiTextField-root': {
                            mb: 2 // Consistent spacing between fields
                        }
                    }}>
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
                        <Box sx={{ 
                            mt: 2,
                            display: 'flex',
                            flexDirection: 'column', // Changed to column
                            gap: 2, // Added gap between checkboxes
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
                            {formData.user_type === 'Rider' && (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={isInternational}
                                            onChange={(e) => setIsInternational(e.target.checked)}
                                        />
                                    }
                                    label="I am an international rider"
                                />
                            )}
                        </Box>
                        <TextField
                            margin="normal"
                            fullWidth
                            required={formData.user_type === 'Rider'}
                            id="riderId"
                            label={`Rider ID${isInternational ? ' (International)' : ''}`}
                            name="riderId"
                            value={formData.riderId}
                            onChange={handleChange}
                            error={formData.user_type === 'Rider' && 
                                  ((!formData.riderId) || (formData.riderId && !isValidRiderId(formData.riderId)))}
                            helperText={
                                formData.user_type === 'Rider' 
                                    ? (!formData.riderId 
                                        ? 'Rider ID is required' 
                                        : !isValidRiderId(formData.riderId)
                                            ? isInternational 
                                                ? 'Invalid format. Must be 8 digits (e.g., 12345678)'
                                                : 'Invalid format. Must be P followed by 6 digits (e.g., P102681)'
                                            : isInternational
                                                ? 'Format: 8 digits (e.g., 12345678)'
                                                : 'Format: P followed by 6 digits (e.g., P102681)')
                                    : isInternational
                                        ? 'Format: 8 digits (e.g., 12345678)'
                                        : 'Format: P followed by 6 digits (e.g., P102681)'
                            }
                            sx={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: 1 }}
                        />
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
                            disabled={loading}
                            sx={{ 
                                mt: 3, 
                                mb: 2,
                                height: '48px',
                                backgroundColor: '#1a237e',
                                '&:hover': { backgroundColor: '#0d47a1' },
                                fontWeight: 600,
                                position: 'relative'
                            }}
                        >
                            {loading ? (
                                <CircularProgress
                                    size={24}
                                    sx={{
                                        color: 'white',
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        marginTop: '-12px',
                                        marginLeft: '-12px',
                                    }}
                                />
                            ) : (
                                'Sign Up'
                            )}
                        </Button>

                        <Box sx={{ 
                            textAlign: 'center',
                            width: '100%',
                            mt: 3,
                            mb: 2
                        }}>
                            <Link 
                                href="/login"
                                variant="body2"
                                sx={{
                                    color: '#1a237e',
                                    textDecoration: 'none',
                                    fontWeight: 500,
                                    padding: '8px 0',
                                    display: 'inline-block',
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