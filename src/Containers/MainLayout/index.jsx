import { Button } from '@mui/material';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import SideNav from '../../Components/SideNav';
import Login from '../Auth/Login';
import Horse from '../Horse';
import Riders from '../Riders';
import Clubs from '../Clubs';
import ClubDetails from '../Clubs/Details';
import Category from '../Clubs/Category';
import EventResults from '../Clubs/Results';
import HorseDetails from '../Horse/Details';
import RiderDetails from '../Riders/Details';
import Calendar from '../Calendar';
import Users from '../Users';
import MarketPlace from '../MarketPlace';
import Dashboard from '../Dashboard';
import Analytics from '../Analytics';
import Transactions from '../Transactions';
import VideoAnalytics from '../VideoAnalytics';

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
          <Route path="/clubs/:id/:champion_available" element={<ClubDetails />} />
          <Route path="/clubs/category/:id" element={<Category />} />
          <Route path="/clubs/results/:id" element={<EventResults />} />
          <Route path="/horse/details/:id" element={<HorseDetails />} />
          <Route path="/riders/details/:id" element={<RiderDetails />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/users" element={<Users />} />
          <Route path="/marketplace" element={<MarketPlace />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/video-analytics" element={<VideoAnalytics />} />
        </Routes>
      </div>
    </div>
  );
};

export default MainLayout;
