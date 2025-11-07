# Ghar Mitra - PG Management System

A full-stack application for managing PG (Paying Guest) accommodations, connecting students with PG owners.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB (optional - uses in-memory storage if not configured)

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```
   
   Or install separately:
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd backend && npm install
   
   # Install frontend dependencies
   cd ../frontend && npm install
   ```

2. **Set up environment variables:**
   ```bash
   cd backend
   cp .env.example .env
   ```
   
   Edit `.env` and set your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d
   
   # Optional: MongoDB (if not set, uses in-memory storage)
   # MONGO_URI=mongodb://localhost:27017/ghar-mitra
   # MONGO_DB=ghar-mitra
   ```

### Running the Application

**Development Mode (Recommended):**
```bash
# From root directory - runs backend which serves frontend via Vite
npm run dev
```

The application will be available at:
- Frontend + Backend: `http://localhost:5000`
- API endpoints: `http://localhost:5000/api/*`

**Alternative - Run separately:**
```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Frontend (if you want separate dev server)
npm run dev:frontend
```

### Production Build

```bash
# Build frontend
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
PG/
├── backend/              # Express.js backend
│   ├── config/          # Database & JWT configuration
│   ├── constants/       # Constants (roles, status)
│   ├── controllers/     # Route handlers
│   ├── middlewares/     # Auth, role, error handlers
│   ├── models/          # Mongoose models + Zod schemas
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   ├── validations/     # Input validation
│   └── server.js        # Main entry point
│
└── frontend/            # React + TypeScript frontend
    ├── src/
    │   ├── components/  # React components
    │   ├── pages/       # Page components
    │   ├── lib/         # Utilities & auth
    │   └── types/       # TypeScript types
    └── vite.config.js   # Vite configuration
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### PG Listings
- `GET /api/pg-listings` - Get all PG listings (with filters)
- `GET /api/pg-listings/:id` - Get PG listing by ID
- `POST /api/pg-listings` - Create PG listing (owner only)
- `PUT /api/pg-listings/:id` - Update PG listing (owner/admin)

### Join Requests
- `POST /api/requests` - Create join request (student only)
- `GET /api/requests/students/:studentId` - Get student's requests
- `GET /api/requests/owners/:ownerId` - Get owner's requests
- `PUT /api/requests/:id` - Update request status (owner/admin)

### Students (Bookings, Payments, Complaints, Reminders)
- See backend README.md for complete API documentation

## 👥 User Roles

1. **Student** - Can search PGs, make requests, file complaints, view payments
2. **Owner** - Can create PG listings, manage requests, handle complaints, record payments
3. **Admin** - Full access to all features

## 🛠️ Technology Stack

### Backend
- Node.js + Express.js
- MongoDB (optional) / In-memory storage
- JWT for authentication
- Zod for validation
- Mongoose for database (when MongoDB is configured)

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS
- Radix UI components
- Zustand for state management
- React Query for data fetching
- Wouter for routing

## 📝 Development Notes

- The backend serves the frontend in development mode via Vite middleware
- All API responses follow the format: `{ success: boolean, message: string, data?: any }`
- Authentication uses JWT tokens stored in Zustand persist
- The app works with in-memory storage by default (no database required)
- MongoDB integration is optional - set `MONGO_URI` to enable

## 🐛 Troubleshooting

**Port already in use:**
- Change `PORT` in backend `.env` file

**Frontend not loading:**
- Make sure you're running from the root directory with `npm run dev`
- Check that backend is running and Vite middleware is active

**API errors:**
- Check browser console for error messages
- Verify backend is running on the correct port
- Ensure CORS is enabled (already configured)

## 📄 License

ISC

