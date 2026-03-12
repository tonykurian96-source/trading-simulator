from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from models.user import User
from models.news import NewsLike, NewsComment
from schemas.news import CommentRequest, CommentResponse, NewsLikeResponse
from services.stock_service import get_financial_news

router = APIRouter(prefix="/news", tags=["News"])


@router.get("/")
async def get_news(q: str = Query("stock market finance"),
                   _: User = Depends(get_current_user)):
    return await get_financial_news(q)


@router.post("/like/{article_id}", response_model=NewsLikeResponse)
def toggle_like(article_id: str, db: Session = Depends(get_db),
                current_user: User = Depends(get_current_user)):
    existing = db.query(NewsLike).filter(
        NewsLike.user_id == current_user.id,
        NewsLike.article_id == article_id).first()
    if existing:
        db.delete(existing)
        liked = False
    else:
        db.add(NewsLike(user_id=current_user.id, article_id=article_id))
        liked = True
    db.commit()
    count = db.query(NewsLike).filter(NewsLike.article_id == article_id).count()
    return {"article_id": article_id, "liked": liked, "like_count": count}


@router.get("/likes/{article_id}", response_model=NewsLikeResponse)
def get_likes(article_id: str, db: Session = Depends(get_db),
              current_user: User = Depends(get_current_user)):
    liked = db.query(NewsLike).filter(
        NewsLike.user_id == current_user.id,
        NewsLike.article_id == article_id).first() is not None
    count = db.query(NewsLike).filter(NewsLike.article_id == article_id).count()
    return {"article_id": article_id, "liked": liked, "like_count": count}


@router.post("/comment/{article_id}", response_model=CommentResponse)
def post_comment(article_id: str, body: CommentRequest,
                 db: Session = Depends(get_db),
                 current_user: User = Depends(get_current_user)):
    comment = NewsComment(user_id=current_user.id, article_id=article_id,
                          content=body.content.strip())
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return {**comment.__dict__,
            "user_name": f"{current_user.first_name} {current_user.last_name}"}


@router.get("/comments/{article_id}", response_model=list[CommentResponse])
def get_comments(article_id: str, db: Session = Depends(get_db),
                 _: User = Depends(get_current_user)):
    comments = (db.query(NewsComment)
                .filter(NewsComment.article_id == article_id)
                .order_by(NewsComment.created_at.desc()).all())
    return [{**c.__dict__, "user_name": f"{c.user.first_name} {c.user.last_name}"}
            for c in comments]
