
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import SessionLocal
from models.activity_log import ActivityLog
from models.project import Project
from models.user import User
from schemas.activity_log import ActivityLogResponse
from utils.dependencies import get_current_user

router = APIRouter(
    prefix="/activity-logs",
    tags=["Activity Logs"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/", response_model=list[ActivityLogResponse])
def get_activity_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(ActivityLog)

    if current_user.role == "admin":
        pass

    elif current_user.role == "project_manager":
        project_ids = db.query(Project.id).filter(
            Project.created_by == current_user.id
        )
        query = query.filter(
            ActivityLog.project_id.in_(project_ids)
        )

    else:
        query = query.filter(
            ActivityLog.user_id == current_user.id
        )

    return query.order_by(
        ActivityLog.created_at.desc()
    ).all()
