export const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123'
};

export const testTodos = [
  {
    title: 'Complete project documentation',
    description: 'Write comprehensive documentation for the todo application',
    priority: 'high' as const,
    category: 'Work',
    tags: ['documentation', 'project'],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Buy groceries',
    description: 'Milk, eggs, bread, and vegetables',
    priority: 'medium' as const,
    category: 'Personal',
    tags: ['shopping', 'food'],
  },
  {
    title: 'Review pull requests',
    description: 'Check and approve pending pull requests',
    priority: 'high' as const,
    category: 'Work',
    tags: ['code-review', 'development'],
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: 'Call dentist',
    description: 'Schedule annual checkup appointment',
    priority: 'low' as const,
    category: 'Personal',
    tags: ['health', 'appointment'],
  },
  {
    title: 'Implement drag and drop',
    description: 'Add drag and drop functionality to todo items',
    priority: 'medium' as const,
    category: 'Work',
    tags: ['feature', 'ui'],
    completed: true,
  }
];