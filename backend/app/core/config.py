from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Scholar Analytics API"
    # SQLite needs no server for local development; Docker Compose supplies PostgreSQL.
    database_url: str = "sqlite:///./scholar.db"
    log_level: str = "INFO"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    scholar_request_delay: float = 3.0
    scholar_max_pages: int = 5

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
