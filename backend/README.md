# Ghar Mitra Backend

Backend API for the Ghar Mitra PG management system.

## Folder Structure

```
ghar-mitra-backend/
├── 📁 config/
│   ├── db.js                 # Database connection (MongoDB)
│   └── jwt.js                # JWT helper functions
├── 📁 controllers/            # All route logic here
│   ├── authController.js     # Login, signup, roles
│   ├── pgController.js       # PG CRUD operations
│   ├── joinRequestController.js  # Handle join requests flow
│   └── studentController.js  # Manage students for owners
├── 📁 models/                 # Mongoose models (future use)
├── 📁 routes/                 # Route definitions (Express routers)
│   ├── authRoutes.js
│   ├── pgRoutes.js
│   ├── joinRequestRoutes.js
│   └── studentRoutes.js
├── 📁 middlewares/
│   ├── authMiddleware.js     # Verify JWT token
│   ├── roleMiddleware.js     # Check if user is owner or student
│   └── errorHandler.js       # Centralized error handling
├── 📁 utils/
│   └── responseHandler.js    # Consistent success/error responses
├── 📁 validations/
│   ├── authValidation.js     # Input validation (Zod)
│   └── pgValidation.js
├── 📁 services/
│   ├── userService.js        # Reusable user-related logic
│   ├── pgService.js          # PG-related business logic
│   └── joinRequestService.js # Request handling logic
├── 📁 constants/
│   ├── roles.js              # OWNER, STUDENT constants
│   └── status.js             # JOIN_REQUEST_STATUS enums
├── 📁 tests/                  # Unit/integration tests
├── .env                       # Environment variables
├── package.json
├── server.js                   # Main entry file (start Express app)
└── routes.js                   # Route registration
```

## API Routes

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### PG Listings (`/api/pg-listings`)
- `GET /api/pg-listings` - Get all PG listings (with filters)
- `GET /api/pg-listings/:id` - Get PG listing by ID
- `POST /api/pg-listings` - Create PG listing (owner only)
- `PUT /api/pg-listings/:id` - Update PG listing (owner/admin)
- `GET /api/pg-listings/owners/:ownerId/listings` - Get owner's listings

### Join Requests (`/api/requests`)
- `POST /api/requests` - Create join request (student only)
- `GET /api/requests/students/:studentId` - Get student's requests
- `GET /api/requests/owners/:ownerId` - Get owner's requests
- `PUT /api/requests/:id` - Update request status (owner/admin)

### Students (`/api/students`)
- `GET /api/students/:studentId/bookings` - Get student bookings
- `GET /api/students/owners/:ownerId/bookings` - Get owner bookings
- `POST /api/students/bookings` - Create booking (owner only)
- `GET /api/students/:studentId/payments` - Get student payments
- `GET /api/students/owners/:ownerId/payments` - Get owner payments
- `POST /api/students/payments` - Create payment (owner only)
- `GET /api/students/:studentId/complaints` - Get student complaints
- `GET /api/students/owners/:ownerId/complaints` - Get owner complaints
- `GET /api/students/complaints/all` - Get all complaints (admin only)
- `POST /api/students/complaints` - Create complaint (student only)
- `PUT /api/students/complaints/:id` - Update complaint
- `GET /api/students/:studentId/reminders` - Get student reminders
- `GET /api/students/owners/:ownerId/reminders` - Get owner reminders
- `POST /api/students/reminders` - Create reminder (owner only)
- `PUT /api/students/reminders/:id` - Update reminder

## Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
MONGO_URI=mongodb://localhost:27017/ghar-mitra
MONGO_DB=ghar-mitra
NODE_ENV=development
```

## Installation

```bash
npm install
```

## Running

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## Architecture

- **Controllers**: Handle HTTP requests and responses
- **Services**: Business logic and data operations
- **Routes**: Define API endpoints and middleware
- **Middlewares**: Authentication, authorization, error handling
- **Validations**: Input validation using Zod schemas
- **Constants**: Shared constants and enums
- **Utils**: Reusable utility functions

## Storage

Currently using in-memory storage (`storage.runtime.js`). MongoDB support is available via `config/db.js` when `MONGO_URI` is set.

