from pathlib import Path
from dotenv import dotenv_values
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import DeclarativeBase, Session

config = dotenv_values(Path(__file__).resolve().parents[1] / ".env", interpolate=False)
if not config.get("DB_PASSWORD"):
    raise RuntimeError("Jalankan python buat_env.py dari folder backend.")
if config.get("DB_NAME") != "olahraga_123140006":
    raise RuntimeError("Periksa DB_NAME di backend/.env agar terpisah dari database KRS.")

url = URL.create(
    "postgresql+psycopg", username=config["DB_USER"], password=config["DB_PASSWORD"],
    host=config["DB_HOST"], port=int(config["DB_PORT"]), database=config["DB_NAME"]
)
engine = create_engine(url, pool_pre_ping=True)


class Base(DeclarativeBase):
    pass


def get_db():
    with Session(engine) as db:
        yield db
