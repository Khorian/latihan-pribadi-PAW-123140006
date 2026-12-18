-- Jalankan sekali pada tabel kosong setelah migrasi. ID dibuat oleh PostgreSQL.
BEGIN;
INSERT INTO kategori (nama) VALUES
    ('Kardio'),
    ('Kekuatan'),
    ('Fleksibilitas');

INSERT INTO item (kategori_id, judul, tanggal, durasi_menit, kalori) VALUES
    ((SELECT id FROM kategori WHERE nama = 'Kardio'), 'Lari Pagi di Embung C', '2026-10-01', 30, 250),
    ((SELECT id FROM kategori WHERE nama = 'Kekuatan'), 'Push Up', '2026-10-02', 15, 120),
    ((SELECT id FROM kategori WHERE nama = 'Kardio'), 'Bersepeda', '2026-10-03', 45, 350),
    ((SELECT id FROM kategori WHERE nama = 'Fleksibilitas'), 'Plank dan Stretching', '2026-10-04', 20, 100),
    ((SELECT id FROM kategori WHERE nama = 'Kardio'), 'Berenang', '2026-10-05', 60, 500),
    ((SELECT id FROM kategori WHERE nama = 'Kardio'), 'Senam Aerobik', '2026-10-06', 30, 200),
    ((SELECT id FROM kategori WHERE nama = 'Kekuatan'), 'Latihan Beban', '2026-10-07', 40, 280),
    ((SELECT id FROM kategori WHERE nama = 'Fleksibilitas'), 'Yoga', '2026-10-08', 25, 90),
    ((SELECT id FROM kategori WHERE nama = 'Kardio'), 'Jogging Sore di Embung A', '2026-10-09', 35, 300),
    ((SELECT id FROM kategori WHERE nama = 'Kekuatan'), 'Squat dan Lunges', '2026-10-10', 20, 160);
COMMIT;
