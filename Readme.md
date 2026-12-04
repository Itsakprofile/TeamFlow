# TeamFlow – Project Management Application

TeamFlow is a role-based project management application built to help teams manage projects, tasks, comments, and activities in one place.

## Technologies Used

**Backend**
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- JWT Authentication
- Argon2 Password Hashing

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

## Features

- User registration and login
- JWT-based authentication
- Role-based access control
- Admin, Project Manager, and Developer roles
- Project creation and management
- Task creation and assignment
- Task status management
- Project member management
- Comments on tasks
- Activity logs
- Role-based dashboard statistics
- Admin user management

## Project Structure

```text
Teams_Flow/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── database.py
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── Readme.md
```

## Requirements

- Python 3.10 or later
- Node.js and npm
- PostgreSQL
- Git

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Itsakprofile/TeamFlow.git
cd TeamFlow
```

### 2. Backend setup

From the project root directory:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Create a `.env` file using `.env.example` and configure your PostgreSQL database credentials and JWT secret key.

Create a PostgreSQL database named `teamflow_db` if it does not already exist.

Start the backend:

```bash
python -m uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 3. Frontend setup

Open a new terminal from the project root directory.

Navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: http://localhost:5173

### 4. Run backend tests

From the backend directory:

```bash
python -m pytest tests/ -v -o addopts=""
```

## Authentication and Authorization

TeamFlow uses JWT authentication and password hashing to protect user accounts.

Access to projects, tasks, comments, activity logs, and user management is controlled according to user roles and permissions.

## Author

**Aravind K**

GitHub: https://github.com/Itsakprofile

---

