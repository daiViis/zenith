# Zenith Todo Application

A modern full-stack todo application built with React, Material-UI, and Node.js.

## Features

- ✅ Create, edit, and delete todos
- 🎯 Drag and drop functionality
- 📱 Responsive Material Design
- 🔐 User authentication
- 🏷️ Categories and tags
- ⏰ Due dates and priorities
- 🌙 Dark/light theme
- 💾 Real-time sync

## Tech Stack

### Frontend
- React 18 with TypeScript
- Material-UI 5
- React DnD for drag and drop
- Redux Toolkit for state management

### Backend
- Node.js with Express
- MongoDB for data persistence
- JWT for authentication

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- MongoDB

### Installation

1. Clone the repository
2. Install client dependencies:
   ```bash
   cd client
   npm install
   ```
3. Install server dependencies:
   ```bash
   cd ../server
   npm install
   ```

### Development

1. Install all dependencies:
   ```bash
   npm run install:all
   ```

2. Start both servers concurrently:
   ```bash
   npm run dev
   ```

   Or start them separately:
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev

   # Terminal 2 - Frontend  
   cd client
   npm start
   ```

The application will be available at `http://localhost:3000` and the API at `http://localhost:5000`.

## Project Structure

```
zenith/
├── client/          # React frontend
├── server/          # Node.js backend
└── README.md        # This file
```

## License

MIT