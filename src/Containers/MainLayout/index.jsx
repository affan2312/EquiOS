import { Button } from '@mui/material';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import SideNav from '../../Components/SideNav';
import Login from '../Auth/Login';
import Horse from '../Horse';
import Riders from '../Riders';
import Clubs from '../Clubs';


const MainLayout = () => {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem('user');
    navigate('/admin-login');
  };

  const isLoggedIn = localStorage.getItem('user');

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/" element={<Navigate to="/admin-login" />} />
        <Route path="/admin-login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <div style={{ display: 'flex' }}>
      <SideNav />
      <div style={{ flex: 1 }}>
        <Button 
          onClick={handleSignOut}
          sx={{ position: 'absolute', top: 10, right: 10 }}
          variant="contained"
          color="secondary"
        >
          Sign Out
        </Button>
        <Routes>
          <Route path="/" element={<Navigate to="/riders" />} />
          <Route path="/riders" element={<Riders />} />
          <Route path="/horse" element={<Horse />} />
          <Route path="/clubs" element={<Clubs />} />
        </Routes>
      </div>
    </div>
  );
};

export default MainLayout;
