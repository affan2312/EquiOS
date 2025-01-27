import { Alert, Box, Container, Paper, Snackbar, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../../../Utils/apiServices";
import Button from '../../../Components/Button';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await adminLogin({
        email: formData.email,
        password: formData.password,
        user_type: "Admin"
      });
      
      if (response.data.success === true) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        navigate('/riders');
      } else {
        setError(true);
      }
    } catch (error) {
      console.error(error);
      setError(true);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{
        marginTop: 8,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <img 
          src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
          alt="Equios Logo"
          style={{ 
            height: '60px', 
            marginBottom: '2rem',
            animation: 'fadeIn 0.5s ease-in'
          }}
        />
        <Paper elevation={3} sx={{
          padding: 4,
          width: '100%',
          borderRadius: '12px',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)'
        }}>
          <Typography 
            component="h1" 
            variant="h5" 
            sx={{ 
              mb: 3, 
              textAlign: 'center',
              fontWeight: 'bold',
              color: '#333'
            }}
          >
            Admin Login
          </Typography>
          <form onSubmit={handleSubmit}>
            <TextField
              margin="normal"
              required
              fullWidth
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              autoComplete="email"
              autoFocus
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px'
                }
              }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              autoComplete="current-password"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px'
                }
              }}
            />
            <Button
              style={{
                width: '100%',
                marginTop: '24px',
                marginBottom: '16px',
                padding: '12px'
              }}
              onClick={handleSubmit}
            >
              Sign In
            </Button>
          </form>
        </Paper>
      </Box>
      <Snackbar 
        open={error} 
        autoHideDuration={6000} 
        onClose={() => setError(false)}
      >
        <Alert severity="error" onClose={() => setError(false)}>
          Invalid credentials
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Login;
