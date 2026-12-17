"use client"; // TAMBAHAN P11

// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
import KartuMatkul from "../components/KartuMatkul";

// TAMBAHAN P11: import React
import { useEffect, useState } from "react";

const matkul = [
  { kode: "IF25-22014", nama: "Pengembangan Aplikasi Web", sks: 3 },
];

export default function Beranda() {

  // TAMBAHAN P11: koneksi FastAPI
  const [dataMatkul, setDataMatkul] = useState(matkul);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Gagal mengambil data");
        }
        return response.json();
      })
      .then((data) => setDataMatkul(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <h1>Mata kuliah</h1>

      {/* TAMBAHAN P11: menampilkan data API */}
      {loading && <p>Memuat data...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && dataMatkul.map((m) => (
        <div key={m.kode}>
          <h3>{m.nama}</h3>
          <p>Kode: {m.kode}</p>
          <p>SKS: {m.sks}</p>
        </div>
      ))}
    </main>
  );
}