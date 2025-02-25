import { IconButton, Box } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ 
      position: 'sticky',
      top: 0,
      backgroundColor: 'white',
      zIndex: 1000,
      py: 1,
      px: 2,
      borderBottom: '1px solid #eee'
    }}>
      <IconButton 
        onClick={() => navigate(-1)}
        sx={{ 
          color: 'text.primary',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)'
          }
        }}
      >
        <ArrowBackIcon />
      </IconButton>
    </Box>
  );
};

export default BackButton; 