import { Alert, Box, Button, Container, Paper, Snackbar, TextField, Typography } from "@mui/material";
import { useState } from "react";
// import { useDispatch } from 'react-redux';
import { useNavigate } from "react-router-dom";
// import { login } from '../../../store/slices/authSlice';
import { adminLogin } from "../../../Utils/apiServices";

const Login = () => {
  const navigate = useNavigate();
  // const dispatch = useDispatch();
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

      console.log(response);
      
      if (response.data.success === true) {
        // dispatch(login(response.data.user));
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
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Paper 
          elevation={3}
          sx={{
            padding: 4,
            width: '100%'
          }}
        >
          <Typography component="h1" variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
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
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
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
          User not found
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Login;
