import React from 'react';
import {
  Paper,
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
} from '@mui/material';
import {
  Today as TodayIcon,
  CalendarViewWeek as ThisWeekIcon,
  Error as OverdueIcon,
  Schedule as NoDateIcon,
  Star as HighPriorityIcon,
  CheckCircle as CompletedIcon,
  Assignment as AllTasksIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { setFilter } from '../store/slices/todoSlice';

const SmartLists: React.FC = () => {
  const dispatch = useAppDispatch();
  const { todos, filter } = useAppSelector((state) => state.todos || { todos: [], filter: {} });

  // Smart list calculations
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayStart.getDate() + 1);
  
  const weekStart = new Date(todayStart);
  weekStart.setDate(todayStart.getDate() - todayStart.getDay()); // Start of week (Sunday)
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  const smartListCounts = {
    all: todos.length,
    today: todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate >= todayStart && dueDate < todayEnd && !todo.completed;
    }).length,
    thisWeek: todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate >= weekStart && dueDate < weekEnd && !todo.completed;
    }).length,
    overdue: todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate < todayStart && !todo.completed;
    }).length,
    noDueDate: todos.filter(todo => !todo.dueDate && !todo.completed).length,
    highPriority: todos.filter(todo => todo.priority === 'high' && !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length,
  };

  const handleSmartListClick = (listType: string) => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - todayStart.getDay());

    switch (listType) {
      case 'all':
        dispatch(setFilter({}));
        break;
      case 'today':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'today'
        } as any));
        break;
      case 'thisWeek':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'thisWeek'
        } as any));
        break;
      case 'overdue':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'overdue'
        } as any));
        break;
      case 'noDueDate':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'noDueDate'
        } as any));
        break;
      case 'highPriority':
        dispatch(setFilter({ 
          priority: 'high',
          completed: false 
        }));
        break;
      case 'completed':
        dispatch(setFilter({ completed: true }));
        break;
      default:
        dispatch(setFilter({}));
    }
  };

  const isActive = (listType: string) => {
    const filterAny = filter as any;
    switch (listType) {
      case 'all':
        return Object.keys(filter).length === 0;
      case 'today':
        return filterAny.smartList === 'today';
      case 'thisWeek':
        return filterAny.smartList === 'thisWeek';
      case 'overdue':
        return filterAny.smartList === 'overdue';
      case 'noDueDate':
        return filterAny.smartList === 'noDueDate';
      case 'highPriority':
        return filter.priority === 'high' && filter.completed === false;
      case 'completed':
        return filter.completed === true && !filterAny.smartList;
      default:
        return false;
    }
  };

  const smartLists = [
    {
      id: 'all',
      label: 'All Tasks',
      icon: <AllTasksIcon />,
      count: smartListCounts.all,
      color: 'default',
    },
    {
      id: 'today',
      label: 'Today',
      icon: <TodayIcon />,
      count: smartListCounts.today,
      color: '#4DD0E1',
    },
    {
      id: 'thisWeek',
      label: 'This Week',
      icon: <ThisWeekIcon />,
      count: smartListCounts.thisWeek,
      color: '#26A69A',
    },
    {
      id: 'overdue',
      label: 'Overdue',
      icon: <OverdueIcon />,
      count: smartListCounts.overdue,
      color: '#f44336',
    },
    {
      id: 'noDueDate',
      label: 'No Due Date',
      icon: <NoDateIcon />,
      count: smartListCounts.noDueDate,
      color: '#9E9E9E',
    },
    {
      id: 'highPriority',
      label: 'High Priority',
      icon: <HighPriorityIcon />,
      count: smartListCounts.highPriority,
      color: '#1565C0',
    },
  ];

  const completedList = {
    id: 'completed',
    label: 'Completed',
    icon: <CompletedIcon />,
    count: smartListCounts.completed,
    color: '#66BB6A',
  };

  return (
    <Paper sx={{ mb: 2 }}>
      <Box p={2}>
        <Typography variant="h6" gutterBottom>
          Smart Lists
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Quick access to your most important todos
        </Typography>
      </Box>

      <List dense>
        {smartLists.map((list) => (
          <ListItem key={list.id} disablePadding>
            <ListItemButton
              onClick={() => handleSmartListClick(list.id)}
              selected={isActive(list.id)}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'action.selected',
                  borderRight: '3px solid',
                  borderRightColor: list.color,
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: list.color }}>
                {list.icon}
              </ListItemIcon>
              <ListItemText 
                primary={list.label}
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: '0.875rem',
                  },
                }}
              />
              <Chip
                label={list.count}
                size="small"
                sx={{
                  minWidth: 32,
                  height: 20,
                  bgcolor: isActive(list.id) ? list.color : 'action.hover',
                  color: isActive(list.id) ? 'white' : 'text.secondary',
                  fontSize: '0.75rem',
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}

        <Divider sx={{ my: 1 }} />
        
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => handleSmartListClick('completed')}
            selected={isActive('completed')}
            sx={{
              '&.Mui-selected': {
                backgroundColor: 'action.selected',
                borderRight: '3px solid',
                borderRightColor: completedList.color,
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: completedList.color }}>
              {completedList.icon}
            </ListItemIcon>
            <ListItemText 
              primary={completedList.label}
              sx={{
                '& .MuiListItemText-primary': {
                  fontSize: '0.875rem',
                },
              }}
            />
            <Chip
              label={completedList.count}
              size="small"
              sx={{
                minWidth: 32,
                height: 20,
                bgcolor: isActive('completed') ? completedList.color : 'action.hover',
                color: isActive('completed') ? 'white' : 'text.secondary',
                fontSize: '0.75rem',
              }}
            />
          </ListItemButton>
        </ListItem>
      </List>
    </Paper>
  );
};

export default SmartLists;