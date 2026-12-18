from datetime import date
from sqlalchemy import BigInteger, CheckConstraint, Date, ForeignKey, Identity, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


class Kategori(Base):
    __tablename__ = "kategori"
    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    nama: Mapped[str] = mapped_column(Text, unique=True)
    __table_args__ = (CheckConstraint("btrim(nama) <> ''", name="kategori_nama_isi"),)


class Item(Base):
    __tablename__ = "item"
    id: Mapped[int] = mapped_column(BigInteger, Identity(), primary_key=True)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), index=True
    )
    judul: Mapped[str] = mapped_column(Text)
    tanggal: Mapped[date] = mapped_column(Date)
    durasi_menit: Mapped[int]
    kalori: Mapped[int]
    grup: Mapped[Kategori] = relationship(lazy="joined")
    __table_args__ = (
        CheckConstraint("btrim(judul) <> ''", name="item_judul_isi"),
        CheckConstraint("durasi_menit > 0", name="item_durasi_positif"),
        CheckConstraint("kalori >= 0", name="item_kalori_valid"),
    )

    @property
    def kategori(self):
        return self.grup.nama

    @property
    def durasi(self):
        return f"{self.durasi_menit} Menit"
