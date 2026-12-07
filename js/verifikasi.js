/* =====================================================================
 * ALFI KHEIR PROPERTY — js/verifikasi.js  (halaman verifikasi publik)
 * GET publik.verifikasi?k=KODE → status keaslian (tanda tangan server HMAC),
 * penanda tangan, dan hash SHA-256 PDF. Pengunjung dapat mencocokkan berkas
 * PDF yang dipegangnya: hash dihitung DI PERANGKAT (crypto.subtle), berkas
 * tidak pernah diunggah ke mana pun.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var $ = function (s) { return D.querySelector(s); };
  var ik = function (n, k) { return W.AKP.ikon(n, k); };
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function waktu(s) { if (!s) return '-'; var d = new Date(s); if (isNaN(d)) return e(s); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' WIB'; }

  var q = new URLSearchParams(location.search);
  // Mode Demo: server belum diatur, atau diminta lewat ?demo (data contoh di browser ini)
  if (!W.API.URL_SIAP || q.has('demo')) W.API.mode = 'demo';
  var hashDok = '';

  function terapkan(d) {
    if (!d) return;
    if (d.nama) { $('#v-nama').textContent = d.nama; D.title = 'Verifikasi Dokumen — ' + d.nama; }
    var a = d.aset || {}, logo = a.LOGO_IKON || a.LOGO_UTAMA;
    if (logo) $('#v-logo').src = /^(data:|https?:)/.test(logo) ? logo : 'assets/img/logo-ikon.png';
    var w = (d.tema || {}).warna || {}, r = D.documentElement.style;
    if (w.utama) r.setProperty('--brand-red', w.utama);
    if (w.gradA) r.setProperty('--grad-a', w.gradA);
    if (w.gradB) r.setProperty('--grad-b', w.gradB);
  }
  function identitas() {
    try { terapkan(JSON.parse(localStorage.getItem('akp_identitas') || 'null')); } catch (x) { }
    W.API.publik('publik.identitas').then(function (r) { terapkan(r.data); }).catch(function () { });
  }

  function tampilMuat() {
    $('#v-hasil').innerHTML = '<section class="v-kartu"><div class="v-muat" style="width:55%"></div><div class="v-muat" style="width:80%;margin-top:12px"></div><div class="v-muat" style="width:40%;margin-top:12px"></div></section>';
  }

  function periksa(kode) {
    kode = String(kode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (kode.length < 10) { kartuStatus('warn', 'alert', 'Kode belum lengkap', 'Kode verifikasi terdiri dari minimal 10 huruf/angka.'); return; }
    var b = $('#v-tombol'); b.disabled = true; tampilMuat();
    try { history.replaceState(null, '', location.pathname + '?k=' + kode + (W.API.mode === 'demo' && q.has('demo') ? '&demo' : '')); } catch (x) { }
    W.API.publik('publik.verifikasi', { k: kode }).then(function (r) { tampilHasil(r.data || {}, kode); }, function (er) {
      kartuStatus('warn', 'alert', 'Tidak dapat memeriksa', e(er.message || 'Periksa koneksi lalu coba lagi.'));
    }).then(function () { b.disabled = false; });
  }

  function kartuStatus(jenis, ikon, judul, sub, isi) {
    $('#v-hasil').innerHTML = '<section class="v-kartu"><div class="v-status ' + jenis + '"><div class="bulat">' + ik(ikon, 'besar') + '</div><div><h2>' + judul + '</h2><p>' + sub + '</p></div></div>' + (isi || '') + '</section>';
  }

  function tampilHasil(d, kode) {
    if (!d.ditemukan) { kartuStatus('gagal', 'xbulat', 'Dokumen tidak terdaftar', 'Kode <b>' + e(kode) + '</b> tidak ditemukan di sistem ' + e($('#v-nama').textContent) + '. Dokumen ini kemungkinan bukan dokumen resmi.'); return; }
    hashDok = String(d.hash || '').toLowerCase();
    var jenis, ikon, judul, sub;
    if (d.valid) { jenis = 'ok'; ikon = 'cekbulat'; judul = 'Dokumen asli & berlaku'; sub = 'Diterbitkan resmi oleh ' + e(d.penerbit) + ' dan belum pernah diubah sejak terbit.'; }
    else if (d.status === 'DITARIK') { jenis = 'gagal'; ikon = 'xbulat'; judul = 'Dokumen sudah ditarik'; sub = 'Dokumen ini pernah terbit, tetapi ditarik pada ' + waktu(d.ditarik) + (d.alasanTarik ? '. Alasan: ' + e(d.alasanTarik) : '') + '. Dokumen tidak berlaku.'; }
    else if (!d.utuh) { jenis = 'gagal'; ikon = 'alert'; judul = 'Data dokumen tidak cocok'; sub = 'Tanda tangan server tidak sesuai dengan data dokumen. Hubungi kantor ' + e(d.penerbit) + '.'; }
    else { jenis = 'warn'; ikon = 'timer'; judul = 'Dokumen belum terbit'; sub = 'Status saat ini: ' + e(d.status) + '.'; }
    var ttd = (d.penandatangan || []).map(function (p) { return '<div class="v-ttd">' + ik('stamp') + '<div><b>' + e(p.nama) + '</b><div style="color:var(--teks-2);font-size:13px">' + e(p.jabatan) + ' · ditandatangani ' + waktu(p.waktu) + '</div></div></div>'; }).join('');
    var rinci = '<div class="v-rinci">' +
      '<div><span>Jenis dokumen</span><b>' + e(d.jenis) + '</b></div>' +
      '<div><span>Nomor</span><b class="num">' + e(d.nomor || '-') + '</b></div>' +
      '<div><span>Terbit</span><b>' + waktu(d.terbit) + '</b></div>' +
      '<div><span>Atas nama</span><b>' + e(d.konsumen || '-') + '</b></div>' +
      (d.unit ? '<div><span>Unit</span><b class="num">' + e(d.unit) + '</b></div>' : '') +
      (d.proyek ? '<div><span>Proyek</span><b>' + e(d.proyek) + '</b></div>' : '') +
      (hashDok ? '<div class="penuh"><span>Sidik jari PDF (SHA-256)</span><div class="v-hash">' + e(hashDok) + '</div></div>' : '') +
      '</div>';
    kartuStatus(jenis, ikon, judul, sub, rinci);
    var tambahan = '';
    if (ttd) tambahan += '<section class="v-kartu"><h3>Penanda tangan</h3><div style="margin-top:6px">' + ttd + '</div></section>';
    if (hashDok && W.crypto && W.crypto.subtle) tambahan += '<section class="v-kartu"><h3>Cocokkan berkas PDF</h3><p style="color:var(--teks-2);margin-top:4px">Pilih berkas PDF yang Anda terima. Sidik jarinya dihitung di perangkat ini — berkas tidak diunggah.</p>' +
      '<div class="v-unggah"><label class="btn lembut kecil" style="cursor:pointer">' + ik('upload', 'kecil') + 'Pilih PDF<input type="file" accept="application/pdf" id="v-pdf" hidden></label><span id="v-nama-pdf" style="color:var(--teks-2);font-size:13px"></span></div><div id="v-hasil-pdf" class="v-hasil-pdf"></div></section>';
    if (tambahan) $('#v-hasil').insertAdjacentHTML('beforeend', tambahan);
  }

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  D.addEventListener('change', function (ev) {
    if (ev.target.id !== 'v-pdf' || !ev.target.files[0]) return;
    var f = ev.target.files[0], out = $('#v-hasil-pdf');
    $('#v-nama-pdf').textContent = f.name; out.textContent = 'Menghitung sidik jari…'; out.style.color = 'var(--teks-2)';
    f.arrayBuffer().then(function (buf) { return W.crypto.subtle.digest('SHA-256', buf); }).then(function (h) {
      var cocok = hex(h) === hashDok;
      out.innerHTML = cocok ? ik('cekbulat', 'kecil') + ' Berkas identik dengan dokumen resmi.' : ik('alert', 'kecil') + ' Berkas BERBEDA dari dokumen resmi — mungkin telah diubah atau bukan berkas asli.';
      out.style.color = cocok ? 'var(--ok-teks)' : 'var(--bahaya-teks)';
    }).catch(function () { out.textContent = 'Berkas tidak dapat dibaca.'; });
  });

  if (W.API.mode === 'demo') $('.v-kaki').insertAdjacentHTML('beforebegin', '<p class="v-kaki" style="margin-top:14px;color:var(--warn-teks)">Mode Demo — verifikasi membaca data contoh yang tersimpan di browser ini.</p>');
  $('#v-form').addEventListener('submit', function (ev) { ev.preventDefault(); periksa($('#v-kode').value); });
  identitas();
  var k = q.get('k');
  if (k) { $('#v-kode').value = k; periksa(k); } else $('#v-kode').focus();
})(window, document);
