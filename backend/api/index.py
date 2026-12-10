import sys
from pathlib import Path

# backend/api/index.py -> parent is backend/api, parent.parent is backend
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app, ensure_db_initialized  # noqa: E402

ensure_db_initialized()