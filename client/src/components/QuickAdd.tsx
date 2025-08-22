import React, { useState, useEffect } from 'react';
import {
  Paper,
  TextField,
  Box,
  Typography,
  Chip,
  IconButton,
  Button,
  Fade,
  Card,
  CardContent,
} from '@mui/material';
import {
  Send as SendIcon,
  Close as CloseIcon,
  Schedule as ScheduleIcon,
  Flag as FlagIcon,
  LocalOffer as TagIcon,
  Lightbulb as LightbulbIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { createTodo } from '../store/slices/todoSlice';
import { parseNaturalLanguage, ParsedTodo } from '../utils/naturalLanguageParser';

interface QuickAddProps {
  open: boolean;
  onClose: () => void;
}

const QuickAdd: React.FC<QuickAddProps> = ({ open, onClose }) => {
  const dispatch = useAppDispatch();
  const [input, setInput] = useState('');
  const [parsedTodo, setParsedTodo] = useState<ParsedTodo | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (input.trim()) {
      const parsed = parseNaturalLanguage(input);
      setParsedTodo(parsed);
      setShowPreview(true);
    } else {
      setParsedTodo(null);
      setShowPreview(false);
    }
  }, [input]);

  const handleSubmit = async () => {
    if (!parsedTodo || !parsedTodo.title.trim()) return;

    const todoData = {
      title: parsedTodo.title,
      description: parsedTodo.description || '',
      priority: parsedTodo.priority,
      dueDate: parsedTodo.dueDate || undefined,
      tags: parsedTodo.tags,
      completed: false,
      category: 'General',
      subtasks: [],
      position: Date.now(),
    };

    await dispatch(createTodo(todoData));
    setInput('');
    setParsedTodo(null);
    setShowPreview(false);
    onClose();
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    } else if (event.key === 'Escape') {
      onClose();
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#f44336';
      case 'medium': return '#ff9800';
      case 'low': return '#4caf50';
      default: return '#9e9e9e';
    }
  };

  const formatDueDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
    if (diffDays < -1 && diffDays >= -7) return `${Math.abs(diffDays)} days ago`;
    
    return date.toLocaleDateString();
  };

  const examples = [
    "Meeting with John tomorrow at 2pm high priority",
    "Buy groceries today #shopping",
    "Call mom this weekend low priority", 
    "Project deadline Friday 5pm urgent",
    "Review documents next week @work"
  ];

  if (!open) return null;

  return (
    <Paper
      sx={{
        position: 'fixed',
        top: '20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '90%',
        maxWidth: 600,
        zIndex: 1300,
        background: 'linear-gradient(135deg, rgba(77, 208, 225, 0.95), rgba(38, 166, 154, 0.95))',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: 3,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      }}
    >
      <Box p={3}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <LightbulbIcon sx={{ color: 'white' }} />
            <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
              Quick Add Todo
            </Typography>
          </Box>
          <IconButton onClick={onClose} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <TextField
          fullWidth
          variant="outlined"
          placeholder="Try: 'Meeting with John tomorrow at 2pm high priority' or 'Buy groceries today #shopping'"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          autoFocus
          multiline
          rows={2}
          sx={{
            mb: 2,
            '& .MuiOutlinedInput-root': {
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              color: 'black',
              '& fieldset': {
                borderColor: 'rgba(255, 255, 255, 0.3)',
              },
              '&:hover fieldset': {
                borderColor: 'rgba(255, 255, 255, 0.5)',
              },
              '&.Mui-focused fieldset': {
                borderColor: 'white',
              },
            },
          }}
          InputProps={{
            endAdornment: (
              <IconButton
                onClick={handleSubmit}
                disabled={!parsedTodo?.title.trim()}
                sx={{
                  color: parsedTodo?.title.trim() ? 'primary.main' : 'disabled',
                }}
              >
                <SendIcon />
              </IconButton>
            ),
          }}
        />

        <Fade in={showPreview && parsedTodo !== null}>
          <Card
            sx={{
              mb: 2,
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(5px)',
            }}
          >
            <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="subtitle2" sx={{ color: 'white', mb: 1, opacity: 0.8 }}>
                Preview:
              </Typography>
              
              {parsedTodo && (
                <Box>
                  <Typography variant="h6" sx={{ color: 'white', mb: 1, fontWeight: 500 }}>
                    {parsedTodo.title}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                    <Chip
                      icon={<FlagIcon />}
                      label={`${parsedTodo.priority} priority`}
                      size="small"
                      sx={{
                        bgcolor: getPriorityColor(parsedTodo.priority),
                        color: 'white',
                        fontWeight: 'bold',
                      }}
                    />
                    
                    {parsedTodo.dueDate && (
                      <Chip
                        icon={<ScheduleIcon />}
                        label={formatDueDate(parsedTodo.dueDate)}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.2)',
                          color: 'white',
                        }}
                      />
                    )}
                    
                    {parsedTodo.tags.map((tag, index) => (
                      <Chip
                        key={index}
                        icon={<TagIcon />}
                        label={tag}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.2)',
                          color: 'white',
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Fade>

        <Box mb={2}>
          <Typography variant="body2" sx={{ color: 'white', mb: 1, opacity: 0.8 }}>
            Try these examples:
          </Typography>
          <Box display="flex" flexDirection="column" gap={0.5}>
            {examples.map((example, index) => (
              <Button
                key={index}
                onClick={() => setInput(example)}
                sx={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                  },
                }}
              >
                "{example}"
              </Button>
            ))}
          </Box>
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Press Enter to add • Escape to close
          </Typography>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!parsedTodo?.title.trim()}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.3)',
              },
              '&:disabled': {
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                color: 'rgba(255, 255, 255, 0.5)',
              },
            }}
          >
            Add Todo
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default QuickAdd;