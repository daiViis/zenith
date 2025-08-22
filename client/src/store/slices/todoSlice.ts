import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { TodoState, Todo } from '../../types';
import * as todoService from '../../services/todoService';
import * as localStorageUtils from '../../utils/localStorageUtils';
import { RootState } from '../index';

const initialState: TodoState = {
  todos: [],
  categories: [],
  loading: false,
  error: null,
  filter: {},
  sortOptions: {
    field: 'manual',
    direction: 'asc',
  },
  groupingOptions: {
    enabled: false,
    field: 'none',
  },
  selectedTodos: [],
  bulkOperationMode: false,
};

export const fetchTodos = createAsyncThunk(
  'todos/fetchTodos',
  async (filters: any = {}, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Return local todos for guest users
        return localStorageUtils.getLocalTodos();
      }
      
      const response = await todoService.getTodos(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch todos');
    }
  }
);

export const createTodo = createAsyncThunk(
  'todos/createTodo',
  async (todoData: Partial<Todo>, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Create local todo for guest users
        const newTodo = localStorageUtils.addLocalTodo(todoData as Omit<Todo, '_id'>);
        return newTodo;
      }
      
      const response = await todoService.createTodo(todoData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create todo');
    }
  }
);

export const updateTodo = createAsyncThunk(
  'todos/updateTodo',
  async ({ id, updates }: { id: string; updates: Partial<Todo> }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Update local todo for guest users
        const updatedTodo = localStorageUtils.updateLocalTodo(id, updates);
        if (!updatedTodo) {
          return rejectWithValue('Todo not found');
        }
        return updatedTodo;
      }
      
      const response = await todoService.updateTodo(id, updates);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update todo');
    }
  }
);

export const deleteTodo = createAsyncThunk(
  'todos/deleteTodo',
  async (id: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Delete local todo for guest users
        const success = localStorageUtils.deleteLocalTodo(id);
        if (!success) {
          return rejectWithValue('Todo not found');
        }
        return id;
      }
      
      await todoService.deleteTodo(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete todo');
    }
  }
);

export const toggleTodo = createAsyncThunk(
  'todos/toggleTodo',
  async (id: string, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Toggle local todo for guest users
        const updatedTodo = localStorageUtils.toggleLocalTodo(id);
        if (!updatedTodo) {
          return rejectWithValue('Todo not found');
        }
        return updatedTodo;
      }
      
      const response = await todoService.toggleComplete(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle todo');
    }
  }
);

export const reorderTodos = createAsyncThunk(
  'todos/reorderTodos',
  async (todoIds: string[], { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Reorder local todos for guest users
        localStorageUtils.reorderLocalTodos(todoIds);
        return todoIds;
      }
      
      await todoService.reorderTodos(todoIds);
      return todoIds;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reorder todos');
    }
  }
);

export const updateSubtasks = createAsyncThunk(
  'todos/updateSubtasks',
  async ({ id, subtasks }: { id: string; subtasks: any[] }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Update local todo subtasks for guest users
        const updatedTodo = localStorageUtils.updateLocalTodo(id, { subtasks });
        if (!updatedTodo) {
          return rejectWithValue('Todo not found');
        }
        return updatedTodo;
      }
      
      const response = await todoService.updateTodo(id, { subtasks });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update subtasks');
    }
  }
);

export const bulkDeleteTodos = createAsyncThunk(
  'todos/bulkDeleteTodos',
  async (todoIds: string[], { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Delete local todos for guest users
        todoIds.forEach(id => {
          localStorageUtils.deleteLocalTodo(id);
        });
        return todoIds;
      }
      
      // For authenticated users, make bulk delete API call
      await Promise.all(todoIds.map(id => todoService.deleteTodo(id)));
      return todoIds;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete todos');
    }
  }
);

export const bulkToggleTodos = createAsyncThunk(
  'todos/bulkToggleTodos',
  async ({ todoIds, completed }: { todoIds: string[]; completed: boolean }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Toggle local todos for guest users
        const updatedTodos = todoIds.map(id => {
          return localStorageUtils.updateLocalTodo(id, { completed });
        }).filter(Boolean);
        return updatedTodos;
      }
      
      // For authenticated users, make bulk toggle API call
      const updatedTodos = await Promise.all(
        todoIds.map(id => todoService.updateTodo(id, { completed }))
      );
      return updatedTodos;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle todos');
    }
  }
);

export const bulkUpdatePriority = createAsyncThunk(
  'todos/bulkUpdatePriority',
  async ({ todoIds, priority }: { todoIds: string[]; priority: 'low' | 'medium' | 'high' }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as RootState;
      const isAuthenticated = state.auth.isAuthenticated;
      
      if (!isAuthenticated) {
        // Update local todos for guest users
        const updatedTodos = todoIds.map(id => {
          return localStorageUtils.updateLocalTodo(id, { priority });
        }).filter(Boolean);
        return updatedTodos;
      }
      
      // For authenticated users, make bulk update API call
      const updatedTodos = await Promise.all(
        todoIds.map(id => todoService.updateTodo(id, { priority }))
      );
      return updatedTodos;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update todo priorities');
    }
  }
);

const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<Partial<TodoState['filter']>>) => {
      state.filter = action.payload;
    },
    setSortOptions: (state, action: PayloadAction<TodoState['sortOptions']>) => {
      state.sortOptions = action.payload;
    },
    setGroupingOptions: (state, action: PayloadAction<TodoState['groupingOptions']>) => {
      state.groupingOptions = action.payload;
    },
    setBulkOperationMode: (state, action: PayloadAction<boolean>) => {
      state.bulkOperationMode = action.payload;
      if (!action.payload) {
        state.selectedTodos = [];
      }
    },
    toggleTodoSelection: (state, action: PayloadAction<string>) => {
      const todoId = action.payload;
      const index = state.selectedTodos.indexOf(todoId);
      if (index > -1) {
        state.selectedTodos.splice(index, 1);
      } else {
        state.selectedTodos.push(todoId);
      }
    },
    selectAllTodos: (state, action: PayloadAction<string[]>) => {
      state.selectedTodos = action.payload;
    },
    clearSelectedTodos: (state) => {
      state.selectedTodos = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    clearTodos: (state) => {
      state.todos = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.todos = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createTodo.fulfilled, (state, action) => {
        state.todos.push(action.payload);
      })
      .addCase(updateTodo.fulfilled, (state, action) => {
        const index = state.todos.findIndex(todo => todo._id === action.payload._id);
        if (index !== -1) {
          state.todos[index] = action.payload;
        }
      })
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.todos = state.todos.filter(todo => todo._id !== action.payload);
      })
      .addCase(toggleTodo.fulfilled, (state, action) => {
        const index = state.todos.findIndex(todo => todo._id === action.payload._id);
        if (index !== -1) {
          state.todos[index] = action.payload;
        }
      })
      .addCase(reorderTodos.fulfilled, (state, action) => {
        const todoIds = action.payload;
        state.todos.sort((a, b) => todoIds.indexOf(a._id) - todoIds.indexOf(b._id));
      })
      .addCase(updateSubtasks.fulfilled, (state, action) => {
        const index = state.todos.findIndex(todo => todo._id === action.payload._id);
        if (index !== -1) {
          state.todos[index] = action.payload;
        }
      })
      .addCase(bulkDeleteTodos.fulfilled, (state, action) => {
        const deletedIds = action.payload;
        state.todos = state.todos.filter(todo => !deletedIds.includes(todo._id));
        state.selectedTodos = [];
        state.bulkOperationMode = false;
      })
      .addCase(bulkToggleTodos.fulfilled, (state, action) => {
        const updatedTodos = action.payload;
        updatedTodos.forEach(updatedTodo => {
          const index = state.todos.findIndex(todo => todo._id === updatedTodo._id);
          if (index !== -1) {
            state.todos[index] = updatedTodo;
          }
        });
        state.selectedTodos = [];
        state.bulkOperationMode = false;
      })
      .addCase(bulkUpdatePriority.fulfilled, (state, action) => {
        const updatedTodos = action.payload;
        updatedTodos.forEach(updatedTodo => {
          const index = state.todos.findIndex(todo => todo._id === updatedTodo._id);
          if (index !== -1) {
            state.todos[index] = updatedTodo;
          }
        });
        state.selectedTodos = [];
        state.bulkOperationMode = false;
      });
  },
});

export const { 
  setFilter, 
  setSortOptions, 
  setGroupingOptions, 
  setBulkOperationMode,
  toggleTodoSelection,
  selectAllTodos,
  clearSelectedTodos,
  clearError, 
  clearTodos 
} = todoSlice.actions;
export default todoSlice.reducer;