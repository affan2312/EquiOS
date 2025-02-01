import React from 'react';
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import Auth from "../Auth";
import { useContext } from 'react';
import { AuthContext } from '../../context/authContext';

const HomePage = React.lazy(() => import("../HomePage"));
const Clubs = React.lazy(() => import("../Clubs"));
const SeasonalCalendar = React.lazy(() => import("../SeasonalCalendar"));
const Stats = React.lazy(() => import("../Stats"));
const Archive = React.lazy(() => import("../Archive"));

export default function MainLayout() {
    const { state } = useContext(AuthContext);
    const isAuthenticated = state.isAuthenticated;
    return (
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Auth />} />
                    <Route path="/home" element={isAuthenticated ? <HomePage /> : <Navigate to="/" />} />
                    <Route path="/clubs" element={isAuthenticated ? <Clubs /> : <Navigate to="/" />} />
                    <Route path="/seasonal-calendar" element={isAuthenticated ? <SeasonalCalendar /> : <Navigate to="/" />} />
                    <Route path="/stats" element={isAuthenticated ? <Stats /> : <Navigate to="/" />} />
                    <Route path="/archive" element={isAuthenticated ? <Archive /> : <Navigate to="/" />} />
                </Routes>
            </BrowserRouter>
    )
}
