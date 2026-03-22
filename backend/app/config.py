from pydantic_settings import BaseSettings
from functools import lru_cache
from pathlib import Path

# Find .env in project root (parent of backend/)
_env_file = Path(__file__).resolve().parent.parent.parent / ".env"


class Settings(BaseSettings):
    APP_NAME: str = "LinkedIn ABM Platform"
    DEBUG: bool = True

    # Database — defaults to SQLite for local dev
    DATABASE_URL: str = "sqlite:///./abm_platform.db"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Replicate AI
    REPLICATE_API_TOKEN: str = ""
    REPLICATE_MODEL: str = "meta/meta-llama-3-70b-instruct"

    # CORS
    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    class Config:
        env_file = str(_env_file)
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()

