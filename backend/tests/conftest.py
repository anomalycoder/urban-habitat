import os

# Isolate test database from running development server database
os.environ["ENVIRONMENT"] = "test"
os.environ["DATABASE_URL"] = "sqlite:///./test_furniview.db"

import pytest
from starlette.testclient import TestClient
from backend.app.main import app
from backend.app.database.session import SessionLocal, engine
from backend.app.database.base import Base
import backend.app.models  # noqa: F401
from backend.app.database.seed import seed_database


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield
    db = SessionLocal()
    db.close()
    engine.dispose()
    try:
        if os.path.exists("test_furniview.db"):
            os.remove("test_furniview.db")
    except OSError:
        pass


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
