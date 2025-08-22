import React from 'react';
import {
  Button,
  Tooltip,
} from '@mui/material';
import {
  CheckBoxOutlineBlank as SelectIcon,
  CheckBox as SelectActiveIcon,
} from '@mui/icons-material';
import { useAppSelector } from '../hooks/useAppSelector';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { setBulkOperationMode } from '../store/slices/todoSlice';

const BulkSelectToggle: React.FC = () => {
  const dispatch = useAppDispatch();
  const { bulkOperationMode } = useAppSelector((state) => state.todos || { bulkOperationMode: false });

  const handleToggleBulkMode = () => {
    dispatch(setBulkOperationMode(!bulkOperationMode));
  };

  return (
    <Tooltip title={bulkOperationMode ? "Exit bulk selection" : "Enable bulk selection"}>
      <Button
        startIcon={bulkOperationMode ? <SelectActiveIcon /> : <SelectIcon />}
        onClick={handleToggleBulkMode}
        variant={bulkOperationMode ? "contained" : "outlined"}
        size="small"
        sx={{
          background: bulkOperationMode 
            ? 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)' 
            : 'transparent',
          borderColor: 'primary.main',
          color: bulkOperationMode ? 'white' : 'primary.main',
          '&:hover': {
            background: bulkOperationMode 
              ? 'linear-gradient(45deg, #26A69A 30%, #1565C0 90%)'
              : 'rgba(77, 208, 225, 0.1)',
          },
          transition: 'all 0.3s ease',
        }}
      >
        {bulkOperationMode ? 'Exit Select' : 'Select'}
      </Button>
    </Tooltip>
  );
};

export default BulkSelectToggle;