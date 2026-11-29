import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db, ping_db
from app.router import router

ENV_FILE = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_FILE, override=False)
load_dotenv(override=False)

APP_NAME = os.getenv("APP_NAME", "StyleBharat API")


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://frontend-nine-gamma-26.vercel.app",
]
extra_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
allow_origins = list(dict.fromkeys(default_origins + extra_origins))

app = FastAPI(title=APP_NAME, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/")
def health_check():
    db_ok = False
    try:
        db_ok = ping_db()
    except Exception:
        db_ok = False
    return {
        "status": "ok" if db_ok else "degraded",
        "service": APP_NAME,
        "database": "connected" if db_ok else "unreachable",
    }