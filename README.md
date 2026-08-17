# PouchApp - Manufacturing, Production & Sales Management

A complete web application for managing small manufacturing businesses with worker production tracking, sales management, and monthly accounting.

## Features

- **Dashboard**: Real-time overview of production, sales, stock, costs, and profit
- **Material Management**: Track material purchases, quantities, rates, and suppliers
- **Worker Management**: Manage workers with per-pouch rates
- **Production Tracking**: Daily/weekly production entry with automatic labour cost calculation
- **Sales Management**: Record sales with automatic stock reduction
- **Expense Tracking**: Track other business expenses by category
- **Monthly Reports**: Comprehensive reports with charts (production by worker, sales trends, expense vs revenue, profit by month)

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- CORS enabled

### Frontend
- React + Vite
- Tailwind CSS
- Recharts
- React Router
- Axios

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### MongoDB Setup

#### Option 1: Install MongoDB Community Edition (Windows)
1. Download from https://www.mongodb.com/try/download/community
2. Run the installer
3. Create data directory: `mkdir C:\data\db`
4. Start MongoDB: `net start MongoDB`

#### Option 2: Use MongoDB Atlas (Cloud)
1. Sign up at https://www.mongodb.com/atlas/database
2. Create a cluster
3. Get connection string and update `.env`

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the server directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pouchapp
JWT_SECRET=pouchapp_secret_key_2026
```

Start the backend server:
```bash
npm run dev
# or
npm start
```

Seed default admin (optional):
```bash
node seed.js
```

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

## Default Login

After seeding, use these credentials:
- Username: `admin`
- Password: `admin123`

## Usage

1. Open http://localhost:5173 in your browser
2. Login with admin credentials
3. Start managing:
   - Add workers with their per-pouch rates
   - Record material purchases
   - Enter daily production for each worker
   - Record sales
   - Add other expenses
   - View monthly reports with charts

## Project Structure

```
PouchApp/
├── server/
│   ├── src/
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API routes
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Auth middleware
│   │   └── index.js       # Entry point
│   ├── .env
│   ├── package.json
│   └── seed.js
└── client/
    ├── src/
    │   ├── api/           # Axios API calls
    │   ├── components/    # Reusable components
    │   ├── context/       # Auth context
    │   └── pages/         # Page components
    ├── package.json
    └── vite.config.js
```

## Default Ports

- Backend: http://localhost:5000
- Frontend: http://localhost:5173
