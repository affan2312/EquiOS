import { IconButton, Box } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ 
      display: 'flex',
      alignItems: 'center',
      padding: '16px',
      position: 'fixed',
      top: 0,
      left: 0,
      backgroundColor: 'white',
      zIndex: 1500,
      width: '100%',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    }}>
      <IconButton 
        onClick={() => navigate(-1)}
        sx={{ 
          color: '#000',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
          width: { xs: 36, sm: 40 },
          height: { xs: 36, sm: 40 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ArrowBackIcon />
      </IconButton>
    </Box>
  );
};

export default BackButton; 