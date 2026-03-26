function doPost(e) {
  try {
    // 1. Terima data dari Frontend
    // E.postData.contents berisi JSON string yang dikirim dari HP (Vercel)
    var jsonString = e.postData.contents;
    var data = JSON.parse(jsonString);

    // 2. Akses Spreadsheet tempat script ini berada
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // ==========================================
    // BAGIAN A: SIMPAN DATA GUDANG / BARANG
    // ==========================================
    if (data.gudang && data.gudang.length > 0) {
      // Cari sheet dengan nama "Gudang"
      var sheetGudang = ss.getSheetByName("Gudang");
      // Jika sheet Gudang belum ada, buat baru dan pasang Header (Judul Kolom)
      if (!sheetGudang) {
        sheetGudang = ss.insertSheet("Gudang");
        sheetGudang.appendRow([
          "ID Unik",
          "Tanggal",
          "Kategori",
          "Nama Barang / Panen",
          "Status (Masuk/Keluar)",
          "Jumlah",
        ]);
        sheetGudang
          .getRange(1, 1, 1, 6)
          .setFontWeight("bold")
          .setBackground("#d9ead3"); // Gaya visual
      }

      // Tambahkan setiap data barang dari HP ke baris baru Google Sheet
      for (var i = 0; i < data.gudang.length; i++) {
        var g = data.gudang[i];
        sheetGudang.appendRow([
          g.id,
          g.tanggal,
          g.kategori,
          g.nama,
          g.status,
          g.jumlah,
        ]);
      }
    }

    // ==========================================
    // BAGIAN B: SIMPAN DATA UANG / KAS
    // ==========================================
    if (data.uang && data.uang.length > 0) {
      // Cari sheet dengan nama "Kas"
      var sheetKas = ss.getSheetByName("Kas");
      // Jika sheet Kas belum ada, buat baru dan pasang Header
      if (!sheetKas) {
        sheetKas = ss.insertSheet("Kas");
        sheetKas.appendRow([
          "ID Unik",
          "Tanggal",
          "Jenis Transaksi",
          "Sumber Dana",
          "Keterangan",
          "Nominal Rupiah",
        ]);
        sheetKas
          .getRange(1, 1, 1, 6)
          .setFontWeight("bold")
          .setBackground("#c9daf8"); // Gaya visual
      }

      // Tambahkan setiap data uang dari HP ke baris baru
      for (var j = 0; j < data.uang.length; j++) {
        var u = data.uang[j];
        sheetKas.appendRow([
          u.id,
          u.tanggal,
          u.jenis,
          u.sumber,
          u.keterangan,
          u.nominal,
        ]);
      }
    }

    // ==========================================
    // BAGIAN C: LEMPAR BALIK RESPON KE FRONTEND
    // ==========================================
    // Kita bilang "success" agar di HP tahu datanya sudah masuk.
    var output = {
      status: "success",
      message: "Data berhasil disimpan di Google Sheets!",
    };

    // Wajib setMimeType JSON agar tidak ditolak oleh Browser (CORS/Cross-Origin)
    return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(
      ContentService.MimeType.JSON,
    );
  } catch (error) {
    // Kalau ada error (misal salah ketik)
    var errorOutput = {
      status: "error",
      message: "Terjadi kesalahan di Server: " + error.toString(),
    };
    return ContentService.createTextOutput(
      JSON.stringify(errorOutput),
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  // Fungsi ini dipanggil kalau URL Web App dibuka langsung di Browser.
  // Gunanya cuma buat ngetes apakah server script ini sudah berjalan atau tidak.
  var output = {
    status: "success",
    message:
      "Alhamdulillah, Sistem Web App Google Apps Script Aktif! Siap menerima POST data.",
  };
  return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

// CATATAN PENTING:
// Sheets yang tidak ada dalam script ini ("UtangPiutang") bisa Anda buat secara manual
// dari layar depan Google Sheets (klik tanda tambah "+" di bawah kiri) lalu beri nama "UtangPiutang".
