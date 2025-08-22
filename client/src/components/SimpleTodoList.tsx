import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import DraggableTodoItem from './DraggableTodoItem';
import { Todo } from '../types';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { fetchTodos, reorderTodos } from '../store/slices/todoSlice';
import { sortTodos } from '../utils/sortingUtils';

interface TodoListProps {
  onEditTodo: (todo: Todo) => void;
}

const SimpleTodoList: React.FC<TodoListProps> = ({ onEditTodo }) => {
  const dispatch = useAppDispatch();
  const { todos, loading, error, filter, sortOptions } = useAppSelector((state) => state.todos || {
    todos: [],
    loading: false,
    error: null,
    filter: {},
    sortOptions: { field: 'manual', direction: 'asc' }
  });
  
  const [localTodos, setLocalTodos] = useState<Todo[]>([]);

  useEffect(() => {
    dispatch(fetchTodos(filter));
  }, [dispatch, filter]);

  // Sync localTodos with Redux todos
  useEffect(() => {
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

    const sortedTodos = sortTodos(filteredTodos, sortOptions);
    setLocalTodos(sortedTodos);
  }, [todos, filter, sortOptions]);

  // Handle moving todos for drag and drop
  const handleMoveTodo = useCallback(async (dragIndex: number, dropIndex: number) => {
    const draggedTodo = localTodos[dragIndex];
    const originalTodos = [...localTodos];
    const newTodos = [...localTodos];
    newTodos.splice(dragIndex, 1);
    newTodos.splice(dropIndex, 0, draggedTodo);
    
    // Optimistic update
    setLocalTodos(newTodos);

    // Dispatch reorder to backend
    const todoIds = newTodos.map(todo => todo._id);
    
    try {
      await dispatch(reorderTodos(todoIds)).unwrap();
    } catch (error) {
      // Revert optimistic update on error
      console.error('Failed to reorder todos:', error);
      setLocalTodos(originalTodos);
    }
  }, [localTodos, dispatch]);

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

  if (localTodos.length === 0) {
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

  return (
    <Box>
      {localTodos.map((todo, index) => (
        <DraggableTodoItem
          key={todo._id}
          todo={todo}
          index={index}
          onEdit={onEditTodo}
          onMove={handleMoveTodo}
          sourceView="list"
        />
      ))}
    </Box>
  );
};

export default SimpleTodoList;