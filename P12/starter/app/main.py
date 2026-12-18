from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from pydantic import BaseModel, Field, ConfigDict

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

# TODO: GET /matkul dan POST /matkul memakai basis data (409 bila kode sudah ada)

# Model input
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF[0-9]{2}-[0-9]{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


# Model output
class MatkulOut(MatkulIn):
    id: int

    model_config = ConfigDict(from_attributes=True)


# Bagian 3 Nomor 3 - GET /matkul
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(db: Session = Depends(get_db)):
    query = select(Matkul).order_by(Matkul.nama)
    return db.scalars(query).all()


# Bagian 3 Nomor 3 - POST /matkul
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(data: MatkulIn, db: Session = Depends(get_db)):
    cek = db.scalar(
        select(Matkul).where(Matkul.kode == data.kode)
    )

    if cek is not None:
        raise HTTPException(
            status_code=409,
            detail="Kode mata kuliah sudah ada"
        )

    matkul_baru = Matkul(**data.model_dump())

    db.add(matkul_baru)

    try:
        db.commit()
    except IntegrityError as err:
        db.rollback()

        if getattr(err.orig, "sqlstate", None) == "23505":
            raise HTTPException(
                status_code=409,
                detail="Kode mata kuliah sudah ada"
            ) from err

        raise

    db.refresh(matkul_baru)

    return matkul_baru