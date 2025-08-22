import React, { useRef } from 'react';
// @ts-ignore - React DnD compatibility issue with React 19
import { useDrag } from 'react-dnd';
import {
  Box,
  Typography,
  Chip,
} from '@mui/material';
import {
  Flag as FlagIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import { Todo } from '../types';
import { useAppSelector } from '../hooks/useAppSelector';

interface CalendarTodoItemProps {
  todo: Todo;
  index: number;
  onEdit: (todo: Todo) => void;
  sourceDate: Date;
  onCrossViewDrop?: (todo: Todo, targetType: string, targetData: any) => void;
}

const priorityColors = {
  low: '#26A69A',
  medium: '#4DD0E1', 
  high: '#FF8A65',
};

const CalendarTodoItem: React.FC<CalendarTodoItemProps> = ({ 
  todo, 
  index, 
  onEdit, 
  sourceDate, 
  onCrossViewDrop 
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { bulkOperationMode, sortOptions } = useAppSelector((state) => state.todos || { 
    bulkOperationMode: false, 
    sortOptions: { field: 'manual', direction: 'asc' }
  });

  // Disable drag when in bulk mode or not using manual sorting
  const isDragEnabled = !bulkOperationMode && sortOptions.field === 'manual';

  const [{ isDragging }, drag] = useDrag({
    type: 'todo-calendar',
    item: () => {
      return { 
        id: todo._id, 
        index, 
        todo,
        sourceView: 'calendar',
        sourceDate 
      };
    },
    canDrag: () => isDragEnabled,
    collect: (monitor: any) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  drag(ref);

  return (
    <Box
      ref={ref}
      onClick={() => onEdit(todo)}
      sx={{
        p: 0.5,
        borderRadius: 1,
        backgroundColor: todo.completed 
          ? 'rgba(38, 166, 154, 0.15)' 
          : 'rgba(27, 38, 59, 0.9)',
        border: `1px solid ${todo.completed ? '#26A69A' : '#4DD0E1'}`,
        borderLeftWidth: 3,
        borderLeftColor: priorityColors[todo.priority],
        cursor: isDragEnabled ? 'grab' : 'pointer',
        transition: 'all 0.2s ease',
        opacity: isDragging ? 0.5 : todo.completed ? 0.7 : 1,
        transform: isDragging ? 'rotate(5deg)' : 'none',
        '&:hover': {
          backgroundColor: todo.completed 
            ? 'rgba(38, 166, 154, 0.25)' 
            : 'rgba(77, 208, 225, 0.1)',
          transform: isDragging ? 'rotate(5deg)' : 'translateY(-1px)',
          boxShadow: '0 2px 12px rgba(77, 208, 225, 0.3)',
        },
        '&:active': {
          cursor: isDragEnabled ? 'grabbing' : 'pointer',
        },
      }}
    >
      <Box display="flex" alignItems="center" gap={0.5}>
        {/* Completion Status */}
        {todo.completed && (
          <CheckIcon
            sx={{
              fontSize: 12,
              color: '#26A69A',
            }}
          />
        )}

        {/* Title */}
        <Typography
          variant="caption"
          sx={{
            fontWeight: 500,
            textDecoration: todo.completed ? 'line-through' : 'none',
            color: todo.completed ? '#B0BEC5' : '#ffffff',
            flex: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: '0.7rem',
            lineHeight: 1.2,
          }}
        >
          {todo.title}
        </Typography>

        {/* High Priority Flag */}
        {todo.priority === 'high' && !todo.completed && (
          <FlagIcon
            sx={{
              fontSize: 10,
              color: priorityColors.high,
            }}
          />
        )}

        {/* Category Chip */}
        {todo.category && todo.category !== 'General' && (
          <Chip
            label={todo.category.slice(0, 3)}
            size="small"
            sx={{
              height: 14,
              fontSize: '0.6rem',
              backgroundColor: 'rgba(77, 208, 225, 0.2)',
              color: '#4DD0E1',
              border: '1px solid rgba(77, 208, 225, 0.3)',
              '& .MuiChip-label': {
                px: 0.5,
              },
            }}
          />
        )}
      </Box>
    </Box>
  );
};

export default CalendarTodoItem;