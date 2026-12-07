/* ALFI KHEIR PROPERTY — js/pages/lain.js  (notifikasi, akun & PIN) */
(function (W, D) {
  'use strict';
  var A = W.AKP, e = MR.U.e, ik = A.ikon, UI = MR.UI;

  MR.Router.daftar('notifikasi', {
    kerangka: 'tabel',
    render: function (ctx) {
      return API.baca('notif.daftar', {}, { segar: true }).then(function (d) {
        if (ctx.basi()) return;
        A.boot.belumDibaca = d.belumDibaca;
        ctx.el.innerHTML = A.kepala({ judul: 'Notifikasi', sub: d.belumDibaca ? d.belumDibaca + ' belum dibaca' : 'Semua sudah dibaca', aksi: d.belumDibaca ? '<button type="button" class="btn" data-a="semua">' + ik('cek') + 'Tandai semua dibaca</button>' : '' }) +
          '<div class="grid g-2-1"><div class="kartu pad">' + A.daftarNotif(d.daftar) + '</div><div class="kartu pad"><h3>Perlu tindakan</h3><div id="tindakan" style="margin-top:12px"><div class="kerangka" style="height:160px"></div></div></div></div>';
        API.baca('tindakan.daftar', {}).then(function (t) { var w = ctx.el.querySelector('#tindakan'); if (w) { w.innerHTML = A.tindakan(t); MR.pasangEfek(w); } }, function () { });
        ctx.aksi({ semua: function (b) { UI.kerja(b, function () { return API.tulis('notif.baca', { semua: true }, { pill: 'Menandai dibaca…' }); }).then(function () { A.boot.belumDibaca = 0; var l = D.getElementById('lencana-notif'); if (l) l.classList.add('sembunyi'); MR.Router.muatUlang(); }, function () { }); } });
      });
    }
  });

  MR.Router.daftar('akun', {
    kerangka: 'detail',
    render: function (ctx) {
      var u = A.boot.user, izin = A.boot.izin || {};
      var h = A.kepala({ judul: 'Akun Saya', sub: 'Profil, keamanan PIN, dan sesi' });
      h += '<div class="grid g-sisi"><div class="kartu pad" style="text-align:center">' + A.avatar(u.nama, u.foto, 'besar') + '<h2 style="margin-top:14px">' + e(u.nama) + '</h2><p class="redup">@' + e(u.username) + '</p><div style="margin:12px 0">' + A.chip(u.peranLabel, 'tint') + '</div>' +
        '<div style="text-align:left;margin-top:16px">' + [['WhatsApp', A.hp(u.wa) || '–'], ['Email', u.email || '–'], ['Lingkup data', u.lingkup === 'SEMUA' ? 'Semua data' : 'Data sendiri'], ['Lokasi tugas', (u.lokasi || []).map(function (id) { var p = A.proyek(id); return p ? p.Kode : id; }).join(', ') || '–']].map(function (x) { return '<div class="baris rata kecil" style="padding:9px 0;border-bottom:1px solid var(--border-subtle)"><span class="redup">' + x[0] + '</span><b>' + e(x[1]) + '</b></div>'; }).join('') + '</div></div>' +
        '<div class="tumpuk lega"><div class="kartu pad"><div class="kartu-kepala"><div><h2>Ganti PIN</h2><div class="sub">PIN 6 digit, hindari urutan (123456) dan angka berulang (111111).</div></div>' + A.ubin('key', 'brand') + '</div>' +
        '<div class="grid g3" style="gap:16px"><div><div class="lbl" style="margin-bottom:8px">PIN lama</div>' + A.pinKotak(6).replace('data-pin', 'data-pin="lama"') + '</div><div><div class="lbl" style="margin-bottom:8px">PIN baru</div>' + A.pinKotak(6).replace('data-pin', 'data-pin="baru"') + '</div><div><div class="lbl" style="margin-bottom:8px">Ulangi PIN baru</div>' + A.pinKotak(6).replace('data-pin', 'data-pin="ulang"') + '</div></div>' +
        '<div class="baris" style="justify-content:flex-end;margin-top:16px"><button type="button" class="btn brand" data-a="ganti">' + ik('lock') + 'Simpan PIN baru</button></div></div>' +
        '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Sesi & keamanan</h2><div class="sub">Sesi berlaku 12 jam. Keluar dari semua perangkat mencabut seluruh token aktif Anda.</div></div></div><div class="baris bungkus" style="gap:10px"><button type="button" class="btn bahaya" data-a="semua">' + ik('logout') + 'Keluar dari semua perangkat</button></div></div>' +
        '<div class="kartu pad"><div class="kartu-kepala"><div><h2>Hak akses peran Anda</h2><div class="sub">Diatur Direktur di Panel Kontrol → Peran & Izin</div></div></div><div class="baris bungkus" style="gap:6px">' + Object.keys(izin).filter(function (k) { return izin[k] && izin[k] !== 'TIDAK'; }).map(function (k) { return '<span class="chip garis kecil">' + e(k) + (izin[k] !== 'YA' ? ': ' + e(izin[k]) : '') + '</span>'; }).join('') + '</div></div></div></div>';
      ctx.el.innerHTML = h;
      var lama, baru, ulang;
      ctx.nanti(function () { lama = A.pasangPin(ctx.el.querySelector('[data-pin="lama"]')); baru = A.pasangPin(ctx.el.querySelector('[data-pin="baru"]')); ulang = A.pasangPin(ctx.el.querySelector('[data-pin="ulang"]')); });
      ctx.aksi({
        ganti: function (b) {
          if (lama.nilai().length < 6) { lama.salah(); return; } if (baru.nilai().length < 6) { baru.salah(); return; } if (baru.nilai() !== ulang.nilai()) { ulang.salah(); UI.toast('Ulangan PIN tidak sama.', 'warn'); return; }
          UI.kerja(b, function () { return API.tulis('auth.gantiPin', { pinLama: lama.nilai(), pinBaru: baru.nilai() }, { pill: 'Mengamankan PIN baru…' }); }, { diam: true }).then(function () { UI.toast('PIN diganti. Silakan masuk kembali dengan PIN baru.', 'ok'); API.simpanSesi(null); A.tampilkanLogin('PIN berhasil diganti. Masuk dengan PIN baru.'); }, function (er) { if (er.code === 'PIN_SALAH' || er.code === 'LOGIN') lama.salah(); UI.galat(er); });
        },
        semua: function () { UI.konfirmasi({ judul: 'Keluar dari semua perangkat?', pesan: 'Semua sesi aktif akun Anda akan dicabut, termasuk di perangkat ini.', ok: 'Keluar semua', bahaya: true }).then(function (ya) { if (ya) A.keluar(true); }); }
      });
    }
  });
})(window, document);
