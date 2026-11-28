import os
from typing import Generator
from urllib.parse import parse_qsl, quote_plus, urlencode, urlparse, urlunparse

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, declarative_base, sessionmaker

load_dotenv()


def _normalize_pg_scheme(url: str) -> str:
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://") :]
    if (
        url.startswith("postgresql://")
        and "+psycopg" not in url
        and "+psycopg2" not in url
    ):
        return "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


def _build_from_pg_parts() -> str:
    host = os.getenv("POSTGRES_HOST", "").strip()
    db = os.getenv("POSTGRES_DB", "").strip()
    user = os.getenv("POSTGRES_USER", "").strip()
    password = os.getenv("POSTGRES_PASSWORD", "")
    port = os.getenv("POSTGRES_PORT", "5432").strip() or "5432"

    if not host or not db:
        return ""

    encoded_user = quote_plus(user) if user else ""
    encoded_pass = quote_plus(password) if password else ""

    if encoded_user and encoded_pass:
        auth = f"{encoded_user}:{encoded_pass}@"
    elif encoded_user:
        auth = f"{encoded_user}@"
    else:
        auth = ""

    return f"postgresql+psycopg://{auth}{host}:{port}/{db}"


def resolve_database_url() -> str:
    raw_url = os.getenv("DATABASE_URL", "").strip()
    if raw_url:
        normalized = _normalize_pg_scheme(raw_url)
        parsed = urlparse(normalized)
        if parsed.scheme.startswith("postgresql") and parsed.query:
            params = dict(parse_qsl(parsed.query))
            parsed = parsed._replace(query=urlencode(params))
            return urlunparse(parsed)
        return normalized

    parts_url = _build_from_pg_parts()
    if parts_url:
        return parts_url

    return "sqlite:///./bharat_style.db"


DATABASE_URL = resolve_database_url()
IS_SQLITE = DATABASE_URL.startswith("sqlite")

connect_args = {"check_same_thread": False} if IS_SQLITE else {}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_size=5 if not IS_SQLITE else 5,
    max_overflow=10 if not IS_SQLITE else 0,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    # Import models so all tables are registered on Base.metadata before creation
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)


def ping_db() -> bool:
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return True