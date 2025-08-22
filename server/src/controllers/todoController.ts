import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { Todo } from '../models';

interface AuthRequest extends Request {
  user?: any;
}

export const getTodos = async (req: AuthRequest, res: Response) => {
  try {
    const { category, completed, priority } = req.query;
    const filter: any = { user: req.user._id };

    if (category) filter.category = category;
    if (completed !== undefined) filter.completed = completed === 'true';
    if (priority) filter.priority = priority;

    const todos = await Todo.find(filter).sort({ position: 1, createdAt: -1 });
    res.json(todos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createTodo = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, priority, dueDate, category, tags } = req.body;

    // Get the highest position for new todo
    const lastTodo = await Todo.findOne({ user: req.user._id }).sort({ position: -1 });
    const position = lastTodo ? lastTodo.position + 1 : 0;

    const todo = new Todo({
      title,
      description,
      priority: priority || 'medium',
      dueDate,
      category: category || 'General',
      tags: tags || [],
      user: req.user._id,
      position
    });

    await todo.save();
    res.status(201).json(todo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateTodo = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const todo = await Todo.findOne({ _id: id, user: req.user._id });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    Object.assign(todo, updates);
    await todo.save();

    res.json(todo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteTodo = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const todo = await Todo.findOneAndDelete({ _id: id, user: req.user._id });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const reorderTodos = async (req: AuthRequest, res: Response) => {
  try {
    const { todoIds } = req.body;

    // Update positions for each todo
    const updatePromises = todoIds.map((id: string, index: number) =>
      Todo.findOneAndUpdate(
        { _id: id, user: req.user._id },
        { position: index },
        { new: true }
      )
    );

    await Promise.all(updatePromises);
    res.json({ message: 'Todos reordered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const toggleComplete = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const todo = await Todo.findOne({ _id: id, user: req.user._id });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    todo.completed = !todo.completed;
    await todo.save();

    res.json(todo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};