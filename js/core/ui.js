/* =====================================================================
 * ALFI KHEIR PROPERTY — js/core/ui.js
 * Format angka/tanggal Indonesia, komponen (KPI, chip, tabel responsif,
 * form, segmen ber-glider, PIN 6 kotak, unggah berkas, penampil berkas).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var A = W.AKP = W.AKP || {}, e = MR.U.e, ik = function (n, k) { return A.ikon(n, k); };
  A.e = e;
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var BLN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  A.BLN = BLN; A.BLN_P = BLN_P;

  /* ---------------- format ---------------- */
  A.angka = function (n, d) { n = Number(n) || 0; return n.toLocaleString('id-ID', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: 0 }); };
  A.rp = function (n) { n = Math.round(Number(n) || 0); return (n < 0 ? '-Rp' : 'Rp') + Math.abs(n).toLocaleString('id-ID'); };
  A.rpS = function (n) {
    n = Number(n) || 0; var a = Math.abs(n), s = n < 0 ? '-' : '';
    if (a >= 1e12) return s + 'Rp' + A.angka(a / 1e12, 2) + ' T';
    if (a >= 1e9) return s + 'Rp' + A.angka(a / 1e9, 2) + ' M';
    if (a >= 1e6) return s + 'Rp' + A.angka(a / 1e6, a >= 1e8 ? 0 : 1) + ' jt';
    if (a >= 1e3) return s + 'Rp' + A.angka(a / 1e3, 0) + ' rb';
    return s + 'Rp' + A.angka(a);
  };
  function keTgl(s) { if (!s) return null; if (s instanceof Date) return s; s = String(s); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); } var d = new Date(s); return isNaN(d) ? null : d; }
  A.keTgl = keTgl;
  A.tgl = function (s) { var d = keTgl(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : '–'; };
  A.tglP = function (s) { var d = keTgl(s); return d ? d.getDate() + ' ' + BLN_P[d.getMonth()] + ' ' + d.getFullYear() : '–'; };
  A.tglPendek = function (s) { var d = keTgl(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] : '–'; };
  A.jam = function (s) { var d = keTgl(s); return d ? String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0') : ''; };
  A.waktu = function (s) { var d = keTgl(s); return d ? A.tgl(d) + ', ' + A.jam(d) : '–'; };
  A.relatif = function (s) {
    var d = keTgl(s); if (!d) return '–'; var m = Math.round((Date.now() - d.getTime()) / 60000);
    if (m < 1) return 'baru saja'; if (m < 60) return m + ' mnt lalu'; var j = Math.round(m / 60); if (j < 24) return j + ' jam lalu';
    var h = Math.round(j / 24); if (h < 7) return h + ' hari lalu'; return A.tgl(d);
  };
  A.bulan = function (ym, panjang) { if (!ym) return ''; var a = String(ym).split('-'); return (panjang ? BLN_P : BLN)[+a[1] - 1] + (panjang !== false && panjang !== 0 ? ' ' + a[0] : ''); };
  A.bulanPendek = function (ym) { var a = String(ym).split('-'); return BLN[+a[1] - 1]; };
  A.hariIni = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  A.tambahHari = function (s, n) { var d = keTgl(s) || new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  A.inisial = function (n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase(); };
  A.hp = function (s) { s = String(s || ''); return s.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3'); };
  /* Gambar pengganti saat foto belum ada / tidak bisa ditampilkan (tanpa berkas tambahan). */
  A.FOTO_KOSONG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="%23EEF2F7"/>' +
    '<g fill="none" stroke="%23B6C2D2" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M62 50 80 36l18 14"/><path d="M67 48v12h26V48"/></g>' +
    '<text x="80" y="76" font-family="system-ui,sans-serif" font-size="8" fill="%238FA0B4" text-anchor="middle">belum ada foto</text></svg>');
  /* Nilai foto → alamat yang bisa dipakai <img src>.
   *   ''            → gambar pengganti
   *   'demo:berkas' → berkas ilustrasi di repo
   *   'data:…'      → foto yang sudah disisipkan backend
   *   'file:<id>'   → ID Drive mentah; backend seharusnya sudah mengubahnya.
   *                   Kalau masih lolos (mis. muatan lama dari cache), tampilkan pengganti,
   *                   jangan diteruskan ke <img src> karena hasilnya ikon gambar rusak. */
  A.urlBerkas = function (f) {
    f = String(f || '');
    if (!f || f.indexOf('file:') === 0) return A.FOTO_KOSONG;
    return f.indexOf('demo:') === 0 ? f.slice(5) : f;
  };
  MR.formatOdo.rp = function (v) { return A.rpS(v); };
  MR.formatOdo.persen = function (v) { return A.angka(v, 1) + '%'; };

  /* ---------------- sesi & izin ---------------- */
  A.boot = null;
  A.izin = function (k) { return A.boot && A.boot.izin ? (A.boot.izin[k] || '') : ''; };
  A.boleh = function (k) { var v = A.izin(k); return !!v && v !== 'TIDAK'; };
  A.direktur = function () { return A.boot && A.boot.user && A.boot.user.peran === 'DIREKTUR'; };
  /* Direktur, ATAU peran lain yang diberi izin setara di Panel → Peran & izin. */
  A.setara = function (k) { return A.direktur() || A.boleh(k); };
  A.peran = function () { return A.boot && A.boot.user ? A.boot.user.peran : ''; };
  A.namaStatus = function (no) { var s = (A.boot && A.boot.status || []).filter(function (x) { return x.no === Number(no); })[0]; return s ? s.nama : (Number(no) === 0 ? 'Batal' : 'Status ' + no); };
  A.statusPendek = function (no) { var s = (A.boot && A.boot.status || []).filter(function (x) { return x.no === Number(no); })[0]; return s ? s.singkat : ''; };
  A.master = function (kel) { return (A.boot && A.boot.master && A.boot.master[kel]) || []; };
  A.proyek = function (id) { return (A.boot && A.boot.proyek || []).filter(function (p) { return p.ID === id; })[0] || null; };
  A.labelJalur = function (k) { var j = (A.boot && A.boot.jalur || []).filter(function (x) { return x.kode === k; })[0]; return j ? j.nama : (k || '–'); };

  /* ---------------- komponen kecil ---------------- */
  /* Foto yang tersimpan di Drive tidak punya alamat langsung: harus diambil lewat
   * backend. Tandai elemennya dengan data-foto-muat='{"id":…,"sumber":…}', lalu panggil
   * A.fotoMalas(wadah) setelah render. Hanya foto yang terlihat di layar yang diambil. */
  A.fotoMalas = function (akar) {
    var els = (akar || D).querySelectorAll('[data-foto-muat]');
    if (!els.length) return;
    function muat(el) {
      if (el._fotoMuat) return; el._fotoMuat = 1;
      var o; try { o = JSON.parse(el.getAttribute('data-foto-muat')); } catch (x) { return; }
      API.panggil('berkas.lihat', o).then(function (h) {
        var d = h.data || {}, img = el.querySelector('img');
        if (img) img.src = d.url ? d.url : 'data:' + d.mime + ';base64,' + d.b64;
      }, function () { });
    }
    if (!W.IntersectionObserver) { [].forEach.call(els, muat); return; }
    var io = new W.IntersectionObserver(function (ds) {
      ds.forEach(function (x) { if (x.isIntersecting) { muat(x.target); io.unobserve(x.target); } });
    }, { rootMargin: '250px' });
    [].forEach.call(els, function (el) { io.observe(el); });
  };
  /* Penanda HTML untuk A.fotoMalas. Foto demo sudah punya alamat, jadi tidak ditandai. */
  A.tandaFoto = function (f, sumber, jenis) {
    if (!f || f.demo || !f.id) return '';
    var o = { id: f.id, sumber: sumber }; if (jenis) o.jenis = jenis;
    return " data-foto-muat='" + JSON.stringify(o).replace(/'/g, '&#39;') + "'";
  };
  A.avatar = function (nama, foto, kelas) {
    /* orang tanpa foto tampil sebagai inisial, bukan gambar pengganti rumah */
    var f = String(foto || ''), u = f && f.indexOf('file:') !== 0 ? A.urlBerkas(f) : '';
    return '<span class="avatar' + (kelas ? ' ' + kelas : '') + '">' + (u ? '<img src="' + e(u) + '" alt="" loading="lazy">' : e(A.inisial(nama))) + '</span>';
  };
  A.chip = function (teks, kelas, titik) { return '<span class="chip ' + (kelas || '') + '">' + (titik ? '<i class="titik"></i>' : '') + e(teks) + '</span>'; };
  A.chipStatus = function (no, batal, label) {
    if (batal) return A.chip('Batal', 'bahaya kecil', true);
    no = Number(no); var k = no >= 11 ? 'ok' : no >= 10 ? 'info' : no >= 8 ? 'tint' : no >= 3 ? 'warn' : 'garis';
    return '<span class="chip kecil ' + k + '"><i class="titik"></i>' + e(label || A.namaStatus(no)) + '</span>';
  };
  A.chipSla = function (s) {
    if (!s || !s.warna || s.warna === 'NA') return '<span class="redup-2 kecil">–</span>';
    var k = { HIJAU: 'ok', KUNING: 'warn', MERAH: 'bahaya napas', JEDA: 'info', SELESAI: 'garis' }[s.warna] || 'garis';
    return '<span class="chip kecil ' + k + '" title="' + e(s.nama || '') + '"><i class="titik"></i>' + e(s.label || s.warna) + '</span>';
  };
  A.chipKeu = function (s, label) { var k = { DISETUJUI: 'ok', MENUNGGU: 'warn', DRAFT: 'garis', DITOLAK: 'bahaya', DIBALIK: 'garis', PEMBALIK: 'info' }[s] || 'garis'; return A.chip(label || s, k + ' kecil', true); };
  A.delta = function (v, tipe, balik) {
    if (v == null || isNaN(v)) return '';
    var naik = v > 0, netral = v === 0, baik = balik ? !naik : naik;
    return '<span class="delta' + (netral ? ' netral' : baik ? '' : ' turun') + '">' + (netral ? '' : ik(naik ? 'naik' : 'turunpanah', 'kecil')) + (naik ? '+' : '') + A.angka(v, tipe === 'persen' ? 0 : 0) + (tipe === 'persen' ? '%' : '') + '</span>';
  };
  A.batang = function (persen, kelas, label) { persen = Math.max(0, Math.min(100, Number(persen) || 0)); return '<div class="batang ' + (kelas || '') + '" role="progressbar" aria-valuenow="' + persen + '" aria-valuemin="0" aria-valuemax="100"' + (label ? ' aria-label="' + e(label) + '"' : '') + '><i data-persen="' + persen + '" style="transform:scaleX(0)"></i></div>'; };
  A.kepala = function (o) {
    return '<div class="kepala-hal">' + '<div class="judul">' + (o.remah ? '<div class="remah">' + o.remah.map(function (r, i) { return (i ? ik('kanan', 'kecil') : '') + (r[1] ? '<a href="#/' + e(r[1]) + '">' + e(r[0]) + '</a>' : '<b>' + e(r[0]) + '</b>'); }).join('') + '</div>' : '') +
      (o.label ? '<div class="label-brand">' + e(o.label) + '</div>' : '') + '<h1>' + e(o.judul) + (o.chip || '') + '</h1>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + (o.aksi ? '<div class="aksi">' + o.aksi + '</div>' : '') + '</div>';
  };
  A.kpi = function (k, i) {
    var fmt = k.satuan === 'Rp' ? 'rp' : k.satuan === '%' ? 'persen' : 'angka';
    var nilai = '<span data-odo="' + (Number(k.nilai) || 0) + '" data-fmt="' + fmt + '">' + (fmt === 'rp' ? A.rpS(k.nilai) : A.angka(k.nilai)) + '</span>' + (k.satuan && k.satuan !== 'Rp' && k.satuan !== '%' ? '<small>' + e(k.satuan) + '</small>' : '');
    return '<div class="kartu kpi sorot stag' + (k.aksen ? ' gelap' : '') + (k.link ? ' klik' : '') + '" style="--i:' + (i || 0) + '"' + (k.link ? ' data-link="' + e(k.link) + '" role="link" tabindex="0"' : '') + '>' +
      '<div class="atas"><span class="judul-kpi">' + e(k.label) + '</span>' + (k.ikon ? '<span class="ubin-ikon ' + (k.aksen ? 'brand' : 'tint') + '" style="width:36px;height:36px">' + ik(k.ikon) + '</span>' : '') + '</div>' +
      '<div class="kpi-value">' + nilai + '</div>' +
      '<div class="bawah"><div class="tumpuk">' + A.delta(k.delta, k.deltaTipe, k.balik) + '<span class="redup kecil" style="margin-top:6px">' + e(k.ket || '') + '</span></div>' + (k.seri && k.seri.length > 1 && A.G ? A.G.spark(k.seri, k.aksen ? '#F6E27A' : null) : '') + '</div></div>';
  };
  A.ubin = function (ikon, kelas) { return '<span class="ubin-ikon ' + (kelas || '') + '">' + ik(ikon) + '</span>'; };
  A.tindakan = function (daftar) {
    if (!daftar || !daftar.length) return '<div class="blok-sub redup kecil" style="text-align:center;padding:22px">' + ik('cekbulat') + ' Tidak ada yang perlu ditindaklanjuti. Mantap!</div>';
    var kel = { merah: 'merah', oranye: 'tint', abu: '' };
    return '<div class="tindakan">' + daftar.map(function (t, i) {
      return '<a href="#/' + e(t.link) + '" class="stag ' + (t.warna === 'merah' ? 'merah' : '') + '" style="--i:' + i + '">' + A.ubin(t.ikon || 'info', kel[t.warna] || '') +
        '<span class="tumbuh" style="min-width:0"><b class="potong">' + e(t.judul) + '</b><small class="potong">' + e(t.sub || '') + '</small></span>' +
        '<span class="lencana' + (t.warna === 'merah' ? ' napas' : ' abu') + '">' + e(t.jumlah) + '</span></a>';
    }).join('') + '</div>';
  };

  /* ---------------- segmen ber-glider ---------------- */
  A.segmen = function (nama, item, aktif, o) {
    o = o || {};
    return '<div class="segmen' + (o.terang ? ' terang' : '') + (o.penuh ? ' penuh' : '') + '" role="tablist" data-segmen="' + e(nama) + '">' + item.map(function (x) {
      var k = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x, n = Array.isArray(x) ? x[2] : null;
      return '<button type="button" role="tab" data-nilai="' + e(k) + '" class="' + (String(k) === String(aktif) ? 'aktif' : '') + '" aria-selected="' + (String(k) === String(aktif)) + '">' + e(l) + (n != null ? ' <span class="lencana abu" style="height:18px;line-height:18px;min-width:18px;font-size:10px">' + e(n) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  };
  /* delegasi: klik segmen → aktifkan + panggil handler */
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('.segmen > button'); if (!b) return;
    var w = b.parentNode; MR.qsa(':scope > button', w).forEach(function (x) { x.classList.toggle('aktif', x === b); x.setAttribute('aria-selected', x === b); });
    MR.glider(w, ':scope > button.aktif');
    var ev2 = new CustomEvent('segmen', { bubbles: true, detail: { nama: w.dataset.segmen, nilai: b.dataset.nilai } }); w.dispatchEvent(ev2);
  });
  var pasangLama = MR.pasangEfek;
  MR.pasangEfek = function (root) { pasangLama(root); MR.qsa('.segmen', root).forEach(function (w) { MR.glider(w, ':scope > button.aktif'); }); };

  /* ---------------- tabel responsif + paginasi ---------------- */
  /* o: {kolom:[{k,l,kelas,f(row,i),utama}], baris, per, hal, kosong, baris:attr(row)} */
  A.tabel = function (o) {
    var per = o.per || 25, total = o.baris.length, maksHal = Math.max(1, Math.ceil(total / per)), hal = Math.min(Math.max(1, o.hal || 1), maksHal);
    var potong = o.semua ? o.baris : o.baris.slice((hal - 1) * per, hal * per);
    if (!total) return '<div class="kartu">' + MR.UI.kosong(o.kosong || 'Belum ada data', o.kosongSub || '') + '</div>';
    var h = '<div class="tabel-wadah"><table class="tabel responsif"><thead><tr>' + o.kolom.map(function (c) { return '<th class="' + (c.kelas || '') + '">' + e(c.l) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      potong.map(function (r, i) {
        return '<tr' + (o.attr ? ' ' + o.attr(r) : '') + '>' + o.kolom.map(function (c) { var v = c.f ? c.f(r, i) : e(r[c.k]); return '<td class="' + (c.kelas || '') + (c.utama ? ' utama-m' : '') + '" data-l="' + e(c.l) + '">' + (v == null ? '' : v) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    if (!o.semua && total > per) h += A.paginasi(total, hal, per, o.namaHal || 'hal');
    return h;
  };
  A.paginasi = function (total, hal, per, nama) {
    var n = Math.ceil(total / per), b = [], dari = Math.max(1, hal - 2), sampai = Math.min(n, dari + 4); dari = Math.max(1, sampai - 4);
    for (var i = dari; i <= sampai; i++) b.push('<button type="button" class="' + (i === hal ? 'aktif' : '') + '" data-hal="' + i + '" data-nama="' + nama + '">' + i + '</button>');
    return '<div class="paginasi"><span class="redup kecil">Menampilkan ' + ((hal - 1) * per + 1) + '–' + Math.min(total, hal * per) + ' dari ' + A.angka(total) + '</span><div class="hal">' +
      '<button type="button" data-hal="' + (hal - 1) + '" data-nama="' + nama + '" ' + (hal <= 1 ? 'disabled' : '') + ' aria-label="Sebelumnya">' + ik('kiri', 'kecil') + '</button>' + b.join('') +
      '<button type="button" data-hal="' + (hal + 1) + '" data-nama="' + nama + '" ' + (hal >= n ? 'disabled' : '') + ' aria-label="Berikutnya">' + ik('kanan', 'kecil') + '</button></div></div>';
  };

  /* ---------------- form ---------------- */
  /* f: {k, l, tipe:'teks'|'angka'|'rp'|'tgl'|'pilih'|'area'|'cek'|'saklar'|'wa'|'nik'|'berkas'|'email'|'sandi', nilai, opsi:[[v,l]], wajib, bantu, lebar:'l2'|'l3'|'l4', ph, attr, terima} */
  A.fld = function (f) {
    var id = 'f_' + f.k + '_' + Math.random().toString(36).slice(2, 6), v = f.nilai == null ? '' : f.nilai, attr = (f.attr || '') + (f.wajib ? ' required' : '') + (f.ro ? ' readonly' : '') + (f.mati ? ' disabled' : '');
    var label = f.l ? '<label for="' + id + '">' + e(f.l) + (f.wajib ? ' <span style="color:var(--brand-red)">*</span>' : (f.opsional ? '<span class="opsi">opsional</span>' : '')) + '</label>' : '';
    var inp;
    switch (f.tipe) {
      case 'pilih': inp = '<select class="inp" id="' + id + '" name="' + f.k + '"' + attr + '>' + (f.kosong !== false ? '<option value="">' + e(f.ph || '— Pilih —') + '</option>' : '') + (f.opsi || []).map(function (o) { var ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o; return '<option value="' + e(ov) + '"' + (String(ov) === String(v) ? ' selected' : '') + '>' + e(ol) + '</option>'; }).join('') + '</select>'; break;
      case 'area': inp = '<textarea class="inp" id="' + id + '" name="' + f.k + '" rows="' + (f.baris || 3) + '" placeholder="' + e(f.ph || '') + '"' + attr + '>' + e(v) + '</textarea>'; break;
      case 'rp': inp = '<div class="inp-rp"><span>Rp</span><input class="inp" id="' + id + '" name="' + f.k + '" inputmode="numeric" data-rp autocomplete="off" value="' + (v !== '' ? A.angka(v) : '') + '" placeholder="' + e(f.ph || '0') + '"' + attr + '></div>'; break;
      case 'cek': return '<div class="fld ' + (f.lebar || '') + '" data-k="' + f.k + '"><label class="cek"><input type="checkbox" name="' + f.k + '"' + (v === true || v === 'YA' ? ' checked' : '') + attr + '> ' + e(f.l) + '</label>' + (f.bantu ? '<span class="bantu">' + f.bantu + '</span>' : '') + '<span class="galat"></span></div>';
      case 'saklar': return '<div class="fld ' + (f.lebar || '') + '" data-k="' + f.k + '"><div class="baris rata"><div class="tumpuk"><b style="font-size:13.5px">' + e(f.l) + '</b>' + (f.bantu ? '<span class="bantu">' + f.bantu + '</span>' : '') + '</div><label class="saklar"><input type="checkbox" name="' + f.k + '"' + (v === true || v === 'YA' ? ' checked' : '') + attr + '><span></span></label></div><span class="galat"></span></div>';
      case 'berkas':
        return '<div class="fld ' + (f.lebar || '') + '" data-k="' + f.k + '">' + label + '<label class="unggah" data-berkas="' + f.k + '"><span class="pratinjau">' + ik('upload', 'besar') + '</span><span class="tumpuk tumbuh"><b class="nama-berkas" style="font-size:13.5px">' + e(f.ph || 'Pilih atau seret berkas ke sini') + '</b><span class="bantu">' + e(f.bantu || 'JPG, PNG, atau PDF · maks 8 MB · foto dikompres otomatis') + '</span></span><input type="file" accept="' + e(f.terima || 'image/*,application/pdf') + '" hidden' + (f.kamera ? ' capture="environment"' : '') + '></label><span class="galat"></span></div>';
      default:
        var t = { angka: 'number', tgl: 'date', email: 'email', sandi: 'password', wa: 'tel', nik: 'text', jam: 'time', bulan: 'month', warna: 'color' }[f.tipe] || 'text';
        inp = '<input class="inp" id="' + id + '" name="' + f.k + '" type="' + t + '" value="' + e(v) + '" placeholder="' + e(f.ph || '') + '"' + (f.tipe === 'nik' ? ' inputmode="numeric" maxlength="16" autocomplete="off"' : '') + (f.tipe === 'wa' ? ' inputmode="tel" autocomplete="off"' : '') + (f.min != null ? ' min="' + f.min + '"' : '') + (f.maks != null ? ' max="' + f.maks + '"' : '') + attr + '>';
    }
    return '<div class="fld ' + (f.lebar || '') + '" data-k="' + f.k + '">' + label + inp + (f.bantu ? '<span class="bantu">' + f.bantu + '</span>' : '') + '<span class="galat"></span></div>';
  };
  A.form = function (daftar, o) { return '<form class="form" novalidate' + (o && o.id ? ' id="' + o.id + '"' : '') + ' onsubmit="return false">' + daftar.map(function (f) { return typeof f === 'string' ? f : A.fld(f); }).join('') + '</form>'; };
  A.angkaDari = function (s) { return Number(String(s == null ? '' : s).replace(/[^\d-]/g, '')) || 0; };
  A.bacaForm = function (form) {
    var o = {};
    MR.qsa('input[name], select[name], textarea[name]', form).forEach(function (el) {
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.hasAttribute('data-rp')) o[el.name] = A.angkaDari(el.value);
      else if (el.type === 'number') o[el.name] = el.value === '' ? '' : Number(el.value);
      else o[el.name] = el.value.trim();
    });
    MR.qsa('[data-berkas]', form).forEach(function (el) { o[el.dataset.berkas] = el._berkas || null; });
    return o;
  };
  /* rupiah: format ribuan saat mengetik */
  D.addEventListener('input', function (ev) {
    var t = ev.target; if (!t.hasAttribute || !t.hasAttribute('data-rp')) return;
    var pos = t.value.length - t.selectionStart, n = A.angkaDari(t.value); t.value = n ? A.angka(n) : '';
    try { var p = Math.max(0, t.value.length - pos); t.setSelectionRange(p, p); } catch (x) { }
  });
  /* unggah: klik / seret berkas */
  function pasangBerkas(label, file) {
    var nm = label.querySelector('.nama-berkas'), pv = label.querySelector('.pratinjau');
    nm.textContent = 'Memproses ' + file.name + '…';
    API.bacaBerkas(file).then(function (b) {
      label._berkas = b; nm.textContent = b.nama + ' · ' + A.angka(b.ukuran / 1024) + ' KB';
      pv.innerHTML = b.pratinjau ? '<img src="' + b.pratinjau + '" alt="" style="width:100%;height:100%;object-fit:cover">' : ik('file', 'besar');
      var f = label.closest('.fld'); if (f) f.classList.remove('salah');
      label.dispatchEvent(new CustomEvent('berkas', { bubbles: true, detail: b }));
    }, function (er) { label._berkas = null; nm.textContent = er.message; });
  }
  D.addEventListener('change', function (ev) { var t = ev.target; if (t.type === 'file' && t.closest('[data-berkas]') && t.files && t.files[0]) pasangBerkas(t.closest('[data-berkas]'), t.files[0]); });
  ['dragover', 'dragleave', 'drop'].forEach(function (n) {
    D.addEventListener(n, function (ev) {
      var l = ev.target.closest && ev.target.closest('[data-berkas]'); if (!l) return; ev.preventDefault();
      l.classList.toggle('seret', n === 'dragover');
      if (n === 'drop' && ev.dataTransfer.files[0]) pasangBerkas(l, ev.dataTransfer.files[0]);
    });
  });

  /* ---------------- PIN 6 kotak ---------------- */
  A.pinKotak = function (n) { n = n || 6; var k = ''; for (var i = 0; i < n; i++) k += '<span class="k"></span>'; return '<div class="pin-kotak" data-pin style="grid-template-columns:repeat(' + n + ',1fr)">' + k + '<input type="password" inputmode="numeric" autocomplete="one-time-code" maxlength="' + n + '" aria-label="PIN ' + n + ' digit" pattern="[0-9]*"></div>'; };
  A.pasangPin = function (w, saatLengkap) {
    var inp = w.querySelector('input'), kotak = MR.qsa('.k', w), n = kotak.length;
    function gambar() {
      var v = inp.value.replace(/\D/g, '').slice(0, n); if (v !== inp.value) inp.value = v;
      kotak.forEach(function (k, i) { k.innerHTML = i < v.length ? '<i></i>' : ''; k.classList.toggle('aktif', D.activeElement === inp && i === Math.min(v.length, n - 1)); });
      w.classList.remove('salah');
      if (v.length === n && saatLengkap) saatLengkap(v);
    }
    inp.addEventListener('input', gambar); inp.addEventListener('focus', gambar); inp.addEventListener('blur', gambar);
    w.addEventListener('click', function () { inp.focus(); });
    return {
      nilai: function () { return inp.value; }, fokus: function () { try { inp.focus({ preventScroll: true }); } catch (e) { } },
      salah: function () { w.classList.remove('goyang'); void w.offsetWidth; w.classList.add('goyang', 'salah'); inp.value = ''; setTimeout(function () { kotak.forEach(function (k) { k.innerHTML = ''; }); }, 60); if (navigator.vibrate) try { navigator.vibrate(80); } catch (e) { } },
      kosongkan: function () { inp.value = ''; gambar(); }
    };
  };
  /* minta PIN konfirmasi ulang (tindakan sensitif). Mengembalikan Promise<pin> atau null bila batal */
  A.mintaPin = function (o) {
    o = o || {};
    return new Promise(function (ok) {
      var selesai = false;
      var m = MR.UI.modal({ judul: o.judul || 'Konfirmasi PIN', sub: o.sub || 'Tindakan ini sensitif dan tercatat di audit log.', sempit: true, ikon: 'shield', ikonKelas: 'brand',
        isi: (o.ringkas ? '<div class="blok-sub kecil" style="margin-bottom:16px">' + o.ringkas + '</div>' : '') + '<div class="lbl" style="margin-bottom:10px">PIN 6 digit Anda</div>' + A.pinKotak(6) + '<p class="redup kecil" style="margin-top:12px">' + ik('lock', 'kecil') + ' PIN diverifikasi di server. Salah 5× → akun dikunci 15 menit.</p>',
        kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn brand" data-ok>' + e(o.ok || 'Konfirmasi') + '</button>',
        saatTutup: function () { if (!selesai) ok(null); } });
      var pin = A.pasangPin(m.$('[data-pin]'), function () { });
      setTimeout(function () { pin.fokus(); }, 120);
      function kirim() {
        var v = pin.nilai(); if (v.length < 6) { pin.salah(); return; }
        if (!o.aksi) { selesai = true; m.tutup(); ok(v); return; }
        MR.UI.kerja(m.$('[data-ok]'), function () { return o.aksi(v); }, { diam: true }).then(function (r) { selesai = true; m.tutup(); ok(r); }, function (er) {
          if (er.code === 'PIN_SALAH' || er.code === 'PIN_WAJIB') { pin.salah(); MR.UI.toast(er.message, 'warn'); } else { MR.UI.galat(er); if (er.code === 'LOCKED') m.tutup(); }
        });
      }
      m.$('[data-ok]').onclick = kirim;
      m.$('[data-pin] input').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') kirim(); });
    });
  };
  /* minta alasan / isian singkat */
  A.mintaIsian = function (o) {
    return new Promise(function (ok) {
      var selesai = false;
      var m = MR.UI.modal({ judul: o.judul, sub: o.sub, sempit: !o.lebar, ikon: o.ikon || 'edit', ikonKelas: o.bahaya ? 'merah' : 'tint',
        isi: (o.info ? '<div class="blok-sub kecil" style="margin-bottom:14px">' + o.info + '</div>' : '') + A.form(o.bidang || [{ k: 'alasan', l: o.label || 'Alasan', tipe: 'area', wajib: true, ph: o.ph || 'Tuliskan alasan…' }]),
        kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn ' + (o.bahaya ? 'bahaya' : 'brand') + '" data-ok>' + e(o.ok || 'Simpan') + '</button>',
        saatTutup: function () { if (!selesai) ok(null); } });
      m.$('[data-ok]').onclick = function () {
        var form = m.$('form'), v = A.bacaForm(form), salah = {};
        (o.bidang || [{ k: 'alasan', wajib: true }]).forEach(function (f) { if (f.wajib && (v[f.k] === '' || v[f.k] == null || v[f.k] === false)) salah[f.k] = 'Wajib diisi.'; });
        if (Object.keys(salah).length) { MR.UI.tandaiGalat(form, salah); return; }
        if (!o.aksi) { selesai = true; m.tutup(); ok(o.bidang ? v : v.alasan); return; }
        MR.UI.kerja(m.$('[data-ok]'), function () { return o.aksi(o.bidang ? v : v.alasan); }, { form: form }).then(function (r) { selesai = true; m.tutup(); ok(r); }, function () { });
      };
    });
  };

  /* ---------------- penampil berkas (log akses dicatat server) ---------------- */
  A.lihatBerkas = function (o) {
    var m = MR.UI.modal({ judul: o.judul || 'Pratinjau berkas', sub: o.sub || 'Setiap pembukaan dokumen tercatat di Log Akses Dokumen.', lebar: true, ikon: 'eye',
      isi: '<div class="kerangka" style="height:360px;border-radius:14px"></div>', kaki: '<button type="button" class="btn" data-tutup>Tutup</button><button type="button" class="btn gelap mati" data-unduh>' + ik('download') + 'Unduh</button>' });
    API.panggil('berkas.lihat', { id: o.id, sumber: o.sumber || 'dokumen', jenis: o.jenis || '' }).then(function (r) {
      var d = r.data, src = d.url ? d.url : 'data:' + d.mime + ';base64,' + d.b64, pdf = (d.mime || '').indexOf('pdf') > -1;
      m.isi.innerHTML = pdf ? '<iframe title="Pratinjau PDF" src="' + src + '" style="width:100%;height:62vh;border:0;border-radius:12px;background:#f3f4f6"></iframe>'
        : '<div style="background:#111;border-radius:14px;display:grid;place-items:center;min-height:300px;overflow:hidden"><img src="' + e(src) + '" alt="' + e(o.judul || 'berkas') + '" style="max-height:66vh;width:auto;max-width:100%"></div>' + (d.demo ? '<p class="redup kecil" style="margin-top:10px">' + ik('info', 'kecil') + ' Mode Demo: berkas contoh berupa ilustrasi.</p>' : '');
      var b = m.$('[data-unduh]'); b.classList.remove('mati');
      b.onclick = function () { if (d.b64) API.unduhB64(d.b64, d.nama || 'berkas', d.mime); else { var a = D.createElement('a'); a.href = src; a.download = (o.judul || 'berkas') + '.svg'; a.click(); } };
    }, function (er) { m.isi.innerHTML = MR.UI.kosong(er.code === 'FORBIDDEN' ? 'Akses ditolak' : 'Berkas tidak dapat dibuka', er.message); });
    return m;
  };
  A.salin = function (teks) { (navigator.clipboard ? navigator.clipboard.writeText(teks) : Promise.reject()).then(function () { MR.UI.toast('Disalin ke papan klip.', 'ok'); }, function () { MR.UI.toast(teks, 'info', { judul: 'Salin manual' }); }); };
  /* filter teks sederhana (tanpa beda huruf) */
  A.cocok = function (q, teks) { q = String(q || '').toLowerCase().trim(); if (!q) return true; return String(teks || '').toLowerCase().indexOf(q) > -1; };
  A.debounce = MR.U.debounce;
})(window, document);
