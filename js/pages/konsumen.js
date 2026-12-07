/* ALFI KHEIR PROPERTY — js/pages/konsumen.js
 * Daftar konsumen, tambah/ubah (anti-duplikat NIK/WA), profil konsumen:
 * stepper 11 status, gerbang & bukti per status, SLA, hasil bank, jeda,
 * ubah harga, pembatalan, koreksi, berkas (versi + periksa), pembayaran. */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var KPR_ALUR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], CASH_ALUR = [1, 2, 3, 11], KAPLING_ALUR = [1, 2, 3];
  function opsiMaster(kel) { return A.master(kel).map(function (m) { return [m.kode, m.nama]; }); }

  /* =================== DAFTAR KONSUMEN =================== */
  MR.Router.daftar('konsumen', {
    kerangka: 'tabel',
    render: function (ctx) {
      if (ctx.arg[0]) return renderDetail(ctx, ctx.arg[0]);
      var st = ctx.st, q = ctx.q;
      if (st.awal !== JSON.stringify(q)) { st.awal = JSON.stringify(q); st.status = q.status || ''; st.sla = q.sla || ''; st.macet = q.macet || ''; st.hal = 1; }
      st.cari = st.cari || ''; st.mkt = st.mkt || ''; st.proyek = st.proyek || ''; st.jalur = st.jalur || ''; st.hal = st.hal || 1;
      return API.baca('konsumen.daftar', {}).then(function (d) {
        if (ctx.basi()) return;
        var boleh = A.boleh('konsumen.ubah'), semuaLingkup = A.izin('konsumen.lihat') === 'SEMUA', r = d.ringkas || {};
        var h = A.kepala({ judul: 'Konsumen & KPR', sub: 'Data pembeli, status 11 tahap, dan SLA pengajuan bank' + (A.izin('konsumen.lihat') === 'LINGKUP' ? ' · <b>hanya konsumen Anda</b>' : ''),
          aksi: (A.boleh('laporan') || A.izin('laporan') ? '<a class="btn" href="#/laporan?jenis=KONSUMEN">' + ik('download') + 'Unduh</a>' : '') + (boleh ? '<button type="button" class="btn brand" data-a="tambah" data-kunci="n">' + ik('plus') + 'Tambah Konsumen</button>' : '') });
        h += '<div class="grid g4 kpi-2" style="margin-bottom:18px">' + [
          { label: 'Total konsumen', nilai: r.total, ikon: 'users', ket: 'Terdaftar aktif' }, { label: 'Dalam proses KPR', nilai: r.proses, ikon: 'clock', ket: 'Booking s/d persiapan akad' },
          { label: 'Sudah akad', nilai: r.akad, ikon: 'filecek', ket: 'Termasuk serah terima', aksen: true }, { label: 'SLA merah', nilai: r.overdue, ikon: 'timer', ket: 'Lewat batas waktu', link: 'konsumen?sla=MERAH' }
        ].map(function (k, i) { return '<div class="kartu kpi ringkas stag' + (k.aksen ? ' gelap' : '') + (k.link ? ' klik' : '') + '" style="--i:' + i + '"' + (k.link ? ' data-link="' + k.link + '"' : '') + '>' + A.ubin(k.ikon, k.aksen ? 'brand' : 'tint') + '<div class="tumpuk" style="gap:2px"><span class="redup kecil">' + e(k.label) + '</span><span class="kpi-value" data-odo="' + (k.nilai || 0) + '">' + A.angka(k.nilai) + '</span></div></div>'; }).join('') + '</div>';
        var mkt = A.boot.marketing || [], proyek = A.boot.proyek || [];
        h += '<div class="kartu pad"><div class="baris bungkus" style="gap:10px;margin-bottom:16px">' +
          '<div class="inp-ikon tumbuh" style="min-width:220px">' + ik('search') + '<input class="inp" data-f="q" placeholder="Cari nama, No. Reg, WhatsApp, kavling…  /" value="' + e(st.cari) + '"></div>' +
          sel('status', 'Semua status', [['aktif', 'Semua aktif']].concat((A.boot.status || []).map(function (s) { return [String(s.no), s.no + '. ' + s.nama]; })).concat([['batal', 'Batal']]), st.status) +
          sel('sla', 'Semua SLA', [['MERAH', 'SLA merah'], ['KUNING', 'SLA kuning'], ['HIJAU', 'SLA hijau'], ['JEDA', 'Dijeda']], st.sla) +
          (semuaLingkup && mkt.length ? sel('mkt', 'Semua marketing', mkt.map(function (m) { return [m.ID, m.Nama]; }), st.mkt) : '') +
          (proyek.length > 1 ? sel('proyek', 'Semua proyek', proyek.map(function (p) { return [p.ID, p.Kode]; }), st.proyek) : '') +
          sel('jalur', 'Semua jalur', (A.boot.jalur || []).map(function (j) { return [j.kode, j.nama]; }), st.jalur) +
          (st.macet ? '<span class="chip warn">' + ik('pause', 'kecil') + 'Macet > 14 hari <button type="button" class="btn hantu mini" data-a="hapusMacet" aria-label="Hapus filter">' + ik('x', 'kecil') + '</button></span>' : '') +
          '</div><div id="tabel-konsumen"></div></div>';
        ctx.el.innerHTML = h;
        var data = d.daftar;
        function terapkan() {
          var hasil = data.filter(function (k) {
            if (st.status === 'batal' ? !k.batal : st.status === 'aktif' ? k.batal : st.status && (k.batal || String(k.status) !== st.status)) return false;
            if (st.sla && (st.sla === 'JEDA' ? !k.jeda : (!k.sla || k.sla.warna !== st.sla))) return false;
            if (st.mkt && k.marketingId !== st.mkt) return false; if (st.proyek && k.proyekId !== st.proyek) return false; if (st.jalur && k.jalur !== st.jalur) return false;
            if (st.macet && (k.batal || k.status >= 10 || !k.tglStatus || (Date.now() - A.keTgl(k.tglStatus).getTime()) / 864e5 < 14)) return false;
            return A.cocok(st.cari, [k.nama, k.noReg, k.wa, k.unit, k.marketing, k.bank].join(' '));
          });
          ctx.el.querySelector('#tabel-konsumen').innerHTML = A.tabel({
            baris: hasil, hal: st.hal, per: 20, kosong: 'Tidak ada konsumen yang cocok', kosongSub: 'Ubah kata kunci atau filter.',
            attr: function (k) { return 'class="klik" data-id="' + e(k.id) + '" tabindex="0"'; },
            kolom: [
              { l: 'Konsumen', utama: true, f: function (k) { return '<div class="baris">' + A.avatar(k.nama) + '<div class="tumpuk" style="gap:1px;min-width:0"><b class="potong">' + e(k.nama) + (k.historis ? ' <span class="chip garis kecil">Historis</span>' : '') + '</b><span class="redup kecil">' + e(k.noReg) + ' · ' + e(A.hp(k.wa)) + '</span></div></div>'; } },
              { l: 'Kavling', f: function (k) { return k.unit ? '<span class="kode">' + e(k.unit) + '</span>' + (k.tipe ? '<div class="redup mini" style="margin-top:3px">Tipe ' + e(k.tipe) + '</div>' : '') : '<span class="redup-2">Belum memilih</span>'; } },
              { l: 'Jalur / Bank', f: function (k) { return e(A.labelJalur(k.jalur)) + (k.bank ? '<div class="redup mini">' + e(k.bank) + '</div>' : ''); } },
              { l: 'Status', f: function (k) { return A.chipStatus(k.status, k.batal) + (k.jeda ? ' <span class="chip info kecil">Jeda</span>' : ''); } },
              { l: 'SLA', f: function (k) { return A.chipSla(k.sla); } },
              { l: 'Marketing', f: function (k) { return '<span class="kecil">' + e(k.marketing || '–') + '</span>'; } },
              { l: 'Update', kelas: 'angka', f: function (k) { return '<span class="redup kecil">' + A.tgl(k.tglStatus) + '</span>'; } }
            ]
          });
        }
        terapkan();
        var cariD = A.debounce(function (v) { st.cari = v; st.hal = 1; terapkan(); }, 120);
        ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; terapkan(); });
        ctx.on('click', 'tr[data-id]', function (t) { location.hash = '#/konsumen/' + t.dataset.id; });
        ctx.on('keydown', 'tr[data-id]', function (t, ev) { if (ev.key === 'Enter') location.hash = '#/konsumen/' + t.dataset.id; });
        ctx.on('click', '[data-hal]', function (t) { if (t.disabled) return; st.hal = Number(t.dataset.hal); terapkan(); ctx.el.querySelector('#tabel-konsumen').scrollIntoView({ block: 'start' }); });
        ctx.on('click', '[data-link]', function (t) { location.hash = '#/' + t.dataset.link; });
        ctx.aksi({ tambah: function () { formKonsumen(null); }, hapusMacet: function () { st.macet = ''; location.hash = '#/konsumen'; } });
      });
    }
  });
  function sel(f, kosong, opsi, nilai) { return '<select class="inp" data-f="' + f + '" style="width:auto;min-width:140px;height:46px" aria-label="' + e(kosong) + '"><option value="">' + e(kosong) + '</option>' + opsi.map(function (o) { return '<option value="' + e(o[0]) + '"' + (String(o[0]) === String(nilai) ? ' selected' : '') + '>' + e(o[1]) + '</option>'; }).join('') + '</select>'; }
  A.selFilter = sel;

  /* =================== FORM TAMBAH / UBAH =================== */
  function formKonsumen(k, psg, setelah) {
    var baru = !k, semua = A.izin('konsumen.lihat') === 'SEMUA', mkt = A.boot.marketing || [];
    var f = [
      { k: 'nama', l: 'Nama lengkap', wajib: true, nilai: k && k.nama, lebar: 'l4', ph: 'Sesuai KTP' },
      { k: 'wa', l: 'WhatsApp', tipe: 'wa', wajib: true, nilai: k && k.wa, lebar: 'l2', ph: '08…' },
      { k: 'nik', l: 'NIK (16 digit)', tipe: 'nik', wajib: baru, nilai: '', lebar: 'l3', ph: baru ? '6171…' : (k && k.nikMask) || 'Kosongkan bila tidak diubah', bantu: 'Disimpan terenkripsi; ditampilkan tersamar.' },
      { k: 'tglMasuk', l: 'Tanggal datang', tipe: 'tgl', nilai: k ? k.tglMasuk : A.hariIni(), maks: A.hariIni(), lebar: 'l3', ro: !baru },
      { k: 'alamat', l: 'Alamat', tipe: 'area', baris: 2, nilai: k && k.sensitif ? k.alamat : '', ph: k && !k.sensitif ? '•••••••• (tersembunyi — isi untuk mengganti)' : 'Alamat sesuai KTP', opsional: true },
      { k: 'pekerjaan', l: 'Pekerjaan', tipe: 'pilih', opsi: opsiMaster('PEKERJAAN'), nilai: k && k.pekerjaan, lebar: 'l2' },
      { k: 'penghasilan', l: 'Penghasilan / bulan', tipe: 'rp', nilai: k && k.sensitif ? k.penghasilan : '', lebar: 'l2', opsional: true },
      { k: 'statusNikah', l: 'Status nikah', tipe: 'pilih', opsi: opsiMaster('STATUS_NIKAH'), nilai: k ? k.statusNikah : 'Belum menikah', kosong: false, lebar: 'l2' },
      { k: 'sumber', l: 'Sumber konsumen', tipe: 'pilih', wajib: true, opsi: opsiMaster('SUMBER'), nilai: k && k.sumber, lebar: 'l3' },
      semua && mkt.length ? { k: 'marketingId', l: 'Marketing / agen', tipe: 'pilih', opsi: mkt.map(function (m) { return [m.ID, m.Nama + ' · ' + m.Tipe]; }), nilai: k ? k.marketingId : '', lebar: 'l3' } : '',
      baru ? { k: 'jalur', l: 'Rencana jalur bayar', tipe: 'pilih', opsi: (A.boot.jalur || []).map(function (j) { return [j.kode, j.nama]; }), nilai: 'KPR', kosong: false, lebar: 'l3' } : '',
      { k: 'catatan', l: 'Catatan', tipe: 'area', baris: 2, nilai: k && k.catatan, opsional: true },
      '<div class="fld" style="grid-column:1/-1"><hr class="garis" style="margin:4px 0"><div class="label-atas">Pasangan (bila menikah)</div></div>',
      { k: 'p_nama', l: 'Nama pasangan', nilai: psg && psg.nama, lebar: 'l3', opsional: true },
      { k: 'p_wa', l: 'WhatsApp pasangan', tipe: 'wa', nilai: psg && psg.wa, lebar: 'l3', opsional: true },
      { k: 'p_nik', l: 'NIK pasangan', tipe: 'nik', nilai: '', lebar: 'l2', ph: psg && psg.nikMask || '', opsional: true },
      { k: 'p_pekerjaan', l: 'Pekerjaan', tipe: 'pilih', opsi: opsiMaster('PEKERJAAN'), nilai: psg && psg.pekerjaan, lebar: 'l2' },
      { k: 'p_penghasilan', l: 'Penghasilan', tipe: 'rp', nilai: psg && psg.penghasilan, lebar: 'l2', opsional: true }
    ];
    var m = UI.laci({ judul: baru ? 'Tambah konsumen' : 'Ubah data konsumen', sub: baru ? 'Sistem memeriksa duplikat NIK & WhatsApp secara otomatis.' : e(k.noReg + ' · ' + k.nama), lebar: true, ikon: baru ? 'plus' : 'edit',
      isi: '<div id="dup-info"></div>' + A.form(f), kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-simpan>' + ik('cek') + (baru ? 'Simpan konsumen' : 'Simpan perubahan') + '</button>' });
    var form = m.$('form'), info = m.$('#dup-info');
    function cekDup() {
      var v = A.bacaForm(form); if ((v.nik || '').length !== 16 && !A.hp(v.wa)) return;
      API.baca('konsumen.cekDuplikat', { nik: v.nik.length === 16 ? v.nik : '', wa: v.wa, nama: v.nama, kecuali: k ? k.id : '' }, { diam: true, segar: true }).then(function (r) {
        var hs = r.hasil || r || []; if (!hs.length) { info.innerHTML = ''; return; }
        info.innerHTML = '<div class="blok-sub" style="background:var(--warn-bg);margin-bottom:16px"><b style="color:var(--warn-teks)">' + ik('alert', 'kecil') + ' Kemungkinan duplikat</b>' + hs.slice(0, 3).map(function (x) { return '<div class="kecil" style="margin-top:6px">' + e(x.noReg) + ' · ' + e(x.nama) + ' · ' + e(x.marketing || '') + ' — <b>' + e((x.alasan || []).join(', ')) + '</b></div>'; }).join('') + '</div>';
      }).catch(function () { });
    }
    form.nik.addEventListener('blur', cekDup); form.wa.addEventListener('blur', cekDup);
    m.$('[data-simpan]').onclick = function () {
      var v = A.bacaForm(form), d = { id: k ? k.id : '', nama: v.nama, wa: v.wa, nik: v.nik, alamat: v.alamat || (k && !k.sensitif ? undefined : ''), pekerjaan: v.pekerjaan, penghasilan: v.penghasilan || '', statusNikah: v.statusNikah, sumber: v.sumber, marketingId: v.marketingId, catatan: v.catatan, tglMasuk: v.tglMasuk, jalur: v.jalur };
      if (v.p_nama) d.pasangan = { nama: v.p_nama, wa: v.p_wa, nik: v.p_nik, pekerjaan: v.p_pekerjaan, penghasilan: v.p_penghasilan || '' };
      var kirim = function (tambahan) { return API.tulis('konsumen.simpan', Object.assign(d, tambahan || {})); };
      var tombol = this;
      var jalan = function (tambahan) {
        return UI.kerja(tombol, function () { return kirim(tambahan); }, { form: form, diam: true }).then(function (r) {
          m.tutup(); UI.toast(r.message || 'Tersimpan.', r.data && r.data.menunggu ? 'info' : 'ok');
          if (setelah) setelah(r); else if (baru && r.data && r.data.id) location.hash = '#/konsumen/' + r.data.id; else MR.Router.muatUlang();
        }, function (er) {
          if (er.fields) UI.tandaiGalat(form, er.fields);
          if (er.code === 'DUPLIKAT_WA' && !A.direktur()) {
            A.mintaIsian({ judul: 'Ajukan pengecualian WhatsApp', sub: er.message, ok: 'Ajukan ke Direktur', label: 'Alasan (mis. nomor milik suami/istri)', ikon: 'wa' }).then(function (al) { if (al) jalan({ ajukanPengecualian: true, alasan: al }); });
          } else if (er.code === 'DUPLIKAT_WA' && A.direktur()) {
            A.mintaIsian({ judul: 'Pengecualian WhatsApp (Direktur)', sub: er.message, ok: 'Simpan dengan pengecualian', label: 'Alasan pengecualian', ikon: 'wa' }).then(function (al) { if (al) jalan({ alasan: al }); });
          } else if (er.code === 'TERKUNCI' || (er.code === 'VALIDATION' && er.fields && er.fields.alasan)) {
            if (!A.direktur()) { UI.galat(er); return; }
            A.mintaIsian({ judul: 'Ubah data terkunci', sub: 'Data pasca akad/historis — wajib alasan & PIN Direktur.', ok: 'Lanjut', ikon: 'lock' }).then(function (al) { if (!al) return; A.mintaPin({ judul: 'PIN Direktur', ringkas: 'Mengubah data konsumen terkunci' }).then(function (pin) { if (pin) jalan({ alasan: al, pinKonfirmasi: pin }); }); });
          } else UI.galat(er);
        });
      };
      jalan();
    };
  }
  A.formKonsumen = formKonsumen;

  /* =================== DETAIL KONSUMEN =================== */
  function renderDetail(ctx, id) {
    var st = ctx.st; st.tab = st.tab || 'riwayat';
    return API.baca('konsumen.detail', { id: id }).then(function (d) {
      if (ctx.basi()) return;
      var k = d.konsumen, trx = d.transaksi || [], aktif = trx.filter(function (t) { return t.aktif; })[0] || trx[0];
      var h = A.kepala({ remah: [['Konsumen', 'konsumen'], [k.noReg]], judul: k.nama, chip: aktif ? ' ' + A.chipStatus(aktif.status, aktif.batal) : '',
        sub: e(k.noReg) + ' · Masuk ' + A.tglP(k.tglMasuk) + ' · Marketing ' + e(k.marketing || '–') + (k.historis ? ' · <span class="chip garis kecil">Data historis</span>' : ''),
        aksi: (A.boleh('koreksi.ajukan') ? '<button type="button" class="btn" data-a="koreksiData">' + ik('edit') + 'Ajukan koreksi</button>' : '') + (d.bolehUbah ? '<button type="button" class="btn gelap" data-a="ubah">' + ik('edit') + 'Ubah data</button>' : '') });
      h += '<div class="grid g-sisi"><aside class="tumpuk lega lekat">' + kartuProfil(k, d.pasangan) + (aktif && aktif.unitInfo ? kartuUnit(aktif.unitInfo) : '') + '</aside><div class="tumpuk lega" style="min-width:0">';
      if (d.koreksiMenunggu && d.koreksiMenunggu.length) h += '<div class="kartu pad tint"><b>' + ik('clock', 'kecil') + ' Menunggu keputusan Direktur</b>' + d.koreksiMenunggu.map(function (r) { return '<div class="kecil" style="margin-top:6px">' + e(r.Jenis.replace(/_/g, ' ')) + ' · ' + e(r.Ringkasan) + ' <span class="redup">(' + A.relatif(r.Dibuat) + ')</span></div>'; }).join('') + '</div>';
      trx.forEach(function (t, i) { h += kartuTransaksi(t, k, i === trx.indexOf(aktif)); });
      if (!trx.length) h += '<div class="kartu pad">' + UI.kosong('Belum ada transaksi', 'Mulai transaksi baru untuk konsumen ini.') + '</div>';
      h += '<div class="kartu pad"><div class="baris rata bungkus" style="margin-bottom:16px">' + A.segmen('tabK', [['riwayat', 'Riwayat'], ['berkas', 'Berkas'], ['bayar', 'Pembayaran'], ['dok', 'Dokumen resmi']], st.tab, { terang: true }) + '</div><div id="isi-tab"></div></div>';
      h += '</div></div>';
      ctx.el.innerHTML = h;
      var wadahTab = ctx.el.querySelector('#isi-tab');
      function tampilTab() {
        if (st.tab === 'riwayat') wadahTab.innerHTML = tabRiwayat(aktif);
        else if (st.tab === 'bayar') wadahTab.innerHTML = tabBayar(aktif, k);
        else if (st.tab === 'dok') wadahTab.innerHTML = tabDok(d.dokumenResmi, aktif);
        else { wadahTab.innerHTML = '<div class="kerangka" style="height:220px"></div>'; API.baca('berkas.daftar', { konsumenId: k.id }).then(function (b) { if (st.tab === 'berkas') { wadahTab.innerHTML = tabBerkas(b); ctx._berkas = b; } }, function (er) { wadahTab.innerHTML = UI.kosong('Berkas tidak dapat dimuat', er.message); }); }
        MR.pasangEfek(wadahTab);
      }
      tampilTab();
      ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'tabK') { st.tab = ev.detail.nilai; tampilTab(); } });
      var cari = function (tid) { return trx.filter(function (t) { return t.id === tid; })[0]; };
      ctx.aksi({
        ubah: function () { formKonsumen(k, d.pasangan); },
        mata: function (b) { API.panggil('konsumen.lihatSensitif', { id: k.id }).then(function (r) { var x = r.data; b.closest('.nik-baris').querySelector('.nilai-nik').textContent = x.nik || '–'; b.remove(); UI.toast('Akses NIK lengkap tercatat di Log Akses Dokumen.', 'info'); }, UI.galat); },
        salin: function (b) { A.salin(b.dataset.teks); },
        status: function (b) { formStatus(cari(b.dataset.t), k, ctx); },
        menuTrx: function (b) { menuTransaksi(b, cari(b.dataset.t), k); },
        lihat: function (b) { A.lihatBerkas({ id: b.dataset.id, sumber: b.dataset.s || 'dokumen', judul: b.dataset.judul }); },
        koreksiTgl: function (b) { A.mintaIsian({ judul: 'Koreksi tanggal kejadian', sub: 'Diajukan ke Direktur — tanggal tidak berubah sebelum disetujui.', ikon: 'calendar', ok: 'Ajukan koreksi', bidang: [{ k: 'tglBaru', l: 'Tanggal yang benar', tipe: 'tgl', wajib: true, maks: A.hariIni(), nilai: b.dataset.tgl }, { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true }],
          aksi: function (v) { return API.tulis('koreksi.ajukan', { jenis: 'KOREKSI_TANGGAL', riwayatId: b.dataset.id, tglBaru: v.tglBaru, alasan: v.alasan }); } }).then(function (r) { if (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); } }); },
        koreksiData: function () { A.mintaIsian({ judul: 'Ajukan koreksi data', sub: 'Untuk data yang terkunci (pasca akad) — keputusan oleh Direktur.', ikon: 'edit', ok: 'Ajukan', bidang: [{ k: 'kolom', l: 'Data yang dikoreksi', tipe: 'pilih', wajib: true, opsi: [['Nama', 'Nama'], ['WhatsApp', 'WhatsApp'], ['Alamat', 'Alamat'], ['Pekerjaan', 'Pekerjaan'], ['Penghasilan', 'Penghasilan'], ['StatusNikah', 'Status nikah'], ['Sumber', 'Sumber']] }, { k: 'nilai', l: 'Nilai yang benar', wajib: true }, { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true }],
          aksi: function (v) { return API.tulis('koreksi.ajukan', { jenis: 'KOREKSI_DATA', konsumenId: k.id, kolom: v.kolom, nilai: v.nilai, alasan: v.alasan }); } }).then(function (r) { if (r) { UI.toast(r.message, 'ok'); MR.Router.muatUlang(); } }); },
        unggah: function (b) { formUnggah(k, b.dataset.jenis, b.dataset.nama); },
        periksa: function (b) { periksaBerkas(b.dataset.id, b.dataset.nama); },
        bayar: function (b) { A.formTransaksiKeu && A.formTransaksiKeu({ jenis: 'MASUK', konsumenId: k.id, konsumenNama: k.nama, transaksiUnitId: b.dataset.t, unitKode: b.dataset.u, proyekId: b.dataset.p }); },
        buatDok: function (b) { location.hash = '#/dokumen?buat=' + b.dataset.kode + '&trx=' + b.dataset.t + '&k=' + k.id; },
        bukaDok: function (b) { location.hash = '#/dokumen/' + b.dataset.id; },
        trxBaru: function () { A.mintaIsian({ judul: 'Transaksi baru', sub: 'Untuk konsumen yang membeli unit lain / ulang setelah batal.', ikon: 'plus', ok: 'Buat transaksi', bidang: [{ k: 'jalur', l: 'Jalur bayar', tipe: 'pilih', wajib: true, opsi: (A.boot.jalur || []).map(function (j) { return [j.kode, j.nama]; }) }],
          aksi: function (v) { return API.tulis('transaksi.baru', { konsumenId: k.id, jalur: v.jalur }); } }).then(function (r) { if (r) { UI.toast(r.message || 'Transaksi dibuat.', 'ok'); MR.Router.muatUlang(); } }); }
      });
    });
  }
  function baris(l, v) { return '<div class="baris rata atas kecil" style="gap:14px;padding:9px 0;border-bottom:1px solid var(--border-subtle)"><span class="redup" style="flex:none">' + l + '</span><span class="tebal" style="text-align:right;min-width:0;overflow-wrap:anywhere">' + v + '</span></div>'; }
  function kartuProfil(k, p) {
    var wa = String(k.wa || '').replace(/^0/, '62');
    return '<div class="kartu pad"><div class="baris" style="gap:14px;margin-bottom:14px">' + A.avatar(k.nama, '', 'besar') + '<div class="tumpuk" style="gap:2px;min-width:0"><b style="font:700 17px var(--f-judul)" class="potong">' + e(k.nama) + '</b><span class="redup kecil">' + e(k.noReg) + '</span></div></div>' +
      '<div class="baris" style="gap:8px;margin-bottom:10px"><a class="btn lembut kecil tumbuh" href="https://wa.me/' + e(wa) + '" target="_blank" rel="noopener">' + ik('wa', 'kecil') + 'WhatsApp</a><a class="btn lembut kecil tumbuh" href="tel:' + e(k.wa) + '">' + ik('phone', 'kecil') + 'Telepon</a><button type="button" class="btn lembut kecil ikon" data-a="salin" data-teks="' + e(k.wa) + '" aria-label="Salin nomor">' + ik('copy', 'kecil') + '</button></div>' +
      baris('WhatsApp', e(A.hp(k.wa))) +
      '<div class="nik-baris">' + baris('NIK', '<span class="nilai-nik mono">' + e(k.nikMask || '–') + '</span> ' + (k.nikAda ? '<button type="button" class="btn hantu mini" data-a="mata" title="Lihat NIK lengkap (tercatat)" aria-label="Lihat NIK lengkap">' + ik('eye', 'kecil') + '</button>' : '')) + '</div>' +
      baris('Alamat', k.sensitif ? e(k.alamat || '–') : '<span class="redup">••••••••</span>') + baris('Pekerjaan', e(k.pekerjaan || '–')) + baris('Penghasilan', k.sensitif ? e(A.rp(k.penghasilan)) : '<span class="redup">••••••</span>') +
      baris('Status nikah', e(k.statusNikah || '–')) + baris('Sumber', e(k.sumber || '–')) + baris('Marketing', e(k.marketing || '–') + (k.marketingTipe ? ' <span class="redup mini">(' + e(k.marketingTipe) + ')</span>' : '')) +
      (p ? '<div class="label-atas" style="margin:16px 0 4px">Pasangan</div>' + baris('Nama', e(p.nama)) + (p.wa ? baris('WhatsApp', e(A.hp(p.wa))) : '') + baris('Pekerjaan', e(p.pekerjaan || '–')) : '') +
      (k.catatan ? '<div class="blok-sub kecil" style="margin-top:14px">' + e(k.catatan) + '</div>' : '') + '</div>';
  }
  function kartuUnit(u) {
    return '<div class="kartu" style="overflow:hidden"><img src="' + e(A.urlBerkas(u.foto)) + '" alt="" style="width:100%;aspect-ratio:16/10;object-fit:cover" loading="lazy"><div class="pad" style="padding:16px 18px"><div class="baris rata"><span class="kode">' + e(u.kode) + '</span>' + A.chip(u.segmen || '', 'tint kecil') + '</div>' +
      '<div class="redup kecil" style="margin:8px 0 12px">' + e(u.proyek) + ' · Tipe ' + e(u.tipe) + ' · LT ' + e(u.lt) + ' m² / LB ' + e(u.lb) + ' m²</div>' +
      '<div class="baris rata kecil" style="margin-bottom:6px"><span class="redup">Progres pembangunan</span><b>' + (u.progres || 0) + '%</b></div>' + A.batang(u.progres, '', 'Progres') +
      '<div class="redup mini" style="margin-top:8px">' + e(u.pengawas ? 'Pengawas ' + u.pengawas : '') + (u.target ? ' · target ' + A.tgl(u.target) : '') + '</div>' +
      (A.boleh('bangun.lihat') ? '<a class="btn lembut kecil penuh" style="margin-top:12px" href="#/pembangunan/' + e(u.kode) + '">' + ik('hammer', 'kecil') + 'Lihat pembangunan</a>' : '') + '</div></div>';
  }
  function alurUntuk(t) { return t.jalur === 'KPR' ? KPR_ALUR : t.jalur === 'KAPLING' ? KAPLING_ALUR : CASH_ALUR; }
  function stepper(t) {
    var alur = alurUntuk(t);
    return '<div class="stepper" role="list">' + alur.map(function (no) {
      var c = t.batal && no > t.status ? '' : no < t.status ? 'selesai' : no === t.status ? (t.batal ? 'batal' : 'aktif') : '';
      return '<div class="langkah ' + c + '" role="listitem"><span class="bul">' + (no < t.status ? '✓' : no) + '</span><span>' + e(A.statusPendek(no) || A.namaStatus(no)) + '</span></div>';
    }).join('') + '</div>';
  }
  function kartuTransaksi(t, k, utama) {
    var b = t.berikut || {}, bolehBayar = A.boleh('keuangan.catat');
    var h = '<div class="kartu pad' + (t.batal ? '' : '') + '" style="' + (t.batal ? 'opacity:.8' : '') + '"><div class="baris rata atas bungkus" style="gap:12px;margin-bottom:14px"><div class="tumpuk" style="gap:4px"><div class="baris bungkus" style="gap:8px"><h2 style="font-size:17px">' + (t.unit ? 'Kavling ' + e(t.unit) : 'Belum memilih kavling') + '</h2>' + A.chip(A.labelJalur(t.jalur), 'garis kecil') + (t.bank ? A.chip(t.bank, 'info kecil') : '') + (t.siklus > 1 ? A.chip('Siklus bank ke-' + t.siklus, 'warn kecil') : '') + (t.menunggu ? A.chip('Dijeda s/d ' + A.tgl(t.menungguSampai), 'info kecil', true) : '') + (t.lunas ? A.chip('Lunas', 'ok kecil') : '') + (t.historis ? A.chip('Historis', 'garis kecil') : '') + '</div>' +
      '<span class="redup kecil">' + (t.harga ? 'Harga deal <b class="num" style="color:var(--teks)">' + A.rp(t.harga) + '</b>' + (t.hargaTerkunci ? ' ' + ik('lock', 'kecil') : '') : 'Harga belum ditetapkan') + (t.plafon ? ' · Plafon ' + A.rp(t.plafon) : '') + (t.perkiraanAkad ? ' · Perkiraan akad ' + A.tgl(t.perkiraanAkad) : '') + '</span></div>' +
      '<div class="baris" style="gap:8px">' + (t.sla ? A.chipSla(t.sla) : '') + (t.aktif ? '<button type="button" class="btn ikon lembut kecil" data-a="menuTrx" data-t="' + e(t.id) + '" aria-label="Aksi transaksi">' + ik('morev') + '</button>' : '') + '</div></div>';
    h += stepper(t);
    if (t.batal) h += '<div class="blok-sub" style="margin-top:14px;background:var(--bahaya-bg);color:var(--bahaya-teks)">' + ik('xbulat', 'kecil') + ' Dibatalkan ' + A.tgl(t.tglBatal) + ' · ' + e(t.alasanBatal || '') + '</div>';
    else if (b.selesai) h += '<div class="blok-sub" style="margin-top:14px">' + ik('cekbulat', 'kecil') + ' ' + e(b.pesan) + '</div>';
    else if (b.tujuan && t.aktif) {
      h += '<div class="blok-sub tint" style="margin-top:16px"><div class="baris rata atas bungkus" style="gap:12px"><div class="tumpuk" style="gap:6px;min-width:0"><span class="label-brand">Langkah berikutnya</span><b style="font:700 16px var(--f-judul)">' + b.tujuan + '. ' + e(b.nama) + '</b>' +
        (b.syarat && b.syarat.length ? '<div class="baris bungkus" style="gap:6px">' + b.syarat.map(function (s) { return '<span class="chip garis kecil">' + ik('cek', 'kecil') + e(s) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
        (b.menungguSt ? '<span class="chip warn napas"><i class="titik"></i>Menunggu konfirmasi Direktur</span>' : b.bisa ? '<button type="button" class="btn brand" data-a="status" data-t="' + e(t.id) + '">' + ik('cek') + 'Catat: ' + e(b.nama) + '</button>' : '<span class="redup kecil">' + ik('lock', 'kecil') + ' ' + e(b.alasanTidak) + '</span>') + '</div></div>';
    }
    if (t.sla && t.sla.nama && t.aktif) h += '<div class="redup kecil" style="margin-top:12px">' + ik('timer', 'kecil') + ' SLA ' + e(t.sla.nama) + ': hari ke-' + e(t.sla.hari) + ' dari target ' + e(t.sla.target) + (t.sla.targetMaks ? '–' + t.sla.targetMaks : '') + ' hari ' + (t.sla.satuan === 'KERJA' ? 'kerja' : 'kalender') + ' (mulai ' + A.tgl(t.sla.mulai) + ')</div>';
    return h + '</div>';
  }
  function menuTransaksi(btn, t, k) {
    var r = btn.getBoundingClientRect(), item = [];
    var catatKpr = t.jalur === 'KPR' && t.status === 7;
    if (catatKpr) item.push(['hasil', 'building', 'Catat hasil bank']);
    if (t.status >= 4 && t.status < 10) item.push([t.menunggu ? 'lanjut' : 'jeda', t.menunggu ? 'play' : 'pause', t.menunggu ? 'Lanjutkan jam SLA' : 'Jeda SLA (menunggu konsumen)']);
    if (A.boleh('konsumen.ubah') && t.status >= 3) item.push(['harga', 'rupiah', 'Ubah harga deal']);
    if (A.boleh('keuangan.catat')) item.push(['bayar', 'wallet', 'Catat pembayaran']);
    if (A.izin('dokresmi.buat')) item.push(['dok', 'stamp', 'Buat dokumen resmi']);
    if (A.boleh('koreksi.ajukan') && t.status > 1) item.push(['mundur', 'kiri', 'Ajukan mundur status']);
    item.push(['batal', 'xbulat', 'Ajukan pembatalan']);
    var m = UI.modal({ judul: 'Aksi transaksi', sub: e((t.unit || 'Transaksi') + ' · ' + A.namaStatus(t.status)), sempit: true, kaki: false,
      isi: '<div class="tumpuk" style="gap:6px">' + item.map(function (x) { return '<button type="button" class="btn ' + (x[0] === 'batal' ? 'bahaya' : 'lembut') + ' penuh" style="justify-content:flex-start" data-x="' + x[0] + '">' + ik(x[1]) + e(x[2]) + '</button>'; }).join('') + '</div>' });
    m.on('click', '[data-x]', function (b) {
      m.tutup(); var x = b.dataset.x;
      if (x === 'hasil') formHasilBank(t, k);
      else if (x === 'jeda') A.mintaIsian({ judul: 'Jeda jam SLA', sub: 'Untuk kendala dari pihak konsumen (maks ' + ((A.boot.aturan || {}).jedaMaks || 14) + ' hari).', ikon: 'pause', ok: 'Jeda SLA', bidang: [{ k: 'alasan', l: 'Alasan menunggu', tipe: 'pilih', wajib: true, opsi: opsiMaster('ALASAN_MENUNGGU') }, { k: 'sampai', l: 'Sampai tanggal', tipe: 'tgl', wajib: true, min: A.hariIni(), maks: A.tambahHari(A.hariIni(), (A.boot.aturan || {}).jedaMaks || 14) }, { k: 'catatan', l: 'Catatan', tipe: 'area' }],
        aksi: function (v) { return API.tulis('transaksi.jeda', { transaksiId: t.id, aksi: 'JEDA', alasan: v.alasan, sampai: v.sampai, catatan: v.catatan }); } }).then(selesai);
      else if (x === 'lanjut') UI.kerja(null, function () { return API.tulis('transaksi.jeda', { transaksiId: t.id, aksi: 'LANJUT' }); }).then(selesai, function () { });
      else if (x === 'harga') A.mintaIsian({ judul: 'Ubah harga deal', sub: t.status >= 8 ? 'Setelah SP3K: perubahan diajukan sebagai koreksi ke Direktur.' : 'Perubahan tercatat di audit log.', ikon: 'rupiah', ok: 'Lanjut', bidang: [{ k: 'harga', l: 'Harga baru', tipe: 'rp', wajib: true, nilai: t.harga }, { k: 'alasan', l: 'Alasan', tipe: 'area', wajib: true }] }).then(function (v) {
        if (!v) return; A.mintaPin({ judul: 'Konfirmasi ubah harga', ringkas: A.rp(t.harga) + ' → <b>' + A.rp(v.harga) + '</b>', aksi: function (pin) { return API.tulis('transaksi.ubahHarga', { transaksiId: t.id, harga: v.harga, alasan: v.alasan, pinKonfirmasi: pin }); } }).then(selesai); });
      else if (x === 'bayar') A.formTransaksiKeu && A.formTransaksiKeu({ jenis: 'MASUK', konsumenId: k.id, konsumenNama: k.nama, transaksiUnitId: t.id, unitKode: t.unit, proyekId: t.unitInfo && t.unitInfo.proyekId });
      else if (x === 'dok') location.hash = '#/dokumen?buat=&trx=' + t.id + '&k=' + k.id;
      else if (x === 'mundur') A.mintaIsian({ judul: 'Ajukan mundur status', sub: A.namaStatus(t.status) + ' → ' + A.namaStatus(t.status - 1) + '. Diputuskan Direktur.', ikon: 'kiri', ok: 'Ajukan', aksi: function (al) { return API.tulis('koreksi.ajukan', { jenis: 'MUNDUR_STATUS', transaksiId: t.id, alasan: al }); } }).then(selesai);
      else if (x === 'batal') A.mintaIsian({ judul: 'Ajukan pembatalan', sub: 'Pembatalan diputuskan Direktur. Potongan bawaan ' + ((A.boot.aturan || {}).potonganBatal || 50) + '% dari uang masuk.', ikon: 'xbulat', bahaya: true, ok: 'Lanjut', bidang: [{ k: 'kategori', l: 'Kategori', tipe: 'pilih', wajib: true, opsi: opsiMaster('ALASAN_BATAL') }, { k: 'alasan', l: 'Uraian alasan', tipe: 'area', wajib: true }] }).then(function (v) {
        if (!v) return; A.mintaPin({ judul: 'Konfirmasi pengajuan batal', ringkas: e(k.nama) + ' · ' + e(t.unit || ''), ok: 'Ajukan pembatalan', aksi: function (pin) { return API.tulis('transaksi.ajukanBatal', { transaksiId: t.id, kategori: v.kategori, alasan: v.alasan, pinKonfirmasi: pin }); } }).then(selesai); });
    });
  }
  function selesai(r) { if (r) { UI.toast(r.message || 'Tersimpan.', r.data && r.data.menunggu ? 'info' : 'ok'); MR.Router.muatUlang(); } }

  /* ---------- form catat status (gerbang per status) ---------- */
  function formStatus(t, k, ctx) {
    var b = t.berikut, no = b.tujuan, aturan = A.boot.aturan || {};
    var f = [{ k: 'tglKejadian', l: 'Tanggal kejadian', tipe: 'tgl', wajib: true, nilai: A.hariIni(), maks: A.hariIni(), lebar: 'l3', bantu: 'Mundur ≤ ' + (aturan.batasMundur || 3) + ' hari wajib alasan; lebih dari itu ditahan menunggu Direktur.' },
      { k: 'alasan', l: 'Alasan tanggal mundur', lebar: 'l3', opsional: true }];
    var info = '';
    if (no === 2) f.push({ k: 'catatan', l: 'Catatan kunjungan', tipe: 'area', wajib: true, ph: 'Hasil survey lokasi, minat tipe, kendala…' });
    if (no === 3) {
      var proyek = A.boot.proyek || [];
      f.push({ k: 'proyek', l: 'Proyek', tipe: 'pilih', wajib: true, opsi: proyek.map(function (p) { return [p.ID, p.Nama]; }), lebar: 'l3' },
        { k: 'unitKode', l: 'Kavling tersedia', tipe: 'pilih', wajib: true, opsi: [], ph: '— pilih proyek dulu —', lebar: 'l3' },
        { k: 'jalur', l: 'Jalur bayar', tipe: 'pilih', wajib: true, opsi: (A.boot.jalur || []).map(function (j) { return [j.kode, j.nama]; }), nilai: t.jalur, kosong: false, lebar: 'l3' },
        { k: 'nominal', l: 'Nominal booking fee', tipe: 'rp', wajib: true, nilai: 5000000, lebar: 'l3' },
        { k: 'hargaDeal', l: 'Harga deal', tipe: 'rp', lebar: 'l3', bantu: 'Kosong = harga standar unit.' },
        { k: 'dp', l: 'Uang muka (DP)', tipe: 'rp', lebar: 'l3', opsional: true },
        { k: 'penghasilan', l: 'Penghasilan / bulan (KPR)', tipe: 'rp', lebar: 'l3', opsional: true },
        { k: 'cicilan', l: 'Jumlah cicilan (cash bertahap)', tipe: 'angka', min: 1, maks: 36, lebar: 'l3', opsional: true, bantu: 'Jadwal tagihan bulanan dibuat otomatis.' });
    }
    if (no === 6) info = '<div class="blok-sub kecil" style="margin-bottom:14px">' + ik('clipboard', 'kecil') + ' Server memeriksa: KTP & dokumen wajib sesuai checklist bank sudah diunggah dan diperiksa (status Diterima/Lengkap).</div>';
    if (no === 7) f.push({ k: 'bank', l: 'Bank tujuan', tipe: 'pilih', wajib: true, opsi: opsiMaster('BANK'), nilai: t.bank, lebar: 'l3' });
    if (no === 8) f.push({ k: 'plafon', l: 'Plafon disetujui', tipe: 'rp', lebar: 'l3', opsional: true }, { k: 'perkiraanAkad', l: 'Perkiraan tanggal akad', tipe: 'tgl', lebar: 'l3', opsional: true });
    if (no === 9) f.push({ k: 'danaAkadSiap', l: 'Dana akad (DP/biaya) sudah tercatat siap', tipe: 'cek', wajib: true }, { k: 'perkiraanAkad', l: 'Jadwal akad', tipe: 'tgl', lebar: 'l3', opsional: true });
    if (no === 11) info = '<div class="blok-sub kecil" style="margin-bottom:14px">' + ik('key', 'kecil') + ' Serah terima diajukan ke Direktur untuk konfirmasi (PIN). Bila BAST resmi sudah terbit di Dokumen Resmi, berkas itu dipakai otomatis.</div>';
    if (b.bukti || no === 11) f.push({ k: 'bukti', l: 'Bukti: ' + ({ BUKTI_BAYAR: 'Bukti pembayaran booking', SLIK: 'Hasil SLIK / BI Checking', TANDA_TERIMA_BANK: 'Tanda terima bank', SP3K: 'Dokumen SP3K', AKAD: 'Scan akad kredit', BAST: 'Berita acara serah terima' }[b.bukti || 'BAST'] || b.bukti), tipe: 'berkas', wajib: no !== 11, kamera: true });
    if (no !== 2) f.push({ k: 'catatan', l: 'Catatan', tipe: 'area', baris: 2, opsional: true });
    f.push({ k: 'kendala', l: 'Kendala (bila ada)', opsional: true });
    var m = UI.laci({ judul: 'Catat: ' + b.nama, sub: e(k.nama + ' · ' + (t.unit || 'tanpa kavling')), ikon: 'cek', ikonKelas: 'brand', isi: info + A.form(f),
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-ok>' + ik('cek') + 'Simpan status</button>' });
    var form = m.$('form');
    if (no === 3) {
      var su = form.unitKode, sp = form.proyek;
      sp.onchange = function () {
        su.innerHTML = '<option value="">Memuat…</option>';
        API.baca('kavling.peta', { proyekId: sp.value }).then(function (pt) {
          var ada = []; (pt.blok || []).forEach(function (bl) { bl.unit.forEach(function (u) { if (u.jual === 'TERSEDIA' && !u.khusus) ada.push(u); }); });
          su.innerHTML = '<option value="">— ' + ada.length + ' kavling tersedia —</option>' + ada.map(function (u) { return '<option value="' + e(u.kode) + '" data-harga="' + (u.harga || 0) + '">' + e(u.kode) + ' · ' + e(u.tipe) + ' · ' + A.rpS(u.harga) + (u.hook ? ' · hook' : '') + '</option>'; }).join('');
        }, function (er) { su.innerHTML = '<option value="">' + e(er.message) + '</option>'; });
      };
      su.onchange = function () { var o = su.selectedOptions[0]; if (o && o.dataset.harga && !A.angkaDari(form.hargaDeal.value)) form.hargaDeal.value = A.angka(o.dataset.harga); };
    }
    m.$('[data-ok]').onclick = function () {
      var v = A.bacaForm(form), d = { transaksiId: t.id, tujuan: no, tglKejadian: v.tglKejadian, alasan: v.alasan, catatan: v.catatan, kendala: v.kendala };
      ['unitKode', 'jalur', 'nominal', 'hargaDeal', 'dp', 'penghasilan', 'bank', 'plafon', 'perkiraanAkad', 'danaAkadSiap'].forEach(function (x) { if (v[x] !== undefined && v[x] !== '' && v[x] !== 0) d[x] = v[x]; });
      if (v.bukti) d.bukti = v.bukti;
      if (no === 3 && v.jalur === 'CASH_BERTAHAP' && v.cicilan > 0) {
        var sisa = (v.hargaDeal || 0) - (v.nominal || 0) - (v.dp || 0), n = Number(v.cicilan); d.cicilan = [];
        for (var i = 1; i <= n; i++) d.cicilan.push({ nominal: Math.round(sisa / n), jatuhTempo: A.tambahHari(v.tglKejadian, 30 * i) });
      }
      var salah = {}; if (v.tglKejadian < A.hariIni() && !v.alasan) salah.alasan = 'Wajib diisi karena tanggal mundur.';
      if (no === 2 && !v.catatan) salah.catatan = 'Catatan kunjungan wajib.'; if (b.bukti && no !== 11 && !v.bukti) salah.bukti = 'Bukti wajib dilampirkan.';
      if (Object.keys(salah).length) { UI.tandaiGalat(form, salah); return; }
      UI.kerja(this, function () { return API.tulis('transaksi.status', d, { pill: d.bukti ? 'Mengunggah bukti & mengunci antrean…' : null }); }, { form: form }).then(function (r) {
        m.tutup(); UI.toast(r.message, r.data && r.data.menunggu ? 'warn' : 'ok', { judul: r.data && r.data.menunggu ? 'Ditahan menunggu Direktur' : '' }); MR.Router.muatUlang();
      }, function () { });
    };
  }
  function formHasilBank(t, k) {
    A.mintaIsian({ judul: 'Catat hasil bank', sub: 'Siklus pengajuan baru dimulai di status Berkas masuk bank.', ikon: 'building', lebar: true, ok: 'Simpan hasil', bidang: [
      { k: 'hasil', l: 'Hasil', tipe: 'pilih', wajib: true, opsi: opsiMaster('HASIL_BANK'), lebar: 'l3' }, { k: 'bankBaru', l: 'Bank (bila pindah)', tipe: 'pilih', opsi: opsiMaster('BANK'), nilai: t.bank, lebar: 'l3' },
      { k: 'plafonBaru', l: 'Plafon baru (bila turun)', tipe: 'rp', lebar: 'l3' }, { k: 'tglKejadian', l: 'Tanggal', tipe: 'tgl', nilai: A.hariIni(), maks: A.hariIni(), lebar: 'l3' },
      { k: 'catatan', l: 'Catatan', tipe: 'area' }, { k: 'bukti', l: 'Bukti dari bank (opsional)', tipe: 'berkas' }],
      aksi: function (v) { return API.tulis('transaksi.hasilBank', Object.assign({ transaksiId: t.id }, v)); } }).then(selesai);
  }

  /* ---------- tab riwayat / berkas / bayar / dokumen ---------- */
  function tabRiwayat(t) {
    if (!t || !t.riwayat || !t.riwayat.length) return UI.kosong('Belum ada riwayat', '');
    var kor = A.boleh('koreksi.ajukan'), batas = (A.boot.aturan || {}).batasMundur || 3;
    return '<div class="linimasa">' + t.riwayat.map(function (r, i) {
      var label = r.Arah === 'HASIL_BANK' ? 'Hasil bank: ' + ((r.Ekstra && r.Ekstra.hasil) || '') : r.Arah === 'JEDA' ? 'SLA dijeda' : r.Arah === 'LANJUT' ? 'SLA dilanjutkan' : r.Arah === 'MUNDUR' ? 'Mundur ke ' + A.namaStatus(r.StatusNo) : r.Arah === 'BATAL' ? 'Dibatalkan' : A.namaStatus(r.StatusNo);
      var telat = Number(r.Selisih) > batas;
      return '<div class="butir ' + (i === 0 ? 'merah' : r.Arah === 'BATAL' ? 'merah' : r.Arah === 'HASIL_BANK' ? 'oranye' : 'hijau') + ' stag" style="--i:' + i + '"><div class="blok-sub"><div class="baris rata atas bungkus" style="gap:8px"><b>' + e(label) + (r.Siklus > 1 ? ' <span class="redup mini">siklus ' + r.Siklus + '</span>' : '') + '</b><span class="redup kecil">' + A.tglP(r.TglKejadian) + '</span></div>' +
        '<div class="redup kecil" style="margin-top:4px">Dicatat ' + e(r.OlehNama || '') + ' · ' + A.waktu(r.TglCatat) + (telat ? ' <span class="chip warn kecil">dicatat +' + r.Selisih + ' hari</span>' : Number(r.Selisih) > 0 ? ' <span class="chip garis kecil">+' + r.Selisih + ' hari</span>' : '') + '</div>' +
        (r.Catatan ? '<div class="kecil" style="margin-top:6px">' + e(r.Catatan) + '</div>' : '') + (r.Kendala ? '<div class="kecil" style="margin-top:4px;color:var(--warn-teks)">' + ik('alert', 'kecil') + ' ' + e(r.Kendala) + '</div>' : '') +
        (r.Ekstra && (r.Ekstra.bank || r.Ekstra.unit) ? '<div class="redup mini" style="margin-top:4px">' + e([r.Ekstra.unit, r.Ekstra.bank, r.Ekstra.nominal ? A.rp(r.Ekstra.nominal) : ''].filter(Boolean).join(' · ')) + '</div>' : '') +
        '<div class="baris" style="gap:6px;margin-top:8px">' + (r.BuktiID ? '<button type="button" class="btn lembut mini" data-a="lihat" data-id="' + e(r.ID) + '" data-s="bukti" data-judul="Bukti ' + e(label) + '">' + ik('eye', 'kecil') + 'Bukti</button>' : '') +
        (kor && r.Arah === 'MAJU' && r.StatusNo > 1 ? '<button type="button" class="btn hantu mini" data-a="koreksiTgl" data-id="' + e(r.ID) + '" data-tgl="' + e(r.TglKejadian) + '">' + ik('calendar', 'kecil') + 'Koreksi tanggal</button>' : '') + '</div></div></div>';
    }).join('') + '</div>';
  }
  function tabBerkas(b) {
    var r = b.ringkas || {};
    var h = '<div class="baris rata bungkus" style="margin-bottom:14px;gap:10px"><span class="kecil">Dokumen wajib: <b>' + (r.lengkap || 0) + '/' + (r.wajib || 0) + '</b> ' + A.chip(r.status || '-', r.status === 'Lengkap' ? 'ok kecil' : 'warn kecil') + '</span><span class="redup mini">' + ik('lock', 'kecil') + ' Dokumen rahasia hanya bisa dibuka peran berwenang · setiap akses tercatat</span></div>';
    var kat = {}; (b.jenis || []).forEach(function (j) { (kat[j.kategori || 'LAIN'] = kat[j.kategori || 'LAIN'] || []).push(j); });
    var labelKat = { BERKAS: 'Berkas KPR', BUKTI: 'Bukti tahapan', RESMI: 'Dokumen resmi', LAIN: 'Lainnya' };
    Object.keys(kat).forEach(function (kk) {
      h += '<div class="label-atas" style="margin:12px 0 8px">' + e(labelKat[kk] || kk) + '</div><div class="daftar-cek">' + kat[kk].map(function (j) {
        var v = j.versi && j.versi[0], stt = v ? v.Status : 'Belum';
        var kel = { Lengkap: 'ok', Diterima: 'info', Ditolak: 'bahaya', Kurang: 'warn', Belum: 'garis' }[stt] || 'garis';
        return '<div class="butir-cek"><span class="ubin-ikon ' + (v ? 'tint' : '') + '" style="width:38px;height:38px">' + ik(j.rahasia ? 'lock' : 'file') + '</span><div class="tumbuh tumpuk" style="gap:2px;min-width:0"><b class="kecil" style="font-size:13.5px">' + e(j.nama) + (j.wajib ? ' <span style="color:var(--brand-red)">*</span>' : '') + '</b>' +
          '<span class="redup mini">' + (v ? 'v' + v.Versi + ' · ' + e(v.DiunggahNama || '') + ' · ' + A.tgl(v.Diunggah) + (v.PemeriksaNama ? ' · diperiksa ' + e(v.PemeriksaNama) : '') : 'Belum diunggah') + (v && v.Catatan ? ' · ' + e(v.Catatan) : '') + '</span></div>' + A.chip(stt, kel + ' kecil') +
          '<div class="baris" style="gap:4px">' + (v && j.bisaBuka ? '<button type="button" class="btn hantu mini ikon" data-a="lihat" data-id="' + e(v.ID) + '" data-judul="' + e(j.nama) + '" aria-label="Lihat">' + ik('eye', 'kecil') + '</button>' : v ? '<span class="btn hantu mini ikon mati" title="Tidak berwenang">' + ik('eyeoff', 'kecil') + '</span>' : '') +
          (v && b.bolehPeriksa && stt !== 'Lengkap' ? '<button type="button" class="btn lembut mini" data-a="periksa" data-id="' + e(v.ID) + '" data-nama="' + e(j.nama) + '">Periksa</button>' : '') +
          (b.bolehUnggah ? '<button type="button" class="btn ' + (v ? 'hantu' : 'lembut') + ' mini" data-a="unggah" data-jenis="' + e(j.kode) + '" data-nama="' + e(j.nama) + '">' + ik('upload', 'kecil') + (v ? 'Versi baru' : 'Unggah') + '</button>' : '') + '</div></div>';
      }).join('') + '</div>';
    });
    return h;
  }
  function formUnggah(k, jenis, nama) {
    A.mintaIsian({ judul: 'Unggah ' + nama, sub: 'Versi lama tetap disimpan (tidak ditimpa).', ikon: 'upload', ok: 'Unggah', bidang: [{ k: 'file', l: 'Berkas', tipe: 'berkas', wajib: true, kamera: true }],
      aksi: function (v) { return API.tulis('berkas.unggah', { konsumenId: k.id, jenis: jenis, file: v.file }); } }).then(function (r) { if (r) { UI.toast(r.message || 'Berkas diunggah.', 'ok'); API.lupakanCache && 0; MR.Router.muatUlang(); } });
  }
  function periksaBerkas(id, nama) {
    A.mintaIsian({ judul: 'Periksa ' + nama, ikon: 'clipboard', ok: 'Simpan hasil', bidang: [{ k: 'status', l: 'Hasil pemeriksaan', tipe: 'pilih', wajib: true, opsi: [['Lengkap', 'Lengkap — sesuai'], ['Kurang', 'Kurang — perlu dilengkapi'], ['Ditolak', 'Ditolak — unggah ulang']] }, { k: 'catatan', l: 'Catatan', tipe: 'area' }],
      aksi: function (v) { return API.tulis('berkas.periksa', { id: id, status: v.status, catatan: v.catatan }); } }).then(function (r) { if (r) { UI.toast('Hasil pemeriksaan tersimpan.', 'ok'); MR.Router.muatUlang(); } });
  }
  function tabBayar(t, k) {
    if (!t) return UI.kosong('Belum ada transaksi');
    var persen = t.harga ? Math.min(100, Math.round((t.terbayar || 0) * 100 / t.harga)) : 0;
    var h = '<div class="grid g3" style="margin-bottom:16px"><div class="blok-sub"><div class="redup kecil">Harga deal</div><b class="num" style="font-size:18px">' + A.rp(t.harga) + '</b></div><div class="blok-sub"><div class="redup kecil">Sudah dibayar (disetujui)</div><b class="num" style="font-size:18px">' + A.rp(t.terbayar) + '</b></div><div class="blok-sub"><div class="redup kecil">Sisa</div><b class="num" style="font-size:18px">' + A.rp(Math.max(0, (t.harga || 0) - (t.terbayar || 0))) + '</b></div></div>' +
      '<div class="baris rata kecil" style="margin-bottom:6px"><span class="redup">Pelunasan (termasuk pencairan KPR)</span><b>' + persen + '%</b></div>' + A.batang(persen, 'hijau', 'Pelunasan') +
      (A.boleh('keuangan.catat') && t.aktif ? '<div style="margin:16px 0"><button type="button" class="btn brand kecil" data-a="bayar" data-t="' + e(t.id) + '" data-u="' + e(t.unit || '') + '" data-p="' + e(t.unitInfo && t.unitInfo.proyekId || '') + '">' + ik('plus', 'kecil') + 'Catat pembayaran</button></div>' : '<div style="height:16px"></div>');
    h += '<div class="label-atas" style="margin-bottom:8px">Pembayaran</div>' + (t.pembayaran && t.pembayaran.length ? '<div class="tabel-wadah"><table class="tabel responsif"><thead><tr><th>Nomor</th><th>Tanggal</th><th>Kategori</th><th class="angka">Nominal</th><th>Status</th></tr></thead><tbody>' +
      t.pembayaran.map(function (p) { return '<tr class="klik" onclick="location.hash=\'#/keuangan/' + e(p.ID) + '\'"><td data-l="Nomor" class="utama-m"><span class="mono">' + e(p.Nomor) + '</span></td><td data-l="Tanggal">' + A.tgl(p.Tanggal) + '</td><td data-l="Kategori">' + e(p.Kategori) + '</td><td data-l="Nominal" class="angka num">' + A.rp(p.Nominal) + '</td><td data-l="Status">' + A.chipKeu(p.Status, p.Status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="redup kecil">Belum ada pembayaran.</p>');
    if (t.tagihan && t.tagihan.length) h += '<div class="label-atas" style="margin:18px 0 8px">Jadwal tagihan</div><div class="tabel-wadah"><table class="tabel responsif"><thead><tr><th>Tagihan</th><th>Jatuh tempo</th><th class="angka">Nominal</th><th class="angka">Dibayar</th><th>Status</th></tr></thead><tbody>' +
      t.tagihan.map(function (g) { var telat = g.Status !== 'LUNAS' && g.JatuhTempo < A.hariIni(); return '<tr><td data-l="Tagihan" class="utama-m">' + e(g.Jenis) + ' ke-' + g.Ke + '</td><td data-l="Jatuh tempo">' + A.tgl(g.JatuhTempo) + '</td><td data-l="Nominal" class="angka num">' + A.rp(g.Nominal) + '</td><td data-l="Dibayar" class="angka num">' + A.rp(g.Dibayar) + '</td><td data-l="Status">' + A.chip(telat ? 'Terlambat' : g.Status, telat ? 'bahaya kecil' : g.Status === 'LUNAS' ? 'ok kecil' : 'garis kecil', true) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    return h;
  }
  function tabDok(dok, t) {
    var izin = A.izin('dokresmi.buat'), kode = izin === 'SEMUA' ? ['SPR', 'KUITANSI', 'BAST', 'BA_PEMBATALAN'] : String(izin || '').split(',').filter(Boolean);
    var nama = { SPR: 'Surat Pesanan Rumah', KUITANSI: 'Kuitansi', BAST: 'BAST Serah Terima', BA_PEMBATALAN: 'BA Pembatalan' };
    var h = kode.length && t ? '<div class="baris bungkus" style="gap:8px;margin-bottom:14px">' + kode.map(function (c) { return '<button type="button" class="btn lembut kecil" data-a="buatDok" data-kode="' + c + '" data-t="' + e(t.id) + '">' + ik('plus', 'kecil') + e(nama[c] || c) + '</button>'; }).join('') + '</div>' : '';
    if (!dok || !dok.length) return h + UI.kosong('Belum ada dokumen resmi', 'SPR, kuitansi, BAST, dan BA pembatalan ber-QR akan tampil di sini.');
    return h + '<div class="daftar-cek">' + dok.map(function (x) { return '<div class="butir-cek klik" data-a="bukaDok" data-id="' + e(x.id) + '" style="cursor:pointer">' + A.ubin('stamp', 'tint') + '<div class="tumbuh tumpuk" style="gap:2px"><b class="kecil" style="font-size:13.5px">' + e(x.nama) + '</b><span class="redup mini mono">' + e(x.nomor || 'draf') + ' · ' + A.tgl(x.terbit || x.dibuat) + '</span></div>' + A.chip(x.status.replace('_', ' '), x.status === 'TERBIT' ? 'ok kecil' : x.status === 'DITARIK' ? 'bahaya kecil' : 'warn kecil', true) + '</div>'; }).join('') + '</div>';
  }

  /* =================== PIPELINE =================== */
  MR.Router.daftar('pipeline', {
    kerangka: 'kartu',
    render: function (ctx) {
      var st = ctx.st; st.mode = st.mode || MR.Pref.ambil('pipeline_mode', 'papan'); st.cari = st.cari || '';
      return API.baca('pipeline.data', {}).then(function (d) {
        if (ctx.basi()) return;
        var r = d.ringkas || {};
        var h = A.kepala({ judul: 'Pipeline KPR', sub: 'Status 3–10 dengan SLA real-time per tahap bank', aksi: A.segmen('mode', [['papan', 'Papan'], ['daftar', 'Daftar']], st.mode, { terang: true }) });
        h += '<div class="grid g5 kpi-2" style="margin-bottom:18px">' + [['Transaksi aktif', r.aktif, 'kanban', 'angka'], ['Nilai pipeline', r.nilai, 'rupiah', 'rp'], ['SLA merah', r.merah, 'timer', 'angka'], ['SP3K bulan ini', r.sp3kBulan, 'stamp', 'angka'], ['Akad terjadwal', r.akadJadwal, 'calendar', 'angka']].map(function (k, i) {
          return '<div class="kartu kpi ringkas stag" style="--i:' + i + '">' + A.ubin(k[2], i === 2 ? 'merah' : 'tint') + '<div class="tumpuk" style="gap:2px;min-width:0"><span class="redup kecil">' + k[0] + '</span><span class="kpi-value" style="font-size:22px" data-odo="' + (k[1] || 0) + '" data-fmt="' + k[3] + '">' + (k[3] === 'rp' ? A.rpS(k[1]) : A.angka(k[1])) + '</span></div></div>';
        }).join('') + '</div>';
        h += '<div class="baris" style="margin-bottom:14px"><div class="inp-ikon" style="width:min(380px,100%)">' + ik('search') + '<input class="inp" data-f="q" placeholder="Saring nama, kavling, bank…" value="' + e(st.cari) + '"></div></div><div id="isi-pipe"></div>';
        ctx.el.innerHTML = h;
        function gambar() {
          var w = ctx.el.querySelector('#isi-pipe'), cocok = function (c) { return A.cocok(st.cari, [c.nama, c.unit, c.bank, c.marketing, c.noReg].join(' ')); };
          if (st.mode === 'papan') {
            w.innerHTML = '<div class="kanban">' + d.kolom.map(function (k) {
              var kartu = k.kartu.filter(cocok);
              return '<section class="kolom" aria-label="' + e(k.nama) + '"><div class="baris rata" style="margin-bottom:12px"><h3>' + e(k.nama) + ' <span class="lencana abu">' + kartu.length + '</span></h3><span class="redup mini">rata ' + (k.rataHari || 0) + ' hr</span></div><div class="tumpuk" style="gap:10px">' +
                (kartu.length ? kartu.slice(0, 30).map(function (c, i) { var w2 = c.sla && c.sla.warna; return '<a class="kartu-kb stag ' + (w2 === 'MERAH' ? 'merah' : w2 === 'KUNING' ? 'kuning' : '') + '" style="--i:' + Math.min(i, 8) + ';text-decoration:none;color:var(--teks)" href="#/konsumen/' + e(c.id) + '"><div class="baris rata"><b class="potong" style="font-size:13.5px">' + e(c.nama) + '</b>' + A.chipSla(c.sla) + '</div><div class="baris bungkus" style="gap:6px"><span class="kode">' + e(c.unit || '–') + '</span>' + (c.bank ? '<span class="chip garis kecil">' + e(c.bank) + '</span>' : '') + '</div><div class="baris rata redup mini"><span>' + e(c.marketing || '') + '</span><span>' + A.relatif(c.tglStatus) + '</span></div></a>'; }).join('') + (kartu.length > 30 ? '<span class="redup kecil">+' + (kartu.length - 30) + ' lainnya</span>' : '') : '<div class="redup kecil" style="padding:10px">Kosong</div>') + '</div></section>';
            }).join('') + '</div>';
          } else {
            var semua = []; d.kolom.forEach(function (k) { k.kartu.forEach(function (c) { semua.push(c); }); });
            w.innerHTML = '<div class="kartu pad">' + A.tabel({ baris: semua.filter(cocok), per: 30, hal: st.hal || 1, attr: function (c) { return 'class="klik" data-id="' + e(c.id) + '"'; }, kolom: [
              { l: 'Konsumen', utama: true, f: function (c) { return '<b>' + e(c.nama) + '</b><div class="redup mini">' + e(c.noReg) + '</div>'; } }, { l: 'Kavling', f: function (c) { return '<span class="kode">' + e(c.unit || '–') + '</span>'; } },
              { l: 'Status', f: function (c) { return A.chipStatus(c.status); } }, { l: 'Bank', f: function (c) { return e(c.bank || '–'); } }, { l: 'SLA', f: function (c) { return A.chipSla(c.sla); } }, { l: 'Marketing', f: function (c) { return e(c.marketing || ''); } }] }) + '</div>';
          }
          MR.pasangEfek(w);
        }
        gambar();
        ctx.el.addEventListener('segmen', function (ev) { if (ev.detail.nama === 'mode') { st.mode = ev.detail.nilai; MR.Pref.simpan('pipeline_mode', st.mode); gambar(); } });
        var cariD = A.debounce(function (v) { st.cari = v; gambar(); }, 120);
        ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
        ctx.on('click', 'tr[data-id]', function (t) { location.hash = '#/konsumen/' + t.dataset.id; });
        ctx.on('click', '[data-hal]', function (t) { st.hal = Number(t.dataset.hal); gambar(); });
      });
    }
  });
})(window, document);
