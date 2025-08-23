import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Box,
  Divider,
  Tooltip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  CircularProgress,
  alpha,
  Badge,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  Add as AddIcon,
  FolderOutlined as ProjectIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Today as TodayIcon,
  CalendarViewWeek as ThisWeekIcon,
  Error as OverdueIcon,
  Schedule as NoDateIcon,
  PriorityHigh as HighPriorityIcon,
  CheckCircle as CompletedIcon,
  Assignment as AllTasksIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  setDefaultProject,
  setActiveProject,
} from '../store/slices/projectSlice';
import { setFilter } from '../store/slices/todoSlice';
import { Project } from '../types';

interface ProjectSidebarProps {
  open: boolean;
  onClose: () => void;
  width: number;
}

const ProjectSidebar: React.FC<ProjectSidebarProps> = ({ open, onClose, width }) => {
  const dispatch = useAppDispatch();
  const { projects, activeProjectId, loading } = useAppSelector((state) => state.projects);
  const { todos, filter } = useAppSelector((state) => state.todos || { todos: [], filter: {} });
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    smartLists: true,
    projects: true,
  });
  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    color: '#6366f1',
  });

  React.useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const handleProjectClick = (projectId: string) => {
    dispatch(setActiveProject(projectId));
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, project: Project) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedProject(project);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedProject(null);
  };

  const handleCreateProject = () => {
    setProjectForm({ name: '', description: '', color: '#6366f1' });
    setCreateDialogOpen(true);
  };

  const handleEditProject = () => {
    if (selectedProject) {
      setProjectForm({
        name: selectedProject.name,
        description: selectedProject.description || '',
        color: selectedProject.color,
      });
      setEditDialogOpen(true);
      handleMenuClose();
    }
  };

  const handleDeleteProject = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleSetDefault = () => {
    if (selectedProject) {
      dispatch(setDefaultProject(selectedProject._id));
      handleMenuClose();
    }
  };

  const handleCreateSubmit = async () => {
    if (projectForm.name.trim()) {
      await dispatch(createProject({
        name: projectForm.name.trim(),
        description: projectForm.description.trim() || undefined,
        color: projectForm.color,
        settings: {
          defaultView: 'list',
          defaultPriority: 'medium',
          categories: ['General'],
        },
      }));
      setCreateDialogOpen(false);
      setProjectForm({ name: '', description: '', color: '#6366f1' });
    }
  };

  const handleEditSubmit = async () => {
    if (selectedProject && projectForm.name.trim()) {
      await dispatch(updateProject({
        id: selectedProject._id,
        updates: {
          name: projectForm.name.trim(),
          description: projectForm.description.trim() || undefined,
          color: projectForm.color,
        },
      }));
      setEditDialogOpen(false);
      setProjectForm({ name: '', description: '', color: '#6366f1' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (selectedProject) {
      // For simplicity, we'll delete the project and its todos
      // In a real app, you might want to show options to move todos to another project
      await dispatch(deleteProject({ id: selectedProject._id }));
      setDeleteDialogOpen(false);
    }
  };

  // Smart lists calculations
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayStart.getDate() + 1);
  
  const weekStart = new Date(todayStart);
  weekStart.setDate(todayStart.getDate() - todayStart.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  const smartListCounts = {
    all: todos.length,
    today: todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate >= todayStart && dueDate < todayEnd && !todo.completed;
    }).length,
    thisWeek: todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate >= weekStart && dueDate < weekEnd && !todo.completed;
    }).length,
    overdue: todos.filter(todo => {
      if (!todo.dueDate) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate < todayStart && !todo.completed;
    }).length,
    noDueDate: todos.filter(todo => !todo.dueDate && !todo.completed).length,
    highPriority: todos.filter(todo => todo.priority === 'high' && !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length,
  };

  // Smart list handlers
  const handleSmartListClick = (listType: string) => {
    switch (listType) {
      case 'all':
        dispatch(setFilter({}));
        break;
      case 'today':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'today'
        } as any));
        break;
      case 'thisWeek':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'thisWeek'
        } as any));
        break;
      case 'overdue':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'overdue'
        } as any));
        break;
      case 'noDueDate':
        dispatch(setFilter({ 
          completed: false,
          smartList: 'noDueDate'
        } as any));
        break;
      case 'highPriority':
        dispatch(setFilter({ 
          priority: 'high',
          completed: false 
        }));
        break;
      case 'completed':
        dispatch(setFilter({ completed: true }));
        break;
      default:
        dispatch(setFilter({}));
    }
  };

  const isSmartListActive = (listType: string) => {
    const filterAny = filter as any;
    switch (listType) {
      case 'all':
        return Object.keys(filter).length === 0;
      case 'today':
        return filterAny.smartList === 'today';
      case 'thisWeek':
        return filterAny.smartList === 'thisWeek';
      case 'overdue':
        return filterAny.smartList === 'overdue';
      case 'noDueDate':
        return filterAny.smartList === 'noDueDate';
      case 'highPriority':
        return filter.priority === 'high' && filter.completed === false;
      case 'completed':
        return filter.completed === true && !filterAny.smartList;
      default:
        return false;
    }
  };

  const handleSectionToggle = (section: 'smartLists' | 'projects') => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const smartLists = [
    {
      id: 'all',
      label: 'All Tasks',
      icon: <AllTasksIcon fontSize="small" />,
      count: smartListCounts.all,
      color: '#64748b',
    },
    {
      id: 'today',
      label: 'Today',
      icon: <TodayIcon fontSize="small" />,
      count: smartListCounts.today,
      color: '#6366f1',
    },
    {
      id: 'thisWeek',
      label: 'This Week',
      icon: <ThisWeekIcon fontSize="small" />,
      count: smartListCounts.thisWeek,
      color: '#8b5cf6',
    },
    {
      id: 'overdue',
      label: 'Overdue',
      icon: <OverdueIcon fontSize="small" />,
      count: smartListCounts.overdue,
      color: '#ef4444',
    },
    {
      id: 'noDueDate',
      label: 'No Due Date',
      icon: <NoDateIcon fontSize="small" />,
      count: smartListCounts.noDueDate,
      color: '#6b7280',
    },
    {
      id: 'highPriority',
      label: 'High Priority',
      icon: <HighPriorityIcon fontSize="small" />,
      count: smartListCounts.highPriority,
      color: '#f59e0b',
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: <CompletedIcon fontSize="small" />,
      count: smartListCounts.completed,
      color: '#10b981',
    },
  ];

  const activeProject = projects.find(p => p._id === activeProjectId);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: -width, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -width, opacity: 0 }}
            transition={{ 
              duration: 0.3, 
              ease: [0.4, 0, 0.2, 1],
              opacity: { duration: 0.2 }
            }}
          >
            <Drawer
              variant="persistent"
              anchor="left"
              open={open}
              sx={{
                width: width,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                  width: width,
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRight: '1px solid rgba(148, 163, 184, 0.1)',
                  backgroundImage: 'none',
                },
              }}
            >
              {/* Header */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <Box 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    p: 3,
                    borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                    background: 'rgba(30, 41, 59, 0.5)',
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      mr: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
                    }}
                  >
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '1rem',
                      }}
                    >
                      Z
                    </Typography>
                  </Box>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      flexGrow: 1,
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      fontSize: '1.1rem',
                    }}
                  >
                    Navigation
                  </Typography>
                  <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <IconButton 
                      onClick={onClose}
                      sx={{
                        borderRadius: '6px',
                        backgroundColor: 'rgba(30, 41, 59, 0.5)',
                        '&:hover': {
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        },
                      }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </motion.div>
                </Box>
              </motion.div>

              <Box sx={{ flex: 1, overflow: 'auto', py: 1 }}>
                {/* Smart Lists Section */}
                <motion.div
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Button
                      onClick={() => handleSectionToggle('smartLists')}
                      sx={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        color: 'text.secondary',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        py: 1,
                        '&:hover': {
                          backgroundColor: 'rgba(99, 102, 241, 0.05)',
                          color: 'primary.main',
                        },
                      }}
                    >
                      Smart Lists
                    </Button>
                  </Box>
                  
                  <AnimatePresence>
                    {expandedSections.smartLists && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <List dense sx={{ px: 1 }}>
                          {smartLists.map((list, index) => (
                            <motion.div
                              key={list.id}
                              initial={{ x: -20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: 0.1 + index * 0.05 }}
                            >
                              <ListItem disablePadding sx={{ mb: 0.5 }}>
                                <motion.div
                                  whileHover={{ x: 4 }}
                                  transition={{ duration: 0.2 }}
                                  style={{ width: '100%' }}
                                >
                                  <ListItemButton
                                    onClick={() => handleSmartListClick(list.id)}
                                    selected={isSmartListActive(list.id)}
                                    sx={{
                                      borderRadius: '8px',
                                      mx: 1,
                                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                      '&.Mui-selected': {
                                        backgroundColor: 'rgba(99, 102, 241, 0.15)',
                                        borderLeft: '3px solid',
                                        borderLeftColor: list.color,
                                        '&:hover': {
                                          backgroundColor: 'rgba(99, 102, 241, 0.2)',
                                        },
                                      },
                                      '&:hover': {
                                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                      },
                                    }}
                                  >
                                    <ListItemIcon 
                                      sx={{ 
                                        minWidth: 36,
                                        color: isSmartListActive(list.id) ? list.color : 'text.secondary',
                                      }}
                                    >
                                      <Badge 
                                        badgeContent={list.count} 
                                        max={99}
                                        sx={{
                                          '& .MuiBadge-badge': {
                                            fontSize: '0.6rem',
                                            minWidth: 16,
                                            height: 16,
                                            backgroundColor: list.color,
                                            color: 'white',
                                            fontWeight: 600,
                                          },
                                        }}
                                        invisible={list.count === 0}
                                      >
                                        {list.icon}
                                      </Badge>
                                    </ListItemIcon>
                                    <ListItemText
                                      primary={list.label}
                                      primaryTypographyProps={{
                                        fontSize: '0.875rem',
                                        fontWeight: isSmartListActive(list.id) ? 600 : 500,
                                        color: isSmartListActive(list.id) ? 'primary.main' : 'text.primary',
                                      }}
                                    />
                                  </ListItemButton>
                                </motion.div>
                              </ListItem>
                            </motion.div>
                          ))}
                        </List>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                <Divider sx={{ my: 2, mx: 2, borderColor: 'rgba(148, 163, 184, 0.1)' }} />

                {/* Projects Section */}
                <motion.div
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Box sx={{ px: 2, py: 1 }}>
                    <Button
                      onClick={() => handleSectionToggle('projects')}
                      sx={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        color: 'text.secondary',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        py: 1,
                        '&:hover': {
                          backgroundColor: 'rgba(99, 102, 241, 0.05)',
                          color: 'primary.main',
                        },
                      }}
                    >
                      Projects
                    </Button>
                  </Box>
                  
                  <AnimatePresence>
                    {expandedSections.projects && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        {loading ? (
                          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                            <CircularProgress size={24} />
                          </Box>
                        ) : (
                          <List dense sx={{ px: 1 }}>
                            {projects.map((project, index) => (
                              <motion.div
                                key={project._id}
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.1 + index * 0.05 }}
                              >
                                <ListItem disablePadding sx={{ mb: 0.5 }}>
                                  <motion.div
                                    whileHover={{ x: 4 }}
                                    transition={{ duration: 0.2 }}
                                    style={{ width: '100%' }}
                                  >
                                    <ListItemButton
                                      selected={project._id === activeProjectId}
                                      onClick={() => handleProjectClick(project._id)}
                                      sx={{
                                        borderRadius: '8px',
                                        mx: 1,
                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                        '&.Mui-selected': {
                                          backgroundColor: 'rgba(99, 102, 241, 0.15)',
                                          borderLeft: '3px solid',
                                          borderLeftColor: project.color,
                                          '&:hover': {
                                            backgroundColor: 'rgba(99, 102, 241, 0.2)',
                                          },
                                        },
                                        '&:hover': {
                                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                        },
                                      }}
                                    >
                                      <ListItemIcon sx={{ minWidth: 36 }}>
                                        <Box
                                          sx={{
                                            width: 12,
                                            height: 12,
                                            backgroundColor: project.color,
                                            borderRadius: '50%',
                                            boxShadow: `0 0 8px ${alpha(project.color, 0.6)}`,
                                            mr: 1,
                                          }}
                                        />
                                        <ProjectIcon sx={{ 
                                          color: project._id === activeProjectId ? project.color : 'text.secondary',
                                          fontSize: '1.2rem',
                                        }} />
                                      </ListItemIcon>
                                      <ListItemText
                                        primary={project.name}
                                        secondary={project.description}
                                        primaryTypographyProps={{
                                          fontSize: '0.875rem',
                                          fontWeight: project._id === activeProjectId ? 600 : 500,
                                          color: project._id === activeProjectId ? 'primary.main' : 'text.primary',
                                        }}
                                        secondaryTypographyProps={{
                                          fontSize: '0.75rem',
                                          color: 'text.secondary',
                                        }}
                                      />
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        {project.isDefault && (
                                          <StarIcon sx={{ color: 'warning.main', fontSize: '1rem' }} />
                                        )}
                                        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                          <IconButton
                                            size="small"
                                            onClick={(e) => handleMenuOpen(e, project)}
                                            sx={{
                                              borderRadius: '4px',
                                              '&:hover': {
                                                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                              },
                                            }}
                                          >
                                            <MoreVertIcon sx={{ fontSize: '1rem' }} />
                                          </IconButton>
                                        </motion.div>
                                      </Box>
                                    </ListItemButton>
                                  </motion.div>
                                </ListItem>
                              </motion.div>
                            ))}
                          </List>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Box>

              {/* Footer with Add Project Button */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Box 
                  sx={{ 
                    p: 2, 
                    borderTop: '1px solid rgba(148, 163, 184, 0.1)',
                    background: 'rgba(30, 41, 59, 0.5)',
                  }}
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={handleCreateProject}
                      sx={{
                        borderRadius: '8px',
                        py: 1,
                        backgroundColor: 'rgba(30, 41, 59, 0.5)',
                        borderColor: 'rgba(148, 163, 184, 0.2)',
                        color: 'text.primary',
                        fontWeight: 500,
                        '&:hover': {
                          borderColor: 'primary.main',
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                          color: 'primary.main',
                          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.2)',
                        },
                      }}
                    >
                      New Project
                    </Button>
                  </motion.div>
                </Box>
              </motion.div>
            </Drawer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleEditProject}>
          <ListItemIcon>
            <EditIcon />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleSetDefault}>
          <ListItemIcon>
            {selectedProject?.isDefault ? <StarIcon /> : <StarBorderIcon />}
          </ListItemIcon>
          <ListItemText>
            {selectedProject?.isDefault ? 'Remove Default' : 'Set as Default'}
          </ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleDeleteProject} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <DeleteIcon color="error" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Create Project Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Project</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Project Name"
            fullWidth
            variant="outlined"
            value={projectForm.name}
            onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (optional)"
            fullWidth
            multiline
            rows={2}
            variant="outlined"
            value={projectForm.description}
            onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2">Color:</Typography>
            <input
              type="color"
              value={projectForm.color}
              onChange={(e) => setProjectForm({ ...projectForm, color: e.target.value })}
              style={{ width: 40, height: 40, border: 'none', borderRadius: 4 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateSubmit} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Project Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Project</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Project Name"
            fullWidth
            variant="outlined"
            value={projectForm.name}
            onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (optional)"
            fullWidth
            multiline
            rows={2}
            variant="outlined"
            value={projectForm.description}
            onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2">Color:</Typography>
            <input
              type="color"
              value={projectForm.color}
              onChange={(e) => setProjectForm({ ...projectForm, color: e.target.value })}
              style={{ width: 40, height: 40, border: 'none', borderRadius: 4 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Project Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Project</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{selectedProject?.name}"? 
            This action cannot be undone and will delete all todos in this project.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ProjectSidebar;