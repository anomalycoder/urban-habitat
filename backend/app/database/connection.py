from sqlalchemy import text
from backend.app.database.session import engine
from backend.app.database.base import Base


def init_db() -> None:
    # Import all models before create_all
    import backend.app.models # noqa
    Base.metadata.create_all(bind=engine)


def check_db_connected() -> bool:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False
