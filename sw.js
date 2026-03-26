const CACHE_NAME = "tani-app-v1";

// File apa saja yang akan disimpan di HP secara offline
const urlsToCache = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json"
];

// Saat aplikasi pertama kali diinstall di browser
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log("Sedang mendownload file untuk bisa dibuka Offline...");
      return cache.addAll(urlsToCache);
    })
  );
});

// Mengambil data jaringan, jika tidak ada internet, ambil dari Cache (Data Offline HP)
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Jika ada di cache, gunakan itu. Kalau tidak ada, baru ambil ke internet (fetch)
      return response || fetch(event.request);
    }).catch(() => {
      // Jika jaringan gagal sama sekali (sedang offline dan minta file yang ga ada di cache)
      return caches.match('./index.html'); // kembalikan ke beranda
    })
  );
});

// Membersihkan cache yang lama jika kita melakukan Update Kode 
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log("Menghapus cache versi lama...");
            return caches.delete(cache);
          }
        })
      );
    })
  );
});
