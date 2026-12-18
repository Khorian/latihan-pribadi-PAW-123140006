from datetime import date
from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException, Path, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from .database import get_db
from .models import Item, Kategori

app = FastAPI(title="Koleksi Aktivitas Olahraga", version="1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[f"http://{host}:{port}" for host in ("localhost", "127.0.0.1")
                   for port in (5173, 3000)],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)
DB = Annotated[Session, Depends(get_db)]
ItemID = Annotated[int, Path(gt=0, le=2**63 - 1)]


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nama: str


class ItemIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    judul: str = Field(min_length=1, examples=["Jalan Santai"])
    kategori_id: int = Field(gt=0, le=2147483647, examples=[1])
    tanggal: date = Field(examples=["2026-12-18"])
    durasi_menit: int = Field(gt=0, le=2147483647, examples=[30])
    kalori: int = Field(ge=0, le=2147483647, examples=[120])


class ItemOut(ItemIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    kategori: str
    durasi: str


def cari(db, item_id):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(404, "Aktivitas tidak ditemukan")
    return item


def simpan(db, item, data):
    if db.get(Kategori, data.kategori_id) is None:
        raise HTTPException(404, "Kategori tidak ditemukan")
    for field, value in data.model_dump().items():
        setattr(item, field, value)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.get("/kategori", response_model=list[KategoriOut], tags=["Kategori"])
def daftar_kategori(db: DB):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@app.get("/item", response_model=list[ItemOut], tags=["Aktivitas"])
def daftar_item(db: DB):
    return db.scalars(select(Item).order_by(Item.id)).all()


@app.get("/item/{item_id}", response_model=ItemOut, tags=["Aktivitas"])
def detail_item(item_id: ItemID, db: DB):
    return cari(db, item_id)


@app.post("/item", response_model=ItemOut, status_code=201, tags=["Aktivitas"])
def tambah_item(data: ItemIn, db: DB):
    return simpan(db, Item(), data)


@app.put("/item/{item_id}", response_model=ItemOut, tags=["Aktivitas"])
def ubah_item(item_id: ItemID, data: ItemIn, db: DB):
    return simpan(db, cari(db, item_id), data)


@app.delete("/item/{item_id}", status_code=204, tags=["Aktivitas"])
def hapus_item(item_id: ItemID, db: DB):
    db.delete(cari(db, item_id))
    db.commit()
    return Response(status_code=204)

# P13 Bagian 4.2 - Fitur saran kategori AI
from .saran import router as saran_router

app.include_router(saran_router)
