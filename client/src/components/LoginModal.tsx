import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  Alert,
  Box,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { login, register } from '../store/slices/authSlice';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`auth-tabpanel-${index}`}
      aria-labelledby={`auth-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const LoginModal: React.FC<LoginModalProps> = ({ open, onClose }) => {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.auth);
  const [tabValue, setTabValue] = useState(0);
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setError('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      await dispatch(login(loginData)).unwrap();
      onClose();
      // TODO: Sync local todos to backend
    } catch (err: any) {
      setError(err || 'Login failed');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (registerData.password !== registerData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (registerData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await dispatch(register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
      })).unwrap();
      onClose();
      // TODO: Sync local todos to backend
    } catch (err: any) {
      setError(err || 'Registration failed');
    }
  };

  const handleLoginChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginData(prev => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleRegisterChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegisterData(prev => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
      setError('');
      setLoginData({ email: '', password: '' });
      setRegisterData({ name: '', email: '', password: '', confirmPassword: '' });
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm" 
      fullWidth
      PaperProps={{
        sx: { minHeight: 400 }
      }}
    >
      <DialogTitle>
        <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
          <img 
            src="/logo.png" 
            alt="Zenith Logo" 
            style={{ 
              height: 48, 
              width: 48,
              filter: 'drop-shadow(0px 4px 8px rgba(0,0,0,0.15))'
            }} 
          />
          <Box textAlign="center">
            <Typography 
              variant="h5" 
              component="div"
              sx={{
                fontWeight: 600,
                background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Welcome to Zenith Todo
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Sign in to sync your todos across devices
            </Typography>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} centered>
            <Tab label="Sign In" id="auth-tab-0" />
            <Tab label="Sign Up" id="auth-tab-1" />
          </Tabs>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <TabPanel value={tabValue} index={0}>
          <form onSubmit={handleLoginSubmit}>
            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              value={loginData.email}
              onChange={handleLoginChange('email')}
              margin="normal"
              autoComplete="email"
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              value={loginData.password}
              onChange={handleLoginChange('password')}
              margin="normal"
              autoComplete="current-password"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ 
                mt: 3, 
                mb: 2,
                background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
                boxShadow: '0 3px 15px rgba(77, 208, 225, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #26A69A 30%, #1565C0 90%)',
                  boxShadow: '0 4px 20px rgba(77, 208, 225, 0.4)',
                },
                '&:disabled': {
                  background: 'linear-gradient(45deg, #B0BEC5 30%, #90A4AE 90%)',
                }
              }}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
          </form>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <form onSubmit={handleRegisterSubmit}>
            <TextField
              label="Full Name"
              fullWidth
              required
              value={registerData.name}
              onChange={handleRegisterChange('name')}
              margin="normal"
              autoComplete="name"
            />
            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              value={registerData.email}
              onChange={handleRegisterChange('email')}
              margin="normal"
              autoComplete="email"
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              value={registerData.password}
              onChange={handleRegisterChange('password')}
              margin="normal"
              autoComplete="new-password"
              helperText="At least 6 characters"
            />
            <TextField
              label="Confirm Password"
              type="password"
              fullWidth
              required
              value={registerData.confirmPassword}
              onChange={handleRegisterChange('confirmPassword')}
              margin="normal"
              autoComplete="new-password"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ 
                mt: 3, 
                mb: 2,
                background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
                boxShadow: '0 3px 15px rgba(77, 208, 225, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #26A69A 30%, #1565C0 90%)',
                  boxShadow: '0 4px 20px rgba(77, 208, 225, 0.4)',
                },
                '&:disabled': {
                  background: 'linear-gradient(45deg, #B0BEC5 30%, #90A4AE 90%)',
                }
              }}
            >
              {loading ? <CircularProgress size={24} /> : 'Sign Up'}
            </Button>
          </form>
        </TabPanel>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Continue as Guest
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LoginModal;