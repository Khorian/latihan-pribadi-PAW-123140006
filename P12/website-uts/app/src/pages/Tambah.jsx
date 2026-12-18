import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import SaranKategori from '../components/SaranKategori.jsx'
import './Tambah.css'

const AWAL = { judul: '', kategori: '', tanggal: '', durasi: '', kalori: '' }

export default function Tambah() {
  const { tambah, kategori, loading, error } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')

  const [menyimpan, setMenyimpan] = useState(false)
  const ubah = (e) => {
    setGalat('')
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function terapkan(nama) {
    setGalat('')
    setForm(lama => ({ ...lama, kategori: nama }))
  }

  const simpan = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    if (menyimpan) return
    if (!kategori.some(k => k.nama === form.kategori)) {
      setGalat('Pilih kategori terlebih dahulu.')
      return
    }
    setGalat('')
    setMenyimpan(true)
    try {
      const tersimpan = await tambah({ ...form, judul: form.judul.trim() })
      if (tersimpan) navigate('/koleksi')
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Latihan</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />

      <SaranKategori judul={form.judul} onPilih={terapkan} />

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option value="">{loading ? 'Memuat kategori…' : 'Pilih kategori'}</option>
        {kategori.map(k => <option key={k.id} value={k.nama}>{k.nama}</option>)}
      </select>

      <label htmlFor="tanggal">Tanggal</label>
      <input id="tanggal" name="tanggal" type="date" value={form.tanggal} onChange={ubah} />

      <label htmlFor="durasi">Durasi</label>
      <input id="durasi" name="durasi" placeholder="Contoh: 45 menit" value={form.durasi} onChange={ubah} />

      <label htmlFor="kalori">Kalori Terbakar</label>
      <input id="kalori" name="kalori" type="number" placeholder="Contoh: 350" value={form.kalori} onChange={ubah} />

      {(galat || error) && <p role="alert">{galat || error}</p>}
      <button type="submit" disabled={loading || menyimpan}>
        {menyimpan ? 'Menyimpan…' : 'Simpan'}
      </button>
    </form>
  )
}
