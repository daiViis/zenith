import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#4DD0E1', // Brighter cyan for dark mode
      light: '#80E0E6', // Lighter cyan
      dark: '#26A69A', // Darker teal
    },
    secondary: {
      main: '#FF8A65', // Warmer orange for dark mode
    },
    background: {
      default: '#0D1B2A', // Deep navy inspired by logo
      paper: '#1B263B', // Lighter navy for cards
    },
    info: {
      main: '#4DD0E1',
    },
    success: {
      main: '#26A69A',
    },
    text: {
      primary: '#ffffff',
      secondary: '#B0BEC5',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarColor: '#4DD0E1 #1B263B',
          '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            backgroundColor: '#1B263B',
            width: '8px',
          },
          '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            borderRadius: 8,
            backgroundColor: '#4DD0E1',
            minHeight: 24,
          },
        },
      },
    },
  },
});