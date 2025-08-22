import { useEffect, useCallback } from 'react';
import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';
import { setFilter } from '../store/slices/todoSlice';

interface KeyboardShortcutsOptions {
  onNewTodo: () => void;
  onQuickAdd: () => void;
  onToggleView: () => void;
  onFocusSearch: () => void;
  onShowHelp: () => void;
}

export const useKeyboardShortcuts = ({
  onNewTodo,
  onQuickAdd,
  onToggleView,
  onFocusSearch,
  onShowHelp,
}: KeyboardShortcutsOptions) => {
  const dispatch = useAppDispatch();
  const { filter } = useAppSelector((state) => state.todos);

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true'
      ) {
        // Allow Escape to blur input fields
        if (event.key === 'Escape') {
          target.blur();
        }
        return;
      }

      // Prevent default behavior for our shortcuts
      const shortcutKeys = ['n', 'q', 'f', 'v', '?', '1', '2', '3', 'a', 't', 'w', 'o', 'h', 'c'];
      if (shortcutKeys.includes(event.key.toLowerCase())) {
        event.preventDefault();
      }

      switch (event.key.toLowerCase()) {
        // Navigation and Actions
        case 'n':
          onNewTodo();
          break;
        case 'q':
          onQuickAdd();
          break;
        case 'f':
          onFocusSearch();
          break;
        case 'v':
          onToggleView();
          break;
        case '?':
          onShowHelp();
          break;

        // View Shortcuts
        case '1':
          onToggleView(); // Switch to List view
          break;
        case '2':
          onToggleView(); // Switch to Board view  
          break;
        case '3':
          onToggleView(); // Switch to Calendar view
          break;

        // Smart Lists
        case 'a':
          dispatch(setFilter({})); // All tasks
          break;
        case 't':
          dispatch(setFilter({ 
            completed: false,
            smartList: 'today'
          } as any));
          break;
        case 'w':
          dispatch(setFilter({ 
            completed: false,
            smartList: 'thisWeek'
          } as any));
          break;
        case 'o':
          dispatch(setFilter({ 
            completed: false,
            smartList: 'overdue'
          } as any));
          break;
        case 'h':
          dispatch(setFilter({ 
            priority: 'high',
            completed: false 
          }));
          break;
        case 'c':
          dispatch(setFilter({ completed: true }));
          break;

        default:
          break;
      }
    },
    [dispatch, onNewTodo, onQuickAdd, onToggleView, onFocusSearch, onShowHelp]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleKeyPress]);
};

export const KEYBOARD_SHORTCUTS = [
  { key: 'N', description: 'Create new todo' },
  { key: 'Q', description: 'Quick add with natural language' },
  { key: 'F', description: 'Focus search' },
  { key: 'V', description: 'Toggle view' },
  { key: '1', description: 'Switch to List view' },
  { key: '2', description: 'Switch to Board view' },
  { key: '3', description: 'Switch to Calendar view' },
  { key: 'A', description: 'Show all tasks' },
  { key: 'T', description: 'Show today\'s tasks' },
  { key: 'W', description: 'Show this week\'s tasks' },
  { key: 'O', description: 'Show overdue tasks' },
  { key: 'H', description: 'Show high priority tasks' },
  { key: 'C', description: 'Show completed tasks' },
  { key: '?', description: 'Show keyboard shortcuts' },
  { key: 'Esc', description: 'Close dialogs / blur input' },
];