from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

# Bagian 2 Nomor 2
# Menampilkan mata kuliah dengan 3 SKS urut nama

with Session(engine) as db:
    query = (
        select(Matkul)
        .where(Matkul.sks == 3)
        .order_by(Matkul.nama)
    )

    hasil = db.scalars(query).all()

    for m in hasil:
        print(f"{m.kode} | {m.nama} | {m.sks} SKS")

        # Bagian 2 Nomor 3
# Menambahkan satu mata kuliah baru

with Session(engine) as db:
    cek = db.scalar(
        select(Matkul).where(Matkul.kode == "IF25-99999")
    )

    if cek is None:
        matkul_baru = Matkul(
            kode="IF25-99999",
            nama="Machine Learning",
            sks=3
        )

        db.add(matkul_baru)
        db.commit()

        print("Mata kuliah berhasil ditambahkan")
    else:
        print("Mata kuliah sudah ada")

# Bagian 2 Nomor 4
# Menambahkan mata kuliah tanpa db.commit()

with Session(engine) as db:
    cek = db.scalar(
        select(Matkul).where(Matkul.kode == "IF25-99998")
    )

    if cek is None:
        matkul_baru = Matkul(
            kode="IF25-99998",
            nama="Kecerdasan Buatan",
            sks=3
        )

        db.add(matkul_baru)
        db.flush()

        print("Mata kuliah ditambahkan tanpa commit")
    else:
        print("Mata kuliah sudah ada")