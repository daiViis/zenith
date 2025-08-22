import api from './api';
import { Todo } from '../types';

export const getTodos = async (filters?: any) => {
  const params = new URLSearchParams();
  if (filters) {
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== '') {
        params.append(key, filters[key].toString());
      }
    });
  }
  
  const response = await api.get(`/todos?${params.toString()}`);
  return response.data;
};

export const createTodo = async (todoData: Partial<Todo>) => {
  const response = await api.post('/todos', todoData);
  return response.data;
};

export const updateTodo = async (id: string, updates: Partial<Todo>) => {
  const response = await api.put(`/todos/${id}`, updates);
  return response.data;
};

export const deleteTodo = async (id: string) => {
  const response = await api.delete(`/todos/${id}`);
  return response.data;
};

export const toggleComplete = async (id: string) => {
  const response = await api.patch(`/todos/${id}/toggle`);
  return response.data;
};

export const reorderTodos = async (todoIds: string[]) => {
  const response = await api.post('/todos/reorder', { todoIds });
  return response.data;
};