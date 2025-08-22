import { Todo } from '../types';

const LOCAL_TODOS_KEY = 'zenith-local-todos';

export const getLocalTodos = (): Todo[] => {
  try {
    const stored = localStorage.getItem(LOCAL_TODOS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading local todos:', error);
    return [];
  }
};

export const saveLocalTodos = (todos: Todo[]): void => {
  try {
    localStorage.setItem(LOCAL_TODOS_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('Error saving local todos:', error);
  }
};

export const addLocalTodo = (todo: Omit<Todo, '_id'>): Todo => {
  const newTodo: Todo = {
    ...todo,
    _id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    user: 'guest',
    position: 0,
    subtasks: todo.subtasks || []
  };

  const todos = getLocalTodos();
  const updatedTodos = [newTodo, ...todos];
  saveLocalTodos(updatedTodos);
  return newTodo;
};

export const updateLocalTodo = (id: string, updates: Partial<Todo>): Todo | null => {
  const todos = getLocalTodos();
  const index = todos.findIndex(todo => todo._id === id);
  
  if (index === -1) return null;
  
  const updatedTodo = {
    ...todos[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  todos[index] = updatedTodo;
  saveLocalTodos(todos);
  return updatedTodo;
};

export const deleteLocalTodo = (id: string): boolean => {
  const todos = getLocalTodos();
  const filteredTodos = todos.filter(todo => todo._id !== id);
  
  if (filteredTodos.length === todos.length) return false;
  
  saveLocalTodos(filteredTodos);
  return true;
};

export const toggleLocalTodo = (id: string): Todo | null => {
  const todos = getLocalTodos();
  const todo = todos.find(t => t._id === id);
  
  if (!todo) return null;
  
  return updateLocalTodo(id, { completed: !todo.completed });
};

export const reorderLocalTodos = (todoIds: string[]): void => {
  const todos = getLocalTodos();
  const reorderedTodos = todoIds.map((id, index) => {
    const todo = todos.find(t => t._id === id);
    return todo ? { ...todo, position: index } : null;
  }).filter(Boolean) as Todo[];
  
  saveLocalTodos(reorderedTodos);
};

export const clearLocalTodos = (): void => {
  localStorage.removeItem(LOCAL_TODOS_KEY);
};