from pathlib import Path
from getpass import getpass
from dotenv import set_key

root = Path(__file__).resolve().parent
target = root / ".env"
if target.exists():
    raise SystemExit(".env sudah ada. Periksa file tersebut di VS Code.")
password = getpass("Password PostgreSQL untuk khorian_123140006: ")
if not password:
    raise SystemExit("Password kosong. Jalankan kembali.")
with target.open("x", encoding="utf-8") as file:
    file.write((root / ".env.example").read_text(encoding="utf-8"))
set_key(str(target), "DB_PASSWORD", password.replace(chr(92), chr(92)*2))
print(".env berhasil dibuat di folder backend.")
