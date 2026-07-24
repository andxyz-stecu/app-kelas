const initialData = {
  users: [
    { username: "ketua", password: "123", role: "ketua", nama: "Budi (Ketua)" },
    { username: "wakil", password: "123", role: "wakil", nama: "Siti (Wakil)" },
    { username: "bendahara", password: "123", role: "bendahara", nama: "Ani (Bendahara)" },
    { username: "siswa1", password: "123", role: "anggota", nama: "Dodi (Anggota)" }
  ],
  info: [
    { id: 1, judul: "Tugas Fisika", isi: "Kumpul Halaman 42 hari Senin depan.", tanggal: "2026-07-24" }
  ],
  // Tagihan default kas kelas per minggu
  pengaturanKas: {
    nominalTagihan: 5000
  },
  kas: [
    { id: 1, nama: "Dodi", jumlah: 5000, tipe: "masuk", tanggal: "2026-07-20" }
  ],
  jadwal: [
    { id: 1, hari: "Senin", mapel: "Matematika, Bahasa Indonesia" },
    { id: 2, hari: "Selasa", mapel: "Fisika, Biologi" },
    { id: 3, hari: "Rabu", mapel: "Kimia, Bahasa Inggris" },
    { id: 4, hari: "Kamis", mapel: "Sejarah, Sosiologi" },
    { id: 5, hari: "Jumat", mapel: "PPKn, PJOK" }
  ],
  piket: [
    { id: 1, hari: "Senin", anggota: "Budi, Siti, Agus" },
    { id: 2, hari: "Selasa", anggota: "Dodi, Eka, Fani" },
    { id: 3, hari: "Rabu", anggota: "Hadi, Indah, Joko" },
    { id: 4, hari: "Kamis", anggota: "Lina, Maya, Nando" },
    { id: 5, hari: "Jumat", anggota: "Putri, Qori, Rian" }
  ],
  // Data Siswa dengan Foto & Status Kas
  siswa: [
    { id: 1, absen: 1, nama: "Ahmad Rizky", hp: "081234567890", foto: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmad", statusKas: "lunas" },
    { id: 2, absen: 2, nama: "Budi Santoso", hp: "082198765432", foto: "https://api.dicebear.com/7.x/avataaars/svg?seed=Budi", statusKas: "belum" },
    { id: 3, absen: 3, nama: "Siti Rahma", hp: "085712345678", foto: "https://api.dicebear.com/7.x/avataaars/svg?seed=Siti", statusKas: "lunas" }
  ]
};

if (!localStorage.getItem("db_kelas")) {
  localStorage.setItem("db_kelas", JSON.stringify(initialData));
}

function getDB() {
  return JSON.parse(localStorage.getItem("db_kelas"));
}

function saveDB(data) {
  localStorage.setItem("db_kelas", JSON.stringify(data));
}