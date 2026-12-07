/* ALFI KHEIR PROPERTY — js/pages/analitik.js  (statistik, leaderboard, laporan Excel/PDF) */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var TAB = { konsumen: 'Konsumen', penjualan: 'Penjualan', pembangunan: 'Pembangunan', keuangan: 'Keuangan', marketing: 'Marketing', bank: 'Bank' };
  function kartuGrafik(id, judul, sub, kanan) { return '<div class="kartu pad"><div class="kartu-kepala"><div><h2>' + e(judul) + '</h2>' + (sub ? '<div class="sub">' + e(sub) + '</div>' : '') + '</div>' + (kanan || '<button type="button" class="btn hantu kecil" data-tabel="' + id + '">' + ik('list', 'kecil') + 'Tabel</button>') + '</div><div id="' + id + '"></div></div>'; }
  function kpiMini(daftar) { return '<div class="grid g' + Math.min(5, daftar.length) + ' kpi-2" style="margin-bottom:18px">' + daftar.map(function (k, i) { return '<div class="kartu kpi ringkas stag" style="--i:' + i + '">' + A.ubin(k[2] || 'chart', k[3] || 'tint') + '<div class="tumpuk" style="gap:2px;min-width:0"><span class="redup kecil">' + e(k[0]) + '</span><span class="kpi-value" style="font-size:22px" data-odo="' + (Number(k[1]) || 0) + '" data-fmt="' + (k[4] || 'angka') + '">' + (k[4] === 'rp' ? A.rpS(k[1]) : A.angka(k[1])) + '</span></div></div>'; }).join('') + '</div>'; }

  /* =================== STATISTIK =================== */
  MR.Router.daftar('statistik', {
    kerangka: 'dashboard',
    render: function (ctx) {
      var izin = String(A.izin('statistik') || '').split(',').filter(Boolean), st = ctx.st;
      if (ctx.q.tab && izin.indexOf(ctx.q.tab) > -1 && st.awal !== ctx.q.tab) { st.awal = ctx.q.tab; st.tab = ctx.q.tab; }
      st.tab = izin.indexOf(st.tab) > -1 ? st.tab : izin[0]; st.proyek = st.proyek || '';
      if (!st.tab) throw API.Galat('Peran Anda tidak memiliki akses statistik.', 'FORBIDDEN');
      return API.baca('statistik.data', { tab: st.tab, proyekId: st.proyek }).then(function (d) {
        if (ctx.basi()) return;
        var lb = d.bulan.map(A.bulanPendek), ll = d.bulan.map(function (b) { return A.bulan(b, true); }), tabel = {};
        var h = A.kepala({ judul: 'Statistik', sub: 'Analitik 6–12 bulan terakhir · semua angka dihitung server dari data tercatat', aksi: ((A.boot.proyek || []).length > 1 ? A.selFilter('proyek', 'Semua proyek', (A.boot.proyek || []).map(function (p) { return [p.ID, p.Nama]; }), st.proyek) : '') });
        h += '<div style="margin-bottom:18px" class="gulir-x">' + A.segmen('tab', izin.map(function (t) { return [t, TAB[t] || t]; }), st.tab, { terang: true }) + '</div>';
        var tampil = [];
        if (d.tab === 'konsumen') {
          var tot = function (a) { return (a || []).reduce(function (x, y) { return x + (Number(y) || 0); }, 0); };
          h += kpiMini([['Konsumen baru', tot(d.perBulan.baru), 'users'], ['Booking', tot(d.perBulan.booking), 'key'], ['Berkas lengkap', tot(d.perBulan.berkas), 'clipboard'], ['Akad', tot(d.perBulan.akad), 'filecek', 'brand'], ['Pencairan KPR', tot(d.pencairan), 'rupiah', 'tint', 'rp']]);
          h += '<div class="grid g-3-2">' + kartuGrafik('g1', 'Milestone per bulan', 'Konsumen baru, booking, berkas lengkap, dan akad') + kartuGrafik('g2', 'Sumber konsumen', 'Dari mana prospek datang', ' ') + '</div><div class="grid g2" style="margin-top:18px">' + kartuGrafik('g3', 'Corong konversi', 'Prospek hingga akad', ' ') + kartuGrafik('g4', 'Subsidi vs komersial', 'Booking per segmen') + '</div>' +
            '<div class="kartu pad" style="margin-top:18px"><h2 style="margin-bottom:4px">Rekap bulanan</h2><p class="redup kecil" style="margin-bottom:14px">Konversi kohort = dari konsumen yang booking pada bulan itu, persentase yang sudah akad hingga hari ini.</p>' + A.tabel({ baris: d.tabel, semua: true, kolom: [{ l: 'Bulan', utama: true, f: function (x) { return '<b>' + A.bulan(x.bulan, true) + '</b>'; } }, { l: 'Booking', kelas: 'angka', k: 'booking' }, { l: 'Berkas', kelas: 'angka', k: 'berkas' }, { l: 'SP3K', kelas: 'angka', k: 'sp3k' }, { l: 'Akad', kelas: 'angka', k: 'akad' }, { l: 'Pencairan', kelas: 'angka', f: function (x) { return A.rp(x.cair); } }, { l: 'Konversi kohort', kelas: 'angka', f: function (x) { return A.angka(x.konversi, 1) + '%'; } }] }) + '</div>';
          tabel.g1 = { label: lb, labelLengkap: ll, seri: [{ nama: 'Baru', data: d.perBulan.baru }, { nama: 'Booking', data: d.perBulan.booking }, { nama: 'Berkas', data: d.perBulan.berkas }, { nama: 'Akad', data: d.perBulan.akad }] };
          tabel.g4 = { label: lb, labelLengkap: ll, seri: [{ nama: 'Subsidi', data: d.segmen.subsidi }, { nama: 'Komersial', data: d.segmen.komersial }] };
          tampil.push(function () { A.G.batang(ctx.el.querySelector('#g1'), Object.assign({ tinggi: 260 }, tabel.g1)); A.G.donat(ctx.el.querySelector('#g2'), { data: d.sumber.map(function (s) { return { label: s.label, nilai: s.nilai }; }), tengah: { nilai: tot(d.sumber.map(function (s) { return s.nilai; })), label: 'konsumen' } }); ctx.el.querySelector('#g3').innerHTML = A.G.corong(d.funnel); A.G.batang(ctx.el.querySelector('#g4'), Object.assign({ tinggi: 220, tumpuk: true }, tabel.g4)); });
        } else if (d.tab === 'penjualan') {
          var r = d.ringkas;
          h += kpiMini([['Total unit', r.total, 'home'], ['Tersedia', r.tersedia, 'key', 'hijau'], ['Booking/proses', r.booking, 'clock'], ['Sudah akad', r.akad, 'filecek', 'brand'], ['Batal', r.batal, 'xbulat', 'merah']]);
          h += '<div class="grid g-3-2">' + kartuGrafik('g1', 'Booking, akad & batal per bulan', '') + '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Per proyek</h2><div class="sub">Terjual dari total kavling</div></div></div><div class="tumpuk" style="gap:16px">' + d.perProyek.map(function (p) { var pr = p.total ? Math.round(p.terjual * 100 / p.total) : 0; return '<div><div class="baris rata kecil"><b>' + e(p.nama) + '</b><span class="num">' + p.terjual + '/' + p.total + '</span></div><div class="redup mini" style="margin:3px 0 6px">Akad ' + p.akad + ' · stok ' + p.stok + ' · ' + e(p.tipe) + '</div>' + A.batang(pr, 'oranye', p.nama) + '</div>'; }).join('') + '</div></div></div>';
          tabel.g1 = { label: lb, labelLengkap: ll, seri: [{ nama: 'Booking', data: d.perBulan.booking }, { nama: 'Akad', data: d.perBulan.akad }, { nama: 'Batal', data: d.perBulan.batal }] };
          tampil.push(function () { A.G.batang(ctx.el.querySelector('#g1'), Object.assign({ tinggi: 260 }, tabel.g1)); });
        } else if (d.tab === 'pembangunan') {
          var b = d.ringkas;
          h += kpiMini([['Sedang dibangun', b.sedang, 'hammer'], ['Progres ≥ 50%', b.p50, 'chart'], ['Progres 100%', b.p100, 'home', 'hijau'], ['Lolos QC', b.lolosQc, 'clipboard', 'brand'], ['Terlambat', b.terlambat, 'timer', 'merah']]);
          h += '<div class="grid g2">' + kartuGrafik('g1', 'Tahap terverifikasi per bulan', 'Jumlah verifikasi Direktur') + kartuGrafik('g2', 'Penyelesaian per tahap', 'Unit yang sudah menyelesaikan tiap tahap', ' ') + '</div><div class="kartu pad-s" style="margin-top:18px">' + ik('clock', 'kecil') + ' Rata-rata durasi pembangunan unit selesai: <b>' + A.angka(b.rataDurasi) + ' hari</b> · belum dibangun ' + b.belum + ' unit · siap serah terima ' + b.siapSt + ' unit</div>';
          tabel.g1 = { label: lb, labelLengkap: ll, seri: [{ nama: 'Verifikasi', data: d.verifikasiBulanan }] };
          tampil.push(function () { A.G.batang(ctx.el.querySelector('#g1'), Object.assign({ tinggi: 250 }, tabel.g1)); A.G.hbatang(ctx.el.querySelector('#g2'), { data: d.perTahap.map(function (t) { return { label: t.nama, nilai: t.selesai }; }) }); });
        } else if (d.tab === 'keuangan') {
          var k = d.ringkas;
          h += kpiMini([['Pemasukan', k.masuk, 'masuk', 'hijau', 'rp'], ['Pengeluaran', k.keluar, 'keluar', 'tint', 'rp'], ['Keuntungan', k.laba, 'trend', 'brand', 'rp'], ['Piutang', k.piutang, 'clock', 'tint', 'rp'], ['Hutang', k.hutang, 'box', 'tint', 'rp']]);
          h += '<div class="grid g-3-2">' + kartuGrafik('g1', 'Pemasukan & pengeluaran', 'Disetujui per bulan') + kartuGrafik('g2', 'Komposisi pengeluaran', 'Per kategori', ' ') + '</div><div class="grid g2" style="margin-top:18px">' + kartuGrafik('g3', 'Laba bersih per bulan', 'Nilai negatif = pengeluaran lebih besar') +
            '<div class="kartu pad"><h2 style="margin-bottom:14px">Per proyek</h2>' + A.tabel({ baris: d.perProyek, semua: true, kolom: [{ l: 'Proyek', utama: true, k: 'proyek' }, { l: 'Masuk', kelas: 'angka', f: function (x) { return A.rpS(x.masuk); } }, { l: 'Keluar', kelas: 'angka', f: function (x) { return A.rpS(x.keluar); } }, { l: 'Laba', kelas: 'angka', f: function (x) { return '<b style="color:' + (x.laba < 0 ? 'var(--bahaya-teks)' : 'var(--ok-teks)') + '">' + A.rpS(x.laba) + '</b>'; } }] }) + '</div></div>';
          tabel.g1 = { label: lb, labelLengkap: ll, seri: [{ nama: 'Pemasukan', data: d.seri.masuk }, { nama: 'Pengeluaran', data: d.seri.keluar }], fmt: 'rp' };
          tabel.g3 = { label: lb, labelLengkap: ll, seri: [{ nama: 'Laba bersih', data: d.seri.laba }], fmt: 'rp' };
          tampil.push(function () { A.G.garis(ctx.el.querySelector('#g1'), Object.assign({ tinggi: 260 }, tabel.g1)); A.G.donat(ctx.el.querySelector('#g2'), { data: d.kategoriKeluar.map(function (x) { return { label: x.label, nilai: x.nilai }; }), fmt: 'rp' }); A.G.batang(ctx.el.querySelector('#g3'), Object.assign({ tinggi: 230 }, tabel.g3)); });
        } else if (d.tab === 'marketing') {
          h += '<div class="kartu pad">' + tabelLeaderboard(d.leaderboard) + '</div>';
        } else if (d.tab === 'bank') {
          h += '<div class="grid g-3-2">' + kartuGrafik('g1', 'Pengajuan vs SP3K per bank', 'Tahun berjalan') + '<div class="kartu pad"><h2 style="margin-bottom:14px">Kecepatan bank</h2>' + A.tabel({ baris: d.bank, semua: true, kolom: [{ l: 'Bank', utama: true, f: function (x) { return '<b>' + e(x.bank) + '</b>'; } }, { l: 'Diajukan', kelas: 'angka', k: 'diajukan' }, { l: 'SP3K', kelas: 'angka', k: 'sp3k' }, { l: 'Rata-rata', kelas: 'angka', f: function (x) { return A.angka(x.rataHari, 1) + ' hr'; } }, { l: 'Ditolak', kelas: 'angka', k: 'tolak' }] }) + '</div></div>';
          tabel.g1 = { label: d.bank.map(function (x) { return x.bank.replace('Konvensional', 'Konv.'); }), labelLengkap: d.bank.map(function (x) { return x.bank; }), seri: [{ nama: 'Diajukan', data: d.bank.map(function (x) { return x.diajukan; }) }, { nama: 'SP3K', data: d.bank.map(function (x) { return x.sp3k; }) }], judulLabel: 'Bank' };
          tampil.push(function () { A.G.batang(ctx.el.querySelector('#g1'), Object.assign({ tinggi: 260 }, tabel.g1)); });
        }
        ctx.el.innerHTML = h;
        tampil.forEach(function (fn) { ctx.grafik(fn); });
        ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'tab') { st.tab = ev.detail.nilai; MR.Router.muatUlang(); } });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; MR.Router.muatUlang(); });
        ctx.on('click', '[data-tabel]', function (b) { var t = tabel[b.dataset.tabel]; if (t) UI.modal({ judul: 'Data grafik', lebar: true, isi: A.G.tabelData(t) }); });
      });
    }
  });
  function tabelLeaderboard(daftar, sayaId) {
    return A.tabel({ baris: daftar || [], semua: true, kosong: 'Belum ada data marketing', attr: function (m) { return m.id === sayaId ? 'style="background:var(--tint-2)"' : ''; }, kolom: [
      { l: '#', f: function (m) { return '<span class="kode" style="min-width:30px;justify-content:center">' + m.peringkat + '</span>'; } },
      { l: 'Marketing', utama: true, f: function (m) { return '<div class="baris">' + A.avatar(m.nama, m.foto, 'kecil') + '<div class="tumpuk" style="gap:0"><b>' + e(m.nama) + '</b><span class="redup mini">' + e(m.tipe) + '</span></div></div>'; } },
      { l: 'Prospek', kelas: 'angka', k: 'prospek' }, { l: 'Booking', kelas: 'angka', k: 'booking' }, { l: 'Berkas', kelas: 'angka', k: 'berkas' }, { l: 'Akad', kelas: 'angka', f: function (m) { return '<b>' + m.akad + '</b>'; } },
      { l: 'Konversi', kelas: 'angka', f: function (m) { return A.angka(m.konversi, 1) + '%'; } }, { l: 'Rata hari', kelas: 'angka', f: function (m) { return A.angka(m.rataHari, 1); } },
      { l: 'Disiplin catat', f: function (m) { return A.chip(m.tingkatTerlambat + ' · ' + m.terlambatCatat + '/' + m.catatan, m.tingkatTerlambat === 'Rendah' ? 'ok kecil' : m.tingkatTerlambat === 'Sedang' ? 'warn kecil' : 'bahaya kecil'); } }
    ] });
  }

  /* =================== LEADERBOARD =================== */
  MR.Router.daftar('leaderboard', {
    kerangka: 'kartu',
    render: function (ctx) {
      return API.baca('leaderboard.data', {}).then(function (d) {
        if (ctx.basi()) return;
        var top = d.daftar.slice(0, 3), urutan = [top[1], top[0], top[2]], kelas = ['', 'emas', ''];
        var h = A.kepala({ judul: 'Leaderboard Marketing', sub: 'Peringkat berdasarkan akad periode ' + A.tglP(d.periode.dari) + ' – ' + A.tglP(d.periode.sampai) + ' · disiplin pencatatan ikut ditampilkan' });
        h += '<div class="podium" style="margin-bottom:22px">' + urutan.map(function (m, i) {
          if (!m) return '<div></div>';
          return '<div class="kartu sorot stag ' + kelas[i] + '" style="--i:' + i + '"><span class="chip ' + (i === 1 ? 'brand' : 'garis') + '">' + ik(i === 1 ? 'trophy' : 'star', 'kecil') + ' Peringkat ' + m.peringkat + '</span>' + A.avatar(m.nama, m.foto) + '<h3>' + e(m.nama) + '</h3><div class="redup kecil">' + e(m.tipe) + '</div>' +
            '<div class="kpi-value" style="font-size:34px;margin-top:10px" data-odo="' + m.akad + '">' + m.akad + '</div><div class="redup kecil">akad · konversi ' + A.angka(m.konversi, 1) + '%</div></div>';
        }).join('') + '</div>';
        h += '<div class="grid g-2-1"><div class="kartu pad"><h2 style="margin-bottom:14px">Semua marketing</h2>' + tabelLeaderboard(d.daftar, A.boot.user.marketingId) + '</div>' + '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Akad perusahaan</h2><div class="sub">Target ' + (d.target || 0) + ' akad / bulan</div></div></div><div id="g-akad"></div></div></div>';
        ctx.el.innerHTML = h;
        var ab = d.akadBulanan;
        ctx.grafik(function () { A.G.batang(ctx.el.querySelector('#g-akad'), { label: ab.bulan.map(A.bulanPendek), labelLengkap: ab.bulan.map(function (b) { return A.bulan(b, true); }), seri: [{ nama: 'Akad', data: ab.nilai }], tinggi: 230 }); });
      });
    }
  });

  /* =================== LAPORAN =================== */
  MR.Router.daftar('laporan', {
    kerangka: 'kartu',
    render: function (ctx) {
      var st = ctx.st; if (ctx.q.jenis && st.awal !== ctx.q.jenis) { st.awal = ctx.q.jenis; st.jenis = ctx.q.jenis; }
      st.dari = st.dari || A.hariIni().slice(0, 8) + '01'; st.sampai = st.sampai || A.hariIni(); st.proyek = st.proyek || '';
      return Promise.all([API.baca('laporan.jenis', {}), API.baca('laporan.riwayat', {})]).then(function (h0) {
        if (ctx.basi()) return;
        var jenis = h0[0] || [], riwayat = h0[1] || [];
        if (!st.jenis || !jenis.some(function (j) { return j.kode === st.jenis; })) st.jenis = jenis[0] && jenis[0].kode;
        var ikonJ = { KONSUMEN: 'users', MARKETING: 'trophy', BERKAS: 'clipboard', SP3K_AKAD: 'stamp', PEMBANGUNAN: 'hammer', RUMAH100: 'home', PENGELUARAN: 'keluar', PEMBELIAN: 'cart', KAS: 'wallet', LABA_RUGI: 'trend', KINERJA: 'chart', STOK: 'map' };
        var h = A.kepala({ judul: 'Laporan', sub: 'Excel & PDF dibuat server, bernomor unik (LAP-…), dan setiap unduhan tercatat. Pilih jenis, periode, lalu pratinjau sebelum mengunduh.' });
        h += '<div class="grid g-1-2"><div class="tumpuk" style="gap:10px">' + jenis.map(function (j, i) { return '<button type="button" class="kartu pad-s klik stag baris" style="--i:' + Math.min(i, 8) + ';text-align:left;border:1px solid ' + (j.kode === st.jenis ? 'var(--brand-orange)' : 'var(--border-subtle)') + ';' + (j.kode === st.jenis ? 'background:var(--tint-2)' : '') + '" data-jenis="' + e(j.kode) + '">' + A.ubin(ikonJ[j.kode] || 'file', j.kode === st.jenis ? 'brand' : 'tint') + '<span class="tumpuk" style="gap:1px;min-width:0"><b style="font-size:14px">' + e(j.nama) + '</b><span class="redup mini">' + e(j.ket) + '</span></span></button>'; }).join('') + '</div>' +
          '<div class="tumpuk lega" style="min-width:0"><div class="kartu pad"><div class="form">' + A.fld({ k: 'dari', l: 'Dari', tipe: 'tgl', nilai: st.dari, lebar: 'l2' }) + A.fld({ k: 'sampai', l: 'Sampai', tipe: 'tgl', nilai: st.sampai, lebar: 'l2' }) + A.fld({ k: 'proyek', l: 'Proyek', tipe: 'pilih', ph: 'Semua proyek', opsi: (A.boot.proyek || []).map(function (p) { return [p.ID, p.Nama]; }), nilai: st.proyek, lebar: 'l2' }) + '</div>' +
          '<div class="baris bungkus" style="gap:10px;margin-top:16px"><button type="button" class="btn" data-a="pratinjau">' + ik('eye') + 'Pratinjau</button><button type="button" class="btn gelap" data-a="xlsx">' + ik('download') + 'Unduh Excel</button><button type="button" class="btn brand" data-a="pdf">' + ik('printer') + 'Unduh PDF</button></div></div>' +
          '<div class="kartu pad" id="pratinjau"><p class="redup kecil">' + ik('info', 'kecil') + ' Tekan <b>Pratinjau</b> untuk melihat 10 baris pertama.</p></div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Riwayat unduhan</h3>' + A.tabel({ baris: riwayat, per: 8, kosong: 'Belum ada laporan yang diunduh', kolom: [{ l: 'Nomor', utama: true, f: function (x) { return '<span class="mono">' + e(x.Nomor) + '</span>'; } }, { l: 'Jenis', k: 'Jenis' }, { l: 'Format', k: 'Format' }, { l: 'Baris', kelas: 'angka', k: 'Baris' }, { l: 'Oleh', f: function (x) { return e(x.OlehNama) + '<div class="redup mini">' + A.waktu(x.Waktu) + '</div>'; } }] }) + '</div></div></div>';
        ctx.el.innerHTML = h;
        function filter() { var f = { jenis: st.jenis, dari: ctx.el.querySelector('input[name=dari]').value, sampai: ctx.el.querySelector('input[name=sampai]').value, proyekId: ctx.el.querySelector('select[name=proyek]').value }; st.dari = f.dari; st.sampai = f.sampai; st.proyek = f.proyekId; return f; }
        ctx.on('click', '[data-jenis]', function (b) { st.jenis = b.dataset.jenis; MR.Router.tampilkan({ diam: true }); });
        ctx.aksi({
          pratinjau: function (b) { UI.kerja(b, function () { return API.baca('laporan.pratinjau', filter(), { segar: true }); }).then(function (p) {
            ctx.el.querySelector('#pratinjau').innerHTML = '<div class="baris rata" style="margin-bottom:12px"><div><h3>' + e(p.judul) + '</h3><span class="redup kecil">' + e(p.periode) + ' · ' + A.angka(p.jumlah) + ' baris</span></div></div><div class="tabel-wadah"><table class="tabel"><thead><tr>' + p.kolom.map(function (c) { return '<th>' + e(c.judul) + '</th>'; }).join('') + '</tr></thead><tbody>' + p.baris.map(function (r) { return '<tr>' + r.map(function (v) { return '<td class="kecil">' + e(typeof v === 'number' && Math.abs(v) >= 10000 ? A.angka(v) : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
          }, function () { }); },
          xlsx: function (b) { unduh(b, 'xlsx'); }, pdf: function (b) { unduh(b, 'pdf'); }
        });
        function unduh(b, format) {
          UI.kerja(b, function () { return API.tulis('laporan.buat', Object.assign(filter(), { format: format }), { pill: 'Menyusun laporan bernomor…' }); }).then(function (r) {
            var x = r.data;
            if (x.html) { var w = W.open('', '_blank'); if (w) { w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + e(x.nama) + '</title></head><body>' + x.html + '<script>setTimeout(function(){print()},400)<\/script></body></html>'); w.document.close(); } UI.toast('Laporan ' + x.nomor + ' dibuka untuk dicetak / disimpan sebagai PDF.', 'ok'); }
            else { API.unduhB64(x.b64, x.nama, x.mime); UI.toast(r.message, 'ok'); }
            MR.Router.muatUlang();
          }, function () { });
        }
      });
    }
  });
})(window, document);
