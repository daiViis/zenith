import React from 'react';
import {
  ToggleButtonGroup,
  ToggleButton,
  Paper,
  Box,
  Typography,
} from '@mui/material';
import {
  ViewList as ListIcon,
  ViewModule as BoardIcon,
  CalendarMonth as CalendarIcon,
} from '@mui/icons-material';

export type ViewMode = 'list' | 'board' | 'calendar';

interface ViewToggleProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const ViewToggle: React.FC<ViewToggleProps> = ({ currentView, onViewChange }) => {
  const handleViewChange = (
    event: React.MouseEvent<HTMLElement>,
    newView: ViewMode | null,
  ) => {
    if (newView !== null) {
      onViewChange(newView);
    }
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography variant="h6" gutterBottom>
            Views
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Choose how you want to organize your todos
          </Typography>
        </Box>
        
        <ToggleButtonGroup
          value={currentView}
          exclusive
          onChange={handleViewChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              border: '1px solid',
              borderColor: 'divider',
              color: 'text.secondary',
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              },
              '&:hover': {
                bgcolor: 'action.hover',
              },
            },
          }}
        >
          <ToggleButton value="list" aria-label="list view">
            <ListIcon sx={{ mr: 1 }} />
            List
          </ToggleButton>
          <ToggleButton value="board" aria-label="board view">
            <BoardIcon sx={{ mr: 1 }} />
            Board
          </ToggleButton>
          <ToggleButton value="calendar" aria-label="calendar view">
            <CalendarIcon sx={{ mr: 1 }} />
            Calendar
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Paper>
  );
};

export default ViewToggle;