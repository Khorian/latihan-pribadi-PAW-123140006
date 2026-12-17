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
  // Bagian 4 Nomor 4 — State form tambah mata kuliah
const [form, setForm] = useState({
  kode: "",
  nama: "",
  sks: "",
});

const [errors, setErrors] = useState({});
const [pesan, setPesan] = useState("");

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

  // Bagian 4 Nomor 4 — POST dan penanganan validasi 422
async function tambahMatkul(e) {
  e.preventDefault();
  setErrors({});
  setPesan("");

  try {
    const response = await fetch("http://localhost:8000/matkul", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        kode: form.kode,
        nama: form.nama,
        sks: Number(form.sks),
      }),
    });

    const data = await response.json();

    if (response.status === 422) {
      const fieldErrors = {};

      data.detail.forEach((err) => {
        const field = err.loc[err.loc.length - 1];
        fieldErrors[field] = err.msg;
      });

      setErrors(fieldErrors);
      return;
    }

    if (!response.ok) {
      setPesan(data.detail || "Gagal menambahkan mata kuliah");
      return;
    }

    setDataMatkul((prev) => [...prev, data]);
    setForm({ kode: "", nama: "", sks: "" });
    setPesan("Mata kuliah berhasil ditambahkan");
  } catch (err) {
    setPesan("Gagal terhubung ke API");
  }
}

  return (
    <main>
      <h1>Mata kuliah</h1>
{/* Bagian 4 Nomor 4 — Form tambah mata kuliah */}
<h2>Tambah Mata Kuliah</h2>

<form onSubmit={tambahMatkul} noValidate>
  <div>
    <label>Kode Mata Kuliah</label>
    <br />
    <input
      type="text"
      value={form.kode}
      onChange={(e) =>
        setForm({ ...form, kode: e.target.value })
      }
    />
    {errors.kode && (
      <p style={{ color: "red" }}>{errors.kode}</p>
    )}
  </div>

  <div>
    <label>Nama Mata Kuliah</label>
    <br />
    <input
      type="text"
      value={form.nama}
      onChange={(e) =>
        setForm({ ...form, nama: e.target.value })
      }
    />
    {errors.nama && (
      <p style={{ color: "red" }}>{errors.nama}</p>
    )}
  </div>

  <div>
    <label>SKS</label>
    <br />
    <input
      type="number"
      value={form.sks}
      onChange={(e) =>
        setForm({ ...form, sks: e.target.value })
      }
    />
    {errors.sks && (
      <p style={{ color: "red" }}>{errors.sks}</p>
    )}
  </div>

  <br />
  <button type="submit">Tambah Mata Kuliah</button>
</form>

{pesan && <p>{pesan}</p>}

<hr />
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