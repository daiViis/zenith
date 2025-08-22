import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Login as LoginIcon,
  Keyboard as KeyboardIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { logout } from '../store/slices/authSlice';

interface NavbarProps {
  isAuthenticated: boolean;
  onLoginClick: () => void;
  onShowShortcuts: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated, onLoginClick, onShowShortcuts }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    handleMenuClose();
  };

  const handleLogin = () => {
    onLoginClick();
  };

  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar>
        <Box display="flex" alignItems="center" sx={{ flexGrow: 1 }}>
          <img 
            src="/logo.png" 
            alt="Zenith Logo" 
            style={{ 
              height: 32, 
              width: 32, 
              marginRight: 12,
              filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.1))'
            }} 
          />
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              fontWeight: 600,
              background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Zenith Todo
          </Typography>
        </Box>
        
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            size="large"
            onClick={onShowShortcuts}
            color="inherit"
            title="Keyboard Shortcuts (Press ?)"
            sx={{
              '&:hover': {
                bgcolor: 'action.hover',
              }
            }}
          >
            <KeyboardIcon />
          </IconButton>
          
          {isAuthenticated ? (
            <IconButton
              size="large"
              onClick={handleMenuOpen}
              color="inherit"
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          ) : (
            <IconButton
              size="large"
              onClick={handleLogin}
              color="inherit"
              title="Login"
            >
              <LoginIcon />
            </IconButton>
          )}
        </Box>

        {isAuthenticated && (
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
          >
            <MenuItem disabled>
              <Box>
                <Typography variant="subtitle2">{user?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;