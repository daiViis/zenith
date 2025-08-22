import { Todo } from '../types';

export interface FilterOptions {
  category?: string;
  priority?: string;
  completed?: boolean;
  search?: string;
  smartList?: 'today' | 'thisWeek' | 'overdue' | 'noDueDate';
}

export interface SortOptions {
  field: 'title' | 'priority' | 'dueDate' | 'createdAt' | 'manual';
  direction: 'asc' | 'desc';
}

export interface GroupingOptions {
  enabled: boolean;
  field: 'none' | 'priority' | 'status' | 'dueDate' | 'category';
}

export const getFilteredTodos = (todos: Todo[], filter: FilterOptions): Todo[] => {
  return todos.filter(todo => {
    // Completed filter
    if (filter.completed !== undefined && todo.completed !== filter.completed) {
      return false;
    }

    // Priority filter
    if (filter.priority && todo.priority !== filter.priority) {
      return false;
    }

    // Category filter
    if (filter.category && todo.category !== filter.category) {
      return false;
    }

    // Search term filter
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      const matchesTitle = todo.title.toLowerCase().includes(searchLower);
      const matchesDescription = todo.description?.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesDescription) {
        return false;
      }
    }

    // Smart list filters
    if (filter.smartList) {
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const todayEnd = new Date(todayStart);
      todayEnd.setDate(todayStart.getDate() + 1);
      
      const weekStart = new Date(todayStart);
      weekStart.setDate(todayStart.getDate() - todayStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);

      switch (filter.smartList) {
        case 'today':
          if (!todo.dueDate) return false;
          const dueDate = new Date(todo.dueDate);
          return dueDate >= todayStart && dueDate < todayEnd;
        
        case 'thisWeek':
          if (!todo.dueDate) return false;
          const weekDueDate = new Date(todo.dueDate);
          return weekDueDate >= weekStart && weekDueDate < weekEnd;
        
        case 'overdue':
          if (!todo.dueDate) return false;
          const overdueDate = new Date(todo.dueDate);
          return overdueDate < todayStart;
        
        case 'noDueDate':
          return !todo.dueDate;
      }
    }

    return true;
  });
};

export const sortTodos = (todos: Todo[], sortOptions: SortOptions): Todo[] => {
  const sorted = [...todos].sort((a, b) => {
    let comparison = 0;

    switch (sortOptions.field) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
        break;
      
      case 'dueDate':
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) comparison = 1;
        else if (!b.dueDate) comparison = -1;
        else comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        break;
      
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      
      case 'manual':
        comparison = (a.position || 0) - (b.position || 0);
        break;
    }

    return sortOptions.direction === 'desc' ? -comparison : comparison;
  });

  return sorted;
};

export const groupTodos = (todos: Todo[], groupingOptions: GroupingOptions): Record<string, Todo[]> => {
  if (!groupingOptions.enabled || groupingOptions.field === 'none') {
    return { 'All Todos': todos };
  }

  const groups: Record<string, Todo[]> = {};

  todos.forEach(todo => {
    let groupKey = '';

    switch (groupingOptions.field) {
      case 'priority':
        groupKey = `${todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)} Priority`;
        break;
      
      case 'status':
        groupKey = todo.completed ? 'Completed' : 'In Progress';
        break;
      
      case 'dueDate':
        if (!todo.dueDate) {
          groupKey = 'No Due Date';
        } else {
          const today = new Date();
          const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
          const dueDate = new Date(todo.dueDate);
          
          if (dueDate < todayStart) {
            groupKey = 'Overdue';
          } else if (dueDate.toDateString() === today.toDateString()) {
            groupKey = 'Today';
          } else if (dueDate <= new Date(todayStart.getTime() + 7 * 24 * 60 * 60 * 1000)) {
            groupKey = 'This Week';
          } else if (dueDate <= new Date(todayStart.getTime() + 30 * 24 * 60 * 60 * 1000)) {
            groupKey = 'This Month';
          } else {
            groupKey = 'Later';
          }
        }
        break;
      
      case 'category':
        // For now, we'll use a placeholder category system
        // This could be extended to use tags or categories from the todo
        groupKey = todo.priority === 'high' ? 'Urgent Tasks' : 
                  todo.priority === 'medium' ? 'Regular Tasks' : 'Low Priority Tasks';
        break;
      
      default:
        groupKey = 'Ungrouped';
    }

    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(todo);
  });

  return groups;
};

export const getGroupOrder = (groupingField: GroupingOptions['field']): string[] => {
  switch (groupingField) {
    case 'priority':
      return ['High Priority', 'Medium Priority', 'Low Priority'];
    
    case 'status':
      return ['In Progress', 'Completed'];
    
    case 'dueDate':
      return ['Overdue', 'Today', 'This Week', 'This Month', 'Later', 'No Due Date'];
    
    case 'category':
      return ['Urgent Tasks', 'Regular Tasks', 'Low Priority Tasks'];
    
    default:
      return [];
  }
};