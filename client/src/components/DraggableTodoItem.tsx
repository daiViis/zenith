import React, { useRef } from 'react';
// @ts-ignore - React DnD compatibility issue with React 19
import { useDrag, useDrop, DropTargetMonitor } from 'react-dnd';
import { Box } from '@mui/material';
import { Todo } from '../types';
import StreamlinedTodoItem from './StreamlinedTodoItem';
import { useAppSelector } from '../hooks/useAppSelector';

interface DraggableTodoItemProps {
  todo: Todo;
  index: number;
  onEdit: (todo: Todo) => void;
  onMove: (dragIndex: number, dropIndex: number) => void;
  sourceView?: 'list' | 'board' | 'calendar';
  sourceColumn?: string; // For board view (priority column name)
  sourceDate?: Date; // For calendar view
  onCrossViewDrop?: (todo: Todo, targetType: string, targetData: any) => void;
}

interface DragItem {
  index: number;
  id: string;
  type: string;
  todo: Todo;
  sourceView: 'list' | 'board' | 'calendar';
  sourceColumn?: string;
  sourceDate?: Date;
}

const DraggableTodoItem: React.FC<DraggableTodoItemProps> = ({
  todo,
  index,
  onEdit,
  onMove,
  sourceView = 'list',
  sourceColumn,
  sourceDate,
  onCrossViewDrop,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { bulkOperationMode, sortOptions } = useAppSelector((state) => state.todos || { 
    bulkOperationMode: false, 
    sortOptions: { field: 'manual', direction: 'asc' }
  });

  // Disable drag and drop when in bulk mode or not using manual sorting
  const isDragEnabled = !bulkOperationMode && sortOptions.field === 'manual';

  const [{ isDragging }, drag] = useDrag({
    type: sourceView === 'board' ? 'todo-board' : sourceView === 'calendar' ? 'todo-calendar' : 'todo',
    item: () => {
      return { 
        id: todo._id, 
        index, 
        todo,
        sourceView,
        sourceColumn,
        sourceDate 
      };
    },
    canDrag: () => isDragEnabled,
    collect: (monitor: any) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver, canDrop }, drop] = useDrop<DragItem>({
    accept: ['todo', 'todo-board', 'todo-calendar'],
    canDrop: (item: any) => {
      // Allow drops within same view or cross-view drops
      return isDragEnabled && (item.sourceView === sourceView || !!onCrossViewDrop);
    },
    collect: (monitor: any) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
    drop: (item: DragItem, monitor: DropTargetMonitor) => {
      // Handle cross-view drops
      if (item.sourceView !== sourceView && onCrossViewDrop) {
        const targetData = {
          targetIndex: index,
          targetColumn: sourceColumn,
          targetDate: sourceDate,
          targetView: sourceView,
        };
        onCrossViewDrop(item.todo, item.type, targetData);
        return;
      }
    },
    hover(item: DragItem, monitor: DropTargetMonitor) {
      if (!ref.current) {
        return;
      }

      const dragIndex = item.index;
      const dropIndex = index;

      // Don't replace items with themselves
      if (dragIndex === dropIndex) {
        return;
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      // Get vertical middle
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

      // Determine mouse position
      const clientOffset = monitor.getClientOffset();

      // Get pixels to the top
      const hoverClientY = (clientOffset?.y || 0) - hoverBoundingRect.top;

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      // Dragging downwards
      if (dragIndex < dropIndex && hoverClientY < hoverMiddleY) {
        return;
      }

      // Dragging upwards
      if (dragIndex > dropIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      // Only perform regular move if same view
      if (item.sourceView === sourceView) {
        onMove(dragIndex, dropIndex);
        
        // Note: we're mutating the monitor item here!
        // Generally it's better to avoid mutations,
        // but it's good here for the sake of performance
        // to avoid expensive index searches.
        item.index = dropIndex;
      }
    },
  });

  drag(drop(ref));

  return (
    <Box
      ref={ref}
      sx={{
        position: 'relative',
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragEnabled ? (isDragging ? 'grabbing' : 'grab') : 'default',
        transition: 'all 0.2s ease-in-out',
        transform: isDragging ? 'rotate(2deg) scale(1.02)' : 'none',
        zIndex: isDragging ? 1000 : 1,
        '&:hover': {
          transform: isDragging ? 'rotate(2deg) scale(1.02)' : 'translateY(-2px)',
          boxShadow: isDragging ? 'none' : '0 8px 25px rgba(77, 208, 225, 0.25)',
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: -2,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: canDrop && isOver && !isDragging ? '#4DD0E1' : '#ff9800',
          borderRadius: '2px',
          opacity: isOver && !isDragging ? 1 : 0,
          transition: 'opacity 0.2s ease',
          zIndex: 10,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: -2,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: canDrop && isOver && !isDragging ? '#4DD0E1' : '#ff9800',
          borderRadius: '2px',
          opacity: isOver && !isDragging ? 1 : 0,
          transition: 'opacity 0.2s ease',
          zIndex: 10,
        },
      }}
    >
      <Box
        sx={{
          backgroundColor: isOver && !isDragging ? 'rgba(77, 208, 225, 0.05)' : 'transparent',
          borderRadius: 1,
          transition: 'background-color 0.2s ease',
        }}
      >
        <StreamlinedTodoItem todo={todo} onEdit={onEdit} />
      </Box>
    </Box>
  );
};

export default DraggableTodoItem;