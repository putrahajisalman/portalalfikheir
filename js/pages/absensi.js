/* js/pages/absensi.js — Absensi karyawan: absen berfoto (+ verifikasi wajah opsional), riwayat, rekap,
 * izin & cuti, pengaturan. Termasuk halaman Panel: Cara masuk & Go Live. */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var WAJAH_LABEL = { COCOK: ['Wajah cocok', 'ok'], TIDAK_COCOK: ['Wajah tidak cocok', 'bahaya'], TANPA_KEDIP: ['Tanpa kedip', 'warn'], DIKECUALIKAN: ['Tanpa cek wajah', 'garis'] };
  function bulanIni() { return A.hariIni().slice(0, 7); }
  function tabs(aktif) {
    var t = [['hari', 'Absen hari ini'], ['riwayat', 'Riwayat'], ['rekap', 'Rekap kehadiran'], ['cuti', 'Izin & cuti']];
    if (A.direktur()) t.push(['atur', 'Pengaturan']);
    return '<div class="baris bungkus" style="gap:8px;margin-bottom:18px">' + t.map(function (x) { return '<a class="btn ' + (x[0] === aktif ? 'brand' : '') + '" href="#/absensi/' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</div>';
  }
  function kepala(aktif, aksi) { return A.kepala({ judul: 'Absensi Karyawan', sub: 'Foto kamera langsung dan GPS · jam dicatat oleh server (WIB)', aksi: aksi || '' }) + tabs(aktif); }
  function csv(nama, baris) {
    var isi = baris.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
    var url = URL.createObjectURL(new Blob(['﻿' + isi], { type: 'text/csv;charset=utf-8' })), a = D.createElement('a');
    a.href = url; a.download = nama; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  function selesai(r) { UI.toast(r.message || 'Tersimpan.', 'ok'); API.lupakanCache(); MR.Router.muatUlang(); }
  function tombolFoto(r, jenis) { return '<button type="button" class="btn kecil" data-foto="' + e(r.id) + '" data-jenis="' + jenis + '">' + ik('eye', 'kecil') + (jenis === 'MASUK' ? 'Masuk' : 'Pulang') + '</button>'; }
  function pasangFoto(ctx) { ctx.on('click', '[data-foto]', function (b) { A.lihatBerkas({ id: b.dataset.foto, sumber: 'absen', jenis: b.dataset.jenis, judul: 'Foto absensi', sub: 'Foto kamera saat absen' }); }); }
  function chipWajah(status, skor, awal) {
    var w = WAJAH_LABEL[status]; if (!w) return '';
    return ' ' + A.chip(awal + w[0] + (status !== 'DIKECUALIKAN' && skor !== '' && skor != null ? ' ' + skor + '%' : ''), w[1] + ' kecil');
  }
  function chipAbsen(r) {
    return A.chip(r.status === 'TERLAMBAT' ? 'Terlambat ' + r.telat + ' mnt' : 'Hadir', (r.status === 'TERLAMBAT' ? 'warn' : 'ok') + ' kecil', true) + (r.luarMasuk || r.luarPulang ? ' ' + A.chip('Luar radius', 'bahaya kecil') : '') +
      chipWajah(r.wajahMasuk, r.skorMasuk, r.pulang && r.wajahPulang ? 'Masuk: ' : '') + chipWajah(r.wajahPulang, r.skorPulang, 'Pulang: ');
  }
  function perluPeriksa(r) { return r.luarMasuk || r.luarPulang || ['TIDAK_COCOK', 'TANPA_KEDIP'].indexOf(r.wajahMasuk) > -1 || ['TIDAK_COCOK', 'TANPA_KEDIP'].indexOf(r.wajahPulang) > -1; }

  /* ---------- kamera bersama (absen & daftar wajah) ---------- */
  function htmlKamera(o) {
    return '<div class="kamera-absen' + (o.wajah ? ' mode-wajah' : '') + '"><video autoplay playsinline muted></video><img class="sembunyi" alt="Pratinjau foto">' + (o.wajah ? '<div class="bingkai-wajah" aria-hidden="true"></div>' : '') + '</div>' +
      (o.wajah ? '<div class="cek-wajah" aria-live="polite"><span data-c="satu">' + ik('user', 'kecil') + 'Satu wajah</span><span data-c="posisi">' + ik('target', 'kecil') + 'Menghadap kamera</span>' + (o.kedip ? '<span data-c="kedip">' + ik('eye', 'kecil') + 'Kedip mata</span>' : '') + '</div><p class="pesan-wajah" data-pesan>Membuka kamera…</p>' : '') +
      (o.gps ? '<p class="redup kecil" data-gps style="margin:8px 0">Mencari lokasi GPS…</p>' : '<p class="redup kecil" data-progres style="margin:8px 0"></p>') +
      '<div class="baris bungkus" style="justify-content:center;gap:10px"><button type="button" class="btn" data-ulang disabled>Ulangi</button>' + (o.jepret ? '<button type="button" class="btn" data-jepret disabled>' + ik('camera') + 'Ambil foto</button>' : '') + '<button type="button" class="btn brand" data-kirim disabled>' + e(o.kirim) + '</button></div>';
  }
  function bukaKamera(ctx, video, saatSiap, saatGagal) {
    var stream = null;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && W.isSecureContext) navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: false }).then(function (s) {
      if (ctx.basi()) { s.getTracks().forEach(function (x) { x.stop(); }); return; }
      stream = s; video.muted = true; video.srcObject = s;
      video.onloadedmetadata = function () {
        var p = video.play && video.play();
        if (p && p.catch) p.catch(function () { // browser menahan autoplay: minta satu ketukan
          var k = video.parentNode, t = D.createElement('button'); t.type = 'button'; t.className = 'ketuk-kamera'; t.innerHTML = ik('camera') + 'Ketuk untuk menyalakan kamera';
          t.onclick = function () { video.play().then(function () { t.remove(); }, function () { }); }; k.appendChild(t);
        });
        saatSiap();
      };
    }, saatGagal);
    else saatGagal();
    ctx.bersih(function () { if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); });
  }
  function bingkai(video) {
    var w = video.videoWidth, h = video.videoHeight, s = Math.min(1, 960 / Math.max(w, h)), c = D.createElement('canvas');
    c.width = Math.round(w * s); c.height = Math.round(h * s); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height); return c;
  }
  function capFoto(c, baris) {
    var g = c.getContext('2d'), fs = Math.max(13, Math.round(c.width / 34)), tinggi = fs * (baris.length * 1.4 + 0.6);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, c.height - tinggi, c.width, tinggi); g.fillStyle = '#fff'; g.font = '600 ' + fs + 'px sans-serif';
    baris.forEach(function (t, i) { g.fillText(t, fs * .7, c.height - tinggi + fs * (1.25 + i * 1.4)); });
    return c.toDataURL('image/jpeg', .8);
  }
  function tandaiCek(el, st) {
    ['satu', 'posisi', 'kedip'].forEach(function (k) { var c = el.querySelector('[data-c="' + k + '"]'); if (c) c.classList.toggle('ok', !!st.cek[k]); });
    var k = el.querySelector('.kamera-absen'); if (k) k.classList.toggle('siap', !!st.siap);
  }

  var TAB = {};
  TAB.hari = function (ctx) {
    return API.baca('absen.hariIni', {}, { segar: true }).then(function (d) {
      if (ctx.basi()) return;
      var r = d.absen, jenis = !r ? 'MASUK' : (!r.pulang ? 'PULANG' : ''), kunci = d.cuti && !r, wj = d.wajah || {};
      var pakaiWajah = wj.aktif && !wj.dikecualikan, perluDaftar = pakaiWajah && !wj.terdaftar && !kunci && !!jenis;
      var infoWajah = (wj.aktif || wj.terdaftar) ? '<div class="blok-sub kecil" style="margin-top:14px;text-align:left">' + ik('user', 'kecil') + ' Verifikasi wajah: <b>' + (wj.dikecualikan ? 'tidak berlaku untuk akun Anda (foto saja)' : !wj.aktif ? 'sedang tidak aktif' : wj.terdaftar ? 'aktif · wajah terdaftar ' + A.tgl(wj.tanggal) : 'aktif · wajah belum terdaftar') + '</b>' +
        (wj.terdaftar ? '<div class="baris bungkus" style="gap:8px;margin-top:8px"><button type="button" class="btn kecil" data-a="wajahLihat">' + ik('eye', 'kecil') + 'Foto pendaftaran</button><button type="button" class="btn kecil" data-a="wajahHapus">' + ik('trash', 'kecil') + 'Hapus data wajah saya</button></div>' : '') + '</div>' : '';
      ctx.el.innerHTML = kepala('hari') + '<div class="grid g2"><div class="kartu pad" style="text-align:center"><div class="redup">' + e(HARI[new Date(d.tanggal + 'T00:00:00').getDay()] + ', ' + A.tglP(d.tanggal)) + (d.hariKerja ? '' : ' · hari libur') + '</div><div class="jam-besar" data-jam style="margin:10px 0"></div>' +
        '<p class="redup kecil">Jam kerja ' + e(d.atur.jamMasuk) + '–' + e(d.atur.jamPulang) + ' · toleransi ' + d.atur.toleransi + ' menit</p>' +
        '<div class="grid g2" style="margin-top:16px"><div class="blok-sub"><div class="redup kecil">Masuk</div><b style="font-size:22px">' + e(r ? r.masuk : '–') + '</b></div><div class="blok-sub"><div class="redup kecil">Pulang</div><b style="font-size:22px">' + e(r && r.pulang ? r.pulang : '–') + '</b></div></div>' +
        (r ? '<div style="margin-top:12px">' + chipAbsen(r) + '</div><div class="baris" style="justify-content:center;margin-top:12px">' + tombolFoto(r, 'MASUK') + (r.pulang ? tombolFoto(r, 'PULANG') : '') + '</div>' : '') +
        '<div class="redup kecil" style="margin-top:16px;text-align:left">' + ik('gps', 'kecil') + ' Titik absen: ' + (d.lokasi.length ? e(d.lokasi.map(function (l) { return l.nama + ' (' + l.radius + ' m)'; }).join(', ')) : 'belum diatur Direktur') + '</div>' + infoWajah + '</div>' +
        '<div class="kartu pad" style="text-align:center" data-kanan>' + (kunci ? UI.kosong('Anda tercatat ' + d.cuti, 'Tidak perlu absen hari ini.') : !jenis ? UI.kosong('Absensi hari ini lengkap', 'Terima kasih, sampai besok.') :
          perluDaftar ? htmlPersetujuan() : htmlKamera({ wajah: pakaiWajah, kedip: wj.kedip, gps: true, jepret: true, kirim: 'Absen ' + (jenis === 'MASUK' ? 'masuk' : 'pulang') })) + '</div></div>';
      var selisih = Date.parse(d.server) - Date.now(), elJam = ctx.el.querySelector('[data-jam]');
      function detak() { elJam.textContent = new Date(Date.now() + selisih).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false }).replace(/\./g, ':'); }
      detak(); var t = setInterval(detak, 1000); ctx.bersih(function () { clearInterval(t); });
      pasangFoto(ctx);
      ctx.aksi({
        wajahLihat: function () { A.lihatBerkas({ id: wj.id, sumber: 'wajah', judul: 'Foto pendaftaran wajah', sub: 'Hanya Anda dan Direktur yang bisa melihat foto ini.' }); },
        wajahHapus: function () {
          UI.konfirmasi({ judul: 'Hapus data wajah?', bahaya: true, ok: 'Hapus', pesan: 'Sidik wajah dan foto pendaftaran Anda dihapus dari server. Selama verifikasi wajah aktif, Anda perlu mendaftar ulang atau meminta Direktur mengizinkan absen dengan foto saja.' }).then(function (ya) {
            if (ya) API.tulis('wajah.hapusSaya', {}, { pill: 'Menghapus data wajah…' }).then(selesai, UI.galat);
          });
        }
      });
      if (kunci || !jenis) return;
      if (perluDaftar) return pasangDaftar(ctx, d, selisih);
      pasangAbsen(ctx, d, jenis, pakaiWajah, selisih);
    });
  };

  function htmlPersetujuan() {
    var pt = (A.identitas && A.identitas.perusahaan) || 'Perusahaan';
    return '<div data-setuju-blok style="text-align:left"><div class="baris" style="gap:12px;margin-bottom:12px">' + A.ubin('user', 'tint') + '<div><h3>Daftarkan wajah Anda</h3><p class="redup kecil">Sekali saja, sekitar 1 menit</p></div></div>' +
      '<p style="line-height:1.65">' + e(pt) + ' memakai pengenalan wajah untuk absensi. Yang disimpan di server: <b>sidik wajah</b> (deretan angka, bukan gambar) dan <b>satu foto pendaftaran</b>. Pengenalan wajah diproses di HP Anda. Data hanya dipakai untuk mencocokkan wajah saat absen, hanya bisa dilihat Anda dan Direktur, dan bisa Anda hapus kapan saja dari halaman ini.</p>' +
      '<label class="cek" style="margin:14px 0"><input type="checkbox" data-setuju> Saya setuju data wajah saya diproses untuk absensi.</label>' +
      '<p class="redup kecil" style="margin-bottom:14px">Tidak setuju? Hubungi Direktur agar Anda bisa absen dengan foto saja.</p>' +
      '<button type="button" class="btn brand" data-mulai disabled>' + ik('camera') + 'Mulai daftar wajah</button></div><div data-kamera-blok class="sembunyi"></div>';
  }

  /* ---------- pendaftaran wajah: 3 sampel otomatis setelah semua cek lolos ---------- */
  function pasangDaftar(ctx, d, selisih) {
    var el = ctx.el, wj = d.wajah, setuju = el.querySelector('[data-setuju]'), mulai = el.querySelector('[data-mulai]');
    setuju.onchange = function () { mulai.disabled = !setuju.checked; };
    mulai.onclick = function () {
      el.querySelector('[data-setuju-blok]').classList.add('sembunyi');
      var blok = el.querySelector('[data-kamera-blok]'); blok.classList.remove('sembunyi');
      blok.innerHTML = htmlKamera({ wajah: true, kedip: wj.kedip, gps: false, jepret: false, kirim: 'Simpan pendaftaran' });
      var video = blok.querySelector('video'), img = blok.querySelector('img'), bK = blok.querySelector('[data-kirim]'), bU = blok.querySelector('[data-ulang]'), elPesan = blok.querySelector('[data-pesan]'), elProg = blok.querySelector('[data-progres]');
      var pantau = null, sampel = [], fotoDaftar = '', sibuk = false, terakhir = 0, JUMLAH = 3;
      function progres() { elProg.textContent = 'Sampel wajah ' + sampel.length + '/' + JUMLAH + (sampel.length < JUMLAH ? ' · diambil otomatis saat semua cek hijau' : ''); }
      function mulaiPantau() {
        sampel = []; fotoDaftar = ''; progres();
        pantau = A.Wajah.pantau(video, { kedip: wj.kedip, saatStatus: function (st) {
          tandaiCek(blok, st); if (sampel.length < JUMLAH) elPesan.textContent = st.pesan;
          if (sampel.length >= JUMLAH || sibuk || !st.siap || Date.now() - terakhir < 700) return;
          sibuk = true; var c = bingkai(video);
          pantau.ambil(c).then(function (w) {
            terakhir = Date.now();
            if (sampel.length && A.Wajah.mirip(sampel[sampel.length - 1], w.deskriptor) >= 1) return; // bingkai kembar (kamera macet): tunggu bingkai baru
            sampel.push(w.deskriptor);
            if (sampel.length === 1) fotoDaftar = capFoto(c, ['Pendaftaran wajah · ' + A.boot.user.nama, new Date(Date.now() + selisih).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB']);
            progres(); if (sampel.length === JUMLAH) selesaiSampel();
          }, function () { }).then(function () { sibuk = false; });
        } });
      }
      function selesaiSampel() {
        pantau.berhenti();
        var ambang = (Number(wj.ambang) || 50) / 100, ok = true;
        for (var i = 0; i < sampel.length; i++) for (var j = i + 1; j < sampel.length; j++) if (A.Wajah.mirip(sampel[i], sampel[j]) < ambang) ok = false;
        if (!ok) { UI.toast('Sampel wajah tidak konsisten. Pastikan hanya Anda di depan kamera, lalu ulangi.', 'warn'); mulaiPantau(); return; }
        img.src = fotoDaftar; img.classList.remove('sembunyi'); video.classList.add('sembunyi');
        elPesan.textContent = 'Sampel lengkap. Periksa foto, lalu simpan.'; bK.disabled = false; bU.disabled = false;
      }
      bU.onclick = function () { img.classList.add('sembunyi'); video.classList.remove('sembunyi'); bK.disabled = true; bU.disabled = true; mulaiPantau(); };
      bK.onclick = function () {
        UI.kerja(bK, function () { return API.tulis('wajah.daftar', { setuju: true, sampel: sampel, foto: { b64: fotoDaftar.split(',')[1], mime: 'image/jpeg', nama: 'wajah.jpg', sumber: 'kamera' } }, { pill: 'Menyimpan pendaftaran wajah…' }); })
          .then(selesai, function () { bU.onclick(); });
      };
      ctx.bersih(function () { if (pantau) pantau.berhenti(); });
      bukaKamera(ctx, video, function () {
        elPesan.textContent = 'Menyiapkan pengenal wajah… (pertama kali mengunduh ±11 MB)';
        A.Wajah.muat().then(function () { if (!ctx.basi()) mulaiPantau(); }, function (er) { elPesan.textContent = er.message; elPesan.classList.add('salah'); });
      }, function () { elPesan.textContent = 'Kamera tidak bisa dibuka. Izinkan akses kamera di browser lalu muat ulang halaman.'; elPesan.classList.add('salah'); });
    };
  }

  /* ---------- absen masuk/pulang ---------- */
  function pasangAbsen(ctx, d, jenis, pakaiWajah, selisih) {
    var el = ctx.el, video = el.querySelector('video'), img = el.querySelector('.kamera-absen img'), bJ = el.querySelector('[data-jepret]'), bK = el.querySelector('[data-kirim]'), bU = el.querySelector('[data-ulang]'), elGps = el.querySelector('[data-gps]'), elPesan = el.querySelector('[data-pesan]');
    var gps = null, foto = '', wajahData = null, geo = null, demo = API.mode === 'demo', pantau = null, wj = d.wajah || {}, tungguKedip = 0, lewatKedip = false;
    function cekKirim() { bK.disabled = !(foto && gps && (!pakaiWajah || wajahData)); }
    function titikDemo() { var l = d.lokasi[0] || { lat: -0.0263, lng: 109.3425 }; gps = { lat: l.lat, lng: l.lng }; elGps.textContent = 'GPS simulasi (Mode Demo)'; cekKirim(); }
    if (navigator.geolocation) geo = navigator.geolocation.watchPosition(function (p) { gps = { lat: p.coords.latitude, lng: p.coords.longitude }; elGps.textContent = 'GPS terkunci ±' + Math.round(p.coords.accuracy) + ' m'; cekKirim(); }, function () { if (demo) titikDemo(); else elGps.textContent = 'Lokasi ditolak. Aktifkan izin lokasi di browser.'; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 });
    else if (demo) titikDemo();
    ctx.bersih(function () { if (geo != null) navigator.geolocation.clearWatch(geo); if (pantau) pantau.berhenti(); });
    function saatStatus(st) {
      tandaiCek(el, st);
      var hanyaKedip = st.cek.satu && st.cek.posisi && !st.cek.kedip;
      if (hanyaKedip) { if (!tungguKedip) tungguKedip = Date.now(); } else tungguKedip = 0;
      lewatKedip = wj.aksi !== 'TOLAK' && hanyaKedip && Date.now() - tungguKedip > 15000;
      elPesan.textContent = lewatKedip ? 'Kedip belum terbaca. Foto tetap bisa diambil, tetapi absen akan ditandai untuk diperiksa Direktur.' : st.pesan;
      if (!foto) bJ.disabled = !(st.siap || lewatKedip);
    }
    function mulaiPantau() { pantau = A.Wajah.pantau(video, { kedip: wj.kedip, saatStatus: saatStatus }); }
    function kameraSiap() {
      if (!pakaiWajah) { bJ.disabled = false; return; }
      elPesan.textContent = 'Menyiapkan pengenal wajah… (pertama kali mengunduh ±11 MB)';
      A.Wajah.muat().then(function () { if (!ctx.basi()) mulaiPantau(); }, function (er) { elPesan.textContent = er.message; elPesan.classList.add('salah'); });
    }
    function tanpaKamera() {
      if (demo && !pakaiWajah) { bJ.disabled = false; bJ.dataset.simulasi = '1'; UI.toast('Kamera tidak tersedia: Mode Demo memakai foto simulasi.', 'info'); }
      else (elPesan || elGps).textContent = 'Kamera tidak bisa dibuka. Izinkan akses kamera di browser lalu muat ulang.' + (pakaiWajah ? ' Verifikasi wajah membutuhkan kamera.' : '');
    }
    bukaKamera(ctx, video, kameraSiap, tanpaKamera);
    bJ.onclick = function () {
      var c, tanda = [A.boot.user.nama + ' · ' + new Date(Date.now() + selisih).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB'];
      if (bJ.dataset.simulasi) {
        c = D.createElement('canvas'); c.width = 600; c.height = 800; var g = c.getContext('2d'); g.fillStyle = '#0B3A66'; g.fillRect(0, 0, 600, 800); g.fillStyle = '#F4D84A'; g.font = '700 34px sans-serif'; g.fillText('FOTO SIMULASI (DEMO)', 90, 380); g.fillText(String(Date.now()), 180, 440);
      } else c = bingkai(video);
      var kedipOk = !!(pantau && pantau.status().cek.kedip);
      (pakaiWajah ? UI.kerja(bJ, function () { return pantau.ambil(c); }) : Promise.resolve(null)).then(function (w) {
        wajahData = w ? { deskriptor: w.deskriptor, kedip: kedipOk, model: A.Wajah.model } : null;
        if (pantau) pantau.berhenti();
        tanda.push(gps ? gps.lat.toFixed(5) + ', ' + gps.lng.toFixed(5) : 'GPS belum terkunci');
        foto = capFoto(c, tanda); img.src = foto; img.classList.remove('sembunyi'); video.classList.add('sembunyi'); bU.disabled = false; bJ.disabled = true; cekKirim();
        if (elPesan) elPesan.textContent = 'Foto diambil. Periksa lalu kirim.';
      }, function () { });
    };
    bU.onclick = function () { foto = ''; wajahData = null; img.classList.add('sembunyi'); video.classList.remove('sembunyi'); bU.disabled = true; cekKirim(); if (pakaiWajah && A.Wajah && pantau) mulaiPantau(); else bJ.disabled = false; };
    bK.onclick = function () {
      UI.kerja(bK, function () { return API.tulis('absen.rekam', { jenis: jenis, foto: { b64: foto.split(',')[1], mime: 'image/jpeg', nama: 'absen.jpg', sumber: 'kamera', lat: gps.lat, lng: gps.lng }, wajah: wajahData }, { pill: 'Mengirim absensi…' }); })
        .then(selesai, function (er) { if (er && er.code === 'WAJAH_BELUM') MR.Router.muatUlang(); else if (er && /WAJAH|GERBANG|VALIDATION|DUPLIKAT/.test(er.code)) bU.onclick(); });
    };
  }

  TAB.riwayat = function (ctx) {
    var st = ctx.st; st.bulan = st.bulan || bulanIni(); st.hal = st.hal || 1;
    return API.baca('absen.riwayat', { bulan: st.bulan, semua: A.setara('absen.lihatSemua') }).then(function (d) {
      if (ctx.basi()) return;
      var baris = st.periksa ? d.daftar.filter(perluPeriksa) : d.daftar, jml = d.daftar.filter(perluPeriksa).length;
      ctx.el.innerHTML = kepala('riwayat', (A.setara('absen.lihatSemua') ? '<label class="cek"><input type="checkbox" data-periksa' + (st.periksa ? ' checked' : '') + '> Perlu diperiksa (' + jml + ')</label>' : '') + '<input type="month" class="inp" data-bulan value="' + e(st.bulan) + '" aria-label="Bulan">') + '<div class="kartu pad">' + A.tabel({ baris: baris, per: 25, hal: st.hal, kosong: 'Belum ada absensi pada bulan ini', kolom: [
        { l: 'Karyawan', utama: true, f: function (r) { return '<b>' + e(r.nama) + '</b><div class="redup mini">' + e(r.peran) + '</div>'; } },
        { l: 'Tanggal', f: function (r) { return A.tgl(r.tanggal); } },
        { l: 'Masuk', f: function (r) { return e(r.masuk) + '<div class="redup mini">' + e(r.lokasiMasuk) + '</div>'; } },
        { l: 'Pulang', f: function (r) { return e(r.pulang || '–') + '<div class="redup mini">' + e(r.lokasiPulang) + '</div>'; } },
        { l: 'Status', f: chipAbsen },
        { l: 'Foto', f: function (r) { return tombolFoto(r, 'MASUK') + (r.pulang ? ' ' + tombolFoto(r, 'PULANG') : '') + (r.wajahId && perluPeriksa(r) ? ' <button type="button" class="btn kecil" data-banding="' + e(r.id) + '">' + ik('split', 'kecil') + 'Bandingkan</button>' : ''); } }
      ] }) + '</div>';
      ctx.on('click', '[data-banding]', function (b) { var r = d.daftar.filter(function (x) { return x.id === b.dataset.banding; })[0]; if (r) bandingkan(r); });
      ctx.on('change', '[data-bulan]', function (t) { st.bulan = t.value || bulanIni(); st.hal = 1; MR.Router.muatUlang(); });
      ctx.on('change', '[data-periksa]', function (t) { st.periksa = t.checked; st.hal = 1; MR.Router.muatUlang(); });
      ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); MR.Router.muatUlang(); } });
      pasangFoto(ctx);
    });
  };

  /* Direktur: foto pendaftaran wajah berdampingan dengan foto absen yang ditandai */
  function bandingkan(r) {
    var jenis = ['TIDAK_COCOK', 'TANPA_KEDIP'].indexOf(r.wajahPulang) > -1 && ['TIDAK_COCOK', 'TANPA_KEDIP'].indexOf(r.wajahMasuk) === -1 ? 'PULANG' : 'MASUK';
    var status = jenis === 'PULANG' ? r.wajahPulang : r.wajahMasuk, skor = jenis === 'PULANG' ? r.skorPulang : r.skorMasuk;
    var panel = function (k, judul) { return '<div class="tumpuk" style="gap:8px"><b class="kecil">' + judul + '</b><div class="kerangka" data-p="' + k + '" style="aspect-ratio:3/4;border-radius:14px;background:#061A31;overflow:hidden"></div></div>'; };
    var m = UI.modal({ judul: 'Bandingkan wajah · ' + r.nama, sub: A.tgl(r.tanggal) + ' · absen ' + jenis.toLowerCase() + ' · ' + (WAJAH_LABEL[status] || [''])[0] + (skor !== '' ? ' (' + skor + '%)' : ''), lebar: true, ikon: 'split',
      isi: '<div class="grid g2">' + panel('daftar', 'Foto pendaftaran wajah') + panel('absen', 'Foto absen ' + jenis.toLowerCase()) + '</div><p class="redup kecil" style="margin-top:12px">Pembukaan foto wajah tercatat di Log Akses Dokumen. Bila memang orang yang sama, abaikan tanda ini; bila sering terjadi pada karyawan yang sama, reset data wajahnya agar ia mendaftar ulang di tempat yang lebih terang.</p>',
      kaki: '<button type="button" class="btn" data-tutup>Tutup</button>' });
    [['daftar', { id: r.wajahId, sumber: 'wajah' }], ['absen', { id: r.id, sumber: 'absen', jenis: jenis }]].forEach(function (x) {
      API.panggil('berkas.lihat', x[1]).then(function (h) {
        var d = h.data, src = d.url ? d.url : 'data:' + d.mime + ';base64,' + d.b64, el = m.$('[data-p="' + x[0] + '"]');
        if (el) { el.classList.remove('kerangka'); el.innerHTML = '<img src="' + e(src) + '" alt="" style="width:100%;height:100%;object-fit:contain">'; }
      }, function (er) { var el = m.$('[data-p="' + x[0] + '"]'); if (el) { el.classList.remove('kerangka'); el.innerHTML = UI.kosong('Tidak dapat dibuka', er.message); } });
    });
  }

  TAB.rekap = function (ctx) {
    var st = ctx.st; st.bulan = st.bulan || bulanIni();
    var KOL = [['nama', 'Karyawan'], ['hariKerja', 'Hari kerja'], ['hadir', 'Hadir'], ['terlambat', 'Terlambat'], ['menitTelat', 'Menit telat'], ['cuti', 'Cuti'], ['izin', 'Izin'], ['sakit', 'Sakit'], ['dinas', 'Dinas'], ['alpa', 'Alpa'], ['tanpaPulang', 'Tanpa absen pulang'], ['wajahMasalah', 'Wajah bermasalah'], ['jam', 'Jam kerja'], ['sisaCuti', 'Sisa cuti']];
    return API.baca('absen.rekap', { bulan: st.bulan }).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = kepala('rekap', '<input type="month" class="inp" data-bulan value="' + e(st.bulan) + '" aria-label="Bulan"><button type="button" class="btn" data-a="csv">' + ik('download') + 'Unduh CSV</button>') +
        '<div class="kartu pad">' + A.tabel({ baris: d.baris, semua: true, kosong: 'Belum ada karyawan', kolom: KOL.map(function (k, i) { return { l: k[1], utama: i === 0, f: function (r) { return i === 0 ? '<b>' + e(r.nama) + '</b><div class="redup mini">' + e(r.peran) + '</div>' : e(r[k[0]]); } }; }) }) +
        '<p class="redup kecil" style="margin-top:10px">Alpa dihitung sejak absensi diaktifkan (' + A.tgl(d.mulai) + '): hari kerja yang sudah lewat tanpa absen maupun izin/cuti disetujui.</p></div>';
      ctx.on('change', '[data-bulan]', function (t) { st.bulan = t.value || bulanIni(); MR.Router.muatUlang(); });
      ctx.aksi({ csv: function () { csv('rekap-absensi-' + st.bulan + '.csv', [KOL.map(function (k) { return k[1]; })].concat(d.baris.map(function (r) { return KOL.map(function (k) { return r[k[0]]; }); }))); } });
    });
  };

  TAB.cuti = function (ctx) {
    return API.baca('cuti.daftar', {}).then(function (d) {
      if (ctx.basi()) return;
      var dir = A.setara('absen.lihatSemua');
      ctx.el.innerHTML = kepala('cuti', dir ? '' : '<button type="button" class="btn brand" data-a="ajukan">' + ik('edit') + 'Ajukan izin / cuti</button>') +
        (dir ? '' : '<div class="blok-sub" style="margin-bottom:14px">Sisa cuti tahunan: <b>' + d.sisa + '</b> dari ' + d.kuota + ' hari (pengajuan yang menunggu ikut diperhitungkan).</div>') +
        '<div class="kartu pad">' + A.tabel({ baris: d.daftar, semua: true, kosong: 'Belum ada pengajuan', kolom: [
          { l: 'Karyawan', utama: true, f: function (r) { return '<b>' + e(r.nama) + '</b><div class="redup mini">' + e(r.label) + '</div>'; } },
          { l: 'Tanggal', f: function (r) { return A.tgl(r.dari) + ' – ' + A.tgl(r.sampai) + '<div class="redup mini">' + r.hari + ' hari kerja</div>'; } },
          { l: 'Alasan', f: function (r) { return e(r.alasan) + (r.catatan ? '<div class="redup mini">Catatan: ' + e(r.catatan) + '</div>' : ''); } },
          { l: 'Status', f: function (r) { return A.chip({ MENUNGGU: 'Menunggu', DISETUJUI: 'Disetujui', DITOLAK: 'Ditolak', BATAL: 'Batal' }[r.status], ({ MENUNGGU: 'warn', DISETUJUI: 'ok', DITOLAK: 'bahaya' }[r.status] || 'garis') + ' kecil', true); } },
          { l: 'Aksi', f: function (r) {
            var h = r.lampiran ? '<button type="button" class="btn kecil" data-a="lampiran" data-id="' + e(r.id) + '">Lampiran</button> ' : '';
            if (dir && r.status === 'MENUNGGU') h += '<button type="button" class="btn kecil brand" data-a="setuju" data-id="' + e(r.id) + '">Setujui</button> <button type="button" class="btn kecil bahaya" data-a="tolak" data-id="' + e(r.id) + '">Tolak</button>';
            else if (r.status === 'MENUNGGU' || (dir && r.status === 'DISETUJUI')) h += '<button type="button" class="btn kecil" data-a="batal" data-id="' + e(r.id) + '">Batalkan</button>';
            return h;
          } }
        ] }) + '</div>';
      ctx.aksi({
        ajukan: function () {
          A.mintaIsian({ judul: 'Ajukan izin / cuti', ikon: 'calendar', ok: 'Kirim pengajuan', bidang: [
            { k: 'jenis', l: 'Jenis', tipe: 'pilih', wajib: true, opsi: Object.keys(d.jenis).map(function (k) { return [k, d.jenis[k]]; }) },
            { k: 'dari', l: 'Dari tanggal', tipe: 'tgl', wajib: true, nilai: A.hariIni() }, { k: 'sampai', l: 'Sampai tanggal', tipe: 'tgl', wajib: true, nilai: A.hariIni() },
            { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true }, { k: 'lampiran', l: 'Lampiran (surat dokter dll.)', tipe: 'berkas', opsional: true }
          ], aksi: function (v) { return API.tulis('cuti.ajukan', v); } }).then(function (r) { if (r) selesai(r); });
        },
        lampiran: function (b) { A.lihatBerkas({ id: b.dataset.id, sumber: 'cuti', judul: 'Lampiran pengajuan' }); },
        setuju: function (b) { UI.kerja(b, function () { return API.tulis('cuti.putuskan', { id: b.dataset.id, keputusan: 'DISETUJUI' }); }).then(selesai, function () { }); },
        tolak: function (b) { A.mintaIsian({ judul: 'Tolak pengajuan', bahaya: true, ok: 'Tolak', aksi: function (al) { return API.tulis('cuti.putuskan', { id: b.dataset.id, keputusan: 'DITOLAK', catatan: al }); } }).then(function (r) { if (r) selesai(r); }); },
        batal: function (b) { UI.konfirmasi({ judul: 'Batalkan pengajuan?', pesan: 'Pengajuan ini tidak akan dihitung.', ok: 'Batalkan' }).then(function (ya) { if (ya) API.tulis('cuti.batal', { id: b.dataset.id }).then(selesai, UI.galat); }); }
      });
    });
  };

  TAB.atur = function (ctx) {
    if (!A.direktur()) throw API.Galat('Pengaturan absensi hanya untuk Superadmin.', 'FORBIDDEN');
    return Promise.all([API.baca('absen.atur', {}, { segar: true }), API.baca('wajah.semua', {}, { segar: true })]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], orang = h[1] || [], a = d.atur;
      ctx.el.innerHTML = kepala('atur') + '<div class="grid g2"><div class="kartu pad"><h3 style="margin-bottom:12px">Jam kerja & aturan</h3>' + A.form([
        { k: 'jamMasuk', l: 'Jam masuk', tipe: 'jam', nilai: a.jamMasuk }, { k: 'jamPulang', l: 'Jam pulang', tipe: 'jam', nilai: a.jamPulang },
        { k: 'toleransi', l: 'Toleransi telat (menit)', tipe: 'angka', nilai: a.toleransi }, { k: 'kuotaCuti', l: 'Kuota cuti per tahun (hari)', tipe: 'angka', nilai: a.kuotaCuti },
        { k: 'wajibRadius', l: 'Wajib di dalam radius', tipe: 'saklar', nilai: a.wajibRadius, bantu: 'Bila mati, absen di luar radius diterima dan ditandai merah.' },
        { k: 'lokasiProyek', l: 'Lokasi proyek ikut jadi titik absen', tipe: 'saklar', nilai: a.lokasiProyek, bantu: 'Memakai koordinat dan radius di Panel → Proyek & unit.' }
      ], { id: 'f-atur' }) + '<div class="label-atas" style="margin:12px 0 8px">Hari kerja</div><div class="hari-cek">' + HARI.map(function (h, i) { return '<label class="cek"><input type="checkbox" data-hari="' + i + '"' + (a.hariKerja.indexOf(i) > -1 ? ' checked' : '') + '> ' + h + '</label>'; }).join('') + '</div><button type="button" class="btn brand" data-a="simpan" style="margin-top:16px">Simpan aturan (PIN)</button></div>' +
        '<div class="kartu pad"><div class="baris rata" style="margin-bottom:12px"><h3>Titik absen kantor</h3><button type="button" class="btn kecil brand" data-a="lokasi">Tambah</button></div>' + (d.lokasi.length ? d.lokasi.map(function (l) { return '<div class="blok-sub baris rata" style="margin-bottom:8px"><div class="tumpuk"><b>' + e(l.nama) + '</b><span class="redup kecil">' + l.lat + ', ' + l.lng + ' · ' + l.radius + ' m · ' + (l.aktif ? 'aktif' : 'nonaktif') + '</span></div><button type="button" class="btn kecil" data-a="lokasi" data-id="' + e(l.id) + '">Ubah</button></div>'; }).join('') : UI.kosong('Belum ada titik kantor', 'Tambahkan koordinat kantor.')) + '</div></div>' +
        '<div class="grid g2" style="margin-top:18px"><div class="kartu pad"><div class="baris" style="gap:12px;margin-bottom:12px">' + A.ubin('user', 'tint') + '<div><h3>Verifikasi wajah</h3><p class="redup kecil">Pustaka Human, berjalan di HP karyawan</p></div></div>' + A.form([
          { k: 'verifWajah', l: 'Pakai pengenalan wajah', tipe: 'saklar', nilai: a.verifWajah, bantu: 'Mati = absen dengan foto saja seperti sebelumnya.' },
          { k: 'wajahAksi', l: 'Bila wajah tidak cocok atau tidak berkedip', tipe: 'pilih', kosong: false, nilai: a.wajahAksi, opsi: [['TANDAI', 'Catat & tandai (disarankan)'], ['TOLAK', 'Tolak absen']] },
          { k: 'ambangWajah', l: 'Ambang kemiripan (%)', tipe: 'angka', nilai: a.ambangWajah, min: 30, maks: 95, bantu: 'Bawaan 50 (saran pembuat Human). Naikkan bila wajah orang lain lolos; turunkan bila karyawan asli sering ditandai. Skor tiap absen tampil di Riwayat.' },
          { k: 'cekKedip', l: 'Wajib kedip mata', tipe: 'saklar', nilai: a.cekKedip, bantu: 'Menolak foto diam yang diarahkan ke kamera. Rekaman video masih bisa lolos.' }
        ], { id: 'f-wajah' }) + '<p class="redup kecil" style="margin-top:12px">Pertama kali dipakai, tiap HP mengunduh ±11 MB data pengenal wajah. Server hanya menyimpan sidik wajah (angka) dan satu foto pendaftaran per karyawan.</p><button type="button" class="btn brand" data-a="simpanWajah" style="margin-top:14px">Simpan (PIN)</button></div>' +
        '<div class="kartu pad"><h3 style="margin-bottom:12px">Data wajah karyawan</h3>' + A.tabel({ baris: orang, semua: true, kosong: 'Belum ada pengguna', kolom: [
          { l: 'Karyawan', utama: true, f: function (o) { return '<b>' + e(o.nama) + '</b><div class="redup mini">' + e(o.peran) + '</div>'; } },
          { l: 'Status', f: function (o) { return (o.dikecualikan ? A.chip('Foto saja', 'garis kecil') + '<div class="redup mini">' + e(o.alasan) + '</div>' : '') + (o.terdaftar ? A.chip('Terdaftar ' + A.tgl(o.tanggal), 'ok kecil', true) : o.dikecualikan ? '' : A.chip('Belum daftar', 'warn kecil', true)); } },
          { l: 'Aksi', f: function (o) {
            return (o.terdaftar ? '<button type="button" class="btn kecil" data-a="wajahFoto" data-id="' + e(o.id) + '">Foto</button> <button type="button" class="btn kecil" data-a="wajahReset" data-u="' + e(o.userId) + '" data-n="' + e(o.nama) + '">Reset</button> ' : '') +
              '<button type="button" class="btn kecil" data-a="' + (o.dikecualikan ? 'wajahIkut' : 'wajahKecuali') + '" data-u="' + e(o.userId) + '" data-n="' + e(o.nama) + '">' + (o.dikecualikan ? 'Wajibkan cek wajah' : 'Izinkan foto saja') + '</button>';
          } }
        ] }) + '</div></div>';
      ctx.aksi({
        simpan: function () {
          var v = A.bacaForm(ctx.el.querySelector('#f-atur'));
          v.hariKerja = MR.qsa('[data-hari]', ctx.el).filter(function (x) { return x.checked; }).map(function (x) { return Number(x.dataset.hari); });
          A.mintaPin({ judul: 'Simpan aturan absensi', aksi: function (pin) { v.pinKonfirmasi = pin; return API.tulis('absen.aturSimpan', v); } }).then(function (r) { if (r) selesai(r); });
        },
        simpanWajah: function () {
          var v = A.bacaForm(ctx.el.querySelector('#f-wajah'));
          A.mintaPin({ judul: 'Simpan verifikasi wajah', ringkas: v.verifWajah ? 'Karyawan akan diminta mendaftarkan wajah saat absen berikutnya.' : 'Absensi kembali memakai foto saja. Data wajah yang sudah terdaftar tetap tersimpan sampai direset atau dihapus pemiliknya.', aksi: function (pin) { v.pinKonfirmasi = pin; return API.tulis('wajah.aturSimpan', v); } }).then(function (r) { if (r) selesai(r); });
        },
        wajahFoto: function (b) { A.lihatBerkas({ id: b.dataset.id, sumber: 'wajah', judul: 'Foto pendaftaran wajah' }); },
        wajahReset: function (b) {
          A.mintaPin({ judul: 'Reset data wajah', ringkas: 'Sidik wajah dan foto pendaftaran <b>' + e(b.dataset.n) + '</b> dihapus. Ia akan diminta mendaftar ulang saat absen berikutnya.', ok: 'Reset', aksi: function (pin) { return API.tulis('wajah.reset', { userId: b.dataset.u, pinKonfirmasi: pin }); } }).then(function (r) { if (r) selesai(r); });
        },
        wajahKecuali: function (b) {
          A.mintaIsian({ judul: 'Izinkan ' + b.dataset.n + ' absen dengan foto saja', label: 'Alasan', ph: 'mis. tidak setuju data wajah, HP tidak mendukung', ok: 'Izinkan', aksi: function (al) { return API.tulis('wajah.kecualikan', { userId: b.dataset.u, kecuali: true, alasan: al }); } }).then(function (r) { if (r) selesai(r); });
        },
        wajahIkut: function (b) {
          UI.konfirmasi({ judul: 'Wajibkan cek wajah?', pesan: b.dataset.n + ' akan diminta memakai verifikasi wajah lagi.', ok: 'Wajibkan' }).then(function (ya) { if (ya) API.tulis('wajah.kecualikan', { userId: b.dataset.u, kecuali: false }).then(selesai, UI.galat); });
        },
        lokasi: function (b) {
          var l = d.lokasi.filter(function (x) { return x.id === b.dataset.id; })[0] || { radius: 150, aktif: true, nama: '' };
          var m = UI.modal({ judul: l.id ? 'Ubah titik absen' : 'Tambah titik absen', ikon: 'map', isi: A.form([
            { k: 'nama', l: 'Nama lokasi', wajib: true, nilai: l.nama }, { k: 'lat', l: 'Latitude', wajib: true, nilai: l.lat || '', ph: '-0.026300' }, { k: 'lng', l: 'Longitude', wajib: true, nilai: l.lng || '', ph: '109.342500' },
            { k: 'radius', l: 'Radius (meter)', tipe: 'angka', wajib: true, nilai: l.radius }, { k: 'aktif', l: 'Aktif', tipe: 'saklar', nilai: l.aktif }
          ]) + '<button type="button" class="btn lembut" data-gps style="margin-top:10px">' + ik('gps') + 'Pakai lokasi saya sekarang</button>', kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-ok>Simpan</button>' });
          m.$('[data-gps]').onclick = function () { navigator.geolocation.getCurrentPosition(function (p) { m.$('[name=lat]').value = p.coords.latitude.toFixed(6); m.$('[name=lng]').value = p.coords.longitude.toFixed(6); }, function () { UI.toast('Lokasi tidak bisa dibaca.', 'warn'); }, { enableHighAccuracy: true }); };
          m.$('[data-ok]').onclick = function () { var v = A.bacaForm(m.$('form')); v.id = l.id; UI.kerja(m.$('[data-ok]'), function () { return API.tulis('absen.lokasiSimpan', v); }, { form: m.$('form') }).then(function (r) { m.tutup(); selesai(r); }, function () { }); };
        }
      });
    });
  };

  MR.Router.daftar('absensi', { kerangka: 'detail', render: function (ctx) { return (TAB[ctx.arg[0]] || TAB.hari)(ctx); } });

  /* ---------------- Panel: Cara masuk ---------------- */
  var SUB = A.PANEL_SUB;
  SUB.masuk = {
    render: function (ctx) {
      return API.baca('masuk.atur', {}, { segar: true }).then(function (d) {
        ctx.st.d = d;
        return A.kepala({ remah: [['Panel Kontrol', 'panel'], ['Cara masuk']], judul: 'Cara masuk', sub: 'Pilih PIN saja, Google (OAuth 2.0) saja, atau keduanya' }) +
          '<div class="kartu pad">' + A.form([{ k: 'mode', l: 'Cara masuk', tipe: 'pilih', kosong: false, nilai: d.mode, opsi: [['PIN', 'Username + PIN saja'], ['GOOGLE', 'Google saja'], ['KEDUANYA', 'PIN atau Google']] },
            { k: 'googleClientId', l: 'Google OAuth Client ID', nilai: d.googleClientId, ph: '1234567890-xxxx.apps.googleusercontent.com', bantu: 'Dari Google Cloud Console → Credentials → OAuth client ID (Web application).' }], { id: 'f-masuk' }) +
          (d.tanpaEmail.length ? '<div class="blok-sub kecil" style="margin-top:12px">Belum punya email (tidak bisa login Google): <b>' + e(d.tanpaEmail.join(', ')) + '</b></div>' : '') +
          '<p class="redup kecil" style="margin-top:12px">Email Google Direktur saat ini: <b>' + e(d.emailDirektur || '–') + '</b>. PIN tetap dipakai untuk konfirmasi tindakan sensitif. Sarankan mencoba "PIN atau Google" dulu sebelum "Google saja". Bila terkunci, jalankan fungsi <span class="mono">aktifkanLoginPin</span> di editor Apps Script.</p>' +
          '<button type="button" class="btn brand" data-a="simpanMasuk" style="margin-top:14px">Simpan (PIN)</button></div>';
      });
    },
    setelah: function (ctx) {
      ctx.aksi({ simpanMasuk: function () {
        var v = A.bacaForm(ctx.el.querySelector('#f-masuk'));
        A.mintaPin({ judul: 'Ubah cara masuk', aksi: function (pin) { v.pinKonfirmasi = pin; return API.tulis('masuk.aturSimpan', v); } }).then(function (r) { if (r) { A.terapkanIdentitas(r.data.identitas); selesai(r); } });
      } });
    }
  };
  /* ---------------- Panel: Go Live ---------------- */
  SUB.golive = {
    render: function () {
      var p = A.boot.pengaturan || {}, isi;
      if (API.mode === 'demo') isi = '<h3>Anda sedang di Mode Demo (browser)</h3><p style="margin-top:8px">Data di sini hanya contoh di perangkat ini. Untuk data asli: pasang backend Google Apps Script, isi URL <span class="mono">/exec</span> di <span class="mono">js/config.js</span>, unggah frontend, lalu masuk sebagai Direktur dan buka halaman ini lagi. Langkah lengkap ada di PANDUAN-INSTALASI.md.</p>';
      else if (!p.demo) isi = '<h3>' + ik('cekbulat') + ' Aplikasi sudah LIVE</h3><p style="margin-top:8px">Semua yang tampil adalah data asli.</p>';
      else isi = '<h3>Server masih berisi data contoh</h3><ul style="line-height:1.9;margin:10px 0"><li>Database baru yang bersih dibuat; data contoh diarsipkan (tidak dihapus).</li><li>Akun staf contoh dan data proyek, unit, konsumen, keuangan contoh tidak dibawa.</li><li>Akun Direktur, pengaturan, aturan, master data, template, dan titik absen kantor dibawa.</li><li><b>Tidak ada tombol untuk kembali ke data contoh.</b></li></ul><button type="button" class="btn brand besar" data-a="golive">' + ik('zap') + 'Go Live sekarang</button>';
      return A.kepala({ remah: [['Panel Kontrol', 'panel'], ['Go Live']], judul: 'Go Live', sub: 'Beralih dari data contoh ke data asli' }) + '<div class="kartu pad">' + isi + '</div>';
    },
    setelah: function (ctx) {
      ctx.aksi({ golive: function () {
        A.mintaIsian({ judul: 'Konfirmasi Go Live', bahaya: true, ok: 'Lanjut', bidang: [{ k: 'kata', l: 'Ketik GO LIVE', wajib: true }] }).then(function (v) {
          if (!v) return;
          A.mintaPin({ judul: 'PIN Direktur', ringkas: 'Proses bisa memakan 1–3 menit. Jangan tutup halaman.', aksi: function (pin) { return API.tulis('sistem.goLive', { kata: v.kata, pinKonfirmasi: pin }, { pill: 'Menyiapkan database live…' }); } }).then(function (r) {
            if (!r) return; API.lupakanCache(); try { localStorage.removeItem('akp_boot'); sessionStorage.removeItem('akp_cache'); } catch (x) { } UI.toast(r.message, 'ok'); setTimeout(function () { location.hash = '#/dashboard'; location.reload(); }, 1500);
          });
        });
      } });
    }
  };
})(window, document);
