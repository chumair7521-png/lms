# Learning Management System (LMS)

A full-stack Learning Management System built with the MERN stack featuring role-based access control, course management, and progress tracking.

## Features

- **User Authentication**: Secure JWT-based authentication with access and refresh tokens
- **Role-Based Access Control**: Three distinct user roles (Admin, Instructor, Student)
- **Course Management**: Full CRUD operations for courses and lessons
- **Enrollment System**: Students can enroll in courses and track progress
- **Instructor Assignment**: Admins can assign instructors to courses
- **Progress Tracking**: Students can track their completion status for each lesson
- **Professional UI**: Clean, minimal design with green accents

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication (Access + Refresh tokens)
- bcryptjs for password hashing
- Express Validator for input validation

### Frontend
- React 18 with Vite
- React Router v6
- Axios for API calls
- Custom SCSS (No UI library)
- Context API for state management

## Project Structure

```
umair_project/
├── server/                 # Backend API
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── models/        # Mongoose models
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Custom middleware
│   │   ├── routes/        # API routes
│   │   ├── utils/         # Utility functions
│   │   └── server.js      # Entry point
│   └── package.json
│
└── client/                # Frontend React app
    ├── src/
    │   ├── components/    # Reusable components
    │   ├── context/       # React Context
    │   ├── pages/         # Page components
    │   ├── routes/        # Route configuration
    │   ├── services/      # API services
    │   ├── styles/        # SCSS files
    │   └── utils/         # Utility functions
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

#### 1. Clone the repository

```bash
cd umair_project
```

#### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lms_db
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
NODE_ENV=development
```

**Note**: The JWT secrets have already been generated in the `.env` file.

#### 3. Setup Frontend

```bash
cd ../client
npm install
```

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Running the Application

#### 1. Start MongoDB

Make sure MongoDB is running on your machine:

```bash
# If using local MongoDB
mongod
```

Or use MongoDB Atlas by updating the `MONGODB_URI` in `server/.env`.

#### 2. Start Backend Server

```bash
cd server
npm run dev
```

The server will run on http://localhost:5000

#### 3. Start Frontend Development Server

Open a new terminal:

```bash
cd client
npm run dev
```

The client will run on http://localhost:5173

### Default User Roles

You can register users with different roles:

- **Admin**: Full system access
- **Instructor**: Can create and manage courses
- **Student**: Can enroll in courses and track progress

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (Admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)
- `PATCH /api/users/:id/role` - Change user role (Admin)

### Courses
- `GET /api/courses` - Get all published courses
- `GET /api/courses/my-courses` - Get instructor's courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course
- `PATCH /api/courses/:id/instructor` - Assign instructor (Admin)
- `PATCH /api/courses/:id/publish` - Publish/unpublish course

### Lessons
- `GET /api/lessons/course/:courseId` - Get lessons for a course
- `GET /api/lessons/:id` - Get lesson by ID
- `POST /api/lessons` - Create lesson
- `PUT /api/lessons/:id` - Update lesson
- `DELETE /api/lessons/:id` - Delete lesson
- `PATCH /api/lessons/:id/publish` - Publish/unpublish lesson

### Enrollments
- `GET /api/enrollments/my-enrollments` - Get student's enrollments
- `GET /api/enrollments/course/:courseId/students` - Get course students
- `POST /api/enrollments/enroll` - Enroll in course
- `DELETE /api/enrollments/:id` - Drop course

### Progress
- `GET /api/progress/enrollment/:enrollmentId` - Get progress
- `GET /api/progress/course/:courseId` - Get student's course progress
- `POST /api/progress/mark-complete` - Mark lesson complete
- `PUT /api/progress/:id/notes` - Update lesson notes

## Design System

### Colors
- **Black**: #0A0A0A (Main text)
- **Dark Gray**: #1A1A1A (Cards, elevated surfaces)
- **Gray**: #404040 (Secondary text)
- **Light Gray**: #E0E0E0 (Borders, dividers)
- **White**: #FFFFFF (Backgrounds)
- **Green**: #00C853 (Primary actions, accent)
- **Green Dark**: #00A344 (Hover states)

### Typography
- **Font Family**: System fonts for performance
- **Headings**: Inter/Poppins fallback
- **Font Sizes**: 12px, 14px, 16px, 18px, 24px, 32px, 48px

## Features by Role

### Admin
- View system statistics (users, courses, enrollments)
- Manage all users (create, edit, delete, change roles)
- Manage all courses
- Assign instructors to courses

### Instructor
- View assigned courses
- Create and manage courses
- Create and manage lessons
- View enrolled students
- Track student progress

### Student
- Browse available courses
- Enroll in courses
- Track course progress
- Complete lessons
- Take notes on lessons

## Security Features

- Password hashing with bcrypt (10 rounds)
- JWT-based authentication
- HTTP-only cookies for refresh tokens
- Protected routes with role-based access control
- Input validation on all endpoints
- CORS configuration
- XSS and injection prevention

## Development

### Backend Scripts
```bash
npm start       # Start server
npm run dev     # Start with nodemon
```

### Frontend Scripts
```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run preview # Preview production build
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using the MERN stack
# lms
