// --- PENGATURAN KONEKSI CLOUD ---
// Ganti teks di bawah ini dengan URL Web App dari Google Apps Script Anda setelah di-deploy
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwUODx7-uEAzJEAGkMpBqfjf2Qp7q-y4QNzSRfkVOr8FHGhh7zwqrUHWytI7xFv5XVU/exec";

// --- FUNGSI NAVIGASI BAWAH (MENU) ---
function nav(sectionId, title) {
  // Sembunyikan semua halaman
  document
    .querySelectorAll(".section")
    .forEach((sec) => sec.classList.remove("active"));
  // Hapus warna aktif dari semua ikon bawah
  document
    .querySelectorAll(".nav-item")
    .forEach((nav) => nav.classList.remove("active"));

  // Tampilkan halaman yang dipilih
  document.getElementById(sectionId).classList.add("active");
  // Beri warna aktif pada tombol yang diklik
  event.currentTarget.classList.add("active");
  // Ubah judul web di bagian atas
  document.getElementById("app-header").innerText = title;

  // Tiap kali pindah halaman, perbarui angka
  updateDashboard();
}

function goToUang(jenis) {
  // Pindah ke halaman Uang
  document
    .querySelectorAll(".section")
    .forEach((sec) => sec.classList.remove("active"));
  document
    .querySelectorAll(".nav-item")
    .forEach((nav) => nav.classList.remove("active"));
  document.getElementById("uang").classList.add("active");
  document.querySelectorAll(".nav-item")[2].classList.add("active"); // Tombol Uang ke-3

  document.getElementById("app-header").innerText = "Catat Uang";

  // Setel form otomatis
  document.getElementById("uang-jenis").value = jenis;
  document.getElementById("uang-tgl").valueAsDate = new Date();
  document.getElementById("uang-jenis").focus();
}

// --- FUNGSI DATABASE LOKAL (LOCALSTORAGE) ---
function loadData() {
  const gudang = JSON.parse(localStorage.getItem("tani_gudang")) || [];
  const uang = JSON.parse(localStorage.getItem("tani_uang")) || [];
  return { gudang, uang };
}

function saveData(key, data) {
  const existing = JSON.parse(localStorage.getItem(key)) || [];
  existing.push(data);
  localStorage.setItem(key, JSON.stringify(existing));
  updateDashboard();
}

// --- FUNGSI FORMAT RUPIAH ---
function formatRp(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

// --- SIMPAN BARANG (GUDANG) ---
document.getElementById("form-gudang").addEventListener("submit", function (e) {
  e.preventDefault(); // Mencegah reload halaman

  const data = {
    id: Date.now(), // ID acak pakai waktu
    tanggal: document.getElementById("gudang-tgl").value,
    kategori: document.getElementById("gudang-kategori").value,
    nama: document.getElementById("gudang-nama").value,
    status: document.getElementById("gudang-status").value, // Masuk Atau Keluar
    jumlah: parseInt(document.getElementById("gudang-jumlah").value),
    synced: false, // Belum dikirim ke cloud
  };

  saveData("tani_gudang", data);
  alert("Mantap! Catatan Barang berhasil disimpan di HP.");
  this.reset();
  document.getElementById("gudang-tgl").valueAsDate = new Date();
});

// --- SIMPAN UANG (KAS) ---
document.getElementById("form-uang").addEventListener("submit", function (e) {
  e.preventDefault();

  const data = {
    id: Date.now(),
    tanggal: document.getElementById("uang-tgl").value,
    jenis: document.getElementById("uang-jenis").value,
    sumber: document.getElementById("uang-sumber").value,
    keterangan: document.getElementById("uang-ket").value,
    nominal: parseInt(document.getElementById("uang-nominal").value),
    synced: false,
  };

  saveData("tani_uang", data);
  alert("Mantap! Catatan Uang berhasil disimpan di HP.");
  this.reset();
  document.getElementById("uang-tgl").valueAsDate = new Date();
});

// --- PERBARUI SEMUA ANGKA DAN TABEL ---
function updateDashboard() {
  const { gudang, uang } = loadData();

  // 1. Hitung Uang
  let sisaUang = 0;
  let pemasukanTotal = 0;
  let pengeluaranTotal = 0;

  uang.forEach((u) => {
    if (u.jenis === "Masuk") {
      pemasukanTotal += u.nominal;
      if (u.sumber === "Kas Kelompok") sisaUang += u.nominal;
    } else {
      // Keluar
      pengeluaranTotal += u.nominal;
      if (u.sumber === "Kas Kelompok") sisaUang -= u.nominal;
    }
  });

  // 2. Hitung Gudang (Barang / Panen)
  let stokPupuk = 0;
  let stokPanen = 0;

  gudang.forEach((g) => {
    let tambahKurang = g.status === "Masuk" ? 1 : -1;

    if (g.kategori === "Sarana Tani") {
      stokPupuk += g.jumlah * tambahKurang;
    } else if (g.kategori === "Hasil Panen") {
      stokPanen += g.jumlah * tambahKurang;
    }
  });

  // Update tulisan di Beranda
  document.getElementById("sisa-uang").innerText = formatRp(sisaUang);
  document.getElementById("total-pupuk").innerText =
    stokPupuk + " Karung/Botol";
  document.getElementById("total-panen").innerText = stokPanen + " Kg";

  // Update tulisan di Laporan
  document.getElementById("lap-masuk").innerText = formatRp(pemasukanTotal);
  document.getElementById("lap-keluar").innerText = formatRp(pengeluaranTotal);
  document.getElementById("lap-untung").innerText = formatRp(
    pemasukanTotal - pengeluaranTotal,
  );

  // Update Status Cloud (Sinkronisasi)
  const belumDikirimGudang = gudang.filter((g) => !g.synced).length;
  const belumDikirimUang = uang.filter((u) => !u.synced).length;
  const totalBelumKirim = belumDikirimGudang + belumDikirimUang;

  const statusEl = document.getElementById("sync-status");
  if (totalBelumKirim === 0) {
    statusEl.innerText = "✔️ Semua catatan sudah aman di Cloud.";
    statusEl.style.color = "var(--green-color)";
  } else {
    statusEl.innerText = `⚠️ Ada ${totalBelumKirim} catatan baru yang belum dikirim ke Cloud!`;
    statusEl.style.color = "var(--red-color)";
  }

  // Tampilkan ulang tabel
  renderTabelGudang(gudang);
  renderTabelUang(uang);
}

// --- TAMPILKAN TABEL GUDANG KE LAYAR ---
function renderTabelGudang(gudang) {
  const tbody = document.querySelector("#tabel-gudang tbody");
  tbody.innerHTML = ""; // Kosongkan dulu

  // Hanya tampilkan 20 terakhir atau yang belum di cloud agar tidak berat
  const dataTampil = gudang.filter((g) => !g.synced).reverse();

  if (dataTampil.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="4" style="text-align:center;">Tidak ada catatan baru yang belum dikirim.</td></tr>';
    return;
  }

  dataTampil.forEach((g) => {
    let kelasWarna = g.status === "Masuk" ? "badge-masuk" : "badge-keluar";
    tbody.innerHTML += `<tr>
      <td>${g.tanggal}</td>
      <td>${g.nama}</td>
      <td><span class="status-badge ${kelasWarna}">${g.status}</span></td>
      <td>${g.jumlah}</td>
    </tr>`;
  });
}

// --- TAMPILKAN TABEL UANG KE LAYAR ---
function renderTabelUang(uang) {
  const tbody = document.querySelector("#tabel-uang tbody");
  tbody.innerHTML = "";

  const dataTampil = uang.filter((u) => !u.synced).reverse();

  if (dataTampil.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="4" style="text-align:center;">Tidak ada catatan uang baru yang belum dikirim.</td></tr>';
    return;
  }

  dataTampil.forEach((u) => {
    let kelasWarna = u.jenis === "Masuk" ? "badge-masuk" : "badge-keluar";
    tbody.innerHTML += `<tr>
      <td>${u.tanggal}</td>
      <td>${u.keterangan}</td>
      <td><span class="status-badge ${kelasWarna}">${u.jenis}</span></td>
      <td>${formatRp(u.nominal)}</td>
    </tr>`;
  });
}

// --- FITUR SINKRONISASI KE GOOGLE SHEET (CLOUD) ---
async function syncData() {
  // Cek apakah HP ada internet
  if (!navigator.onLine) {
    alert(
      "Waduh, HP tidak ada sinyal internet. Cari tempat yang ada sinyal dulu ya Pak/Bu!",
    );
    return;
  }

  if (APPS_SCRIPT_URL === "ISI_URL_WEB_APP_ANDA_DISINI") {
    alert(
      "Tombol hanya pajangan karena Anda (Programmer) belum mengisi URL APPS_SCRIPT_URL di dalam file app.js!",
    );
    return;
  }

  const { gudang, uang } = loadData();
  const unsyncedGudang = gudang.filter((g) => !g.synced);
  const unsyncedUang = uang.filter((u) => !u.synced);

  if (unsyncedGudang.length === 0 && unsyncedUang.length === 0) {
    alert(
      "Alhamdulillah, semua catatan sudah dikirim ke Cloud. Tidak ada yang perlu dikirim lagi.",
    );
    return;
  }

  document.getElementById("sync-status").innerText =
    "⏳ Sedang mengirim laporan ke Cloud (Google Sheet)... Jangan tutup layar!";

  // Kumpulkan data untuk dikirim ke Google Apps Script
  const payload = {
    gudang: unsyncedGudang,
    uang: unsyncedUang,
  };

  try {
    // Kita gunakan method POST, dan mengirim sebagai bentuk string biasa (text/plain)
    // Tujuannya agar Google Apps Script tidak menolak karena masalah keamanan CORS (Cross-Origin preflight)
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });

    // Coba pahami balasan dari server
    const result = await response.json();

    if (result.status === "success") {
      // Jika server bilang BERHASIL, ubah status 'synced' menjadi true (Sudah dikirim)
      const dataGudang = JSON.parse(localStorage.getItem("tani_gudang")) || [];
      const dataUang = JSON.parse(localStorage.getItem("tani_uang")) || [];

      const newGudang = dataGudang.map((g) => {
        g.synced = true;
        return g;
      });
      const newUang = dataUang.map((u) => {
        u.synced = true;
        return u;
      });

      localStorage.setItem("tani_gudang", JSON.stringify(newGudang));
      localStorage.setItem("tani_uang", JSON.stringify(newUang));

      updateDashboard(); // Perbarui halaman
      alert(
        "Alhamdulillah! Catatan berhasil dikirim dan tersimpan aman di Cloud / Google Sheet!",
      );
    } else {
      alert("Gagal kirim. Google menjawab: " + result.message);
      document.getElementById("sync-status").innerText =
        "Gagal kirim, coba lagi nanti ya.";
    }
  } catch (error) {
    alert(
      "Gagal terhubung ke Cloud. Jaringan mungkin lemah. Silakan coba sebentar lagi.",
    );
    document.getElementById("sync-status").innerText =
      "Error: Jaringan terputus/lemah.";
    console.error(error);
  }
}

// --- SAAT APLIKASI PERTAMA KALI DIBUKA ---
window.onload = function () {
  document.getElementById("gudang-tgl").valueAsDate = new Date();
  document.getElementById("uang-tgl").valueAsDate = new Date();
  updateDashboard();
};

// --- DAFTARKAN PWA, AGAR BISA DIAKSES OFFLINE & DI-INSTALL BAGAIMANA APLIKASI ASLI ---
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("sw.js")
    .then(() => console.log("Sip, Service Worker sukses berjalan! (PWA aktif)"))
    .catch((err) => console.log("Waduh, Service Worker gagal berjalan:", err));
}
