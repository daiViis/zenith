import React from 'react';
import {
  Paper,
  Box,
  Typography,
  Button,
  ButtonGroup,
  IconButton,
  Chip,
  Divider,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Close as CloseIcon,
  Delete as DeleteIcon,
  Check as CompleteIcon,
  Undo as UncompleteIcon,
  Star as PriorityIcon,
  SelectAll as SelectAllIcon,
  ClearAll as ClearAllIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import {
  setBulkOperationMode,
  selectAllTodos,
  clearSelectedTodos,
  bulkDeleteTodos,
  bulkToggleTodos,
  bulkUpdatePriority,
} from '../store/slices/todoSlice';
import { getFilteredTodos, sortTodos } from '../utils/todoUtils';

const BulkOperations: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    todos, 
    filter, 
    sortOptions, 
    selectedTodos, 
    bulkOperationMode 
  } = useAppSelector((state) => state.todos || {
    todos: [],
    filter: {},
    sortOptions: { field: 'manual', direction: 'asc' },
    selectedTodos: [],
    bulkOperationMode: false
  });
  
  const [priorityMenuAnchor, setPriorityMenuAnchor] = React.useState<null | HTMLElement>(null);

  const filteredTodos = getFilteredTodos(todos, filter);
  const sortedTodos = sortTodos(filteredTodos, sortOptions);

  const handleCloseBulkMode = () => {
    dispatch(setBulkOperationMode(false));
  };

  const handleSelectAll = () => {
    const allTodoIds = sortedTodos.map(todo => todo._id);
    dispatch(selectAllTodos(allTodoIds));
  };

  const handleDeselectAll = () => {
    dispatch(clearSelectedTodos());
  };

  const handleBulkDelete = () => {
    if (selectedTodos.length > 0) {
      dispatch(bulkDeleteTodos(selectedTodos));
    }
  };

  const handleBulkComplete = () => {
    if (selectedTodos.length > 0) {
      dispatch(bulkToggleTodos({ todoIds: selectedTodos, completed: true }));
    }
  };

  const handleBulkUncomplete = () => {
    if (selectedTodos.length > 0) {
      dispatch(bulkToggleTodos({ todoIds: selectedTodos, completed: false }));
    }
  };

  const handlePriorityMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setPriorityMenuAnchor(event.currentTarget);
  };

  const handlePriorityMenuClose = () => {
    setPriorityMenuAnchor(null);
  };

  const handleBulkPriorityChange = (priority: 'low' | 'medium' | 'high') => {
    if (selectedTodos.length > 0) {
      dispatch(bulkUpdatePriority({ todoIds: selectedTodos, priority }));
    }
    handlePriorityMenuClose();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#f44336';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  if (!bulkOperationMode) {
    return null;
  }

  return (
    <Paper
      sx={{
        position: 'fixed',
        bottom: 80,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        minWidth: 400,
        maxWidth: 600,
        background: 'linear-gradient(45deg, rgba(77, 208, 225, 0.95), rgba(38, 166, 154, 0.95))',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      }}
    >
      <Box p={2}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
              Bulk Operations
            </Typography>
            <Chip
              label={`${selectedTodos.length} selected`}
              size="small"
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                fontWeight: 'bold',
              }}
            />
          </Box>
          <IconButton
            onClick={handleCloseBulkMode}
            size="small"
            sx={{ color: 'white' }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
          <ButtonGroup size="small">
            <Button
              startIcon={<SelectAllIcon />}
              onClick={handleSelectAll}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                },
              }}
            >
              All ({sortedTodos.length})
            </Button>
            <Button
              startIcon={<ClearAllIcon />}
              onClick={handleDeselectAll}
              disabled={selectedTodos.length === 0}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:disabled': {
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.5)',
                },
              }}
            >
              None
            </Button>
          </ButtonGroup>

          <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255, 255, 255, 0.3)' }} />

          <ButtonGroup size="small">
            <Button
              startIcon={<CompleteIcon />}
              onClick={handleBulkComplete}
              disabled={selectedTodos.length === 0}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:disabled': {
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.5)',
                },
              }}
            >
              Complete
            </Button>
            <Button
              startIcon={<UncompleteIcon />}
              onClick={handleBulkUncomplete}
              disabled={selectedTodos.length === 0}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:disabled': {
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.5)',
                },
              }}
            >
              Uncomplete
            </Button>
          </ButtonGroup>

          <Button
            startIcon={<PriorityIcon />}
            onClick={handlePriorityMenuOpen}
            disabled={selectedTodos.length === 0}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.2)',
              },
              '&:disabled': {
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                color: 'rgba(255, 255, 255, 0.5)',
              },
            }}
          >
            Priority
          </Button>

          <Button
            startIcon={<DeleteIcon />}
            onClick={handleBulkDelete}
            disabled={selectedTodos.length === 0}
            sx={{
              bgcolor: 'rgba(244, 67, 54, 0.8)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              '&:hover': {
                bgcolor: 'rgba(244, 67, 54, 0.9)',
              },
              '&:disabled': {
                bgcolor: 'rgba(255, 255, 255, 0.05)',
                color: 'rgba(255, 255, 255, 0.5)',
              },
            }}
          >
            Delete
          </Button>
        </Box>
      </Box>

      <Menu
        anchorEl={priorityMenuAnchor}
        open={Boolean(priorityMenuAnchor)}
        onClose={handlePriorityMenuClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
      >
        {(['high', 'medium', 'low'] as const).map((priority) => (
          <MenuItem
            key={priority}
            onClick={() => handleBulkPriorityChange(priority)}
            sx={{
              color: getPriorityColor(priority),
              '&:hover': {
                bgcolor: `${getPriorityColor(priority)}20`,
              },
            }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <PriorityIcon fontSize="small" />
              <Typography variant="body2">
                {priority.charAt(0).toUpperCase() + priority.slice(1)} Priority
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </Paper>
  );
};

export default BulkOperations;