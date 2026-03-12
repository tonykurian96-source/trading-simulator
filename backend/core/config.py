import os
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import load_dotenv
import urllib.parse

# Explicitly load .env from the backend directory
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"))


class Settings(BaseSettings):
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_NAME: str = "trading_simulator"
    DB_USER: str = "root"
    DB_PASSWORD: str = ""

    JWT_SECRET: str = "changeme_in_production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440

    MAIL_USERNAME: str = ""
    MAIL_PASSWORD: str = ""
    MAIL_FROM: str = "admin@example.com"
    MAIL_PORT: int = 587
    MAIL_SERVER: str = "smtp.gmail.com"
    MAIL_STARTTLS: bool = True
    MAIL_SSL_TLS: bool = False

    RAPID_API_KEY: str = ""
    TWELVEDATA_API_HOST: str = "twelve-data1.p.rapidapi.com"
    ALPHAVANTAGE_API_KEY: str = ""
    NEWS_API_KEY: str = ""

    APP_URL: str = "http://localhost:8000"
    FRONTEND_URL: str = "http://localhost:3000"

    @property
    def DATABASE_URL(self) -> str:
        password = urllib.parse.quote_plus(self.DB_PASSWORD)
        return (
            f"mysql+pymysql://{self.DB_USER}:{password}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
# DEBUG PRINTS
print(f"DEBUG: DB_HOST={settings.DB_HOST}")
print(f"DEBUG: DB_USER={settings.DB_USER}")
print(f"DEBUG: DB_PASSWORD_SET={bool(settings.DB_PASSWORD)}")