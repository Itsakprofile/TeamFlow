
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.task import Task
from models.project import Project
from models.user import User
from models.activity_log import ActivityLog
from schemas.task import TaskCreate, TaskUpdate, TaskResponse
from utils.dependencies import get_current_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=TaskResponse, status_code=201)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == task_data.project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if current_user.role not in ["admin", "project_manager"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    if current_user.role == "project_manager" and project.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="You cannot add tasks to this project")

    if task_data.assigned_to:
        developer = db.query(User).filter(
            User.id == task_data.assigned_to,
            User.role == "developer",
            User.is_active == True
        ).first()

        if not developer:
            raise HTTPException(status_code=400, detail="Invalid developer ID")

    new_task = Task(
        title=task_data.title,
        description=task_data.description,
        priority=task_data.priority,
        project_id=task_data.project_id,
        assigned_to=task_data.assigned_to,
        created_by=current_user.id
    )

    db.add(new_task)
    db.flush()

    log = ActivityLog(
        action="CREATE",
        description=f"Created task: {new_task.title}",
        user_id=current_user.id,
        project_id=new_task.project_id,
        task_id=new_task.id
    )

    db.add(log)
    db.commit()
    db.refresh(new_task)

    return new_task


@router.get("/", response_model=list[TaskResponse])
def get_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "admin":
        return db.query(Task).all()

    elif current_user.role == "project_manager":
        return db.query(Task).join(
            Project, Task.project_id == Project.id
        ).filter(Project.created_by == current_user.id).all()

    else:
        return db.query(Task).filter(
            Task.assigned_to == current_user.id
        ).all()


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    project = db.query(Project).filter(
        Project.id == task.project_id
    ).first()

    if current_user.role == "developer":
        if task.assigned_to != current_user.id:
            raise HTTPException(status_code=403, detail="Permission denied")

        if task_data.model_fields_set - {"status"}:
            raise HTTPException(
                status_code=403,
                detail="Developers can only update task status"
            )

    elif current_user.role == "project_manager":
        if not project or project.created_by != current_user.id:
            raise HTTPException(status_code=403, detail="Permission denied")

    elif current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Permission denied")

    update_data = task_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(task, field, value)

    log = ActivityLog(
        action="UPDATE",
        description=f"Updated task: {task.title}. Changed fields: {', '.join(update_data.keys())}",
        user_id=current_user.id,
        project_id=task.project_id,
        task_id=task.id
    )

    db.add(log)
    db.commit()
    db.refresh(task)

    return task


@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    project = db.query(Project).filter(
        Project.id == task.project_id
    ).first()

    if current_user.role == "project_manager":
        if not project or project.created_by != current_user.id:
            raise HTTPException(status_code=403, detail="Permission denied")
    elif current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Permission denied")

    # Keep the task ID in the log without a foreign key reference
    log = ActivityLog(
        action="DELETE",
        description=f"Deleted task: {task.title}",
        user_id=current_user.id,
        project_id=task.project_id,
        task_id=None
    )

    db.add(log)
    db.delete(task)
    db.commit()

    return {"message": "Task deleted successfully"}
