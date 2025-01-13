import { Navigate, Route, Routes } from 'react-router-dom';
import Login from '../Auth/Login';
import Riders from '../Riders';

const MainLayout = () => {
  return (
    <Routes>
        <Route path="/" element={<Navigate to="/admin-login" />} />
        <Route path="/admin-login" element={<Login />} />
        <Route path="/riders" element={<Riders />} />
    </Routes>
  )
};

export default MainLayout;
