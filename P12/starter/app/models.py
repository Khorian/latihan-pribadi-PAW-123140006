# TODO: class Matkul(Base) untuk tabel matkul: id, kode, nama, sks
# TODO: class Matkul(Base) untuk tabel matkul: id, kode, nama, sks

from sqlalchemy import Integer, String, Text, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base


class Matkul(Base):
    __tablename__ = "matkul"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True
    )

    kode: Mapped[str] = mapped_column(
        String(12), unique=True, nullable=False
    )

    nama: Mapped[str] = mapped_column(
        Text, nullable=False
    )

    sks: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    # Bagian 3 Nomor 2 - Menambahkan kolom deskripsi
    deskripsi: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )
    __table_args__ = (
        CheckConstraint("sks BETWEEN 1 AND 6"),
    )