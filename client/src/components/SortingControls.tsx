import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import {
  ArrowUpward as AscIcon,
  ArrowDownward as DescIcon,
} from '@mui/icons-material';

export interface SortOptions {
  field: 'title' | 'priority' | 'dueDate' | 'createdAt' | 'manual';
  direction: 'asc' | 'desc';
}

interface SortingControlsProps {
  sortOptions: SortOptions;
  onSortChange: (sortOptions: SortOptions) => void;
}

const SortingControls: React.FC<SortingControlsProps> = ({ 
  sortOptions, 
  onSortChange 
}) => {
  const handleFieldChange = (field: SortOptions['field']) => {
    onSortChange({
      ...sortOptions,
      field,
    });
  };

  const handleDirectionToggle = () => {
    onSortChange({
      ...sortOptions,
      direction: sortOptions.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  const getSortFieldLabel = (field: SortOptions['field']) => {
    switch (field) {
      case 'title': return 'Alphabetical';
      case 'priority': return 'Priority';
      case 'dueDate': return 'Due Date';
      case 'createdAt': return 'Date Created';
      case 'manual': return 'Manual Order';
      default: return 'Manual Order';
    }
  };


  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
        <Box>
          <Typography variant="h6" gutterBottom>
            Sort & Order
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Organize todos by {getSortFieldLabel(sortOptions.field).toLowerCase()}
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={sortOptions.field}
              label="Sort by"
              onChange={(e) => handleFieldChange(e.target.value as SortOptions['field'])}
            >
              <MenuItem value="manual">Manual Order</MenuItem>
              <MenuItem value="title">Alphabetical</MenuItem>
              <MenuItem value="priority">Priority</MenuItem>
              <MenuItem value="dueDate">Due Date</MenuItem>
              <MenuItem value="createdAt">Date Created</MenuItem>
            </Select>
          </FormControl>

          {sortOptions.field !== 'manual' && (
            <IconButton
              onClick={handleDirectionToggle}
              title={`Sort ${sortOptions.direction === 'asc' ? 'Descending' : 'Ascending'}`}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              }}
            >
              {sortOptions.direction === 'asc' ? <AscIcon /> : <DescIcon />}
            </IconButton>
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export default SortingControls;