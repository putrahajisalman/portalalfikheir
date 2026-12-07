/* ALFI KHEIR PROPERTY — js/pages/keuangan.js
 * Keuangan (persetujuan bertingkat, transaksi pembalik, tutup buku, piutang/hutang,
 * laba-rugi per proyek, anggaran) & Pembelian material (ajukan → setujui → beli → terima → dicatat). */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var LABEL_ST = { DRAFT: 'Draft', MENUNGGU: 'Menunggu', DISETUJUI: 'Disetujui', DITOLAK: 'Ditolak', DIBALIK: 'Dibalik', PEMBALIK: 'Pembalik' };
  function kategori(jenis) { return A.master(jenis === 'MASUK' ? 'KATEGORI_MASUK' : 'KATEGORI_KELUAR').map(function (m) { return [m.kode, m.nama]; }); }

  /* ---------- form catat transaksi (dipakai juga dari profil konsumen) ---------- */
  A.formTransaksiKeu = function (o) {
    o = o || {}; var lama = o.lama, jenis = o.jenis || (lama && lama.jenis) || 'KELUAR', izinCatat = A.izin('keuangan.catat');
    if (izinCatat === 'MATERIAL') jenis = 'KELUAR';
    var proyek = A.boot.proyek || [];
    var m = UI.laci({ judul: lama ? 'Ubah transaksi ' + lama.nomor : 'Catat transaksi', sub: 'Tanpa bukti tersimpan sebagai Draft. Dengan bukti → menunggu persetujuan sesuai batas nominal.', ikon: 'wallet', lebar: true,
      isi: (o.konsumenNama ? '<div class="blok-sub tint kecil" style="margin-bottom:14px">' + ik('user', 'kecil') + ' Konsumen <b>' + e(o.konsumenNama) + '</b>' + (o.unitKode ? ' · kavling ' + e(o.unitKode) : '') + '</div>' : '') +
        (izinCatat !== 'MATERIAL' ? '<div style="margin-bottom:16px">' + A.segmen('jenis', [['MASUK', '↓ Pemasukan'], ['KELUAR', '↑ Pengeluaran']], jenis, { penuh: true }) + '</div>' : '') +
        A.form([{ k: 'kategori', l: 'Kategori', tipe: 'pilih', wajib: true, opsi: kategori(jenis), nilai: lama ? lama.kategori : o.kategori, lebar: 'l3' }, { k: 'nominal', l: 'Nominal', tipe: 'rp', wajib: true, nilai: lama ? lama.nominal : o.nominal, lebar: 'l3' },
          { k: 'tanggal', l: 'Tanggal transaksi', tipe: 'tgl', wajib: true, nilai: lama ? lama.tanggal : A.hariIni(), maks: A.hariIni(), lebar: 'l3' }, { k: 'proyekId', l: 'Proyek', tipe: 'pilih', wajib: true, opsi: proyek.map(function (p) { return [p.ID, p.Nama]; }), nilai: lama ? lama.proyekId : (o.proyekId || (proyek.length === 1 ? proyek[0].ID : '')), lebar: 'l3' },
          { k: 'unitKode', l: 'Unit / kavling', nilai: lama ? lama.unit : o.unitKode, lebar: 'l3', opsional: true, ph: 'mis. AKP2-T3-A-012' }, { k: 'keterangan', l: 'Keterangan', nilai: lama ? lama.ket : o.ket, lebar: 'l3', ph: 'Uraian singkat' },
          { k: 'bukti', l: 'Bukti (nota/transfer)', tipe: 'berkas', bantu: 'Wajib agar transaksi dapat diajukan untuk persetujuan.' }]),
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-ok>' + ik('cek') + 'Simpan</button>' });
    m.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'jenis') { jenis = ev.detail.nilai; var s = m.$('select[name=kategori]'); s.innerHTML = '<option value="">— Pilih —</option>' + kategori(jenis).map(function (k) { return '<option>' + e(k[0]) + '</option>'; }).join(''); } });
    m.$('[data-ok]').onclick = function () {
      var form = m.$('form'), v = A.bacaForm(form);
      var d = { id: lama ? lama.id : '', jenis: jenis, kategori: v.kategori, nominal: v.nominal, tanggal: v.tanggal, proyekId: v.proyekId, unitKode: v.unitKode, keterangan: v.keterangan, konsumenId: o.konsumenId || '', transaksiUnitId: o.transaksiUnitId || '', bukti: v.bukti };
      if (lama && lama.status === 'MENUNGGU') d.tambahBukti = true;
      UI.kerja(this, function () { return API.tulis('keuangan.simpan', d, { pill: v.bukti ? 'Mengunggah bukti & menomori transaksi…' : null }); }, { form: form }).then(function (r) {
        m.tutup(); UI.toast(r.message || 'Tersimpan.', 'ok', { judul: r.data && r.data.nomor ? r.data.nomor : '' }); MR.Router.muatUlang();
      }, function () { });
    };
  };

  /* =================== KEUANGAN =================== */
  MR.Router.daftar('keuangan', {
    kerangka: 'dashboard',
    render: function (ctx) {
      if (ctx.arg[0]) { setTimeout(function () { detailTrx(ctx.arg[0]); }, 0); history.replaceState(null, '', '#/keuangan'); }
      var st = ctx.st; if (st.awal !== JSON.stringify(ctx.q)) { st.awal = JSON.stringify(ctx.q); st.tab = ctx.q.tab || st.tab || 'ringkasan'; if (ctx.q.jenis) { st.tab = 'transaksi'; st.jenis = ctx.q.jenis; } }
      st.jenis = st.jenis || ''; st.status = st.status || ''; st.bulan = st.bulan || ''; st.proyek = st.proyek || ''; st.cari = st.cari || '';
      var butuh = [API.baca('keuangan.ringkasan', {})];
      if (st.tab === 'transaksi' || st.tab === 'persetujuan') butuh.push(API.baca('keuangan.daftar', {}));
      if (st.tab === 'piutang' || st.tab === 'tutup' || st.tab === 'ringkasan') butuh.push(API.baca('keuangan.piutang', {}));
      if (st.tab === 'tagihan') butuh.push(API.baca('tagihan.daftar', {}));
      return Promise.all(butuh).then(function (hasil) {
        if (ctx.basi()) return;
        var r = hasil[0], data = hasil[1], bolehCatat = A.boleh('keuangan.catat');
        var h = A.kepala({ judul: 'Keuangan', sub: 'Setiap transaksi bernomor urut tanpa celah, berbukti, dan disetujui sesuai batas nominal. Transaksi disetujui tidak dapat diubah — gunakan pembalik.',
          aksi: (A.izin('laporan') ? '<a class="btn" href="#/laporan?jenis=KAS">' + ik('download') + 'Laporan</a>' : '') + (bolehCatat ? '<button type="button" class="btn brand" data-a="catat" data-kunci="n">' + ik('plus') + 'Catat transaksi</button>' : '') });
        h += '<div class="grid g5 kpi-2" style="margin-bottom:18px">' + [{ label: 'Pemasukan', nilai: r.pemasukan, satuan: 'Rp', ikon: 'masuk', ket: 'Disetujui, semua periode' }, { label: 'Pengeluaran', nilai: r.pengeluaran, satuan: 'Rp', ikon: 'keluar', ket: 'Disetujui, semua periode' }, { label: 'Keuntungan bersih', nilai: r.keuntungan, satuan: 'Rp', ikon: 'trend', aksen: true, ket: r.pemasukan ? 'Margin ' + A.angka(r.keuntungan * 100 / r.pemasukan, 1) + '%' : '' }, { label: 'Piutang', nilai: r.piutang, satuan: 'Rp', ikon: 'clock', ket: 'Tagihan & KPR belum cair' }, { label: 'Hutang supplier', nilai: r.hutang, satuan: 'Rp', ikon: 'box', ket: 'Material belum dicatat' }]
          .map(function (k, i) { k.seri = i === 0 ? r.seri.masuk : i === 1 ? r.seri.keluar : i === 2 ? r.seri.laba : null; return A.kpi(k, i); }).join('') + '</div>';
        h += '<div class="baris rata bungkus" style="gap:10px;margin-bottom:16px">' + A.segmen('tab', [['ringkasan', 'Ringkasan'], ['transaksi', 'Transaksi'], ['persetujuan', 'Persetujuan', r.menunggu], ['piutang', 'Piutang & Hutang'], ['tagihan', 'Tagihan'], ['tutup', 'Tutup Buku']], st.tab, { terang: true }) + (r.draft ? '<span class="chip garis">' + ik('file', 'kecil') + r.draft + ' draft tanpa bukti</span>' : '') + '</div><div id="isi-keu"></div>';
        ctx.el.innerHTML = h;
        var w = ctx.el.querySelector('#isi-keu');
        if (st.tab === 'ringkasan') {
          var p = hasil[1];
          w.innerHTML = '<div class="grid g-3-2"><div class="kartu pad"><div class="kartu-kepala"><div><h2>Arus kas 6 bulan</h2><div class="sub">Pemasukan & pengeluaran disetujui per bulan</div></div></div><div id="g-kas"></div></div>' +
            '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Laba-rugi per proyek</h2><div class="sub">Pengeluaran terhadap anggaran (RAB)</div></div>' + (A.direktur() ? '<button type="button" class="btn hantu kecil" data-a="anggaran">' + ik('edit', 'kecil') + 'Anggaran</button>' : '') + '</div><div class="tumpuk" style="gap:16px">' +
            p.labaRugi.map(function (x) { var pr = x.anggaran ? Math.round(x.keluar * 100 / x.anggaran) : 0; return '<div><div class="baris rata kecil"><b>' + e(x.proyek) + '</b><span class="num" style="color:' + (x.laba < 0 ? 'var(--bahaya-teks)' : 'var(--ok-teks)') + '">' + A.rpS(x.laba) + '</span></div><div class="redup mini" style="margin:3px 0 6px">Masuk ' + A.rpS(x.masuk) + ' · Keluar ' + A.rpS(x.keluar) + (x.anggaran ? ' · ' + pr + '% dari RAB ' + A.rpS(x.anggaran) : ' · RAB belum diisi') + '</div>' + A.batang(pr, pr > 90 ? '' : 'oranye', 'Serapan anggaran') + '</div>'; }).join('') + '</div></div></div>';
          ctx.grafik(function () { A.G.garis(w.querySelector('#g-kas'), { label: r.seri.bulan.map(A.bulanPendek), labelLengkap: r.seri.bulan.map(function (b) { return A.bulan(b, true); }), seri: [{ nama: 'Pemasukan', data: r.seri.masuk }, { nama: 'Pengeluaran', data: r.seri.keluar }], fmt: 'rp', tinggi: 260 }); });
        } else if (st.tab === 'transaksi' || st.tab === 'persetujuan') {
          if (data.celah && data.celah.length) w.insertAdjacentHTML('beforeend', '<div class="kartu pad-s" style="margin-bottom:14px;background:var(--bahaya-bg);color:var(--bahaya-teks)">' + ik('alert', 'kecil') + ' Terdeteksi celah nomor transaksi: ' + e(data.celah.join(', ')) + '</div>');
          var bulanAda = {}; data.daftar.forEach(function (x) { bulanAda[x.bulan] = 1; });
          w.insertAdjacentHTML('beforeend', '<div class="kartu pad">' + (st.tab === 'transaksi' ? '<div class="baris bungkus" style="gap:10px;margin-bottom:16px"><div class="inp-ikon tumbuh" style="min-width:200px">' + ik('search') + '<input class="inp" data-f="q" placeholder="Cari nomor, keterangan, konsumen…" value="' + e(st.cari) + '"></div>' +
            A.selFilter('jenis', 'Semua jenis', [['MASUK', 'Pemasukan'], ['KELUAR', 'Pengeluaran']], st.jenis) + A.selFilter('status', 'Semua status', Object.keys(LABEL_ST).map(function (k) { return [k, LABEL_ST[k]]; }), st.status) +
            A.selFilter('bulan', 'Semua bulan', Object.keys(bulanAda).sort().reverse().map(function (b) { return [b, A.bulan(b, true) + (data.tutup.indexOf(b) > -1 ? ' 🔒' : '')]; }), st.bulan) + A.selFilter('proyek', 'Semua proyek', (A.boot.proyek || []).map(function (p) { return [p.ID, p.Kode]; }), st.proyek) + '</div>' : '') + '<div id="tbl-keu"></div></div>');
          var gambar = function () {
            var list = data.daftar.filter(function (x) {
              if (st.tab === 'persetujuan') return x.status === 'MENUNGGU';
              if (st.jenis && x.jenis !== st.jenis) return false; if (st.status && x.status !== st.status) return false; if (st.bulan && x.bulan !== st.bulan) return false; if (st.proyek && x.proyekId !== st.proyek) return false;
              return A.cocok(st.cari, [x.nomor, x.ket, x.kategori, x.konsumen, x.unit, x.pengaju].join(' '));
            });
            w.querySelector('#tbl-keu').innerHTML = A.tabel({ baris: list, per: 20, hal: st.hal, kosong: st.tab === 'persetujuan' ? 'Tidak ada yang menunggu persetujuan' : 'Tidak ada transaksi', attr: function (x) { return 'class="klik" data-id="' + e(x.id) + '"'; }, kolom: [
              { l: 'Nomor', utama: true, f: function (x) { return '<span class="mono tebal">' + e(x.nomor || '(draft)') + '</span><div class="redup mini">' + A.tgl(x.tanggal) + (x.terkunci ? ' ' + ik('lock', 'kecil') : '') + '</div>'; } },
              { l: 'Uraian', f: function (x) { return '<b class="kecil" style="font-size:13.5px">' + e(x.kategori) + '</b><div class="redup mini potong" style="max-width:300px">' + e(x.ket || '') + (x.konsumen ? ' · ' + e(x.konsumen) : '') + '</div>'; } },
              { l: 'Proyek', f: function (x) { return '<span class="kecil">' + e(x.proyek || '–') + '</span>' + (x.unit ? '<div class="redup mini">' + e(x.unit) + '</div>' : ''); } },
              { l: 'Nominal', kelas: 'angka', f: function (x) { return '<b class="num" style="color:' + (x.jenis === 'MASUK' ? 'var(--ok-teks)' : 'var(--teks)') + '">' + (x.jenis === 'MASUK' ? '+' : '−') + A.rp(x.nominal) + '</b>'; } },
              { l: 'Status', f: function (x) { return A.chipKeu(x.status, x.statusLabel || LABEL_ST[x.status]) + (x.status === 'MENUNGGU' && x.berikut ? '<div class="redup mini" style="margin-top:3px">→ ' + e(x.berikut.label || x.berikut.peran) + '</div>' : ''); } },
              { l: '', kelas: 'angka', f: function (x) { return (x.adaBukti ? '<span title="Ada bukti">' + ik('file', 'kecil') + '</span>' : '<span title="Tanpa bukti" class="redup-2">' + ik('file', 'kecil') + '</span>') + (st.tab === 'persetujuan' && x.bisaPutuskan ? ' <button type="button" class="btn brand mini" data-setuju="' + e(x.id) + '">Setujui</button>' : ''); } }
            ] });
          };
          gambar();
          var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; gambar(); }, 120);
          ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
          ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; gambar(); });
          ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); gambar(); } });
          ctx.on('click', '[data-setuju]', function (t, ev) { ev.stopPropagation(); putuskan(t.dataset.setuju, 'DISETUJUI', t); });
        } else if (st.tab === 'piutang') {
          var pu = hasil[1];
          w.innerHTML = '<div class="grid g2"><div class="kartu pad"><div class="kartu-kepala"><div><h2>Piutang</h2><div class="sub">Total ' + A.rp(pu.piutang.total) + '</div></div></div>' + A.tabel({ baris: pu.piutang.daftar, per: 12, kolom: [{ l: 'Konsumen', utama: true, f: function (x) { return '<b>' + e(x.konsumen) + '</b><div class="redup mini">' + e(x.unit || '') + ' · ' + e(x.jenis) + '</div>'; } }, { l: 'Jatuh tempo', f: function (x) { return '<span class="kecil" style="' + (x.telat ? 'color:var(--bahaya-teks);font-weight:600' : '') + '">' + A.tgl(x.jatuhTempo) + '</span>'; } }, { l: 'Nominal', kelas: 'angka', f: function (x) { return '<b class="num">' + A.rp(x.nominal) + '</b>'; } }] }) + '</div>' +
            '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Hutang supplier</h2><div class="sub">Total ' + A.rp(pu.hutang.total) + '</div></div></div>' + A.tabel({ baris: pu.hutang.daftar, per: 12, kolom: [{ l: 'Permintaan', utama: true, f: function (x) { return '<span class="mono">' + e(x.nomor) + '</span><div class="redup mini">' + e(x.item) + '</div>'; } }, { l: 'Supplier', f: function (x) { return '<span class="kecil">' + e(x.supplier || '–') + '</span>'; } }, { l: 'Nominal', kelas: 'angka', f: function (x) { return '<b class="num">' + A.rp(x.nominal) + '</b>'; } }] }) + '</div></div>';
        } else if (st.tab === 'tagihan') {
          var tg = hasil[1] || [];
          w.innerHTML = '<div class="kartu pad">' + A.tabel({ baris: tg, per: 20, hal: st.hal, kosong: 'Belum ada jadwal tagihan', kolom: [
            { l: 'Tagihan', utama: true, f: function (x) { return '<b>' + e(x.Jenis) + ' ke-' + x.Ke + '</b><div class="redup mini">' + e(x.KonsumenNama || x.KonsumenID) + '</div>'; } },
            { l: 'Jatuh tempo', f: function (x) { var telat = x.Status !== 'LUNAS' && x.JatuhTempo < A.hariIni(); return '<span class="kecil" style="' + (telat ? 'color:var(--bahaya-teks);font-weight:600' : '') + '">' + A.tgl(x.JatuhTempo) + '</span>'; } },
            { l: 'Nominal', kelas: 'angka', f: function (x) { return '<span class="num">' + A.rp(x.Nominal) + '</span>'; } }, { l: 'Dibayar', kelas: 'angka', f: function (x) { return '<span class="num">' + A.rp(x.Dibayar) + '</span>'; } },
            { l: 'Status', f: function (x) { return A.chip(x.Status, x.Status === 'LUNAS' ? 'ok kecil' : 'garis kecil', true); } }] }) + '</div>';
          ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); MR.Router.tampilkan({ diam: true }); } });
        } else if (st.tab === 'tutup') {
          var pt = hasil[1], tutup = {}; pt.tutup.forEach(function (x) { tutup[x.Bulan] = x; });
          var bulan = []; var d0 = new Date(); for (var i = 1; i <= 8; i++) { var dd = new Date(d0.getFullYear(), d0.getMonth() - i, 1); bulan.push(dd.getFullYear() + '-' + String(dd.getMonth() + 1).padStart(2, '0')); }
          w.innerHTML = '<div class="kartu pad"><p class="redup kecil" style="margin-bottom:14px">' + ik('lock', 'kecil') + ' Bulan yang ditutup terkunci: transaksi baru, perubahan, dan pembalik pada bulan itu ditolak server. Bulan tidak dapat ditutup bila masih ada transaksi menunggu persetujuan.</p><div class="daftar-cek">' + bulan.map(function (b) {
            var t = tutup[b];
            return '<div class="butir-cek">' + A.ubin(t ? 'lock' : 'unlock', t ? 'hijau' : '') + '<div class="tumbuh tumpuk" style="gap:2px"><b>' + A.bulan(b, true) + '</b><span class="redup mini">' + (t ? 'Ditutup ' + e(t.OlehNama) + ' · ' + A.waktu(t.Waktu) + ' · laba ' + A.rp(t.Ringkasan && t.Ringkasan.laba) : 'Masih terbuka') + '</span></div>' + (t ? A.chip('Tutup', 'ok kecil', true) : A.boleh('keuangan.setujui') ? '<button type="button" class="btn lembut kecil" data-tutup-bulan="' + b + '">' + ik('lock', 'kecil') + 'Tutup buku</button>' : '') + '</div>';
          }).join('') + '</div></div>';
          ctx.on('click', '[data-tutup-bulan]', function (b) { var bl = b.dataset.tutupBulan; UI.konfirmasi({ judul: 'Tutup buku ' + A.bulan(bl, true) + '?', pesan: 'Setelah ditutup, transaksi bulan ini tidak dapat ditambah atau diubah.', ok: 'Tutup buku' }).then(function (ya) { if (ya) UI.kerja(b, function () { return API.tulis('keuangan.tutupBuku', { bulan: bl }); }).then(function (r) { UI.toast(r.message || 'Bulan ditutup.', 'ok'); MR.Router.muatUlang(); }, function () { }); }); });
        }
        MR.pasangEfek(w);
        ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'tab') { st.tab = ev.detail.nilai; st.hal = 1; MR.Router.tampilkan({ diam: true }); } });
        ctx.on('click', 'tr[data-id]', function (t) { detailTrx(t.dataset.id); });
        ctx.aksi({ catat: function () { A.formTransaksiKeu({}); }, anggaran: function () {
          A.mintaIsian({ judul: 'Anggaran proyek (RAB)', ikon: 'wallet', ok: 'Simpan', bidang: [{ k: 'proyekId', l: 'Proyek', tipe: 'pilih', wajib: true, opsi: (A.boot.proyek || []).map(function (p) { return [p.ID, p.Nama]; }) }, { k: 'tahun', l: 'Tahun', tipe: 'angka', nilai: new Date().getFullYear(), wajib: true }, { k: 'nominal', l: 'Total anggaran', tipe: 'rp', wajib: true }],
            aksi: function (v) { return API.tulis('keuangan.anggaran', { proyekId: v.proyekId, tahun: v.tahun, kategori: 'Total', nominal: v.nominal }); } }).then(function (r) { if (r) { UI.toast('Anggaran tersimpan.', 'ok'); MR.Router.muatUlang(); } });
        } });
      });
    }
  });
  function putuskan(id, keputusan, tombol, catatan) {
    return UI.kerja(tombol, function () { return API.tulis('keuangan.putuskan', { id: id, keputusan: keputusan, catatan: catatan || '' }); }).then(function (r) { UI.toast(r.message || 'Keputusan tersimpan.', 'ok'); MR.Router.muatUlang(); return r; }, function () { });
  }
  function detailTrx(id) {
    var m = UI.laci({ judul: 'Detail transaksi', sub: 'Jejak persetujuan & bukti', ikon: 'wallet', isi: '<div class="kerangka" style="height:300px"></div>', kaki: '<button type="button" class="btn" data-tutup>Tutup</button>' });
    API.baca('keuangan.detail', { id: id }, { segar: true }).then(function (x) {
      var h = '<div class="blok-sub ' + (x.jenis === 'MASUK' ? '' : 'tint') + '" style="margin-bottom:16px"><div class="baris rata atas"><div class="tumpuk" style="gap:2px"><span class="label-atas">' + (x.jenis === 'MASUK' ? 'Pemasukan' : 'Pengeluaran') + ' · ' + e(x.kategori) + '</span><b class="num" style="font:800 28px var(--f-judul)">' + A.rp(x.nominal) + '</b><span class="mono kecil">' + e(x.nomor || '(draft — belum bernomor)') + '</span></div>' + A.chipKeu(x.status, x.statusLabel) + '</div></div>' +
        '<div class="grid g2" style="gap:10px;margin-bottom:16px">' + [['Tanggal', A.tglP(x.tanggal)], ['Proyek', x.proyek || '–'], ['Unit', x.unit || '–'], ['Konsumen', x.konsumen || '–'], ['Diajukan', x.pengaju + ' · ' + A.waktu(x.dibuat)], ['Sumber', x.sumber || 'Manual']].map(function (y) { return '<div class="blok-sub" style="padding:10px 12px"><div class="redup mini">' + y[0] + '</div><b class="kecil">' + e(y[1]) + '</b></div>'; }).join('') + '</div>' +
        (x.ket ? '<p class="kecil" style="margin-bottom:16px">' + e(x.ket) + '</p>' : '') +
        (x.adaBukti ? '<button type="button" class="btn lembut kecil" data-lihat style="margin-bottom:16px">' + ik('eye', 'kecil') + 'Lihat bukti</button>' : '<div class="blok-sub kecil" style="margin-bottom:16px;background:var(--warn-bg);color:var(--warn-teks)">' + ik('alert', 'kecil') + ' Belum ada bukti — transaksi tetap Draft.</div>') +
        '<div class="label-atas" style="margin-bottom:10px">Rantai persetujuan</div><div class="linimasa">' + (x.rantai || []).map(function (p, i) {
          var s = (x.persetujuan || []).filter(function (q) { return q.tingkat === i + 1; })[0];
          return '<div class="butir ' + (s ? (s.keputusan === 'DISETUJUI' ? 'hijau' : 'merah') : x.berikut && x.berikut.tingkat === i + 1 ? 'oranye' : '') + '"><div class="blok-sub"><b class="kecil">Tingkat ' + (i + 1) + ' · ' + e(p) + '</b><div class="redup mini">' + (s ? e(s.keputusan) + ' oleh ' + e(s.nama) + ' · ' + A.waktu(s.waktu) + (s.catatan ? ' · ' + e(s.catatan) : '') : x.berikut && x.berikut.tingkat === i + 1 ? 'Menunggu keputusan' : 'Belum') + '</div></div></div>';
        }).join('') + '</div>' +
        (x.rujukanNomor ? '<p class="redup kecil" style="margin-top:12px">' + ik('refresh', 'kecil') + ' Pembalik dari ' + e(x.rujukanNomor) + '</p>' : '') + (x.dibalikOleh ? '<p class="redup kecil" style="margin-top:12px">' + ik('refresh', 'kecil') + ' Dibalik oleh transaksi ' + e(x.dibalikOleh.nomor || '') + '</p>' : '');
      m.isi.innerHTML = h;
      var kaki = '<button type="button" class="btn" data-tutup>Tutup</button>';
      if (x.bisaPutuskan) kaki += '<button type="button" class="btn bahaya" data-tolak>' + ik('x') + 'Tolak</button><button type="button" class="btn brand" data-setuju>' + ik('cek') + 'Setujui</button>';
      if (x.status === 'DISETUJUI' && A.boleh('keuangan.catat') && !x.terkunci) kaki += '<button type="button" class="btn" data-balik>' + ik('refresh') + 'Buat pembalik</button>';
      if ((x.status === 'DRAFT' || x.status === 'DITOLAK') && (x.pengajuId === A.boot.user.id || A.direktur())) kaki += '<button type="button" class="btn gelap" data-ubah>' + ik('edit') + 'Ubah / lengkapi bukti</button>';
      m.kaki.innerHTML = kaki;
      var b;
      if ((b = m.$('[data-lihat]'))) b.onclick = function () { A.lihatBerkas({ id: x.id, sumber: 'bukti', judul: 'Bukti ' + (x.nomor || '') }); };
      if ((b = m.$('[data-setuju]'))) b.onclick = function () { putuskan(x.id, 'DISETUJUI', this).then(function (r) { if (r) m.tutup(); }); };
      if ((b = m.$('[data-tolak]'))) b.onclick = function () { A.mintaIsian({ judul: 'Tolak transaksi', bahaya: true, ikon: 'x', ok: 'Tolak', aksi: function (al) { return API.tulis('keuangan.putuskan', { id: x.id, keputusan: 'DITOLAK', catatan: al }); } }).then(function (r) { if (r) { m.tutup(); UI.toast('Transaksi ditolak.', 'ok'); MR.Router.muatUlang(); } }); };
      if ((b = m.$('[data-balik]'))) b.onclick = function () { A.mintaIsian({ judul: 'Buat transaksi pembalik', sub: 'Membuat transaksi berlawanan bernominal sama; transaksi asli ditandai Dibalik.', ikon: 'refresh', ok: 'Buat pembalik', aksi: function (al) { return API.tulis('keuangan.balik', { id: x.id, alasan: al }); } }).then(function (r) { if (r) { m.tutup(); UI.toast(r.message || 'Pembalik dibuat.', 'ok'); MR.Router.muatUlang(); } }); };
      if ((b = m.$('[data-ubah]'))) b.onclick = function () { m.tutup(); A.formTransaksiKeu({ lama: x, jenis: x.jenis }); };
    }, function (er) { m.isi.innerHTML = UI.kosong('Gagal memuat', er.message); });
  }
  A.detailTrx = detailTrx;

  /* =================== PEMBELIAN MATERIAL =================== */
  var TAHAP_M = [['DIAJUKAN', 'Diajukan', 'clipboard'], ['DISETUJUI', 'Disetujui', 'cek'], ['DIBELI', 'Dibeli', 'cart'], ['DITERIMA', 'Diterima', 'truck'], ['DICATAT', 'Dicatat', 'filecek']];
  MR.Router.daftar('pembelian', {
    kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.f = st.f || ''; st.cari = st.cari || '';
      return API.baca('material.daftar', {}).then(function (d) {
        if (ctx.basi()) return;
        var h = A.kepala({ judul: 'Pembelian Material', sub: 'Alur: diajukan pengawas → disetujui → dibeli bagian pembelian (nota) → diterima pengawas (foto) → tercatat di keuangan. Penerima ≠ pembeli.', aksi: A.boleh('material.ajukan') ? '<button type="button" class="btn brand" data-a="ajukan" data-kunci="n">' + ik('plus') + 'Ajukan material</button>' : '' });
        h += '<div class="grid g5 kpi-2" style="margin-bottom:18px">' + TAHAP_M.map(function (t, i) { return '<button type="button" class="kartu kpi ringkas klik stag" style="--i:' + i + ';text-align:left;border:1px solid ' + (st.f === t[0] ? 'var(--brand-orange)' : 'var(--border-subtle)') + '" data-f="' + t[0] + '">' + A.ubin(t[2], 'tint') + '<div class="tumpuk" style="gap:2px"><span class="redup kecil">' + t[1] + '</span><span class="kpi-value" style="font-size:24px">' + ((d.tahap || {})[t[0]] || 0) + '</span></div></button>'; }).join('') + '</div>';
        h += '<div class="kartu pad"><div class="baris rata bungkus" style="gap:10px;margin-bottom:14px"><div class="inp-ikon" style="width:min(360px,100%)">' + ik('search') + '<input class="inp" data-f="q" placeholder="Cari nomor, item, supplier…" value="' + e(st.cari) + '"></div><span class="redup kecil">Estimasi aktif <b class="num">' + A.rp(d.estimasiAktif) + '</b></span></div><div id="tbl-mat"></div></div>';
        ctx.el.innerHTML = h;
        function gambar() {
          var list = d.daftar.filter(function (x) { return (!st.f || x.status === st.f) && A.cocok(st.cari, [x.nomor, x.item, x.supplier, x.proyek, x.pengaju].join(' ')); });
          ctx.el.querySelector('#tbl-mat').innerHTML = A.tabel({ baris: list, per: 20, hal: st.hal, kosong: 'Belum ada permintaan material', kolom: [
            { l: 'Permintaan', utama: true, f: function (x) { return '<span class="mono tebal">' + e(x.nomor) + '</span><div class="redup mini">' + A.tgl(x.tanggal) + ' · ' + e(x.pengaju) + '</div>'; } },
            { l: 'Material', f: function (x) { return '<b class="kecil" style="font-size:13.5px">' + e(x.item) + '</b><div class="redup mini">' + A.angka(x.jumlah) + ' ' + e(x.satuan) + ' · ' + e(x.proyek) + (x.lokasi ? ' · ' + e(x.lokasi) : '') + '</div>'; } },
            { l: 'Nilai', kelas: 'angka', f: function (x) { return '<span class="num kecil">' + A.rp(x.realisasi || x.estimasi) + '</span>' + (x.realisasi ? '<div class="redup mini">est. ' + A.rpS(x.estimasi) + '</div>' : ''); } },
            { l: 'Status', f: function (x) { var k = { DIAJUKAN: 'warn', DISETUJUI: 'info', DIBELI: 'tint', DITERIMA: 'info', DICATAT: 'ok', DITOLAK: 'bahaya' }[x.status]; return A.chip(x.status.charAt(0) + x.status.slice(1).toLowerCase(), k + ' kecil', true) + (x.supplier ? '<div class="redup mini" style="margin-top:3px">' + e(x.supplier) + '</div>' : ''); } },
            { l: 'Aksi', kelas: 'angka', f: function (x) { return aksiMaterial(x); } }
          ] });
        }
        gambar();
        var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; gambar(); }, 120);
        ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
        ctx.on('click', 'button[data-f]', function (t) { st.f = st.f === t.dataset.f ? '' : t.dataset.f; MR.Router.tampilkan({ diam: true }); });
        ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); gambar(); } });
        var cari = function (id) { return d.daftar.filter(function (x) { return x.id === id; })[0]; };
        ctx.aksi({
          ajukan: formMaterial,
          setujui: function (b) { UI.kerja(b, function () { return API.tulis('material.putuskan', { id: b.dataset.id, keputusan: 'DISETUJUI' }); }).then(selesai, function () { }); },
          tolak: function (b) { A.mintaIsian({ judul: 'Tolak permintaan', bahaya: true, ikon: 'x', ok: 'Tolak', aksi: function (al) { return API.tulis('material.putuskan', { id: b.dataset.id, keputusan: 'DITOLAK', catatan: al }); } }).then(selesai); },
          beli: function (b) { var x = cari(b.dataset.id); A.mintaIsian({ judul: 'Catat pembelian ' + x.nomor, sub: e(x.item + ' · ' + A.angka(x.jumlah) + ' ' + x.satuan + ' · estimasi ' + A.rp(x.estimasi)), ikon: 'cart', ok: 'Simpan pembelian', bidang: [{ k: 'supplier', l: 'Supplier', wajib: true }, { k: 'total', l: 'Total realisasi', tipe: 'rp', wajib: true, nilai: x.estimasi }, { k: 'nota', l: 'Nota pembelian', tipe: 'berkas', wajib: true, kamera: true }],
            aksi: function (v) { return API.tulis('material.beli', { id: x.id, supplier: v.supplier, total: v.total, nota: v.nota }); } }).then(selesai); },
          terima: function (b) { var x = cari(b.dataset.id); A.mintaIsian({ judul: 'Konfirmasi penerimaan ' + x.nomor, sub: 'Penerima harus berbeda dengan pembeli. Pengeluaran otomatis diajukan ke Keuangan.', ikon: 'truck', ok: 'Konfirmasi diterima', bidang: [{ k: 'foto', l: 'Foto material diterima', tipe: 'berkas', wajib: true, kamera: true, terima: 'image/*' }],
            aksi: function (v) { return API.tulis('material.terima', { id: x.id, foto: v.foto }); } }).then(selesai); },
          nota: function (b) { A.lihatBerkas({ id: b.dataset.id, sumber: 'bukti', judul: 'Nota pembelian' }); },
          trx: function (b) { detailTrx(b.dataset.id); }
        });
      });
    }
  });
  function aksiMaterial(x) {
    var h = '';
    if (x.status === 'DIAJUKAN' && x.bisaSetuju) h += '<button type="button" class="btn hantu mini" data-a="tolak" data-id="' + e(x.id) + '">Tolak</button><button type="button" class="btn brand mini" data-a="setujui" data-id="' + e(x.id) + '">Setujui</button>';
    else if (x.status === 'DIAJUKAN' && x.perluPeran) h += '<span class="redup mini">→ ' + e(x.perluPeran) + '</span>';
    if (x.status === 'DISETUJUI' && A.boleh('material.proses')) h += '<button type="button" class="btn brand mini" data-a="beli" data-id="' + e(x.id) + '">' + ik('cart', 'kecil') + 'Beli</button>';
    if (x.status === 'DIBELI' && (A.boleh('material.ajukan') || A.direktur()) && x.pembeliId !== A.boot.user.id) h += '<button type="button" class="btn brand mini" data-a="terima" data-id="' + e(x.id) + '">' + ik('truck', 'kecil') + 'Terima</button>';
    if (x.adaNota && x.pembelianId) h += '<button type="button" class="btn hantu mini ikon" data-a="nota" data-id="' + e(x.pembelianId) + '" aria-label="Nota">' + ik('file', 'kecil') + '</button>';
    if (x.trxId && A.boleh('keuangan.lihat')) h += '<button type="button" class="btn hantu mini ikon" data-a="trx" data-id="' + e(x.trxId) + '" aria-label="Transaksi keuangan">' + ik('wallet', 'kecil') + '</button>';
    return '<div class="baris" style="gap:4px;justify-content:flex-end">' + h + '</div>';
  }
  function formMaterial() {
    var proyek = A.boot.proyek || [], lok = A.boot.user.lokasi || [];
    if (lok.length && !A.direktur()) proyek = proyek.filter(function (p) { return lok.indexOf(p.ID) > -1; });
    A.mintaIsian({ judul: 'Ajukan permintaan material', ikon: 'box', lebar: true, ok: 'Ajukan', bidang: [
      { k: 'proyekId', l: 'Proyek', tipe: 'pilih', wajib: true, opsi: proyek.map(function (p) { return [p.ID, p.Nama]; }), lebar: 'l3' }, { k: 'lokasi', l: 'Lokasi / blok', lebar: 'l3', ph: 'mis. Blok B' },
      { k: 'item', l: 'Nama material', wajib: true, lebar: 'l3', ph: 'mis. Semen Tiga Roda' }, { k: 'jumlah', l: 'Jumlah', tipe: 'angka', wajib: true, min: 1, lebar: 'l2' }, { k: 'satuan', l: 'Satuan', tipe: 'pilih', wajib: true, opsi: A.master('SATUAN').map(function (s) { return [s.kode, s.nama]; }), lebar: 'l1' },
      { k: 'hargaSatuan', l: 'Perkiraan harga satuan', tipe: 'rp', wajib: true, lebar: 'l3' }, { k: 'unitKode', l: 'Unit (opsional)', lebar: 'l3' }, { k: 'keperluan', l: 'Keperluan', tipe: 'area', wajib: true }],
      aksi: function (v) { return API.tulis('material.ajukan', v); } }).then(selesai);
  }
  function selesai(r) { if (r) { UI.toast(r.message || 'Tersimpan.', 'ok'); MR.Router.muatUlang(); } }
})(window, document);
