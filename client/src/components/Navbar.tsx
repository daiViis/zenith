import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  alpha,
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
  leftAction?: React.ReactNode;
  projectName?: string;
  projectColor?: string;
}

const Navbar: React.FC<NavbarProps> = ({ 
  isAuthenticated, 
  onLoginClick, 
  onShowShortcuts, 
  leftAction,
  projectName,
  projectColor 
}) => {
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
    <motion.div
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <AppBar 
        position="sticky" 
        elevation={0}
        sx={{
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important' }}>
          {leftAction}
          
          <Box 
            display="flex" 
            alignItems="center" 
            sx={{ flexGrow: 1, ml: leftAction ? 0 : 2 }}
          >
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  mr: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                }}
              >
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '1.2rem',
                  }}
                >
                  Z
                </Typography>
              </Box>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Typography 
                variant="h6" 
                component="div" 
                sx={{ 
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  mr: 3,
                  fontSize: '1.25rem',
                  letterSpacing: '-0.025em',
                }}
              >
                Zenith Todo
              </Typography>
            </motion.div>
            
            <AnimatePresence>
              {projectName && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, x: -10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Box 
                    display="flex" 
                    alignItems="center" 
                    sx={{
                      gap: 1,
                      px: 2,
                      py: 1,
                      borderRadius: '8px',
                      backgroundColor: 'rgba(30, 41, 59, 0.5)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(148, 163, 184, 0.1)',
                    }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        backgroundColor: projectColor || '#6366f1',
                        borderRadius: '50%',
                        boxShadow: `0 0 8px ${alpha(projectColor || '#6366f1', 0.6)}`,
                      }}
                    />
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: 'text.primary',
                        fontWeight: 500,
                        fontSize: '0.875rem',
                      }}
                    >
                      {projectName}
                    </Typography>
                  </Box>
                </motion.div>
              )}
            </AnimatePresence>
          </Box>
          
          <Box display="flex" alignItems="center" gap={1}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <IconButton
                size="large"
                onClick={onShowShortcuts}
                color="inherit"
                title="Keyboard Shortcuts (Press ?)"
                sx={{
                  borderRadius: '8px',
                  backgroundColor: 'rgba(30, 41, 59, 0.5)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(148, 163, 184, 0.1)',
                  '&:hover': {
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
                  },
                }}
              >
                <KeyboardIcon />
              </IconButton>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              {isAuthenticated ? (
                <IconButton
                  size="large"
                  onClick={handleMenuOpen}
                  color="inherit"
                  sx={{
                    borderRadius: '8px',
                    backgroundColor: 'rgba(30, 41, 59, 0.5)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(148, 163, 184, 0.1)',
                    p: '6px',
                    '&:hover': {
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      borderColor: 'rgba(99, 102, 241, 0.3)',
                    },
                  }}
                >
                  <Avatar 
                    sx={{ 
                      width: 36, 
                      height: 36, 
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
                      fontWeight: 600,
                      fontSize: '1rem',
                    }}
                  >
                    {user?.name?.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
              ) : (
                <IconButton
                  size="large"
                  onClick={handleLogin}
                  color="inherit"
                  title="Login"
                  sx={{
                    borderRadius: '8px',
                    backgroundColor: 'rgba(30, 41, 59, 0.5)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(148, 163, 184, 0.1)',
                    '&:hover': {
                      backgroundColor: 'rgba(99, 102, 241, 0.1)',
                      borderColor: 'rgba(99, 102, 241, 0.3)',
                      boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
                    },
                  }}
                >
                  <LoginIcon />
                </IconButton>
              )}
            </motion.div>
          </Box>

          <AnimatePresence>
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
                PaperProps={{
                  sx: {
                    mt: 1,
                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(148, 163, 184, 0.1)',
                    borderRadius: '12px',
                    minWidth: 200,
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <MenuItem disabled sx={{ py: 2, px: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {user?.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user?.email}
                    </Typography>
                  </Box>
                </MenuItem>
                <motion.div
                  whileHover={{ backgroundColor: 'rgba(99, 102, 241, 0.1)' }}
                  transition={{ duration: 0.2 }}
                >
                  <MenuItem 
                    onClick={handleLogout}
                    sx={{
                      py: 1,
                      px: 2,
                      borderRadius: '8px',
                      mx: 1,
                      mb: 1,
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        color: 'error.main',
                      },
                    }}
                  >
                    <LogoutIcon sx={{ mr: 1, fontSize: '1.2rem' }} />
                    <Typography variant="body2" fontWeight={500}>
                      Logout
                    </Typography>
                  </MenuItem>
                </motion.div>
              </Menu>
            )}
          </AnimatePresence>
        </Toolbar>
      </AppBar>
    </motion.div>
  );
};

export default Navbar;