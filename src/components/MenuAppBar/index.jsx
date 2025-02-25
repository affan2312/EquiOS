import React from "react";
import {
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  useMediaQuery,
  useTheme
} from "@mui/material";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { useNavigate } from "react-router-dom";
const MenuAppBar = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const { dispatch } = useContext(AuthContext);
  const theme = useTheme();
  const isMobileScreen = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    handleClose();
  };

  return (
    <div style={{ 
      position: "fixed",
      right: isMobileScreen ? "2%" : "2%",
      top: isMobileScreen ? "2px" : "16px",
      zIndex: 2000
    }}>
      <IconButton 
        onClick={handleMenu} 
        color="inherit"
        sx={{
          backgroundColor: 'white',
          boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
          },
        }}
      >
        <Avatar sx={{ width: 32, height: 32 }} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={() => navigate('/profile')}>Profile</MenuItem>
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>
    </div>
  );
};

export default MenuAppBar;
