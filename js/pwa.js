/* js/pwa.js — pasang aplikasi (Android/Chrome & iOS/Safari), pemberitahuan versi baru, tombol Google */
(function (W, D) {
  'use strict';
  var A = W.AKP, UI = MR.UI, tunda = null;
  var terpasang = function () { return (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) || W.navigator.standalone === true; };
  W.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); tunda = ev; });
  W.addEventListener('appinstalled', function () { tunda = null; UI.toast('Aplikasi terpasang. Buka dari layar utama.', 'ok'); });
  A.pasangAplikasi = function () {
    if (terpasang()) { UI.toast('Anda sudah membuka versi terpasang.', 'info'); return; }
    if (tunda) { var p = tunda; tunda = null; p.prompt(); return; }
    var ua = navigator.userAgent, ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var langkah = ios
      ? ['Buka alamat ini di <b>Safari</b>.', 'Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).', 'Pilih <b>Tambah ke Layar Utama</b> (Add to Home Screen).', 'Ketuk <b>Tambah</b>.']
      : ['Buka alamat ini di <b>Google Chrome</b>.', 'Ketuk menu <b>⋮</b> di kanan atas.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.', 'Konfirmasi <b>Instal</b>.'];
    UI.modal({ judul: 'Pasang aplikasi', sub: ios ? 'iPhone / iPad' : 'Android / Chrome', sempit: true, ikon: 'download', ikonKelas: 'brand',
      isi: '<ol style="margin:0;padding-left:20px;line-height:2">' + langkah.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol><p class="redup kecil" style="margin-top:12px">Versi terpasang memakai data dan pengaturan yang sama dengan web.</p>' });
  };
  /* versi baru aktif → tawarkan muat ulang */
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', function () {
    UI.toast('Versi baru tersedia.', 'info', { durasi: 15000, aksi: { label: 'Muat ulang', fn: function () { location.reload(); } } });
  });
  /* aplikasi dibuka kembali → segarkan identitas, menu & pengaturan dari server */
  var terakhir = Date.now();
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState !== 'visible' || Date.now() - terakhir < 30000 || API.mode !== 'server' || !API.sesi || !A.boot) return;
    terakhir = Date.now();
    API.baca('app.boot', {}, { segar: true, diam: true }).then(function (b) {
      A.boot = b; try { localStorage.setItem('akp_boot', JSON.stringify(b)); } catch (x) { }
      A.terapkanIdentitas(b.identitas); MR.Router.segarkanDiam();
    }).catch(function () { });
  });

  A.tombolGoogle = function (wadah, clientId, saatToken) {
    function gambar() {
      if (!D.body.contains(wadah)) return;
      W.google.accounts.id.initialize({ client_id: clientId, callback: function (r) { saatToken(r.credential); } });
      W.google.accounts.id.renderButton(wadah, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', locale: 'id', width: Math.min(340, wadah.clientWidth || 320) });
    }
    if (W.google && W.google.accounts) return gambar();
    var s = D.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = gambar;
    s.onerror = function () { wadah.textContent = 'Tombol Google gagal dimuat. Periksa koneksi.'; };
    D.head.appendChild(s);
  };
})(window, document);
