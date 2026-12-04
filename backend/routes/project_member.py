
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models.project import Project
from models.project_member import ProjectMember
from models.user import User
from utils.dependencies import get_current_user

router = APIRouter(prefix="/projects", tags=["Project Members"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/{project_id}/assign/{user_id}")
def assign_developer(
    project_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "project_manager"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if (
        current_user.role == "project_manager"
        and project.created_by != current_user.id
    ):
        raise HTTPException(status_code=403, detail="You cannot manage this project")

    developer = db.query(User).filter(
        User.id == user_id,
        User.is_active == True
    ).first()

    if not developer:
        raise HTTPException(status_code=404, detail="User not found")

    if developer.role != "developer":
        raise HTTPException(status_code=400, detail="Only developers can be assigned")

    existing = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == user_id
    ).first()

    if existing:
        raise HTTPException(status_code=409, detail="Developer already assigned")

    membership = ProjectMember(
        project_id=project_id,
        user_id=user_id
    )

    db.add(membership)
    db.commit()

    return {"message": "Developer assigned successfully"}

@router.get("/my-projects/assigned")
def get_my_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "developer":
        raise HTTPException(
            status_code=403,
            detail="Only developers can view assigned projects"
        )

    projects = db.query(Project).join(
        ProjectMember,
        Project.id == ProjectMember.project_id
    ).filter(
        ProjectMember.user_id == current_user.id
    ).all()

    return projects
