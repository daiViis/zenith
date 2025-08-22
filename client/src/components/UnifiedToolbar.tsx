import React, { useState } from 'react';
import {
  Box,
  TextField,
  FormControl,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Paper,
  ToggleButtonGroup,
  ToggleButton,
  Menu,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Typography,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  ViewList as ListIcon,
  ViewModule as BoardIcon,
  CalendarMonth as CalendarIcon,
  Sort as SortIcon,
  Group as GroupIcon,
  ArrowUpward as AscIcon,
  ArrowDownward as DescIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { setFilter, setSortOptions, setGroupingOptions } from '../store/slices/todoSlice';
import { SortOptions } from './SortingControls';
import { GroupingOptions } from './GroupingControls';

export type ViewMode = 'list' | 'board' | 'calendar';

interface UnifiedToolbarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  onQuickAdd: () => void;
}

const UnifiedToolbar: React.FC<UnifiedToolbarProps> = ({ 
  currentView, 
  onViewChange, 
  onQuickAdd 
}) => {
  const dispatch = useAppDispatch();
  const { filter, sortOptions, groupingOptions } = useAppSelector((state) => state.todos || {
    filter: {},
    sortOptions: { field: 'manual', direction: 'asc' },
    groupingOptions: { enabled: false, field: 'none' }
  });

  const [searchInput, setSearchInput] = useState(filter.search || '');
  const [categoryFilterOpen, setCategoryFilterOpen] = useState(false);
  const [priorityFilterOpen, setPriorityFilterOpen] = useState(false);
  const [statusFilterOpen, setStatusFilterOpen] = useState(false);
  const [sortMenuAnchor, setSortMenuAnchor] = useState<null | HTMLElement>(null);
  const [groupMenuAnchor, setGroupMenuAnchor] = useState<null | HTMLElement>(null);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    dispatch(setFilter({ search: value }));
  };

  const handleFilterChange = (key: string, value: any) => {
    if (value === 'all' || value === '') {
      const newFilter = { ...filter };
      delete newFilter[key as keyof typeof filter];
      dispatch(setFilter(newFilter));
    } else {
      dispatch(setFilter({ [key]: value }));
    }
  };

  const clearAllFilters = () => {
    setSearchInput('');
    dispatch(setFilter({}));
  };

  const handleViewChange = (
    event: React.MouseEvent<HTMLElement>,
    newView: ViewMode | null,
  ) => {
    if (newView !== null) {
      onViewChange(newView);
    }
  };

  const handleSortChange = (newSortOptions: SortOptions) => {
    dispatch(setSortOptions(newSortOptions));
    setSortMenuAnchor(null);
  };

  const handleGroupingChange = (newGroupingOptions: GroupingOptions) => {
    dispatch(setGroupingOptions(newGroupingOptions));
    setGroupMenuAnchor(null);
  };

  const activeFiltersCount = Object.keys(filter).filter(key => key !== 'search').length;
  const hasSearchFilter = filter.search && filter.search.length > 0;

  const getSortLabel = () => {
    const labels = {
      'manual': 'Manual',
      'title': 'A-Z',
      'priority': 'Priority',
      'dueDate': 'Due Date',
      'createdAt': 'Created'
    };
    return labels[sortOptions.field] || 'Manual';
  };

  return (
    <Paper sx={{ p: { xs: 1, sm: 1.5 }, mb: 2, border: '1px solid', borderColor: 'divider' }}>
      <Box display="flex" alignItems="center" gap={{ xs: 1, sm: 1.5 }} flexWrap="wrap">
        {/* Search */}
        <TextField
          size="small"
          placeholder="Search todos..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} />,
          }}
          sx={{ 
            minWidth: { xs: 150, sm: 200 }, 
            flexGrow: 1,
            '& .MuiOutlinedInput-root': {
              height: 32,
            }
          }}
        />

        {/* Filter Chips - Hidden on mobile */}
        <Box 
          display={{ xs: 'none', sm: 'flex' }} 
          alignItems="center" 
          gap={1}
        >
          <Chip
            label={`Category: ${filter.category || 'All'}`}
            variant={filter.category ? 'filled' : 'outlined'}
            size="small"
            onClick={() => setCategoryFilterOpen(!categoryFilterOpen)}
            onDelete={filter.category ? () => handleFilterChange('category', 'all') : undefined}
            sx={{ height: 28 }}
          />
          <Chip
            label={`Priority: ${filter.priority || 'All'}`}
            variant={filter.priority ? 'filled' : 'outlined'}
            size="small"
            onClick={() => setPriorityFilterOpen(!priorityFilterOpen)}
            onDelete={filter.priority ? () => handleFilterChange('priority', 'all') : undefined}
            sx={{ height: 28 }}
          />
          <Chip
            label={`Status: ${filter.completed === undefined ? 'All' : filter.completed ? 'Done' : 'Active'}`}
            variant={filter.completed !== undefined ? 'filled' : 'outlined'}
            size="small"
            onClick={() => setStatusFilterOpen(!statusFilterOpen)}
            onDelete={filter.completed !== undefined ? () => handleFilterChange('completed', undefined) : undefined}
            sx={{ height: 28 }}
          />
        </Box>

        {/* Clear Filters */}
        {(activeFiltersCount > 0 || hasSearchFilter) && (
          <IconButton size="small" onClick={clearAllFilters} title="Clear all filters">
            <ClearIcon fontSize="small" />
          </IconButton>
        )}

        {/* Divider */}
        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

        {/* View Toggle */}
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
              minWidth: 36,
              height: 32,
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
              },
            },
          }}
        >
          <ToggleButton value="list" aria-label="list view">
            <ListIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="board" aria-label="board view">
            <BoardIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="calendar" aria-label="calendar view">
            <CalendarIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>

        {/* Sort Dropdown */}
        <Button
          size="small"
          startIcon={<SortIcon fontSize="small" />}
          endIcon={sortOptions.field !== 'manual' ? (sortOptions.direction === 'asc' ? <AscIcon fontSize="small" /> : <DescIcon fontSize="small" />) : undefined}
          onClick={(e) => setSortMenuAnchor(e.currentTarget)}
          sx={{ 
            minWidth: 'auto',
            height: 32,
            px: 1.5,
            color: 'text.secondary',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          {getSortLabel()}
        </Button>

        <Menu
          anchorEl={sortMenuAnchor}
          open={Boolean(sortMenuAnchor)}
          onClose={() => setSortMenuAnchor(null)}
        >
          {[
            { field: 'manual', label: 'Manual Order' },
            { field: 'title', label: 'Alphabetical' },
            { field: 'priority', label: 'Priority' },
            { field: 'dueDate', label: 'Due Date' },
            { field: 'createdAt', label: 'Date Created' },
          ].map((option) => (
            <MenuItem 
              key={option.field}
              onClick={() => handleSortChange({ ...sortOptions, field: option.field as any })}
              selected={sortOptions.field === option.field}
            >
              {option.label}
            </MenuItem>
          ))}
          {sortOptions.field !== 'manual' && (
            <>
              <Divider />
              <MenuItem 
                onClick={() => handleSortChange({ ...sortOptions, direction: 'asc' })}
                selected={sortOptions.direction === 'asc'}
              >
                <AscIcon sx={{ mr: 1 }} fontSize="small" />
                Ascending
              </MenuItem>
              <MenuItem 
                onClick={() => handleSortChange({ ...sortOptions, direction: 'desc' })}
                selected={sortOptions.direction === 'desc'}
              >
                <DescIcon sx={{ mr: 1 }} fontSize="small" />
                Descending
              </MenuItem>
            </>
          )}
        </Menu>

        {/* Group Dropdown */}
        <Button
          size="small"
          startIcon={<GroupIcon fontSize="small" />}
          onClick={(e) => setGroupMenuAnchor(e.currentTarget)}
          sx={{ 
            minWidth: 'auto',
            height: 32,
            px: 1.5,
            color: groupingOptions.enabled ? 'primary.main' : 'text.secondary',
            border: '1px solid',
            borderColor: groupingOptions.enabled ? 'primary.main' : 'divider',
          }}
        >
          {groupingOptions.enabled ? 'Grouped' : 'Group'}
        </Button>

        <Menu
          anchorEl={groupMenuAnchor}
          open={Boolean(groupMenuAnchor)}
          onClose={() => setGroupMenuAnchor(null)}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={groupingOptions.enabled}
                  onChange={(e) => handleGroupingChange({ ...groupingOptions, enabled: e.target.checked })}
                  size="small"
                />
              }
              label={<Typography variant="body2">Enable Grouping</Typography>}
            />
          </Box>
          {groupingOptions.enabled && (
            <>
              <Divider />
              {[
                { field: 'priority', label: 'By Priority' },
                { field: 'status', label: 'By Status' },
                { field: 'dueDate', label: 'By Due Date' },
                { field: 'category', label: 'By Category' },
              ].map((option) => (
                <MenuItem 
                  key={option.field}
                  onClick={() => handleGroupingChange({ enabled: true, field: option.field as any })}
                  selected={groupingOptions.field === option.field}
                >
                  {option.label}
                </MenuItem>
              ))}
            </>
          )}
        </Menu>

        {/* Quick Add Button */}
        <Button
          variant="contained"
          size="small"
          onClick={onQuickAdd}
          sx={{ 
            minWidth: 'auto',
            height: 32,
            px: { xs: 1.5, sm: 2 },
            ml: 'auto',
            background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #26A69A 30%, #1565C0 90%)',
            },
            fontSize: { xs: '0.8rem', sm: '0.875rem' },
          }}
        >
          {/* Show just '+' on very small screens, 'Add' on small, full text on medium+ */}
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>Quick Add</Box>
          <Box sx={{ display: { xs: 'block', sm: 'none' } }}>Add</Box>
        </Button>
      </Box>

      {/* Hidden filter dropdowns - simplified for now, could be expanded */}
      {/* Category Filter Dropdown */}
      {categoryFilterOpen && (
        <Box sx={{ position: 'absolute', zIndex: 10, top: '100%', left: 0 }}>
          <Paper sx={{ mt: 1, p: 1 }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={filter.category || 'all'}
                onChange={(e) => {
                  handleFilterChange('category', e.target.value);
                  setCategoryFilterOpen(false);
                }}
              >
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="General">General</MenuItem>
                <MenuItem value="Work">Work</MenuItem>
                <MenuItem value="Personal">Personal</MenuItem>
                <MenuItem value="Shopping">Shopping</MenuItem>
              </Select>
            </FormControl>
          </Paper>
        </Box>
      )}
    </Paper>
  );
};

export default UnifiedToolbar;