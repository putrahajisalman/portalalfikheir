/* =====================================================================
 * ALFI KHEIR PROPERTY — sw.js (service worker aset statis)
 * • Hanya aset frontend (HTML/CSS/JS/gambar) yang di-cache — DATA TIDAK PERNAH.
 *   Permintaan ke script.google.com / googleusercontent.com selalu ke jaringan.
 * • Strategi: aset inti dipasang saat install; aset lain stale-while-revalidate.
 * • Naikkan VERSI bersamaan dengan ?v= di index.html setiap rilis.
 * ===================================================================== */
var VERSI = 'akp-1.3.0';
var VENDOR = 'akp-human-3.3.6';   // pustaka & model pengenal wajah (±11 MB): disimpan terpisah, tidak diunduh ulang tiap rilis
var INTI = [
  './', 'index.html', 'verifikasi.html', 'manifest.webmanifest',
  'css/app.css?v=1.3.0',
  'js/config.js?v=1.3.0', 'js/lib/qr.js?v=1.3.0', 'js/core/ikon.js?v=1.3.0', 'js/core/mr.js?v=1.3.0', 'js/core/api.js?v=1.3.0',
  'js/core/ui.js?v=1.3.0', 'js/core/grafik.js?v=1.3.0',
  'js/pages/dashboard.js?v=1.3.0', 'js/pages/konsumen.js?v=1.3.0', 'js/pages/kavling.js?v=1.3.0', 'js/pages/bangun.js?v=1.3.0',
  'js/pages/keuangan.js?v=1.3.0', 'js/pages/analitik.js?v=1.3.0', 'js/pages/dokumen.js?v=1.3.0', 'js/pages/panel.js?v=1.3.0',
  'js/pages/lain.js?v=1.3.0', 'js/pages/absensi.js?v=1.3.0', 'js/wajah.js?v=1.3.0', 'js/pwa.js?v=1.3.0', 'js/app.js?v=1.3.0', 'js/verifikasi.js?v=1.3.0',
  'assets/img/logo.png', 'assets/img/logo-ikon.png', 'assets/img/favicon.png'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(INTI); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('akp-') === 0 && k !== VERSI && k !== VENDOR; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (ev) {
  var req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET') return;                                   // POST API tidak disentuh
  if (url.origin !== self.location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) ev.respondWith(swr(req));   // font boleh
    return;                                                           // GAS & domain lain → jaringan
  }
  if (url.pathname.indexOf('/vendor/') > -1) {                         // pustaka pihak ketiga: cache dulu, tanpa revalidasi
    ev.respondWith(caches.open(VENDOR).then(function (c) { return c.match(req).then(function (h) { return h || fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; }); }); }));
    return;
  }
  if (req.mode === 'navigate' || /\/js\/config\.js$/.test(url.pathname)) {                                      // halaman: jaringan dulu, cadangan cache
    ev.respondWith(fetch(req).then(function (r) { simpan(req, r.clone()); return r; }).catch(function () {
      return caches.match(req).then(function (h) { return h || (req.mode === 'navigate' ? caches.match('index.html') : caches.match(req, { ignoreSearch: true })); });
    }));
    return;
  }
  ev.respondWith(swr(req));
});
function simpan(req, res) { if (res && res.ok && res.type !== 'opaque') caches.open(VERSI).then(function (c) { c.put(req, res); }); }
function swr(req) {
  return caches.match(req).then(function (h) {
    var jaringan = fetch(req).then(function (r) { simpan(req, r.clone()); return r; }).catch(function () { return h || Response.error(); });
    return h || jaringan;
  });
}
