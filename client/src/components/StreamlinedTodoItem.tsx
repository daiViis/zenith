import React, { useState } from 'react';
import {
  Box,
  Checkbox,
  Typography,
  IconButton,
  Chip,
  Collapse,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Flag as FlagIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import { Todo, Subtask } from '../types';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { toggleTodo, deleteTodo, updateSubtasks, toggleTodoSelection } from '../store/slices/todoSlice';
import SubtaskList from './SubtaskList';

interface StreamlinedTodoItemProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
}

const priorityColors = {
  low: '#26A69A',
  medium: '#4DD0E1', 
  high: '#1565C0',
};

const StreamlinedTodoItem: React.FC<StreamlinedTodoItemProps> = ({ todo, onEdit }) => {
  const dispatch = useAppDispatch();
  const { bulkOperationMode, selectedTodos } = useAppSelector((state) => state.todos || { 
    bulkOperationMode: false, 
    selectedTodos: [] 
  });
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  
  const isSelected = selectedTodos.includes(todo._id);
  const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.completed;
  const hasDetails = todo.description || (todo.subtasks && todo.subtasks.length > 0);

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

  return (
    <Box
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        mb: 0.5,
        p: 1.5,
        borderRadius: 1,
        border: '1px solid',
        borderColor: isSelected 
          ? '#4DD0E1' 
          : isOverdue 
            ? '#f44336' 
            : 'transparent',
        backgroundColor: isSelected 
          ? 'rgba(77, 208, 225, 0.05)' 
          : todo.completed 
            ? 'rgba(0, 0, 0, 0.02)' 
            : 'transparent',
        transition: 'all 0.15s ease',
        '&:hover': {
          backgroundColor: isSelected 
            ? 'rgba(77, 208, 225, 0.1)' 
            : 'rgba(0, 0, 0, 0.02)',
          borderColor: isSelected ? '#4DD0E1' : 'divider',
        },
      }}
    >
      {/* Main Content Row */}
      <Box display="flex" alignItems="center" gap={1.5}>
        {/* Checkbox */}
        {bulkOperationMode ? (
          <Checkbox
            checked={isSelected}
            onChange={handleSelection}
            size="small"
            sx={{ 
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
            size="small"
          />
        )}

        {/* Priority Indicator (subtle) */}
        <Box
          sx={{
            width: 3,
            height: 20,
            backgroundColor: priorityColors[todo.priority],
            borderRadius: 1.5,
            opacity: todo.completed ? 0.3 : 0.8,
          }}
        />

        {/* Title and Inline Indicators */}
        <Box flex={1} display="flex" alignItems="center" gap={1}>
          <Typography
            variant="body1"
            sx={{
              textDecoration: todo.completed ? 'line-through' : 'none',
              color: todo.completed ? 'text.secondary' : 'text.primary',
              fontWeight: 500,
              flex: 1,
              minWidth: 0, // Allow text to truncate
            }}
          >
            {todo.title}
          </Typography>

          {/* Inline indicators */}
          <Box display="flex" alignItems="center" gap={0.5}>
            {/* Due date indicator */}
            {todo.dueDate && (
              <Chip
                icon={<CalendarIcon sx={{ fontSize: '14px !important' }} />}
                label={new Date(todo.dueDate).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric' 
                })}
                size="small"
                variant="outlined"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  color: isOverdue ? 'error.main' : 'text.secondary',
                  borderColor: isOverdue ? 'error.main' : 'divider',
                  '& .MuiChip-icon': {
                    fontSize: 14,
                  },
                }}
              />
            )}

            {/* Category (only if not General) */}
            {todo.category && todo.category !== 'General' && (
              <Chip
                label={todo.category}
                size="small"
                variant="outlined"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  color: 'text.secondary',
                }}
              />
            )}

            {/* Priority (only high priority) */}
            {todo.priority === 'high' && (
              <FlagIcon
                sx={{
                  fontSize: 16,
                  color: priorityColors.high,
                }}
              />
            )}

            {/* Tags count */}
            {todo.tags.length > 0 && (
              <Chip
                label={`+${todo.tags.length}`}
                size="small"
                variant="outlined"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  color: 'text.secondary',
                  minWidth: 20,
                }}
              />
            )}
          </Box>
        </Box>

        {/* Expand button (if has details) */}
        {hasDetails && (
          <IconButton
            size="small"
            onClick={() => setIsExpanded(!isExpanded)}
            sx={{
              opacity: isHovered || isExpanded ? 1 : 0,
              transition: 'opacity 0.15s ease',
            }}
          >
            {isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </IconButton>
        )}

        {/* Menu button */}
        <IconButton
          size="small"
          onClick={handleMenuClick}
          sx={{
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.15s ease',
          }}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Expandable Details */}
      <Collapse in={isExpanded}>
        <Box mt={2} ml={5}>
          {/* Description */}
          {todo.description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 2,
                textDecoration: todo.completed ? 'line-through' : 'none',
              }}
            >
              {todo.description}
            </Typography>
          )}

          {/* Tags (expanded view) */}
          {todo.tags.length > 0 && (
            <Box mb={2} display="flex" gap={0.5} flexWrap="wrap">
              {todo.tags.map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{ 
                    fontSize: '0.7rem',
                    height: 20,
                  }}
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
      </Collapse>

      {/* Context Menu */}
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
    </Box>
  );
};

export default StreamlinedTodoItem;