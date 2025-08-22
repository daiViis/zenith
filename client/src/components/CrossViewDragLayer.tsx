import React from 'react';
// @ts-ignore - React DnD compatibility issue with React 19
import { useDragLayer } from 'react-dnd';
import { Box, Card, CardContent, Typography, Chip } from '@mui/material';
import { Todo } from '../types';

const layerStyles: React.CSSProperties = {
  position: 'fixed',
  pointerEvents: 'none',
  zIndex: 9999,
  left: 0,
  top: 0,
  width: '100%',
  height: '100%',
};

const getItemStyles = (
  initialOffset: { x: number; y: number } | null,
  currentOffset: { x: number; y: number } | null
): React.CSSProperties => {
  if (!initialOffset || !currentOffset) {
    return {
      display: 'none',
    };
  }

  const { x, y } = currentOffset;

  const transform = `translate(${x}px, ${y}px) rotate(3deg) scale(1.05)`;
  return {
    transform,
    WebkitTransform: transform,
  };
};

const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'high': return '#f44336';
    case 'medium': return '#ff9800';
    case 'low': return '#4caf50';
    default: return '#9e9e9e';
  }
};

const CrossViewDragLayer: React.FC = () => {
  const {
    itemType,
    isDragging,
    item,
    initialOffset,
    currentOffset,
  } = useDragLayer((monitor: any) => ({
    item: monitor.getItem(),
    itemType: monitor.getItemType(),
    initialOffset: monitor.getInitialSourceClientOffset(),
    currentOffset: monitor.getSourceClientOffset(),
    isDragging: monitor.isDragging(),
  }));

  const renderItem = () => {
    if (!item || !item.todo) return null;

    const todo: Todo = item.todo;
    const sourceView = item.sourceView;

    return (
      <Card
        sx={{
          minWidth: 280,
          maxWidth: 320,
          opacity: 0.9,
          boxShadow: '0 12px 24px rgba(0, 0, 0, 0.3)',
          border: '2px solid #4DD0E1',
          borderRadius: 2,
          background: 'linear-gradient(145deg, rgba(77, 208, 225, 0.1), rgba(38, 166, 154, 0.05))',
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Box display="flex" alignItems="center" gap={1} mb={1}>
            <Chip
              size="small"
              label={sourceView.toUpperCase()}
              sx={{
                bgcolor: '#4DD0E1',
                color: 'white',
                fontSize: '0.7rem',
                height: 20,
              }}
            />
            <Chip
              size="small"
              label={todo.priority}
              sx={{
                bgcolor: getPriorityColor(todo.priority),
                color: 'white',
                fontSize: '0.7rem',
                height: 20,
              }}
            />
          </Box>
          
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              textDecoration: todo.completed ? 'line-through' : 'none',
              opacity: todo.completed ? 0.7 : 1,
              mb: 0.5,
            }}
          >
            {todo.title}
          </Typography>
          
          {todo.description && (
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {todo.description}
            </Typography>
          )}
          
          {todo.dueDate && (
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                display: 'block',
                mt: 0.5,
                fontStyle: 'italic',
              }}
            >
              Due: {new Date(todo.dueDate).toLocaleDateString()}
            </Typography>
          )}
          
          {todo.tags && todo.tags.length > 0 && (
            <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
              {todo.tags.slice(0, 3).map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{
                    height: 18,
                    fontSize: '0.6rem',
                    borderColor: '#4DD0E1',
                    color: '#4DD0E1',
                  }}
                />
              ))}
              {todo.tags.length > 3 && (
                <Chip
                  label={`+${todo.tags.length - 3}`}
                  size="small"
                  variant="outlined"
                  sx={{
                    height: 18,
                    fontSize: '0.6rem',
                    borderColor: '#4DD0E1',
                    color: '#4DD0E1',
                  }}
                />
              )}
            </Box>
          )}
        </CardContent>
      </Card>
    );
  };

  if (!isDragging || !['todo', 'todo-board', 'todo-calendar'].includes(itemType as string)) {
    return null;
  }

  return (
    <div style={layerStyles}>
      <div style={getItemStyles(initialOffset, currentOffset)}>
        {renderItem()}
      </div>
    </div>
  );
};

export default CrossViewDragLayer;