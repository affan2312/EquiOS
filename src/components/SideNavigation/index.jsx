import React from "react";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { useNavigate, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import LogoutIcon from '@mui/icons-material/Logout';
import ListItemIcon from '@mui/material/ListItemIcon';
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";

const SideNavigation = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const drawerWidth = open ? 240 : 80;
  const { dispatch } = useContext(AuthContext);

  const isActiveRoute = (path) => {
    const normalizedPath = path.toLowerCase().replace(" ", "-");
    return location.pathname.startsWith(`/${normalizedPath}`);
  };

  // const handleSignOut = () => {
  //   navigate('/login');
  // };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    // handleClose();
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          position: "fixed",
          height: "100vh",
          backgroundColor: "#f5f5f5",
          borderRight: "1px solid #e0e0e0",
          overflowX: "hidden",
          transition: (theme) =>
            theme.transitions.create(["width"], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
          "@media (max-width: 768px)": {
            width: open ? "180px" : "80px",
          },
        },
      }}
    >
      <Box
        sx={{
          padding: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <img
          src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
          alt="Equios Logo"
          style={{
            maxWidth: open ? "150px" : "40px",
            height: "100px",
          }}
        />
        <IconButton
          onClick={onToggle}
          sx={{
            marginLeft: open ? "8px" : "auto",
            marginRight: open ? "0" : "auto",
          }}
        >
          {open ? <ChevronLeftIcon /> : <MenuIcon />}
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <List sx={{ mt: 2, display: open ? "block" : "none", flexGrow: 1 }}>
          {[ "Archive", "Dashboard", "Clubs", "Seasonal Calendar", "Stats"].map(
            (text) => (
              <ListItem
                button
                key={text}
                onClick={() =>
                  navigate(`/${text.toLowerCase().replace(" ", "-")}`)
                }
                sx={{
                  mb: 1,
                  mx: 1,
                  borderRadius: "8px",
                  backgroundColor: isActiveRoute(text)
                    ? "primary.main"
                    : "transparent",
                  color: isActiveRoute(text) ? "white" : "text.primary",
                  "&:hover": {
                    backgroundColor: isActiveRoute(text)
                      ? "primary.dark"
                      : "action.hover",
                  },
                }}
              >
                <ListItemText
                  primary={text}
                  sx={{
                    "& .MuiTypography-root": {
                      fontWeight: isActiveRoute(text) ? 600 : 400,
                    },
                  }}
                />
              </ListItem>
            )
          )}
        </List>

        <List sx={{ display: open ? "block" : "none", mt: 'auto' }}>
          <ListItem
            button
            onClick={handleLogout}
            sx={{
              mb: 2,
              mx: 1,
              borderRadius: "8px",
              "&:hover": {
                backgroundColor: "action.hover",
              },
            }}
          >
            <ListItemIcon>
              <LogoutIcon color="error" />
            </ListItemIcon>
            <ListItemText 
              primary="Sign Out" 
              sx={{ 
                color: 'error.main',
                "& .MuiTypography-root": {
                  fontWeight: 500,
                },
              }} 
            />
          </ListItem>
        </List>
      </Box>
    </Drawer>
  );
};

export default SideNavigation;
