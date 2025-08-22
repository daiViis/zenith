import React, { useEffect, useState, useCallback, useRef } from 'react';
// @ts-ignore - React DnD compatibility issue with React 19
import { useDrop } from 'react-dnd';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Card,
  Chip,
} from '@mui/material';
import DraggableTodoItem from './DraggableTodoItem';
import { Todo } from '../types';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { fetchTodos, reorderTodos, updateTodo } from '../store/slices/todoSlice';
import { sortTodos } from '../utils/sortingUtils';

interface BoardViewProps {
  onEditTodo: (todo: Todo) => void;
}

const BoardView: React.FC<BoardViewProps> = ({ onEditTodo }) => {
  const dispatch = useAppDispatch();
  const { todos, loading, error, filter, sortOptions } = useAppSelector((state) => state.todos || {
    todos: [],
    loading: false,
    error: null,
    filter: {},
    sortOptions: { field: 'manual', direction: 'asc' }
  });
  
  const [localTodosByPriority, setLocalTodosByPriority] = useState<Record<string, Todo[]>>({});

  useEffect(() => {
    dispatch(fetchTodos(filter));
  }, [dispatch, filter]);

  const filteredTodos = todos.filter(todo => {
    // Search filtering
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      const matchesSearch = todo.title.toLowerCase().includes(searchLower) ||
                           todo.description?.toLowerCase().includes(searchLower) ||
                           todo.tags.some(tag => tag.toLowerCase().includes(searchLower));
      if (!matchesSearch) return false;
    }

    // Smart list filtering
    if (filter.smartList) {
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const weekStart = new Date(todayStart);
      weekStart.setDate(todayStart.getDate() - todayStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);

      switch (filter.smartList) {
        case 'today':
          if (!todo.dueDate) return false;
          const dueDateToday = new Date(todo.dueDate);
          const todayEnd = new Date(todayStart);
          todayEnd.setDate(todayStart.getDate() + 1);
          return dueDateToday >= todayStart && dueDateToday < todayEnd && !todo.completed;
        
        case 'thisWeek':
          if (!todo.dueDate) return false;
          const dueDateWeek = new Date(todo.dueDate);
          return dueDateWeek >= weekStart && dueDateWeek < weekEnd && !todo.completed;
        
        case 'overdue':
          if (!todo.dueDate) return false;
          const dueDateOverdue = new Date(todo.dueDate);
          return dueDateOverdue < todayStart && !todo.completed;
        
        case 'noDueDate':
          return !todo.dueDate && !todo.completed;
        
        default:
          return true;
      }
    }

    return true;
  });

  // Group todos by status
  const todoColumns = {
    'To Do': filteredTodos.filter(todo => !todo.completed),
    'Completed': filteredTodos.filter(todo => todo.completed),
  };

  // Further group To Do by priority for better organization
  const todosByPriority = {
    'High Priority': sortTodos(todoColumns['To Do'].filter(todo => todo.priority === 'high'), sortOptions),
    'Medium Priority': sortTodos(todoColumns['To Do'].filter(todo => todo.priority === 'medium'), sortOptions),
    'Low Priority': sortTodos(todoColumns['To Do'].filter(todo => todo.priority === 'low'), sortOptions),
    'Completed': sortTodos(todoColumns['Completed'], sortOptions),
  };

  // Sync local state with computed todosByPriority
  useEffect(() => {
    setLocalTodosByPriority(todosByPriority);
  }, [JSON.stringify(todosByPriority)]);

  // Handle moving todos within a column
  const handleMoveTodo = useCallback(async (columnName: string, dragIndex: number, dropIndex: number) => {
    const columnTodos = localTodosByPriority[columnName];
    if (!columnTodos) return;

    const originalTodosByPriority = { ...localTodosByPriority };
    const draggedTodo = columnTodos[dragIndex];
    const newColumnTodos = [...columnTodos];
    newColumnTodos.splice(dragIndex, 1);
    newColumnTodos.splice(dropIndex, 0, draggedTodo);

    const newLocalTodosByPriority = {
      ...localTodosByPriority,
      [columnName]: newColumnTodos,
    };
    
    // Optimistic update
    setLocalTodosByPriority(newLocalTodosByPriority);

    // Create a flattened list maintaining column order for reorder dispatch
    const allTodos: Todo[] = [];
    Object.keys(newLocalTodosByPriority).forEach(column => {
      allTodos.push(...newLocalTodosByPriority[column]);
    });
    
    const todoIds = allTodos.map(todo => todo._id);
    
    try {
      await dispatch(reorderTodos(todoIds)).unwrap();
    } catch (error) {
      // Revert optimistic update on error
      console.error('Failed to reorder todos:', error);
      setLocalTodosByPriority(originalTodosByPriority);
    }
  }, [localTodosByPriority, dispatch]);

  // Helper function to map column names to priority values
  const getColumnPriority = (columnName: string): 'high' | 'medium' | 'low' => {
    switch (columnName) {
      case 'High Priority': return 'high';
      case 'Medium Priority': return 'medium';
      case 'Low Priority': return 'low';
      case 'Completed': return 'medium'; // Keep existing priority for completed items
      default: return 'medium';
    }
  };

  // Handle cross-view drops (from calendar or list views)
  const handleCrossViewDrop = useCallback(async (todo: Todo, targetType: string, targetData: any) => {
    const { targetColumn } = targetData;
    if (!targetColumn) return;

    const newPriority = getColumnPriority(targetColumn);
    
    // Only update if priority actually changes
    if (todo.priority !== newPriority && targetColumn !== 'Completed') {
      try {
        await dispatch(updateTodo({ id: todo._id, updates: { priority: newPriority } })).unwrap();
        // Refresh todos to reflect changes
        dispatch(fetchTodos(filter));
      } catch (error) {
        console.error('Failed to update todo priority:', error);
      }
    }
  }, [dispatch, filter]);

  // Handle cross-column drops within board view
  const handleCrossColumnDrop = useCallback(async (todo: Todo, sourceColumn: string, targetColumn: string, targetIndex: number) => {
    if (sourceColumn === targetColumn) return;

    const originalTodosByPriority = { ...localTodosByPriority };
    const newPriority = getColumnPriority(targetColumn);
    const updatedTodo = { ...todo, priority: newPriority };

    // Remove from source column
    const sourceColumnTodos = [...localTodosByPriority[sourceColumn]];
    const sourceIndex = sourceColumnTodos.findIndex(t => t._id === todo._id);
    if (sourceIndex >= 0) {
      sourceColumnTodos.splice(sourceIndex, 1);
    }

    // Add to target column
    const targetColumnTodos = [...localTodosByPriority[targetColumn]];
    targetColumnTodos.splice(targetIndex, 0, updatedTodo);

    const newLocalTodosByPriority = {
      ...localTodosByPriority,
      [sourceColumn]: sourceColumnTodos,
      [targetColumn]: targetColumnTodos,
    };

    // Optimistic update
    setLocalTodosByPriority(newLocalTodosByPriority);

    try {
      // Update priority if changed and not moving to completed
      if (todo.priority !== newPriority && targetColumn !== 'Completed') {
        await dispatch(updateTodo({ id: todo._id, updates: { priority: newPriority } })).unwrap();
      }

      // Update order
      const allTodos: Todo[] = [];
      Object.keys(newLocalTodosByPriority).forEach(column => {
        allTodos.push(...newLocalTodosByPriority[column]);
      });
      const todoIds = allTodos.map(t => t._id);
      await dispatch(reorderTodos(todoIds)).unwrap();
    } catch (error) {
      console.error('Failed to update todo:', error);
      // Revert optimistic update on error
      setLocalTodosByPriority(originalTodosByPriority);
    }
  }, [localTodosByPriority, dispatch]);

  // Column Drop Zone Component
  const ColumnDropZone: React.FC<{
    columnName: string;
    columnTodos: Todo[];
    children: React.ReactNode;
  }> = ({ columnName, columnTodos, children }) => {
    const ref = useRef<HTMLDivElement>(null);

    const [{ isOver, canDrop }, drop] = useDrop({
      accept: ['todo', 'todo-board', 'todo-calendar'],
      canDrop: (item: any) => {
        // Allow drops from other views or other columns
        return item.sourceView !== 'board' || item.sourceColumn !== columnName;
      },
      collect: (monitor: any) => ({
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
      drop: (item: any, monitor: any) => {
        if (monitor.didDrop()) return; // Prevent double drops

        if (item.sourceView === 'board' && item.sourceColumn !== columnName) {
          // Handle cross-column drop within board
          handleCrossColumnDrop(item.todo, item.sourceColumn, columnName, columnTodos.length);
        } else if (item.sourceView !== 'board') {
          // Handle cross-view drop
          handleCrossViewDrop(item.todo, item.type, { 
            targetColumn: columnName, 
            targetIndex: columnTodos.length 
          });
        }
      },
    });

    drop(ref);

    return (
      <Box
        ref={ref}
        sx={{
          minHeight: 200,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: 1,
            border: isOver && canDrop ? '2px dashed #4DD0E1' : 'none',
            backgroundColor: isOver && canDrop ? 'rgba(77, 208, 225, 0.1)' : 'transparent',
            transition: 'all 0.2s ease',
            pointerEvents: 'none',
          },
        }}
      >
        {children}
      </Box>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  if (filteredTodos.length === 0) {
    return (
      <Box textAlign="center" py={8}>
        <Typography variant="h6" color="text.secondary">
          {filter.search ? 'No todos match your search' : 'No todos yet'}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          {filter.search ? 'Try adjusting your search terms' : 'Create your first todo to get started!'}
        </Typography>
      </Box>
    );
  }

  const getColumnColor = (columnName: string) => {
    switch (columnName) {
      case 'High Priority': return '#1565C0';
      case 'Medium Priority': return '#4DD0E1';
      case 'Low Priority': return '#26A69A';
      case 'Completed': return '#66BB6A';
      default: return '#4DD0E1';
    }
  };

  return (
    <Box>
      {/* Board Header */}
      <Box mb={3}>
        <Typography variant="h5" gutterBottom>
          Board View
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Organize your todos by priority and status
        </Typography>
      </Box>

      {/* Kanban Columns */}
      <Box 
        display="flex" 
        gap={2} 
        sx={{ 
          overflowX: 'auto',
          minHeight: '60vh',
          pb: 2,
        }}
      >
        {Object.entries(localTodosByPriority).map(([columnName, columnTodos]) => (
          <Paper
            key={columnName}
            sx={{
              minWidth: 300,
              maxWidth: 350,
              flexShrink: 0,
              p: 2,
              bgcolor: 'background.paper',
              borderTop: `4px solid ${getColumnColor(columnName)}`,
            }}
          >
            {/* Column Header */}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 600,
                  color: getColumnColor(columnName),
                }}
              >
                {columnName}
              </Typography>
              <Chip 
                label={columnTodos.length} 
                size="small" 
                sx={{
                  bgcolor: getColumnColor(columnName),
                  color: 'white',
                  minWidth: 32,
                }}
              />
            </Box>

            {/* Column Content */}
            <ColumnDropZone columnName={columnName} columnTodos={columnTodos}>
              {columnTodos.length === 0 ? (
                <Card
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: 'action.hover',
                    border: '2px dashed',
                    borderColor: 'divider',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {columnName === 'Completed' ? 'No completed todos yet' : 'No todos here'}
                  </Typography>
                </Card>
              ) : (
                columnTodos.map((todo, index) => (
                  <Box key={todo._id} mb={1}>
                    <DraggableTodoItem 
                      todo={todo} 
                      index={index}
                      onEdit={onEditTodo}
                      onMove={(dragIndex, dropIndex) => handleMoveTodo(columnName, dragIndex, dropIndex)}
                      sourceView="board"
                      sourceColumn={columnName}
                      onCrossViewDrop={handleCrossViewDrop}
                    />
                  </Box>
                ))
              )}
            </ColumnDropZone>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default BoardView;