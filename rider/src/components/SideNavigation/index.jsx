import React from "react";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { useNavigate, useLocation } from "react-router-dom";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from '@mui/icons-material/Logout';
import ListItemIcon from '@mui/material/ListItemIcon';
import { useContext, useState } from "react";
import { AuthContext } from "../../context/authContext";
import { useTheme, useMediaQuery } from "@mui/material";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";

const SideNavigation = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const drawerWidth = 240;
  const { dispatch } = useContext(AuthContext);

  const isActiveRoute = (path) => {
    const normalizedPath = path.toLowerCase().replace(" ", "-");
    return location.pathname.startsWith(`/${normalizedPath}`);
  };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
  };

  const user = JSON.parse(localStorage.getItem('user'));
  let navigationItems = [];
  if (user?.user_id == null || user?.user_id == ""){
    navigationItems = ["Archive",  "Clubs","Seasonal Calendar", "Stats"];
  }else{
    navigationItems = ["Archive",  "Clubs","Seasonal Calendar", "Stats","Dashboard"];
  }

  // Mobile AppBar
  const MobileAppBar = () => (
    <AppBar 
      position="fixed" 
      sx={{ 
        display: { sm: 'none' },
        backgroundColor: 'white',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ 
        justifyContent: 'space-between',
        minHeight: '56px',
        px: 2,
        position: 'relative'
      }}>
        <IconButton
          edge="start"
          color="primary"
          onClick={onToggle}
          sx={{
            padding: 1,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)'
            }
          }}
        >
          <MenuIcon />
        </IconButton>

        <Box sx={{ 
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center'
        }}>
          <img
            src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
            alt="Equios Logo"
            style={{
              height: "24px",
            }}
          />
        </Box>

        {/* <IconButton
          edge="end"
          color="primary"
          onClick={handleLogout}
          sx={{
            padding: 1,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)'
            }
          }}
        >
          <LogoutIcon />
        </IconButton> */}
      </Toolbar>
    </AppBar>
  );

  // Desktop Drawer
  const DesktopDrawer = () => (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: 'none', sm: 'block' },
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          position: "fixed",
          height: "100vh",
          backgroundColor: "#f5f5f5",
          borderRight: "1px solid #e0e0e0",
        },
      }}
    >
      <Box sx={{ p: 2, borderBottom: "1px solid #e0e0e0" }}>
        <img
          src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
          alt="Equios Logo"
          style={{
            maxWidth: "150px",
            height: "auto",
          }}
        />
      </Box>
      <NavigationList />
    </Drawer>
  );

  // Mobile Drawer
  const MobileDrawer = () => (
    <Drawer
      anchor="left"
      open={open}
      onClose={onToggle}
      sx={{
        display: { sm: 'none' },
        "& .MuiDrawer-paper": {
          width: "100%",
          maxWidth: "300px",
          backgroundColor: "#f5f5f5",
        },
      }}
    >
      <Box sx={{ 
        p: 2, 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: "1px solid #e0e0e0"
      }}>
        <img
          src="https://alumnikenverse.blob.core.windows.net/images/equios.svg"
          alt="Equios Logo"
          style={{
            height: "30px",
          }}
        />
        <IconButton onClick={onToggle}>
          <CloseIcon />
        </IconButton>
      </Box>
      <NavigationList />
    </Drawer>
  );

  // Navigation List Component
  const NavigationList = () => (
    <List sx={{ mt: 2, flexGrow: 1 }}>
      {navigationItems.map((text) => (
        <ListItem
          button
          key={text}
          onClick={() => {
            navigate(`/${text.toLowerCase().replace(" ", "-")}`);
            if (isMobile) onToggle();
          }}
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
      ))}
    </List>
  );

  return (
    <>
      <MobileAppBar />
      <DesktopDrawer />
      <MobileDrawer />
      <Box sx={{ 
        display: { sm: 'none' },
        height: '56px'
      }} />
    </>
  );
};

export default SideNavigation;
