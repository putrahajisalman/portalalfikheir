/* ALFI KHEIR PROPERTY — js/pages/panel.js
 * Panel Kontrol Superadmin (Direktur) dengan sidebar adaptif 280 → 76 px:
 * persetujuan, pengguna & peran, isi database (CRUD + arsip), master data, aturan bisnis
 * berversi, tahap & QC, proyek & unit, identitas & tampilan (cek kontras), audit log
 * berantai, sistem & cadangan, impor data lama, WhatsApp & notifikasi, CRM kontak,
 * template dokumen & pejabat, hari libur. */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  /* Butir ber-izin boleh dibuka peran lain yang diberi izin itu oleh Direktur;
     sisanya tetap khusus Direktur. Server tetap memeriksa izin tiap aksi. */
  var MENU = [
    ['Ringkasan', [['ringkasan', 'Ringkasan sistem', 'grid'], ['persetujuan', 'Persetujuan', 'cekbulat', 'serahterima.konfirmasi']]],
    ['Akses', [['pengguna', 'Pengguna & marketing', 'users'], ['peran', 'Peran & izin', 'shield']]],
    ['Data', [['database', 'Isi database', 'database'], ['master', 'Master data', 'list'], ['proyek', 'Proyek & unit', 'building'], ['impor', 'Impor data lama', 'upload']]],
    ['Aturan', [['aturan', 'Aturan bisnis', 'sliders'], ['tahap', 'Tahap & QC', 'hammer'], ['libur', 'Hari libur', 'calendar'], ['template', 'Template dokumen', 'stamp']]],
    ['Tampilan & komunikasi', [['tampilan', 'Identitas & tampilan', 'palette'], ['notif', 'WhatsApp & notifikasi', 'wa'], ['crm', 'CRM kontak', 'phone']]],
    ['Keamanan', [['masuk', 'Cara masuk', 'lock'], ['golive', 'Go Live (data asli)', 'zap'], ['audit', 'Audit log', 'hash'], ['sistem', 'Sistem & cadangan', 'cloud']]]
  ];
  var SUB = A.PANEL_SUB = {};
  function selesai(r, pesan) { if (r) { UI.toast((r && r.message) || pesan || 'Tersimpan.', 'ok'); API.lupakanCache(); MR.Router.muatUlang(); } return r; }
  function pinLalu(judul, ringkas, aksi) { return A.mintaPin({ judul: judul, ringkas: ringkas, aksi: aksi }).then(selesai); }

  MR.Router.daftar('panel', {
    kerangka: 'detail',
    render: function (ctx) {
      var menu = MENU.map(function (g) { return [g[0], g[1].filter(function (m) { return A.direktur() || (m[3] && A.boleh(m[3])); })]; })
        .filter(function (g) { return g[1].length; });
      if (!menu.length) throw API.Galat('Panel Kontrol hanya untuk Direktur (Superadmin).', 'FORBIDDEN');
      var bolehSub = {}; menu.forEach(function (g) { g[1].forEach(function (m) { bolehSub[m[0]] = 1; }); });
      var awal = menu[0][1][0][0];
      var sub = ctx.arg[0] || awal;
      if (!bolehSub[sub]) throw API.Galat('Halaman Panel ini hanya untuk Direktur (Superadmin).', 'FORBIDDEN');
      var def = SUB[sub] || SUB[awal], ciut = MR.Pref.ambil('panel_ciut') === '1';
      var hit = (A.boot && A.boot._panelHit) || {};
      var sb = '<aside class="sb" aria-label="Menu Panel Kontrol"><div class="sb-kepala"><b>Panel Kontrol</b><button type="button" class="btn ikon hantu kecil sb-ciut-btn" data-ciut aria-label="Ciutkan menu">' + ik('kiri') + '</button></div>' +
        menu.map(function (g) { return '<div class="grup">' + e(g[0]) + '</div>' + g[1].map(function (m) { return '<a href="#/panel/' + m[0] + '" class="' + (m[0] === sub ? 'aktif' : '') + '" title="' + e(m[1]) + '">' + ik(m[2]) + '<span class="lbl-sb">' + e(m[1]) + '</span>' + (hit[m[0]] ? '<span class="lencana napas">' + hit[m[0]] + '</span>' : '') + '</a>'; }).join(''); }).join('') + '</aside>';
      return Promise.resolve(def.render(ctx)).then(function (isi) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = '<div class="panel-tata' + (ciut ? ' ciut' : '') + '">' + sb + '<div class="tumpuk lega" style="min-width:0" id="panel-isi">' + isi + '</div></div>';
        var sbEl = ctx.el.querySelector('.sb'), akt = sbEl && sbEl.querySelector('a.aktif');
        if (akt) { var rs = sbEl.getBoundingClientRect(), ra = akt.getBoundingClientRect(); if (ra.bottom > rs.bottom - 8 || ra.top < rs.top) sbEl.scrollTop += ra.top - rs.top - sbEl.clientHeight / 2 + ra.height / 2; if (sbEl.scrollWidth > sbEl.clientWidth) sbEl.scrollLeft += ra.left - rs.left - 12; }
        ctx.on('click', '[data-ciut]', function () { var t = ctx.el.querySelector('.panel-tata'); t.classList.toggle('ciut'); MR.Pref.simpan('panel_ciut', t.classList.contains('ciut') ? '1' : '0'); });
        if (def.setelah) def.setelah(ctx, ctx.el.querySelector('#panel-isi'));
      });
    }
  });
  var BAWAAN_ASET = { LOGO_UTAMA: 'assets/img/logo.png', LOGO_IKON: 'assets/img/logo-ikon.png', FAVICON: 'assets/img/favicon.png', LATAR_LOGIN: 'assets/demo/arsitektur-1.svg' };
  function kepalaP(judul, sub, aksi) { return A.kepala({ remah: [['Panel Kontrol', 'panel'], [judul]], judul: judul, sub: sub, aksi: aksi }); }

  /* ---------------- RINGKASAN ---------------- */
  SUB.ringkasan = {
    render: function (ctx) {
      return Promise.all([API.baca('panel.sistem', {}), API.baca('koreksi.daftar', { status: 'MENUNGGU' })]).then(function (h0) {
        var s = h0[0], kr = h0[1] || []; ctx.st.s = s; A.boot._panelHit = { persetujuan: kr.length };
        var total = Object.keys(s.tabel).reduce(function (a, k) { return a + s.tabel[k]; }, 0);
        return kepalaP('Ringkasan sistem', 'Kesehatan aplikasi, integritas audit log, dan pintasan pengelolaan') +
          '<div class="grid g4 kpi-2">' + [['Versi aplikasi', s.versi, 'zap'], ['Total baris data', A.angka(total), 'database'], ['Menunggu keputusan', kr.length, 'cekbulat'], ['Integritas audit', s.integritas && s.integritas.ok ? 'Utuh' : 'Terganggu', 'shield']].map(function (k, i) { return '<div class="kartu kpi ringkas stag" style="--i:' + i + '">' + A.ubin(k[2], i === 3 && !(s.integritas && s.integritas.ok) ? 'merah' : 'tint') + '<div class="tumpuk" style="gap:2px"><span class="redup kecil">' + k[0] + '</span><b style="font:700 20px var(--f-judul)">' + e(k[1]) + '</b></div></div>'; }).join('') + '</div>' +
          '<div class="grid g2"><div class="kartu pad"><h3 style="margin-bottom:12px">Spreadsheet database</h3><div class="tumpuk" style="gap:8px">' + Object.keys(s.spreadsheet).map(function (k) { var x = s.spreadsheet[k]; return '<a class="btn lembut penuh" style="justify-content:space-between" href="' + e(x.url) + '" target="_blank" rel="noopener"><span>' + ik('database', 'kecil') + ' ' + e(x.nama) + '</span>' + ik('link', 'kecil') + '</a>'; }).join('') + '</div><p class="redup mini" style="margin-top:10px">Mengubah data langsung di spreadsheet tidak disarankan — gunakan menu Isi Database agar tercatat di audit log.</p></div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Status layanan</h3>' + [['Trigger aktif', (s.trigger || []).join(', ') || 'belum dipasang'], ['Keep-warm', s.keepWarm === 'YA' ? 'Aktif (1 menit)' : 'Mati'], ['Mode', s.demo ? 'Mode Demo' : 'Produksi'], ['Penyimpanan Drive', A.angka((s.drive || {}).terpakai / 1048576, 1) + ' MB'], ['Script Properties', A.angka(s.propsByte / 1024, 1) + ' KB / 500 KB'], ['Cadangan terakhir', s.cadangan ? A.waktu(s.cadangan) : 'belum ada']].map(function (x) { return '<div class="baris rata kecil" style="padding:8px 0;border-bottom:1px solid var(--border-subtle)"><span class="redup">' + x[0] + '</span><b>' + e(x[1]) + '</b></div>'; }).join('') + '</div></div>';
      });
    }
  };

  /* ---------------- PERSETUJUAN ---------------- */
  SUB.persetujuan = {
    render: function (ctx) {
      ctx.st.f = ctx.st.f || 'MENUNGGU';
      return API.baca('koreksi.daftar', ctx.st.f === 'SEMUA' ? {} : { status: ctx.st.f }).then(function (d) {
        ctx.st.d = d || [];
        var lbl = { MUNDUR_STATUS: 'Mundur status', KOREKSI_TANGGAL: 'Koreksi tanggal', KOREKSI_DATA: 'Koreksi data', KOREKSI_PROGRES: 'Buka kembali progres', KOREKSI_KEUANGAN: 'Koreksi keuangan', PENGECUALIAN_WA: 'Pengecualian WA', SERAH_TERIMA: 'Serah terima', PEMBATALAN: 'Pembatalan', STATUS_TERLAMBAT: 'Status tanggal mundur', UBAH_HARGA: 'Ubah harga' };
        return kepalaP('Persetujuan', 'Permintaan koreksi, pembatalan, serah terima, dan status bertanggal mundur — hanya Direktur yang memutuskan', A.segmen('fk', [['MENUNGGU', 'Menunggu'], ['DISETUJUI', 'Disetujui'], ['DITOLAK', 'Ditolak'], ['SEMUA', 'Semua']], ctx.st.f, { terang: true })) +
          (ctx.st.d.length ? '<div class="tumpuk lega">' + ctx.st.d.map(function (r, i) {
            return '<div class="kartu pad stag" style="--i:' + Math.min(i, 8) + '"><div class="baris rata atas bungkus" style="gap:10px"><div class="tumpuk" style="gap:4px;min-width:0"><div class="baris bungkus" style="gap:8px">' + A.chip(lbl[r.Jenis] || r.Jenis, r.Jenis === 'PEMBATALAN' ? 'bahaya' : r.Jenis === 'SERAH_TERIMA' ? 'ok' : 'tint') + '<b>' + e(r.Ringkasan) + '</b></div>' +
              '<span class="redup kecil">Diajukan ' + e(r.PengajuNama) + ' · ' + A.waktu(r.Dibuat) + '</span>' + (r.NilaiLama || r.NilaiBaru ? '<span class="kecil"><span class="redup">' + e(r.NilaiLama) + '</span> → <b>' + e(r.NilaiBaru) + '</b></span>' : '') + '<span class="kecil">Alasan: ' + e(r.Alasan) + '</span>' +
              (r.Status !== 'MENUNGGU' ? '<span class="redup mini">' + e(r.Status) + ' oleh ' + e(r.PenyetujuNama) + ' · ' + A.waktu(r.Diputuskan) + (r.Catatan ? ' · ' + e(r.Catatan) : '') + '</span>' : '') + '</div>' +
              (r.Status === 'MENUNGGU' ? '<div class="baris" style="gap:8px">' + (r.ada && r.ada.bukti ? '<button type="button" class="btn hantu kecil" data-bukti="' + e(r.ID) + '">' + ik('eye', 'kecil') + 'Bukti</button>' : '') + '<button type="button" class="btn bahaya kecil" data-tolak="' + e(r.ID) + '">Tolak</button><button type="button" class="btn brand kecil" data-setuju="' + e(r.ID) + '" data-jenis="' + e(r.Jenis) + '">Setujui</button></div>' : A.chip(r.Status, r.Status === 'DISETUJUI' ? 'ok' : 'bahaya', true)) + '</div></div>';
          }).join('') + '</div>' : '<div class="kartu">' + UI.kosong('Tidak ada permintaan', ctx.st.f === 'MENUNGGU' ? 'Semua permintaan sudah diputuskan.' : '') + '</div>');
      });
    },
    setelah: function (ctx, w) {
      w.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'fk') { ctx.st.f = ev.detail.nilai; MR.Router.tampilkan({ diam: true }); } });
      ctx.on('click', '[data-setuju]', function (b) {
        var id = b.dataset.setuju, jenis = b.dataset.jenis;
        if (jenis === 'SERAH_TERIMA') pinLalu('Konfirmasi serah terima', 'Status konsumen menjadi <b>Serah terima rumah</b>.', function (pin) { return API.tulis('transaksi.konfirmasiSerahTerima', { koreksiId: id, pinKonfirmasi: pin }); });
        else if (jenis === 'PEMBATALAN' || jenis === 'UBAH_HARGA') pinLalu('Setujui ' + (jenis === 'PEMBATALAN' ? 'pembatalan' : 'perubahan harga'), 'Tindakan ini mengubah transaksi & keuangan.', function (pin) { return API.tulis('koreksi.putuskan', { id: id, keputusan: 'DISETUJUI', pinKonfirmasi: pin }); });
        else UI.kerja(b, function () { return API.tulis('koreksi.putuskan', { id: id, keputusan: 'DISETUJUI' }); }).then(selesai, function () { });
      });
      ctx.on('click', '[data-tolak]', function (b) { A.mintaIsian({ judul: 'Tolak permintaan', bahaya: true, ikon: 'x', ok: 'Tolak', label: 'Alasan penolakan', aksi: function (c) { return API.tulis('koreksi.putuskan', { id: b.dataset.tolak, keputusan: 'DITOLAK', catatan: c }); } }).then(selesai); });
      ctx.on('click', '[data-bukti]', function (b) { A.lihatBerkas({ id: b.dataset.bukti, sumber: 'koreksi', judul: 'Bukti permintaan' }); });
    }
  };

  /* ---------------- PENGGUNA & MARKETING ---------------- */
  SUB.pengguna = {
    render: function (ctx) {
      return API.baca('panel.pengguna', {}).then(function (d) {
        ctx.st.d = d;
        return kepalaP('Pengguna & marketing', 'Satu akun = satu peran, satu nomor WhatsApp. Direktur hanya satu. PIN awal ditampilkan sekali saat akun dibuat/di-reset.', '<button type="button" class="btn" data-mkt-baru>' + ik('plus') + 'Marketing/agen</button><button type="button" class="btn brand" data-pg-baru>' + ik('plus') + 'Pengguna baru</button>') +
          '<div class="kartu pad">' + A.tabel({ baris: d.pengguna, semua: true, kolom: [
            { l: 'Pengguna', utama: true, f: function (u) { return '<div class="baris">' + A.avatar(u.nama) + '<div class="tumpuk" style="gap:0"><b>' + e(u.nama) + '</b><span class="redup mini">@' + e(u.username) + ' · ' + e(A.hp(u.wa)) + '</span></div></div>'; } },
            { l: 'Peran', f: function (u) { return A.chip(u.peranLabel, u.peran === 'DIREKTUR' ? 'brand kecil' : 'tint kecil'); } },
            { l: 'Lingkup', f: function (u) { return '<span class="kecil">' + (u.lingkup === 'SEMUA' ? 'Semua data' : 'Sendiri') + (u.lokasi && u.lokasi.length ? ' · ' + u.lokasi.map(function (id) { var p = A.proyek(id); return p ? p.Kode : id; }).join(', ') : '') + '</span>'; } },
            { l: 'Status', f: function (u) { return (u.arsip ? A.chip('Dihapus', 'bahaya kecil', true) : u.aktif ? A.chip('Aktif', 'ok kecil', true) : A.chip('Nonaktif', 'garis kecil', true)) + (u.terkunci ? ' ' + A.chip('Terkunci', 'bahaya kecil') : '') + (u.wajibGanti ? ' ' + A.chip('Wajib ganti PIN', 'warn kecil') : ''); } },
            { l: 'Login terakhir', f: function (u) { return '<span class="redup kecil">' + (u.login ? A.relatif(u.login) : '–') + '</span>'; } },
            { l: '', kelas: 'angka', f: function (u) { return '<div class="baris bungkus" style="gap:4px;justify-content:flex-end">' + (u.arsip ? '' : '<button type="button" class="btn hantu mini" data-pg-ubah="' + e(u.id) + '">' + ik('edit', 'kecil') + 'Ubah</button>') + (u.peran !== 'DIREKTUR' && !u.arsip ? '<button type="button" class="btn hantu mini" data-pg-reset="' + e(u.id) + '">' + ik('key', 'kecil') + 'Reset PIN</button>' : '') + (!u.arsip ? '<button type="button" class="btn hantu mini" data-pg-user="' + e(u.id) + '">' + ik('user', 'kecil') + 'Username</button>' : '') + (u.peran !== 'DIREKTUR' ? (u.arsip   ? '<button type="button" class="btn hantu mini" data-pg-pulih="' + e(u.id) + '">' + ik('refresh', 'kecil') + 'Pulihkan</button>'   : '<button type="button" class="btn hantu mini bahaya" data-pg-hapus="' + e(u.id) + '">' + ik('trash', 'kecil') + 'Hapus</button>') : '') + '</div>'; } }] }) + '</div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Marketing, agen & kanal</h3>' + A.tabel({ baris: d.marketing, semua: true, kolom: [{ l: 'Nama', utama: true, f: function (m) { return '<div class="baris">' + A.avatar(m.Nama, m.Foto, 'kecil') + '<b>' + e(m.Nama) + '</b></div>'; } }, { l: 'Tipe', k: 'Tipe' }, { l: 'WhatsApp', f: function (m) { return e(A.hp(m.WhatsApp)); } }, { l: 'Akun', f: function (m) { return m.PenggunaID ? A.chip('Terhubung', 'ok kecil') : '<span class="redup kecil">–</span>'; } }, { l: 'Status', f: function (m) { return m.Aktif === 'YA' ? A.chip('Aktif', 'ok kecil', true) : A.chip('Nonaktif', 'garis kecil', true); } }, { l: '', kelas: 'angka', f: function (m) { return '<button type="button" class="btn hantu mini" data-mkt-ubah="' + e(m.ID) + '">' + ik('edit', 'kecil') + 'Ubah</button>'; } }] }) + '</div>';
      });
    },
    setelah: function (ctx) {
      var d = ctx.st.d, cari = function (id) { return d.pengguna.filter(function (u) { return u.id === id; })[0]; };
      function formPg(u) {
        A.mintaIsian({ judul: u ? 'Ubah pengguna' : 'Pengguna baru', ikon: 'user', lebar: true, ok: 'Simpan', bidang: [
          { k: 'nama', l: 'Nama lengkap', wajib: true, nilai: u && u.nama, lebar: 'l3' }, { k: 'username', l: 'Username', wajib: true, nilai: u && u.username, lebar: 'l3', ro: !!u },
          { k: 'wa', l: 'WhatsApp', tipe: 'wa', wajib: true, nilai: u && u.wa, lebar: 'l3' }, { k: 'email', l: 'Email', tipe: 'email', nilai: u && u.email, lebar: 'l3' },
          { k: 'peran', l: 'Peran', tipe: 'pilih', wajib: true, opsi: d.peran.filter(function (p) { return p.peran !== 'DIREKTUR' || (u && u.peran === 'DIREKTUR'); }).map(function (p) { return [p.peran, p.label]; }), nilai: u && u.peran, lebar: 'l3', mati: u && u.peran === 'DIREKTUR' },
          { k: 'lingkup', l: 'Lingkup data', tipe: 'pilih', opsi: [['SENDIRI', 'Data sendiri'], ['SEMUA', 'Semua data']], nilai: u ? u.lingkup : 'SENDIRI', kosong: false, lebar: 'l3' },
          { k: 'marketingId', l: 'Terhubung ke marketing', tipe: 'pilih', opsi: d.marketing.map(function (m) { return [m.ID, m.Nama]; }), nilai: u && u.marketingId, lebar: 'l3', bantu: 'Untuk peran Marketing' },
          { k: 'lokasi', l: 'Lokasi tugas (pengawas)', tipe: 'teks', nilai: u && (u.lokasi || []).join(','), lebar: 'l3', bantu: 'ID proyek dipisah koma: ' + (A.boot.proyek || []).map(function (p) { return p.ID + '=' + p.Kode; }).join(', ') },
          { k: 'aktif', l: 'Akun aktif', tipe: 'saklar', nilai: u ? u.aktif : true }],
          aksi: function (v) { return API.tulis('panel.penggunaSimpan', { id: u ? u.id : '', nama: v.nama, username: v.username, wa: v.wa, email: v.email, peran: v.peran || (u && u.peran), lingkup: v.lingkup, marketingId: v.marketingId, lokasi: String(v.lokasi || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean), aktif: v.aktif }); } }).then(function (r) {
          if (!r) return; if (r.data && r.data.pinAwal) tampilPin(r.data.pinAwal, v2nama(r)); else selesai(r);
        });
      }
      function v2nama(r) { return (r.data && r.data.username) || ''; }
      function tampilPin(pin, u) { UI.modal({ judul: 'PIN awal', sub: 'Tampil sekali saja — sampaikan langsung ke pengguna. Pengguna wajib menggantinya saat login pertama.', sempit: true, ikon: 'key', ikonKelas: 'brand', isi: '<div style="text-align:center;font:800 40px var(--f-judul);letter-spacing:.3em;padding:14px 0">' + e(pin) + '</div>' + (u ? '<p class="redup kecil" style="text-align:center">Username: <b>' + e(u) + '</b></p>' : ''), kaki: '<button type="button" class="btn" data-salin>' + ik('copy') + 'Salin</button><button type="button" class="btn brand" data-tutup>Sudah dicatat</button>', saatTutup: function () { API.lupakanCache(); MR.Router.muatUlang(); } }).$('[data-salin]').onclick = function () { A.salin(pin); }; }
      ctx.on('click', '[data-pg-baru]', function () { formPg(null); });
      ctx.on('click', '[data-pg-ubah]', function (b) { formPg(cari(b.dataset.pgUbah)); });
      ctx.on('click', '[data-pg-reset]', function (b) { var u = cari(b.dataset.pgReset); A.mintaPin({ judul: 'Reset PIN ' + u.nama, ringkas: 'PIN baru acak dibuat & sesi lama dicabut.', aksi: function (pin) { return API.tulis('panel.penggunaResetPin', { id: u.id, pinKonfirmasi: pin }); } }).then(function (r) { if (r && r.data) tampilPin(r.data.pinAwal || r.data.pin, u.username); }); });
      ctx.on('click', '[data-pg-user]', function (b) {
        var u = cari(b.dataset.pgUser);
        A.mintaIsian({ judul: 'Ubah username', sub: u.nama + ' · sekarang @' + u.username, ikon: 'user', ok: 'Lanjut',
          bidang: [{ k: 'username', l: 'Username baru', wajib: true, nilai: u.username, bantu: '3–30 karakter: huruf kecil, angka, titik, atau garis.' },
            { k: 'alasan', l: 'Alasan', tipe: 'area', ph: 'mis. ganti nama panggilan, salah ketik saat dibuat' }]
          }).then(function (v) {
          if (!v || !v.username || v.username.toLowerCase() === String(u.username).toLowerCase()) return;
          A.mintaPin({ judul: 'Ubah username ' + u.nama, ringkas: 'Sesi lamanya dicabut. Ia harus masuk memakai username baru.',
            aksi: function (pin) { return API.tulis('panel.penggunaUsername', { id: u.id, username: v.username, alasan: v.alasan, pinKonfirmasi: pin }); } }).then(selesai);
        });
      });
      ctx.on('click', '[data-pg-hapus]', function (b) {
        var u = cari(b.dataset.pgHapus);
        A.mintaIsian({ judul: 'Hapus akun ' + u.nama, bahaya: true, ikon: 'trash', ok: 'Lanjut',
          info: 'Akun diarsipkan, bukan dihapus dari database: riwayat, jejak audit, dan dokumen yang pernah dibuatnya tetap utuh. Ia tidak bisa masuk lagi, dan nomor WhatsApp-nya bebas dipakai akun baru. Bisa dipulihkan.',
          bidang: [{ k: 'alasan', l: 'Alasan penghapusan', tipe: 'area', wajib: true, ph: 'mis. sudah tidak bekerja di sini' }]
          }).then(function (v) {
          if (!v) return;
          A.mintaPin({ judul: 'Konfirmasi hapus akun', ringkas: u.nama + ' (@' + u.username + ')',
            aksi: function (pin) { return API.tulis('panel.penggunaArsip', { id: u.id, alasan: v.alasan, pinKonfirmasi: pin }); } }).then(selesai);
        });
      });
      ctx.on('click', '[data-pg-pulih]', function (b) {
        var u = cari(b.dataset.pgPulih);
        A.mintaPin({ judul: 'Pulihkan akun ' + u.nama, ringkas: 'Akun dikembalikan dalam keadaan nonaktif. Aktifkan lewat tombol Ubah bila perlu.',
          aksi: function (pin) { return API.tulis('panel.penggunaArsip', { id: u.id, pulihkan: true, pinKonfirmasi: pin }); } }).then(selesai);
      });
      function formMkt(m) { A.mintaIsian({ judul: m ? 'Ubah marketing' : 'Marketing / agen baru', ikon: 'users', ok: 'Simpan', bidang: [{ k: 'nama', l: 'Nama', wajib: true, nilai: m && m.Nama }, { k: 'tipe', l: 'Tipe', tipe: 'pilih', opsi: [['Staf', 'Staf'], ['Agen mitra', 'Agen mitra'], ['Referral', 'Referral'], ['Kanal iklan', 'Kanal iklan']], nilai: m ? m.Tipe : 'Agen mitra', kosong: false }, { k: 'wa', l: 'WhatsApp', tipe: 'wa', nilai: m && m.WhatsApp }, { k: 'aktif', l: 'Aktif', tipe: 'saklar', nilai: m ? m.Aktif === 'YA' : true }],
        aksi: function (v) { return API.tulis('panel.marketingSimpan', { id: m ? m.ID : '', nama: v.nama, tipe: v.tipe, wa: v.wa, aktif: v.aktif }); } }).then(selesai); }
      ctx.on('click', '[data-mkt-baru]', function () { formMkt(null); });
      ctx.on('click', '[data-mkt-ubah]', function (b) { formMkt(d.marketing.filter(function (m) { return m.ID === b.dataset.mktUbah; })[0]); });
    }
  };

  /* ---------------- PERAN & IZIN ---------------- */
  SUB.peran = {
    render: function (ctx) {
      return API.baca('panel.peran', {}).then(function (d) {
        ctx.st.d = d;
        return kepalaP('Peran & izin', 'Matriks hak akses per peran — diperiksa di server pada setiap permintaan. Direktur selalu memiliki semua izin.', '<button type="button" class="btn brand" data-peran-baru>' + ik('plus') + 'Peran baru</button>') +
          '<div class="kartu pad"><div class="tabel-wadah"><table class="tabel"><thead><tr><th>Izin</th>' + d.peran.map(function (p) { return '<th>' + e(p.label) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          d.daftarIzin.map(function (z) { return '<tr><td class="kecil"><b>' + e(z.l) + '</b><div class="redup mini mono">' + e(z.k) + '</div></td>' + d.peran.map(function (p) { var v = p.izin[z.k] || ''; return '<td>' + (z.p === 'teks' ? '<input class="inp" style="height:34px;min-width:120px;font-size:12px" data-peran="' + e(p.peran) + '" data-izin="' + e(z.k) + '" value="' + e(v) + '" list="opsi-' + e(z.k.replace('.', '-')) + '">' : '<select class="inp" style="height:34px;min-width:96px;font-size:12px" data-peran="' + e(p.peran) + '" data-izin="' + e(z.k) + '">' + (Array.isArray(z.p) ? z.p : ['TIDAK', 'YA']).map(function (o) { return '<option' + (o === v || (!v && o === (Array.isArray(z.p) ? z.p[0] : 'TIDAK')) ? ' selected' : '') + '>' + e(o) + '</option>'; }).join('') + '</select>') + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>' + d.daftarIzin.filter(function (z) { return z.p === 'teks'; }).map(function (z) { var sar = z.k === 'statistik' ? d.statistik : z.k === 'laporan' ? (d.laporan || []).map(function (l) { return l.kode; }) : z.k === 'dokresmi.buat' ? ['SPR', 'KUITANSI', 'BAST', 'BA_PEMBATALAN'] : z.k === 'status.catat' ? ['1,2,3,5', '4,5,6,7,8,9,10', '1,2,3,4,5,6,7,8,9,10,11'] : []; return '<datalist id="opsi-' + e(z.k.replace('.', '-')) + '">' + sar.map(function (o) { return '<option value="' + e(o) + '">'; }).join('') + '</datalist>'; }).join('') +
          '<div class="baris rata bungkus" style="margin-top:16px;gap:10px"><span class="redup kecil">' + ik('info', 'kecil') + ' Isian multi-nilai dipisah koma (mis. status 1,2,3,5 · statistik konsumen,penjualan).</span><button type="button" class="btn brand" data-simpan-peran>' + ik('cek') + 'Simpan perubahan</button></div></div>';
      });
    },
    setelah: function (ctx, w) {
      var d = ctx.st.d;
      ctx.on('click', '[data-simpan-peran]', function () {
        var ubah = {}; MR.qsa('[data-peran][data-izin]', w).forEach(function (el) { var p = el.dataset.peran; (ubah[p] = ubah[p] || {})[el.dataset.izin] = el.value.trim(); });
        var beda = d.peran.filter(function (p) { return Object.keys(ubah[p.peran] || {}).some(function (k) { return (p.izin[k] || '') !== ubah[p.peran][k] && !(ubah[p.peran][k] === 'TIDAK' && !p.izin[k]); }); });
        if (!beda.length) { UI.toast('Tidak ada perubahan.', 'info'); return; }
        A.mintaIsian({ judul: 'Simpan izin ' + beda.map(function (p) { return p.label; }).join(', '), ikon: 'shield', ok: 'Lanjut' }).then(function (al) {
          if (!al) return; A.mintaPin({ judul: 'Konfirmasi perubahan izin', ringkas: beda.length + ' peran berubah', aksi: function (pin) { return beda.reduce(function (pr, p) { return pr.then(function () { return API.tulis('panel.peranSimpan', { peran: p.peran, label: p.label, izin: ubah[p.peran], alasan: al, pinKonfirmasi: pin }); }); }, Promise.resolve()); } }).then(selesai);
        });
      });
      ctx.on('click', '[data-peran-baru]', function () { A.mintaIsian({ judul: 'Peran baru', ikon: 'shield', ok: 'Lanjut', bidang: [{ k: 'peran', l: 'Kode peran (huruf besar)', wajib: true, ph: 'mis. LEGAL' }, { k: 'label', l: 'Nama tampilan', wajib: true }, { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true }] }).then(function (v) { if (v) A.mintaPin({ judul: 'Buat peran ' + v.label, aksi: function (pin) { return API.tulis('panel.peranSimpan', { peran: v.peran.toUpperCase().replace(/\W/g, '_'), label: v.label, izin: {}, alasan: v.alasan, pinKonfirmasi: pin }); } }).then(selesai); }); });
    }
  };

  /* ---------------- ISI DATABASE ---------------- */
  SUB.database = {
    render: function (ctx) {
      var st = ctx.st; st.hal = st.hal || 1; st.cari = st.cari || '';
      return API.baca('panel.db', {}).then(function (daftar) {
        st.daftar = daftar.tabel; st.tabel = st.tabel || (ctx.q.t || 'Konsumen');
        return API.baca('panel.db', { tabel: st.tabel, halaman: st.hal, per: 30, cari: st.cari, arsip: st.arsip ? 'YA' : '' }).then(function (d) {
          st.d = d;
          var kol = d.kolom.filter(function (c) { return !c.sistem || c.nama === d.pk; }).slice(0, 8);
          return kepalaP('Isi database', 'Lihat & ubah baris setiap tabel. Perubahan wajib beralasan dan tercatat di audit log; data tidak pernah dihapus — hanya diarsipkan.') +
            '<div class="kartu pad"><div class="baris bungkus" style="gap:10px;margin-bottom:14px"><select class="inp" data-tabel style="width:auto;min-width:220px">' + st.daftar.map(function (t) { return '<option value="' + e(t.nama) + '"' + (t.nama === st.tabel ? ' selected' : '') + '>' + e(t.label) + ' (' + t.jumlah + ')</option>'; }).join('') + '</select>' +
            '<div class="inp-ikon tumbuh" style="min-width:200px">' + ik('search') + '<input class="inp" data-cari placeholder="Cari di tabel ini…" value="' + e(st.cari) + '"></div><label class="cek"><input type="checkbox" data-arsip' + (st.arsip ? ' checked' : '') + '> Tampilkan arsip</label></div>' +
            (d.ket ? '<p class="redup kecil" style="margin-bottom:10px">' + ik('info', 'kecil') + ' ' + e(d.ket) + '</p>' : '') +
            '<div class="tabel-wadah"><table class="tabel responsif"><thead><tr>' + kol.map(function (c) { return '<th>' + e(c.nama) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
            (d.baris.length ? d.baris.map(function (r) { return '<tr' + (r.Arsip === 'YA' ? ' style="opacity:.55"' : '') + '>' + kol.map(function (c, i) { var v = r[c.nama]; v = typeof v === 'object' && v !== null ? JSON.stringify(v) : v; return '<td data-l="' + e(c.nama) + '" class="kecil' + (i === 0 ? ' utama-m mono' : '') + '"><span class="potong" style="display:inline-block;max-width:220px">' + e(v) + '</span></td>'; }).join('') + '<td class="angka"><div class="baris" style="gap:4px;justify-content:flex-end">' + (d.ubah ? '<button type="button" class="btn hantu mini" data-ubah="' + e(r[d.pk]) + '">' + ik('edit', 'kecil') + '</button>' : '') + (d.arsip ? '<button type="button" class="btn hantu mini" data-arsipkan="' + e(r[d.pk]) + '" data-pulih="' + (r.Arsip === 'YA' ? 1 : '') + '">' + ik(r.Arsip === 'YA' ? 'refresh' : 'archive', 'kecil') + '</button>' : '') + '</div></td></tr>'; }).join('') : '<tr><td colspan="' + (kol.length + 1) + '" class="redup">Tidak ada baris.</td></tr>') + '</tbody></table></div>' +
            (d.total > d.per ? A.paginasi(d.total, d.halaman, d.per, 'db') : '') + '</div>';
        });
      });
    },
    setelah: function (ctx, w) {
      var st = ctx.st, d = st.d;
      ctx.on('change', '[data-tabel]', function (t) { st.tabel = t.value; st.hal = 1; st.cari = ''; MR.Router.tampilkan({ diam: true }); });
      ctx.on('change', '[data-arsip]', function (t) { st.arsip = t.checked; st.hal = 1; MR.Router.tampilkan({ diam: true }); });
      var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = MR.qs('#isi [data-cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 40); }, 350);
      ctx.on('input', '[data-cari]', function (t) { cariD(t.value); });
      ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); MR.Router.tampilkan({ diam: true }); } });
      ctx.on('click', '[data-ubah]', function (b) {
        var r = d.baris.filter(function (x) { return String(x[d.pk]) === b.dataset.ubah; })[0];
        var bidang = d.kolom.filter(function (c) { return !c.sistem && c.nama !== 'Arsip' && c.nama !== 'ArsipAlasan'; }).map(function (c) { var v = r[c.nama]; return { k: c.nama, l: c.nama, tipe: c.tipe === 'j' ? 'area' : c.tipe === 'n' ? 'angka' : 'teks', nilai: typeof v === 'object' && v !== null ? JSON.stringify(v) : v, lebar: c.tipe === 'j' ? '' : 'l3', ro: v === '••••' }; });
        bidang.push({ k: '_alasan', l: 'Alasan perubahan', tipe: 'area', wajib: true });
        A.mintaIsian({ judul: 'Ubah ' + d.label + ' ' + b.dataset.ubah, ikon: 'edit', lebar: true, ok: 'Simpan', bidang: bidang }).then(function (v) {
          if (!v) return; var data = {}; d.kolom.forEach(function (c) { if (v[c.nama] === undefined || v[c.nama] === '••••') return; var x = v[c.nama], lama = r[c.nama]; if (c.tipe === 'j') { try { x = JSON.parse(x); } catch (er) { } } if (JSON.stringify(x) !== JSON.stringify(lama) && String(x) !== String(lama)) data[c.nama] = x; });
          if (!Object.keys(data).length) { UI.toast('Tidak ada perubahan.', 'info'); return; }
          UI.kerja(null, function () { return API.tulis('panel.dbSimpan', { tabel: d.tabel, id: b.dataset.ubah, data: data, alasan: v._alasan }); }).then(selesai, function (er) { if (er.code === 'PIN_WAJIB') A.mintaPin({ judul: 'PIN diperlukan', aksi: function (pin) { return API.tulis('panel.dbSimpan', { tabel: d.tabel, id: b.dataset.ubah, data: data, alasan: v._alasan, pinKonfirmasi: pin }); } }).then(selesai); });
        });
      });
      ctx.on('click', '[data-arsipkan]', function (b) { var pulih = !!b.dataset.pulih; A.mintaIsian({ judul: (pulih ? 'Pulihkan ' : 'Arsipkan ') + b.dataset.arsipkan, sub: pulih ? '' : 'Baris disembunyikan dari aplikasi namun tetap tersimpan dan dapat dipulihkan.', ikon: pulih ? 'refresh' : 'archive', ok: 'Lanjut' }).then(function (al) { if (al) pinLalu(pulih ? 'Pulihkan data' : 'Arsipkan data', e(d.label) + ' · ' + e(b.dataset.arsipkan), function (pin) { return API.tulis('panel.dbArsip', { tabel: d.tabel, id: b.dataset.arsipkan, alasan: al, pulihkan: pulih, pinKonfirmasi: pin }); }); }); });
    }
  };

  /* ---------------- MASTER DATA ---------------- */
  SUB.master = {
    render: function (ctx) {
      return API.baca('panel.master', {}).then(function (d) {
        var st = ctx.st; st.d = d; st.kel = st.kel || (d.kelompok[0] && d.kelompok[0].kode);
        var baris = d.baris.filter(function (b) { return b.Kelompok === st.kel; });
        return kepalaP('Master data', 'Daftar pilihan yang dipakai di seluruh aplikasi (bank, sumber konsumen, kategori keuangan, alasan, satuan, dll.)', '<button type="button" class="btn brand" data-baru>' + ik('plus') + 'Tambah</button>') +
          '<div class="grid g-1-2"><div class="kartu pad-s"><div class="tumpuk" style="gap:4px">' + d.kelompok.map(function (k) { return '<button type="button" class="btn ' + (k.kode === st.kel ? 'lembut' : 'hantu') + ' penuh" style="justify-content:space-between" data-kel="' + e(k.kode) + '"><span>' + e(k.kode.replace(/_/g, ' ').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); })) + '</span><span class="lencana abu">' + k.jumlah + '</span></button>'; }).join('') + '</div></div>' +
          '<div class="kartu pad">' + A.tabel({ baris: baris, semua: true, kolom: [{ l: '#', k: 'Urut' }, { l: 'Kode', utama: true, f: function (b) { return '<b>' + e(b.Kode) + '</b>'; } }, { l: 'Nama', k: 'Nama' }, { l: 'Data', f: function (b) { return '<span class="mono mini">' + e(JSON.stringify(b.Data || {})).slice(0, 60) + '</span>'; } }, { l: 'Status', f: function (b) { return b.Aktif === 'YA' ? A.chip('Aktif', 'ok kecil', true) : A.chip('Nonaktif', 'garis kecil', true); } }, { l: '', kelas: 'angka', f: function (b) { return '<button type="button" class="btn hantu mini" data-ubah="' + e(b.ID) + '">' + ik('edit', 'kecil') + 'Ubah</button>'; } }] }) + '</div></div>';
      });
    },
    setelah: function (ctx) {
      var st = ctx.st;
      ctx.on('click', '[data-kel]', function (b) { st.kel = b.dataset.kel; MR.Router.tampilkan({ diam: true }); });
      function form(m) { A.mintaIsian({ judul: (m ? 'Ubah ' : 'Tambah ') + st.kel.replace(/_/g, ' ').toLowerCase(), ikon: 'list', ok: 'Simpan', bidang: [{ k: 'kode', l: 'Kode', wajib: true, nilai: m && m.Kode, ro: !!m }, { k: 'nama', l: 'Nama tampilan', wajib: true, nilai: m && m.Nama }, { k: 'urut', l: 'Urutan', tipe: 'angka', nilai: m ? m.Urut : 99 }, { k: 'data', l: 'Data tambahan (JSON)', tipe: 'area', nilai: JSON.stringify((m && m.Data) || {}) }, { k: 'aktif', l: 'Aktif', tipe: 'saklar', nilai: m ? m.Aktif === 'YA' : true }],
        aksi: function (v) { var dt = {}; try { dt = JSON.parse(v.data || '{}'); } catch (x) { throw API.Galat('Data tambahan bukan JSON yang valid.', 'VALIDATION', { data: 'JSON tidak valid.' }); } return API.tulis('panel.masterSimpan', { id: m ? m.ID : '', kelompok: st.kel, kode: v.kode, nama: v.nama, urut: v.urut, data: dt, aktif: v.aktif }); } }).then(selesai); }
      ctx.on('click', '[data-baru]', function () { form(null); });
      ctx.on('click', '[data-ubah]', function (b) { form(st.d.baris.filter(function (x) { return x.ID === b.dataset.ubah; })[0]); });
    }
  };

  /* ---------------- ATURAN BISNIS ---------------- */
  SUB.aturan = {
    render: function (ctx) {
      return Promise.all([API.baca('panel.aturan', {}), API.baca('panel.pengguna', {})]).then(function (h0) {
        ctx.st.d = h0[0]; ctx.st.pg = h0[1].pengguna;
        return kepalaP('Aturan bisnis', 'Setiap perubahan membuat versi baru dengan tanggal berlaku — data lama tetap dinilai dengan aturan pada saat itu. Wajib alasan & PIN.') +
          '<div class="tumpuk lega">' + h0[0].map(function (a) {
            var v = a.nilai, tampil = a.tipe === 'bool' ? (v ? 'Ya' : 'Tidak') : a.tipe === 'pengguna' ? ((ctx.st.pg.filter(function (u) { return u.id === v; })[0] || {}).nama || 'Direktur (bawaan)') : a.tipe === 'sla' ? v.map(function (s) { return s.nama + ': ' + s.target + (s.targetMaks ? '–' + s.targetMaks : '') + ' hr ' + (s.satuan === 'KERJA' ? 'kerja' : 'kal.'); }).join(' · ') : a.tipe === 'persetujuan' ? ((v && v.tingkat && v.tingkat.length) ? v.tingkat.map(function (t) { return (t.maks ? '≤ ' + A.rpS(t.maks) : 'di atasnya') + ': ' + t.penyetuju.join('/'); }).join(' · ') : 'Semua → Direktur') : a.tipe === 'objek' ? Object.keys(v || {}).map(function (k) { return k + ' ' + v[k]; }).join(' · ') : String(v);
            return '<div class="kartu pad-s"><div class="baris rata atas bungkus" style="gap:10px"><div class="tumpuk" style="gap:3px;min-width:0"><b>' + e(a.label) + '</b><span class="kecil" style="overflow-wrap:anywhere">' + e(tampil) + '</span><span class="redup mini">Versi ' + ((a.riwayat[0] || {}).versi || 1) + ' · berlaku ' + A.tgl((a.riwayat[0] || {}).berlaku) + ' · ' + e((a.riwayat[0] || {}).alasan || '') + (a.riwayat.length > 1 ? ' · <a href="javascript:void 0" data-riwayat="' + e(a.kode) + '">' + (a.riwayat.length) + ' versi</a>' : '') + '</span></div><button type="button" class="btn lembut kecil" data-ubah="' + e(a.kode) + '">' + ik('edit', 'kecil') + 'Ubah</button></div></div>';
          }).join('') + '</div>';
      });
    },
    setelah: function (ctx) {
      var d = ctx.st.d, pg = ctx.st.pg;
      ctx.on('click', '[data-riwayat]', function (b) { var a = d.filter(function (x) { return x.kode === b.dataset.riwayat; })[0]; UI.modal({ judul: 'Riwayat versi: ' + a.label, lebar: true, isi: A.tabel({ baris: a.riwayat, semua: true, kolom: [{ l: 'Versi', k: 'versi' }, { l: 'Nilai', f: function (r) { return '<span class="mono mini">' + e(JSON.stringify(r.nilai)).slice(0, 160) + '</span>'; } }, { l: 'Berlaku', f: function (r) { return A.tgl(r.berlaku); } }, { l: 'Oleh / alasan', f: function (r) { return e(r.oleh) + '<div class="redup mini">' + e(r.alasan) + '</div>'; } }] }) }); });
      ctx.on('click', '[data-ubah]', function (b) {
        var a = d.filter(function (x) { return x.kode === b.dataset.ubah; })[0], f;
        if (a.tipe === 'angka') f = [{ k: 'nilai', l: a.label, tipe: 'angka', wajib: true, nilai: a.nilai }];
        else if (a.tipe === 'bool') f = [{ k: 'nilai', l: a.label, tipe: 'saklar', nilai: !!a.nilai }];
        else if (a.tipe === 'pengguna') f = [{ k: 'nilai', l: a.label, tipe: 'pilih', opsi: pg.filter(function (u) { return u.aktif; }).map(function (u) { return [u.id, u.nama + ' · ' + u.peranLabel]; }), nilai: a.nilai, ph: 'Direktur (bawaan)' }];
        else f = [{ k: 'nilai', l: a.label + ' (JSON)', tipe: 'area', baris: 8, wajib: true, nilai: JSON.stringify(a.nilai, null, 1), bantu: a.tipe === 'persetujuan' ? 'Contoh: {"tingkat":[{"maks":10000000,"penyetuju":["KEUANGAN"]},{"maks":0,"penyetuju":["DIREKTUR"]}]} — maks 0 = tanpa batas.' : '' }];
        f.push({ k: 'berlakuMulai', l: 'Berlaku mulai', tipe: 'tgl', nilai: A.hariIni(), lebar: 'l3' }, { k: 'alasan', l: 'Alasan perubahan', tipe: 'area', wajib: true });
        A.mintaIsian({ judul: 'Ubah aturan', sub: e(a.label), ikon: 'sliders', lebar: a.tipe !== 'angka', ok: 'Lanjut', bidang: f }).then(function (v) {
          if (!v) return; var nilai = v.nilai;
          if (['sla', 'persetujuan', 'objek'].indexOf(a.tipe) > -1) { try { nilai = JSON.parse(v.nilai); } catch (x) { UI.toast('JSON tidak valid.', 'warn'); return; } }
          pinLalu('Konfirmasi aturan baru', e(a.label), function (pin) { return API.tulis('panel.aturanSimpan', { kode: a.kode, nilai: nilai, berlakuMulai: v.berlakuMulai, alasan: v.alasan, pinKonfirmasi: pin }); });
        });
      });
    }
  };

  /* ---------------- TAHAP & QC ---------------- */
  SUB.tahap = {
    render: function (ctx) {
      return API.baca('panel.tahap', {}).then(function (d) {
        ctx.st.d = d; var v = d.versi.filter(function (x) { return x.versi === d.terkini; })[0] || d.versi[0], qc = d.qc[0] || { butir: [] };
        return kepalaP('Tahap pembangunan & QC', 'Templat tahap berversi: unit yang sedang berjalan tetap memakai versi lamanya. Total bobot wajib 100%.') +
          '<div class="grid g2"><div class="kartu pad"><div class="kartu-kepala"><div><h2>Templat tahap v' + v.versi + '</h2><div class="sub">Dipakai ' + v.dipakai + ' unit · berlaku ' + A.tgl(v.berlaku) + '</div></div></div><div id="ed-tahap" class="tumpuk" style="gap:8px">' +
          v.tahap.map(function (t) { return '<div class="baris" style="gap:8px" data-t><span class="kode" style="min-width:30px;justify-content:center">' + t.urut + '</span><input class="inp" data-n value="' + e(t.nama) + '" style="flex:2"><input class="inp" type="number" data-b value="' + t.bobot + '" style="width:80px" aria-label="Bobot"><input class="inp" data-l value="' + e(t.lingkup || '') + '" style="flex:3" placeholder="Lingkup"></div>'; }).join('') +
          '</div><div class="baris rata" style="margin-top:12px"><button type="button" class="btn hantu kecil" data-tambah-t>' + ik('plus', 'kecil') + 'Tahap</button><span class="kecil">Total bobot: <b id="tot-bobot">100</b>%</span><button type="button" class="btn brand kecil" data-simpan-t>' + ik('cek', 'kecil') + 'Simpan versi baru</button></div></div>' +
          '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Daftar periksa QC</h2><div class="sub">Pemeriksa: diatur di Aturan Bisnis → Pemeriksa QC</div></div></div><div id="ed-qc" class="tumpuk" style="gap:8px">' +
          qc.butir.map(function (b) { return '<div class="baris" style="gap:8px" data-q><span class="kode" style="min-width:30px;justify-content:center">' + b.urut + '</span><input class="inp" data-n value="' + e(b.butir) + '" style="flex:2"><input class="inp" data-k value="' + e(b.ket || '') + '" style="flex:3" placeholder="Keterangan"></div>'; }).join('') +
          '</div><div class="baris rata" style="margin-top:12px"><button type="button" class="btn hantu kecil" data-tambah-q>' + ik('plus', 'kecil') + 'Butir</button><button type="button" class="btn brand kecil" data-simpan-q>' + ik('cek', 'kecil') + 'Simpan QC</button></div></div></div>';
      });
    },
    setelah: function (ctx, w) {
      function hitung() { var t = 0; MR.qsa('[data-t] [data-b]', w).forEach(function (i) { t += Number(i.value) || 0; }); w.querySelector('#tot-bobot').textContent = t; w.querySelector('#tot-bobot').style.color = t === 100 ? 'var(--ok-teks)' : 'var(--bahaya-teks)'; return t; }
      hitung(); w.addEventListener('input', hitung);
      ctx.on('click', '[data-tambah-t]', function () { var n = MR.qsa('[data-t]', w).length + 1; w.querySelector('#ed-tahap').insertAdjacentHTML('beforeend', '<div class="baris" style="gap:8px" data-t><span class="kode" style="min-width:30px;justify-content:center">' + n + '</span><input class="inp" data-n style="flex:2"><input class="inp" type="number" data-b value="0" style="width:80px"><input class="inp" data-l style="flex:3" placeholder="Lingkup"></div>'); });
      ctx.on('click', '[data-tambah-q]', function () { var n = MR.qsa('[data-q]', w).length + 1; w.querySelector('#ed-qc').insertAdjacentHTML('beforeend', '<div class="baris" style="gap:8px" data-q><span class="kode" style="min-width:30px;justify-content:center">' + n + '</span><input class="inp" data-n style="flex:2"><input class="inp" data-k style="flex:3" placeholder="Keterangan"></div>'); });
      ctx.on('click', '[data-simpan-t]', function () {
        if (hitung() !== 100) { UI.toast('Total bobot harus 100%.', 'warn'); return; }
        var tahap = MR.qsa('[data-t]', w).map(function (r) { return { nama: r.querySelector('[data-n]').value.trim(), bobot: Number(r.querySelector('[data-b]').value), lingkup: r.querySelector('[data-l]').value.trim() }; }).filter(function (t) { return t.nama; });
        A.mintaIsian({ judul: 'Simpan templat tahap baru', sub: 'Unit baru memakai versi ini; unit berjalan tetap versi lama.', ikon: 'hammer', ok: 'Lanjut' }).then(function (al) { if (al) pinLalu('Konfirmasi templat tahap', tahap.length + ' tahap', function (pin) { return API.tulis('panel.tahapSimpan', { tahap: tahap, alasan: al, pinKonfirmasi: pin }); }); });
      });
      ctx.on('click', '[data-simpan-q]', function () {
        var butir = MR.qsa('[data-q]', w).map(function (r) { return { butir: r.querySelector('[data-n]').value.trim(), ket: r.querySelector('[data-k]').value.trim() }; }).filter(function (b) { return b.butir; });
        A.mintaIsian({ judul: 'Simpan daftar periksa QC', ikon: 'clipboard', ok: 'Lanjut' }).then(function (al) { if (al) pinLalu('Konfirmasi QC', butir.length + ' butir', function (pin) { return API.tulis('panel.qcSimpan', { butir: butir, proyekId: '', alasan: al, pinKonfirmasi: pin }); }); });
      });
    }
  };

  /* ---------------- PROYEK & UNIT ---------------- */
  SUB.proyek = {
    render: function (ctx) {
      return API.baca('dashboard.data', {}).then(function (d) {
        var pr = A.boot.proyek || [];
        return kepalaP('Proyek & unit', 'Tambah proyek perumahan, tahap, dan kavling secara massal. Kode unit otomatis: KODE-TAHAP-BLOK-NNN.', '<button type="button" class="btn" data-massal>' + ik('layers') + 'Tambah unit massal</button><button type="button" class="btn brand" data-baru>' + ik('plus') + 'Proyek baru</button>') +
          '<div class="grid g2">' + pr.map(function (p) { var s = (d.proyek || []).filter(function (x) { return x.id === p.ID; })[0] || {}; return '<div class="kartu" style="overflow:hidden"><div class="baris" style="gap:0;align-items:stretch"><img src="' + e(A.urlBerkas(s.foto)) + '" alt="" style="width:160px;object-fit:cover;flex:none"><div style="padding:16px 18px;min-width:0" class="tumbuh"><div class="baris rata"><span class="kode">' + e(p.Kode) + '</span>' + A.chip(p.Tipe, 'tint kecil') + '</div><h3 style="margin:8px 0 2px">' + e(p.Nama) + '</h3><div class="redup kecil">' + e(p.Lokasi) + ' · radius ' + (p.RadiusM || 300) + ' m</div><div class="kecil" style="margin-top:8px">' + (s.total || p.JumlahKavling || 0) + ' kavling · ' + (s.terjual || 0) + ' terjual · progres ' + (s.progres || 0) + '%</div><div class="baris bungkus" style="gap:6px;margin-top:10px"><button type="button" class="btn kecil" data-tambahunit="' + e(p.ID) + '">' + ik('plus') + 'Tambah unit</button><button type="button" class="btn lembut mini" data-ubah="' + e(p.ID) + '">' + ik('edit', 'kecil') + 'Ubah</button><button type="button" class="btn lembut mini" data-blok="' + e(p.ID) + '">' + ik('layers', 'kecil') + 'Blok</button><a class="btn hantu mini" href="#/kavling?p=' + e(p.ID) + '">' + ik('map', 'kecil') + 'Peta</a></div></div></div></div>'; }).join('') + '</div>' +
          '<div class="kartu pad"><h3>Ubah satu unit</h3><p class="redup kecil" style="margin:4px 0 12px">Ubah harga, tipe, status khusus (tidak dijual / kapling / kantor / belum rilis), pengawas, atau target unit.</p><div class="baris bungkus" style="gap:8px"><input class="inp" id="kode-unit" placeholder="Kode unit, mis. AKP2-T3-A-012" style="max-width:320px"><button type="button" class="btn" data-unit>' + ik('edit') + 'Ubah unit</button></div></div>';
      });
    },
    setelah: function (ctx, w) {
      function form(p) {
        A.mintaIsian({ judul: p ? 'Ubah proyek' : 'Proyek baru', ikon: 'building', lebar: true, ok: 'Simpan', bidang: [
          { k: 'kode', l: 'Kode proyek', wajib: true, nilai: p && p.Kode, lebar: 'l2', ro: !!p, ph: 'AKP6' }, { k: 'nama', l: 'Nama proyek', wajib: true, nilai: p && p.Nama, lebar: 'l4' },
          { k: 'lokasi', l: 'Lokasi', nilai: p && p.Lokasi, lebar: 'l3' }, { k: 'tipe', l: 'Segmen', tipe: 'pilih', opsi: [['Subsidi', 'Subsidi'], ['Komersial', 'Komersial'], ['Campuran', 'Campuran']], nilai: p ? p.Tipe : 'Subsidi', kosong: false, lebar: 'l3' },
          { k: 'lat', l: 'Latitude', tipe: 'angka', nilai: p && p.Lat, lebar: 'l2' }, { k: 'lng', l: 'Longitude', tipe: 'angka', nilai: p && p.Lng, lebar: 'l2' }, { k: 'radiusM', l: 'Radius GPS (m)', tipe: 'angka', nilai: p ? p.RadiusM : 300, lebar: 'l2' },
          { k: 'tahap', l: 'Tahap pertama (kode)', nilai: p ? '' : 'T1', lebar: 'l3', bantu: 'Untuk proyek baru' }, { k: 'rab', l: 'RAB total', tipe: 'rp', lebar: 'l3' }, { k: 'foto', l: 'Foto proyek', tipe: 'berkas', terima: 'image/*' }],
          aksi: function (v) { return API.tulis('panel.proyekSimpan', { id: p ? p.ID : '', kode: v.kode, nama: v.nama, lokasi: v.lokasi, tipe: v.tipe, lat: v.lat, lng: v.lng, radiusM: v.radiusM, tahap: v.tahap ? [{ kode: v.tahap, nama: 'Tahap ' + v.tahap.replace(/\D/g, '') }] : undefined, rab: v.rab, foto: v.foto }); } }).then(selesai);
      }
      /* Tambah SATU unit pada satu proyek. Berbeda dari "Tambah unit massal"
         yang membuat serentetan nomor sekaligus. */
      function formUnitBaru(proyekId) {
        var p = A.proyek(proyekId) || {}, th = (A.boot.tahap || []).filter(function (t) { return t.ProyekID === proyekId; });
        A.mintaIsian({ judul: 'Tambah unit · ' + (p.Kode || ''), sub: p.Nama || '', ikon: 'home', lebar: true, ok: 'Tambah unit', bidang: [
          { k: 'tahapId', l: 'Tahap', tipe: 'pilih', opsi: th.map(function (t) { return [t.ID, t.Nama]; }), nilai: th.length === 1 ? th[0].ID : '', ph: th.length ? 'Tanpa tahap' : 'Proyek ini belum punya tahap', lebar: 'l3' },
          { k: 'blok', l: 'Blok', wajib: true, lebar: 'l2', ph: 'A' },
          { k: 'nomor', l: 'Nomor', wajib: true, lebar: 'l2', ph: '1' },
          { k: 'tipe', l: 'Tipe rumah', tipe: 'pilih', wajib: true, opsi: A.master('TIPE_RUMAH').map(function (t) { return [t.kode, t.nama]; }), lebar: 'l3' },
          { k: 'segmen', l: 'Segmen', tipe: 'pilih', opsi: [['Subsidi', 'Subsidi'], ['Komersial', 'Komersial']], nilai: p.Tipe === 'Komersial' ? 'Komersial' : 'Subsidi', kosong: false, lebar: 'l2' },
          { k: 'harga', l: 'Harga standar', tipe: 'rp', wajib: true, lebar: 'l3' },
          { k: 'lt', l: 'Luas tanah (m²)', tipe: 'angka', lebar: 'l2' },
          { k: 'lb', l: 'Luas bangunan (m²)', tipe: 'angka', lebar: 'l2' },
          { k: 'hook', l: 'Hook / sudut', tipe: 'saklar', lebar: 'l2' },
          { k: 'target', l: 'Target selesai', tipe: 'tgl', lebar: 'l3' },
          { k: 'foto', l: 'Foto rumah (opsional)', tipe: 'berkas', terima: 'image/*', bantu: 'Kalau dikosongkan, unit memakai foto proyek.' }],
          aksi: function (v) { return API.tulis('panel.unitSimpan', Object.assign({ proyekId: proyekId }, v)); } }).then(selesai);
      }
      ctx.on('click', '[data-tambahunit]', function (b) { formUnitBaru(b.dataset.tambahunit); });
      /* Kelola blok: ganti nama / hapus blok yang semua unitnya belum terpakai */
      function kelolaBlok(proyekId) {
        API.baca('panel.blokDaftar', { proyekId: proyekId }, { segar: true }).then(function (d) {
          var daftar = d.blok || [], pr = d.proyek || {};
          var baris = daftar.map(function (b, i) {
            var bersih = !b.terpakai, rentang = b.min !== null ? ' · nomor ' + b.min + (b.max !== b.min ? '–' + b.max : '') : '';
            return '<div class="baris rata bungkus" style="gap:10px;padding:12px 0;border-top:1px solid var(--border-subtle)"><div class="tumbuh" style="min-width:200px"><b>Blok ' + e(b.blok) + '</b>' + (b.tahap ? ' <span class="redup kecil">· ' + e(b.tahap) + '</span>' : '') +
              '<div class="redup kecil">' + b.jumlah + ' unit' + rentang + '</div>' +
              (bersih ? A.chip('Belum terpakai — bisa diubah', 'ok kecil', true) : '<div class="kecil" style="margin-top:4px;color:var(--warn-teks)">' + b.terpakai + ' unit terpakai (' + e(b.alasan.join(', ')) + ') — blok ini terkunci' + (b.terpakai < b.jumlah ? ', tetapi ' + (b.jumlah - b.terpakai) + ' unit lain masih bisa dihapus lewat Hapus unit' : '') + '</div>') + '</div>' +
              '<div class="baris bungkus" style="gap:6px"><button type="button" class="btn lembut mini" data-blok-ubah="' + i + '"' + (bersih ? '' : ' disabled') + '>' + ik('edit', 'kecil') + 'Ganti nama</button><button type="button" class="btn lembut mini" data-blok-unit="' + i + '"' + (b.terpakai < b.jumlah ? '' : ' disabled') + '>' + ik('trash', 'kecil') + 'Hapus unit</button><button type="button" class="btn bahaya mini" data-blok-hapus="' + i + '"' + (bersih ? '' : ' disabled') + '>' + ik('trash', 'kecil') + 'Hapus blok</button></div></div>';
          }).join('');
          var m = UI.modal({ judul: 'Kelola blok · ' + (pr.kode || ''), sub: pr.nama || '', ikon: 'layers', ikonKelas: 'tint', lebar: true,
            isi: '<div class="blok-sub kecil" style="margin-bottom:6px">Ganti nama blok, hapus beberapa unitnya, atau hapus seluruh blok. Unit yang sudah terpakai (punya konsumen, progres, foto, QC, laporan, transaksi keuangan, atau permintaan material) tidak bisa dihapus.</div>' +
              (baris || UI.kosong('Belum ada unit', 'Tambah unit lewat tombol Tambah unit atau Tambah unit massal.')),
            kaki: '<button type="button" class="btn" data-tutup>Tutup</button>' });
          m.isi.addEventListener('click', function (ev) {
            var tu = ev.target.closest('[data-blok-unit]'); if (tu && !tu.disabled) { m.tutup(); pilihUnit(pr, daftar[Number(tu.dataset.blokUnit)]); return; }
            var t = ev.target.closest('[data-blok-ubah],[data-blok-hapus]'); if (!t || t.disabled) return;
            var b = daftar[Number(t.dataset.blokUbah !== undefined ? t.dataset.blokUbah : t.dataset.blokHapus)], dasar = { proyekId: pr.id, tahapId: b.tahapId, blok: b.blok };
            m.tutup();
            if (t.dataset.blokUbah !== undefined) {
              A.mintaIsian({ judul: 'Ganti nama Blok ' + b.blok, sub: pr.nama, ikon: 'edit', ok: 'Lanjut',
                info: 'Semua ' + b.jumlah + ' unit di blok ini pindah ke nama blok baru, dan kode unitnya ikut berubah. Kalau nama baru sudah dipakai blok lain dengan nomor berbeda, keduanya digabung.',
                bidang: [{ k: 'blokBaru', l: 'Nama blok baru', wajib: true, ph: 'mis. B', bantu: 'Huruf dan angka saja, tanpa spasi.' }, { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true, ph: 'mis. salah ketik nama blok' }]
              }).then(function (v) {
                if (!v) return;
                var nama = String(v.blokBaru).trim().toUpperCase();
                if (!/^[A-Z0-9]{1,10}$/.test(nama)) { UI.toast('Nama blok hanya huruf dan angka, tanpa spasi (maks 10).', 'warn'); return; }
                A.mintaPin({ judul: 'Konfirmasi ganti nama blok', ringkas: 'Blok ' + e(b.blok) + ' → Blok ' + e(nama) + ' · ' + b.jumlah + ' unit',
                  aksi: function (pin) { return API.tulis('panel.blokUbah', Object.assign({ blokBaru: nama, alasan: v.alasan, pinKonfirmasi: pin }, dasar)); } }).then(selesai);
              });
            } else {
              A.mintaIsian({ judul: 'Hapus Blok ' + b.blok, sub: pr.nama, bahaya: true, ikon: 'trash', ok: 'Lanjut',
                info: b.jumlah + ' unit di blok ini dihapus permanen dari data proyek dan tidak bisa dibatalkan. Penghapusan tercatat di audit log. Setelah itu Anda bisa membuat ulang blok yang benar lewat Tambah unit massal.',
                bidang: [{ k: 'alasan', l: 'Alasan penghapusan', tipe: 'area', wajib: true, ph: 'mis. blok salah dibuat' }]
              }).then(function (v) {
                if (!v) return;
                A.mintaPin({ judul: 'Konfirmasi hapus blok', ringkas: 'Hapus Blok ' + e(b.blok) + ' · ' + b.jumlah + ' unit · ' + e(pr.nama || ''),
                  aksi: function (pin) { return API.tulis('panel.blokHapus', Object.assign({ alasan: v.alasan, pinKonfirmasi: pin }, dasar)); } }).then(selesai);
              });
            }
          });
        }, UI.galat);
      }
      /* Pilih satu atau beberapa unit dalam satu blok untuk dihapus */
      function pilihUnit(pr, b) {
        var dasar = { proyekId: pr.id, tahapId: b.tahapId, blok: b.blok };
        API.baca('panel.unitDaftar', dasar, { segar: true }).then(function (d) {
          var unit = d.unit || [], bebas = unit.filter(function (u) { return !u.alasan.length; });
          var m = UI.modal({ judul: 'Hapus unit · Blok ' + b.blok, sub: pr.nama, ikon: 'trash', ikonKelas: 'tint', lebar: true,
            isi: '<div class="blok-sub kecil" style="margin-bottom:12px">Centang unit yang mau dihapus. Unit yang sudah terpakai tidak bisa dicentang.</div>' +
              '<label class="cek" style="margin-bottom:10px"><input type="checkbox" data-semua> <b>Pilih semua yang belum terpakai (' + bebas.length + ')</b></label>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:0 16px">' + unit.map(function (u) {
                return '<label class="cek" style="padding:9px 0;border-top:1px solid var(--border-subtle);align-items:flex-start' + (u.alasan.length ? ';opacity:.6' : '') + '"><input type="checkbox" style="flex:none" data-u="' + e(u.kode) + '"' + (u.alasan.length ? ' disabled' : '') + '><span><b>' + e(u.kode) + '</b><span class="redup kecil" style="display:block">' + (u.alasan.length ? 'Terpakai: ' + e(u.alasan.join(', ')) : 'No. ' + e(u.nomor) + ' · tipe ' + e(u.tipe)) + '</span></span></label>';
              }).join('') + '</div>',
            kaki: '<button type="button" class="btn" data-balik>Kembali</button><button type="button" class="btn bahaya" data-hapus disabled>Pilih unit dulu</button>' });
          var semua = m.$('[data-semua]'), tb = m.$('[data-hapus]');
          function kotak() { return [].slice.call(m.isi.querySelectorAll('[data-u]:not(:disabled)')); }
          function terpilih() { return kotak().filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.u; }); }
          m.isi.addEventListener('change', function (ev) {
            if (ev.target === semua) kotak().forEach(function (x) { x.checked = semua.checked; });
            var n = terpilih().length; semua.checked = n > 0 && n === bebas.length; semua.indeterminate = n > 0 && n < bebas.length;
            tb.disabled = !n; tb.textContent = n ? 'Hapus ' + n + ' unit' : 'Pilih unit dulu';
          });
          m.$('[data-balik]').onclick = function () { m.tutup(); kelolaBlok(pr.id); };
          tb.onclick = function () {
            var kode = terpilih(); if (!kode.length) return; m.tutup();
            var sebut = kode.slice(0, 6).join(', ') + (kode.length > 6 ? ', dan ' + (kode.length - 6) + ' lainnya' : '');
            A.mintaIsian({ judul: 'Hapus ' + kode.length + ' unit', sub: 'Blok ' + b.blok + ' · ' + pr.nama, bahaya: true, ikon: 'trash', ok: 'Lanjut',
              info: sebut + ' dihapus permanen dan tidak bisa dibatalkan. Penghapusan tercatat di audit log.' + (kode.length === unit.length ? ' Semua unit blok ini dipilih, jadi Blok ' + b.blok + ' ikut hilang.' : ''),
              bidang: [{ k: 'alasan', l: 'Alasan penghapusan', tipe: 'area', wajib: true, ph: 'mis. nomor unit kelebihan' }]
            }).then(function (v) {
              if (!v) return;
              A.mintaPin({ judul: 'Konfirmasi hapus unit', ringkas: 'Hapus ' + kode.length + ' unit di Blok ' + e(b.blok) + ' · ' + e(pr.nama || ''),
                aksi: function (pin) { return API.tulis('panel.unitHapus', Object.assign({ kode: kode, alasan: v.alasan, pinKonfirmasi: pin }, dasar)); } }).then(selesai);
            });
          };
        }, UI.galat);
      }
      ctx.on('click', '[data-blok]', function (b) { kelolaBlok(b.dataset.blok); });
      ctx.on('click', '[data-baru]', function () { form(null); });
      ctx.on('click', '[data-ubah]', function (b) { form(A.proyek(b.dataset.ubah)); });
      ctx.on('click', '[data-massal]', function () {
        var pr = A.boot.proyek || [], th = A.boot.tahap || [];
        A.mintaIsian({ judul: 'Tambah unit massal', ikon: 'layers', lebar: true, ok: 'Buat unit', bidang: [
          { k: 'proyekId', l: 'Proyek', tipe: 'pilih', wajib: true, opsi: pr.map(function (p) { return [p.ID, p.Nama]; }), lebar: 'l3' }, { k: 'tahapId', l: 'Tahap', tipe: 'pilih', wajib: true, opsi: th.map(function (t) { return [t.ID, (A.proyek(t.ProyekID) || {}).Kode + ' · ' + t.Nama]; }), lebar: 'l3' },
          { k: 'blok', l: 'Blok', wajib: true, lebar: 'l2', ph: 'C' }, { k: 'dari', l: 'Nomor dari', tipe: 'angka', wajib: true, nilai: 1, lebar: 'l2' }, { k: 'sampai', l: 'Sampai', tipe: 'angka', wajib: true, nilai: 20, lebar: 'l2' },
          { k: 'tipe', l: 'Tipe rumah', tipe: 'pilih', wajib: true, opsi: A.master('TIPE_RUMAH').map(function (t) { return [t.kode, t.nama]; }), lebar: 'l2' }, { k: 'segmen', l: 'Segmen', tipe: 'pilih', opsi: [['Subsidi', 'Subsidi'], ['Komersial', 'Komersial']], kosong: false, lebar: 'l2' }, { k: 'harga', l: 'Harga standar', tipe: 'rp', wajib: true, lebar: 'l2' },
          { k: 'lt', l: 'Luas tanah (m²)', tipe: 'angka', lebar: 'l3' }, { k: 'lb', l: 'Luas bangunan (m²)', tipe: 'angka', lebar: 'l3' }],
          aksi: function (v) { return API.tulis('panel.unitMassal', v); } }).then(selesai);
      });
      ctx.on('click', '[data-unit]', function () {
        var kode = w.querySelector('#kode-unit').value.trim().toUpperCase(); if (!kode) return;
        API.baca('kavling.detail', { kode: kode }, { segar: true }).then(function (d) {
          var u = d.unit;
          A.mintaIsian({ judul: 'Ubah unit ' + kode, ikon: 'home', lebar: true, ok: 'Simpan', bidang: [{ k: 'harga', l: 'Harga standar', tipe: 'rp', nilai: u.harga, lebar: 'l3' }, { k: 'tipe', l: 'Tipe', tipe: 'pilih', opsi: A.master('TIPE_RUMAH').map(function (t) { return [t.kode, t.nama]; }), nilai: u.tipe, lebar: 'l3' }, { k: 'lt', l: 'LT', tipe: 'angka', nilai: u.lt, lebar: 'l2' }, { k: 'lb', l: 'LB', tipe: 'angka', nilai: u.lb, lebar: 'l2' }, { k: 'hook', l: 'Hook / sudut', tipe: 'saklar', nilai: u.hook, lebar: 'l2' },
            { k: 'statusKhusus', l: 'Status khusus', tipe: 'pilih', opsi: [['TIDAK_DIJUAL', 'Tidak dijual'], ['TANAH_KAPLING', 'Tanah kapling'], ['KANTOR', 'Kantor/fasilitas'], ['BELUM_RILIS', 'Belum dirilis']], nilai: u.khusus, ph: 'Normal (dijual)', lebar: 'l3' }, { k: 'target', l: 'Target selesai', tipe: 'tgl', nilai: u.target, lebar: 'l3' }, { k: 'catatan', l: 'Catatan', tipe: 'area', nilai: u.catatan }, { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true }],
            aksi: function (v) { return API.tulis('panel.unitSimpan', Object.assign({ kode: kode }, v)); } }).then(selesai);
        }, UI.galat);
      });
    }
  };

  /* ---------------- IDENTITAS & TAMPILAN ---------------- */
  function kontras(a, b) { function L(h) { h = String(h).replace('#', ''); var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; } var x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  SUB.tampilan = {
    render: function (ctx) {
      return API.baca('panel.pengaturan', {}).then(function (d) {
        var p = d.pengaturan, idn = d.identitas, t = idn.tema, w = t.warna, kv = t.kavling, poin = idn.loginPoin || [];
        ctx.st.d = d;
        var warnaF = [['utama', 'Warna utama'], ['aksen', 'Aksen'], ['gradA', 'Gradien awal'], ['gradB', 'Gradien akhir'], ['latar', 'Latar'], ['kartu', 'Kartu'], ['teks', 'Teks'], ['teks2', 'Teks sekunder'], ['gelap', 'Gelap'], ['sukses', 'Sukses'], ['peringatan', 'Peringatan'], ['bahaya', 'Bahaya']];
        return kepalaP('Identitas & tampilan', 'Nama, logo, warna, teks login, dan animasi langsung berlaku untuk semua pengguna tanpa deploy ulang.', '<button type="button" class="btn" data-bawaan>' + ik('refresh') + 'Kembalikan bawaan</button><button type="button" class="btn brand" data-simpan>' + ik('cek') + 'Simpan</button>') +
          '<div class="grid g-3-2"><div class="tumpuk lega"><div class="kartu pad"><h3 style="margin-bottom:12px">Identitas</h3>' + A.form([{ k: 'APP_NAMA', l: 'Nama aplikasi', nilai: p.APP_NAMA, lebar: 'l3' }, { k: 'APP_TAGLINE', l: 'Tagline', nilai: p.APP_TAGLINE, lebar: 'l3' }, { k: 'PERUSAHAAN', l: 'Nama perusahaan (kop dokumen)', nilai: p.PERUSAHAAN, lebar: 'l3' }, { k: 'KOTA', l: 'Kota', nilai: p.KOTA, lebar: 'l3' },
            { k: 'ALAMAT_PERUSAHAAN', l: 'Alamat perusahaan', tipe: 'area', baris: 2, nilai: p.ALAMAT_PERUSAHAAN }, { k: 'TELEPON', l: 'Telepon', nilai: p.TELEPON, lebar: 'l2' }, { k: 'EMAIL_PERUSAHAAN', l: 'Email', nilai: p.EMAIL_PERUSAHAAN, lebar: 'l2' }, { k: 'NPWP', l: 'NPWP', nilai: p.NPWP, lebar: 'l2' }, { k: 'REKENING_PERUSAHAAN', l: 'Rekening perusahaan (kuitansi)', nilai: p.REKENING_PERUSAHAAN }]) + '</div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Halaman login</h3>' + A.form([{ k: 'LOGIN_JUDUL', l: 'Judul', tipe: 'area', baris: 2, nilai: p.LOGIN_JUDUL }, { k: 'LOGIN_SUB', l: 'Sub judul', tipe: 'area', baris: 2, nilai: p.LOGIN_SUB }].concat([0, 1, 2].map(function (i) { return '<div class="fld" style="grid-column:1/-1"><label>Poin ' + (i + 1) + '</label><div class="baris" style="gap:8px"><input class="inp" data-poin-judul="' + i + '" value="' + e((poin[i] || {}).judul || '') + '" placeholder="Judul"><input class="inp" data-poin-sub="' + i + '" value="' + e((poin[i] || {}).sub || '') + '" placeholder="Keterangan"></div></div>'; }))) + '</div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Warna</h3><div class="grid g4" style="gap:12px">' + warnaF.map(function (f) { return '<label class="tumpuk kecil" style="gap:6px"><span>' + f[1] + '</span><span class="baris" style="gap:6px"><input type="color" data-warna="' + f[0] + '" value="' + e(w[f[0]]) + '" style="width:44px;height:38px;border:1px solid var(--border-subtle);border-radius:10px;padding:2px;background:#fff"><span class="mono mini">' + e(w[f[0]]) + '</span></span></label>'; }).join('') + '</div><div id="cek-kontras" style="margin-top:14px"></div>' +
          '<h4 style="margin:16px 0 10px">Warna peta kavling</h4><div class="grid g4" style="gap:12px">' + Object.keys(kv).map(function (k) { return '<label class="tumpuk kecil" style="gap:6px"><span>' + e(k) + '</span><input type="color" data-kv="' + e(k) + '" value="' + e(kv[k]) + '" style="width:44px;height:38px;border:1px solid var(--border-subtle);border-radius:10px;padding:2px;background:#fff"></label>'; }).join('') + '</div></div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Animasi & lainnya</h3>' + A.form([{ k: 'ANIMASI', l: 'Mode animasi', tipe: 'pilih', opsi: [['normal', 'Normal'], ['kurang', 'Dikurangi'], ['mati', 'Mati']], nilai: p.ANIMASI, kosong: false, lebar: 'l2' }, { k: 'ANIMASI_KECEPATAN', l: 'Kecepatan (0,5–2)', tipe: 'angka', nilai: p.ANIMASI_KECEPATAN, lebar: 'l2' }, { k: 'radius', l: 'Sudut kartu (px)', tipe: 'angka', nilai: t.radius, lebar: 'l2' },
            { k: 'EMAIL_HARIAN', l: 'Email ringkasan harian ke Direktur', tipe: 'saklar', nilai: p.EMAIL_HARIAN === 'YA', lebar: 'l3' }, { k: 'KEEP_WARM', l: 'Keep-warm server (respons lebih cepat)', tipe: 'saklar', nilai: p.KEEP_WARM === 'YA', lebar: 'l3' }, { k: 'APP_URL', l: 'URL aplikasi (untuk tautan QR & WA)', nilai: p.APP_URL, ph: 'https://…github.io/…/' }]) + '</div></div>' +
          '<aside class="tumpuk lega lekat"><div class="kartu pad"><h3 style="margin-bottom:12px">Logo & aset</h3>' + [['LOGO_UTAMA', 'Logo utama', 'PNG/JPG/WebP ≤ 400 KB'], ['LOGO_IKON', 'Logo ikon (layar muat)', '≤ 200 KB'], ['FAVICON', 'Favicon', '≤ 100 KB'], ['LATAR_LOGIN', 'Latar halaman login', '≤ 400 KB']].map(function (a) { var ada = (idn.aset || {})[a[0]]; return '<div class="butir-cek" style="margin-bottom:8px"><span class="unggah pratinjau" style="width:52px;height:52px;padding:0;border-radius:10px;display:grid;place-items:center;overflow:hidden;background:#fff">' + (ada || BAWAAN_ASET[a[0]] ? '<img src="' + e(ada ? A.urlBerkas(ada) : BAWAAN_ASET[a[0]]) + '" alt="" style="width:100%;height:100%;object-fit:' + (a[0] === 'LATAR_LOGIN' ? 'cover' : 'contain') + '">' : ik('image')) + '</span><div class="tumbuh tumpuk" style="gap:1px"><b class="kecil">' + a[1] + '</b><span class="redup mini">' + a[2] + '</span></div><label class="btn lembut mini">' + ik('upload', 'kecil') + 'Unggah<input type="file" accept="image/png,image/jpeg,image/webp" hidden data-aset="' + a[0] + '"></label>' + (ada ? '<button type="button" class="btn hantu mini ikon" data-aset-bawaan="' + a[0] + '" aria-label="Kembalikan">' + ik('refresh', 'kecil') + '</button>' : '') + '</div>'; }).join('') + '</div>' +
          '<div class="kartu pad" id="pratinjau-tema"><div class="label-atas" style="margin-bottom:10px">Pratinjau</div><div class="kartu kpi gelap" style="min-height:0;padding:16px;background:var(--pv-gelap)"><span class="judul-kpi" style="color:#ccc">Sudah akad</span><span class="kpi-value" style="color:#fff">12 <small>Unit</small></span></div><button type="button" class="btn brand penuh" style="margin-top:12px;background:linear-gradient(135deg,var(--pv-a),var(--pv-b))">Tombol utama</button><div class="baris" style="gap:6px;margin-top:12px"><span class="chip" style="background:var(--pv-aksen);color:#fff">Aksen</span><span class="chip ok">Sukses</span><span class="chip bahaya">Bahaya</span></div></div></aside></div>';
      });
    },
    setelah: function (ctx, w) {
      var d = ctx.st.d;
      function warna() { var o = {}; MR.qsa('[data-warna]', w).forEach(function (i) { o[i.dataset.warna] = i.value.toUpperCase(); i.nextElementSibling.textContent = i.value.toUpperCase(); }); return o; }
      function pratinjau() {
        var c = warna(), pv = w.querySelector('#pratinjau-tema'); pv.style.setProperty('--pv-a', c.gradA); pv.style.setProperty('--pv-b', c.gradB); pv.style.setProperty('--pv-gelap', c.gelap); pv.style.setProperty('--pv-aksen', c.aksen);
        var cek = [['Teks di latar', c.teks, c.latar, 4.5], ['Teks di kartu', c.teks, c.kartu, 4.5], ['Teks sekunder di kartu', c.teks2, c.kartu, 4.5], ['Teks putih di tombol utama', '#FFFFFF', c.gradB, 3], ['Teks putih di warna gelap', '#FFFFFF', c.gelap, 4.5]];
        w.querySelector('#cek-kontras').innerHTML = '<div class="label-atas" style="margin-bottom:8px">Cek kontras WCAG</div><div class="tumpuk" style="gap:6px">' + cek.map(function (k) { var r = kontras(k[1], k[2]), ok = r >= k[3]; return '<div class="baris rata kecil"><span>' + k[0] + '</span>' + A.chip(A.angka(r, 2) + ':1 ' + (ok ? 'lolos' : 'kurang'), ok ? 'ok kecil' : 'bahaya kecil', true) + '</div>'; }).join('') + '</div>';
      }
      pratinjau(); w.addEventListener('input', function (ev) { if (ev.target.dataset.warna) pratinjau(); });
      ctx.on('click', '[data-simpan]', function (b) {
        var v = A.bacaForm(w), tema = JSON.parse(JSON.stringify(d.identitas.tema)); tema.warna = Object.assign({}, tema.warna, warna()); tema.radius = Number(v.radius) || 16;
        MR.qsa('[data-kv]', w).forEach(function (i) { tema.kavling[i.dataset.kv] = i.value.toUpperCase(); });
        var poin = [0, 1, 2].map(function (i) { return { ikon: (d.identitas.loginPoin || [])[i] ? d.identitas.loginPoin[i].ikon : 'sparkle', judul: w.querySelector('[data-poin-judul="' + i + '"]').value.trim(), sub: w.querySelector('[data-poin-sub="' + i + '"]').value.trim() }; }).filter(function (x) { return x.judul; });
        var nilai = { APP_NAMA: v.APP_NAMA, APP_TAGLINE: v.APP_TAGLINE, PERUSAHAAN: v.PERUSAHAAN, KOTA: v.KOTA, ALAMAT_PERUSAHAAN: v.ALAMAT_PERUSAHAAN, TELEPON: v.TELEPON, EMAIL_PERUSAHAAN: v.EMAIL_PERUSAHAAN, NPWP: v.NPWP, REKENING_PERUSAHAAN: v.REKENING_PERUSAHAAN, LOGIN_JUDUL: v.LOGIN_JUDUL, LOGIN_SUB: v.LOGIN_SUB, LOGIN_POIN: poin, TEMA: tema, ANIMASI: v.ANIMASI, ANIMASI_KECEPATAN: String(v.ANIMASI_KECEPATAN || 1), EMAIL_HARIAN: v.EMAIL_HARIAN ? 'YA' : 'TIDAK', KEEP_WARM: v.KEEP_WARM ? 'YA' : 'TIDAK', APP_URL: v.APP_URL };
        UI.kerja(b, function () { return API.tulis('panel.pengaturanSimpan', { nilai: nilai, alasan: 'Ubah identitas & tampilan' }); }).then(function (r) { A.terapkanIdentitas(r.data.identitas); if (A.boot) A.boot.identitas = r.data.identitas; UI.toast(r.message, 'ok'); API.lupakanCache(); MR.Router.muatUlang(); var m = D.querySelector('.merek b'); if (m) m.textContent = r.data.identitas.nama; }, function () { });
      });
      ctx.on('click', '[data-bawaan]', function () { UI.konfirmasi({ judul: 'Kembalikan ke bawaan?', pesan: 'Nama, tagline, tema warna, teks login, dan semua aset kembali seperti semula.', ok: 'Kembalikan', bahaya: true }).then(function (ya) { if (ya) API.tulis('panel.asetBawaan', {}).then(function (r) { A.terapkanIdentitas(r.data && r.data.identitas); selesai(r); }, UI.galat); }); });
      ctx.on('change', '[data-aset]', function (inp) { var f = inp.files[0]; if (!f) return; API.bacaBerkas(f, { asli: true, maksMB: .4 }).then(function (b) { return API.tulis('panel.asetUnggah', { jenis: inp.dataset.aset, file: b }); }).then(function (r) { A.terapkanIdentitas(r.data.identitas); selesai(r); }, UI.galat); });
      ctx.on('click', '[data-aset-bawaan]', function (b) { API.tulis('panel.asetBawaan', { jenis: b.dataset.asetBawaan }).then(function (r) { if (r.data && r.data.identitas) A.terapkanIdentitas(r.data.identitas); selesai(r); }, UI.galat); });
    }
  };

  /* ---------------- AUDIT LOG ---------------- */
  SUB.audit = {
    render: function (ctx) {
      var st = ctx.st; st.hal = st.hal || 1; st.tab = st.tab || 'audit'; st.cari = st.cari || '';
      return (st.tab === 'audit' ? API.baca('panel.audit', { halaman: st.hal, cari: st.cari, aksi: st.aksi || '' }) : API.baca('panel.aksesDokumen', {})).then(function (d) {
        st.d = d; var integ = st.tab === 'audit' ? d.integritas : null;
        var h = kepalaP('Audit log', 'Rantai hash SHA-256: setiap baris mengikat baris sebelumnya — perubahan manual di spreadsheet langsung terdeteksi.', '<button type="button" class="btn brand" data-periksa>' + ik('shield') + 'Periksa integritas</button>') +
          (integ ? '<div class="kartu pad-s" style="background:' + (integ.ok ? 'var(--ok-bg)' : 'var(--bahaya-bg)') + ';color:' + (integ.ok ? 'var(--ok-teks)' : 'var(--bahaya-teks)') + '">' + ik(integ.ok ? 'shield' : 'alert', 'kecil') + ' <b>' + (integ.ok ? 'Rantai utuh' : 'Rantai rusak pada baris ' + (integ.rusak && integ.rusak.baris)) + '</b> · ' + integ.diperiksa + ' baris diperiksa ' + A.relatif(integ.waktu) + '</div>' : '') +
          '<div class="baris rata bungkus" style="gap:10px">' + A.segmen('tabA', [['audit', 'Audit log'], ['akses', 'Akses dokumen']], st.tab, { terang: true }) + (st.tab === 'audit' ? '<div class="inp-ikon" style="width:min(320px,100%)">' + ik('search') + '<input class="inp" data-cari placeholder="Cari aksi, nama, entitas…" value="' + e(st.cari) + '"></div>' : '') + '</div>';
        if (st.tab === 'audit') h += '<div class="kartu pad">' + A.tabel({ baris: d.baris, semua: true, kosong: 'Tidak ada entri', kolom: [
          { l: 'Waktu', utama: true, f: function (r) { return '<span class="kecil">' + A.waktu(r.waktu) + '</span><div class="mono redup mini">' + e(r.id) + '</div>'; } },
          { l: 'Pengguna', f: function (r) { return '<b class="kecil">' + e(r.nama) + '</b><div class="redup mini">' + e(r.peran) + '</div>'; } },
          { l: 'Aksi', f: function (r) { return A.chip(r.aksi, /DITOLAK|GAGAL/.test(r.aksi) ? 'bahaya kecil' : /SETUJU|LOGIN/.test(r.aksi) ? 'ok kecil' : 'garis kecil'); } },
          { l: 'Entitas', f: function (r) { return '<span class="kecil">' + e(r.entitas) + '</span><div class="mono redup mini">' + e(r.entitasId) + '</div>'; } },
          { l: 'Perubahan', f: function (r) { return '<span class="mini potong" style="display:inline-block;max-width:260px" title="' + e(r.lama + ' → ' + r.baru) + '">' + (r.lama ? '<span class="redup">' + e(String(r.lama).slice(0, 60)) + '</span> → ' : '') + e(String(r.baru).slice(0, 90)) + '</span>' + (r.alasan ? '<div class="redup mini">' + e(r.alasan) + '</div>' : ''); } },
          { l: 'Hash', f: function (r) { return '<span class="mono mini">' + e(r.hash) + '…</span>'; } }] }) + (d.total > 50 ? A.paginasi(d.total, st.hal, 50, 'audit') : '') + '</div>';
        else h += '<div class="kartu pad">' + A.tabel({ baris: d || [], per: 30, kosong: 'Belum ada akses dokumen tercatat', kolom: [{ l: 'Waktu', utama: true, f: function (r) { return A.waktu(r.Waktu); } }, { l: 'Pengguna', f: function (r) { return e(r.Nama) + '<div class="redup mini">' + e(r.Peran) + '</div>'; } }, { l: 'Dokumen', f: function (r) { return e(r.Jenis) + '<div class="mono redup mini">' + e(r.DokumenID) + '</div>'; } }, { l: 'Aksi', k: 'Aksi' }, { l: 'Hasil', f: function (r) { return A.chip(r.Hasil, r.Hasil === 'DITOLAK' ? 'bahaya kecil' : 'ok kecil', true); } }] }) + '</div>';
        return h;
      });
    },
    setelah: function (ctx, w) {
      var st = ctx.st;
      w.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'tabA') { st.tab = ev.detail.nilai; MR.Router.tampilkan({ diam: true }); } });
      var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = MR.qs('#isi [data-cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 40); }, 350);
      ctx.on('input', '[data-cari]', function (t) { cariD(t.value); });
      ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); MR.Router.tampilkan({ diam: true }); } });
      ctx.on('click', '[data-periksa]', function (b) { UI.kerja(b, function () { return API.panggil('panel.auditPeriksa', {}); }).then(function (r) { var x = r.data; UI.toast(x.ok ? 'Rantai utuh — ' + x.diperiksa + ' baris diperiksa.' : 'Rantai RUSAK pada baris ' + (x.rusak && x.rusak.baris) + '!', x.ok ? 'ok' : 'bahaya'); API.lupakanCache(); MR.Router.muatUlang(); }, function () { }); });
    }
  };

  /* ---------------- SISTEM & CADANGAN ---------------- */
  SUB.sistem = {
    render: function (ctx) {
      return API.baca('panel.sistem', {}).then(function (s) {
        return kepalaP('Sistem & cadangan', 'Jumlah baris per tabel, trigger, kuota, dan cadangan spreadsheet harian.', '<button type="button" class="btn brand" data-cadang>' + ik('cloud') + 'Buat cadangan sekarang</button>' + (API.mode === 'demo' ? '<button type="button" class="btn" data-harian>' + ik('play') + 'Jalankan tugas harian</button>' : '')) +
          '<div class="kartu pad">' + A.tabel({ baris: Object.keys(s.tabel).map(function (k) { return { t: k, n: s.tabel[k] }; }), semua: true, kolom: [{ l: 'Tabel', utama: true, f: function (r) { return '<span class="mono">' + e(r.t) + '</span>'; } }, { l: 'Baris', kelas: 'angka', f: function (r) { return A.angka(r.n); } }] }) + '</div>';
      });
    },
    setelah: function (ctx) {
      ctx.on('click', '[data-cadang]', function (b) { UI.kerja(b, function () { return API.tulis('panel.backup', {}, { pill: 'Menyalin 5 spreadsheet ke folder cadangan…' }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-harian]', function (b) { UI.kerja(b, function () { return API.demoTugasHarian(); }).then(function () { UI.toast('Tugas harian dijalankan (periksa rantai, cadangan, pengingat).', 'ok'); API.lupakanCache(); MR.Router.muatUlang(); }, function () { }); });
    }
  };

  /* ---------------- HARI LIBUR ---------------- */
  SUB.libur = {
    render: function (ctx) {
      return API.baca('panel.libur', {}).then(function (d) {
        ctx.st.d = d || [];
        return kepalaP('Hari libur', 'Dipakai menghitung SLA berbasis hari kerja (Senin–Jumat, tanpa hari libur di bawah).', '<button type="button" class="btn brand" data-baru>' + ik('plus') + 'Tambah</button>') +
          '<div class="kartu pad">' + A.tabel({ baris: ctx.st.d, semua: true, kosong: 'Belum ada hari libur', kolom: [{ l: 'Tanggal', utama: true, f: function (r) { return '<b>' + A.tglP(r.Tanggal) + '</b>'; } }, { l: 'Keterangan', k: 'Nama' }, { l: 'Status', f: function (r) { return r.Aktif === 'YA' ? A.chip('Aktif', 'ok kecil', true) : A.chip('Nonaktif', 'garis kecil', true); } }, { l: '', kelas: 'angka', f: function (r) { return '<button type="button" class="btn hantu mini" data-ubah="' + e(r.ID) + '">' + ik('edit', 'kecil') + 'Ubah</button>'; } }] }) + '</div>';
      });
    },
    setelah: function (ctx) {
      function form(r) { A.mintaIsian({ judul: r ? 'Ubah hari libur' : 'Hari libur baru', ikon: 'calendar', ok: 'Simpan', bidang: [{ k: 'tanggal', l: 'Tanggal', tipe: 'tgl', wajib: true, nilai: r && r.Tanggal }, { k: 'nama', l: 'Keterangan', wajib: true, nilai: r && r.Nama }, { k: 'aktif', l: 'Aktif', tipe: 'saklar', nilai: r ? r.Aktif === 'YA' : true }], aksi: function (v) { return API.tulis('panel.liburSimpan', { id: r ? r.ID : '', tanggal: v.tanggal, nama: v.nama, aktif: v.aktif }); } }).then(selesai); }
      ctx.on('click', '[data-baru]', function () { form(null); });
      ctx.on('click', '[data-ubah]', function (b) { form(ctx.st.d.filter(function (x) { return x.ID === b.dataset.ubah; })[0]); });
    }
  };

  /* ---------------- IMPOR DATA LAMA ---------------- */
  SUB.impor = {
    render: function (ctx) {
      return API.baca('impor.batch', {}).then(function (b) {
        ctx.st.batch = b || [];
        return kepalaP('Impor data lama', 'Spreadsheet lama hanya DIBACA. Langkah: baca → petakan kolom → pindai anomali (tanggal aneh, kavling ganda, urutan terbalik) → koreksi → simpan sebagai Data Historis. Impor ulang aman (baris sama dilewati).') +
          '<div class="kartu pad"><div class="grid g3" style="gap:14px">' + A.fld({ k: 'jenis', l: 'Jenis data', tipe: 'pilih', opsi: [['KONSUMEN', 'Konsumen & status KPR'], ['UNIT', 'Unit / kavling'], ['PROGRES', 'Progres pembangunan']], nilai: 'KONSUMEN', kosong: false }) +
          A.fld({ k: 'sumber', l: 'Sumber', tipe: 'pilih', opsi: [['csv', 'Tempel CSV / unggah berkas .csv'], ['sheets', 'Google Sheets (akun yang sama)']], nilai: 'csv', kosong: false }) + A.fld({ k: 'formatTgl', l: 'Format tanggal lama', tipe: 'pilih', opsi: [['DMY', 'Hari/Bulan/Tahun'], ['MDY', 'Bulan/Hari/Tahun']], nilai: 'DMY', kosong: false }) + '</div>' +
          '<div id="src-csv" style="margin-top:14px"><textarea class="inp" id="csv" rows="6" placeholder="NAMA,NO HP,NIK,PROYEK,BLOK,NO KAVLING,BANK,TGL DP,KON BER,AKAD,MARKETING&#10;Budi,081234567890,6171…,AKP2,A,12,BTN,12/03/2024,…"></textarea><label class="btn hantu kecil" style="margin-top:8px">' + ik('upload', 'kecil') + 'Pilih berkas .csv<input type="file" accept=".csv,text/csv" hidden id="csv-file"></label></div>' +
          '<div id="src-sheets" class="sembunyi" style="margin-top:14px"><div class="grid g2" style="gap:14px">' + A.fld({ k: 'ssId', l: 'URL / ID spreadsheet lama', ph: 'https://docs.google.com/spreadsheets/d/…' }) + A.fld({ k: 'sheet', l: 'Nama sheet (opsional)' }) + '</div></div>' +
          '<div class="baris" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn brand" data-baca>' + ik('search') + 'Baca & petakan kolom</button></div></div><div id="impor-hasil"></div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Riwayat batch impor</h3>' + A.tabel({ baris: ctx.st.batch, semua: true, kosong: 'Belum ada impor', kolom: [{ l: 'Batch', utama: true, f: function (x) { return '<span class="mono">' + e(x.ID) + '</span><div class="redup mini">' + e(x.Judul || '') + '</div>'; } }, { l: 'Jenis', k: 'Jenis' }, { l: 'Jumlah', kelas: 'angka', k: 'Jumlah' }, { l: 'Waktu', f: function (x) { return A.waktu(x.Waktu || x.Dibuat); } }, { l: 'Status', f: function (x) { return A.chip(x.Status, x.Status === 'SELESAI' ? 'ok kecil' : 'garis kecil', true); } }, { l: '', kelas: 'angka', f: function (x) { return x.Status === 'SELESAI' ? '<button type="button" class="btn bahaya mini" data-batal="' + e(x.ID) + '">Batalkan batch</button>' : ''; } }] }) + '</div>';
      });
    },
    setelah: function (ctx, w) {
      var sumber = function () { return w.querySelector('select[name=sumber]').value; };
      w.querySelector('select[name=sumber]').onchange = function () { w.querySelector('#src-csv').classList.toggle('sembunyi', sumber() !== 'csv'); w.querySelector('#src-sheets').classList.toggle('sembunyi', sumber() !== 'sheets'); };
      w.querySelector('#csv-file').onchange = function () { var f = this.files[0]; if (!f) return; var fr = new FileReader(); fr.onload = function () { w.querySelector('#csv').value = fr.result; }; fr.readAsText(f); };
      function src() { var j = w.querySelector('select[name=jenis]').value, s = sumber(); var ssId = (w.querySelector('input[name=ssId]').value.match(/\/d\/([\w-]{20,})/) || [])[1] || w.querySelector('input[name=ssId]').value.trim(); return { jenis: j, sumber: s, teks: s === 'csv' ? w.querySelector('#csv').value : '', id: ssId, sheet: w.querySelector('input[name=sheet]').value.trim(), formatTgl: w.querySelector('select[name=formatTgl]').value }; }
      ctx.on('click', '[data-baca]', function (b) {
        var s = src(); if (s.sumber === 'csv' && !s.teks.trim()) { UI.toast('Tempel isi CSV terlebih dahulu.', 'warn'); return; }
        UI.kerja(b, function () { return API.panggil('impor.baca', s); }).then(function (r) {
          var d = r.data, tgt = d.target.filter(function (t) { return t.kode === s.jenis; })[0];
          var h = '<div class="kartu pad"><h3>Pemetaan kolom</h3><p class="redup kecil" style="margin:4px 0 12px">' + d.jumlah + ' baris terbaca dari ' + e(d.judul) + '. Sistem menyarankan pemetaan dari nama kolom; periksa lalu pindai.</p><div class="grid g3" style="gap:12px">' +
            tgt.bidang.map(function (f) { return '<label class="tumpuk kecil" style="gap:5px"><b>' + e(f.label) + '</b><select class="inp" data-peta="' + e(f.kode) + '" style="height:40px"><option value="">— tidak ada —</option>' + d.kepala.map(function (k, i) { return '<option value="' + i + '"' + (d.saran[f.kode] === i ? ' selected' : '') + '>' + e(k) + '</option>'; }).join('') + '</select></label>'; }).join('') +
            '</div><div class="baris" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn brand" data-pindai>' + ik('alert') + 'Pindai anomali</button></div></div><div id="impor-pindai"></div>';
          w.querySelector('#impor-hasil').innerHTML = h;
        }, function () { });
      });
      ctx.on('click', '[data-pindai]', function (b) {
        var s = src(), peta = {}; MR.qsa('[data-peta]', w).forEach(function (x) { if (x.value !== '') peta[x.dataset.peta] = Number(x.value); });
        UI.kerja(b, function () { return API.panggil('impor.pindai', Object.assign(s, { peta: peta })); }).then(function (r) {
          var d = r.data; ctx.st.pindai = d;
          w.querySelector('#impor-pindai').innerHTML = '<div class="kartu pad"><div class="baris rata bungkus" style="gap:10px;margin-bottom:12px"><h3>Hasil pemindaian</h3><div class="baris" style="gap:6px">' + A.chip(d.ringkas.valid + ' siap', 'ok') + A.chip(d.ringkas.anomali + ' anomali', d.ringkas.anomali ? 'bahaya' : 'garis') + '</div></div>' +
            A.tabel({ baris: d.baris, per: 15, kolom: [{ l: 'Baris', f: function (x) { return '#' + x.no; } }, { l: 'Data', utama: true, f: function (x) { return '<b>' + e(x.data.nama || x.data.kodeUnit || '') + '</b><div class="redup mini">' + e([x.norm && x.norm.unitKode, x.norm && x.norm.bank].filter(Boolean).join(' · ')) + '</div>'; } }, { l: 'Anomali', f: function (x) { return x.anomali.length ? x.anomali.map(function (a) { return '<div class="mini" style="color:var(--bahaya-teks)">' + ik('alert', 'kecil') + ' ' + e(a) + '</div>'; }).join('') : A.chip('OK', 'ok kecil'); } }, { l: 'Abaikan', f: function (x) { return x.anomali.length ? '<label class="cek"><input type="checkbox" data-abaikan="' + x.no + '"> lewati</label>' : ''; } }] }) +
            '<p class="redup kecil" style="margin-top:12px">' + ik('info', 'kecil') + ' Perbaiki data di sumber lalu pindai ulang, atau centang "lewati" untuk baris bermasalah. Penyimpanan ditolak selama masih ada anomali yang tidak dilewati.</p><div class="baris" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn brand" data-jalankan>' + ik('upload') + 'Simpan sebagai data historis</button></div></div>';
        }, function () { });
      });
      ctx.on('click', '[data-jalankan]', function () {
        var d = ctx.st.pindai, lewati = {}; MR.qsa('[data-abaikan]:checked', w).forEach(function (c) { lewati[c.dataset.abaikan] = 1; });
        var baris = d.baris.filter(function (x) { return !lewati[x.no]; }).map(function (x) { return x.data; });
        var s = src();
        pinLalu('Jalankan impor', baris.length + ' baris akan disimpan sebagai Data Historis (BatchID dicatat).', function (pin) { return API.tulis('impor.jalankan', { jenis: s.jenis, baris: baris, judul: s.sumber === 'csv' ? 'CSV ' + A.tgl(A.hariIni()) : s.id, sumber: s.sumber, pinKonfirmasi: pin }, { pill: 'Mengimpor data historis…' }); });
      });
      ctx.on('click', '[data-batal]', function (b) { A.mintaIsian({ judul: 'Batalkan batch ' + b.dataset.batal, sub: 'Semua baris batch ini keluar dari data aktif (diarsipkan, tidak dihapus).', bahaya: true, ikon: 'xbulat', ok: 'Lanjut' }).then(function (al) { if (al) pinLalu('Batalkan batch', b.dataset.batal, function (pin) { return API.tulis('impor.batal', { id: b.dataset.batal, alasan: al, pinKonfirmasi: pin }); }); }); });
    }
  };

  /* ---------------- WHATSAPP & NOTIFIKASI ---------------- */
  SUB.notif = {
    render: function (ctx) {
      var st = ctx.st; st.tab = st.tab || 'koneksi';
      var butuh = [API.baca('notif.config', {}, { segar: true })];
      if (st.tab === 'blast') butuh.push(API.baca('wa.blastList', {}, { segar: true }), API.baca('notif.queue', {}, { segar: true }));
      return Promise.all(butuh).then(function (h0) {
        var c = h0[0]; st.c = c;
        var h = kepalaP('WhatsApp & notifikasi', 'Fonnte (WhatsApp) & email. Semua pengiriman lewat antrean — aksi pengguna tetap instan. Token tersimpan di Script Properties, tidak pernah tampil utuh.') + '<div>' + A.segmen('tabN', [['koneksi', 'Koneksi & saklar'], ['matriks', 'Kejadian & templat'], ['blast', 'Blast & antrean']], st.tab, { terang: true }) + '</div>';
        if (st.tab === 'koneksi') h += '<div class="grid g2"><div class="kartu pad"><h3 style="margin-bottom:12px">Saklar utama</h3>' + A.form([{ k: 'waAktif', l: 'Kirim WhatsApp (Fonnte)', tipe: 'saklar', nilai: c.waAktif, bantu: c.tokenAda ? 'Token tersimpan: ' + e(c.token) : 'Isi token dulu' }, { k: 'emailAktif', l: 'Kirim email', tipe: 'saklar', nilai: c.emailAktif }, { k: 'deteksiOtomatis', l: 'Deteksi otomatis nomor WA kontak baru', tipe: 'saklar', nilai: c.deteksiOtomatis },
          { k: 'token', l: 'Token Fonnte', tipe: 'sandi', ph: c.tokenAda ? '•••••• (kosongkan bila tidak diubah)' : 'Tempel token dari fonnte.com', lebar: 'l4' }, { k: 'batchDefault', l: 'Batch blast', tipe: 'pilih', opsi: [[10, '10'], [20, '20'], [50, '50']], nilai: c.batchDefault, kosong: false, lebar: 'l2' }, { k: 'jeda', l: 'Jeda antar pesan (detik, mis. 3-8)', nilai: c.jeda, lebar: 'l3' }, { k: 'namaPengirim', l: 'Nama pengirim email', nilai: c.namaPengirim, lebar: 'l3' }]) +
          '<div class="baris" style="justify-content:space-between;margin-top:14px">' + (c.tokenAda ? '<button type="button" class="btn hantu kecil" data-hapus-token>' + ik('trash', 'kecil') + 'Hapus token</button>' : '<span></span>') + '<button type="button" class="btn brand" data-simpan-cfg>' + ik('cek') + 'Simpan</button></div></div>' +
          '<div class="tumpuk lega"><div class="kartu pad"><h3 style="margin-bottom:10px">Status perangkat</h3><div id="perangkat" class="redup kecil">Tekan cek untuk menghubungi Fonnte.</div><div class="baris" style="gap:8px;margin-top:12px"><button type="button" class="btn lembut kecil" data-device>' + ik('refresh', 'kecil') + 'Cek perangkat</button></div></div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:10px">Kirim uji</h3><div class="baris" style="gap:8px"><input class="inp" id="uji-wa" placeholder="08…" inputmode="tel"><button type="button" class="btn kecil" data-uji-wa>' + ik('wa', 'kecil') + 'Uji WA</button></div><div class="baris" style="gap:8px;margin-top:8px"><input class="inp" id="uji-email" placeholder="email@…" type="email"><button type="button" class="btn kecil" data-uji-email>' + ik('mail', 'kecil') + 'Uji email</button></div></div></div></div>';
        else if (st.tab === 'matriks') h += '<div class="kartu pad"><p class="redup kecil" style="margin-bottom:12px">Placeholder: {nama} {institusi} {link} + variabel kejadian (mis. {unit} {bank} {tanggal} {nominal}). Template yang sama dengan bawaan tidak disimpan.</p><div class="tumpuk" style="gap:10px">' + Object.keys(c.matriks).map(function (k) { var m = c.matriks[k]; return '<div class="butir-cek" style="flex-wrap:wrap" data-ev="' + e(k) + '"><div class="tumbuh tumpuk" style="gap:2px;min-width:220px"><b class="kecil">' + e(m.label) + '</b><span class="mono redup mini">' + e(k) + '</span></div><label class="cek"><input type="checkbox" data-wa' + (m.wa ? ' checked' : '') + '> WA</label><label class="cek"><input type="checkbox" data-email' + (m.email ? ' checked' : '') + '> Email</label><button type="button" class="btn hantu mini" data-tpl="' + e(k) + '">' + ik('edit', 'kecil') + 'Templat</button></div>'; }).join('') + '</div><div class="baris" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn brand" data-simpan-matriks>' + ik('cek') + 'Simpan matriks</button></div></div>';
        else {
          var bl = h0[1] || [], q = h0[2];
          h += '<div class="grid g-3-2"><div class="kartu pad"><div class="kartu-kepala"><div><h2>Blast WhatsApp</h2><div class="sub">Dikirim bertahap per batch dengan jeda acak (anti-banned). Kontak opt-out dilewati.</div></div><button type="button" class="btn brand kecil" data-blast-baru>' + ik('send', 'kecil') + 'Blast baru</button></div>' +
            A.tabel({ baris: bl, semua: true, kosong: 'Belum ada blast', kolom: [{ l: 'Blast', utama: true, f: function (x) { return '<b>' + e(x.Judul) + '</b><div class="redup mini">' + A.waktu(x.Tanggal) + '</div>'; } }, { l: 'Progres', f: function (x) { var p = x.Total ? Math.round((x.Terkirim + x.Gagal) * 100 / x.Total) : 0; return '<div style="min-width:120px"><div class="mini redup">' + x.Terkirim + ' terkirim · ' + x.Gagal + ' gagal / ' + x.Total + '</div>' + A.batang(p, 'hijau') + '</div>'; } }, { l: 'Status', f: function (x) { return A.chip(x.Status, x.Status === 'Selesai' ? 'ok kecil' : x.Status === 'Berjalan' ? 'warn napas kecil' : 'garis kecil', true); } }, { l: '', kelas: 'angka', f: function (x) { return x.Status === 'Berjalan' ? '<button type="button" class="btn lembut mini" data-proses="' + e(x.BlastID) + '">Kirim batch</button><button type="button" class="btn hantu mini" data-stop="' + e(x.BlastID) + '">Stop</button>' : ''; } }] }) + '</div>' +
            '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Antrean</h2><div class="sub">Diproses trigger tiap 1 menit</div></div><button type="button" class="btn lembut kecil" data-proses-semua>' + ik('play', 'kecil') + 'Proses sekarang</button></div><div class="grid g2" style="gap:8px">' + [['Antri', q.ringkas.antri], ['Terkirim', q.ringkas.terkirim], ['Gagal', q.ringkas.gagal], ['Batal', q.ringkas.batal]].map(function (x) { return '<div class="blok-sub"><div class="redup mini">' + x[0] + '</div><b class="num">' + x[1] + '</b></div>'; }).join('') + '</div>' + (q.ringkas.gagal ? '<button type="button" class="btn hantu kecil" style="margin-top:10px" data-ulang-gagal>' + ik('refresh', 'kecil') + 'Ulangi yang gagal</button>' : '') +
            '<div class="tumpuk" style="gap:6px;margin-top:12px;max-height:280px;overflow:auto">' + (q.baris || []).slice(0, 30).map(function (r) { return '<div class="blok-sub mini"><b>' + e(r.Kanal) + '</b> → ' + e(r.NamaPenerima || r.Tujuan) + ' · ' + e(r.Event || r.BlastID) + ' · ' + A.chip(r.Status, r.Status === 'Terkirim' ? 'ok kecil' : r.Status === 'Gagal' ? 'bahaya kecil' : 'garis kecil') + '</div>'; }).join('') + '</div></div></div>';
        }
        return h;
      });
    },
    setelah: function (ctx, w) {
      var st = ctx.st, c = st.c;
      w.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'tabN') { st.tab = ev.detail.nilai; MR.Router.tampilkan({ diam: true }); } });
      ctx.on('click', '[data-simpan-cfg]', function (b) { var v = A.bacaForm(w); UI.kerja(b, function () { return API.tulis('notif.configSave', { waAktif: v.waAktif, emailAktif: v.emailAktif, deteksiOtomatis: v.deteksiOtomatis, token: v.token || '', batchDefault: Number(v.batchDefault), jeda: v.jeda, namaPengirim: v.namaPengirim }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-hapus-token]', function () { UI.konfirmasi({ judul: 'Hapus token Fonnte?', pesan: 'WhatsApp otomatis nonaktif.', ok: 'Hapus', bahaya: true }).then(function (ya) { if (ya) API.tulis('notif.configSave', { token: '__HAPUS__', waAktif: false }).then(selesai, UI.galat); }); });
      ctx.on('click', '[data-device]', function (b) { UI.kerja(b, function () { return API.panggil('wa.device', {}); }).then(function (r) { var d = r.data; w.querySelector('#perangkat').innerHTML = '<b>' + e(d.device || '') + '</b> · ' + A.chip(d.device_status || '-', d.device_status === 'connect' ? 'ok kecil' : 'bahaya kecil', true) + ' · paket ' + e(d.package || '-') + ' · kuota ' + e(d.quota || '-'); }, function () { }); });
      ctx.on('click', '[data-uji-wa]', function (b) { UI.kerja(b, function () { return API.panggil('wa.test', { nomor: w.querySelector('#uji-wa').value }); }).then(function (r) { UI.toast(r.message || 'Terkirim.', 'ok'); }, function () { }); });
      ctx.on('click', '[data-uji-email]', function (b) { UI.kerja(b, function () { return API.panggil('email.test', { email: w.querySelector('#uji-email').value }); }).then(function (r) { UI.toast(r.message || 'Terkirim.', 'ok'); }, function () { }); });
      ctx.on('click', '[data-tpl]', function (b) { var k = b.dataset.tpl, m = c.matriks[k]; A.mintaIsian({ judul: 'Templat ' + m.label, ikon: 'wa', lebar: true, ok: 'Pakai', bidang: [{ k: 'subjek', l: 'Subjek email', nilai: m.subjek }, { k: 'pesan', l: 'Pesan', tipe: 'area', baris: 7, nilai: m.pesan, bantu: 'Bawaan: ' + e(m.pesanDefault).slice(0, 120) + '…' }] }).then(function (v) { if (v) { m.subjek = v.subjek; m.pesan = v.pesan; UI.toast('Templat diubah — tekan Simpan matriks.', 'info'); } }); });
      ctx.on('click', '[data-simpan-matriks]', function (b) { var mx = {}; MR.qsa('[data-ev]', w).forEach(function (r) { var k = r.dataset.ev, m = c.matriks[k]; mx[k] = { wa: r.querySelector('[data-wa]').checked, email: r.querySelector('[data-email]').checked, subjek: m.subjek, pesan: m.pesan }; }); UI.kerja(b, function () { return API.tulis('notif.configSave', { matriks: mx }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-proses]', function (b) { UI.kerja(b, function () { return API.tulis('wa.blastProcess', { blastId: b.dataset.proses }, { pill: 'Mengirim satu batch…' }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-stop]', function (b) { API.tulis('wa.blastStop', { blastId: b.dataset.stop }).then(selesai, UI.galat); });
      ctx.on('click', '[data-proses-semua]', function (b) { UI.kerja(b, function () { return API.tulis('notif.processNow', {}, { pill: 'Memproses antrean…' }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-ulang-gagal]', function (b) { UI.kerja(b, function () { return API.tulis('notif.retry', {}); }).then(selesai, function () { }); });
      ctx.on('click', '[data-blast-baru]', function () { formBlast(c); });
    }
  };
  function formBlast(c) {
    var m = UI.laci({ judul: 'Blast WhatsApp', sub: 'Pilih sasaran dari CRM, tulis pesan dengan placeholder {nama}.', ikon: 'send', lebar: true,
      isi: A.form([{ k: 'segmen', l: 'Segmen', tipe: 'pilih', opsi: [['Konsumen', 'Konsumen'], ['Pasangan', 'Pasangan'], ['Marketing/Agen', 'Marketing/Agen'], ['Staf', 'Staf']], ph: 'Semua segmen', lebar: 'l2' }, { k: 'statusWA', l: 'Status WA', tipe: 'pilih', opsi: [['Terdaftar', 'Terdaftar di WA'], ['', 'Semua']], kosong: false, nilai: '', lebar: 'l2' }, { k: 'teks', l: 'Saring nama/nomor', lebar: 'l2' },
        '<div class="fld" style="grid-column:1/-1"><div class="baris rata"><span id="info-sasaran" class="kecil redup">Tekan “Muat sasaran”.</span><button type="button" class="btn lembut kecil" data-muat>' + ik('users', 'kecil') + 'Muat sasaran</button></div></div>',
        { k: 'judul', l: 'Judul blast', wajib: true, lebar: 'l3' }, { k: 'ukuranBatch', l: 'Ukuran batch', tipe: 'pilih', opsi: [[10, '10'], [20, '20'], [50, '50']], nilai: c.batchDefault, kosong: false, lebar: 'l2' }, { k: 'jeda', l: 'Jeda (detik)', nilai: c.jeda, lebar: 'l1' },
        { k: 'pesan', l: 'Pesan', tipe: 'area', baris: 6, wajib: true, ph: "Assalamu'alaikum {nama}, …" }]),
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-kirim disabled>' + ik('send') + 'Buat blast</button>' });
    var sasaran = [];
    m.$('[data-muat]').onclick = function () { var v = A.bacaForm(m.$('form')); UI.kerja(this, function () { return API.baca('wa.audience', { segmen: v.segmen, statusWA: v.statusWA, teks: v.teks }, { segar: true }); }).then(function (d) { sasaran = d.rows.filter(function (r) { return r.valid && !r.ganda && !r.optOut; }); m.$('#info-sasaran').innerHTML = '<b>' + sasaran.length + '</b> penerima valid dari ' + d.ringkas.total + ' (tidak valid ' + d.ringkas.tidakValid + ', ganda ' + d.ringkas.ganda + ', opt-out ' + d.ringkas.optOut + ')'; m.$('[data-kirim]').disabled = !sasaran.length; }, function () { }); };
    m.$('[data-kirim]').onclick = function () { var v = A.bacaForm(m.$('form')); UI.kerja(this, function () { return API.tulis('wa.blastCreate', { judul: v.judul, pesan: v.pesan, ukuranBatch: Number(v.ukuranBatch), jeda: v.jeda, penerima: sasaran }); }, { form: m.$('form') }).then(function (r) { m.tutup(); selesai(r); }, function () { }); };
  }

  /* ---------------- CRM KONTAK ---------------- */
  SUB.crm = {
    render: function (ctx) {
      var st = ctx.st; st.hal = st.hal || 1; st.cari = st.cari || ''; st.segmen = st.segmen || '';
      return Promise.all([API.baca('crm.stats', {}, { segar: true }), API.baca('crm.list', { halaman: st.hal, per: 30, cari: st.cari, segmen: st.segmen, statusWA: st.statusWA || '', optOut: st.optOut || '', duplikat: st.duplikat || '' }, { segar: true })]).then(function (h0) {
        var s = h0[0], d = h0[1]; st.d = d;
        return kepalaP('CRM kontak', 'Satu daftar Nama · Email · WhatsApp dari konsumen, pasangan, marketing, dan staf — tersinkron otomatis.', '<button type="button" class="btn" data-ekspor>' + ik('download') + 'Ekspor</button><button type="button" class="btn" data-validasi>' + ik('wa') + 'Cek nomor WA</button><button type="button" class="btn brand" data-sync>' + ik('refresh') + 'Sinkronkan</button>') +
          '<div class="grid g5 kpi-2">' + [['Total kontak', s.total, 'users'], ['WA valid', s.waValid, 'wa'], ['Terdaftar WA', s.terdaftarWA, 'cekbulat'], ['Duplikat', s.duplikat, 'copy'], ['Opt-out', s.optOut, 'xbulat']].map(function (k, i) { return '<div class="kartu kpi ringkas stag" style="--i:' + i + '">' + A.ubin(k[2], 'tint') + '<div class="tumpuk" style="gap:2px"><span class="redup kecil">' + k[0] + '</span><span class="kpi-value" style="font-size:22px">' + A.angka(k[1]) + '</span></div></div>'; }).join('') + '</div>' +
          '<div class="kartu pad"><div class="baris bungkus" style="gap:10px;margin-bottom:14px"><div class="inp-ikon tumbuh" style="min-width:200px">' + ik('search') + '<input class="inp" data-cari placeholder="Cari nama, nomor, email…" value="' + e(st.cari) + '"></div>' +
          A.selFilter('segmen', 'Semua segmen', Object.keys(s.segmen || {}).map(function (k) { return [k, k + ' (' + s.segmen[k] + ')']; }), st.segmen) + A.selFilter('statusWA', 'Status WA', [['Terdaftar', 'Terdaftar'], ['Tidak Terdaftar', 'Tidak terdaftar'], ['BELUM', 'Belum dicek']], st.statusWA) + A.selFilter('duplikat', 'Duplikat', [['YA', 'Hanya duplikat']], st.duplikat) + '</div>' +
          A.tabel({ baris: d.rows, semua: true, kosong: 'Tidak ada kontak', attr: function (k) { return 'class="klik" data-kontak="' + e(k.KontakID) + '"'; }, kolom: [
            { l: 'Kontak', utama: true, f: function (k) { return '<div class="baris">' + A.avatar(k.Nama) + '<div class="tumpuk" style="gap:0"><b>' + e(k.Nama) + '</b><span class="redup mini">' + e(k.Segmen) + (k.Info && k.Info.NoReg ? ' · ' + e(k.Info.NoReg) : '') + '</span></div></div>'; } },
            { l: 'WhatsApp', f: function (k) { return '<span class="kecil' + (k.waValid ? '' : '" style="color:var(--bahaya-teks)') + '">' + e(A.hp(k.NoWA) || '–') + '</span>' + (k.StatusWA ? '<div>' + A.chip(k.StatusWA, k.StatusWA === 'Terdaftar' ? 'ok kecil' : 'bahaya kecil') + '</div>' : ''); } },
            { l: 'Email', f: function (k) { return '<span class="kecil">' + e(k.Email || '–') + '</span>'; } },
            { l: 'Pesan', kelas: 'angka', f: function (k) { return k.JumlahPesan + (k.TerakhirDihubungi ? '<div class="redup mini">' + A.relatif(k.TerakhirDihubungi) + '</div>' : ''); } },
            { l: 'Status', f: function (k) { return (k.OptOut === 'YA' ? A.chip('Opt-out', 'bahaya kecil') : '') + (k.duplikat ? ' ' + A.chip('Duplikat', 'warn kecil') : '') + (k.Tag ? ' ' + A.chip(k.Tag, 'garis kecil') : '') + (k.OptOut !== 'YA' && !k.duplikat && !k.Tag ? A.chip(k.waValid ? (k.StatusWA ? 'Siap' : 'Belum dicek') : 'Nomor tidak valid', k.waValid ? (k.StatusWA === 'Terdaftar' ? 'ok kecil' : 'garis kecil') : 'bahaya kecil') : ''); } }] }) +
          (d.total > d.per ? A.paginasi(d.total, d.halaman, d.per, 'crm') : '') + '</div>';
      });
    },
    setelah: function (ctx, w) {
      var st = ctx.st;
      var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = MR.qs('#isi [data-cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 40); }, 350);
      ctx.on('input', '[data-cari]', function (t) { cariD(t.value); });
      ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); });
      ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); MR.Router.tampilkan({ diam: true }); } });
      ctx.on('click', '[data-sync]', function (b) { UI.kerja(b, function () { return API.tulis('crm.sync', {}); }).then(selesai, function () { }); });
      ctx.on('click', '[data-ekspor]', function (b) { UI.kerja(b, function () { return API.panggil('crm.export', {}); }).then(function (r) { API.unduhB64(r.data.b64, r.data.nama || 'kontak.xlsx', r.data.mime); }, function () { }); });
      ctx.on('click', '[data-validasi]', function (b) { var nomor = st.d.rows.filter(function (k) { return k.waValid && !k.StatusWA; }).map(function (k) { return k.NoWA; }).slice(0, 50); if (!nomor.length) { UI.toast('Semua nomor di halaman ini sudah dicek.', 'info'); return; } UI.kerja(b, function () { return API.tulis('wa.validate', { nomor: nomor }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-kontak]', function (t) { detailKontak(t.dataset.kontak); });
    }
  };
  function detailKontak(id) {
    var m = UI.laci({ judul: 'Kontak', ikon: 'phone', isi: '<div class="kerangka" style="height:240px"></div>', kaki: '<button type="button" class="btn" data-tutup>Tutup</button>' });
    API.baca('crm.detail', { kontakId: id }, { segar: true }).then(function (d) {
      var k = d.kontak;
      m.isi.innerHTML = A.form([{ k: 'nama', l: 'Nama', nilai: k.Nama, lebar: 'l3' }, { k: 'noWA', l: 'WhatsApp', tipe: 'wa', nilai: k.NoWA, lebar: 'l3' }, { k: 'email', l: 'Email', tipe: 'email', nilai: k.Email, lebar: 'l3' }, { k: 'tag', l: 'Tag', nilai: k.Tag, lebar: 'l3' }, { k: 'catatan', l: 'Catatan', tipe: 'area', nilai: k.Catatan }, { k: 'optOut', l: 'Opt-out (jangan kirim blast)', tipe: 'saklar', nilai: k.OptOut === 'YA' }]) +
        '<div class="label-atas" style="margin:18px 0 8px">Interaksi</div><div class="tumpuk" style="gap:6px">' + ((d.interaksi || []).map(function (i) { return '<div class="blok-sub kecil"><b>' + e(i.Kanal) + '</b> · ' + e(i.Ringkasan) + '<div class="redup mini">' + e(i.Oleh) + ' · ' + A.waktu(i.Tanggal) + '</div></div>'; }).join('') || '<p class="redup kecil">Belum ada.</p>') + '</div><div class="baris" style="gap:8px;margin-top:10px"><select class="inp" id="kanal" style="width:auto">' + A.master('KANAL_INTERAKSI').map(function (x) { return '<option>' + e(x.kode) + '</option>'; }).join('') + '</select><input class="inp" id="ringkas" placeholder="Ringkasan interaksi…"><button type="button" class="btn kecil" data-catat>Catat</button></div>' +
        (d.link ? '<a class="btn lembut kecil" style="margin-top:14px" href="#/' + e(d.link) + '">' + ik('link', 'kecil') + 'Buka data sumber</a>' : '');
      m.kaki.innerHTML = '<button type="button" class="btn" data-tutup>Tutup</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + e(String(k.NoWA).replace(/^0/, '62')) + '">' + ik('wa') + 'Chat</a><button type="button" class="btn brand" data-simpan>' + ik('cek') + 'Simpan</button>';
      m.$('[data-simpan]').onclick = function () { var v = A.bacaForm(m.$('form')); UI.kerja(this, function () { return API.tulis('crm.save', { kontakId: k.KontakID, nama: v.nama, noWA: v.noWA, email: v.email, tag: v.tag, catatan: v.catatan, optOut: v.optOut }); }).then(function (r) { m.tutup(); selesai(r); }, function () { }); };
      m.$('[data-catat]').onclick = function () { var r0 = m.$('#ringkas').value.trim(); if (!r0) return; UI.kerja(this, function () { return API.tulis('crm.interaksi', { kontakId: k.KontakID, kanal: m.$('#kanal').value, ringkasan: r0 }); }).then(function () { m.tutup(); detailKontak(id); }, function () { }); };
    }, function (er) { m.isi.innerHTML = UI.kosong('Gagal memuat', er.message); });
  }

  /* ---------------- TEMPLATE DOKUMEN & PEJABAT ---------------- */
  SUB.template = {
    render: function (ctx) {
      return Promise.all([API.baca('de.template', {}, { segar: true }), API.baca('de.pejabat', {}, { segar: true })]).then(function (h0) {
        ctx.st.t = h0[0]; ctx.st.p = h0[1];
        return kepalaP('Template dokumen & pejabat', 'Template disimpan sebagai Google Docs — ubah tata letak langsung di Docs, lalu “Pindai ulang” agar isian baru dikenali. File master tidak pernah diubah saat dokumen terbit.') +
          '<div class="kartu pad">' + A.tabel({ baris: h0[0], semua: true, kolom: [{ l: 'Template', utama: true, f: function (t) { return '<b>' + e(t.nama) + '</b><div class="redup mini mono">' + e(t.kode) + ' · v' + t.versi + '</div>'; } }, { l: 'Format nomor', f: function (t) { return '<span class="mono mini">' + e(t.format) + '</span>'; } }, { l: 'Isian', f: function (t) { return '<span class="kecil">' + (t.bidang.bidang || []).filter(function (b) { return b.kategori === 'isian'; }).length + ' isian · ' + (t.bidang.slotTtd || 1) + ' TTD</span>'; } }, { l: '', kelas: 'angka', f: function (t) { return '<div class="baris" style="gap:4px;justify-content:flex-end"><a class="btn hantu mini" target="_blank" rel="noopener" href="' + e(t.url) + '">' + ik('link', 'kecil') + 'Docs</a><button type="button" class="btn hantu mini" data-pindai="' + e(t.id) + '">' + ik('refresh', 'kecil') + 'Pindai ulang</button><button type="button" class="btn hantu mini" data-ubah-t="' + e(t.id) + '">' + ik('edit', 'kecil') + 'Ubah</button></div>'; } }] }) + '</div>' +
          '<div class="kartu pad"><h3 style="margin-bottom:12px">Pejabat penanda tangan</h3>' + A.tabel({ baris: h0[1], semua: true, kolom: [{ l: 'Nama', utama: true, f: function (p) { return '<b>' + e(p.Nama) + (p.Gelar ? ', ' + e(p.Gelar) : '') + '</b><div class="redup mini">' + e(p.Jabatan) + '</div>'; } }, { l: 'Masa jabatan', f: function (p) { return A.tgl(p.Mulai) + ' – ' + (p.Selesai ? A.tgl(p.Selesai) : 'sekarang'); } }, { l: 'Spesimen TTD', f: function (p) { return p.adaSpesimen ? A.chip('Ada', 'ok kecil') : A.chip('Belum', 'garis kecil'); } }, { l: '', kelas: 'angka', f: function (p) { return '<button type="button" class="btn hantu mini" data-ubah-p="' + e(p.ID) + '">' + ik('edit', 'kecil') + 'Ubah</button>'; } }] }) + '</div>';
      });
    },
    setelah: function (ctx) {
      ctx.on('click', '[data-pindai]', function (b) { UI.kerja(b, function () { return API.tulis('de.pindai', { id: b.dataset.pindai }); }).then(selesai, function () { }); });
      ctx.on('click', '[data-ubah-t]', function (b) { var t = ctx.st.t.filter(function (x) { return x.id === b.dataset.ubahT; })[0]; A.mintaIsian({ judul: 'Ubah template ' + t.kode, ikon: 'stamp', ok: 'Simpan', bidang: [{ k: 'nama', l: 'Nama', nilai: t.nama }, { k: 'format', l: 'Format nomor', nilai: t.format, bantu: 'Token: {URUT} {TAHUN} {BULAN_ROMAWI} {BULAN}' }, { k: 'slot', l: 'Jumlah slot tanda tangan', tipe: 'angka', nilai: t.bidang.slotTtd || 1 }], aksi: function (v) { return API.tulis('de.templateSimpan', { id: t.id, nama: v.nama, format: v.format, slot: v.slot, aktif: true }); } }).then(selesai); });
      ctx.on('click', '[data-ubah-p]', function (b) { var p = ctx.st.p.filter(function (x) { return x.ID === b.dataset.ubahP; })[0]; A.mintaIsian({ judul: 'Ubah pejabat', ikon: 'user', ok: 'Simpan', bidang: [{ k: 'nama', l: 'Nama', nilai: p.Nama, wajib: true }, { k: 'gelar', l: 'Gelar', nilai: p.Gelar }, { k: 'jabatan', l: 'Jabatan', nilai: p.Jabatan, wajib: true }, { k: 'nip', l: 'NIP / NIK pegawai', nilai: p.NIP }, { k: 'mulai', l: 'Mulai menjabat', tipe: 'tgl', nilai: p.Mulai }, { k: 'spesimen', l: 'Spesimen tanda tangan (PNG transparan)', tipe: 'berkas', terima: 'image/png' }], aksi: function (v) { return API.tulis('de.pejabatSimpan', Object.assign({ id: p.ID, penggunaId: p.PenggunaID, aktif: true }, v)); } }).then(selesai); });
    }
  };
})(window, document);
