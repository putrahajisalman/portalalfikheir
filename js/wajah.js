/* =====================================================================
 * js/wajah.js — pengenal wajah untuk absensi (opsional).
 * Memakai pustaka Human 3.3.6 (MIT, github.com/vladmandic/human) yang
 * disimpan sendiri di vendor/human/. Semua proses berjalan di perangkat;
 * ke server hanya dikirim sidik wajah (deretan angka) + foto bukti.
 * Dimuat hanya bila Direktur mengaktifkan verifikasi wajah.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var A = W.AKP, human = null, janji = null, antre = Promise.resolve();
  var VERSI_HUMAN = '3.3.6', MODEL = 'human-faceres';
  var DASAR = new URL('vendor/human/', D.baseURI).href;
  var KONFIG = {
    modelBasePath: DASAR + 'models/', backend: 'webgl', debug: false, async: true, warmup: 'none', cacheModels: false,
    cacheSensitivity: 0.01,
    filter: { enabled: true, equalization: false, flip: false },
    face: {
      enabled: true,
      detector: { rotation: true, maxDetected: 2, minConfidence: 0.3, return: false, mask: false },
      mesh: { enabled: true }, attention: { enabled: false }, iris: { enabled: false }, emotion: { enabled: false },
      description: { enabled: true }, antispoof: { enabled: false }, liveness: { enabled: false }
    },
    body: { enabled: false }, hand: { enabled: false }, object: { enabled: false }, segmentation: { enabled: false }, gesture: { enabled: true }
  };
  /* semua pemanggilan model dijalankan berurutan (satu per satu) */
  function urut(fn) { var p = antre.then(fn, fn); antre = p.catch(function () { }); return p; }

  function muat() {
    if (janji) return janji;
    janji = import(DASAR + 'human.esm.js?v=' + VERSI_HUMAN).then(function (m) {
      human = new m.Human(KONFIG);
      return human.load();
    }).then(function () {
      var b = human.tf && human.tf.getBackend && human.tf.getBackend();
      if (!b) throw new Error('mesin grafis tidak tersedia');
      return human;
    }).catch(function (er) {
      janji = null; human = null;
      throw API.Galat('Pengenal wajah tidak bisa berjalan di perangkat/browser ini (' + ((er && er.message) || er) + '). Coba Chrome/Safari terbaru, atau minta Direktur mengecualikan akun Anda.', 'WAJAH');
    });
    return janji;
  }

  /* Rasio bukaan mata dari titik facemesh (sama dengan gesture "blink" Human) */
  function bukaan(m) {
    var l = Math.abs(m[374][1] - m[386][1]) / Math.max(1e-6, Math.abs(m[443][1] - m[450][1]));
    var r = Math.abs(m[145][1] - m[159][1]) / Math.max(1e-6, Math.abs(m[223][1] - m[230][1]));
    return (l + r) / 2;
  }
  /* Kedip = bukaan mata turun jauh di bawah kebiasaan mata orang itu, lalu terbuka lagi dalam 3 detik
   * (longgar agar HP lambat tetap bisa menangkapnya). Patokan dihitung per orang sehingga mata sipit
   * tetap bisa lolos; foto diam tidak pernah lolos. */
  function catatKedip(k, b, kini) {
    k.riw.push(b); if (k.riw.length > 24) k.riw.shift();
    if (k.riw.length < 6) return;
    var s = k.riw.slice().sort(function (x, y) { return x - y; }), dasar = s[Math.floor(s.length * 0.8)];
    if (!(dasar > 0.08)) return;
    if (!k.tutup && b < dasar * 0.65) k.tutup = kini;
    else if (k.tutup && b > dasar * 0.8) { if (kini - k.tutup < 3000) k.waktu = kini; k.tutup = 0; }
    else if (k.tutup && kini - k.tutup > 4000) k.tutup = 0;
  }

  function nilai(r, video, k, opsi) {
    var f = (r && r.face) || [], g = ((r && r.gesture) || []).map(function (x) { return x.gesture; });
    var ukur = Math.min(video.videoWidth || 640, video.videoHeight || 480), kini = Date.now(), x = f[0];
    var o = { jumlah: f.length, cek: { satu: f.length === 1, posisi: false, kedip: !opsi.kedip } };
    if (f.length !== 1) { k.riw = []; k.tutup = 0; k.waktu = 0; } // wajah hilang → kedip harus diulang
    if (o.cek.satu) {
      var skor = x.faceScore || x.boxScore || 0, sisi = Math.min(x.box[2], x.box[3]), dekat = sisi >= Math.max(110, ukur * 0.26), lurus = g.indexOf('facing center') > -1;
      o.cek.posisi = skor >= 0.6 && dekat && lurus;
      if (x.mesh && x.mesh.length > 450) catatKedip(k, bukaan(x.mesh), kini);
      if (opsi.kedip) o.cek.kedip = k.waktu > 0 && kini - k.waktu < 12000;
      o.pesan = !dekat ? 'Dekatkan wajah ke kamera' : !lurus ? 'Hadapkan wajah lurus ke kamera' : skor < 0.6 ? 'Cari tempat yang lebih terang' : !o.cek.kedip ? 'Kedipkan mata perlahan' : 'Siap. Tahan posisi.';
    } else o.pesan = f.length ? 'Pastikan hanya Anda yang terlihat di kamera' : 'Arahkan wajah ke dalam bingkai';
    o.siap = o.cek.satu && o.cek.posisi && o.cek.kedip;
    return o;
  }

  A.Wajah = {
    model: MODEL,
    muat: muat,
    /* Pantau kamera terus-menerus; saatStatus({siap, cek:{satu,posisi,kedip}, pesan}) */
    pantau: function (video, opsi) {
      opsi = opsi || {};
      var henti = false, t = null, k = { riw: [], tutup: 0, waktu: 0 }, st = { siap: false, cek: {} };
      function langkah() {
        if (henti) return;
        if (!video.videoWidth || video.readyState < 2) { t = setTimeout(langkah, 250); return; }
        urut(function () { return henti ? null : human.detect(video, { cacheSensitivity: 0.01, face: { description: { enabled: false } } }); }).then(function (r) {
          if (henti || !r) return;
          st = nilai(r, video, k, opsi);
          if (opsi.saatStatus) opsi.saatStatus(st);
          t = setTimeout(langkah, 40);
        }, function () { if (!henti) t = setTimeout(langkah, 600); });
      }
      langkah();
      return {
        status: function () { return st; },
        berhenti: function () { henti = true; clearTimeout(t); },
        /* sidik wajah dari satu bingkai (canvas) — bingkai yang sama dengan foto bukti */
        ambil: function (sumber) {
          return urut(function () { return human.detect(sumber, { cacheSensitivity: 0, face: { description: { enabled: true } } }); }).then(function (r) {
            var f = (r && r.face) || [];
            if (f.length !== 1) throw API.Galat(f.length ? 'Terlihat lebih dari satu wajah. Ulangi.' : 'Wajah tidak terlihat jelas saat foto diambil. Ulangi.', 'WAJAH');
            var e = f[0].embedding;
            if (!e || !e.length) throw API.Galat('Sidik wajah gagal dibaca. Ulangi di tempat yang lebih terang.', 'WAJAH');
            return { deskriptor: Array.prototype.map.call(e, function (v) { return Math.round(v * 1000) / 1000; }) };
          });
        }
      };
    },
    mirip: function (a, b) { return human ? human.match.similarity(a, b) : 0; }
  };
})(window, document);
