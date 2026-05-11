from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    FMP_API_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    FMP_BASE_URL: str = "https://financialmodelingprep.com/api/v3"

    class Config:
        env_file = ".env"


settings = Settings()
