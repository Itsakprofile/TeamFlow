
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import SessionLocal
from models.project import Project
from models.user import User
from models.activity_log import ActivityLog
from schemas.project import ProjectCreate, ProjectResponse
from utils.dependencies import get_current_user

router = APIRouter(prefix="/projects", tags=["Projects"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "project_manager"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admin or Project Manager can create projects"
        )

    new_project = Project(
        name=project_data.name,
        description=project_data.description,
        created_by=current_user.id
    )

    db.add(new_project)
    db.flush()

    log = ActivityLog(
        action="CREATE",
        description=f"Created project: {new_project.name}",
        user_id=current_user.id,
        project_id=new_project.id
    )

    db.add(log)
    db.commit()
    db.refresh(new_project)

    return new_project


@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "admin":
        return db.query(Project).all()

    elif current_user.role == "project_manager":
        return db.query(Project).filter(
            Project.created_by == current_user.id
        ).all()

    raise HTTPException(
        status_code=403,
        detail="Developers cannot access all projects"
    )


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if current_user.role == "admin":
        return project

    if current_user.role == "project_manager" and project.created_by == current_user.id:
        return project

    raise HTTPException(
        status_code=403,
        detail="You are not allowed to access this project"
    )


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if current_user.role not in ["admin", "project_manager"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    if current_user.role == "project_manager" and project.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Permission denied")

    project.name = project_data.name
    project.description = project_data.description

    log = ActivityLog(
        action="UPDATE",
        description=f"Updated project: {project.name}",
        user_id=current_user.id,
        project_id=project.id
    )

    db.add(log)
    db.commit()
    db.refresh(project)

    return project


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if current_user.role not in ["admin", "project_manager"]:
        raise HTTPException(status_code=403, detail="Permission denied")

    if current_user.role == "project_manager" and project.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Permission denied")

    log = ActivityLog(
        action="DELETE",
        description=f"Deleted project: {project.name}",
        user_id=current_user.id,
        project_id=None
    )

    db.add(log)
    db.delete(project)
    db.commit()

    return {"message": "Project deleted successfully"}
