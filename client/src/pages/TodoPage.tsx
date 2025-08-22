import React, { useState } from 'react';
import {
  Container,
  Fab,
  Box,
} from '@mui/material';
import {
  Add as AddIcon,
} from '@mui/icons-material';
import Navbar from '../components/Navbar';
import UnifiedToolbar, { ViewMode } from '../components/UnifiedToolbar';
import CompactSmartLists from '../components/CompactSmartLists';
import SimpleTodoList from '../components/SimpleTodoList';
import BoardView from '../components/BoardView';
import CalendarView from '../components/CalendarView';
import GroupedTodoList from '../components/GroupedTodoList';
import BulkSelectToggle from '../components/BulkSelectToggle';
import BulkOperations from '../components/BulkOperations';
import QuickAdd from '../components/QuickAdd';
import TodoForm from '../components/TodoForm';
import LoginModal from '../components/LoginModal';
import KeyboardShortcutsHelp from '../components/KeyboardShortcutsHelp';
import { Todo } from '../types';
import { useAppSelector } from '../hooks/useAppSelector';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { getFilteredTodos, sortTodos } from '../utils/todoUtils';

interface TodoPageProps {
  isAuthenticated: boolean;
}

const TodoPage: React.FC<TodoPageProps> = ({ isAuthenticated }) => {
  const { todos, filter, sortOptions, groupingOptions } = useAppSelector((state) => state.todos || {
    todos: [],
    filter: {},
    sortOptions: { field: 'manual', direction: 'asc' },
    groupingOptions: { enabled: false, field: 'none' }
  });
  
  const filteredTodos = getFilteredTodos(todos, filter);
  const sortedTodos = sortTodos(filteredTodos, sortOptions);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<ViewMode>('list');
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [defaultFormValues, setDefaultFormValues] = useState<{ dueDate?: Date | null }>({});

  const handleOpenForm = () => {
    setEditingTodo(null);
    setDefaultFormValues({});
    setIsFormOpen(true);
  };

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTodo(null);
    setDefaultFormValues({});
  };

  const handleOpenLoginModal = () => {
    setIsLoginModalOpen(true);
  };

  const handleCloseLoginModal = () => {
    setIsLoginModalOpen(false);
  };

  const handleViewChange = (view: ViewMode) => {
    setCurrentView(view);
  };


  // Keyboard shortcut handlers
  const handleFocusSearch = () => {
    const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
    if (searchInput) {
      searchInput.focus();
    }
  };

  const handleToggleView = () => {
    const views: ViewMode[] = ['list', 'board', 'calendar'];
    const currentIndex = views.indexOf(currentView);
    const nextIndex = (currentIndex + 1) % views.length;
    setCurrentView(views[nextIndex]);
  };

  const handleShowShortcutsHelp = () => {
    setIsShortcutsHelpOpen(true);
  };

  const handleOpenQuickAdd = () => {
    setIsQuickAddOpen(true);
  };

  const handleAddTodoForDate = (date: Date) => {
    setEditingTodo(null);
    setDefaultFormValues({ dueDate: date });
    setIsFormOpen(true);
  };

  const handleCloseQuickAdd = () => {
    setIsQuickAddOpen(false);
  };

  // Initialize keyboard shortcuts
  useKeyboardShortcuts({
    onNewTodo: handleOpenForm,
    onQuickAdd: handleOpenQuickAdd,
    onToggleView: handleToggleView,
    onFocusSearch: handleFocusSearch,
    onShowHelp: handleShowShortcutsHelp,
  });

  const renderCurrentView = () => {
    switch (currentView) {
      case 'board':
        return <BoardView onEditTodo={handleEditTodo} />;
      case 'calendar':
        return <CalendarView onEditTodo={handleEditTodo} onAddTodoForDate={handleAddTodoForDate} />;
      case 'list':
      default:
        return groupingOptions.enabled ? (
          <GroupedTodoList 
            todos={sortedTodos} 
            groupingOptions={groupingOptions}
            onEditTodo={handleEditTodo} 
          />
        ) : (
          <SimpleTodoList onEditTodo={handleEditTodo} />
        );
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navbar 
        isAuthenticated={isAuthenticated}
        onLoginClick={handleOpenLoginModal}
        onShowShortcuts={handleShowShortcutsHelp}
      />
      
      <Container maxWidth="xl" sx={{ py: { xs: 1, sm: 2, md: 3 } }}>
        <Box 
          display="flex" 
          gap={{ xs: 1, md: 3 }}
          flexDirection={{ xs: 'column', md: 'row' }}
        >
          {/* Sidebar - Hidden on mobile, shown on desktop */}
          <Box 
            sx={{
              display: { xs: 'none', md: 'block' },
              flexShrink: 0,
            }}
          >
            <CompactSmartLists />
          </Box>
          
          {/* Main Content */}
          <Box flex={1} minWidth={0}>
            <UnifiedToolbar
              currentView={currentView}
              onViewChange={handleViewChange}
              onQuickAdd={handleOpenQuickAdd}
            />
            
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <BulkSelectToggle />
            </Box>
            
            {renderCurrentView()}
          </Box>
        </Box>
      </Container>

      <Fab
        aria-label="add todo"
        onClick={handleOpenForm}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
          color: 'white',
          boxShadow: '0 4px 20px rgba(77, 208, 225, 0.4)',
          '&:hover': {
            background: 'linear-gradient(45deg, #26A69A 30%, #1565C0 90%)',
            boxShadow: '0 6px 25px rgba(77, 208, 225, 0.6)',
            transform: 'scale(1.05)',
          },
          transition: 'all 0.3s ease',
        }}
      >
        <AddIcon />
      </Fab>

      <TodoForm
        open={isFormOpen}
        onClose={handleCloseForm}
        todo={editingTodo}
        defaultValues={defaultFormValues}
      />

      <LoginModal
        open={isLoginModalOpen}
        onClose={handleCloseLoginModal}
      />

      <KeyboardShortcutsHelp
        open={isShortcutsHelpOpen}
        onClose={() => setIsShortcutsHelpOpen(false)}
      />

      <QuickAdd
        open={isQuickAddOpen}
        onClose={handleCloseQuickAdd}
      />

      <BulkOperations />
    </Box>
  );
};

export default TodoPage;