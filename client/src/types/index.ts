export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Todo {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  category: string;
  tags: string[];
  user: string;
  position: number;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  title: string;
  completed: boolean;
}

export interface Category {
  _id: string;
  name: string;
  color: string;
  user: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
}

export interface TodoState {
  todos: Todo[];
  categories: Category[];
  loading: boolean;
  error: string | null;
  filter: {
    category?: string;
    priority?: string;
    completed?: boolean;
    search?: string;
    smartList?: 'today' | 'thisWeek' | 'overdue' | 'noDueDate';
  };
  sortOptions: {
    field: 'title' | 'priority' | 'dueDate' | 'createdAt' | 'manual';
    direction: 'asc' | 'desc';
  };
  groupingOptions: {
    enabled: boolean;
    field: 'none' | 'priority' | 'status' | 'dueDate' | 'category';
  };
  selectedTodos: string[];
  bulkOperationMode: boolean;
}