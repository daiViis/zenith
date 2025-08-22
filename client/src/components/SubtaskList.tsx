import React, { useState } from 'react';
import {
  Box,
  Checkbox,
  Typography,
  TextField,
  IconButton,
  List,
  ListItem,
  Collapse,
  LinearProgress,
  Button,
  Chip,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { Subtask } from '../types';

interface SubtaskListProps {
  subtasks: Subtask[];
  onSubtaskToggle: (index: number) => void;
  onSubtaskAdd: (title: string) => void;
  onSubtaskDelete: (index: number) => void;
  onSubtaskUpdate: (index: number, title: string) => void;
}

const SubtaskList: React.FC<SubtaskListProps> = ({
  subtasks = [],
  onSubtaskToggle,
  onSubtaskAdd,
  onSubtaskDelete,
  onSubtaskUpdate,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const completedSubtasks = subtasks.filter(subtask => subtask.completed).length;
  const progressPercentage = subtasks.length > 0 ? (completedSubtasks / subtasks.length) * 100 : 0;

  const handleAddSubtask = () => {
    if (newSubtaskTitle.trim()) {
      onSubtaskAdd(newSubtaskTitle.trim());
      setNewSubtaskTitle('');
    }
  };

  const handleEditStart = (index: number, title: string) => {
    setEditingIndex(index);
    setEditingTitle(title);
  };

  const handleEditSave = (index: number) => {
    if (editingTitle.trim()) {
      onSubtaskUpdate(index, editingTitle.trim());
    }
    setEditingIndex(null);
    setEditingTitle('');
  };

  const handleEditCancel = () => {
    setEditingIndex(null);
    setEditingTitle('');
  };

  if (subtasks.length === 0 && !isExpanded) {
    return (
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={() => setIsExpanded(true)}
        sx={{
          mt: 1,
          color: 'primary.main',
          textTransform: 'none',
          fontSize: '0.875rem',
        }}
      >
        Add Subtasks
      </Button>
    );
  }

  return (
    <Box mt={2}>
      {/* Subtasks Header with Progress */}
      <Box 
        display="flex" 
        alignItems="center" 
        justifyContent="space-between" 
        mb={1}
        sx={{ cursor: 'pointer' }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton size="small">
            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
          <Typography variant="subtitle2" color="text.secondary">
            Subtasks
          </Typography>
          {subtasks.length > 0 && (
            <Chip
              size="small"
              label={`${completedSubtasks}/${subtasks.length}`}
              sx={{
                height: 20,
                fontSize: '0.75rem',
                bgcolor: progressPercentage === 100 ? 'success.main' : 'action.hover',
                color: progressPercentage === 100 ? 'white' : 'text.secondary',
              }}
            />
          )}
        </Box>
      </Box>

      {/* Progress Bar */}
      {subtasks.length > 0 && (
        <LinearProgress 
          variant="determinate" 
          value={progressPercentage}
          sx={{
            mb: 1,
            height: 4,
            borderRadius: 2,
            bgcolor: 'action.hover',
            '& .MuiLinearProgress-bar': {
              bgcolor: progressPercentage === 100 ? 'success.main' : 'primary.main',
              borderRadius: 2,
            },
          }}
        />
      )}

      {/* Subtasks List */}
      <Collapse in={isExpanded}>
        <List dense sx={{ pl: 2 }}>
          {subtasks.map((subtask, index) => (
            <ListItem
              key={index}
              sx={{
                px: 0,
                py: 0.5,
                bgcolor: subtask.completed ? 'action.hover' : 'transparent',
                borderRadius: 1,
                mb: 0.5,
              }}
            >
              <Checkbox
                size="small"
                checked={subtask.completed}
                onChange={() => onSubtaskToggle(index)}
                sx={{ mr: 1 }}
              />
              
              {editingIndex === index ? (
                <TextField
                  size="small"
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  onBlur={() => handleEditSave(index)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleEditSave(index);
                    } else if (e.key === 'Escape') {
                      handleEditCancel();
                    }
                  }}
                  autoFocus
                  fullWidth
                  variant="standard"
                  sx={{ mr: 1 }}
                />
              ) : (
                <Typography
                  variant="body2"
                  onClick={() => handleEditStart(index, subtask.title)}
                  sx={{
                    flexGrow: 1,
                    textDecoration: subtask.completed ? 'line-through' : 'none',
                    color: subtask.completed ? 'text.secondary' : 'text.primary',
                    cursor: 'text',
                    '&:hover': {
                      bgcolor: 'action.hover',
                    },
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  {subtask.title}
                </Typography>
              )}

              <IconButton
                size="small"
                onClick={() => onSubtaskDelete(index)}
                sx={{ 
                  ml: 1,
                  opacity: 0.6,
                  '&:hover': { opacity: 1, color: 'error.main' }
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </ListItem>
          ))}

          {/* Add New Subtask */}
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <TextField
              size="small"
              placeholder="Add subtask..."
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddSubtask();
                }
              }}
              variant="standard"
              fullWidth
              sx={{ mr: 1 }}
            />
            <IconButton
              size="small"
              onClick={handleAddSubtask}
              disabled={!newSubtaskTitle.trim()}
              color="primary"
            >
              <AddIcon fontSize="small" />
            </IconButton>
          </ListItem>
        </List>
      </Collapse>
    </Box>
  );
};

export default SubtaskList;