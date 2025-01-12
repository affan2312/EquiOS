import { Navigate, Route, Routes } from 'react-router-dom';
import Login from '../Auth/Login';

const MainLayout = () => {
  return (
    <Routes>
        <Route path="/" element={<Navigate to="/admin-login" />} />
        <Route path="/admin-login" element={<Login />} />
    </Routes>
  )
};

export default MainLayout;
