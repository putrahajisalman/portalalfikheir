/* =====================================================================
 * ALFI KHEIR PROPERTY — js/core/api.js  (lapisan data)
 * • POST text/plain {action, token, data} ke GAS /exec (tanpa preflight CORS)
 * • Baca: cache SWR (instan) + dedupe in-flight + penggabung batch (≤10/eksekusi)
 * • Tulis: pil proses (LockService → hash audit), cache dianggap basi
 * • Mode Demo: backend .gs dijalankan di browser lewat simulator GAS
 *   (js/demo/gas-sim.js + js/demo/backend.js), data di IndexedDB perangkat ini.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var CFG = W.APP_CONFIG || {};
  var URL_GAS = String(CFG.GAS_URL || '');
  var URL_SIAP = /^https:\/\/script\.google(usercontent)?\.com\/.+\/exec/.test(URL_GAS) && !/GANTI|XXXX/.test(URL_GAS);
  var SEGAR_MS = 20000, BATAS_MS = 45000, BATAS_LAMA = { 'sistem.goLive': 300000 };
  var Cache = {}, inflight = {}, epoch = 0, antre = null;
  var BACA_TANPA_BATCH = /^(auth\.|publik\.|batch$|laporan\.buat|berkas\.lihat|de\.unduh|crm\.export|panel\.backup)/;

  var API = W.API = {
    URL_SIAP: URL_SIAP,
    mode: 'server',
    sesi: null,
    versiServer: '',
    demoAkun: [
      { u: 'direktur', n: 'Hendra Saputra', p: 'Direktur' }, { u: 'sri', n: 'Sri Wahyuni', p: 'Manajer' }, { u: 'rian', n: 'Rian Pratama', p: 'Marketing' }, { u: 'citra', n: 'Citra Lestari', p: 'Admin KPR' },
      { u: 'syarif', n: 'Syarif Hidayat', p: 'Pengawas' }, { u: 'rizki', n: 'Ahmad Rizki', p: 'Pembelian' }, { u: 'budi', n: 'Budi Hartono', p: 'Keuangan' }
    ],
    PIN_DEMO: '246810'
  };

  /* ---------- galat terstruktur ---------- */
  function Galat(pesan, kode, fields) { var e = new Error(pesan || 'Terjadi kesalahan.'); e.code = kode || 'ERROR'; e.fields = fields || null; return e; }
  API.Galat = Galat;

  /* ---------- sesi ---------- */
  API.muatSesi = function () { try { var s = JSON.parse(localStorage.getItem('akp_sesi') || 'null'); if (s && s.token && s.kedaluwarsa > Date.now()) { API.sesi = s; API.mode = s.mode || API.mode; } else localStorage.removeItem('akp_sesi'); } catch (e) { } return API.sesi; };
  API.simpanSesi = function (s) { API.sesi = s; try { if (s) localStorage.setItem('akp_sesi', JSON.stringify(s)); else localStorage.removeItem('akp_sesi'); } catch (e) { } };
  API.lupakanCache = function () { Cache = {}; inflight = {}; epoch++; try { sessionStorage.removeItem('akp_cache'); } catch (e) { } };

  /* ---------- transport: server GAS ---------- */
  function kirimServer(action, data, token) {
    var ctrl = W.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctrl) ctrl.abort(); }, BATAS_LAMA[action] || BATAS_MS);
    return fetch(URL_GAS, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: token || '', data: data || {} }), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw Galat('Server membalas ' + r.status + '. Coba lagi.', 'HTTP'); return r.json(); },
        function (er) { clearTimeout(t); throw Galat(er && er.name === 'AbortError' ? 'Server terlalu lama merespons. Periksa koneksi lalu coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.', 'NET'); });
  }
  API.publik = function (action, params) {
    if (API.mode === 'demo') return API.siapDemo().then(function () { return jalankanDemo(action, '', params || {}, true); }).then(cekRes);
    if (!URL_SIAP) return Promise.reject(Galat('Alamat server belum diatur di js/config.js.', 'CONFIG'));
    var q = Object.keys(params || {}).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(URL_GAS + '?action=' + encodeURIComponent(action) + (q ? '&' + q : ''), { redirect: 'follow' }).then(function (r) { return r.json(); }).then(cekRes);
  };
  API.panaskan = function (lingkup) {
    if (API.mode !== 'server' || !URL_SIAP) return;
    try { var k = 'akp_warm_' + lingkup, t = Number(sessionStorage.getItem(k) || 0); if (Date.now() - t < 240000) return; sessionStorage.setItem(k, String(Date.now())); } catch (e) { }
    fetch(URL_GAS + '?w=' + encodeURIComponent(lingkup || 'pub'), { mode: 'no-cors' }).catch(function () { });
  };

  /* ---------- transport: Mode Demo (backend di browser) ---------- */
  var demo = { siap: null, B: null, sim: null, tSimpan: null };
  function muatSkrip(src) { return new Promise(function (ok, gagal) { var s = D.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { gagal(Galat('Gagal memuat ' + src, 'NET')); }; D.head.appendChild(s); }); }
  var IDB = {
    buka: function () { return new Promise(function (ok, gagal) { if (!W.indexedDB) return gagal(new Error('IndexedDB tidak tersedia')); var r = indexedDB.open('akp-demo', 1); r.onupgradeneeded = function () { r.result.createObjectStore('s'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { gagal(r.error); }; }); },
    ambil: function (k) { return IDB.buka().then(function (db) { return new Promise(function (ok) { var q = db.transaction('s').objectStore('s').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); },
    simpan: function (k, v) { return IDB.buka().then(function (db) { return new Promise(function (ok) { var tx = db.transaction('s', 'readwrite'); tx.objectStore('s').put(v, k); tx.oncomplete = ok; tx.onerror = ok; }); }).catch(function () { }); },
    hapus: function (k) { return IDB.buka().then(function (db) { return new Promise(function (ok) { var tx = db.transaction('s', 'readwrite'); tx.objectStore('s').delete(k); tx.oncomplete = ok; tx.onerror = ok; }); }).catch(function () { }); }
  };
  API.siapDemo = function (o) {
    if (demo.siap) return demo.siap;
    o = o || {};
    demo.siap = Promise.all([W.GasSim ? 1 : muatSkrip('js/demo/gas-sim.js?v=' + (W.AKP_VERSI || '1')), W.AKP_BACKEND ? 1 : muatSkrip('js/demo/backend.js?v=' + (W.AKP_VERSI || '1'))])
      .then(function () { return IDB.ambil('state'); })
      .then(function (simpanan) {
        var st = null; try { st = simpanan ? JSON.parse(simpanan) : null; } catch (e) { st = null; }
        var baru = !st || st.versi !== W.AKP_BACKEND.versiData;
        demo.sim = W.GasSim.buat({ state: baru ? null : st.gas, logKonsol: false, email: 'direktur@alfikheir.demo' });
        demo.B = W.AKP_BACKEND(demo.sim.globals);
        if (baru) {
          if (o.saatSetup) o.saatSetup();
          demo.B.setupAppEnvironment({ pinDemo: API.PIN_DEMO, tanpaTrigger: true });
          simpanDemo(true);
        }
        return demo.B;
      }, function (er) { demo.siap = null; throw er; });
    return demo.siap;
  };
  function simpanDemo(segera) {
    clearTimeout(demo.tSimpan);
    var fn = function () { try { IDB.simpan('state', JSON.stringify({ versi: W.AKP_BACKEND.versiData, gas: demo.sim.state(), waktu: Date.now() })); } catch (e) { } };
    if (segera) fn(); else demo.tSimpan = setTimeout(fn, 500);
  }
  W.addEventListener('pagehide', function () { if (demo.sim && demo.tSimpan) { clearTimeout(demo.tSimpan); simpanDemo(true); } });
  function jalankanDemo(action, token, data, viaGet) {
    var res;
    try { res = demo.B.jalankan_(action, token, JSON.parse(JSON.stringify(data || {})), !!viaGet); }
    catch (e) { res = { success: false, message: e.message || String(e), code: 'ERROR' }; }
    res = JSON.parse(JSON.stringify(res));   // putus referensi seperti JSON dari server
    if (demo.sim.kunciTerpegang && demo.sim.kunciTerpegang()) demo.sim.lepasKunci();
    simpanDemo();
    // antrean notifikasi (pemicu 1 menit di server asli)
    if (res.success && !/^(auth\.|publik\.)/.test(action)) setTimeout(function () { try { demo.B.prosesAntrianNotif({}); simpanDemo(); } catch (e) { } }, 1500);
    return res;
  }
  function kirimDemo(action, data, token, tulis) {
    return API.siapDemo().then(function () {
      return new Promise(function (ok) { setTimeout(function () { ok(jalankanDemo(action, token, data, false)); }, tulis ? 280 + Math.random() * 160 : 20 + Math.random() * 40); });
    });
  }
  API.demoReset = function () { return IDB.hapus('state').then(function () { API.simpanSesi(null); API.lupakanCache(); try { localStorage.removeItem('akp_boot'); } catch (e) { } }); };
  API.demoTugasHarian = function () { return API.siapDemo().then(function (B) { B.tugasHarian(); simpanDemo(true); }); };

  /* ---------- inti panggilan ---------- */
  function cekRes(res) {
    if (!res || typeof res !== 'object') throw Galat('Respons server tidak dikenali.', 'FORMAT');
    if (res.v) API.versiServer = res.v;
    if (!res.success) throw Galat(res.message, res.code, res.fields);
    return res;
  }
  function tanganiGalatSesi(er) {
    if (er && er.code === 'AUTH' && API.sesi) { API.simpanSesi(null); API.lupakanCache(); if (API.saatSesiHabis) API.saatSesiHabis(er.message); }
    if (er && er.code === 'GANTI_PIN' && API.saatWajibGantiPin) API.saatWajibGantiPin();
    throw er;
  }
  API.panggil = function (action, data, o) {
    o = o || {};
    var token = API.sesi ? API.sesi.token : '';
    if (!o.diam) MR.Muat.mulai();
    var p = API.mode === 'demo' ? kirimDemo(action, data, token, o.tulis) : (URL_SIAP ? kirimServer(action, data, token) : Promise.reject(Galat('Alamat server belum diatur. Buka js/config.js lalu isi GAS_URL, atau gunakan Mode Demo.', 'CONFIG')));
    return p.then(function (res) { if (!o.diam) MR.Muat.selesai(); return cekRes(res); }, function (er) { if (!o.diam) MR.Muat.selesai(); throw er; }).catch(tanganiGalatSesi);
  };

  /* ---------- BACA: SWR + dedupe + batch ---------- */
  function kunci(action, data) { return action + '|' + JSON.stringify(data || {}); }
  function hash(x) { try { var s = JSON.stringify(x), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h + ':' + s.length; } catch (e) { return String(Math.random()); } }
  function antrekan(action, data, o) {
    return new Promise(function (ok, gagal) {
      if (BACA_TANPA_BATCH.test(action)) { API.panggil(action, data, o).then(function (r) { ok(r.data); }, gagal); return; }
      if (!antre) { antre = []; setTimeout(kirimAntre, 0); }
      antre.push({ action: action, data: data || {}, ok: ok, gagal: gagal, diam: !!o.diam });
    });
  }
  function kirimAntre() {
    var q = antre; antre = null; if (!q || !q.length) return;
    while (q.length) {
      var potong = q.splice(0, 10), diam = potong.every(function (x) { return x.diam; });
      if (potong.length === 1) { (function (c) { API.panggil(c.action, c.data, { diam: c.diam }).then(function (r) { c.ok(r.data); }, c.gagal); })(potong[0]); continue; }
      (function (grup) {
        API.panggil('batch', { calls: grup.map(function (c) { return { action: c.action, data: c.data }; }) }, { diam: diam }).then(function (r) {
          grup.forEach(function (c, i) { var x = r.data[i]; if (x && x.success) c.ok(x.data); else c.gagal(Galat(x ? x.message : 'Gagal', x && x.code)); });
        }, function (er) { grup.forEach(function (c) { c.gagal(er); }); });
      })(potong);
    }
  }
  /* o.segar = abaikan cache; o.diam = tanpa progres. Mengembalikan data (bukan amplop). */
  API.baca = function (action, data, o) {
    o = o || {};
    var k = kunci(action, data), c = Cache[k];
    if (c && !o.segar && !c.basi) {
      if (Date.now() - c.t > SEGAR_MS && !c.menyegarkan) {
        c.menyegarkan = true; var ep = epoch;
        antrekan(action, data, { diam: true }).then(function (d) {
          if (ep !== epoch) return; var h = hash(d); Cache[k] = { d: d, t: Date.now(), h: h };
          if (h !== c.h) { simpanCacheSesi(); MR.Router.segarkanDiam(); }
        }, function () { c.menyegarkan = false; });
      }
      return Promise.resolve(c.d);
    }
    var ik = epoch + '|' + k;
    if (inflight[ik]) return inflight[ik];
    var ep2 = epoch;
    var p = antrekan(action, data, { diam: o.diam }).then(function (d) { if (ep2 === epoch) { Cache[k] = { d: d, t: Date.now(), h: hash(d) }; simpanCacheSesi(); } return d; });
    inflight[ik] = p;
    p.then(function () { delete inflight[ik]; }, function () { delete inflight[ik]; });
    return p;
  };
  API.adaCache = function (action, data) { var c = Cache[kunci(action, data)]; return !!(c && !c.basi); };
  /* prefetch saat menganggur — mengisi cache menu utama agar pindah menu instan */
  API.prefetch = function (daftar) {
    var jalan = function () { daftar.forEach(function (x) { if (!API.adaCache(x[0], x[1])) API.baca(x[0], x[1], { diam: true }).catch(function () { }); }); };
    if (W.requestIdleCallback) requestIdleCallback(jalan, { timeout: 1500 }); else setTimeout(jalan, 300);
  };
  var tSesi = null;
  function simpanCacheSesi() {
    clearTimeout(tSesi);
    tSesi = setTimeout(function () {
      try {
        var o = {}, n = 0; Object.keys(Cache).forEach(function (k) { if (!Cache[k].basi && n < 40) { o[k] = { d: Cache[k].d, t: Cache[k].t, h: Cache[k].h }; n++; } });
        var s = JSON.stringify({ u: API.sesi ? API.sesi.user.id : '', m: API.mode, c: o }); if (s.length < 3500000) sessionStorage.setItem('akp_cache', s);
      } catch (e) { try { sessionStorage.removeItem('akp_cache'); } catch (x) { } }
    }, 600);
  }
  API.pulihkanCache = function () {
    try { var s = JSON.parse(sessionStorage.getItem('akp_cache') || 'null'); if (s && API.sesi && s.u === API.sesi.user.id && s.m === API.mode) Object.keys(s.c).forEach(function (k) { Cache[k] = s.c[k]; Cache[k].t = 0; }); } catch (e) { }
  };

  /* ---------- TULIS ---------- */
  var PILL_AKSI = {
    'bangun.ajukan': 'Menghitung hash SHA-256 foto…', 'berkas.unggah': 'Mengunggah & menghitung hash berkas…', 'de.setujui': 'Menandatangani & mengunci dokumen…',
    'de.ajukan': 'Menyusun draf dokumen…', 'keuangan.tutupBuku': 'Mengunci periode buku…', 'impor.jalankan': 'Mengimpor data historis…', 'laporan.buat': 'Menyusun laporan bernomor…'
  };
  API.tulis = function (action, data, o) {
    o = o || {};
    MR.Pill.tampil(o.pill || PILL_AKSI[action] || 'Mengunci antrean data (LockService)…');
    var tP = setTimeout(function () { MR.Pill.ganti('Menulis ke spreadsheet…'); }, 700);
    epoch++;
    return API.panggil(action, data, { tulis: true }).then(function (res) {
      clearTimeout(tP);
      Object.keys(Cache).forEach(function (k) { Cache[k].basi = true; });
      MR.Pill.selesai(res.cap ? 'Tercatat · hash ' + String(res.cap.hash).slice(0, 8) : 'Tersimpan');
      return res;
    }, function (er) { clearTimeout(tP); MR.Pill.selesai(); throw er; });
  };

  /* ---------- berkas: kompresi gambar & base64 ---------- */
  API.bacaBerkas = function (file, o) {
    o = o || {};
    var maks = o.maksMB || 8;
    return new Promise(function (ok, gagal) {
      if (!file) return gagal(Galat('Pilih berkas terlebih dahulu.', 'VALIDATION'));
      if (/^image\//.test(file.type) && file.type !== 'image/gif' && !o.asli) {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var s = Math.min(1, (o.sisi || 1600) / Math.max(img.width, img.height)), c = D.createElement('canvas');
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
          var du = c.toDataURL('image/jpeg', o.kualitas || .82);
          ok({ nama: file.name.replace(/\.[^.]+$/, '') + '.jpg', mime: 'image/jpeg', b64: du.split(',')[1], ukuran: Math.round(du.length * .75), pratinjau: du });
        };
        img.onerror = function () { URL.revokeObjectURL(url); gagal(Galat('Gambar tidak dapat dibaca.', 'VALIDATION')); };
        img.src = url; return;
      }
      if (file.size > maks * 1048576) return gagal(Galat('Ukuran berkas maksimal ' + maks + ' MB.', 'VALIDATION'));
      var fr = new FileReader();
      fr.onload = function () { var du = String(fr.result); ok({ nama: file.name, mime: file.type || 'application/octet-stream', b64: du.split(',')[1], ukuran: file.size, pratinjau: /^image\//.test(file.type) ? du : '' }); };
      fr.onerror = function () { gagal(Galat('Berkas tidak dapat dibaca.', 'VALIDATION')); };
      fr.readAsDataURL(file);
    });
  };
  API.unduhB64 = function (b64, nama, mime) {
    var bin = atob(b64), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: mime || 'application/octet-stream' })), a = D.createElement('a');
    a.href = url; a.download = nama || 'berkas'; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  };
})(window, document);
