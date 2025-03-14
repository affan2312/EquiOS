import React, { useState, useEffect, Suspense } from 'react';
import { useTheme } from '@emotion/react';
import { Route, Routes, Navigate, useNavigate } from "react-router-dom";
// import Auth from "../Auth";
import { Box, CssBaseline, useMediaQuery, CircularProgress } from '@mui/material';
import { useContext } from 'react';
import { AuthContext } from '../../context/authContext';
import SideNavigation from '../../components/SideNavigation';
import { ThemeProvider, createTheme } from '@mui/material/styles';

// Lazy load components
const HomePage = React.lazy(() => import("../HomePage"));
const Clubs = React.lazy(() => import("../Clubs"));
const SeasonalCalendar = React.lazy(() => import("../SeasonalCalendar"));
const Stats = React.lazy(() => import("../Stats"));
const Archive = React.lazy(() => import("../Archive"));
const HorseDetails = React.lazy(() => import("../Stats/HorseStats/Details"));
const RiderDetails = React.lazy(() => import("../Stats/RiderStats/Details"));
const Category = React.lazy(() => import("../Archive/Category"));
const MenuAppBar = React.lazy(() => import("../../components/MenuAppBar"));
const ClubEvents = React.lazy(() => import("../Clubs/Details"));
const Results = React.lazy(() => import("../Clubs/Results"));
const UpdatePassword = React.lazy(() => import("../Auth/UpdatePassword"));
const Profile = React.lazy(() => import("../Profile"));
const Login = React.lazy(() => import("../Auth/Login"));
const Register = React.lazy(() => import("../Auth/Register"));
const ResetPassword = React.lazy(() => import("../Auth/ResetPassword"));

const LoadingSpinner = () => (
  <Box
    sx={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'white',
      zIndex: 9999,
    }}
  >
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <img
        src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
        alt="Equios Logo"
        style={{
          width: '150px',
          animation: 'pulse 1.5s infinite'
        }}
      />
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}
      </style>
    </Box>
  </Box>
);

export default function MainLayout() {
    const { state } = useContext(AuthContext);
    const isAuthenticated = state.isAuthenticated;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const defaultTheme = createTheme();
    const isMobileScreen = useMediaQuery(defaultTheme.breakpoints.down('md'));
    const navigate = useNavigate();

    useEffect(() => {
        const currentPath = window.location.pathname;
        const publicRoutes = ['/login', '/register', '/reset-password', '/update-password'];
        
        // Add check for authentication in progress
        const authInProgress = sessionStorage.getItem('authInProgress');
        
        if (!isAuthenticated && !publicRoutes.includes(currentPath) && !authInProgress) {
            navigate('/login');
        }
        
        // Increased loading time to ensure auth state is properly set
        const timer = setTimeout(() => {
            sessionStorage.removeItem('authInProgress');
            setIsLoading(false);
        }, 2000);
        
        return () => clearTimeout(timer);
    }, [isAuthenticated, navigate]);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const drawerWidth = sidebarOpen ? 240 : 80;

    if (isLoading) {
        return <LoadingSpinner />;
    }

    return (
        <ThemeProvider theme={defaultTheme}>
            <Box sx={{ display: 'flex' }}>
                {isAuthenticated && (
                    <>
                        <CssBaseline />
                        <SideNavigation 
                            open={sidebarOpen} 
                            onToggle={toggleSidebar}
                        />
                        <MenuAppBar 
                            toggleSidebar={toggleSidebar}
                        />
                    </>
                )}
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        margin: 0,
                        padding: isMobileScreen ? '48px 0 0 0' : '16px',
                        height: '100vh',
                        width: '100%',
                        maxWidth: !isMobileScreen && isAuthenticated ? `calc(100% - ${drawerWidth}px)` : '100%',
                        transition: theme => theme.transitions.create(['width', 'margin'], {
                            easing: theme.transitions.easing.sharp,
                            duration: theme.transitions.duration.enteringScreen,
                        }),
                        position: 'relative',
                        overflow: 'auto',
                    }}
                >
                    <Suspense fallback={<LoadingSpinner />}>
                        <Routes>
                            {/* Public routes */}
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/reset-password" element={<ResetPassword />} />
                            <Route path="/update-password" element={<UpdatePassword />} />
                            
                            {/* Protected routes */}
                            <Route path="/" element={isAuthenticated ? <Navigate to="/archive" /> : <Login />} />
                            <Route path="/dashboard" element={isAuthenticated ? <HomePage /> : <Navigate to="/login" />} />
                            <Route path="/clubs" element={isAuthenticated ? <Clubs /> : <Navigate to="/login" />} />
                            <Route path="/seasonal-calendar" element={isAuthenticated ? <SeasonalCalendar /> : <Navigate to="/login" />} />
                            <Route path="/stats" element={isAuthenticated ? <Stats /> : <Navigate to="/login" />} />
                            <Route path="/archive" element={isAuthenticated ? <Archive /> : <Navigate to="/login" />} />
                            <Route path="/horse-stats/:horseId" element={isAuthenticated ? <HorseDetails /> : <Navigate to="/login" />} />
                            <Route path="/rider-stats/:riderId" element={isAuthenticated ? <RiderDetails /> : <Navigate to="/login" />} />
                            <Route path="/archive/:eventId" element={isAuthenticated ? <Category /> : <Navigate to="/login" />} />
                            <Route path="/clubs/:clubId" element={isAuthenticated ? <ClubEvents /> : <Navigate to="/login" />} />
                            <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
                            <Route path="/results/:eventId/:category" element={isAuthenticated ? <Results /> : <Navigate to="/login" />} />
                        </Routes>
                    </Suspense>
                </Box>
            </Box>
        </ThemeProvider>
    );
}