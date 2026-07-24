# 🏫 Management System Kelas Modern

Aplikasi Manajemen Kelas berbasis web yang ringan, interaktif, dan *responsive*. Dibuat menggunakan **HTML5, CSS3, dan Vanilla JavaScript (ES6)** tanpa *framework* berat, serta memanfaatkan `localStorage` browser sebagai penyimpanan data lokal.

---

## 🚀 Fitur Utama

- **Sistem Autentikasi & Multi-Role**: Hak akses halaman & tombol aksi disesuaikan berdasarkan peran (*role*) pengguna.
- **Pengumuman Info Kelas**: Publikasi informasi atau pengumuman penting.
- **Manajemen Kas Kelas**: Pencatatan saldo, arus masuk/keluar, serta per-siswa status pembayaran kas.
- **Jadwal Pelajaran & Piket**: Penjadwalan harian otomatis lengkap dengan *highlight* tugas piket hari ini.
- **Data Siswa**: Daftar nomor absen, nama, foto profil otomatis (*Avatars*), kontak WhatsApp, dan status kas.
- **UI/UX Modern**: Dilengkapi dengan **Toast Notifications** dan **Pop-up Modal Konfirmasi Hapus** *custom* (tanpa alert bawaan browser).

---

## 👥 Hak Akses & Peran (Role)

Aplikasi ini memiliki 3 level hak akses utama:

| Peran (Role) | Akses Fitur / Hak Izin |
| :--- | :--- |
| **Ketua / Wakil** | Kelola Pengumuman Info, Jadwal Pelajaran, Jadwal Piket, dan Data Siswa (Tambah & Hapus). |
| **Bendahara** | Catat Transaksi Kas (Masuk/Keluar), Hapus Kas, dan Mengubah Status Kas Siswa (Lunas / Belum). |
| **Siswa / Member** | *Read-Only* (Hanya bisa melihat seluruh data tanpa tombol aksi edit/hapus). |

---

## ⚙️ Cara Menambah, Mengedit, atau Mengubah Role User

Data akun disimpan di file **`data.js`** pada *array* `initialDB.users`. 

### 🛠️ Struktur Data Akun (`data.js`)

Buka file **`data.js`** dan cari bagian `users`:
Contoh untuk tabel users

```javascript
users: [
  { id: 1, username: "ketua", password: "123", role: "ketua", nama: "Budi Santoso" },
  { id: 2, username: "bendahara", password: "123", role: "bendahara", nama: "Siti Rahma" },
  { id: 3, username: "siswa", password: "123", role: "siswa", nama: "Siswa Biasa" }
]
