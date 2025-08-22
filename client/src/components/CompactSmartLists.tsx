import React, { useState } from 'react';
import {
  Paper,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  Badge,
  Tooltip,
  IconButton,
  Collapse,
  Typography,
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
  ChevronLeft as CollapseIcon,
  ChevronRight as ExpandIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { setFilter } from '../store/slices/todoSlice';

const CompactSmartLists: React.FC = () => {
  const dispatch = useAppDispatch();
  const { todos, filter } = useAppSelector((state) => state.todos || { todos: [], filter: {} });
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Smart list calculations - same logic as original
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayStart.getDate() + 1);
  
  const weekStart = new Date(todayStart);
  weekStart.setDate(todayStart.getDate() - todayStart.getDay());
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
    // Same logic as original SmartLists component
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
      icon: <AllTasksIcon fontSize="small" />,
      count: smartListCounts.all,
      color: '#666',
    },
    {
      id: 'today',
      label: 'Today',
      icon: <TodayIcon fontSize="small" />,
      count: smartListCounts.today,
      color: '#4DD0E1',
    },
    {
      id: 'thisWeek',
      label: 'This Week',
      icon: <ThisWeekIcon fontSize="small" />,
      count: smartListCounts.thisWeek,
      color: '#26A69A',
    },
    {
      id: 'overdue',
      label: 'Overdue',
      icon: <OverdueIcon fontSize="small" />,
      count: smartListCounts.overdue,
      color: '#f44336',
    },
    {
      id: 'noDueDate',
      label: 'No Due Date',
      icon: <NoDateIcon fontSize="small" />,
      count: smartListCounts.noDueDate,
      color: '#9E9E9E',
    },
    {
      id: 'highPriority',
      label: 'High Priority',
      icon: <HighPriorityIcon fontSize="small" />,
      count: smartListCounts.highPriority,
      color: '#1565C0',
    },
  ];

  const completedList = {
    id: 'completed',
    label: 'Completed',
    icon: <CompletedIcon fontSize="small" />,
    count: smartListCounts.completed,
    color: '#66BB6A',
  };

  return (
    <Paper 
      sx={{ 
        mb: 2, 
        width: isCollapsed ? 60 : 240,
        transition: 'width 0.3s ease',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Header */}
      <Box 
        display="flex" 
        alignItems="center" 
        justifyContent="space-between" 
        p={1.5}
        borderBottom="1px solid"
        borderColor="divider"
      >
        <Collapse in={!isCollapsed} orientation="horizontal">
          <Typography variant="subtitle2" fontWeight={600} color="text.primary">
            Smart Lists
          </Typography>
        </Collapse>
        <IconButton 
          size="small" 
          onClick={() => setIsCollapsed(!isCollapsed)}
          sx={{ ml: isCollapsed ? 0 : 1 }}
        >
          {isCollapsed ? <ExpandIcon fontSize="small" /> : <CollapseIcon fontSize="small" />}
        </IconButton>
      </Box>

      {/* Smart Lists */}
      <List dense sx={{ py: 0.5 }}>
        {smartLists.map((list) => (
          <ListItem key={list.id} disablePadding>
            <Tooltip 
              title={isCollapsed ? `${list.label} (${list.count})` : ''} 
              placement="right"
            >
              <ListItemButton
                onClick={() => handleSmartListClick(list.id)}
                selected={isActive(list.id)}
                sx={{
                  minHeight: 36,
                  px: isCollapsed ? 1 : 1.5,
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(77, 208, 225, 0.1)',
                    borderRight: '3px solid',
                    borderRightColor: list.color,
                    '& .MuiListItemIcon-root': {
                      color: list.color,
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                  },
                }}
              >
                <ListItemIcon 
                  sx={{ 
                    minWidth: isCollapsed ? 'auto' : 36,
                    color: isActive(list.id) ? list.color : 'text.secondary',
                    justifyContent: 'center',
                  }}
                >
                  <Badge 
                    badgeContent={list.count} 
                    color="primary"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.6rem',
                        minWidth: 16,
                        height: 16,
                        backgroundColor: list.color,
                      },
                    }}
                    invisible={isCollapsed && list.count === 0}
                  >
                    {list.icon}
                  </Badge>
                </ListItemIcon>
                <Collapse in={!isCollapsed} orientation="horizontal">
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {list.label}
                  </Typography>
                </Collapse>
              </ListItemButton>
            </Tooltip>
          </ListItem>
        ))}

        <Divider sx={{ my: 0.5 }} />

        {/* Completed List */}
        <ListItem disablePadding>
          <Tooltip 
            title={isCollapsed ? `${completedList.label} (${completedList.count})` : ''} 
            placement="right"
          >
            <ListItemButton
              onClick={() => handleSmartListClick('completed')}
              selected={isActive('completed')}
              sx={{
                minHeight: 36,
                px: isCollapsed ? 1 : 1.5,
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(77, 208, 225, 0.1)',
                  borderRight: '3px solid',
                  borderRightColor: completedList.color,
                  '& .MuiListItemIcon-root': {
                    color: completedList.color,
                  },
                },
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.04)',
                },
              }}
            >
              <ListItemIcon 
                sx={{ 
                  minWidth: isCollapsed ? 'auto' : 36,
                  color: isActive('completed') ? completedList.color : 'text.secondary',
                  justifyContent: 'center',
                }}
              >
                <Badge 
                  badgeContent={completedList.count} 
                  color="primary"
                  sx={{
                    '& .MuiBadge-badge': {
                      fontSize: '0.6rem',
                      minWidth: 16,
                      height: 16,
                      backgroundColor: completedList.color,
                    },
                  }}
                  invisible={isCollapsed && completedList.count === 0}
                >
                  {completedList.icon}
                </Badge>
              </ListItemIcon>
              <Collapse in={!isCollapsed} orientation="horizontal">
                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                  {completedList.label}
                </Typography>
              </Collapse>
            </ListItemButton>
          </Tooltip>
        </ListItem>
      </List>
    </Paper>
  );
};

export default CompactSmartLists;