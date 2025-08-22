import React from 'react';
import {
  Button,
  Tooltip,
} from '@mui/material';
import {
  Bolt as BoltIcon,
} from '@mui/icons-material';

interface QuickAddButtonProps {
  onClick: () => void;
}

const QuickAddButton: React.FC<QuickAddButtonProps> = ({ onClick }) => {
  return (
    <Tooltip title="Quick add with natural language (Press Q)">
      <Button
        startIcon={<BoltIcon />}
        onClick={onClick}
        variant="outlined"
        size="small"
        sx={{
          borderColor: 'primary.main',
          color: 'primary.main',
          '&:hover': {
            background: 'linear-gradient(45deg, rgba(77, 208, 225, 0.1), rgba(38, 166, 154, 0.1))',
            borderColor: 'primary.main',
            transform: 'scale(1.02)',
          },
          transition: 'all 0.3s ease',
        }}
      >
        Quick Add
      </Button>
    </Tooltip>
  );
};

export default QuickAddButton;