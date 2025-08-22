import { Todo } from '../types';
import { SortOptions } from '../components/SortingControls';

export const getPriorityValue = (priority: 'low' | 'medium' | 'high'): number => {
  switch (priority) {
    case 'high': return 3;
    case 'medium': return 2;
    case 'low': return 1;
    default: return 0;
  }
};

export const sortTodos = (todos: Todo[], sortOptions: SortOptions): Todo[] => {
  if (sortOptions.field === 'manual') {
    // Sort by position field (manual order)
    return [...todos].sort((a, b) => {
      const posA = a.position || 0;
      const posB = b.position || 0;
      return posA - posB;
    });
  }

  const sorted = [...todos].sort((a, b) => {
    let comparison = 0;

    switch (sortOptions.field) {
      case 'title':
        comparison = a.title.toLowerCase().localeCompare(b.title.toLowerCase());
        break;

      case 'priority':
        comparison = getPriorityValue(b.priority) - getPriorityValue(a.priority);
        break;

      case 'dueDate':
        // Handle todos without due dates - put them at the end
        if (!a.dueDate && !b.dueDate) comparison = 0;
        else if (!a.dueDate) comparison = 1;
        else if (!b.dueDate) comparison = -1;
        else {
          const dateA = new Date(a.dueDate).getTime();
          const dateB = new Date(b.dueDate).getTime();
          comparison = dateA - dateB;
        }
        break;

      case 'createdAt':
        const createdA = new Date(a.createdAt).getTime();
        const createdB = new Date(b.createdAt).getTime();
        comparison = createdB - createdA; // Newest first by default
        break;

      default:
        comparison = 0; // No sorting
    }

    // Apply direction (reverse if desc)
    return sortOptions.direction === 'desc' ? -comparison : comparison;
  });

  return sorted;
};

export const getNextSortDirection = (currentDirection: 'asc' | 'desc'): 'asc' | 'desc' => {
  return currentDirection === 'asc' ? 'desc' : 'asc';
};

export const getDefaultSortDirection = (field: SortOptions['field']): 'asc' | 'desc' => {
  switch (field) {
    case 'title': return 'asc'; // A-Z by default
    case 'priority': return 'desc'; // High to Low by default
    case 'dueDate': return 'asc'; // Earliest due dates first
    case 'createdAt': return 'desc'; // Newest first
    case 'manual': return 'asc';
    default: return 'asc';
  }
};