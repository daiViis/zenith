import React from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Paper,
  Typography,
} from '@mui/material';
import {
  Group as GroupIcon,
} from '@mui/icons-material';

export interface GroupingOptions {
  enabled: boolean;
  field: 'none' | 'priority' | 'status' | 'dueDate' | 'category';
}

interface GroupingControlsProps {
  groupingOptions: GroupingOptions;
  onGroupingChange: (options: GroupingOptions) => void;
}

const GroupingControls: React.FC<GroupingControlsProps> = ({
  groupingOptions,
  onGroupingChange,
}) => {
  const handleToggleGrouping = (event: React.ChangeEvent<HTMLInputElement>) => {
    onGroupingChange({
      ...groupingOptions,
      enabled: event.target.checked,
    });
  };

  const handleGroupFieldChange = (field: GroupingOptions['field']) => {
    onGroupingChange({
      ...groupingOptions,
      field,
      enabled: field !== 'none',
    });
  };

  return (
    <Paper 
      sx={{ 
        p: 2, 
        mb: 2,
        background: 'linear-gradient(45deg, rgba(77, 208, 225, 0.1), rgba(38, 166, 154, 0.1))',
      }}
    >
      <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
        <Box display="flex" alignItems="center" gap={1}>
          <GroupIcon color="primary" />
          <Typography variant="h6" color="primary">
            Grouping
          </Typography>
        </Box>

        <FormControlLabel
          control={
            <Switch
              checked={groupingOptions.enabled}
              onChange={handleToggleGrouping}
              color="primary"
            />
          }
          label="Enable Grouping"
        />

        {groupingOptions.enabled && (
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Group by</InputLabel>
            <Select
              value={groupingOptions.field}
              label="Group by"
              onChange={(e) => handleGroupFieldChange(e.target.value as GroupingOptions['field'])}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.main',
                },
              }}
            >
              <MenuItem value="none">No Grouping</MenuItem>
              <MenuItem value="priority">Priority</MenuItem>
              <MenuItem value="status">Status</MenuItem>
              <MenuItem value="dueDate">Due Date</MenuItem>
              <MenuItem value="category">Category</MenuItem>
            </Select>
          </FormControl>
        )}

        {groupingOptions.enabled && groupingOptions.field !== 'none' && (
          <Typography variant="body2" color="text.secondary">
            Todos are grouped by {groupingOptions.field}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export default GroupingControls;