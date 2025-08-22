import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  List,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { Todo } from '../types';
import DraggableTodoItem from './DraggableTodoItem';
import { groupTodos, getGroupOrder, GroupingOptions } from '../utils/todoUtils';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { reorderTodos } from '../store/slices/todoSlice';

interface GroupedTodoListProps {
  todos: Todo[];
  groupingOptions: GroupingOptions;
  onEditTodo: (todo: Todo) => void;
}

const GroupedTodoList: React.FC<GroupedTodoListProps> = ({
  todos,
  groupingOptions,
  onEditTodo,
}) => {
  const dispatch = useAppDispatch();
  const [localGroupedTodos, setLocalGroupedTodos] = useState<Record<string, Todo[]>>({});
  
  const groupedTodos = groupTodos(todos, groupingOptions);
  const groupOrder = getGroupOrder(groupingOptions.field);

  // Sync local state with props
  React.useEffect(() => {
    setLocalGroupedTodos(groupedTodos);
  }, [groupedTodos]);

  // Handle moving todos within a group
  const handleMoveTodo = useCallback(async (groupName: string, dragIndex: number, dropIndex: number) => {
    const groupTodos = localGroupedTodos[groupName];
    if (!groupTodos) return;

    const originalGroupedTodos = { ...localGroupedTodos };
    const draggedTodo = groupTodos[dragIndex];
    const newGroupTodos = [...groupTodos];
    newGroupTodos.splice(dragIndex, 1);
    newGroupTodos.splice(dropIndex, 0, draggedTodo);

    const newLocalGroupedTodos = {
      ...localGroupedTodos,
      [groupName]: newGroupTodos,
    };
    
    // Optimistic update
    setLocalGroupedTodos(newLocalGroupedTodos);

    // Create a flattened list maintaining group order for reorder dispatch
    const allTodos: Todo[] = [];
    Object.keys(newLocalGroupedTodos).forEach(group => {
      allTodos.push(...newLocalGroupedTodos[group]);
    });
    
    const todoIds = allTodos.map(todo => todo._id);
    
    try {
      await dispatch(reorderTodos(todoIds)).unwrap();
    } catch (error) {
      // Revert optimistic update on error
      console.error('Failed to reorder todos:', error);
      setLocalGroupedTodos(originalGroupedTodos);
    }
  }, [localGroupedTodos, dispatch]);

  const getGroupColor = (groupName: string, field: GroupingOptions['field']): string => {
    switch (field) {
      case 'priority':
        if (groupName.includes('High')) return '#f44336';
        if (groupName.includes('Medium')) return '#ff9800';
        if (groupName.includes('Low')) return '#4caf50';
        break;
      
      case 'status':
        if (groupName === 'Completed') return '#66BB6A';
        if (groupName === 'In Progress') return '#4DD0E1';
        break;
      
      case 'dueDate':
        if (groupName === 'Overdue') return '#f44336';
        if (groupName === 'Today') return '#ff9800';
        if (groupName === 'This Week') return '#4DD0E1';
        if (groupName === 'This Month') return '#26A69A';
        if (groupName === 'Later') return '#9E9E9E';
        if (groupName === 'No Due Date') return '#9E9E9E';
        break;
    }
    return '#4DD0E1';
  };

  // Sort groups according to the predefined order, with unknown groups at the end
  const sortedGroupNames = Object.keys(groupedTodos).sort((a, b) => {
    const aIndex = groupOrder.indexOf(a);
    const bIndex = groupOrder.indexOf(b);
    
    if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    
    return aIndex - bIndex;
  });

  if (!groupingOptions.enabled || groupingOptions.field === 'none') {
    return (
      <List>
        {todos.map((todo, index) => (
          <DraggableTodoItem
            key={todo._id}
            todo={todo}
            index={index}
            onEdit={onEditTodo}
            onMove={(dragIndex, dropIndex) => {
              // For ungrouped list, use a simple reorder
              const newTodos = [...todos];
              const draggedTodo = newTodos[dragIndex];
              newTodos.splice(dragIndex, 1);
              newTodos.splice(dropIndex, 0, draggedTodo);
              
              const todoIds = newTodos.map(t => t._id);
              dispatch(reorderTodos(todoIds));
            }}
            sourceView="list"
          />
        ))}
      </List>
    );
  }

  return (
    <Box>
      {sortedGroupNames.map((groupName) => {
        const groupTodos = localGroupedTodos[groupName] || [];
        const groupColor = getGroupColor(groupName, groupingOptions.field);
        
        return (
          <Accordion
            key={groupName}
            defaultExpanded
            sx={{
              mb: 1,
              '&:before': {
                display: 'none',
              },
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                bgcolor: 'background.paper',
                borderLeft: `4px solid ${groupColor}`,
                '&:hover': {
                  bgcolor: 'action.hover',
                },
              }}
            >
              <Box display="flex" alignItems="center" gap={2} width="100%">
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: groupColor,
                  }}
                >
                  {groupName}
                </Typography>
                <Chip
                  label={groupTodos.length}
                  size="small"
                  sx={{
                    bgcolor: groupColor,
                    color: 'white',
                    fontWeight: 'bold',
                  }}
                />
              </Box>
            </AccordionSummary>
            
            <AccordionDetails sx={{ p: 0 }}>
              {groupTodos.length === 0 ? (
                <Box p={2} textAlign="center">
                  <Typography variant="body2" color="text.secondary">
                    No todos in this group
                  </Typography>
                </Box>
              ) : (
                <List>
                  {groupTodos.map((todo, index) => (
                    <DraggableTodoItem
                      key={todo._id}
                      todo={todo}
                      index={index}
                      onEdit={onEditTodo}
                      onMove={(dragIndex, dropIndex) => handleMoveTodo(groupName, dragIndex, dropIndex)}
                      sourceView="list"
                    />
                  ))}
                </List>
              )}
            </AccordionDetails>
          </Accordion>
        );
      })}
      
      {sortedGroupNames.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="body1" color="text.secondary">
            No todos to display
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default GroupedTodoList;