import React, { useEffect } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Provider } from 'react-redux';
// @ts-ignore - React DnD compatibility issue with React 19
import { DndProvider } from 'react-dnd';
// @ts-ignore
import { HTML5Backend } from 'react-dnd-html5-backend';
import { store } from './store';
import { theme } from './theme';
import { useAppDispatch } from './hooks/useAppDispatch';
import { useAppSelector } from './hooks/useAppSelector';
import { loadUser } from './store/slices/authSlice';
// import AuthPage from './pages/AuthPage'; // Removed for guest access
import TodoPage from './pages/TodoPage';
import CrossViewDragLayer from './components/CrossViewDragLayer';

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !isAuthenticated) {
      dispatch(loadUser());
    }
  }, [dispatch, isAuthenticated]);

  if (loading) {
    return null; // Could add a loading spinner here
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <TodoPage isAuthenticated={isAuthenticated} />
        <CrossViewDragLayer />
      </ThemeProvider>
    </DndProvider>
  );
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
