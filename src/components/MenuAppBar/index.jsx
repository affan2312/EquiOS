import React from "react";
import {
  IconButton,
  Menu,
  MenuItem,
  Avatar,
} from "@mui/material";
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";

const MenuAppBar = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const { dispatch } = useContext(AuthContext);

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
    <div style={{ position: "absolute", right: "2%", top: "2%", zIndex: 1000 }}>
      <IconButton onClick={handleMenu} color="inherit">
        <Avatar sx={{ width: 32, height: 32 }} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>
    </div>
  );
};

export default MenuAppBar;
