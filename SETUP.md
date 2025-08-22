# Setup Instructions

## Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB** (running locally or provide connection string)

## MongoDB Setup

### Option 1: Install MongoDB locally
Download and install MongoDB Community Server from https://www.mongodb.com/try/download/community

### Option 2: Use MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string and update `.env` file in server directory

### Option 3: Use Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start MongoDB** (if using local installation)

3. **Start the application:**
   ```bash
   npm run dev
   ```

The frontend will be available at http://localhost:3000
The backend API will be available at http://localhost:5000

## Current Status

✅ **Frontend is running** on port 3000
- React app with Material-UI
- Authentication forms
- Todo management interface
- Search and filtering
- Dark/light theme toggle

❌ **Backend needs MongoDB** to run
- API endpoints are ready
- Database models are configured
- JWT authentication implemented

## Testing without Backend

The frontend will display authentication forms. Since the backend isn't connected to MongoDB yet, you'll see connection errors in the network tab, but you can still navigate the UI and see the interface design.