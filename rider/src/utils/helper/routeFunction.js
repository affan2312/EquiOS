import { Navigate } from "react-router-dom";
// import { KEY_USER_DETAILS } from "../constants";

export const PublicRoute = ({ children }) => {
  const auth = localStorage.getItem("token");
  return !auth ? children : <Navigate to="/dashboard" replace />;
};

export const PrivateRoute = ({ children }) => {
  const auth = localStorage.getItem("token");
  return auth ? children : <Navigate to="/" replace />;
};
