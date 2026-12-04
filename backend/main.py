
from fastapi import FastAPI
from sqlalchemy import text
from database import engine, Base
from fastapi.middleware.cors import CORSMiddleware

# Model imports
from models.user import User
from models.project import Project
from models.task import Task
from models.project_member import ProjectMember
from models.comment import Comment
from models.activity_log import ActivityLog

# Router imports
from routes.auth import router as auth_router
from routes.project import router as project_router
from routes.task import router as task_router
from routes.dashboard import router as dashboard_router
from routes.project_member import router as project_member_router
from routes.user import router as user_router
from routes.comment import router as comment_router
from routes.activity_log import router as activity_log_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TeamFlow API",
    description="Project and Task Management System",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(project_router)
app.include_router(task_router)
app.include_router(dashboard_router)
app.include_router(project_member_router)
app.include_router(user_router)
app.include_router(comment_router)
app.include_router(activity_log_router)


@app.get("/")
def home():
    return {"message": "Welcome to TeamFlow API"}


@app.get("/db-check")
def check_database():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("SELECT current_database()")
            )
            database_name = result.scalar()

        return {
            "status": "success",
            "database": database_name,
            "message": "PostgreSQL connected successfully"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
