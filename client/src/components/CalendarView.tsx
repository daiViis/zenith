import React, { useState, useRef } from 'react';
// @ts-ignore - React DnD compatibility issue with React 19
import { useDrop } from 'react-dnd';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Button,
} from '@mui/material';
import {
  ChevronLeft as PrevIcon,
  ChevronRight as NextIcon,
  Today as TodayIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { updateTodo } from '../store/slices/todoSlice';
import { Todo } from '../types';
import { getFilteredTodos } from '../utils/todoUtils';
import CalendarTodoItem from './CalendarTodoItem';

interface CalendarViewProps {
  onEditTodo: (todo: Todo) => void;
  onAddTodoForDate?: (date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ onEditTodo, onAddTodoForDate }) => {
  const dispatch = useAppDispatch();
  const { todos, filter } = useAppSelector((state) => state.todos || {
    todos: [],
    filter: {},
  });
  const [currentDate, setCurrentDate] = useState(new Date());

  const filteredTodos = getFilteredTodos(todos, filter);

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startOfCalendar = new Date(startOfMonth);
  startOfCalendar.setDate(startOfCalendar.getDate() - startOfCalendar.getDay());
  const endOfCalendar = new Date(endOfMonth);
  endOfCalendar.setDate(endOfCalendar.getDate() + (6 - endOfCalendar.getDay()));

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const getTodosForDate = (date: Date): Todo[] => {
    const dateStr = date.getFullYear() + '-' + 
                   String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                   String(date.getDate()).padStart(2, '0');
    return filteredTodos.filter(todo => {
      if (!todo.dueDate) return false;
      const todoDate = new Date(todo.dueDate);
      const todoDateStr = todoDate.getFullYear() + '-' + 
                         String(todoDate.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(todoDate.getDate()).padStart(2, '0');
      return todoDateStr === dateStr;
    });
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date: Date): boolean => {
    return date.getMonth() === currentDate.getMonth();
  };

  const isWeekend = (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  };


  // Handle cross-view drops (from board or list views)
  const handleCrossViewDrop = async (todo: Todo, targetType: string, targetData: any) => {
    const { targetDate } = targetData;
    if (!targetDate) return;

    const newDueDate = new Date(targetDate);
    newDueDate.setHours(23, 59, 59, 999); // Set to end of day

    // Only update if date actually changes
    const currentDueDate = todo.dueDate ? new Date(todo.dueDate) : null;
    const targetDateString = newDueDate.toDateString();
    const currentDateString = currentDueDate ? currentDueDate.toDateString() : null;

    if (currentDateString !== targetDateString) {
      try {
        await dispatch(updateTodo({ 
          id: todo._id, 
          updates: { dueDate: newDueDate.toISOString() } 
        })).unwrap();
      } catch (error) {
        console.error('Failed to update todo due date:', error);
      }
    }
  };

  // Calendar Day Drop Zone Component
  const CalendarDayDropZone: React.FC<{
    date: Date;
    children: React.ReactNode;
  }> = ({ date, children }) => {
    const ref = useRef<HTMLDivElement>(null);

    const [{ isOver, canDrop }, drop] = useDrop({
      accept: ['todo', 'todo-board', 'todo-calendar'],
      canDrop: () => true,
      collect: (monitor: any) => ({
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
      drop: (item: any, monitor: any) => {
        if (monitor.didDrop()) return; // Prevent double drops

        // Handle drops from any view
        handleCrossViewDrop(item.todo, item.type, { 
          targetDate: date,
          targetView: 'calendar' 
        });
      },
    });

    drop(ref);

    return (
      <Box
        ref={ref}
        sx={{
          position: 'relative',
          height: '100%',
          '&::after': {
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

  const renderCalendarDays = () => {
    const days = [];
    const current = new Date(startOfCalendar);
    
    while (current <= endOfCalendar) {
      const date = new Date(current);
      const dayTodos = getTodosForDate(date);
      const isCurrentDay = isToday(date);
      const isInCurrentMonth = isCurrentMonth(date);

      const isWeekendDay = isWeekend(date);
      const hasTodos = dayTodos.length > 0;
      const visibleTodos = dayTodos.slice(0, 3);
      const overflowCount = Math.max(0, dayTodos.length - 3);

      days.push(
        <Box key={date.toISOString()}>
          <CalendarDayDropZone date={date}>
            <Paper
              elevation={0}
              sx={{
                minHeight: 140,
                height: '100%',
                p: 1.5,
                background: isCurrentDay 
                  ? 'linear-gradient(135deg, #4DD0E1 0%, #26A69A 100%)'
                  : isWeekendDay && isInCurrentMonth
                    ? 'linear-gradient(135deg, rgba(77, 208, 225, 0.1) 0%, rgba(38, 166, 154, 0.1) 100%)'
                    : isInCurrentMonth 
                      ? 'rgba(27, 38, 59, 0.8)'
                      : 'rgba(13, 27, 42, 0.6)',
                color: isCurrentDay ? 'white' : 'text.primary',
                opacity: isInCurrentMonth ? 1 : 0.6,
                position: 'relative',
                border: '1px solid',
                borderColor: isCurrentDay 
                  ? 'transparent'
                  : isInCurrentMonth 
                    ? 'rgba(77, 208, 225, 0.2)'
                    : 'rgba(77, 208, 225, 0.1)',
                borderRadius: 2,
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                '&:hover': {
                  transform: isInCurrentMonth ? 'translateY(-2px)' : 'none',
                  boxShadow: isInCurrentMonth 
                    ? '0 4px 20px rgba(77, 208, 225, 0.15)' 
                    : 'none',
                  '& .add-todo-btn': {
                    opacity: 1,
                  },
                },
              }}
            >
              {/* Date Header */}
              <Box 
                display="flex" 
                alignItems="center" 
                justifyContent="space-between"
                mb={1.5}
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: isCurrentDay ? 700 : isInCurrentMonth ? 600 : 400,
                      fontSize: isCurrentDay ? '1.1rem' : '1rem',
                      color: isCurrentDay ? 'white' : '#ffffff',
                    }}
                  >
                    {date.getDate()}
                  </Typography>
                  {isCurrentDay && (
                    <Box
                      sx={{
                        px: 1,
                        py: 0.3,
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        borderRadius: 1,
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                          '0%': { opacity: 1 },
                          '50%': { opacity: 0.7 },
                          '100%': { opacity: 1 },
                        },
                      }}
                    >
                      <Typography variant="caption" sx={{ color: 'white', fontSize: '0.6rem', fontWeight: 600 }}>
                        TODAY
                      </Typography>
                    </Box>
                  )}
                </Box>
                
                {/* Task Count Badge */}
                {hasTodos && (
                  <Box
                    sx={{
                      minWidth: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: isCurrentDay 
                        ? 'rgba(255, 255, 255, 0.3)' 
                        : '#4DD0E1',
                      color: isCurrentDay ? 'white' : 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.65rem',
                      fontWeight: 600,
                    }}
                  >
                    {dayTodos.length}
                  </Box>
                )}
              </Box>
              
              {/* Todo Items */}
              <Box sx={{ 
                maxHeight: 90, 
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}>
                {visibleTodos.map((todo, todoIndex) => (
                  <CalendarTodoItem
                    key={todo._id}
                    todo={todo}
                    index={todoIndex}
                    onEdit={onEditTodo}
                    sourceDate={date}
                    onCrossViewDrop={handleCrossViewDrop}
                  />
                ))}
                
                {/* Overflow indicator */}
                {overflowCount > 0 && (
                  <Box
                    sx={{
                      p: 0.5,
                      textAlign: 'center',
                      backgroundColor: 'rgba(77, 208, 225, 0.05)',
                      borderRadius: 1,
                      border: '1px dashed rgba(77, 208, 225, 0.5)',
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'rgba(77, 208, 225, 0.15)',
                      },
                    }}
                  >
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: '#4DD0E1', 
                        fontSize: '0.65rem',
                        fontWeight: 600,
                      }}
                    >
                      +{overflowCount} more
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Quick Add Button (shown on hover) */}
              <Box
                className="add-todo-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddTodoForDate?.(date);
                }}
                sx={{
                  position: 'absolute',
                  bottom: 8,
                  right: 8,
                  opacity: 0,
                  transition: 'opacity 0.2s ease',
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(77, 208, 225, 0.8)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: 'rgba(38, 166, 154, 0.9)',
                  },
                }}
              >
                +
              </Box>
            </Paper>
          </CalendarDayDropZone>
        </Box>
      );
      
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Box>
      <Paper 
        elevation={2}
        sx={{ 
          p: 3, 
          mb: 3,
          background: 'linear-gradient(135deg, rgba(27, 38, 59, 0.95) 0%, rgba(13, 27, 42, 0.95) 100%)',
          borderRadius: 3,
          border: '1px solid rgba(77, 208, 225, 0.3)',
          boxShadow: '0 4px 20px rgba(77, 208, 225, 0.1)',
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <IconButton 
              onClick={handlePrevMonth} 
              sx={{
                backgroundColor: 'rgba(77, 208, 225, 0.1)',
                '&:hover': {
                  backgroundColor: 'rgba(77, 208, 225, 0.2)',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              <PrevIcon sx={{ color: '#4DD0E1' }} />
            </IconButton>
            <Typography 
              variant="h4" 
              sx={{ 
                minWidth: 250, 
                textAlign: 'center',
                fontWeight: 700,
                background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '1px',
              }}
            >
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Typography>
            <IconButton 
              onClick={handleNextMonth}
              sx={{
                backgroundColor: 'rgba(77, 208, 225, 0.1)',
                '&:hover': {
                  backgroundColor: 'rgba(77, 208, 225, 0.2)',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              <NextIcon sx={{ color: '#4DD0E1' }} />
            </IconButton>
          </Box>
          <Button
            startIcon={<TodayIcon />}
            onClick={handleToday}
            variant="contained"
            sx={{
              background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
              color: 'white',
              px: 3,
              py: 1,
              borderRadius: 2,
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(77, 208, 225, 0.3)',
              '&:hover': {
                background: 'linear-gradient(45deg, #26A69A 30%, #4DD0E1 90%)',
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 20px rgba(77, 208, 225, 0.4)',
              },
            }}
          >
            Today
          </Button>
        </Box>

        <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={1} mb={1}>
          {weekDays.map((day, index) => (
            <Typography
              key={day}
              variant="subtitle2"
              align="center"
              sx={{
                py: 1.5,
                px: 1,
                fontWeight: 700,
                color: (index === 0 || index === 6) ? '#4DD0E1' : 'text.secondary',
                backgroundColor: (index === 0 || index === 6) ? 'rgba(77, 208, 225, 0.05)' : 'transparent',
                borderRadius: 1,
                fontSize: '0.8rem',
                letterSpacing: '0.5px',
              }}
            >
              {day}
            </Typography>
          ))}
        </Box>

        <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={2}>
          {renderCalendarDays()}
        </Box>
      </Paper>

      <Box textAlign="center" color="text.secondary">
        <Typography variant="body2">
          Click on any todo to edit it. Todos are shown on their due dates.
        </Typography>
      </Box>
    </Box>
  );
};

export default CalendarView;