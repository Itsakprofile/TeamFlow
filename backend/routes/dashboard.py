
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import SessionLocal
from models.project import Project
from models.task import Task
from models.user import User
from utils.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "admin":
        projects_query = db.query(Project)
        tasks_query = db.query(Task)

    elif current_user.role == "project_manager":
        projects_query = db.query(Project).filter(
            Project.created_by == current_user.id
        )

        tasks_query = db.query(Task).join(
            Project, Task.project_id == Project.id
        ).filter(Project.created_by == current_user.id)

    else:
        tasks_query = db.query(Task).filter(
            Task.assigned_to == current_user.id
        )

        assigned_project_ids = tasks_query.with_entities(
            Task.project_id
        ).distinct()

        projects_query = db.query(Project).filter(
            Project.id.in_(assigned_project_ids)
        )

    total_projects = projects_query.count()
    total_tasks = tasks_query.count()

    completed_tasks = tasks_query.filter(
        Task.status == "completed"
    ).count()

    pending_tasks = total_tasks - completed_tasks

    return {
        "total_projects": total_projects,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks
    }
