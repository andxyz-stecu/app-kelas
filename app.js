const currentUser = JSON.parse(localStorage.getItem("userLoggedIn"));

if (!currentUser) {
  window.location.href = "index.html";
}

// ==========================================
// 1. SYSTEM UTILITY: TOAST & CONFIRM MODAL
// ==========================================

// Toast Notification
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  let icon = 'fa-check-circle';
  
  if (type === 'error') icon = 'fa-circle-xmark';
  if (type === 'info') icon = 'fa-circle-info';

  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Modal Konfirmasi Hapus Pop-up
let pendingDeleteAction = null;

function showConfirmDelete(message, onConfirm) {
  const modal = document.getElementById('modal-confirm');
  const msgElement = document.getElementById('confirm-message');
  const btnDelete = document.getElementById('btn-confirm-delete');

  if (msgElement) msgElement.innerText = message;
  
  pendingDeleteAction = onConfirm;
  
  btnDelete.onclick = function() {
    if (pendingDeleteAction) pendingDeleteAction();
    closeConfirmModal();
  };

  modal.classList.remove('hidden');
}

function closeConfirmModal() {
  const modal = document.getElementById('modal-confirm');
  if (modal) modal.classList.add('hidden');
  pendingDeleteAction = null;
}


// ==========================================
// 2. NAVIGASI TAB & MODAL SYSTEM
// ==========================================
function switchTab(tabName, eventObj) {
  document.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));

  document.getElementById(`tab-${tabName}`).classList.add("active");
  if (eventObj && eventObj.currentTarget) {
    eventObj.currentTarget.classList.add("active");
  }
}

function openModal(type) {
  const modalContainer = document.getElementById("modal-container");
  const modalTitle = document.getElementById("modal-title");
  
  // Sembunyikan & Reset semua form
  const forms = ["info", "kas", "jadwal", "piket", "siswa"];
  forms.forEach(f => {
    const el = document.getElementById(`form-${f}`);
    if (el) {
      el.classList.add("hidden");
      el.reset();
    }
  });

  const titles = {
    info: "Tambah Pengumuman Info",
    kas: "Catat Transaksi Kas",
    jadwal: "Atur Jadwal Pelajaran",
    piket: "Atur Jadwal Piket",
    siswa: "Tambah Data Siswa"
  };

  modalTitle.innerText = titles[type] || "Form Data";
  document.getElementById(`form-${type}`).classList.remove("hidden");
  modalContainer.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-container").classList.add("hidden");
}


// ==========================================
// 3. HANDLER SUBMIT FORM (CREATE / UPDATE)
// ==========================================
function submitInfo(e) {
  e.preventDefault();
  const db = getDB();
  db.info.unshift({
    id: Date.now(),
    judul: document.getElementById("info-judul").value,
    isi: document.getElementById("info-isi").value,
    tanggal: new Date().toISOString().split('T')[0]
  });
  saveDB(db);
  renderInfo(isLeaderRole());
  closeModal();
  showToast("Pengumuman berhasil ditambahkan!", "success");
}

function submitKas(e) {
  e.preventDefault();
  const db = getDB();
  db.kas.unshift({
    id: Date.now(),
    nama: document.getElementById("kas-nama").value,
    jumlah: parseInt(document.getElementById("kas-jumlah").value),
    tipe: document.getElementById("kas-tipe").value,
    tanggal: new Date().toISOString().split('T')[0]
  });
  saveDB(db);
  renderKas(isTreasurerRole());
  closeModal();
  showToast("Catatan kas berhasil disimpan!", "success");
}

function submitJadwal(e) {
  e.preventDefault();
  const db = getDB();
  const hari = document.getElementById("jadwal-hari").value;
  const mapel = document.getElementById("jadwal-mapel").value;

  const existIndex = db.jadwal.findIndex(j => j.hari === hari);
  if (existIndex !== -1) {
    db.jadwal[existIndex].mapel = mapel;
  } else {
    db.jadwal.push({ id: Date.now(), hari, mapel });
  }
  saveDB(db);
  renderJadwal(isLeaderRole());
  closeModal();
  showToast("Jadwal pelajaran berhasil diperbarui!", "success");
}

function submitPiket(e) {
  e.preventDefault();
  const db = getDB();
  const hari = document.getElementById("piket-hari").value;
  const anggota = document.getElementById("piket-anggota").value;

  const existIndex = db.piket.findIndex(p => p.hari === hari);
  if (existIndex !== -1) {
    db.piket[existIndex].anggota = anggota;
  } else {
    db.piket.push({ id: Date.now(), hari, anggota });
  }
  saveDB(db);
  renderPiket(isLeaderRole());
  closeModal();
  showToast("Jadwal piket berhasil diperbarui!", "success");
}

function submitSiswa(e) {
  e.preventDefault();
  const db = getDB();
  
  const namaInput = document.getElementById("siswa-nama").value;
  const fotoInput = document.getElementById("siswa-foto").value;

  db.siswa.push({
    id: Date.now(),
    absen: parseInt(document.getElementById("siswa-absen").value),
    nama: namaInput,
    foto: fotoInput || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(namaInput)}`,
    hp: document.getElementById("siswa-hp").value || "-",
    statusKas: "belum"
  });

  db.siswa.sort((a, b) => a.absen - b.absen);
  saveDB(db);
  renderSiswa(isLeaderRole());
  closeModal();
  showToast("Data siswa berhasil ditambahkan!", "success");
}


// ==========================================
// 4. HELPER ROLE CHECK
// ==========================================
function isLeaderRole() {
  return currentUser.role === "ketua" || currentUser.role === "wakil";
}
function isTreasurerRole() {
  return currentUser.role === "bendahara";
}


// ==========================================
// 5. INITIALIZE DASHBOARD
// ==========================================
function initDashboard() {
  const isLeader = isLeaderRole();
  const isTreasurer = isTreasurerRole();

  // Kontrol Akses Tombol Tambah
  document.getElementById("btn-tambah-info").style.display = isLeader ? "inline-flex" : "none";
  document.getElementById("btn-tambah-jadwal").style.display = isLeader ? "inline-flex" : "none";
  document.getElementById("btn-tambah-piket").style.display = isLeader ? "inline-flex" : "none";
  document.getElementById("btn-tambah-siswa").style.display = isLeader ? "inline-flex" : "none";
  document.getElementById("btn-tambah-kas").style.display = isTreasurer ? "inline-flex" : "none";

  // Profil
  document.getElementById("acc-nama").innerText = currentUser.nama;
  document.getElementById("acc-username").innerText = currentUser.username;
  document.getElementById("acc-role").innerText = currentUser.role.toUpperCase();

  renderInfo(isLeader);
  renderKas(isTreasurer);
  renderJadwal(isLeader);
  renderPiket(isLeader);
  renderSiswa(isLeader);
}


// ==========================================
// 6. RENDERERS & DELETE HANDLERS
// ==========================================

// --- RENDER INFO ---
function renderInfo(canEdit) {
  const db = getDB();
  const container = document.getElementById("info-list");
  if (!db.info || db.info.length === 0) {
    container.innerHTML = "<p class='empty-msg'>Belum ada pengumuman.</p>";
    return;
  }
  container.innerHTML = db.info.map(item => `
    <div class="card">
      <div class="card-header">
        <h3>${item.judul}</h3>
        <small><i class="fa-regular fa-clock"></i> ${item.tanggal}</small>
      </div>
      <p class="card-body-text">${item.isi}</p>
      ${canEdit ? `<button onclick="hapusInfo(${item.id})" class="btn btn-sm btn-danger"><i class="fa-solid fa-trash"></i> Hapus</button>` : ''}
    </div>
  `).join('');
}

function hapusInfo(id) {
  showConfirmDelete("Apakah kamu yakin ingin menghapus pengumuman ini?", function() {
    const db = getDB();
    db.info = db.info.filter(i => i.id !== id);
    saveDB(db);
    renderInfo(isLeaderRole());
    showToast("Pengumuman berhasil dihapus!", "success");
  });
}

// --- RENDER KAS ---
function renderKas(canEdit) {
  const db = getDB();
  const summaryContainer = document.getElementById("kas-summary");
  const listContainer = document.getElementById("kas-list");

  let total = (db.kas || []).reduce((acc, c) => c.tipe === "masuk" ? acc + c.jumlah : acc - c.jumlah, 0);

  summaryContainer.innerHTML = `
    <div class="summary-card">
      <div>
        <p>Total Saldo Kas</p>
        <h2>Rp ${total.toLocaleString()}</h2>
      </div>
      <i class="fa-solid fa-coins summary-icon"></i>
    </div>
  `;

  let html = `<table class="table">
    <thead>
      <tr><th>Nama / Keterangan</th><th>Tipe</th><th>Jumlah</th><th>Tanggal</th>${canEdit ? '<th>Aksi</th>' : ''}</tr>
    </thead>
    <tbody>`;

  if (!db.kas || db.kas.length === 0) {
    html += `<tr><td colspan="${canEdit ? 5 : 4}" class="text-center">Belum ada transaksi.</td></tr>`;
  } else {
    db.kas.forEach(item => {
      const isMasuk = item.tipe === "masuk";
      html += `
        <tr>
          <td><strong>${item.nama}</strong></td>
          <td><span class="badge ${isMasuk ? 'badge-masuk' : 'badge-keluar'}">${item.tipe.toUpperCase()}</span></td>
          <td style="color: ${isMasuk ? '#28a745' : '#dc3545'}; font-weight: 600;">
            ${isMasuk ? '+' : '-'} Rp ${item.jumlah.toLocaleString()}
          </td>
          <td>${item.tanggal}</td>
          ${canEdit ? `<td><button onclick="hapusKas(${item.id})" class="btn btn-sm btn-danger"><i class="fa-solid fa-trash"></i></button></td>` : ''}
        </tr>`;
    });
  }
  html += `</tbody></table>`;
  listContainer.innerHTML = html;
}

function hapusKas(id) {
  showConfirmDelete("Yakin ingin menghapus riwayat transaksi kas ini?", function() {
    const db = getDB();
    db.kas = db.kas.filter(k => k.id !== id);
    saveDB(db);
    renderKas(isTreasurerRole());
    showToast("Catatan kas berhasil dihapus!", "success");
  });
}

// --- RENDER JADWAL ---
function renderJadwal(canEdit) {
  const db = getDB();
  const container = document.getElementById("jadwal-list");
  if (!db.jadwal || db.jadwal.length === 0) {
    container.innerHTML = "<p class='empty-msg'>Belum ada jadwal pelajaran.</p>";
    return;
  }
  container.innerHTML = db.jadwal.map(j => `
    <div class="card">
      <div class="card-header">
        <h3 class="day-title"><i class="fa-solid fa-calendar-day"></i> ${j.hari}</h3>
      </div>
      <p class="mapel-text">${j.mapel}</p>
      ${canEdit ? `<button onclick="hapusJadwal(${j.id})" class="btn btn-sm btn-danger"><i class="fa-solid fa-trash"></i> Hapus</button>` : ''}
    </div>
  `).join('');
}

function hapusJadwal(id) {
  showConfirmDelete("Hapus jadwal pelajaran hari ini?", function() {
    const db = getDB();
    db.jadwal = db.jadwal.filter(j => j.id !== id);
    saveDB(db);
    renderJadwal(isLeaderRole());
    showToast("Jadwal pelajaran berhasil dihapus!", "success");
  });
}

// --- RENDER PIKET (DENGAN HIGHLIGHT HARI INI) ---
function renderPiket(canEdit) {
  const db = getDB();
  const container = document.getElementById("piket-list");
  
  const daftarHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const hariIni = daftarHari[new Date().getDay()];

  const dataPiketHariIni = db.piket ? db.piket.find(p => p.hari.toLowerCase() === hariIni.toLowerCase()) : null;

  let highlightHTML = `
    <div class="card" style="background: #eef9ff; border-left: 5px solid #007bff; margin-bottom: 20px; grid-column: 1 / -1;">
      <h3 style="color: #007bff;"><i class="fa-solid fa-star"></i> Petugas Piket Hari Ini (${hariIni})</h3>
      <p style="font-size: 1.1rem; font-weight: bold; margin-top: 5px;">
        ${dataPiketHariIni ? dataPiketHariIni.anggota : "Tidak ada jadwal piket hari ini / Libur"}
      </p>
    </div>
  `;

  if (!db.piket || db.piket.length === 0) {
    container.innerHTML = highlightHTML + "<p class='empty-msg'>Belum ada jadwal piket.</p>";
    return;
  }

  let listHTML = db.piket.map(p => `
    <div class="card">
      <div class="card-header">
        <h3 class="day-title"><i class="fa-solid fa-broom"></i> ${p.hari}</h3>
      </div>
      <p class="piket-members"><i class="fa-solid fa-user-check"></i> ${p.anggota}</p>
      ${canEdit ? `<button onclick="hapusPiket(${p.id})" class="btn btn-sm btn-danger"><i class="fa-solid fa-trash"></i> Hapus</button>` : ''}
    </div>
  `).join('');

  container.innerHTML = highlightHTML + listHTML;
}

function hapusPiket(id) {
  showConfirmDelete("Hapus jadwal piket untuk hari ini?", function() {
    const db = getDB();
    db.piket = db.piket.filter(p => p.id !== id);
    saveDB(db);
    renderPiket(isLeaderRole());
    showToast("Jadwal piket berhasil dihapus!", "success");
  });
}

// --- RENDER SISWA (DENGAN FOTO & STATUS KAS) ---
function renderSiswa(canEdit) {
  const db = getDB();
  const container = document.getElementById("siswa-list");
  const isTreasurer = isTreasurerRole();
  const nominalTagihan = (db.pengaturanKas && db.pengaturanKas.nominalTagihan) ? db.pengaturanKas.nominalTagihan : 5000;

  let html = `
    <div class="card" style="margin-bottom: 15px; background: #fff8e6; border-left: 4px solid #ffc107;">
      <strong><i class="fa-solid fa-circle-info"></i> Tagihan Kas Minggu Ini:</strong> Rp ${nominalTagihan.toLocaleString()} / siswa
    </div>

    <table class="table">
      <thead>
        <tr>
          <th>Foto</th>
          <th>Absen</th>
          <th>Nama Siswa</th>
          <th>Status Kas</th>
          <th>WhatsApp</th>
          ${canEdit ? '<th>Aksi</th>' : ''}
        </tr>
      </thead>
      <tbody>
  `;

  if (!db.siswa || db.siswa.length === 0) {
    html += `<tr><td colspan="${canEdit ? 6 : 5}" class="text-center">Belum ada data siswa.</td></tr>`;
  } else {
    db.siswa.forEach(s => {
      const isLunas = s.statusKas === "lunas";
      const avatarFoto = s.foto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(s.nama)}`;

      html += `
        <tr>
          <td style="width: 50px;">
            <img src="${avatarFoto}" alt="Foto" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid #ccc;">
          </td>
          <td><strong>${s.absen}</strong></td>
          <td>${s.nama}</td>
          <td>
            <span class="badge ${isLunas ? 'badge-masuk' : 'badge-keluar'}">
              ${isLunas ? 'LUNAS' : 'BELUM BAYAR'}
            </span>
            ${isTreasurer ? `
              <button onclick="toggleStatusKas(${s.id})" class="btn-secondary" style="padding: 2px 6px; font-size: 11px; margin-left: 5px; cursor: pointer;">
                Ubah
              </button>
            ` : ''}
          </td>
          <td>
            ${s.hp && s.hp !== '-' ? `<a href="https://wa.me/${s.hp.replace(/[^0-9]/g, '')}" target="_blank" class="wa-link"><i class="fa-brands fa-whatsapp"></i> ${s.hp}</a>` : '-'}
          </td>
          ${canEdit ? `<td><button onclick="hapusSiswa(${s.id})" class="btn btn-sm btn-danger"><i class="fa-solid fa-trash"></i></button></td>` : ''}
        </tr>
      `;
    });
  }

  html += `</tbody></table>`;
  container.innerHTML = html;
}

// TOGGLE STATUS KAS PER SISWA (KHUSUS BENDAHARA)
function toggleStatusKas(siswaId) {
  const db = getDB();
  const siswa = db.siswa.find(s => s.id === siswaId);
  
  if (siswa) {
    siswa.statusKas = (siswa.statusKas === "lunas") ? "belum" : "lunas";
    saveDB(db);
    renderSiswa(isLeaderRole());
    showToast(`Status kas ${siswa.nama} diperbarui!`, "info");
  }
}

function hapusSiswa(id) {
  showConfirmDelete("Hapus data siswa ini dari database kelas?", function() {
    const db = getDB();
    db.siswa = db.siswa.filter(s => s.id !== id);
    saveDB(db);
    renderSiswa(isLeaderRole());
    showToast("Data siswa berhasil dihapus!", "success");
  });
}

function logout() {
  localStorage.removeItem("userLoggedIn");
  window.location.href = "index.html";
}

// JALANKAN SAAT DI-LOAD
initDashboard();