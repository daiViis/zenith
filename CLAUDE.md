# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Full-Stack Development
- `npm run dev` - Start both client and server concurrently
- `npm run install:all` - Install dependencies for all projects

### Client Commands (React Frontend)
- `cd client && npm start` - Start development server (port 3000)  
- `cd client && npm run build` - Build production bundle
- `cd client && npm test` - Run Jest/React Testing Library tests
- `npm run client:dev` - Start client from root directory
- `npm run client:build` - Build client from root directory

### Server Commands (Node.js Backend)
- `cd server && npm run dev` - Start development server with nodemon (port 5000)
- `cd server && npm run build` - Compile TypeScript to JavaScript
- `cd server && npm start` - Run compiled JavaScript from dist/
- `npm run server:dev` - Start server from root directory
- `npm run server:start` - Start production server from root directory

### Production Commands
- `npm run build` - Build both client and server
- `npm start` - Start production server only

## Architecture Overview

### Frontend (Client)
- **Framework**: React 19 with TypeScript 4.9
- **State Management**: Redux Toolkit 2.8 with slices for auth and todos
- **UI Library**: Material-UI 7.3 (@mui/material) with Emotion styling
- **Key Features**: 
  - Drag & drop functionality (react-dnd 16.0)
  - Date pickers (@mui/x-date-pickers 8.10)
  - Calendar and board views
  - Bulk operations and smart lists
  - Dark/light theme toggle
  - Keyboard shortcuts
  - Natural language parsing
  - Responsive design
- **Store Structure**: 
  - `authSlice`: User authentication state
  - `todoSlice`: Todos, categories, filters, sorting, grouping, bulk operations

### Backend (Server)
- **Framework**: Express.js 5.1 with TypeScript 5.9
- **Database**: MongoDB 8.17 with Mongoose ODM
- **Authentication**: JWT tokens with bcryptjs password hashing
- **Validation**: express-validator for input validation
- **API Structure**: RESTful routes under `/api/auth` and `/api/todos`
- **Environment**: Requires `MONGODB_URI` or defaults to `mongodb://localhost:27017/zenith-todo`
- **Development**: nodemon for hot reloading, ts-node for TypeScript execution

### Data Models
- **User**: Authentication with name, email, password (models/User.ts)
- **Todo**: Full-featured todos with priority, due dates, categories, tags, subtasks, positioning (models/Todo.ts)
- **Category**: User-specific categories with colors (models/Category.ts)

### Project Structure
```
zenith/
├── client/          # React frontend (port 3000)
│   ├── src/
│   │   ├── components/  # 20+ UI components including:
│   │   │   ├── BoardView.tsx        # Kanban board layout
│   │   │   ├── CalendarView.tsx     # Calendar interface
│   │   │   ├── DraggableTodoItem.tsx # Drag & drop todo items
│   │   │   ├── BulkOperations.tsx   # Bulk selection/operations
│   │   │   ├── FilterBar.tsx        # Search and filter controls
│   │   │   ├── SmartLists.tsx       # Dynamic todo categorization
│   │   │   └── LoginModal.tsx       # Authentication UI
│   │   ├── pages/       # Route-level components (AuthPage, TodoPage)
│   │   ├── store/       # Redux store with authSlice & todoSlice
│   │   ├── services/    # API service layers (authService, todoService)
│   │   ├── hooks/       # Custom React hooks (keyboard shortcuts, selectors)
│   │   ├── types/       # TypeScript type definitions
│   │   └── utils/       # Helper utilities (natural language, sorting, localStorage)
├── server/          # Node.js backend (port 5000)
│   └── src/
│       ├── controllers/ # Route handlers (authController, todoController)
│       ├── models/      # Mongoose schemas (User, Todo, Category)
│       ├── routes/      # Express route definitions (auth, todos)
│       └── middleware/  # Authentication middleware
├── CLAUDE.md        # Development guidance for Claude Code
├── README.md        # Project overview and basic setup
├── SETUP.md         # Detailed setup instructions
└── package.json     # Root package.json with workspace scripts
```

## Development Setup Requirements

1. **MongoDB**: Must be running locally or provide `MONGODB_URI` environment variable
2. **Node.js**: Version 16 or higher
3. **Dependencies**: Run `npm run install:all` to install all packages

## Key Technical Details

### Frontend Features
- **TypeScript**: Strict typing with React 19 support
- **Material-UI**: Custom theming with dark/light mode toggle
- **State Management**: Redux Toolkit with persistence
- **Drag & Drop**: Full drag-and-drop support across different views
- **Views**: List, Board (Kanban), and Calendar views
- **Smart Features**: Natural language parsing, bulk operations, keyboard shortcuts
- **Testing**: React Testing Library and Jest configured

### Backend Features  
- **API Validation**: express-validator for input sanitization
- **CORS**: Configured for cross-origin requests
- **Authentication**: JWT-based auth with bcryptjs hashing
- **Database**: MongoDB with Mongoose ODM, models for User/Todo/Category
- **Development**: Hot reloading with nodemon, TypeScript compilation
- **Testing**: No test framework configured yet

### Current Status
- ✅ Frontend fully functional with rich todo management features
- ✅ Backend API complete with authentication and CRUD operations
- ❌ Backend requires MongoDB connection to function
- ✅ All dependencies installed and up-to-date
- https://github.com/daiViis/zenith.git We are using this Git repository for this project