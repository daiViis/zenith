import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Checkbox,
  Typography,
  IconButton,
  Chip,
  Box,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Flag as FlagIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { Todo, Subtask } from '../types';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { toggleTodo, deleteTodo, updateSubtasks, toggleTodoSelection } from '../store/slices/todoSlice';
import SubtaskList from './SubtaskList';

interface TodoItemProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
}

const priorityColors = {
  low: '#26A69A', // Teal from logo
  medium: '#4DD0E1', // Cyan from logo  
  high: '#1565C0', // Deep blue from logo
};

const SimpleTodoItem: React.FC<TodoItemProps> = ({ todo, onEdit }) => {
  const dispatch = useAppDispatch();
  const { bulkOperationMode, selectedTodos } = useAppSelector((state) => state.todos || { 
    bulkOperationMode: false, 
    selectedTodos: [] 
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  
  const isSelected = selectedTodos.includes(todo._id);

  const handleToggle = () => {
    dispatch(toggleTodo(todo._id));
  };

  const handleSelection = () => {
    dispatch(toggleTodoSelection(todo._id));
  };

  const handleDelete = () => {
    dispatch(deleteTodo(todo._id));
    setAnchorEl(null);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    onEdit(todo);
    setAnchorEl(null);
  };

  // Subtask handlers
  const handleSubtaskToggle = (index: number) => {
    const updatedSubtasks = [...(todo.subtasks || [])];
    updatedSubtasks[index] = {
      ...updatedSubtasks[index],
      completed: !updatedSubtasks[index].completed,
    };
    dispatch(updateSubtasks({ id: todo._id, subtasks: updatedSubtasks }));
  };

  const handleSubtaskAdd = (title: string) => {
    const newSubtask: Subtask = { title, completed: false };
    const updatedSubtasks = [...(todo.subtasks || []), newSubtask];
    dispatch(updateSubtasks({ id: todo._id, subtasks: updatedSubtasks }));
  };

  const handleSubtaskDelete = (index: number) => {
    const updatedSubtasks = (todo.subtasks || []).filter((_, i) => i !== index);
    dispatch(updateSubtasks({ id: todo._id, subtasks: updatedSubtasks }));
  };

  const handleSubtaskUpdate = (index: number, title: string) => {
    const updatedSubtasks = [...(todo.subtasks || [])];
    updatedSubtasks[index] = { ...updatedSubtasks[index], title };
    dispatch(updateSubtasks({ id: todo._id, subtasks: updatedSubtasks }));
  };

  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed;

  return (
    <Card
      sx={{
        mb: 1,
        backgroundColor: isSelected 
          ? 'rgba(77, 208, 225, 0.1)' 
          : todo.completed 
            ? 'action.hover' 
            : 'background.paper',
        border: isSelected 
          ? '2px solid #4DD0E1'
          : isOverdue 
            ? '2px solid #f44336' 
            : '1px solid',
        borderColor: isSelected ? '#4DD0E1' : 'divider',
        transition: 'all 0.2s ease',
        '&:hover': {
          boxShadow: '0 4px 20px rgba(77, 208, 225, 0.15)',
          borderColor: '#4DD0E1',
          transform: 'translateY(-1px)',
        },
      }}
    >
      <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
        <Box display="flex" alignItems="flex-start" gap={1}>
          {bulkOperationMode ? (
            <Checkbox
              checked={isSelected}
              onChange={handleSelection}
              sx={{ 
                mt: -1,
                color: '#4DD0E1',
                '&.Mui-checked': {
                  color: '#4DD0E1',
                },
              }}
            />
          ) : (
            <Checkbox
              checked={todo.completed}
              onChange={handleToggle}
              sx={{ mt: -1 }}
            />
          )}
          <Box flexGrow={1}>
            <Typography
              variant="h6"
              sx={{
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? 'text.secondary' : 'text.primary',
                fontSize: '1rem',
                fontWeight: 500,
              }}
            >
              {todo.title}
            </Typography>
            {todo.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: 0.5,
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.description}
              </Typography>
            )}
            <Box display="flex" alignItems="center" gap={1} mt={1}>
              <Chip
                icon={<FlagIcon />}
                label={todo.priority}
                size="small"
                sx={{
                  backgroundColor: priorityColors[todo.priority],
                  color: 'white',
                  fontSize: '0.75rem',
                }}
              />
              {todo.category && todo.category !== 'General' && (
                <Chip
                  label={todo.category}
                  size="small"
                  variant="outlined"
                />
              )}
              {todo.dueDate && (
                <Chip
                  icon={<CalendarIcon />}
                  label={new Date(todo.dueDate).toLocaleDateString()}
                  size="small"
                  color={isOverdue ? 'error' : 'default'}
                  variant="outlined"
                />
              )}
            </Box>
            {todo.tags.length > 0 && (
              <Box mt={1} display="flex" gap={0.5} flexWrap="wrap">
                {todo.tags.map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem' }}
                  />
                ))}
              </Box>
            )}
            
            {/* Subtasks */}
            <SubtaskList
              subtasks={todo.subtasks || []}
              onSubtaskToggle={handleSubtaskToggle}
              onSubtaskAdd={handleSubtaskAdd}
              onSubtaskDelete={handleSubtaskDelete}
              onSubtaskUpdate={handleSubtaskUpdate}
            />
          </Box>
          <IconButton
            size="small"
            onClick={handleMenuClick}
            sx={{ mt: -1 }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>
      </CardContent>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default SimpleTodoItem;