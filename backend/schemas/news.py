from pydantic import BaseModel
from datetime import datetime


class CommentRequest(BaseModel):
    content: str


class CommentResponse(BaseModel):
    id: int
    article_id: str
    content: str
    created_at: datetime
    user_name: str

    model_config = {"from_attributes": True}


class NewsLikeResponse(BaseModel):
    article_id: str
    liked: bool
    like_count: int
