import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Divider,
} from '@mui/material';
import {
  Keyboard as KeyboardIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { KEYBOARD_SHORTCUTS } from '../hooks/useKeyboardShortcuts';

interface KeyboardShortcutsHelpProps {
  open: boolean;
  onClose: () => void;
}

const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({
  open,
  onClose,
}) => {
  const shortcutCategories = [
    {
      title: 'General Actions',
      shortcuts: KEYBOARD_SHORTCUTS.filter(s => 
        ['N', 'F', 'V', '?', 'Esc'].includes(s.key)
      ),
    },
    {
      title: 'View Navigation',
      shortcuts: KEYBOARD_SHORTCUTS.filter(s => 
        ['1', '2', '3'].includes(s.key)
      ),
    },
    {
      title: 'Smart Lists',
      shortcuts: KEYBOARD_SHORTCUTS.filter(s => 
        ['A', 'T', 'W', 'O', 'H', 'C'].includes(s.key)
      ),
    },
  ];

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          backgroundImage: 'none',
        },
      }}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={2}>
          <KeyboardIcon color="primary" />
          <Typography variant="h5" component="div">
            Keyboard Shortcuts
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Use these keyboard shortcuts to navigate quickly through your todos.
        </Typography>
        
        <Box mt={3}>
          {shortcutCategories.map((category, categoryIndex) => (
            <Box key={category.title} mb={3}>
              <Typography 
                variant="h6" 
                gutterBottom 
                sx={{ 
                  color: 'primary.main',
                  fontWeight: 600,
                  mb: 2,
                }}
              >
                {category.title}
              </Typography>
              
              <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2}>
                {category.shortcuts.map((shortcut) => (
                  <Box 
                    key={shortcut.key}
                    display="flex" 
                    alignItems="center" 
                    justifyContent="space-between"
                    p={1.5}
                    sx={{
                      bgcolor: 'action.hover',
                      borderRadius: 1,
                      '&:hover': {
                        bgcolor: 'action.selected',
                      },
                    }}
                  >
                    <Typography variant="body2">
                      {shortcut.description}
                    </Typography>
                    <Chip
                      label={shortcut.key}
                      size="small"
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '0.75rem',
                        height: 24,
                        minWidth: 32,
                      }}
                    />
                  </Box>
                ))}
              </Box>
              
              {categoryIndex < shortcutCategories.length - 1 && (
                <Divider sx={{ mt: 3 }} />
              )}
            </Box>
          ))}
        </Box>

        <Box 
          mt={3} 
          p={2} 
          sx={{ 
            bgcolor: 'info.main', 
            color: 'white',
            borderRadius: 2,
          }}
        >
          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <KeyboardIcon fontSize="small" />
            <strong>Pro Tip:</strong> Keyboard shortcuts work from anywhere in the app, 
            except when typing in input fields. Press <Chip label="Esc" size="small" sx={{ mx: 0.5, height: 20 }} /> 
            to exit input fields and use shortcuts.
          </Typography>
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button 
          onClick={onClose} 
          variant="contained"
          startIcon={<CloseIcon />}
          sx={{
            background: 'linear-gradient(45deg, #4DD0E1 30%, #26A69A 90%)',
            boxShadow: '0 3px 5px 2px rgba(77, 208, 225, .3)',
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default KeyboardShortcutsHelp;