import express from 'express';
import { body } from 'express-validator';
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  reorderTodos,
  toggleComplete
} from '../controllers/todoController';
import { auth } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(auth);

// Get all todos
router.get('/', getTodos);

// Create todo
router.post('/', [
  body('title').trim().isLength({ min: 1 }).withMessage('Title is required')
], createTodo);

// Update todo
router.put('/:id', updateTodo);

// Delete todo
router.delete('/:id', deleteTodo);

// Reorder todos
router.post('/reorder', [
  body('todoIds').isArray().withMessage('Todo IDs must be an array')
], reorderTodos);

// Toggle complete
router.patch('/:id/toggle', toggleComplete);

export default router;