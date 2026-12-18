# API koleksi aktivitas olahraga

Khorian Mukhsin • 123140006 • P12 bagian 4.2

Letakkan backend sejajar dengan app, shared dan rancangan di P12/website-uts.
Gunakan PowerShell di folder backend dengan virtual environment aktif. Perintah ini mengasumsikan PostgreSQL aktif pada localhost port 5432 dan pengguna khorian_123140006 sudah dibuat pada Bagian 1.

## Persiapan

```powershell
python -m pip install -r requirements.txt
createdb -h localhost -U postgres -O khorian_123140006 olahraga_123140006
python buat_env.py
git check-ignore .env
```

Saat membuat database gunakan password postgres. Saat menjalankan buat_env.py gunakan password khorian_123140006. Password hanya disimpan di backend/.env. File ini terpisah dari .env untuk KRS. Jangan mengunggah file atau tangkapan layar berisi password. Jika createdb tidak dikenali, gunakan folder bin PostgreSQL yang sama dengan psql pada Bagian 1. Jika database sudah ada, cek pemilik dan isinya terlebih dahulu.

## Migrasi dan data awal

```powershell
python -m alembic upgrade head
python -m alembic current
python -m alembic check
psql -h localhost -U khorian_123140006 -d olahraga_123140006 -v ON_ERROR_STOP=1 -f ..\rancangan\seed.sql
```

Gunakan seed.sql dari Bagian 4.1 sekali saja setelah migrasi pada tabel kosong. Hasil awal adalah 3 kategori dan 10 aktivitas. Jangan menjalankan schema.sql atau stamp head pada basis data kosong. Migrasi 0001 sudah membuat kedua tabel dan indeksnya.

## Pengujian

```powershell
python -m uvicorn app.main:app --reload --port 8001
```

Buka http://localhost:8001/docs. CORS mengizinkan localhost dan 127.0.0.1 pada port 5173 serta 3000. Saat menghubungkan Vite, gunakan alamat API http://localhost:8001.

1. GET /kategori menampilkan ID kategori. GET /item menampilkan seluruh aktivitas.
2. POST /item dengan contoh di bawah. Gunakan ID kategori dari GET /kategori. Simpan ID dari respons 201.
3. Hentikan Uvicorn dengan Ctrl+C, jalankan kembali perintah Uvicorn saja. GET /item/{item_id} dengan ID tadi harus mengembalikan 200 dan data yang sama. Simpan tangkapan layar POST, log restart dan GET untuk laporan.
4. PUT /item/{item_id} dengan seluruh isi contoh dan durasi_menit diubah ke 45. Periksa respons 200. Coba durasi 0 untuk melihat 422.
5. DELETE /item/{item_id} hanya untuk data percobaan setelah mengambil bukti. Respons 204 kosong, lalu GET ID yang sama menghasilkan 404.

```json
{
  "judul": "Jalan Santai",
  "kategori_id": 1,
  "tanggal": "2026-12-18",
  "durasi_menit": 30,
  "kalori": 120
}
```

Respons menyertakan id numerik, kategori berbentuk nama serta durasi berbentuk teks seperti "30 Menit". Saat menulis data, kirim lima kolom pada contoh. Untuk kode React lama yang membandingkan ID sebagai string, samakan tipe ID. Perubahan yang hanya ada di localStorage belum disalin ke PostgreSQL.
