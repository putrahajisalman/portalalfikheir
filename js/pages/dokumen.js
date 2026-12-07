/* ALFI KHEIR PROPERTY — js/pages/dokumen.js
 * Dokumen resmi ber-QR (SPR, Kuitansi, BAST, BA Pembatalan): buat dari data aplikasi
 * (isian otomatis), ajukan, tanda tangan Direktur dengan PIN, terbit bernomor + kode
 * verifikasi + hash, tarik, unduh, dan pratinjau dengan QR asli. */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;
  var NAMA = { SPR: 'Surat Pesanan Rumah (SPR)', KUITANSI: 'Kuitansi Pembayaran', BAST: 'BAST Serah Terima Rumah', BA_PEMBATALAN: 'Berita Acara Pembatalan' };
  var ST = { DRAF: ['Draf', 'garis'], MENUNGGU_TTD: ['Menunggu TTD', 'warn napas'], TERBIT: ['Terbit', 'ok'], DITOLAK: ['Ditolak', 'bahaya'], DITARIK: ['Ditarik', 'bahaya'] };
  function chipDok(s) { var x = ST[s] || [s, 'garis']; return A.chip(x[0], x[1] + ' kecil', true); }
  function kodeBoleh() { var iz = A.izin('dokresmi.buat'); return iz === 'SEMUA' ? Object.keys(NAMA) : String(iz || '').split(',').filter(Boolean); }
  /* QR asli di pratinjau: span.qr[data-qr] → SVG lewat QRLib */
  function pasangQr(el) { MR.qsa('.qr[data-qr]', el).forEach(function (q) { try { q.innerHTML = QRLib.svg(q.dataset.qr, { tepi: 2 }); } catch (x) { } }); }
  A.pasangQr = pasangQr;
  function urlVerif(kode) { return location.origin + location.pathname.replace(/[^/]*$/, '') + 'verifikasi.html?k=' + encodeURIComponent(kode); }

  MR.Router.daftar('dokumen', {
    kerangka: 'tabel',
    render: function (ctx) {
      if (ctx.arg[0]) return renderDetail(ctx, ctx.arg[0]);
      var st = ctx.st; st.status = st.status || ''; st.cari = st.cari || '';
      if (ctx.q.trx && st.awalBuat !== ctx.q.trx + ctx.q.buat) { st.awalBuat = ctx.q.trx + ctx.q.buat; setTimeout(function () { wizard(ctx.q.buat, ctx.q.trx, ctx.q.k); }, 60); }
      return API.baca('de.daftar', {}).then(function (daftar) {
        if (ctx.basi()) return;
        daftar = daftar || [];
        var hit = {}; daftar.forEach(function (x) { hit[x.status] = (hit[x.status] || 0) + 1; });
        var h = A.kepala({ judul: 'Dokumen Resmi', sub: 'Diisi otomatis dari data aplikasi, ditandatangani Direktur (konfirmasi PIN), lalu terbit bernomor dengan QR verifikasi publik & hash SHA-256.', aksi: kodeBoleh().length ? '<button type="button" class="btn brand" data-a="buat" data-kunci="n">' + ik('plus') + 'Buat dokumen</button>' : '' });
        h += '<div class="grid g4 kpi-2" style="margin-bottom:18px">' + [['MENUNGGU_TTD', 'Menunggu tanda tangan', 'clock'], ['TERBIT', 'Terbit', 'filecek'], ['DRAF', 'Draf', 'file'], ['DITARIK', 'Ditarik', 'xbulat']].map(function (k, i) { return '<button type="button" class="kartu kpi ringkas klik stag" style="--i:' + i + ';text-align:left;border:1px solid ' + (st.status === k[0] ? 'var(--brand-orange)' : 'var(--border-subtle)') + '" data-st="' + k[0] + '">' + A.ubin(k[2], k[0] === 'DITARIK' ? 'merah' : 'tint') + '<div class="tumpuk" style="gap:2px"><span class="redup kecil">' + k[1] + '</span><span class="kpi-value" style="font-size:24px">' + (hit[k[0]] || 0) + '</span></div></button>'; }).join('') + '</div>';
        h += '<div class="kartu pad"><div class="baris" style="margin-bottom:14px"><div class="inp-ikon" style="width:min(380px,100%)">' + ik('search') + '<input class="inp" data-f="q" placeholder="Cari nomor, konsumen, jenis…" value="' + e(st.cari) + '"></div></div><div id="tbl-dok"></div></div>';
        ctx.el.innerHTML = h;
        function gambar() {
          var list = daftar.filter(function (x) { return (!st.status || x.status === st.status) && A.cocok(st.cari, [x.nomor, x.konsumen, x.nama, x.kode].join(' ')); });
          ctx.el.querySelector('#tbl-dok').innerHTML = A.tabel({ baris: list, per: 20, hal: st.hal, kosong: 'Belum ada dokumen', attr: function (x) { return 'class="klik" data-id="' + e(x.id) + '"'; }, kolom: [
            { l: 'Dokumen', utama: true, f: function (x) { return '<div class="baris">' + A.ubin('stamp', 'tint') + '<div class="tumpuk" style="gap:1px"><b>' + e(x.nama) + '</b><span class="mono redup mini">' + e(x.nomor || '(nomor saat terbit)') + '</span></div></div>'; } },
            { l: 'Konsumen', f: function (x) { return '<span class="kecil">' + e(x.konsumen || '–') + '</span>'; } }, { l: 'Status', f: function (x) { return chipDok(x.status); } },
            { l: 'Dibuat', f: function (x) { return '<span class="kecil">' + e(x.olehNama) + '</span><div class="redup mini">' + A.waktu(x.dibuat) + '</div>'; } },
            { l: 'Terbit', f: function (x) { return x.terbit ? '<span class="kecil">' + A.waktu(x.terbit) + '</span>' + (x.kode_verifikasi ? '<div class="mono redup mini">' + e(x.kode_verifikasi) + '</div>' : '') : '<span class="redup-2">–</span>'; } }] });
        }
        gambar();
        var cariD = A.debounce(function (v) { st.cari = v; gambar(); }, 120);
        ctx.on('input', '[data-f=q]', function (t) { cariD(t.value); });
        ctx.on('click', '[data-st]', function (t) { st.status = st.status === t.dataset.st ? '' : t.dataset.st; MR.Router.tampilkan({ diam: true }); });
        ctx.on('click', 'tr[data-id]', function (t) { location.hash = '#/dokumen/' + t.dataset.id; });
        ctx.on('click', '[data-hal]', function (t) { if (!t.disabled) { st.hal = Number(t.dataset.hal); gambar(); } });
        ctx.aksi({ buat: function () { wizard('', '', ''); } });
      });
    }
  });

  /* ---------- wizard buat dokumen ---------- */
  function wizard(kode, trx, ksm) {
    var boleh = kodeBoleh(); if (!boleh.length) { UI.toast('Peran Anda tidak dapat membuat dokumen resmi.', 'warn'); return; }
    if (!kode || boleh.indexOf(kode) === -1) {
      var m0 = UI.modal({ judul: 'Pilih jenis dokumen', sub: 'Isian diambil otomatis dari data transaksi.', ikon: 'stamp', kaki: false,
        isi: '<div class="grid g2" style="gap:10px">' + boleh.map(function (k) { return '<button type="button" class="kartu pad-s klik" style="text-align:left" data-k="' + k + '">' + A.ubin(k === 'KUITANSI' ? 'rupiah' : k === 'BAST' ? 'key' : k === 'BA_PEMBATALAN' ? 'xbulat' : 'file', 'tint') + '<b style="display:block;margin-top:10px">' + e(NAMA[k]) + '</b></button>'; }).join('') + '</div>' });
      m0.on('click', '[data-k]', function (b) { m0.tutup(); wizard(b.dataset.k, trx, ksm); });
      return;
    }
    if (!trx) {
      API.baca('konsumen.daftar', {}).then(function (d) {
        var m1 = UI.modal({ judul: NAMA[kode], sub: 'Pilih konsumen / transaksi sumber data', ikon: 'users', lebar: true, kaki: false,
          isi: '<div class="inp-ikon" style="margin-bottom:12px">' + ik('search') + '<input class="inp" id="cari-k" placeholder="Cari nama / No. Reg / kavling…" autofocus></div><div id="hasil-k" class="tumpuk" style="gap:6px;max-height:52vh;overflow:auto"></div>' });
        var gambar = function (q) { m1.$('#hasil-k').innerHTML = d.daftar.filter(function (k) { return k.unit && A.cocok(q, k.nama + ' ' + k.noReg + ' ' + k.unit); }).slice(0, 40).map(function (k) { return '<button type="button" class="btn lembut penuh" style="justify-content:space-between;height:auto;padding:10px 14px" data-t="' + e(k.trxId) + '" data-k="' + e(k.id) + '"><span class="tumpuk" style="gap:1px;text-align:left"><b>' + e(k.nama) + '</b><span class="redup mini">' + e(k.noReg) + ' · ' + e(k.unit) + '</span></span>' + A.chipStatus(k.status, k.batal) + '</button>'; }).join('') || '<p class="redup kecil">Tidak ditemukan.</p>'; };
        gambar(''); m1.$('#cari-k').addEventListener('input', function () { gambar(this.value); });
        m1.on('click', '[data-t]', function (b) { m1.tutup(); wizard(kode, b.dataset.t, b.dataset.k); });
      }, UI.galat);
      return;
    }
    API.baca('de.prefill', { kode: kode, transaksiId: trx, konsumenId: ksm }, { segar: true }).then(function (p) {
      var bidang = (p.template.bidang.bidang || []).filter(function (b) { return b.kategori === 'isian'; }), blok = p.template.bidang.blok || [];
      var f = bidang.map(function (b) {
        var v = p.nilai[b.kunci]; var tipe = b.tipe === 'angka' ? 'rp' : b.tipe === 'tanggal' ? 'tgl' : b.tipe === 'paragraf' ? 'area' : 'teks';
        if (/NIK|ALAMAT/.test(b.kunci)) return { k: b.kunci, l: b.label, tipe: tipe, nilai: '', ph: 'Diisi otomatis saat terbit (data sensitif)', opsional: true, ro: true, lebar: 'l3' };
        return { k: b.kunci, l: b.label, tipe: tipe, nilai: v == null ? '' : (tipe === 'rp' ? Number(v) || '' : v), wajib: !b.opsional, opsional: b.opsional, lebar: tipe === 'area' ? '' : 'l3' };
      });
      var blokHtml = blok.map(function (bl) {
        var rows = (bl.kunci === 'KELENGKAPAN' && p.kelengkapan) || p.nilai[bl.kunci] || [{}];
        var kolom = bl.kolom.filter(function (c) { return c !== 'NO'; });
        return '<div class="fld" style="grid-column:1/-1" data-blok="' + e(bl.kunci) + '"><label>' + e(bl.kunci.charAt(0) + bl.kunci.slice(1).toLowerCase()) + '</label><div class="tumpuk baris-blok" style="gap:8px">' + rows.map(function (r) { return '<div class="baris" style="gap:8px">' + kolom.map(function (c) { return '<input class="inp" data-kol="' + e(c) + '" placeholder="' + e(c) + '" value="' + e(r[c] == null ? '' : r[c]) + '">'; }).join('') + '</div>'; }).join('') + '</div><button type="button" class="btn hantu kecil" data-tambah-baris style="align-self:flex-start">' + ik('plus', 'kecil') + 'Tambah baris</button></div>';
      }).join('');
      var m = UI.laci({ judul: 'Buat ' + NAMA[kode], sub: 'Periksa isian otomatis. Nomor, tanggal terbit, QR & kode verifikasi diisi server saat ditandatangani.', ikon: 'stamp', lebar: true,
        isi: A.form(f.concat([blokHtml, { k: 'catatanPengaju', l: 'Catatan untuk Direktur', tipe: 'area', opsional: true }])),
        kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn" data-draf>' + ik('file') + 'Simpan draf</button><button type="button" class="btn brand" data-ajukan>' + ik('send') + (A.direktur() ? 'Tanda tangani & terbitkan' : 'Ajukan ke Direktur') + '</button>' });
      m.on('click', '[data-tambah-baris]', function (b) { var w = b.parentNode.querySelector('.baris-blok'), c = w.lastElementChild.cloneNode(true); MR.qsa('input', c).forEach(function (i) { i.value = ''; }); w.appendChild(c); });
      function kumpul() {
        var v = A.bacaForm(m.$('form')), nilai = {};
        bidang.forEach(function (b) { if (v[b.kunci] !== undefined && !/NIK|ALAMAT/.test(b.kunci)) nilai[b.kunci] = v[b.kunci]; });
        blok.forEach(function (bl) { var arr = []; MR.qsa('[data-blok="' + bl.kunci + '"] .baris-blok > .baris', m.el).forEach(function (r, i) { var o = { NO: i + 1 }, isi = false; MR.qsa('input', r).forEach(function (inp) { o[inp.dataset.kol] = inp.value.trim(); if (inp.value.trim()) isi = true; }); if (isi) arr.push(o); }); nilai[bl.kunci] = arr; });
        return { kode: kode, transaksiId: trx, konsumenId: ksm, nilai: nilai, catatan: v.catatanPengaju };
      }
      m.$('[data-draf]').onclick = function () { UI.kerja(this, function () { return API.tulis('de.simpanDraf', kumpul()); }).then(function (r) { m.tutup(); UI.toast('Draf tersimpan.', 'ok'); location.hash = '#/dokumen/' + r.data.id; }, function () { }); };
      m.$('[data-ajukan]').onclick = function () {
        var d = kumpul();
        if (A.direktur()) {
          A.mintaPin({ judul: 'Tanda tangani dokumen', ringkas: e(NAMA[kode]) + '<br><span class="redup">Dokumen akan terbit bernomor, ber-QR, dan terkunci.</span>', ok: 'Tanda tangani', aksi: function (pin) { return API.tulis('de.ajukan', Object.assign(d, { langsungTerbit: true, pinKonfirmasi: pin }), { pill: 'Menandatangani & mengunci dokumen…' }); } })
            .then(function (r) { if (r) { m.tutup(); UI.toast(r.message || 'Dokumen terbit.', 'ok', { judul: r.data && r.data.nomor }); location.hash = '#/dokumen/' + (r.data.id || ''); } });
        } else UI.kerja(this, function () { return API.tulis('de.ajukan', d); }).then(function (r) { m.tutup(); UI.toast(r.message, 'ok'); location.hash = '#/dokumen/' + r.data.id; }, function () { });
      };
    }, UI.galat);
  }
  A.wizardDokumen = wizard;

  /* ---------- detail dokumen ---------- */
  function renderDetail(ctx, id) {
    return Promise.all([API.baca('de.detail', { id: id }, { segar: true }), API.panggil('de.unduh', { id: id }, { diam: true }).then(function (r) { return r.data; }, function () { return null; })]).then(function (h0) {
      if (ctx.basi()) return;
      var x = h0[0], u = h0[1], dir = A.direktur(), terbit = x.status === 'TERBIT';
      var h = A.kepala({ remah: [['Dokumen resmi', 'dokumen'], [x.nomor || 'Draf']], judul: x.nama, chip: ' ' + chipDok(x.status), sub: (x.nomor ? '<span class="mono">' + e(x.nomor) + '</span> · ' : '') + 'Konsumen ' + e(x.konsumen || '–') + ' · dibuat ' + e(x.olehNama) + ' ' + A.relatif(x.dibuat),
        aksi: (dir && x.status === 'MENUNGGU_TTD' ? '<button type="button" class="btn bahaya" data-a="tolak">' + ik('x') + 'Tolak</button><button type="button" class="btn brand" data-a="setujui">' + ik('stamp') + 'Tanda tangani (PIN)</button>' : '') +
          ((x.status === 'DRAF' || x.status === 'DITOLAK') && !dir ? '<button type="button" class="btn brand" data-a="ajukan">' + ik('send') + 'Ajukan ke Direktur</button>' : '') + ((x.status === 'DRAF' || x.status === 'DITOLAK') && dir ? '<button type="button" class="btn brand" data-a="terbitkan">' + ik('stamp') + 'Tanda tangani & terbitkan</button>' : '') +
          (terbit && dir ? '<button type="button" class="btn bahaya" data-a="tarik">' + ik('xbulat') + 'Tarik</button>' : '') + ((terbit || x.status === 'DITARIK') ? '<button type="button" class="btn gelap" data-a="unduh">' + ik('download') + 'Unduh</button>' : '') });
      h += '<div class="grid g-2-1"><div class="kartu pad" style="background:var(--surface-sub)"><div id="pratinjau-dok">' + (u && u.html ? u.html : u && u.b64 ? '<iframe title="PDF" style="width:100%;height:78vh;border:0;border-radius:8px" src="data:application/pdf;base64,' + u.b64 + '"></iframe>' : UI.kosong('Pratinjau tidak tersedia')) + '</div></div>' +
        '<aside class="tumpuk lega lekat">' +
        (x.kode_verifikasi ? '<div class="kartu pad" style="text-align:center"><div class="label-atas" style="margin-bottom:10px">Verifikasi publik</div><div class="qr" data-qr="' + e(urlVerif(x.kode_verifikasi)) + '" style="width:168px;height:168px;margin:0 auto"></div><div class="mono" style="margin-top:10px;font-weight:700;letter-spacing:.08em">' + e(x.kode_verifikasi) + '</div>' +
          '<div class="baris" style="gap:8px;margin-top:12px;justify-content:center"><button type="button" class="btn lembut kecil" data-a="salin">' + ik('copy', 'kecil') + 'Salin tautan</button><a class="btn lembut kecil" target="_blank" rel="noopener" href="' + e(urlVerif(x.kode_verifikasi)) + '">' + ik('link', 'kecil') + 'Buka</a></div></div>' : '') +
        '<div class="kartu pad"><div class="label-atas" style="margin-bottom:6px">Integritas</div>' + (x.hash ? '<div class="kecil">SHA-256 berkas terbit:</div><div class="mono" style="overflow-wrap:anywhere;font-size:11px;margin-top:4px">' + e(x.hash) + '</div>' : '<p class="redup kecil">Hash dihitung saat dokumen terbit.</p>') +
        '<hr class="garis"><div class="label-atas" style="margin-bottom:6px">Penanda tangan</div>' + ((x.penandatangan || []).length ? x.penandatangan.map(function (p) { return '<div class="kecil"><b>' + e(p.nama) + '</b> · ' + e(p.jabatan) + '<div class="redup mini">' + A.waktu(p.waktu) + ' · ' + e(p.metode) + '</div></div>'; }).join('') : '<p class="redup kecil">Belum ditandatangani.</p>') +
        (x.ditarik ? '<div class="blok-sub kecil" style="margin-top:12px;background:var(--bahaya-bg);color:var(--bahaya-teks)">Ditarik ' + A.waktu(x.ditarik) + ': ' + e(x.alasanTarik) + '</div>' : '') +
        ((x.persetujuan || []).length ? '<hr class="garis"><div class="label-atas" style="margin-bottom:6px">Riwayat</div>' + x.persetujuan.map(function (p) { return '<div class="redup mini">' + e(p.Status || p.status) + ' · ' + e(p.Catatan || p.catatan || '') + ' · ' + A.waktu(p.Waktu || p.waktu) + '</div>'; }).join('') : '') + '</div>' +
        (x.konsumenId ? '<a class="btn lembut penuh" href="#/konsumen/' + e(x.konsumenId) + '">' + ik('user') + 'Profil konsumen</a>' : '') + '</aside></div>';
      ctx.el.innerHTML = h;
      pasangQr(ctx.el);
      var selesai = function (r) { if (r) { UI.toast(r.message || 'Tersimpan.', 'ok', { judul: r.data && r.data.nomor || '' }); MR.Router.muatUlang(); } };
      ctx.aksi({
        setujui: function () { A.mintaPin({ judul: 'Tanda tangani dokumen', ringkas: e(x.nama) + ' · ' + e(x.konsumen || ''), ok: 'Tanda tangani', aksi: function (pin) { return API.tulis('de.setujui', { id: x.id, pinKonfirmasi: pin }, { pill: 'Menandatangani & mengunci dokumen…' }); } }).then(selesai); },
        terbitkan: function () { A.mintaPin({ judul: 'Tanda tangani & terbitkan', ringkas: e(x.nama), ok: 'Terbitkan', aksi: function (pin) { return API.tulis('de.ajukan', { id: x.id, langsungTerbit: true, pinKonfirmasi: pin }, { pill: 'Menandatangani & mengunci dokumen…' }); } }).then(selesai); },
        tolak: function () { A.mintaIsian({ judul: 'Tolak dokumen', bahaya: true, ikon: 'x', ok: 'Tolak', label: 'Catatan perbaikan', aksi: function (c) { return API.tulis('de.tolak', { id: x.id, catatan: c }); } }).then(selesai); },
        ajukan: function (b) { UI.kerja(b, function () { return API.tulis('de.ajukan', { id: x.id }); }).then(selesai, function () { }); },
        tarik: function () { A.mintaIsian({ judul: 'Tarik dokumen', sub: 'Verifikasi publik akan menampilkan status DITARIK. Tindakan ini tidak dapat dibatalkan.', bahaya: true, ikon: 'xbulat', ok: 'Lanjut' }).then(function (al) { if (al) A.mintaPin({ judul: 'Konfirmasi tarik dokumen', ringkas: e(x.nomor), aksi: function (pin) { return API.tulis('de.tarik', { id: x.id, alasan: al, pinKonfirmasi: pin }); } }).then(selesai); }); },
        salin: function () { A.salin(urlVerif(x.kode_verifikasi)); },
        unduh: function () {
          if (u && u.b64) { API.unduhB64(u.b64, u.nama || (x.nomor + '.pdf'), 'application/pdf'); return; }
          var w = W.open('', '_blank'); if (!w) return;
          w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + e(x.nomor || x.nama) + '</title><link rel="stylesheet" href="css/app.css"><style>body{background:#fff;padding:20px}.dok{box-shadow:none}</style></head><body>' + ctx.el.querySelector('#pratinjau-dok').innerHTML + '<script>setTimeout(function(){print()},500)<\/script></body></html>'); w.document.close();
        }
      });
    });
  }
})(window, document);
