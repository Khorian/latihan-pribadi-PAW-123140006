"use client";
import { useRef, useState } from "react";

// TODO 3: ringkas pengumuman
export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState(null);
  const permintaan = useRef(null);
  const memuat = status === "memuat";

  function batal() {
    permintaan.current?.abort();
    permintaan.current = null;
    setStatus("dibatalkan");
  }

  async function kirim(event) {
    event.preventDefault();
    const controller = new AbortController();
    permintaan.current = controller;
    setStatus("memuat");
    setGalat("");
    setHasil(null);
    try {
      const res = await fetch("http://127.0.0.1:8000/ringkas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });
      if (!res.ok) {
        setGalat(res.status === 502 ? "Layanan AI gagal memberikan ringkasan. Coba lagi."
          : res.status === 422 ? "Masukkan 50–4.600 karakter setelah spasi di kedua ujung dihapus."
          : "Permintaan gagal. Coba lagi.");
        return;
      }
      const data = await res.json();
      if (!controller.signal.aborted) setHasil({...data, tiruan: res.headers.get("X-LLM-Mode") === "tiruan"});
    } catch {
      if (!controller.signal.aborted) setGalat("Tidak dapat terhubung ke FastAPI. Periksa server lalu coba lagi.");
    } finally {
      if (permintaan.current === controller) {
        permintaan.current = null;
        setStatus("");
      }
    }
  }

  return (
    <main style={{maxWidth: 650, margin: "48px auto", padding: 18, fontFamily: "system-ui"}}>
      <h1>Ringkas pengumuman</h1>
      <form onSubmit={kirim}>
        <label htmlFor="isi">Teks pengumuman (50–4.600 karakter)</label>
        <textarea id="isi" value={teks} onChange={e => setTeks(e.target.value)}
          required minLength={50} maxLength={4600} rows={8} disabled={memuat}
          style={{width: "100%", margin: "12px 0"}} />
        <button disabled={memuat}>Ringkas</button>{" "}
        {memuat && <button type="button" onClick={batal}>Batal</button>}
      </form>
      <p role="status">{memuat ? "Sedang meringkas… sekitar 3 detik dalam mode tiruan. Model AI bisa lebih lama."
        : status === "dibatalkan" ? "Permintaan dibatalkan." : ""}</p>
      {galat && <p role="alert" style={{color: "#a11"}}>{galat}</p>}
      {hasil && <section>
        <h2>{hasil.tiruan ? "Dibuat AI (simulasi, hasil tetap)" : "Dibuat AI"}</h2>
        <p>Periksa dan edit hasil sebelum digunakan.</p>
        <label>Kategori <input value={hasil.kategori}
          onChange={e => setHasil({...hasil, kategori: e.target.value})} /></label>
        {hasil.poin.map((p, i) => <label key={i} style={{display:"block", marginTop:12}}>
          Poin {i+1}
          <textarea rows={2} style={{width:"100%"}} value={p}
            onChange={e => setHasil({...hasil, poin: hasil.poin.map((v,j) => i === j ? e.target.value : v)})} />
        </label>)}
      </section>}
    </main>
  );
}
