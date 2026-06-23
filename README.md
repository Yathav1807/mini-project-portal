# Mini Project Management Portal (Boardy)

A premium, full-stack Task Management Board application designed to streamline personal workflows and tasks. Built using **React + Axios + Vanilla CSS** for the frontend, and **Node.js + Express + Sequelize + MySQL** for the backend.

---

## Features

### Core Requirements
- **View Tasks**: Real-time display of all tasks in clean, responsive cards.
- **Create Tasks**: Forms with active client-side and server-side validations.
- **Toggle Task Status**: One-click updates (Pending $\rightarrow$ In Progress $\rightarrow$ Completed).
- **Delete Tasks**: Secure task removal with interactive user confirmations.
- **Status Filter**: Fast toggling between All, Pending, In Progress, and Completed states.

### Advanced Features (Bonus)
- **User Login & Registration**: JWT-based session security protecting user-specific task scopes.
- **Dynamic Task Searching**: Live, debounced search filtering titles and descriptions.
- **Sort by Created Date**: Easily re-order tasks (Newest First vs. Oldest First).
- **Pagination**: Optimized rendering of tasks with adjustable page views (default 5 items/page).
- **Real-Time Board Statistics**: Live indicators detailing Total, Pending, In Progress, and Completed counters.
- **System Dark Mode**: High-fidelity glassmorphism themes toggleable at runtime.
- **Automated Integration Tests**: Built-in backend integration test suite.

---

## Expected Folder Structure

```text
mini-project-portal/
├── package.json              # Orchestrates concurrently starting both servers
├── README.md                 # Project Setup & Documentation
├── backend/
│   ├── package.json          # Backend dependencies (express, sequelize, mysql2)
│   ├── .env.example          # Environment variables template
│   ├── server.js             # Server launching entrypoint
│   ├── app.js                # Express app routes and configuration
│   ├── config/
│   │   └── db.js             # Sequelize connection to MySQL
│   ├── controllers/
│   │   ├── authController.js # Handles Register / Login REST logics
│   │   └── taskController.js # Handles Task CRUDS (sort, search, pagination)
│   ├── middleware/
│   │   └── authMiddleware.js # Restricts routes using JWT token verify
│   ├── models/
│   │   ├── User.js           # User table model
│   │   └── Task.js           # Task table model
│   └── tests/
│       └── api.test.js       # Jest + Supertest suite
└── frontend/
    ├── package.json          # Frontend dependencies (react, axios, router, vite)
    ├── vite.config.js        # Vite configuration & backend proxy setting
    ├── index.html            # Entry HTML page
    └── src/
        ├── index.css         # Modern, high-end Dark/Light CSS design system
        ├── main.jsx          # React renderer root
        ├── App.jsx           # App wrapper with Theme and Router context
        ├── components/
        │   ├── Header.jsx    # Sticky navigation bar with Dark Mode toggle
        │   ├── PrivateRoute.jsx # Secures dashboard routes from guests
        │   ├── Spinner.jsx   # Loading screen overlay
        │   ├── TaskCard.jsx  # Task visual component & action buttons
        │   └── TaskStats.jsx # Task metric counter cards
        ├── pages/
        │   ├── DashboardPage.jsx # Main task view page
        │   ├── AddTaskPage.jsx   # Add task form with validators
        │   ├── LoginPage.jsx     # User login screen
        │   └── RegisterPage.jsx  # User registration screen
        └── services/
            ├── api.js        # Axios instance configured with JWT interceptors
            └── auth.js       # Auth helpers (login, register, session store)
```

---

## Technical Assumptions

1. **MySQL Database**: A MySQL Server is running locally on port `3306`. The database user credentials (default username: `root`) are supplied via `.env`.
2. **Auto-Database Creation**: The database connection helper will attempt to automatically run a `CREATE DATABASE IF NOT EXISTS project_portal_db;` command if permissions allow. If this fails, the user must create the database manually.
3. **Database Sync**: Sequelize automatically syncs models and generates appropriate table schemas on server boot (`users` and `tasks` tables).
4. **Isolated Task Scopes**: Tasks belong to specific users. Upon login, users will only view, create, edit, or delete tasks associated with their own `userId`.

---

## Setup Steps

### 1. MySQL Setup
Make sure your MySQL server is running (default port `3306`).
You do **not** need to manually create the database. The server configuration will attempt to auto-create `project_portal_db` (development) and `project_portal_db_test` (for testing) on startup.

### 2. Configure Environment Variables
Navigate into the `backend/` directory and configure the environment variables:
1. Copy `.env.example` to `.env`
2. Open `.env` and set your MySQL root password:
   ```env
   DB_PASS=your_actual_mysql_root_password
   ```

### 3. Install All Dependencies
From the **root directory** (`mini-project-portal/`), run the following command to install dependencies for the root, frontend, and backend projects:
```bash
npm run install-all
```

### 4. Run the Application
Start both the Express backend and React frontend concurrently from the root directory:
```bash
npm start
```
- Frontend will open on: `http://localhost:3000`
- Backend will run on: `http://localhost:5000`

### 5. Run Integration Tests
To run the automated API backend tests:
1. Navigate into the `backend/` folder:
   ```bash
   cd backend
   ```
2. Run the test suite:
   ```bash
   npm test
   ```

---

## API Documentation

All routes (except Auth and Health) require a valid JWT token passed in the header as:
`Authorization: Bearer <your_jwt_token>`

### 1. Health check
- **GET** `/api/health`
- **Description**: Verifies API is running.
- **Response**:
  ```json
  { "status": "healthy", "timestamp": "2026-06-22T17:00:00.000Z" }
  ```

### 2. User Authentication

#### A. Register User
- **POST** `/api/auth/register`
- **Request Body**:
  ```json
  {
    "name": "Alex Mercer",
    "email": "alex@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "id": 1,
    "name": "Alex Mercer",
    "email": "alex@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

#### B. Login User
- **POST** `/api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "alex@example.com",
    "password": "securepassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "name": "Alex Mercer",
    "email": "alex@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

---

### 3. Task Management (Protected)

#### A. Fetch Tasks (with pagination, sort, search, filters)
- **GET** `/api/tasks`
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**:
  - `page`: Page index (default: `1`)
  - `limit`: Tasks per page (default: `5`)
  - `status`: Filter by status (`All`, `Pending`, `In Progress`, `Completed`)
  - `search`: Searches matching text in title/description
  - `sort`: Order by date (`newest`, `oldest`)
- **Response (200 OK)**:
  ```json
  {
    "tasks": [
      {
        "id": 5,
        "title": "Set up database models",
        "description": "Create Sequelize models for User and Task schemas in Node.js.",
        "status": "In Progress",
        "userId": 1,
        "createdAt": "2026-06-22T12:00:00.000Z",
        "updatedAt": "2026-06-22T12:15:00.000Z"
      }
    ],
    "pagination": {
      "totalItems": 12,
      "totalPages": 3,
      "currentPage": 1,
      "limit": 5
    },
    "stats": {
      "total": 12,
      "pending": 4,
      "inProgress": 3,
      "completed": 5
    }
  }
  ```

#### B. Create Task
- **POST** `/api/tasks`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "title": "Integrate authentication flow",
    "description": "Connect login page with backend REST endpoints using Axios interceptors.",
    "status": "Pending"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "id": 6,
    "title": "Integrate authentication flow",
    "description": "Connect login page with backend REST endpoints using Axios interceptors.",
    "status": "Pending",
    "userId": 1,
    "createdAt": "2026-06-22T13:00:00.000Z",
    "updatedAt": "2026-06-22T13:00:00.000Z"
  }
  ```

#### C. Update Task Status / Details
- **PUT** `/api/tasks/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body** (Status update example):
  ```json
  {
    "status": "Completed"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "id": 6,
    "title": "Integrate authentication flow",
    "description": "Connect login page with backend REST endpoints using Axios interceptors.",
    "status": "Completed",
    "userId": 1,
    "createdAt": "2026-06-22T13:00:00.000Z",
    "updatedAt": "2026-06-22T13:30:00.000Z"
  }
  ```

#### D. Delete Task
- **DELETE** `/api/tasks/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
  ```json
  {
    "message": "Task deleted successfully"
  }
  ```
