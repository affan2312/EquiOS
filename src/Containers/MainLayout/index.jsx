import { Button, AppBar, Toolbar, Typography, Box, Container } from '@mui/material';
import { Navigate, Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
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
import SessionalPoints from '../SessionalPoints';

function getPageTitle(pathname) {
  if (pathname.startsWith('/riders')) return 'Riders';
  if (pathname.startsWith('/horse')) return 'Horses';
  if (pathname.startsWith('/clubs')) return 'Clubs';
  if (pathname.startsWith('/calendar')) return 'Calendar';
  if (pathname.startsWith('/users')) return 'Users';
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/marketplace')) return 'Marketplace';
  if (pathname.startsWith('/analytics')) return 'Analytics';
  if (pathname.startsWith('/transactions')) return 'Transactions';
  if (pathname.startsWith('/video-analytics')) return 'Video Analytics';
  if (pathname.startsWith('/sessional-points')) return 'Sessional Points';
  return 'Equios Admin';
}

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = () => {
    localStorage.removeItem('user');
    navigate('/admin-login');
  };

  const isLoggedIn = localStorage.getItem('user');
  const pageTitle = getPageTitle(location.pathname);

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/" element={<Navigate to="/admin-login" />} />
        <Route path="/admin-login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <SideNav />
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflow: 'hidden',
        }}
      >
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Toolbar
            sx={{
              minHeight: { xs: 56, sm: 64 },
              px: { xs: 2, sm: 3 },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Typography
              variant="h6"
              component="h1"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                letterSpacing: '-0.02em',
                fontSize: { xs: '1.05rem', sm: '1.25rem' },
              }}
            >
              {pageTitle}
            </Typography>
            <Button
              onClick={handleSignOut}
              variant="outlined"
              color="inherit"
              size="small"
              startIcon={<LogoutOutlinedIcon />}
              sx={{
                borderColor: 'divider',
                color: 'text.secondary',
                fontWeight: 600,
                '&:hover': {
                  borderColor: 'text.secondary',
                  bgcolor: 'action.hover',
                },
              }}
            >
              Sign out
            </Button>
          </Toolbar>
        </AppBar>

        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            py: { xs: 2, sm: 3 },
            px: { xs: 2, sm: 3 },
          }}
        >
          <Container maxWidth={false} disableGutters sx={{ maxWidth: 1600, mx: 'auto' }}>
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
              <Route path="/sessional-points" element={<SessionalPoints />} />
            </Routes>
          </Container>
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
