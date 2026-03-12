from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from core.database import engine, Base

import models.user
import models.portfolio
import models.transaction
import models.news

from routers import auth, users, stocks, portfolio, news, dashboard

app = FastAPI(
    title="Trading Simulator API",
    description="FastAPI backend for Trading Simulator",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(stocks.router, prefix="/api")
app.include_router(portfolio.router, prefix="/api")
app.include_router(news.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")


@app.get("/api/test")
def test_api():
    return {"message": "API is reachable"}


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "1.0.0"}
