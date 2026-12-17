-- Tugas Pertemuan 12
-- Nama: Khorian Mukhsin
-- NIM: 123140006

-- Bagian 1 Nomor 1
-- Membuat database (sudah dijalankan sebelumnya)
-- CREATE DATABASE krs_123140006 OWNER khorian_123140006;

-- Memeriksa database aktif
SELECT current_database();

-- Menampilkan data mahasiswa
SELECT * FROM mahasiswa;

-- Menampilkan data mata kuliah
SELECT * FROM matkul;

-- Menampilkan data KRS
SELECT * FROM krs;

-- Bagian 1 Nomor 2
-- Menambahkan data diri
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140006', 'Khorian Mukhsin')
ON CONFLICT (nim) DO NOTHING;

-- Mengambil tiga mata kuliah semester 3
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa m
CROSS JOIN matkul mk
WHERE m.nim = '123140006'
AND mk.kode IN (
    'IF25-22014',
    'IF25-22017',
    'IF25-21012'
)
ON CONFLICT DO NOTHING;

-- Memeriksa data mahasiswa
SELECT * FROM mahasiswa
WHERE nim = '123140006';

-- Memeriksa data KRS
SELECT * FROM krs
WHERE mahasiswa_id = (
    SELECT id FROM mahasiswa
    WHERE nim = '123140006'
);

-- Bagian 1 Nomor 3
-- Menampilkan KRS lengkap semester 3
SELECT
    m.nim,
    m.nama AS nama_mahasiswa,
    mk.kode,
    mk.nama AS nama_matkul,
    mk.sks,
    k.semester
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
WHERE k.semester = 3
ORDER BY m.nama, mk.nama;

-- Bagian 1 Nomor 4
-- Menampilkan mahasiswa dengan total SKS di atas 6
SELECT
    m.nim,
    m.nama AS nama_mahasiswa,
    SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
GROUP BY m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nama;