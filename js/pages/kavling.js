/* ALFI KHEIR PROPERTY — js/pages/kavling.js  (peta kavling: mode Penjualan & Pembangunan) */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var BAWAAN = { tersedia: '#22C55E', booking: '#FACC15', akad: '#3B82F6', bangun: '#F97316', selesai: '#9CA3AF', nonjual: '#374151', belum: '#E5E7EB' };
  function warna(k) { var t = (A.identitas && A.identitas.tema && A.identitas.tema.kavling) || {}; return t[k] || BAWAAN[k]; }
  function teksUntuk(hex) { var h = String(hex).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255; var f = function (c) { return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; var L = .2126 * f(r) + .7152 * f(g) + .0722 * f(b); return L > .32 ? '#1F2937' : '#FFFFFF'; }
  A.teksUntuk = teksUntuk;
  function kategori(u, mode) {
    if (u.khusus) return 'nonjual';
    if (mode === 'jual') return u.jual === 'TERSEDIA' ? 'tersedia' : u.jual === 'AKAD' ? 'akad' : 'booking';
    return u.bangun === 'SEDANG' ? 'bangun' : !u.bangun || u.bangun === 'BELUM' ? 'belum' : 'selesai';
  }
  var LABEL = { jual: [['tersedia', 'Tersedia'], ['booking', 'Booking / proses'], ['akad', 'Sudah akad'], ['nonjual', 'Non-jual']], bangun: [['belum', 'Belum dibangun'], ['bangun', 'Sedang dibangun'], ['selesai', 'Selesai / 100%'], ['nonjual', 'Non-jual']] };

  MR.Router.daftar('kavling', {
    kerangka: 'kartu',
    render: function (ctx) {
      var st = ctx.st; st.mode = st.mode || MR.Pref.ambil('kavling_mode', 'jual'); if (ctx.q.p) st.proyek = ctx.q.p; st.cari = st.cari || '';
      return API.baca('kavling.peta', st.proyek ? { proyekId: st.proyek } : {}).then(function (d) {
        if (ctx.basi()) return;
        st.proyek = d.proyekId;
        var semua = []; d.blok.forEach(function (b) { b.unit.forEach(function (u) { u.blok = b.blok; semua.push(u); }); });
        var hit = {}; semua.forEach(function (u) { var k = kategori(u, st.mode); hit[k] = (hit[k] || 0) + 1; });
        var p = d.proyek.filter(function (x) { return x.id === d.proyekId; })[0] || {}, pr = A.proyek(d.proyekId) || {};
        var h = A.kepala({ judul: 'Peta Kavling', sub: e(p.nama || '') + ' · ' + semua.length + ' kavling · ' + e(pr.Lokasi || ''), aksi: A.segmen('mode', [['jual', 'Penjualan'], ['bangun', 'Pembangunan']], st.mode) });
        h += '<div class="baris bungkus" style="gap:8px;margin-bottom:16px">' + d.proyek.map(function (x) { return '<a class="chip ' + (x.id === d.proyekId ? 'gelap' : 'garis') + '" style="height:34px;padding:0 14px;text-decoration:none" href="#/kavling?p=' + e(x.id) + '">' + e(x.kode) + ' · ' + e(x.nama.replace(/^AKP \d+ /, '')) + ' <span class="redup-2">' + x.jumlah + '</span></a>'; }).join('') + '</div>';
        h += '<div class="kartu pad-s" style="margin-bottom:16px"><div class="baris rata bungkus" style="gap:12px"><div class="legenda">' + LABEL[st.mode].map(function (l) { return '<span class="it"><i class="kot" style="background:' + warna(l[0]) + '"></i>' + l[1] + ' <b class="num">' + (hit[l[0]] || 0) + '</b></span>'; }).join('') +
          (st.mode === 'bangun' ? '<span class="it"><i class="kot" style="background:#fff;box-shadow:inset 0 0 0 2px var(--bahaya)"></i>Terlambat</span><span class="it">' + ik('cekbulat', 'kecil') + 'Siap serah terima</span>' : '<span class="it"><i class="kot" style="background:#fff;box-shadow:inset 0 0 0 2px var(--teks-3);transform:rotate(45deg) scale(.7)"></i>Hook/sudut</span><span class="it">' + ik('cekbulat', 'kecil') + 'Siap serah terima</span>') + '</div>' +
          '<div class="inp-ikon" style="width:min(280px,100%)">' + ik('search') + '<input class="inp" data-f="q" style="height:40px" placeholder="Sorot kode/konsumen…" value="' + e(st.cari) + '"></div></div></div>';
        h += '<div class="grid g2">' + d.blok.map(function (b, i) {
          return '<section class="kartu blok-kav stag" style="--i:' + i + '" aria-label="Blok ' + e(b.blok) + '"><div class="baris rata"><div class="baris"><span class="huruf">' + e(b.blok) + '</span><div class="tumpuk" style="gap:0"><b style="font:700 15px var(--f-judul)">Blok ' + e(b.blok) + '</b><span class="redup kecil">' + b.unit.length + ' kavling · tipe ' + e(b.tipe || '') + '</span></div></div>' +
            '<div class="baris" style="gap:6px">' + (st.mode === 'jual' ? A.chip(b.hitung.tersedia + ' tersedia', 'ok kecil') + A.chip(b.hitung.akad + ' akad', 'info kecil') : A.chip(b.hitung.sedang + ' dibangun', 'warn kecil') + A.chip(b.hitung.selesai + ' selesai', 'garis kecil')) + '</div></div>' +
            '<div class="petak-grid">' + b.unit.map(function (u) {
              var k = kategori(u, st.mode), c = warna(k), cocok = st.cari && A.cocok(st.cari, u.kode + ' ' + (u.konsumen || ''));
              var judul = u.kode + ' · ' + (st.mode === 'jual' ? ({ tersedia: 'Tersedia', booking: 'Booking/proses', akad: 'Sudah akad', nonjual: 'Non-jual' }[k]) : ({ belum: 'Belum dibangun', bangun: 'Sedang dibangun ' + (u.progres || 0) + '%', selesai: 'Selesai', nonjual: 'Non-jual' }[k])) + (u.konsumen ? ' · ' + u.konsumen : '') + (u.hook ? ' · hook' : '');
              return '<button type="button" class="petak' + (k === 'nonjual' ? ' nonjual' : '') + (cocok ? ' dipilih' : '') + '" style="--c:' + c + (st.mode === 'bangun' && u.terlambat ? ';box-shadow:inset 0 0 0 2px var(--bahaya)' : '') + (st.cari && !cocok ? ';opacity:.35' : '') + '" data-kode="' + e(u.kode) + '" title="' + e(judul) + '" aria-label="' + e(judul) + '">' + e(u.no) +
                (u.hook && st.mode === 'jual' ? '<span class="hook"></span>' : '') +
                (u.bangun === 'SIAP_ST' || (st.mode === 'bangun' && u.bangun === 'LOLOS_QC') ? '<span class="cek-st"><svg viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>' : '') +
                (st.mode === 'bangun' && k === 'bangun' ? '<span class="prog" style="width:' + (u.progres || 0) + '%"></span>' : '') + '</button>';
            }).join('') + '</div></section>';
        }).join('') + '</div>';
        ctx.el.innerHTML = h;
        ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'mode') { st.mode = ev.detail.nilai; MR.Pref.simpan('kavling_mode', st.mode); MR.Router.tampilkan({ diam: true }); } });
        var cariD = A.debounce(function (v) { st.cari = v; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = MR.qs('#isi [data-f=q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 260);
        ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
        ctx.on('click', '.petak', function (t) { detailKavling(t.dataset.kode); });
      });
    }
  });

  function detailKavling(kode) {
    var m = UI.laci({ judul: 'Kavling ' + kode, sub: 'Detail unit, status penjualan & pembangunan', ikon: 'home', isi: '<div class="kerangka" style="height:200px"></div><div class="kerangka" style="height:180px;margin-top:14px"></div>', kaki: '<button type="button" class="btn" data-tutup>Tutup</button>' });
    API.baca('kavling.detail', { kode: kode }).then(function (d) {
      var u = d.unit, t = d.transaksi, k = d.konsumen;
      var h = '<div style="border-radius:14px;overflow:hidden;margin-bottom:16px"><img src="' + e(A.urlBerkas(u.foto)) + '" alt="" style="width:100%;aspect-ratio:16/9;object-fit:cover"></div>' +
        '<div class="baris bungkus" style="gap:8px;margin-bottom:14px">' + A.chip(u.labelJual, u.jual === 'TERSEDIA' ? 'ok' : u.jual === 'AKAD' ? 'info' : 'warn', true) + A.chip(u.labelBangun, u.bangun === 'SEDANG' ? 'tint' : 'garis', true) + (u.hook ? A.chip('Hook', 'garis') : '') + (u.terlambat ? A.chip('Terlambat', 'bahaya napas', true) : '') + '</div>' +
        '<div class="grid g2" style="gap:10px;margin-bottom:16px">' + [['Proyek', d.proyek.nama], ['Tipe', u.tipe + ' · ' + u.segmen], ['Luas tanah / bangunan', u.lt + ' m² / ' + u.lb + ' m²'], ['Harga standar', A.rp(u.harga)], ['Pengawas', u.pengawas || '–'], ['Target selesai', A.tgl(u.target)]].map(function (x) { return '<div class="blok-sub"><div class="redup mini">' + x[0] + '</div><b class="kecil">' + e(x[1]) + '</b></div>'; }).join('') + '</div>';
      if (k) h += '<div class="blok-sub tint" style="margin-bottom:16px"><div class="baris rata"><div class="tumpuk" style="gap:2px"><span class="label-brand">Konsumen</span><b>' + e(k.nama) + '</b><span class="redup kecil">' + e(k.noReg || '') + ' · ' + e(k.marketing || '') + (t ? ' · ' + e(t.statusNama) + ' · ' + e(A.labelJalur(t.jalur)) + (t.bank ? ' ' + e(t.bank) : '') : '') + '</span></div>' + (k.bisaBuka ? '<a class="btn brand kecil" href="#/konsumen/' + e(k.id) + '">Buka' + ik('kanan', 'kecil') + '</a>' : '') + '</div></div>';
      else if (u.jual === 'TERSEDIA' && !u.khusus && A.boleh('konsumen.ubah')) h += '<div class="blok-sub" style="margin-bottom:16px">' + ik('info', 'kecil') + ' Kavling tersedia. Booking dicatat dari profil konsumen (langkah “Booking fee”) — kavling langsung terkunci untuk marketing lain.</div>';
      h += '<div class="baris rata" style="margin-bottom:8px"><b>Progres pembangunan</b><b class="num">' + (u.progres || 0) + '%</b></div>' + A.batang(u.progres, '', 'Progres') +
        '<div class="daftar-cek" style="margin-top:14px">' + (d.tahap || []).map(function (s) { var ok = s.status === 'TERVERIFIKASI'; return '<div class="baris kecil" style="gap:10px"><span class="ubin-ikon ' + (ok ? 'hijau' : s.status === 'MENUNGGU' ? 'tint' : s.status === 'DITOLAK' ? 'merah' : '') + '" style="width:28px;height:28px;border-radius:8px">' + ik(ok ? 'cek' : s.status === 'MENUNGGU' ? 'clock' : s.status === 'DITOLAK' ? 'x' : 'more', 'kecil') + '</span><span class="tumbuh">' + s.urut + '. ' + e(s.nama) + '</span><span class="redup">' + s.bobot + '%</span></div>'; }).join('') + '</div>';
      if (d.foto && d.foto.length) h += '<div class="label-atas" style="margin:18px 0 8px">Foto progres terbaru</div><div class="galeri">' + d.foto.map(function (f) { return '<button type="button" class="foto-kartu" style="border:0;padding:0;cursor:zoom-in" data-foto="' + e(f.id) + '"' + A.tandaFoto(f, 'foto') + '><img src="' + e(f.demo || A.FOTO_KOSONG) + '" alt="Foto tahap ' + f.urut + '" loading="lazy"><span class="wm">T' + f.urut + ' · ' + A.waktu(f.waktu) + (f.luar ? ' · <b>LUAR RADIUS</b>' : '') + '</span></button>'; }).join('') + '</div>';
      m.isi.innerHTML = h; MR.pasangEfek(m.isi); A.fotoMalas(m.isi);
      m.kaki.innerHTML = '<button type="button" class="btn" data-tutup>Tutup</button>' + (A.boleh('bangun.lihat') ? '<a class="btn brand" href="#/pembangunan/' + e(u.kode) + '">' + ik('hammer') + 'Pembangunan</a>' : '');
      m.on('click', '[data-foto]', function (b) { A.lihatBerkas({ id: b.dataset.foto, sumber: 'foto', judul: 'Foto progres ' + kode }); });
    }, function (er) { m.isi.innerHTML = UI.kosong('Gagal memuat', er.message); });
  }
  A.detailKavling = detailKavling;
})(window, document);
