import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import PetsIcon from '@mui/icons-material/Pets';
import GroupsIcon from '@mui/icons-material/Groups';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import AnalyticsOutlinedIcon from '@mui/icons-material/AnalyticsOutlined';
import PaymentOutlinedIcon from '@mui/icons-material/PaymentOutlined';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import StarsOutlinedIcon from '@mui/icons-material/StarsOutlined';

const EXPANDED_W = 260;
const COLLAPSED_W = 76;

const navItems = [
  { to: '/riders', label: 'Riders', icon: PersonOutlineIcon },
  { to: '/horse', label: 'Horse', icon: PetsIcon },
  { to: '/clubs', label: 'Clubs', icon: GroupsIcon },
  { to: '/calendar', label: 'Calendar', icon: CalendarMonthIcon },
  { to: '/users', label: 'Users', icon: PeopleOutlineIcon },
  { to: '/dashboard', label: 'Dashboard', icon: DashboardOutlinedIcon },
  { to: '/marketplace', label: 'Marketplace', icon: StorefrontOutlinedIcon },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsOutlinedIcon },
  { to: '/transactions', label: 'Transactions', icon: PaymentOutlinedIcon },
  { to: '/video-analytics', label: 'Video Analytics', icon: VideocamOutlinedIcon },
  { to: '/sessional-points', label: 'Sessional Points', icon: StarsOutlinedIcon },
];

function pathMatches(pathname, to) {
  if (to === '/riders' && pathname.startsWith('/riders')) return true;
  if (to === '/horse' && pathname.startsWith('/horse')) return true;
  if (to === '/clubs' && pathname.startsWith('/clubs')) return true;
  if (to === '/calendar' && pathname.startsWith('/calendar')) return true;
  if (to === '/users' && pathname.startsWith('/users')) return true;
  if (to === '/dashboard' && pathname.startsWith('/dashboard')) return true;
  if (to === '/marketplace' && pathname.startsWith('/marketplace')) return true;
  if (to === '/analytics' && pathname.startsWith('/analytics')) return true;
  if (to === '/transactions' && pathname.startsWith('/transactions')) return true;
  if (to === '/video-analytics' && pathname.startsWith('/video-analytics')) return true;
  if (to === '/sessional-points' && pathname.startsWith('/sessional-points')) return true;
  return pathname === to;
}

const SideNav = () => {
  const [open, setOpen] = useState(true);
  const location = useLocation();
  const width = open ? EXPANDED_W : COLLAPSED_W;

  return (
    <Box
      component="aside"
      sx={{
        width,
        flexShrink: 0,
        minHeight: '100vh',
        bgcolor: '#0f172a',
        color: 'rgba(255,255,255,0.92)',
        transition: 'width 0.22s ease',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        position: 'relative',
      }}
    >
      <Box
        sx={{
          px: open ? 2 : 1,
          py: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'flex-start' : 'center',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          minHeight: 72,
        }}
      >
        <img
          src="https://alumnikenverse.blob.core.windows.net/images/logo1.svg"
          alt="Equios"
          style={{
            height: open ? 40 : 32,
            width: 'auto',
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            opacity: 0.95,
          }}
        />
        {open && (
          <Typography
            variant="subtitle2"
            sx={{
              ml: 1.5,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: 'rgba(255,255,255,0.85)',
              fontSize: '0.7rem',
              textTransform: 'uppercase',
            }}
          >
            Admin
          </Typography>
        )}
      </Box>

      <IconButton
        onClick={() => setOpen((v) => !v)}
        size="small"
        sx={{
          position: 'absolute',
          right: -14,
          top: 24,
          zIndex: 2,
          width: 28,
          height: 28,
          bgcolor: 'background.paper',
          color: 'text.secondary',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 1,
          '&:hover': { bgcolor: 'grey.100' },
        }}
        aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        {open ? <ChevronLeftIcon sx={{ fontSize: 18 }} /> : <ChevronRightIcon sx={{ fontSize: 18 }} />}
      </IconButton>

      <List sx={{ px: 1, py: 2, flex: 1, overflow: 'auto' }}>
        {navItems.map(({ to, label, icon: Icon }) => {
          const selected = pathMatches(location.pathname, to);
          const button = (
            <ListItemButton
              component={NavLink}
              to={to}
              selected={selected}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                py: 1.1,
                px: open ? 1.5 : 1,
                justifyContent: open ? 'flex-start' : 'center',
                color: 'rgba(255,255,255,0.72)',
                '&.Mui-selected': {
                  bgcolor: 'rgba(37, 99, 235, 0.22)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(37, 99, 235, 0.28)' },
                },
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.06)',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: open ? 40 : 0, color: 'inherit', justifyContent: 'center' }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              {open && (
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    variant: 'body2',
                    fontWeight: selected ? 600 : 500,
                    fontSize: '0.875rem',
                  }}
                />
              )}
            </ListItemButton>
          );

          return (
            <ListItem key={to} disablePadding sx={{ display: 'block' }}>
              {open ? (
                button
              ) : (
                <Tooltip title={label} placement="right" arrow>
                  <Box component="span" sx={{ display: 'block' }}>
                    {button}
                  </Box>
                </Tooltip>
              )}
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
};

export default SideNav;
