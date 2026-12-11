/* ALFI KHEIR PROPERTY — js/pages/bangun.js
 * Pembangunan: daftar unit, detail 9 tahap, kamera langsung (watermark + GPS +
 * kompresi, tanpa galeri), antrean verifikasi Direktur (geofence), QC, laporan harian. */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var LABEL_B = { BELUM: 'Belum dibangun', SEDANG: 'Sedang dibangun', PROGRES_100: 'Progres 100%', LOLOS_QC: 'Lolos QC', SIAP_ST: 'Siap serah terima', SELESAI_HISTORIS: 'Selesai (historis)' };
  function chipBangun(b) { return A.chip(LABEL_B[b] || b || '–', { SEDANG: 'tint', PROGRES_100: 'info', LOLOS_QC: 'ok', SIAP_ST: 'ok', SELESAI_HISTORIS: 'garis', BELUM: 'garis' }[b] + ' kecil', true); }
  function chipTahap(s) { return A.chip({ TERVERIFIKASI: 'Terverifikasi', MENUNGGU: 'Menunggu verifikasi', DITOLAK: 'Ditolak', BELUM: 'Belum' }[s] || s, { TERVERIFIKASI: 'ok', MENUNGGU: 'warn napas', DITOLAK: 'bahaya', BELUM: 'garis' }[s] + ' kecil', true); }
  function urlFoto(f) { return f.demo ? f.demo : A.FOTO_KOSONG; }
  /* foto asli tidak punya alamat langsung — diambil dari backend saat terlihat */
  function tandaMuat(f) { return A.tandaFoto(f, 'foto'); }

  /* =================== DAFTAR UNIT =================== */
  MR.Router.daftar('pembangunan', {
    kerangka: 'tabel',
    render: function (ctx) {
      if (ctx.arg[0]) return renderUnit(ctx, ctx.arg[0]);
      var st = ctx.st; if (st.awal !== ctx.q.f) { st.awal = ctx.q.f; st.f = ctx.q.f || ''; st.hal = 1; } st.cari = st.cari || ''; st.proyek = st.proyek || '';
      return API.baca('bangun.daftar', {}).then(function (d) {
        if (ctx.basi()) return;
        var r = d.ringkas || {}, dir = A.setara('bangun.verifikasi'), pengawas = A.peran() === 'PENGAWAS';
        var h = A.kepala({ judul: 'Pembangunan', sub: 'Progres resmi hanya dari tahap yang diverifikasi Direktur berdasarkan foto kamera langsung ber-GPS' + (d.lingkup ? ' · lokasi tugas Anda' : ''),
          aksi: (A.boleh('bangun.laporanHarian') ? '<a class="btn" href="#/laporan-harian">' + ik('clipboard') + 'Laporan harian</a>' : '') + (dir ? '<a class="btn brand" href="#/verifikasi-progres">' + ik('camera') + 'Antrean verifikasi' + (r.menunggu ? ' <span class="lencana" style="background:#fff;color:var(--brand-red)">' + r.menunggu + '</span>' : '') + '</a>' : '') });
        h += '<div class="grid g5 kpi-2" style="margin-bottom:18px">' + [['SEDANG', 'Sedang dibangun', r.sedang, 'hammer'], ['MENUNGGU', 'Menunggu verifikasi', r.menunggu, 'camera'], ['100', 'Progres 100%', r.seratus, 'home'], ['SIAP', 'Siap serah terima', r.siap, 'key'], ['TERLAMBAT', 'Terlambat', r.terlambat, 'timer']].map(function (k, i) {
          return '<button type="button" class="kartu kpi ringkas klik stag" style="--i:' + i + ';text-align:left;border:1px solid ' + (st.f === k[0] ? 'var(--brand-orange)' : 'var(--border-subtle)') + '" data-f="' + k[0] + '">' + A.ubin(k[3], k[0] === 'TERLAMBAT' ? 'merah' : 'tint') + '<div class="tumpuk" style="gap:2px"><span class="redup kecil">' + k[1] + '</span><span class="kpi-value" style="font-size:24px" data-odo="' + (k[2] || 0) + '">' + (k[2] || 0) + '</span></div></button>';
        }).join('') + '</div>';
        var proyek = A.boot.proyek || [];
        h += '<div class="kartu pad"><div class="baris bungkus" style="gap:10px;margin-bottom:16px"><div class="inp-ikon tumbuh" style="min-width:220px">' + ik('search') + '<input class="inp" data-f="q" placeholder="Cari kode unit, pengawas…  /" value="' + e(st.cari) + '"></div>' +
          A.selFilter('proyek', 'Semua proyek', proyek.map(function (p) { return [p.ID, p.Nama]; }), st.proyek) +
          A.selFilter('f', 'Semua status', [['BELUM', 'Belum dibangun'], ['SEDANG', 'Sedang dibangun'], ['MENUNGGU', 'Ada yang menunggu'], ['DITOLAK', 'Ada tahap ditolak'], ['100', 'Progres 100%'], ['SIAP', 'Siap serah terima'], ['TERLAMBAT', 'Terlambat']], st.f) + '</div><div id="tbl-bangun"></div></div>';
        ctx.el.innerHTML = h;
        function terapkan() {
          var hasil = d.daftar.filter(function (u) {
            if (st.proyek && u.proyekId !== st.proyek) return false;
            var f = st.f; if (f === 'SEDANG' && u.bangun !== 'SEDANG') return false; if (f === 'BELUM' && u.bangun !== 'BELUM') return false; if (f === 'MENUNGGU' && !u.menunggu.length) return false; if (f === 'DITOLAK' && !u.ditolak.length) return false;
            if (f === '100' && u.progres < 100) return false; if (f === 'SIAP' && u.bangun !== 'SIAP_ST') return false; if (f === 'TERLAMBAT' && !u.terlambat) return false;
            return A.cocok(st.cari, u.kode + ' ' + u.pengawas + ' ' + u.proyek);
          });
          ctx.el.querySelector('#tbl-bangun').innerHTML = A.tabel({ baris: hasil, per: 20, hal: st.hal, kosong: 'Tidak ada unit', attr: function (u) { return 'class="klik" data-kode="' + e(u.kode) + '"'; }, kolom: [
            { l: 'Unit', utama: true, f: function (u) { return '<span class="kode">' + e(u.kode) + '</span><div class="redup mini" style="margin-top:4px">' + e(u.proyek) + ' · ' + e(u.tipe) + '</div>'; } },
            { l: 'Progres', f: function (u) { return '<div style="min-width:150px"><div class="baris rata mini" style="margin-bottom:4px"><span class="redup">' + u.terverifikasi + '/' + u.total + ' tahap</span><b>' + u.progres + '%</b></div>' + A.batang(u.progres, u.progres >= 100 ? 'hijau' : '', 'Progres ' + u.kode) + '</div>'; } },
            { l: 'Status', f: function (u) { return chipBangun(u.bangun) + (u.menunggu.length ? ' ' + A.chip(u.menunggu.length + ' menunggu', 'warn kecil') : '') + (u.ditolak.length ? ' ' + A.chip(u.ditolak.length + ' ditolak', 'bahaya kecil') : ''); } },
            { l: 'Pengawas', f: function (u) { return '<span class="kecil">' + e(u.pengawas || '–') + '</span>'; } },
            { l: 'Target', f: function (u) { return u.target ? '<span class="kecil' + (u.terlambat ? '" style="color:var(--bahaya-teks);font-weight:600' : ' redup') + '">' + (u.terlambat ? ik('alert', 'kecil') + ' ' : '') + A.tgl(u.target) + '</span>' : '<span class="redup-2">–</span>'; } },
            { l: 'Jual', f: function (u) { return '<span class="redup kecil">' + e({ TERSEDIA: 'Tersedia', BOOKING: 'Booking', PROSES: 'Proses KPR', AKAD: 'Akad' }[u.jual] || u.jual || '') + '</span>'; } }
          ] });
          MR.pasangEfek(ctx.el.querySelector('#tbl-bangun'));
        }
        terapkan();
        var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; terapkan(); }, 120);
        ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; terapkan(); });
        ctx.on('click', 'button[data-f]', function (t) { st.f = st.f === t.dataset.f ? '' : t.dataset.f; st.hal = 1; MR.Router.tampilkan({ diam: true }); });
        ctx.on('click', 'tr[data-kode]', function (t) { location.hash = '#/pembangunan/' + t.dataset.kode; });
        ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); terapkan(); } });
      });
    }
  });

  /* =================== DETAIL UNIT =================== */
  function renderUnit(ctx, kode) {
    return API.baca('bangun.unit', { kode: kode }).then(function (d) {
      if (ctx.basi()) return;
      var u = d.unit, dir = A.setara('bangun.verifikasi'), k = d.konsumen;
      var h = A.kepala({ remah: [['Pembangunan', 'pembangunan'], [u.kode]], judul: 'Unit ' + u.kode, chip: ' ' + chipBangun(u.bangun), sub: e(u.proyek) + ' · Tipe ' + e(u.tipe) + ' · Pengawas ' + e(u.pengawas || '–') + (u.versi !== u.versiTerkini ? ' · <span class="chip garis kecil">Templat tahap v' + u.versi + '</span>' : ''),
        aksi: (u.progres >= 100 ? '<a class="btn brand" href="#/qc/' + e(u.kode) + '">' + ik('clipboard') + 'Quality Control</a>' : '') + (dir ? '<button type="button" class="btn" data-a="atur">' + ik('settings') + 'Atur unit</button>' : '') });
      h += '<div class="grid g-sisi"><aside class="tumpuk lega lekat"><div class="kartu" style="overflow:hidden"><img src="' + e(A.urlBerkas(u.foto)) + '" alt="" style="width:100%;aspect-ratio:16/10;object-fit:cover"><div style="padding:18px">' +
        '<div class="baris rata" style="margin-bottom:8px"><b>Progres resmi</b><b class="num" style="font-size:22px">' + u.progres + '%</b></div>' + A.batang(u.progres, u.progres >= 100 ? 'hijau tebal' : 'tebal', 'Progres') +
        '<div class="grid g2" style="gap:8px;margin-top:14px">' + [['Mulai', A.tgl(u.mulai)], ['Target', A.tgl(u.target)], ['Lokasi', u.lokasi], ['Radius GPS', (u.radius || 300) + ' m']].map(function (x) { return '<div class="blok-sub" style="padding:10px"><div class="redup mini">' + x[0] + '</div><b class="kecil">' + e(x[1]) + '</b></div>'; }).join('') + '</div>' +
        (u.terlambat ? '<div class="blok-sub" style="margin-top:10px;background:var(--bahaya-bg);color:var(--bahaya-teks)">' + ik('alert', 'kecil') + ' Melewati target selesai</div>' : '') + '</div></div>' +
        (k ? '<div class="kartu pad-s"><div class="label-atas">Konsumen</div><b style="display:block;margin-top:4px">' + e(k.nama) + '</b><span class="redup kecil">' + e(k.status || '') + (k.jalur ? ' · ' + e(A.labelJalur(k.jalur)) : '') + (k.bank ? ' · ' + e(k.bank) : '') + '</span>' + (k.id && A.boleh('konsumen.lihat') ? '<a class="btn lembut kecil penuh" style="margin-top:10px" href="#/konsumen/' + e(k.id) + '">Profil konsumen</a>' : '') + '</div>' : '') +
        (d.qc && d.qc.hasil && d.qc.hasil.length ? '<div class="kartu pad-s"><div class="label-atas">Quality Control</div><b>' + d.qc.lolos + '/' + d.qc.hasil.length + ' butir lolos</b></div>' : '') + '</aside>';
      h += '<div class="kartu pad"><div class="kartu-kepala"><div><h2>9 Tahap Pembangunan</h2><div class="sub">Minimal ' + (d.minFoto || 2) + ' foto kamera langsung per tahap · verifikasi Direktur' + (d.urutanWajib ? ' · urutan wajib' : '') + '</div></div></div><div class="linimasa">' +
        d.tahap.map(function (t, i) {
          var bisaAjukan = d.bolehAjukan && (t.status === 'BELUM' || t.status === 'DITOLAK') && !t.historis;
          var lingkup = (d.lingkupTahap || []).filter(function (x) { return x.urut === t.urut; })[0];
          return '<div class="butir ' + (t.status === 'TERVERIFIKASI' ? 'hijau' : t.status === 'MENUNGGU' ? 'oranye' : t.status === 'DITOLAK' ? 'merah' : '') + ' stag" style="--i:' + i + '"><div class="blok-sub"><div class="baris rata atas bungkus" style="gap:8px"><div class="tumpuk" style="gap:2px"><b>' + t.urut + '. ' + e(t.nama) + ' <span class="redup mini">' + t.bobot + '%</span></b>' + (lingkup ? '<span class="redup mini">' + e(lingkup.lingkup) + '</span>' : '') + '</div>' + chipTahap(t.status) + '</div>' +
            (t.pengaju ? '<div class="redup kecil" style="margin-top:6px">Diajukan ' + e(t.pengaju) + ' · ' + A.waktu(t.tglAjukan) + (t.verifikator ? ' · ' + (t.status === 'DITOLAK' ? 'ditolak' : 'diverifikasi') + ' ' + e(t.verifikator) + ' ' + A.waktu(t.tglVerifikasi) : '') + '</div>' : '') +
            (t.alasanTolak ? '<div class="kecil" style="margin-top:6px;color:var(--bahaya-teks)">' + ik('xbulat', 'kecil') + ' ' + e(t.alasanTolak) + '</div>' : '') + (t.catatan ? '<div class="kecil" style="margin-top:6px">' + e(t.catatan) + '</div>' : '') +
            (t.foto && t.foto.length ? '<div class="galeri" style="margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">' + t.foto.map(function (f) { return '<button type="button" class="foto-kartu" style="border:0;padding:0;cursor:zoom-in" data-a="foto" data-id="' + e(f.id) + '"' + tandaMuat(f) + '><img src="' + e(urlFoto(f)) + '" alt="Foto tahap ' + t.urut + '" loading="lazy">' + (f.luar ? '<span class="lbl-luar chip bahaya kecil">Luar radius</span>' : '') + '<span class="wm">' + A.waktu(f.waktu) + '</span></button>'; }).join('') + '</div>' : '') +
            '<div class="baris bungkus" style="gap:6px;margin-top:10px">' + (bisaAjukan ? '<a class="btn brand kecil" href="#/kamera/' + e(u.kode) + '/' + t.urut + '">' + ik('camera', 'kecil') + (t.status === 'DITOLAK' ? 'Foto ulang & ajukan' : 'Ambil foto & ajukan') + '</a>' : '') +
            (dir && t.status === 'MENUNGGU' ? '<button type="button" class="btn brand kecil" data-a="verif" data-id="' + e(t.id) + '">' + ik('cekbulat', 'kecil') + 'Verifikasi</button>' : '') +
            (dir && t.status === 'TERVERIFIKASI' ? '<button type="button" class="btn hantu kecil" data-a="buka" data-id="' + e(t.id) + '">' + ik('unlock', 'kecil') + 'Buka kembali</button>' : '') +
            (!dir && t.status === 'TERVERIFIKASI' && A.boleh('koreksi.ajukan') ? '<button type="button" class="btn hantu kecil" data-a="koreksi" data-id="' + e(t.id) + '">' + ik('edit', 'kecil') + 'Ajukan koreksi</button>' : '') + '</div></div></div>';
        }).join('') + '</div></div></div>';
      ctx.el.innerHTML = h; A.fotoMalas(ctx.el);
      ctx.aksi({
        foto: function (b) { A.lihatBerkas({ id: b.dataset.id, sumber: 'foto', judul: 'Foto progres ' + u.kode }); },
        verif: function () { location.hash = '#/verifikasi-progres?unit=' + u.kode; },
        buka: function (b) { A.mintaIsian({ judul: 'Buka kembali tahap', sub: 'Progres resmi akan turun. Tercatat di audit log.', ikon: 'unlock', bahaya: true, ok: 'Buka kembali', aksi: function (al) { return API.tulis('bangun.bukaKembali', { progresId: b.dataset.id, alasan: al }); } }).then(selesai); },
        koreksi: function (b) { A.mintaIsian({ judul: 'Ajukan koreksi progres', sub: 'Meminta Direktur membuka kembali tahap ini.', ikon: 'edit', ok: 'Ajukan', aksi: function (al) { return API.tulis('koreksi.ajukan', { jenis: 'KOREKSI_PROGRES', progresId: b.dataset.id, alasan: al }); } }).then(selesai); },
        atur: function () {
          API.baca('panel.pengguna', {}).then(function (p) {
            var pg = (p.pengguna || []).filter(function (x) { return x.peran === 'PENGAWAS' && x.aktif; });
            A.mintaIsian({ judul: 'Atur unit ' + u.kode, ikon: 'settings', ok: 'Simpan', bidang: [{ k: 'pengawasId', l: 'Pengawas lapangan', tipe: 'pilih', opsi: pg.map(function (x) { return [x.id, x.nama]; }), nilai: u.pengawasId }, { k: 'target', l: 'Target selesai', tipe: 'tgl', nilai: u.target }],
              aksi: function (v) { return API.tulis('bangun.atur', { kode: u.kode, pengawasId: v.pengawasId, target: v.target }); } }).then(selesai);
          }, UI.galat);
        }
      });
    });
  }
  function selesai(r) { if (r) { UI.toast(r.message || 'Tersimpan.', 'ok'); MR.Router.muatUlang(); } }

  /* =================== KAMERA LAPANGAN =================== */
  MR.Router.daftar('kamera', {
    kerangka: 'detail',
    render: function (ctx) {
      var kode = ctx.arg[0], urut = Number(ctx.arg[1]);
      return API.baca('bangun.unit', { kode: kode }).then(function (d) {
        if (ctx.basi()) return;
        var u = d.unit, t = d.tahap.filter(function (x) { return x.urut === urut; })[0], min = d.minFoto || 2, foto = [], gps = null, stream = null, simulasi = false, siapVideo = false;
        if (!t) throw API.Galat('Tahap tidak ditemukan.', 'NOT_FOUND');
        ctx.el.innerHTML = '<div class="grid g-2-1" style="align-items:start">' +
          '<div class="kamera" id="kamera"><video playsinline muted autoplay></video><canvas class="pratinjau sembunyi"></canvas><div class="kilat"></div>' +
          '<div class="atas-k"><a class="btn ikon lembut kecil" href="#/pembangunan/' + e(kode) + '" aria-label="Kembali" style="background:rgba(0,0,0,.45);color:#fff;border:0">' + ik('kiri') + '</a><span class="chip" id="st-gps" style="background:rgba(0,0,0,.55);color:#fff">' + ik('gps', 'kecil') + 'Mencari GPS…</span></div>' +
          '<div class="wm-live" id="wm-live"></div>' +
          '<div class="bawah-k"><div class="baris rata"><div class="thumbs" id="thumbs"></div><span class="chip" style="background:rgba(255,255,255,.15);color:#fff" id="hit-foto">0/' + min + ' foto</span></div>' +
          '<div class="baris" style="justify-content:center"><button type="button" class="rana" id="rana" aria-label="Ambil foto" disabled>' + ik('camera', 'besar') + '</button></div></div></div>' +
          '<div class="tumpuk lega"><div class="kartu pad"><div class="label-brand">Pengajuan progres</div><h2 style="margin:6px 0 4px">' + t.urut + '. ' + e(t.nama) + '</h2><p class="redup kecil">' + e(u.kode) + ' · ' + e(u.proyek) + ' · bobot ' + t.bobot + '%</p>' +
          '<div class="blok-sub kecil" style="margin:14px 0">' + ik('shield', 'kecil') + ' Foto hanya dari kamera aplikasi (bukan galeri), diberi watermark waktu & GPS, dikompres, dan di-hash SHA-256 di server — foto berulang otomatis ditolak.</div>' +
          (t.alasanTolak ? '<div class="blok-sub kecil" style="margin-bottom:14px;background:var(--bahaya-bg);color:var(--bahaya-teks)">Ditolak sebelumnya: ' + e(t.alasanTolak) + '</div>' : '') +
          A.form([{ k: 'catatan', l: 'Catatan pekerjaan', tipe: 'area', ph: 'Mis. pasangan bata blok selesai sesuai gambar kerja' }]) +
          '<button type="button" class="btn brand besar penuh" id="kirim" style="margin-top:14px" disabled>' + ik('send') + 'Ajukan verifikasi</button><p class="redup mini" id="ket-kamera" style="margin-top:10px"></p></div></div></div>';
        var video = ctx.el.querySelector('video'), rana = ctx.el.querySelector('#rana'), wm = ctx.el.querySelector('#wm-live'), stGps = ctx.el.querySelector('#st-gps'), ket = ctx.el.querySelector('#ket-kamera');
        var proyek = A.proyek(u.proyekId) || {};
        function teksWm() { var n = new Date(); return [u.kode + ' · T' + t.urut + ' ' + t.nama, A.tglP(n) + ' ' + n.toTimeString().slice(0, 8) + ' WIB', gps ? 'GPS ' + gps.lat.toFixed(6) + ', ' + gps.lng.toFixed(6) + ' ±' + Math.round(gps.akurasi) + 'm' + (gps.jarak != null ? ' · ' + gps.jarak + 'm dari titik' : '') : 'GPS belum terkunci', A.boot.user.nama + ' · ' + (A.identitas.nama || '')]; }
        function segarWm() { wm.innerHTML = teksWm().map(function (s, i) { return i === 0 ? '<b>' + e(s) + '</b>' : e(s); }).join('<br>'); }
        var tWm = setInterval(segarWm, 1000); segarWm();
        function jarak(a, b, c, d2) { var R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d2 - b) * r, h = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) * Math.sin(y / 2); return Math.round(2 * R * Math.asin(Math.sqrt(h))); }
        var idGeo = null;
        if (navigator.geolocation) idGeo = navigator.geolocation.watchPosition(function (p) { gps = { lat: p.coords.latitude, lng: p.coords.longitude, akurasi: p.coords.accuracy }; if (proyek.Lat) gps.jarak = jarak(proyek.Lat, proyek.Lng, gps.lat, gps.lng); var luar = gps.jarak > (u.radius || 300); stGps.innerHTML = ik('gps', 'kecil') + (luar ? 'Di luar radius (' + gps.jarak + ' m)' : 'GPS terkunci ±' + Math.round(gps.akurasi) + ' m'); stGps.style.background = luar ? 'rgba(217,45,32,.85)' : 'rgba(22,163,74,.85)'; },
          function () { if (API.mode === 'demo') demoGps(); else { stGps.innerHTML = ik('alert', 'kecil') + 'GPS ditolak — aktifkan lokasi'; stGps.style.background = 'rgba(217,45,32,.85)'; } }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
        else if (API.mode === 'demo') demoGps();
        function demoGps() { gps = { lat: (proyek.Lat || 0) + (Math.random() - .5) * .0012, lng: (proyek.Lng || 0) + (Math.random() - .5) * .0012, akurasi: 8 + Math.random() * 10 }; gps.jarak = jarak(proyek.Lat || 0, proyek.Lng || 0, gps.lat, gps.lng); stGps.innerHTML = ik('gps', 'kecil') + 'GPS simulasi ±' + Math.round(gps.akurasi) + ' m'; stGps.style.background = 'rgba(22,163,74,.85)'; }
        function mulaiSimulasi(alasan) {
          simulasi = true; ket.innerHTML = ik('info', 'kecil') + ' ' + e(alasan) + (API.mode === 'demo' ? ' Mode Demo memakai <b>kamera simulasi</b> (adegan ilustrasi tahap ini).' : '');
          if (API.mode !== 'demo') { rana.disabled = true; return; }
          var img = new Image(); img.onload = function () { simulasi = img; rana.disabled = false; var c = ctx.el.querySelector('canvas.pratinjau'); c.classList.remove('sembunyi'); video.classList.add('sembunyi'); c.width = 900; c.height = 1600; var g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 900, 1600); g.drawImage(img, -310, 360, 1520, 1140); }; img.src = 'assets/demo/progres-' + Math.min(9, Math.max(1, t.urut)) + '.svg';
        }
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && W.isSecureContext) {
          navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).then(function (s) {
            if (ctx.basi()) { s.getTracks().forEach(function (x) { x.stop(); }); return; }
            stream = s; video.srcObject = s; video.onloadedmetadata = function () { siapVideo = true; rana.disabled = false; };
          }, function (er) { mulaiSimulasi(er && er.name === 'NotAllowedError' ? 'Izin kamera ditolak.' : 'Kamera tidak tersedia di perangkat ini.'); });
        } else mulaiSimulasi('Kamera membutuhkan HTTPS dan browser yang mendukung.');
        ctx.bersih(function () { clearInterval(tWm); if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); if (idGeo != null && navigator.geolocation) navigator.geolocation.clearWatch(idGeo); });
        rana.onclick = function () {
          if (rana.disabled) return;
          var c = D.createElement('canvas'), sw, sh;
          if (simulasi && simulasi !== true) { sw = 1200; sh = 900; c.width = sw; c.height = sh; var g0 = c.getContext('2d'); g0.drawImage(simulasi, 0, 0, sw, sh); for (var n = 0; n < 900; n++) { g0.fillStyle = 'rgba(' + (Math.random() * 255 | 0) + ',' + (Math.random() * 255 | 0) + ',' + (Math.random() * 255 | 0) + ',.05)'; g0.fillRect(Math.random() * sw, Math.random() * sh, 2, 2); } }
          else { var vw = video.videoWidth, vh = video.videoHeight, s = Math.min(1, 1600 / Math.max(vw, vh)); sw = Math.round(vw * s); sh = Math.round(vh * s); c.width = sw; c.height = sh; c.getContext('2d').drawImage(video, 0, 0, sw, sh); }
          var g = c.getContext('2d'), baris = teksWm(), fs = Math.max(14, Math.round(sw / 52)), tinggi = fs * 1.5 * baris.length + fs;
          g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, sh - tinggi, sw, tinggi); g.font = '600 ' + fs + 'px ui-monospace, Menlo, monospace';
          baris.forEach(function (b, i) { g.fillStyle = i === 0 ? '#F6E27A' : '#F3F4F6'; g.fillText(b, fs * .8, sh - tinggi + fs * 1.4 + i * fs * 1.5); });
          var du = c.toDataURL('image/jpeg', .8);
          foto.push({ b64: du.split(',')[1], mime: 'image/jpeg', sumber: 'kamera', lat: gps ? gps.lat : 0, lng: gps ? gps.lng : 0, akurasi: gps ? gps.akurasi : 0, waktu: new Date().toISOString(), pratinjau: du });
          var k2 = ctx.el.querySelector('.kilat'); k2.classList.add('nyala'); setTimeout(function () { k2.classList.remove('nyala'); }, 80);
          if (navigator.vibrate) try { navigator.vibrate(30); } catch (x) { }
          gambarThumbs();
        };
        function gambarThumbs() {
          ctx.el.querySelector('#thumbs').innerHTML = foto.map(function (f, i) { return '<button type="button" style="position:relative;border:0;padding:0;background:none" data-hapus="' + i + '" aria-label="Hapus foto ' + (i + 1) + '"><img src="' + f.pratinjau + '" alt=""><span style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;background:#0A5C9E;color:#fff;font-size:12px;line-height:20px">×</span></button>'; }).join('');
          ctx.el.querySelector('#hit-foto').textContent = foto.length + '/' + min + ' foto';
          ctx.el.querySelector('#kirim').disabled = foto.length < min;
        }
        ctx.on('click', '[data-hapus]', function (b) { foto.splice(Number(b.dataset.hapus), 1); gambarThumbs(); });
        ctx.el.querySelector('#kirim').onclick = function () {
          var catatan = ctx.el.querySelector('textarea[name=catatan]').value.trim();
          UI.kerja(this, function () { return API.tulis('bangun.ajukan', { kode: kode, urut: urut, catatan: catatan, foto: foto.map(function (f) { return { b64: f.b64, mime: f.mime, sumber: f.sumber, lat: f.lat, lng: f.lng, akurasi: f.akurasi, waktu: f.waktu }; }) }, { pill: 'Menghitung hash SHA-256 ' + foto.length + ' foto…' }); })
            .then(function (r) { UI.toast(r.message || 'Diajukan untuk verifikasi.', 'ok', { judul: 'Menunggu verifikasi Direktur' }); location.hash = '#/pembangunan/' + kode; }, function () { });
        };
      });
    }
  });

  /* =================== ANTREAN VERIFIKASI (Direktur) =================== */
  MR.Router.daftar('verifikasi-progres', {
    kerangka: 'kartu',
    render: function (ctx) {
      var st = ctx.st; st.tab = st.tab || 'menunggu';
      return API.baca('bangun.antrean', {}).then(function (d) {
        if (ctx.basi()) return;
        var daftar = (st.tab === 'menunggu' ? d.menunggu : d.ditolak) || [];
        if (ctx.q.unit) daftar = daftar.filter(function (x) { return x.unit === ctx.q.unit; }).concat(daftar.filter(function (x) { return x.unit !== ctx.q.unit; }));
        var h = A.kepala({ remah: [['Pembangunan', 'pembangunan'], ['Verifikasi progres']], judul: 'Verifikasi Progres Fisik', sub: 'Periksa foto kamera langsung, watermark waktu, dan posisi GPS terhadap radius proyek sebelum menyetujui.', aksi: A.segmen('tab', [['menunggu', 'Menunggu', (d.menunggu || []).length], ['ditolak', 'Ditolak', (d.ditolak || []).length]], st.tab, { terang: true }) });
        if (!daftar.length) h += '<div class="kartu">' + UI.kosong(st.tab === 'menunggu' ? 'Antrean kosong' : 'Tidak ada tahap ditolak', st.tab === 'menunggu' ? 'Semua pengajuan sudah diverifikasi. Mantap!' : '') + '</div>';
        h += '<div class="tumpuk lega">' + daftar.map(function (p, i) {
          return '<article class="kartu pad stag" style="--i:' + Math.min(i, 6) + '"><div class="baris rata atas bungkus" style="gap:12px;margin-bottom:14px"><div class="tumpuk" style="gap:4px"><div class="baris bungkus" style="gap:8px"><a class="kode" href="#/pembangunan/' + e(p.unit) + '">' + e(p.unit) + '</a><b style="font:700 16px var(--f-judul)">' + p.urut + '. ' + e(p.nama) + '</b><span class="redup kecil">bobot ' + p.bobot + '%</span></div>' +
            '<span class="redup kecil">' + e(p.proyek) + ' · Tipe ' + e(p.tipe) + ' · diajukan ' + e(p.pengaju) + ' ' + A.relatif(p.tglAjukan) + (p.konsumen ? ' · konsumen ' + e(p.konsumen) + ' (' + e(p.statusKonsumen) + (p.bank ? ', ' + e(p.bank) : '') + ')' : '') + '</span></div>' +
            '<div class="baris" style="gap:6px">' + (p.overdue && st.tab === 'menunggu' ? A.chip(p.jam + ' jam menunggu', 'bahaya napas', true) : A.chip(p.jam + ' jam', 'garis')) + A.chip('Progres kini ' + p.progres + '%', 'tint') + '</div></div>' +
            (p.catatan ? '<div class="blok-sub kecil" style="margin-bottom:12px">' + e(p.catatan) + '</div>' : '') + (p.alasanTolak ? '<div class="blok-sub kecil" style="margin-bottom:12px;background:var(--bahaya-bg);color:var(--bahaya-teks)">Ditolak ' + e(p.verifikator) + ': ' + e(p.alasanTolak) + '</div>' : '') +
            '<div class="grid g-3-2" style="gap:14px"><div class="galeri">' + p.foto.map(function (f) { return '<button type="button" class="foto-kartu" style="border:0;padding:0;cursor:zoom-in" data-foto="' + e(f.id) + '"' + tandaMuat(f) + '><img src="' + e(urlFoto(f)) + '" alt="Foto ' + e(p.unit) + '" loading="lazy">' + (f.luar ? '<span class="lbl-luar chip bahaya kecil">' + ik('alert', 'kecil') + 'Luar radius ' + f.jarak + ' m</span>' : '') + '<span class="wm"><b>' + e(p.unit) + ' T' + p.urut + '</b><br>' + A.waktu(f.waktu) + '<br>' + Number(f.lat).toFixed(5) + ', ' + Number(f.lng).toFixed(5) + ' · ' + f.jarak + ' m<br>#' + e(String(f.hash).slice(0, 12)) + '</span></button>'; }).join('') + '</div>' +
            '<div class="tumpuk" style="gap:10px"><div class="geofence">' + peta(p) + '</div><div class="redup mini">' + ik('gps', 'kecil') + ' Titik proyek & radius ' + (p.titik ? p.titik.radius : 300) + ' m · ' + p.foto.filter(function (f) { return f.luar; }).length + ' foto di luar radius</div>' +
            (st.tab === 'menunggu' ? '<div class="baris" style="gap:8px;margin-top:auto"><button type="button" class="btn bahaya tumbuh" data-a="tolak" data-id="' + e(p.id) + '">' + ik('x') + 'Tolak</button><button type="button" class="btn brand tumbuh" data-a="setuju" data-id="' + e(p.id) + '" data-ket="' + e(p.unit + ' · ' + p.nama) + '">' + ik('cek') + 'Verifikasi</button></div>' : '') + '</div></div></article>';
        }).join('') + '</div>';
        ctx.el.innerHTML = h; A.fotoMalas(ctx.el);
        ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'tab') { st.tab = ev.detail.nilai; MR.Router.tampilkan({ diam: true }); } });
        ctx.on('click', '[data-foto]', function (b) { A.lihatBerkas({ id: b.dataset.foto, sumber: 'foto', judul: 'Foto progres' }); });
        ctx.aksi({
          setuju: function (b) { UI.kerja(b, function () { return API.tulis('bangun.verifikasi', { progresId: b.dataset.id, keputusan: 'TERVERIFIKASI' }); }).then(function (r) { UI.toast((r.message || 'Terverifikasi.') + (r.data && r.data.progres != null ? ' Progres kini ' + r.data.progres + '%.' : ''), 'ok'); MR.Router.muatUlang(); }, function () { }); },
          tolak: function (b) { A.mintaIsian({ judul: 'Tolak pengajuan progres', sub: 'Pengawas akan diminta mengambil foto ulang.', bahaya: true, ikon: 'x', ok: 'Tolak', label: 'Alasan penolakan', ph: 'Mis. foto tidak menunjukkan ring balok sisi belakang', aksi: function (al) { return API.tulis('bangun.verifikasi', { progresId: b.dataset.id, keputusan: 'DITOLAK', alasan: al }); } }).then(selesai); }
        });
      });
    }
  });
  function peta(p) {
    var t = p.titik || { lat: 0, lng: 0, radius: 300 }, W2 = 300, H2 = 180, skala = 70 / Math.max(t.radius, 1), m2 = 111320;
    var titik = p.foto.map(function (f) { var dx = (f.lng - t.lng) * m2 * Math.cos(t.lat * Math.PI / 180), dy = (f.lat - t.lat) * m2; return { x: W2 / 2 + dx * skala, y: H2 / 2 - dy * skala, luar: f.luar }; });
    return '<svg viewBox="0 0 ' + W2 + ' ' + H2 + '" role="img" aria-label="Posisi foto terhadap radius proyek"><defs><pattern id="gp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(0,0,0,.06)"/></pattern></defs><rect width="100%" height="100%" fill="url(#gp)"/>' +
      '<circle cx="' + W2 / 2 + '" cy="' + H2 / 2 + '" r="70" fill="rgba(22,163,74,.10)" stroke="#16A34A" stroke-width="1.5"/><circle cx="' + W2 / 2 + '" cy="' + H2 / 2 + '" r="5" fill="#16A34A"/>' +
      titik.map(function (q) { var x = Math.max(8, Math.min(W2 - 8, q.x)), y = Math.max(8, Math.min(H2 - 8, q.y)); return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + (q.luar ? '#D92D20' : '#0A7FC2') + '" stroke="#fff" stroke-width="2"/>'; }).join('') + '</svg>';
  }

  /* =================== QUALITY CONTROL =================== */
  MR.Router.daftar('qc', {
    kerangka: 'detail',
    render: function (ctx) {
      var kode = ctx.arg[0];
      return API.baca('qc.data', { kode: kode }).then(function (d) {
        if (ctx.basi()) return;
        var u = d.unit, isian = {};
        d.butir.forEach(function (b) { isian[b.urut] = { hasil: b.hasil, catatan: b.catatan, foto: null }; });
        var lolosSemua = d.butir.length && d.butir.every(function (b) { return b.hasil === 'LOLOS'; });
        var h = A.kepala({ remah: [['Pembangunan', 'pembangunan'], [u.kode, 'pembangunan/' + u.kode], ['Quality Control']], judul: 'Quality Control ' + u.kode, chip: ' ' + chipBangun(u.bangun), sub: e(u.proyek) + ' · Tipe ' + e(u.tipe) + ' · Pemeriksa: <b>' + e(d.pemeriksa ? d.pemeriksa.nama : '–') + '</b> (tidak boleh sama dengan pengaju progres)' });
        if (!d.siap100) h += '<div class="kartu pad tint" style="margin-bottom:16px">' + ik('info', 'kecil') + ' QC baru dapat diisi setelah progres resmi 100%.</div>';
        h += '<div class="grid g-2-1"><div class="kartu pad"><div class="kartu-kepala"><div><h2>Daftar periksa</h2><div class="sub">Butir “Perlu perbaikan” wajib berfoto</div></div></div><div class="daftar-cek">' + d.butir.map(function (b) {
          return '<div class="butir-cek" data-urut="' + b.urut + '" style="flex-wrap:wrap"><span class="no">' + b.urut + '</span><div class="tumbuh tumpuk" style="gap:2px;min-width:200px"><b style="font-size:14px">' + e(b.butir) + '</b><span class="redup kecil">' + e(b.ket) + '</span>' + (b.pemeriksa ? '<span class="redup mini">' + e(b.pemeriksa) + ' · ' + A.waktu(b.waktu) + '</span>' : '') + '</div>' +
            (d.bolehPeriksa && d.siap100 ? A.segmen('qc' + b.urut, [['LOLOS', 'Lolos'], ['PERBAIKAN', 'Perlu perbaikan']], b.hasil || '', { terang: true }) : A.chip(b.hasil === 'LOLOS' ? 'Lolos' : b.hasil === 'PERBAIKAN' ? 'Perlu perbaikan' : 'Belum', b.hasil === 'LOLOS' ? 'ok' : b.hasil ? 'warn' : 'garis', true)) +
            '<div class="tambahan" style="width:100%;' + (b.hasil === 'PERBAIKAN' ? '' : 'display:none') + '"><div class="form" style="margin-top:10px">' + A.fld({ k: 'catatan' + b.urut, l: 'Catatan perbaikan', nilai: b.catatan, lebar: 'l3' }) + A.fld({ k: 'foto' + b.urut, l: 'Foto temuan', tipe: 'berkas', lebar: 'l3', kamera: true, ph: b.fotoId ? 'Foto sudah ada — unggah untuk mengganti' : '' }) + '</div></div></div>';
        }).join('') + '</div>' + (d.bolehPeriksa && d.siap100 ? '<div class="baris" style="justify-content:flex-end;margin-top:16px"><button type="button" class="btn brand" data-a="simpan">' + ik('cek') + 'Simpan hasil QC</button></div>' : '') + '</div>' +
          '<div class="tumpuk lega"><div class="kartu pad"><h3>Status serah terima</h3><p class="redup kecil" style="margin:6px 0 14px">Unit berstatus <b>Siap Serah Terima</b> setelah semua butir lolos dan dikonfirmasi Direktur dengan PIN.</p>' +
          (u.bangun === 'SIAP_ST' ? A.chip('Siap serah terima', 'ok', true) : lolosSemua && A.setara('qc.putuskan') ? '<button type="button" class="btn brand penuh" data-a="siap">' + ik('key') + 'Tetapkan siap serah terima</button>' : A.chip(lolosSemua ? 'Menunggu Direktur' : 'Belum lolos semua butir', 'garis', true)) + '</div>' +
          '<div class="kartu pad-s"><div class="label-atas">Pengaju progres unit ini</div><div class="kecil" style="margin-top:6px">' + e((d.pengajuProgres || []).join(', ') || '–') + '</div></div></div></div>';
        ctx.el.innerHTML = h;
        ctx.el.addEventListener('segmen', function (ev) { var no = Number(String(ev.detail.nama).replace('qc', '')); if (!no) return; isian[no].hasil = ev.detail.nilai; var bx = ctx.el.querySelector('[data-urut="' + no + '"] .tambahan'); bx.style.display = ev.detail.nilai === 'PERBAIKAN' ? '' : 'none'; });
        ctx.aksi({
          simpan: function (btn) {
            var hasil = d.butir.map(function (b) { var x = isian[b.urut], el = ctx.el.querySelector('[data-urut="' + b.urut + '"]'); return { urut: b.urut, hasil: x.hasil, catatan: (el.querySelector('input[name=catatan' + b.urut + ']') || {}).value || '', foto: (el.querySelector('[data-berkas]') || {})._berkas || null }; }).filter(function (x) { return x.hasil; });
            if (!hasil.length) { UI.toast('Pilih hasil minimal satu butir.', 'warn'); return; }
            UI.kerja(btn, function () { return API.tulis('qc.simpan', { kode: kode, hasil: hasil }); }).then(selesai, function () { });
          },
          siap: function () { A.mintaPin({ judul: 'Siap serah terima', ringkas: 'Unit <b>' + e(kode) + '</b> lolos QC dan siap diserahterimakan.', ok: 'Tetapkan', aksi: function (pin) { return API.tulis('qc.siapSerahTerima', { kode: kode, pinKonfirmasi: pin }); } }).then(selesai); }
        });
      });
    }
  });

  /* =================== LAPORAN HARIAN =================== */
  MR.Router.daftar('laporan-harian', {
    kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.proyek = st.proyek || '';
      return API.baca('harian.daftar', {}).then(function (daftar) {
        if (ctx.basi()) return;
        var data = (daftar || []).filter(function (x) { return !st.proyek || x.ProyekID === st.proyek; });
        var h = A.kepala({ remah: [['Pembangunan', 'pembangunan'], ['Laporan harian']], judul: 'Laporan Harian Lapangan', sub: 'Tenaga kerja, pemakaian material, biaya, dan foto — selisih material dibanding barang diterima ditandai otomatis.', aksi: A.boleh('bangun.laporanHarian') ? '<button type="button" class="btn brand" data-a="baru" data-kunci="n">' + ik('plus') + 'Buat laporan hari ini</button>' : '' });
        h += '<div class="kartu pad"><div class="baris" style="margin-bottom:14px">' + A.selFilter('proyek', 'Semua proyek', (A.boot.proyek || []).map(function (p) { return [p.ID, p.Nama]; }), st.proyek) + '</div>' +
          A.tabel({ baris: data, per: 20, hal: st.hal, kosong: 'Belum ada laporan harian', kolom: [
            { l: 'Tanggal', utama: true, f: function (x) { return '<b>' + A.tglP(x.Tanggal) + '</b><div class="redup mini">' + e(x.Proyek) + (x.UnitKode ? ' · ' + e(x.UnitKode) : '') + '</div>'; } },
            { l: 'Tenaga', kelas: 'angka', f: function (x) { return x.TenagaKerja + ' orang'; } },
            { l: 'Material', f: function (x) { return '<span class="kecil">' + (x.Material || []).map(function (m) { return e(m.item) + ' ' + m.jumlah + ' ' + e(m.satuan); }).join(', ') + '</span>' + (x.Selisih ? '<div style="color:var(--warn-teks)" class="mini">' + ik('alert', 'kecil') + ' Selisih: ' + e(x.Selisih) + '</div>' : ''); } },
            { l: 'Estimasi / realisasi', kelas: 'angka', f: function (x) { var lebih = x.Realisasi > x.Estimasi; return '<span class="num kecil">' + A.rpS(x.Estimasi) + ' / <b style="color:' + (lebih ? 'var(--bahaya-teks)' : 'inherit') + '">' + A.rpS(x.Realisasi) + '</b></span>'; } },
            { l: 'Target', f: function (x) { return '<span class="kecil">' + e(x.Target || '') + '</span><div class="redup mini">' + (x.TglSelesai ? 'sd ' + A.tgl(x.TglSelesai) : '') + '</div>'; } },
            { l: 'Oleh', f: function (x) { return '<span class="kecil">' + e(x.OlehNama) + '</span>' + (x.adaFoto ? ' <button type="button" class="btn hantu mini ikon" data-a="foto" data-id="' + e(x.ID) + '" aria-label="Foto">' + ik('image', 'kecil') + '</button>' : ''); } }
          ] }) + '</div>';
        ctx.el.innerHTML = h;
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; MR.Router.tampilkan({ diam: true }); });
        ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); MR.Router.tampilkan({ diam: true }); } });
        ctx.aksi({ baru: formHarian, foto: function (b) { A.lihatBerkas({ id: b.dataset.id, sumber: 'harian', judul: 'Foto laporan harian' }); } });
      });
    }
  });
  function formHarian() {
    var lok = A.boot.user.lokasi || [], proyek = (A.boot.proyek || []).filter(function (p) { return !lok.length || lok.indexOf(p.ID) > -1 || A.direktur(); });
    var satuan = A.master('SATUAN').map(function (s) { return [s.kode, s.nama]; });
    var barisMat = function (i) { return '<div class="baris" style="gap:8px;margin-bottom:8px" data-mat><input class="inp" placeholder="Item material" name="m_item' + i + '" style="flex:2"><input class="inp" type="number" min="0" placeholder="Jumlah" name="m_jml' + i + '" style="flex:1"><select class="inp" name="m_sat' + i + '" style="flex:1">' + satuan.map(function (s) { return '<option>' + e(s[0]) + '</option>'; }).join('') + '</select></div>'; };
    var m = UI.laci({ judul: 'Laporan harian ' + A.tglP(A.hariIni()), sub: 'Wajib berfoto. Pemakaian material dibandingkan dengan barang yang diterima.', ikon: 'clipboard', lebar: true,
      isi: A.form([{ k: 'proyekId', l: 'Proyek', tipe: 'pilih', wajib: true, opsi: proyek.map(function (p) { return [p.ID, p.Nama]; }), lebar: 'l3', nilai: proyek.length === 1 ? proyek[0].ID : '' }, { k: 'unitKode', l: 'Unit (opsional)', lebar: 'l3', ph: 'mis. AKP2-T3-A-012' },
        { k: 'tenagaKerja', l: 'Jumlah tenaga kerja', tipe: 'angka', wajib: true, min: 0, lebar: 'l2' }, { k: 'estimasi', l: 'Estimasi biaya hari ini', tipe: 'rp', lebar: 'l2' }, { k: 'realisasi', l: 'Realisasi biaya', tipe: 'rp', lebar: 'l2' },
        '<div class="fld" style="grid-column:1/-1"><label>Pemakaian material</label><div id="baris-mat">' + barisMat(0) + barisMat(1) + '</div><button type="button" class="btn hantu kecil" data-tambah-mat style="align-self:flex-start">' + ik('plus', 'kecil') + 'Tambah baris</button></div>',
        { k: 'target', l: 'Target pekerjaan', lebar: 'l4', ph: 'mis. Plester blok A selesai' }, { k: 'tglSelesai', l: 'Target tanggal', tipe: 'tgl', lebar: 'l2' },
        { k: 'catatan', l: 'Catatan / kendala', tipe: 'area' }, { k: 'foto', l: 'Foto lapangan', tipe: 'berkas', wajib: true, kamera: true, terima: 'image/*' }]),
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-ok>' + ik('send') + 'Kirim laporan</button>' });
    var n = 2; m.$('[data-tambah-mat]').onclick = function () { m.$('#baris-mat').insertAdjacentHTML('beforeend', barisMat(n++)); };
    m.$('[data-ok]').onclick = function () {
      var form = m.$('form'), v = A.bacaForm(form), mat = [];
      for (var i = 0; i < n; i++) if (v['m_item' + i]) mat.push({ item: v['m_item' + i], jumlah: v['m_jml' + i], satuan: v['m_sat' + i] });
      UI.kerja(this, function () { return API.tulis('harian.simpan', { proyekId: v.proyekId, unitKode: v.unitKode, tenagaKerja: v.tenagaKerja, estimasi: v.estimasi, realisasi: v.realisasi, material: mat, target: v.target, tglSelesai: v.tglSelesai, catatan: v.catatan, foto: v.foto }); }, { form: form })
        .then(function (r) { m.tutup(); UI.toast(r.message || 'Laporan terkirim.', r.data && r.data.selisih && r.data.selisih.length ? 'warn' : 'ok'); MR.Router.muatUlang(); }, function () { });
    };
  }
})(window, document);
