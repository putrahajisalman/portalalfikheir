/* =====================================================================
 * ALFI KHEIR PROPERTY — js/app.js
 * Login split-screen (Ken Burns + blur-reveal + PIN 6 kotak), wajib ganti
 * PIN, tema dari server, shell (pil navbar ber-glider magnetik + overflow
 * "Lainnya", bilah bawah HP), cari global, lonceng notifikasi, menu profil.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var PARAM = new URLSearchParams(location.search);
  var DEMO_DIIZINKAN = !API.URL_SIAP || PARAM.has('demo');
  var IDENT_BAWAAN = {
    nama: 'Alfi Kheir Property', tagline: 'Enterprise Housing ERP', perusahaan: 'PT Alfi Kheir Property',
    loginJudul: 'Kelola penjualan, KPR, dan pembangunan dalam satu aplikasi terintegrasi.',
    loginSub: 'Sistem operasional internal properti yang terverifikasi, aman, dan anti-manipulasi data.',
    loginPoin: [{ ikon: 'kanban', judul: 'Pipeline KPR & SLA Bank Real-time', sub: 'Monitoring SLA 11 tahap pengajuan berkas bank' }, { ikon: 'map', judul: 'Peta Kavling Interaktif & Status Unit', sub: 'Denah site plan live dengan penguncian booking' }, { ikon: 'shield', judul: 'Verifikasi Progres Konstruksi & Foto GPS', sub: 'Validasi lapangan berbasis kamera langsung & geotag' }],
    tema: null, aset: {}, versi: '1.3.0'
  };
  var MENU_IKON = { grid: 'grid', users: 'users', kanban: 'kanban', map: 'map', hammer: 'hammer', wallet: 'wallet', box: 'box', chart: 'chart', trophy: 'trophy', file: 'file', stamp: 'stamp', settings: 'settings' };

  /* ---------------- tema & identitas ---------------- */
  function identitasTersimpan() { try { return JSON.parse(localStorage.getItem('akp_identitas') || 'null') || IDENT_BAWAAN; } catch (x) { return IDENT_BAWAAN; } }
  function hexRgb(h) { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); var n = parseInt(h, 16); return isNaN(n) ? null : [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', '); }
  A.terapkanIdentitas = function (idn) {
    idn = idn || IDENT_BAWAAN; A.identitas = idn;
    try { localStorage.setItem('akp_identitas', JSON.stringify(idn)); } catch (x) { }
    var r = D.documentElement, t = idn.tema || {}, w = t.warna || {}, set = function (k, v) { if (v) r.style.setProperty(k, v); };
    set('--brand-red', w.utama); set('--brand-orange', w.aksen); set('--grad-a', w.gradA); set('--grad-b', w.gradB);
    if (w.utama && hexRgb(w.utama)) set('--brand-rgb', hexRgb(w.utama)); if (w.aksen && hexRgb(w.aksen)) set('--orange-rgb', hexRgb(w.aksen));
    var gelap = (MR.Pref.ambil('mode') || t.mode) === 'gelap'; r.dataset.mode = gelap ? 'gelap' : 'terang';
    if (!gelap) { set('--surface-canvas', w.latar); set('--surface-card', w.kartu); set('--teks', w.teks); set('--teks-2', w.teks2); set('--border-subtle', w.garis); }
    else ['--surface-canvas', '--surface-card', '--teks', '--teks-2', '--border-subtle'].forEach(function (k) { r.style.removeProperty(k); });
    set('--gelap', w.gelap); set('--ok', w.sukses); set('--warn', w.peringatan); set('--bahaya', w.bahaya);
    if (w.grafik && !gelap) w.grafik.slice(0, 5).forEach(function (c, i) { set('--seri-' + (i + 1), c); });
    if (t.radius) set('--r-kartu', t.radius + 'px');
    var kv = t.kavling || {}; Object.keys(kv).forEach(function (k) { set('--kv-' + k, kv[k]); });
    if (t.fontJudul && t.fontJudul !== 'Montserrat') { muatFont(t.fontJudul); set('--f-judul', "'" + t.fontJudul + "', system-ui, sans-serif"); }
    if (t.fontIsi && t.fontIsi !== 'Inter') { muatFont(t.fontIsi); set('--f-isi', "'" + t.fontIsi + "', system-ui, sans-serif"); }
    r.dataset.animasi = MR.Pref.ambil('animasi') || idn.animasi || 'normal';
    var laju = Number(idn.kecepatan) || 1; set('--laju', String(laju));
    D.title = idn.nama || 'Alfi Kheir Property';
    var meta = D.querySelector('meta[name=theme-color]'); if (meta && w.utama) meta.content = w.utama;
    var logo = A.logoUrl(); MR.qsa('img[data-logo]').forEach(function (im) { im.src = logo; });
    var fav = (idn.aset || {}).FAVICON, li = D.querySelector('link[rel=icon]'); if (li) li.href = fav ? A.urlBerkas(fav) : 'assets/img/favicon.png';
  };
  A.logoUrl = function () { var a = (A.identitas && A.identitas.aset) || {}; return a.LOGO_UTAMA ? A.urlBerkas(a.LOGO_UTAMA) : 'assets/img/logo.png'; };
  var fontDimuat = {};
  function muatFont(n) { if (fontDimuat[n] || !/^[A-Za-z ]+$/.test(n)) return; fontDimuat[n] = 1; var l = D.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(n) + ':wght@400;500;600;700&display=swap'; D.head.appendChild(l); }

  /* ---------------- LOGIN ---------------- */
  var slideT = null;
  function tampilkanLogin(pesan) {
    clearInterval(slideT); MR.UI.tutupSemua();
    var idn = A.identitas || identitasTersimpan(), app = D.getElementById('app');
    D.body.classList.add('di-login');
    var poin = (idn.loginPoin || IDENT_BAWAAN.loginPoin).slice(0, 4);
    var demoMode = API.mode === 'demo';
    var cara = (!demoMode && idn.masuk) || { mode: 'PIN' }, pakaiPin = cara.mode !== 'GOOGLE', pakaiGoogle = cara.mode !== 'PIN' && !!cara.googleClientId;
    app.innerHTML = '<div class="login">' +
      '<section class="login-kiri" aria-label="Tentang aplikasi">' + ((idn.aset || {}).LATAR_LOGIN ? [A.urlBerkas(idn.aset.LATAR_LOGIN)] : []).concat(['assets/demo/arsitektur-1.svg', 'assets/demo/arsitektur-2.svg', 'assets/demo/arsitektur-3.svg']).map(function (src, i) { return '<div class="slide' + (i === 0 ? ' aktif' : '') + '" style="background-image:url(\'' + e(src) + '\')"></div>'; }).join('') + '<div class="pola"></div>' +
      '<div><div class="kartu-logo reveal"><img data-logo src="' + e(A.logoUrl()) + '" alt="Logo"><div><b>' + e(idn.nama) + '</b><small>' + e(idn.tagline || '') + '</small></div></div></div>' +
      '<div style="margin-top:auto;padding-top:40px"><span class="pil-kaca reveal" style="animation-delay:.1s"><i class="titik"></i>Sistem aktif · v' + e(idn.versi || '1.3.0') + (demoMode ? ' · Mode Demo' : '') + '</span>' +
      '<h1 class="reveal" style="animation-delay:.18s">' + e(idn.loginJudul) + '</h1><p class="sub reveal" style="animation-delay:.28s">' + e(idn.loginSub) + '</p>' +
      '<div class="tumpuk fitur-daftar" style="gap:12px;margin-top:30px;max-width:560px">' + poin.map(function (p, i) { return '<div class="fitur-kaca reveal" style="animation-delay:' + (.38 + i * .05) + 's"><span class="ubin-ikon">' + ik(A.ikonAda(p.ikon) ? p.ikon : 'sparkle') + '</span><div><b>' + e(p.judul) + '</b><small>' + e(p.sub) + '</small></div></div>'; }).join('') + '</div></div>' +
      '<div class="kaki-kiri" style="margin-top:36px;font-size:12.5px;opacity:.8">© ' + new Date().getFullYear() + ' ' + e(idn.perusahaan || idn.nama) + '. Seluruh aktivitas tercatat di audit log berantai.</div></section>' +
      '<section class="login-kanan"><div class="login-kotak">' +
      '<div class="kartu kartu-masuk">' +
      (DEMO_DIIZINKAN && API.URL_SIAP ? '<div style="margin-bottom:18px">' + A.segmen('mode', [['server', 'Server'], ['demo', 'Mode Demo']], demoMode ? 'demo' : 'server', { penuh: true, terang: true }) + '</div>' : '') +
      '<div class="label-brand">' + (demoMode ? 'Mode Demo · data contoh' : 'Portal internal') + '</div><h2 style="font-size:26px;margin:6px 0 6px">Masuk ke Akun</h2><p class="redup" style="margin-bottom:22px">' + (pakaiPin ? 'Gunakan username dan PIN 6 digit yang diberikan Direktur.' : 'Masuk dengan akun Google yang sudah didaftarkan Direktur.') + '</p>' +
      (pesan ? '<div class="blok-sub kecil" style="margin-bottom:16px;background:var(--warn-bg);color:var(--warn-teks)">' + ik('info', 'kecil') + ' ' + e(pesan) + '</div>' : '') +
      (pakaiGoogle ? '<div id="tombol-google" style="display:flex;justify-content:center;min-height:44px;margin-bottom:14px"></div>' + (pakaiPin ? '<p class="redup kecil" style="text-align:center;margin-bottom:14px">atau masuk dengan PIN</p>' : '') : '') +
      '<form id="form-masuk" class="tumpuk lega' + (pakaiPin ? '' : ' sembunyi') + '" onsubmit="return false" autocomplete="on">' +
      '<div class="fld" data-k="username"><label for="in-user">Username</label><div class="inp-ikon">' + ik('user') + '<input id="in-user" class="inp" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="mis. direktur" value="' + e(MR.Pref.ambil('user_terakhir', '')) + '"></div><span class="galat"></span></div>' +
      '<div class="fld" data-k="pin"><div class="lbl">PIN 6 digit</div>' + A.pinKotak(6) + '<span class="galat"></span></div>' +
      '<button type="submit" class="btn brand besar penuh" id="btn-masuk">' + ik('lock') + 'Masuk</button>' +
      '<p class="redup kecil" style="text-align:center">Lupa PIN? Hubungi Direktur untuk reset PIN dari Panel Kontrol.</p></form>' +
      (demoMode ? '<hr class="garis"><div class="label-atas" style="margin-bottom:10px">Masuk cepat akun demo · PIN ' + API.PIN_DEMO + '</div><div class="demo-peran">' + API.demoAkun.map(function (a) { return '<button type="button" data-demo="' + a.u + '" title="' + e(a.n) + '">' + e(a.p) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="btn hantu kecil" data-reset-demo style="margin-top:12px">' + ik('refresh', 'kecil') + 'Atur ulang data demo</button>' : '') +
      '<button type="button" class="btn lembut tombol-pasang" data-pasang>' + ik('download') + 'Pasang aplikasi di HP</button></div><div class="ket-aman" style="margin-top:18px"><span>' + ik('shield', 'kecil') + 'PIN terenkripsi</span><span>' + ik('hash', 'kecil') + 'Audit log berantai</span><span>' + ik('lock', 'kecil') + 'Sesi HMAC 12 jam</span></div>' +
      (!API.URL_SIAP ? '<p class="redup kecil" style="text-align:center;margin-top:14px">Server belum diatur di <span class="mono">js/config.js</span> — aplikasi berjalan dalam Mode Demo di browser ini.</p>' : '') +
      '</div></section></div>';
    A.terapkanIdentitas(idn);
    MR.pasangEfek(app);
    app.querySelector('[data-pasang]').onclick = function () { A.pasangAplikasi(); };
    if (pakaiGoogle) A.tombolGoogle(app.querySelector('#tombol-google'), cara.googleClientId, function (idToken) {
      MR.Layar.tampil('Memverifikasi akun Google…');
      API.panggil('auth.google', { idToken: idToken }).then(function (r) { MR.Layar.sembunyikan(); return sesiMasuk(r.data); }).catch(function (er) { MR.Layar.sembunyikan(); UI.galat(er); });
    });
    var slides = MR.qsa('.login-kiri .slide', app), si = 0;
    if (!MR.U.gerakDikurangi()) slideT = setInterval(function () { slides[si].classList.remove('aktif'); si = (si + 1) % slides.length; void slides[si].offsetWidth; slides[si].classList.add('aktif'); }, 15000);
    var form = D.getElementById('form-masuk'), pin = A.pasangPin(form.querySelector('[data-pin]'), function () { setTimeout(masuk, 60); });
    var inUser = D.getElementById('in-user');
    setTimeout(function () { if (W.innerWidth > 860) { if (inUser.value) pin.fokus(); else inUser.focus(); } }, 300);
    inUser.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); pin.fokus(); } });
    function masuk() {
      var u = inUser.value.trim().toLowerCase(), p = pin.nilai();
      if (!u) { UI.tandaiGalat(form, { username: 'Username wajib diisi.' }); return; }
      if (p.length < 6) { pin.salah(); return; }
      var btn = D.getElementById('btn-masuk');
      UI.kerja(btn, function () { return lakukanLogin(u, p); }, { diam: true }).catch(function (er) {
        if (er.code === 'PIN_SALAH' || er.code === 'AUTH' || er.code === 'LOGIN' || er.code === 'VALIDATION') { pin.salah(); UI.toast(er.message + (er.fields && er.fields.sisa != null && er.fields.sisa < 5 ? ' Sisa percobaan: ' + er.fields.sisa + '.' : ''), 'warn'); }
        else UI.galat(er);
      });
    }
    form.addEventListener('submit', masuk);
    app.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'mode') { API.mode = ev.detail.nilai; MR.Pref.simpan('mode_data', API.mode); tampilkanLogin(); } });
    MR.qsa('[data-demo]', app).forEach(function (b) {
      b.onclick = function () { MR.qsa('[data-demo]', app).forEach(function (x) { x.classList.toggle('aktif', x === b); }); inUser.value = b.dataset.demo; UI.kerja(b, function () { return lakukanLogin(b.dataset.demo, API.PIN_DEMO); }, { diam: true }).catch(UI.galat); };
    });
    var rb = app.querySelector('[data-reset-demo]');
    if (rb) rb.onclick = function () { UI.konfirmasi({ judul: 'Atur ulang data demo?', pesan: 'Semua perubahan yang Anda buat di Mode Demo pada browser ini akan dihapus dan data contoh dibuat ulang.', ok: 'Atur ulang', bahaya: true }).then(function (ya) { if (ya) API.demoReset().then(function () { location.reload(); }); }); };
    if (demoMode) API.siapDemo({ saatSetup: function () { MR.Layar.tampil('Menyiapkan data demo…'); } }).then(function () { MR.Layar.sembunyikan(); }, UI.galat);
    else API.panaskan('pub');
  }
  A.tampilkanLogin = tampilkanLogin;
  function lakukanLogin(u, p) {
    var mulai = API.mode === 'demo' ? API.siapDemo({ saatSetup: function () { MR.Layar.tampil('Menyiapkan data demo…'); } }) : Promise.resolve();
    return mulai.then(function () { MR.Layar.sembunyikan(); return API.panggil('auth.login', { username: u, pin: p, appUrl: location.origin + location.pathname.replace(/[^/]*$/, '') }); }).then(function (r) {
      var d = r.data;
      MR.Pref.simpan('user_terakhir', u);
      if (d.wajibGantiPin) { sesiSimpan(d); return wajibGantiPin(p, u); }
      return sesiMasuk(d);
    });
  }
  function sesiSimpan(d) {
      API.simpanSesi({ token: d.token, kedaluwarsa: Date.now() + (d.kedaluwarsa ? (Date.parse(d.kedaluwarsa) - Date.now()) : 12 * 3600e3), user: d.user, mode: API.mode });
      API.lupakanCache(); MR.Router.lupakan();
  }
  function sesiMasuk(d) { sesiSimpan(d); return masukAplikasi(); }
  function wajibGantiPin(pinLama, username) {
    return new Promise(function (ok) {
      var m = UI.modal({ judul: 'Buat PIN baru', sub: 'Demi keamanan, PIN awal wajib diganti sebelum memakai aplikasi.', sempit: true, ikon: 'key', ikonKelas: 'brand', tanpaTutupLuar: true,
        isi: '<div class="tumpuk lega">' + (pinLama ? '' : '<div><div class="lbl" style="margin-bottom:8px">PIN lama</div>' + A.pinKotak(6).replace('data-pin', 'data-pin="lama"') + '</div>') +
          '<div><div class="lbl" style="margin-bottom:8px">PIN baru (6 digit)</div>' + A.pinKotak(6).replace('data-pin', 'data-pin="baru"') + '</div>' +
          '<div><div class="lbl" style="margin-bottom:8px">Ulangi PIN baru</div>' + A.pinKotak(6).replace('data-pin', 'data-pin="ulang"') + '</div>' +
          '<p class="redup kecil">' + ik('info', 'kecil') + ' Hindari urutan (123456) atau angka berulang (111111). PIN tidak dapat dilihat siapa pun, termasuk Direktur.</p></div>',
        kaki: '<button type="button" class="btn" data-keluar>Keluar</button><button type="button" class="btn brand" data-ok>Simpan PIN</button>' });
      var lama = pinLama ? { nilai: function () { return pinLama; } } : A.pasangPin(m.$('[data-pin="lama"]')), baru = A.pasangPin(m.$('[data-pin="baru"]')), ulang = A.pasangPin(m.$('[data-pin="ulang"]'));
      m.$('[data-keluar]').onclick = function () { m.tutup(); keluar(); };
      m.$('[data-ok]').onclick = function () {
        if (baru.nilai().length < 6) { baru.salah(); return; }
        if (baru.nilai() !== ulang.nilai()) { ulang.salah(); UI.toast('Ulangan PIN tidak sama.', 'warn'); return; }
        UI.kerja(m.$('[data-ok]'), function () {
          return API.tulis('auth.gantiPin', { pinLama: lama.nilai(), pinBaru: baru.nilai() }, { pill: 'Mengamankan PIN baru…' }).then(function () { return lakukanLogin(username || (API.sesi && API.sesi.user.username), baru.nilai()); });
        }).then(function () { m.tutup(); UI.toast('PIN baru tersimpan. Selamat bekerja!', 'ok'); ok(); }, function () { });
      };
    });
  }
  API.saatWajibGantiPin = function () { if (API.sesi) wajibGantiPin('', API.sesi.user.username); };
  API.saatSesiHabis = function (pesan) { MR.Router.lupakan(); tampilkanLogin(pesan || 'Sesi Anda berakhir. Silakan masuk kembali.'); };
  function keluar(semua) {
    var tok = API.sesi;
    var akhir = function () { API.simpanSesi(null); API.lupakanCache(); MR.Router.lupakan(); A.boot = null; try { localStorage.removeItem('akp_boot'); } catch (x) { } tampilkanLogin(); };
    if (tok) API.panggil('auth.logout', { semua: !!semua }).then(akhir, akhir); else akhir();
  }
  A.keluar = keluar;

  /* ---------------- BOOT & SHELL ---------------- */
  function masukAplikasi(o) {
    o = o || {};
    var cached = null; try { cached = JSON.parse(localStorage.getItem('akp_boot') || 'null'); } catch (x) { }
    var muat = API.baca('app.boot', {}, { segar: true }).then(function (b) { A.boot = b; try { localStorage.setItem('akp_boot', JSON.stringify(b)); } catch (x) { } return b; });
    if (cached && API.sesi && cached.user && cached.user.id === API.sesi.user.id) { A.boot = cached; muat.then(function (b) { A.terapkanIdentitas(b.identitas); perbaruiShell(); }).catch(function () { }); return Promise.resolve(mulaiShell(o)); }
    return muat.then(function () { mulaiShell(o); });
  }
  function mulaiShell(o) {
    o = o || {};
    clearInterval(slideT); D.body.classList.remove('di-login');
    A.terapkanIdentitas(A.boot.identitas); bangunShell();
    if (!location.hash || location.hash === '#/' || location.hash === '#') history.replaceState(null, '', '#/dashboard');
    if (!o.tanpaRender) MR.Router.tampilkan(); prefetchMenu(); pantauNotif();
  }
  function menuUtama() { return (A.boot.menu || []); }
  function ikonMenu(m) { return ik(MENU_IKON[m.ikon] || (A.ikonAda(m.ikon) ? m.ikon : 'grid')); }
  function bangunShell() {
    var b = A.boot, u = b.user, idn = A.identitas, app = D.getElementById('app'), menu = menuUtama();
    app.innerHTML = '<header class="topbar"><a class="merek" href="#/dashboard" aria-label="Beranda"><img data-logo src="' + e(A.logoUrl()) + '" alt=""><span><b>' + e(idn.nama) + '</b><small>' + e(idn.tagline || '') + '</small></span></a>' +
      '<nav class="pill-nav" id="pill-nav" aria-label="Menu utama">' + menu.map(function (m) { return '<a class="nav-tab" href="#/' + m.id + '" data-menu="' + m.id + '">' + ikonMenu(m) + '<span>' + e(m.label) + '</span></a>'; }).join('') +
      '<button type="button" class="nav-tab lainnya-btn sembunyi" id="btn-lainnya" aria-haspopup="true">' + ik('more') + '<span>Lainnya</span></button></nav>' +
      '<div class="topbar-kanan"><button type="button" class="cari-btn" id="cari-global" aria-label="Pencarian global (tekan /)">' + ik('search') + '<span>Cari…</span><kbd>/</kbd></button>' +
      '<button type="button" class="btn ikon hantu tombol-lonceng" id="btn-lonceng" aria-label="Notifikasi">' + ik('bell') + '<span class="lencana napas' + (b.belumDibaca ? '' : ' sembunyi') + '" id="lencana-notif">' + (b.belumDibaca || '') + '</span></button>' +
      '<button type="button" class="profil-btn" id="btn-profil" aria-haspopup="true">' + A.avatar(u.nama, u.foto, '') + '<span class="tumpuk" style="gap:0;text-align:left"><b>' + e(u.nama) + '</b><small>' + e(u.peranLabel) + '</small></span>' + ik('bawah', 'kecil') + '</button></div></header>' +
      (API.mode === 'demo' ? '<div style="background:var(--gelap);color:#E5E7EB;font-size:12.5px;text-align:center;padding:6px 12px">' + ik('sparkle', 'kecil') + ' <b style="color:#F6E27A">Mode Demo</b> — data contoh tersimpan di browser ini. PIN semua akun demo: ' + API.PIN_DEMO + '.</div>' : '') +
      (b.integritas && b.integritas.ok === false && A.direktur() ? '<div style="background:var(--bahaya-bg);color:var(--bahaya-teks);font-size:13px;text-align:center;padding:8px 12px;font-weight:600">' + ik('alert', 'kecil') + ' Peringatan integritas: rantai Audit Log terdeteksi berubah. <a href="#/panel/audit">Periksa sekarang</a></div>' : '') +
      (API.mode === 'server' && b.pengaturan && b.pengaturan.demo && A.direktur() ? '<div style="background:var(--warn-bg);color:var(--warn-teks);font-size:13px;text-align:center;padding:8px 12px;font-weight:600">' + ik('alert', 'kecil') + ' Server masih berisi data contoh. <a href="#/panel/golive">Buka Go Live</a></div>' : '') +
      '<main class="isi" id="isi" tabindex="-1"></main>' +
      '<nav class="bawah-nav" id="bawah-nav" aria-label="Navigasi cepat">' + menu.slice(0, 4).map(function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '" class="nav-tab">' + ikonMenu(m) + '<span>' + e(m.label.split(' ')[0]) + '</span></a>'; }).join('') +
      '<button type="button" id="btn-menu-hp">' + ik('menu') + '<span>Menu</span></button></nav>';
    pasangShell();
  }
  function perbaruiShell() { if (!A.boot || !D.getElementById('pill-nav')) return; var l = D.getElementById('lencana-notif'); if (l) { l.textContent = A.boot.belumDibaca || ''; l.classList.toggle('sembunyi', !A.boot.belumDibaca); } }
  var luapan = [];
  function aturLuapan() {
    var nav = D.getElementById('pill-nav'); if (!nav || !nav.offsetParent) return;
    var tab = MR.qsa('.nav-tab[data-menu]', nav), btn = D.getElementById('btn-lainnya');
    tab.forEach(function (t) { t.classList.remove('sembunyi'); }); btn.classList.add('sembunyi'); luapan = [];
    btn.classList.remove('sembunyi'); var lebarBtn = btn.offsetWidth + 6; btn.classList.add('sembunyi');
    var batas = nav.clientWidth - 12, total = 0;
    var lebar = tab.map(function (t) { return t.offsetWidth + 2; });
    total = lebar.reduce(function (a, b) { return a + b; }, 0);
    if (total <= batas) { aktifkanMenu(); return; }
    var akum = 0;
    tab.forEach(function (t, i) { akum += lebar[i]; if (akum > batas - lebarBtn) { t.classList.add('sembunyi'); luapan.push(t.dataset.menu); } });
    btn.classList.remove('sembunyi'); aktifkanMenu();
  }
  function aktifkanMenu() {
    var r = MR.Router.sekarang, id = r ? r.id : '';
    var peta = { 'verifikasi-progres': 'pembangunan', qc: 'pembangunan', kamera: 'pembangunan', 'laporan-harian': 'pembangunan', notifikasi: '', akun: '' };
    if (peta[id] !== undefined) id = peta[id] || id;
    MR.qsa('[data-menu]').forEach(function (a) { a.classList.toggle('active', a.dataset.menu === id); a.setAttribute('aria-current', a.dataset.menu === id ? 'page' : 'false'); });
    var btn = D.getElementById('btn-lainnya'); if (btn) btn.classList.toggle('active', luapan.indexOf(id) > -1);
    var nav = D.getElementById('pill-nav'); if (nav) MR.glider(nav, '.nav-tab.active:not(.sembunyi)');
    var bn = D.getElementById('bawah-nav'); if (bn) { MR.glider(bn, '.nav-tab.active'); }
  }
  function pasangShell() {
    MR.Router.saatAktif = function () { aktifkanMenu(); };
    setTimeout(aturLuapan, 30); if (D.fonts && D.fonts.ready) D.fonts.ready.then(aturLuapan);
    W.addEventListener('resize', MR.U.debounce(aturLuapan, 150));
    D.getElementById('btn-lainnya').onclick = function (ev) {
      var r = ev.currentTarget.getBoundingClientRect(), menu = menuUtama().filter(function (m) { return luapan.indexOf(m.id) > -1; });
      popMenu(r, menu.map(function (m) { return '<a href="#/' + m.id + '">' + ikonMenu(m) + e(m.label) + '</a>'; }).join(''), 'kiri');
    };
    D.getElementById('btn-profil').onclick = function (ev) { menuProfil(ev.currentTarget.getBoundingClientRect()); };
    D.getElementById('btn-lonceng').onclick = bukaNotif;
    D.getElementById('btn-menu-hp').onclick = function () {
      var m = UI.laci({ judul: 'Menu', sub: e(A.boot.user.nama) + ' · ' + e(A.boot.user.peranLabel), kaki: false,
        isi: '<div class="grid g3" style="gap:10px">' + menuUtama().map(function (x) { return '<a href="#/' + x.id + '" class="kartu pad-s klik" style="text-align:center;color:var(--teks);text-decoration:none;display:flex;flex-direction:column;align-items:center;gap:8px">' + '<span class="ubin-ikon tint">' + ikonMenu(x) + '</span><b class="kecil">' + e(x.label) + '</b></a>'; }).join('') + '</div>' +
          '<div class="tumpuk" style="margin-top:18px;gap:8px"><a class="btn lembut penuh" href="#/notifikasi">' + ik('bell') + 'Notifikasi</a><a class="btn lembut penuh" href="#/akun">' + ik('user') + 'Akun & PIN</a><button type="button" class="btn bahaya penuh" data-keluar>' + ik('logout') + 'Keluar</button></div>' });
      m.$('[data-keluar]').onclick = function () { m.tutup(); keluar(); };
    };
    pasangCari();
  }
  var popAktif = null;
  function popMenu(rect, html, sisi) {
    tutupPop();
    var el = D.createElement('div'); el.className = 'menu-pop'; el.innerHTML = html; D.body.appendChild(el);
    var x = sisi === 'kiri' ? rect.left : rect.right - el.offsetWidth; el.style.left = Math.max(8, Math.min(W.innerWidth - el.offsetWidth - 8, x)) + 'px'; el.style.top = (rect.bottom + 8 + W.scrollY) + 'px'; el.style.position = 'absolute';
    if (sisi === 'kiri') el.style.transformOrigin = 'top left';
    popAktif = el;
    setTimeout(function () { D.addEventListener('click', tutupPopLuar, true); }, 0);
    el.addEventListener('click', function (ev) { if (ev.target.closest('a,button')) setTimeout(tutupPop, 0); });
    return el;
  }
  function tutupPopLuar(ev) { if (popAktif && !popAktif.contains(ev.target)) tutupPop(); }
  function tutupPop() { if (popAktif) { popAktif.remove(); popAktif = null; } D.removeEventListener('click', tutupPopLuar, true); }
  MR.saatEsc = tutupPop;
  function menuProfil(rect) {
    var gelap = D.documentElement.dataset.mode === 'gelap', anim = D.documentElement.dataset.animasi;
    var el = popMenu(rect, '<div style="padding:10px 12px 8px"><b>' + e(A.boot.user.nama) + '</b><div class="redup kecil">' + e(A.boot.user.peranLabel) + ' · @' + e(A.boot.user.username) + '</div></div><div class="pemisah"></div>' +
      '<button type="button" data-pasang>' + ik('download') + 'Pasang aplikasi</button><a href="#/akun">' + ik('user') + 'Akun & ganti PIN</a><a href="#/notifikasi">' + ik('bell') + 'Notifikasi</a>' +
      '<button type="button" data-mode>' + ik(gelap ? 'sun' : 'moon') + (gelap ? 'Mode terang' : 'Mode gelap') + '</button>' +
      '<button type="button" data-anim>' + ik('zap') + 'Animasi: ' + ({ normal: 'Normal', kurang: 'Dikurangi', mati: 'Mati' }[anim] || 'Normal') + '</button>' +
      (API.mode === 'demo' ? '<div class="pemisah"></div><button type="button" data-ganti-demo>' + ik('users') + 'Ganti akun demo</button><button type="button" data-reset>' + ik('refresh') + 'Atur ulang data demo</button>' : '') +
      '<div class="pemisah"></div><button type="button" class="merah" data-keluar>' + ik('logout') + 'Keluar</button>');
    el.querySelector('[data-mode]').onclick = function () { MR.Pref.simpan('mode', gelap ? 'terang' : 'gelap'); A.terapkanIdentitas(A.identitas); MR.Router.tampilkan({ diam: true }); };
    el.querySelector('[data-anim]').onclick = function () { var urut = ['normal', 'kurang', 'mati'], n = urut[(urut.indexOf(anim) + 1) % 3]; MR.Pref.simpan('animasi', n); D.documentElement.dataset.animasi = n; UI.toast('Animasi: ' + { normal: 'Normal', kurang: 'Dikurangi', mati: 'Mati' }[n], 'info'); };
    el.querySelector('[data-pasang]').onclick = function () { A.pasangAplikasi(); };
    el.querySelector('[data-keluar]').onclick = function () { keluar(); };
    var gd = el.querySelector('[data-ganti-demo]'); if (gd) gd.onclick = function () { keluar(); };
    var rs = el.querySelector('[data-reset]'); if (rs) rs.onclick = function () { UI.konfirmasi({ judul: 'Atur ulang data demo?', pesan: 'Semua perubahan di Mode Demo pada browser ini akan dihapus.', ok: 'Atur ulang', bahaya: true }).then(function (ya) { if (ya) API.demoReset().then(function () { location.reload(); }); }); };
  }

  /* ---------------- cari global (palet perintah ⌘K / "/") ---------------- */
  function pasangCari() { D.getElementById('cari-global').onclick = bukaPalet; MR.palet = bukaPalet; }
  function bukaPalet() {
    if (UI.adaLapis()) return;
    var menu = menuUtama().map(function (m) { return { jenis: 'Menu', judul: m.label, sub: 'Buka halaman', link: m.id, ikon: MENU_IKON[m.ikon] || 'grid' }; });
    var m = UI.modal({ judul: 'Pencarian', sub: 'Konsumen, nomor registrasi, unit/kavling, transaksi, dokumen', kelas: 'palet', ikon: 'search', kaki: false,
      isi: '<div class="inp-ikon">' + ik('search') + '<input class="inp" id="palet-q" placeholder="Ketik minimal 2 huruf… mis. nama, REG-2026, AKP2-T3-A" autocomplete="off" autofocus></div><div id="palet-hasil" class="cari-hasil" style="position:static;width:auto;box-shadow:none;border:0;padding:0;margin-top:12px;max-height:56vh"></div>' });
    var inp = m.$('#palet-q'), kotak = m.$('#palet-hasil'), idx = 0, data = menu;
    function gambar(list, q) {
      data = list; idx = 0;
      kotak.innerHTML = list.length ? list.map(function (h, i) { return '<a href="#/' + e(h.link) + '" data-i="' + i + '" class="' + (i === 0 ? 'fokus' : '') + '">' + A.ubin(h.ikon || ({ Konsumen: 'user', Unit: 'home', Transaksi: 'wallet', Dokumen: 'stamp', Material: 'box' }[h.jenis] || 'search'), 'tint') + '<span class="tumpuk" style="gap:1px;min-width:0"><b class="potong" style="font-size:13.5px">' + e(h.judul) + '</b><small class="redup potong">' + e(h.jenis) + ' · ' + e(h.sub) + '</small></span></a>'; }).join('') : '<div class="redup kecil" style="padding:14px">Tidak ada hasil untuk "' + e(q) + '".</div>';
    }
    gambar(menu, '');
    var cari = MR.U.debounce(function () {
      var q = inp.value.trim(); if (q.length < 2) { gambar(menu.filter(function (x) { return A.cocok(q, x.judul); }), q); return; }
      API.baca('cari.global', { q: q }, { diam: true }).then(function (r) { if (inp.value.trim() === q) gambar(menu.filter(function (x) { return A.cocok(q, x.judul); }).concat(r || []), q); }).catch(function () { });
    }, 200);
    inp.addEventListener('input', cari);
    inp.addEventListener('keydown', function (ev) {
      var a = MR.qsa('a', kotak); if (!a.length) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); idx = (idx + (ev.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach(function (x, i) { x.classList.toggle('fokus', i === idx); }); a[idx].scrollIntoView({ block: 'nearest' }); }
      if (ev.key === 'Enter') { ev.preventDefault(); location.hash = a[idx].getAttribute('href'); m.tutup(); }
    });
    kotak.addEventListener('click', function (ev) { if (ev.target.closest('a')) m.tutup(); });
    setTimeout(function () { inp.focus(); }, 60);
  }

  /* ---------------- notifikasi ---------------- */
  function bukaNotif() {
    var m = UI.laci({ judul: 'Notifikasi', sub: 'Pembaruan yang membutuhkan perhatian Anda', isi: '<div class="kerangka" style="height:240px"></div>', kaki: '<button type="button" class="btn" data-semua>' + ik('cek') + 'Tandai semua dibaca</button><a class="btn brand" href="#/notifikasi">Lihat semua</a>' });
    API.baca('notif.daftar', {}, { segar: true }).then(function (d) {
      A.boot.belumDibaca = d.belumDibaca; perbaruiShell();
      m.isi.innerHTML = A.daftarNotif(d.daftar);
    }, function (er) { m.isi.innerHTML = UI.kosong('Gagal memuat', er.message); });
    m.$('[data-semua]').onclick = function () { UI.kerja(this, function () { return API.tulis('notif.baca', { semua: true }, { pill: 'Menandai dibaca…' }); }).then(function () { A.boot.belumDibaca = 0; perbaruiShell(); m.tutup(); }, function () { }); };
  }
  A.daftarNotif = function (daftar) {
    if (!daftar || !daftar.length) return UI.kosong('Belum ada notifikasi', 'Notifikasi penting akan muncul di sini.');
    var ikonJ = { KEUANGAN: 'wallet', PEMBATALAN: 'xbulat', KOREKSI: 'edit', PROGRES: 'camera', DOKUMEN: 'stamp', SERAH_TERIMA: 'key', MATERIAL: 'box', SISTEM: 'shield' };
    return '<div class="linimasa">' + daftar.map(function (n) {
      return '<a href="#/' + e(n.Link || 'dashboard') + '" class="butir ' + (n.Dibaca ? '' : 'merah') + '" style="display:block;text-decoration:none;color:var(--teks)"><div class="blok-sub' + (n.Dibaca ? '' : ' tint') + '"><div class="baris rata"><b style="font-size:13.5px">' + ik(ikonJ[n.Jenis] || 'bell', 'kecil') + ' ' + e(n.Judul) + '</b><span class="redup mini">' + A.relatif(n.Waktu) + '</span></div><div class="redup kecil" style="margin-top:4px">' + e(n.Pesan) + '</div></div></a>';
    }).join('') + '</div>';
  };
  var tNotif = null, aktivitas = Date.now();
  ['pointerdown', 'keydown'].forEach(function (ev) { D.addEventListener(ev, function () { aktivitas = Date.now(); }, { passive: true }); });
  function pantauNotif() {
    clearInterval(tNotif);
    var terakhir = 0;
    tNotif = setInterval(function () {
      if (!API.sesi || D.visibilityState !== 'visible') return;
      var jeda = Date.now() - aktivitas > 120000 ? 180000 : 60000; if (Date.now() - terakhir < jeda) return; terakhir = Date.now();
      API.baca('notif.daftar', {}, { segar: true, diam: true }).then(function (d) {
        var lama = A.boot.belumDibaca || 0; A.boot.belumDibaca = d.belumDibaca; perbaruiShell();
        if (d.belumDibaca > lama && d.daftar[0]) UI.toast(d.daftar[0].Pesan, 'info', { judul: d.daftar[0].Judul, aksi: { label: 'Buka', fn: function () { location.hash = '#/' + (d.daftar[0].Link || 'notifikasi'); } } });
      }).catch(function () { });
    }, 15000);
  }

  /* ---------------- prefetch menu ---------------- */
  function prefetchMenu() {
    var ada = {}; menuUtama().forEach(function (m) { ada[m.id] = 1; });
    var daftar = [['absen.hariIni', {}], ['dashboard.data', {}], ['notif.daftar', {}]];
    if (ada.konsumen) daftar.push(['konsumen.daftar', {}]); if (ada.pipeline) daftar.push(['pipeline.data', {}]);
    if (ada.pembangunan) daftar.push(['bangun.daftar', {}]); if (ada.kavling) daftar.push(['kavling.peta', {}]);
    if (ada.keuangan) daftar.push(['keuangan.ringkasan', {}]); if (ada.pembelian) daftar.push(['material.daftar', {}]);
    if (ada.leaderboard) daftar.push(['leaderboard.data', {}]); if (ada.dokumen) daftar.push(['de.daftar', {}]);
    API.prefetch(daftar);
  }

  /* ---------------- mulai ---------------- */
  D.addEventListener('DOMContentLoaded', function () {
    MR.Pref.awalan = 'akp_';
    MR.Router.awal = 'dashboard';
    MR.Router.penjaga = function () { if (!API.sesi || !A.boot) { if (!D.body.classList.contains('di-login')) tampilkanLogin(); return true; } return false; };
    var pilihan = MR.Pref.ambil('mode_data', '');
    API.mode = !API.URL_SIAP ? 'demo' : (DEMO_DIIZINKAN && pilihan === 'demo' ? 'demo' : 'server');
    A.terapkanIdentitas(identitasTersimpan());
    var s = API.muatSesi();
    if (s && s.mode && s.mode !== API.mode) { API.simpanSesi(null); s = null; }
    MR.mulai({
      siapkan: function () {
        if (!s) { if (API.mode === 'server') API.publik('publik.identitas').then(function (r) { var lama = JSON.stringify((A.identitas || {}).masuk || null); A.terapkanIdentitas(r.data); if (D.body.classList.contains('di-login') && JSON.stringify(r.data.masuk || null) !== lama) tampilkanLogin(); }).catch(function () { }); return null; }
        API.pulihkanCache();
        return (API.mode === 'demo' ? API.siapDemo() : Promise.resolve()).then(function () { return masukAplikasi({ tanpaRender: true }); }).catch(function (er) { API.simpanSesi(null); throw er; });
      }
    });
  });
})(window, document);
