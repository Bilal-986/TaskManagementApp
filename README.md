# Task Management Application

A full-stack task management application built with Django REST Framework and React. This application provides role-based access control, task assignment, tracking, and management capabilities.

## Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Manager, Employee, Viewer)
- User registration and login
- Profile management

### 📋 Task Management
- Create, read, update, and delete tasks
- Task assignment to users
- Status tracking (Assigned, In Progress, Completed, Pending)
- Priority levels (Low, Medium, High, Urgent)
- Due date management with overdue tracking
- Search and filter capabilities

### 📊 Dashboard & Analytics
- Real-time dashboard with task statistics
- Completion rate tracking
- Overdue task alerts
- Recent tasks overview

### 👥 User Management (Admin Only)
- User role management
- Department assignment
- User profile management

## Tech Stack

### Backend
- **Django 5.2.4** - Web framework
- **Django REST Framework 3.16.0** - API framework
- **Django REST Framework Simple JWT 5.5.1** - JWT authentication
- **Django CORS Headers 4.7.0** - CORS support
- **Django Filter 25.1** - Advanced filtering
- **Pillow 11.3.0** - Image processing

### Frontend
- **React 18.2.0** - UI library
- **React Router DOM 6.20.0** - Client-side routing
- **Axios 1.6.0** - HTTP client
- **Tailwind CSS 3.3.6** - CSS framework
- **Headless UI 2.0.0** - Accessible UI components
- **Heroicons 2.0.18** - Icon library

## Project Structure

```
TaskManagementApp/
├── backend/                 # Django backend
│   ├── accounts/           # User management app
│   ├── tasks/             # Task management app
│   ├── backend/           # Django project settings
│   └── manage.py          # Django management script
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/      # React contexts
│   │   └── services/      # API services
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv backend_env
   source backend_env/bin/activate  # On Windows: backend_env\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Create superuser (optional):**
   ```bash
   python manage.py createsuperuser
   ```

6. **Setup test data:**
   ```bash
   python manage.py setup_test_data
   ```

7. **Run development server:**
   ```bash
   python manage.py runserver
   ```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173` or `http://localhost:5174`

## API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `GET /api/auth/profile/` - Get user profile
- `PATCH /api/auth/profile/update/` - Update user profile
- `POST /api/auth/token/refresh/` - Refresh JWT token

### Tasks
- `GET /api/tasks/` - List tasks
- `POST /api/tasks/` - Create task
- `GET /api/tasks/{id}/` - Get task details
- `PATCH /api/tasks/{id}/` - Update task
- `DELETE /api/tasks/{id}/` - Delete task
- `GET /api/tasks/my-tasks/` - Get user's assigned tasks
- `GET /api/tasks/dashboard-stats/` - Get dashboard statistics
- `POST /api/tasks/{id}/update-status/` - Update task status
- `GET /api/tasks/recent/` - Get recent tasks

### Users (Admin/Manager only)
- `GET /api/auth/users/` - List users
- `GET /api/auth/users/{id}/` - Get user details
- `PATCH /api/auth/users/{id}/` - Update user
- `DELETE /api/auth/users/{id}/` - Delete user
- `POST /api/auth/users/{id}/change-role/` - Change user role

## User Roles & Permissions

### Admin
- Full access to all features
- Can manage users and their roles
- Can assign tasks to any user
- Can view all tasks and statistics

### Manager
- Can assign tasks to employees
- Can view all tasks and statistics
- Cannot manage user roles
- Can update task status

### Employee
- Can view and update their assigned tasks
- Can update task status
- Cannot assign tasks to others
- Limited dashboard view

### Viewer
- Can view all tasks (read-only)
- Cannot modify tasks
- Can view dashboard statistics
- Cannot assign tasks

## Test Data

The application comes with pre-configured test data:

### Test Users
- **Admin**: `admin` / `admin123`
- **Manager**: `manager` / `manager123`
- **Employee 1**: `employee1` / `employee123`
- **Employee 2**: `employee2` / `employee123`
- **Employee 3**: `employee3` / `employee123`
- **Viewer**: `viewer` / `viewer123`

### Sample Tasks
- Design Homepage (In Progress, High Priority)
- Implement User Authentication (Completed, Urgent)
- Create Marketing Campaign (Assigned, Medium Priority)
- Database Optimization (Pending, Low Priority)
- Mobile App Testing (In Progress, High Priority)

## Development

### Backend Development
- The Django admin interface is available at `http://localhost:8000/admin/`
- API documentation can be accessed through the Django REST Framework browsable API
- Use `python manage.py shell` for Django shell access

### Frontend Development
- The application uses Vite for fast development
- Hot module replacement is enabled
- ESLint is configured for code quality
- Tailwind CSS is used for styling

## Troubleshooting

### Common Issues

#### CORS Error
If you encounter a CORS error like:
```
Access to XMLHttpRequest at 'http://localhost:8000/api/auth/login/' from origin 'http://localhost:5174' has been blocked by CORS policy
```

**Solution:**
1. Ensure the backend server is running on port 8000
2. Check that the frontend port is included in CORS settings
3. Restart the backend server after making CORS changes
4. Clear browser cache and try again

#### PostCSS Configuration Error
If you encounter a PostCSS configuration error like:
```
[ReferenceError] module is not defined in ES module scope
```

**Solution:**
1. Delete the `node_modules` folder and `package-lock.json`
2. Reinstall dependencies: `npm install`
3. If the issue persists, try using the CommonJS config:
   ```bash
   mv postcss.config.js postcss.config.js.backup
   mv postcss.config.cjs postcss.config.js
   ```

#### Port Already in Use
If you get a "port already in use" error:
```bash
# Kill processes on port 5173/5174 (frontend)
lsof -ti:5173 | xargs kill -9
lsof -ti:5174 | xargs kill -9

# Kill processes on port 8000 (backend)
lsof -ti:8000 | xargs kill -9
```

#### React Version Compatibility
If you encounter React version issues:
1. Check that all React-related packages are compatible
2. Use the versions specified in package.json
3. Clear npm cache: `npm cache clean --force`

#### Tailwind CSS Not Working
If Tailwind styles are not applied:
1. Ensure `@tailwind` directives are in `src/index.css`
2. Check that `tailwind.config.cjs` is properly configured
3. Restart the development server

#### Login API Error
If you get `net::ERR_FAILED` when trying to login:
1. Ensure both servers are running
2. Check CORS settings include the correct frontend port
3. Verify the admin user exists with correct credentials
4. Test the API manually:
   ```bash
   curl -X POST http://localhost:8000/api/auth/login/ \
     -H 'Content-Type: application/json' \
     -d '{"username": "admin", "password": "admin123"}'
   ```

## Deployment

### Backend Deployment
1. Set `DEBUG = False` in settings.py
2. Configure your database (PostgreSQL recommended for production)
3. Set up environment variables for sensitive data
4. Configure static file serving
5. Set up a production WSGI server (Gunicorn recommended)

### Frontend Deployment
1. Build the application: `npm run build`
2. Serve the `dist` folder with a web server
3. Configure environment variables for API endpoints

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository. 