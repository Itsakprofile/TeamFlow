from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ActivityLogResponse(BaseModel):
    id: int
    action: str
    description: str
    user_id: int
    project_id: Optional[int]
    task_id: Optional[int]
    created_at: datetime

    model_config = {"from_attributes": True}