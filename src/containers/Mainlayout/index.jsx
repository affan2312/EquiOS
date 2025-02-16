import React, { useState } from 'react';
import { useTheme } from '@emotion/react';
import { Route, Routes, Navigate } from "react-router-dom";
import Auth from "../Auth";
import { Box, CssBaseline, useMediaQuery } from '@mui/material';
import { useContext } from 'react';
import { AuthContext } from '../../context/authContext';
import SideNavigation from '../../components/SideNavigation';
import { Suspense } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { Toolbar } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';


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


const drawerWidth = 200;

const LoadingFallback = () => (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
    </Box>
);

export default function MainLayout() {
    const { state } = useContext(AuthContext);
    const isAuthenticated = state.isAuthenticated;
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const defaultTheme = createTheme();
    const screenSize = useMediaQuery(defaultTheme.breakpoints.down('sm'));
    const isMobileScreen = useMediaQuery(defaultTheme.breakpoints.down('md'));

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const drawerWidth = sidebarOpen ? 240 : 80;

    return (
        <ThemeProvider theme={defaultTheme}>
            <Box sx={{ display: 'flex' }}>
                {isAuthenticated && (
                    <>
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
                    <Suspense fallback={<LoadingFallback />}>
                        <Routes>
                            <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Auth />} />
                            <Route path="/dashboard" element={isAuthenticated ? <HomePage /> : <Navigate to="/" />} />
                            <Route path="/clubs" element={isAuthenticated ? <Clubs /> : <Navigate to="/" />} />
                            <Route path="/seasonal-calendar" element={isAuthenticated ? <SeasonalCalendar /> : <Navigate to="/" />} />
                            <Route path="/stats" element={isAuthenticated ? <Stats /> : <Navigate to="/" />} />
                            <Route path="/archive" element={isAuthenticated ? <Archive /> : <Navigate to="/" />} />
                            <Route path="/horse-stats/:horseId" element={isAuthenticated ? <HorseDetails /> : <Navigate to="/" />} />
                            <Route path="/rider-stats/:riderId" element={isAuthenticated ? <RiderDetails /> : <Navigate to="/" />} />
                            <Route path="/archive/:eventId" element={isAuthenticated ? <Category /> : <Navigate to="/" />} />
                            <Route path="/clubs/:clubId" element={isAuthenticated ? <ClubEvents /> : <Navigate to="/" />} />
                        </Routes>
                    </Suspense>
                </Box>


            </Box>
        </ThemeProvider>
    );
}