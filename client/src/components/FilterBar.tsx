import React, { useState } from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Paper,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { setFilter } from '../store/slices/todoSlice';

const FilterBar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { filter } = useAppSelector((state) => state.todos || { filter: {} });
  const [searchInput, setSearchInput] = useState(filter.search || '');

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (value === '') {
      const newFilter = { ...filter };
      delete newFilter.search;
      dispatch(setFilter(newFilter));
    } else {
      dispatch(setFilter({ ...filter, search: value }));
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    if (value === 'all' || value === '') {
      const newFilter = { ...filter };
      delete newFilter[key as keyof typeof filter];
      dispatch(setFilter(newFilter));
    } else {
      dispatch(setFilter({ ...filter, [key]: value }));
    }
  };

  const clearAllFilters = () => {
    setSearchInput('');
    dispatch(setFilter({}));
  };

  const activeFiltersCount = Object.keys(filter).length;

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Search todos..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ minWidth: 200, flexGrow: 1 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={filter.category || 'all'}
            label="Category"
            onChange={(e) => handleFilterChange('category', e.target.value)}
          >
            <MenuItem value="all">All Categories</MenuItem>
            <MenuItem value="General">General</MenuItem>
            <MenuItem value="Work">Work</MenuItem>
            <MenuItem value="Personal">Personal</MenuItem>
            <MenuItem value="Shopping">Shopping</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Priority</InputLabel>
          <Select
            value={filter.priority || 'all'}
            label="Priority"
            onChange={(e) => handleFilterChange('priority', e.target.value)}
          >
            <MenuItem value="all">All Priorities</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="low">Low</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={filter.completed === undefined ? 'all' : filter.completed.toString()}
            label="Status"
            onChange={(e) => {
              const value = e.target.value;
              if (value === 'all') {
                handleFilterChange('completed', undefined);
              } else {
                handleFilterChange('completed', value === 'true');
              }
            }}
          >
            <MenuItem value="all">All Tasks</MenuItem>
            <MenuItem value="false">Active</MenuItem>
            <MenuItem value="true">Completed</MenuItem>
          </Select>
        </FormControl>

        {activeFiltersCount > 0 && (
          <Box display="flex" alignItems="center" gap={1}>
            <Chip
              label={`${activeFiltersCount} filter${activeFiltersCount > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
            />
            <IconButton size="small" onClick={clearAllFilters} title="Clear all filters">
              <ClearIcon />
            </IconButton>
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default FilterBar;