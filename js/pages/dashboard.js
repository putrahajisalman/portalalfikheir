/* ALFI KHEIR PROPERTY — js/pages/dashboard.js  (dashboard per peran) */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon;
  var LINK = { akad: 'konsumen?status=10', berkas: 'konsumen?status=6', bank: 'pipeline', sp3k: 'konsumen?status=8', bangun100: 'pembangunan?f=100', bangunJalan: 'pembangunan?f=SEDANG', masuk: 'keuangan', keluar: 'keuangan?jenis=KELUAR', piutang: 'keuangan?tab=piutang', laba: 'statistik?tab=keuangan', prospek: 'konsumen?status=1', booking: 'konsumen?status=3', menunggu: 'verifikasi-progres', ditolak: 'pembangunan?f=DITOLAK', DIAJUKAN: 'pembelian', DISETUJUI: 'pembelian', DIBELI: 'pembelian', DITERIMA: 'pembelian' };
  var IKON = { akad: 'filecek', berkas: 'clipboard', bank: 'building', sp3k: 'stamp', bangun100: 'home', bangunJalan: 'hammer', masuk: 'masuk', keluar: 'keluar', piutang: 'clock', laba: 'trend', prospek: 'users', booking: 'key', menunggu: 'camera', ditolak: 'xbulat', DIAJUKAN: 'clipboard', DISETUJUI: 'cek', DIBELI: 'cart', DITERIMA: 'truck' };
  function salam() { var h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; }

  MR.Router.daftar('dashboard', {
    kerangka: 'dashboard',
    render: function (ctx) {
      var st = ctx.st; st.periode = st.periode || 'bulan'; st.proyekId = st.proyekId || '';
      return API.baca('dashboard.data', { periode: st.periode, proyekId: st.proyekId }).then(function (d) {
        if (ctx.basi()) return;
        var u = A.boot.user, proyek = A.boot.proyek || [];
        var aksi = A.segmen('periode', [['hari', 'Hari'], ['minggu', 'Minggu'], ['bulan', 'Bulan'], ['tahun', 'Tahun']], st.periode, { terang: true }) +
          (proyek.length > 1 ? '<select class="inp" data-proyek style="height:42px;width:auto;min-width:170px" aria-label="Filter proyek"><option value="">Semua proyek</option>' + proyek.map(function (p) { return '<option value="' + e(p.ID) + '"' + (p.ID === st.proyekId ? ' selected' : '') + '>' + e(p.Nama) + '</option>'; }).join('') + '</select>' : '');
        var kartu = (d.kartu || []).map(function (k) { k.link = LINK[k.id]; k.ikon = IKON[k.id]; return k; });
        var kol = kartu.length >= 9 ? 'g5' : kartu.length === 6 ? 'g3' : 'g4';
        var h = A.kepala({ label: A.tglP(A.hariIni()), judul: salam() + ', ' + u.nama.split(' ')[0], sub: 'Ringkasan ' + ({ hari: 'hari ini', minggu: 'minggu ini', bulan: 'bulan ini', tahun: 'tahun ini' }[st.periode]) + ' · ' + e(u.peranLabel) + (d.integritas ? ' · ' + (d.integritas.ok ? '<span class="chip ok kecil">' + ik('shield', 'kecil') + 'Audit log utuh</span>' : '<a class="chip bahaya kecil napas" href="#/panel/audit">' + ik('alert', 'kecil') + 'Integritas terganggu</a>') : ''), aksi: aksi });
        h += '<div class="grid ' + kol + ' kpi-2">' + kartu.map(A.kpi).join('') + '</div>';
        var tindakan = '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Perlu Tindakan</h2><div class="sub">Diurutkan dari yang paling mendesak</div></div>' + (d.tindakan && d.tindakan.length ? '<span class="lencana napas">' + d.tindakan.reduce(function (a, t) { return a + (Number(t.jumlah) || 0); }, 0) + '</span>' : '') + '</div>' + A.tindakan(d.tindakan) + '</div>';
        var tren = '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Tren 6 Bulan</h2><div class="sub">Prospek masuk, SP3K terbit, dan akad per bulan</div></div><button type="button" class="btn hantu kecil" data-a="tabelTren">' + ik('list', 'kecil') + 'Tabel</button></div><div id="g-tren"></div></div>';
        var corong = d.funnel ? '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Corong Penjualan</h2><div class="sub">Konversi dari prospek hingga serah terima</div></div></div>' + A.G.corong(d.funnel) + '</div>' : '';
        var lb = d.leaderboard && d.leaderboard.length ? '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Leaderboard</h2><div class="sub">Akad bulan ini</div></div><a class="btn hantu kecil" href="#/leaderboard">Semua' + ik('kanan', 'kecil') + '</a></div><div class="tumpuk" style="gap:12px">' +
          d.leaderboard.slice(0, 5).map(function (m, i) { return '<div class="baris stag" style="--i:' + i + '"><span class="kode" style="min-width:28px;justify-content:center">' + (i + 1) + '</span>' + A.avatar(m.nama, m.foto, 'kecil') + '<span class="tumbuh tumpuk" style="gap:0"><b class="potong kecil" style="font-size:13.5px">' + e(m.nama) + '</b><small class="redup mini">' + e(m.tipe) + ' · konversi ' + A.angka(m.konversi, 1) + '%</small></span><b class="num">' + m.akad + '</b></div>'; }).join('') + '</div></div>' : '';
        var bank = d.bank && d.bank.length ? '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Kuota Bank</h2><div class="sub">Pengajuan KPR tahun berjalan</div></div></div><div class="tumpuk" style="gap:14px">' + d.bank.map(function (b) { return '<div class="tumpuk" style="gap:6px"><div class="baris rata kecil"><b>' + e(b.bank) + '</b><span class="redup num">' + b.terpakai + ' / ' + (b.kuota || '∞') + '</span></div>' + A.batang(b.persen, b.persen >= 90 ? '' : 'oranye', b.bank) + '</div>'; }).join('') + '</div></div>' : '';
        var kanan = lb + bank;
        h += '<div class="grid ' + (kanan ? 'g-dash' : 'g-2-1') + '" style="margin-top:18px">' + (kanan ? '<div class="kol-kiri tumpuk lega">' + tindakan + '</div><div class="tumpuk lega">' + tren + corong + '</div><div class="tumpuk lega">' + kanan + '</div>' : '<div class="tumpuk lega">' + tren + corong + '</div><div class="tumpuk lega">' + tindakan + '</div>') + '</div>';
        if (d.proyek && d.proyek.length) h += '<div class="kartu-kepala" style="margin:26px 0 14px"><div><h2 style="font-size:18px">Proyek Perumahan</h2><div class="sub">Stok, penjualan, dan progres fisik rata-rata</div></div><a class="btn hantu kecil" href="#/kavling">Peta kavling' + ik('kanan', 'kecil') + '</a></div><div class="grid g4">' + d.proyek.map(function (p, i) {
          return '<a class="kartu klik sorot stag" style="--i:' + i + ';overflow:hidden;text-decoration:none;color:var(--teks)" href="#/kavling?p=' + e(p.id) + '"><div style="aspect-ratio:16/9;overflow:hidden;background:var(--surface-sub)"><img src="' + e(A.urlBerkas(p.foto)) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"></div><div style="padding:16px 18px"><div class="baris rata"><span class="kode">' + e(p.kode) + '</span>' + A.chip(p.tipe, p.tipe === 'Subsidi' ? 'info kecil' : 'tint kecil') + '</div><h3 style="margin:10px 0 2px" class="potong">' + e(p.nama) + '</h3><div class="redup kecil potong">' + ik('pin', 'kecil') + ' ' + e(p.lokasi) + '</div>' +
            '<div class="grid g3" style="gap:8px;margin:14px 0 12px;text-align:center"><div class="blok-sub" style="padding:8px"><b class="num">' + p.total + '</b><div class="mini redup">Unit</div></div><div class="blok-sub" style="padding:8px"><b class="num">' + p.terjual + '</b><div class="mini redup">Terjual</div></div><div class="blok-sub" style="padding:8px"><b class="num">' + p.stok + '</b><div class="mini redup">Stok</div></div></div>' +
            '<div class="baris rata kecil" style="margin-bottom:6px"><span class="redup">Progres fisik</span><b>' + p.progres + '%</b></div>' + A.batang(p.progres, '', 'Progres ' + p.nama) + '</div></a>';
        }).join('') + '</div>';
        ctx.el.innerHTML = h;
        var g = d.grafik;
        ctx.grafik(function () { if (g) A.G.batang(ctx.el.querySelector('#g-tren'), { judul: 'Tren 6 bulan', label: g.bulan.map(A.bulanPendek), labelLengkap: g.bulan.map(function (b) { return A.bulan(b, true); }), seri: [{ nama: 'Prospek', data: g.prospek }, { nama: 'SP3K', data: g.sp3k }, { nama: 'Akad', data: g.akad }], tinggi: 250 }); });
        ctx.on('segmen', '[data-segmen="periode"]', function () { });
        ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'periode') { st.periode = ev.detail.nilai; MR.Router.muatUlang(); } });
        var sp = ctx.el.querySelector('[data-proyek]'); if (sp) sp.onchange = function () { st.proyekId = sp.value; MR.Router.muatUlang(); };
        ctx.on('click', '[data-link]', function (t) { location.hash = '#/' + t.dataset.link; });
        ctx.on('keydown', '[data-link]', function (t, ev) { if (ev.key === 'Enter') location.hash = '#/' + t.dataset.link; });
        ctx.aksi({ tabelTren: function () { MR.UI.modal({ judul: 'Tren 6 Bulan', lebar: true, isi: A.G.tabelData({ label: g.bulan.map(A.bulanPendek), labelLengkap: g.bulan.map(function (b) { return A.bulan(b, true); }), seri: [{ nama: 'Prospek', data: g.prospek }, { nama: 'SP3K', data: g.sp3k }, { nama: 'Akad', data: g.akad }] }) }); } });
      });
    }
  });
})(window, document);
