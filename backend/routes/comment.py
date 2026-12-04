from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.comment import Comment
from models.task import Task
from models.project import Project
from models.user import User
from schemas.comment import CommentCreate, CommentResponse
from utils.dependencies import get_current_user

router = APIRouter(prefix="/tasks", tags=["Task Comments"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_task_access(task, current_user, db):
    project = db.query(Project).filter(
        Project.id == task.project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if current_user.role == "admin":
        return

    if current_user.role == "project_manager":
        if project.created_by != current_user.id:
            raise HTTPException(status_code=403, detail="Access denied")
        return

    if task.assigned_to != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")


@router.post("/{task_id}/comments", response_model=CommentResponse)
def add_comment(
    task_id: int,
    comment_data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    check_task_access(task, current_user, db)

    new_comment = Comment(
        content=comment_data.content,
        task_id=task_id,
        user_id=current_user.id
    )

    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    return new_comment


@router.get("/{task_id}/comments", response_model=list[CommentResponse])
def get_task_comments(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    check_task_access(task, current_user, db)

    return db.query(Comment).filter(
        Comment.task_id == task_id
    ).order_by(Comment.created_at.asc()).all()