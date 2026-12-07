/* =====================================================================
 * ALFI KHEIR PROPERTY — js/core/mr.js  (mesin rasa, pola modul-responsif)
 * Progres hairline, layar awal, toast, modal/laci, tombol kerja, skeleton
 * tertunda 90 ms, router instan berpenjaga urutan, pil proses kontekstual,
 * glider magnetik, spotlight, odometer, ripple. Tanpa framework/CDN.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var MR = W.MR = W.MR || {};
  function qs(s, el) { return (el || D).querySelector(s); }
  function qsa(s, el) { return Array.prototype.slice.call((el || D).querySelectorAll(s)); }
  var U = {
    e: function (s) { return s == null ? '' : String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    debounce: function (fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; },
    gerakDikurangi: function () { return (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) || D.documentElement.dataset.animasi === 'mati'; },
    hp: function () { return W.innerWidth < 640; }
  };
  var Pref = {
    awalan: 'akp_',
    ambil: function (k, d) { try { var v = localStorage.getItem(this.awalan + k); return v == null ? d : v; } catch (e) { return d; } },
    simpan: function (k, v) { try { if (v == null) localStorage.removeItem(this.awalan + k); else localStorage.setItem(this.awalan + k, String(v)); } catch (e) { } }
  };

  /* ---------- 1. progres hairline 2,5px ---------- */
  var Muat = {
    n: 0, el: null, t: null, p: 0,
    _set: function (p) { this.p = p; this.el.style.transform = 'translate3d(' + (p - 100) + '%,0,0)'; },
    mulai: function () {
      this.n++; if (this.n > 1) return;
      var el = this.el || (this.el = qs('#progres')); if (!el) return;
      clearTimeout(this.t); el.style.transition = 'none'; this._set(0); void el.offsetWidth; el.style.transition = '';
      el.classList.add('jalan'); this._set(18);
      var self = this;
      (function maju() { self.t = setTimeout(function () { if (self.n <= 0) return; self._set(Math.min(92, self.p + (92 - self.p) * .18)); maju(); }, 260); })();
    },
    selesai: function () {
      this.n = Math.max(0, this.n - 1); if (this.n) return;
      var el = this.el, self = this; if (!el) return;
      clearTimeout(this.t); this._set(100);
      this.t = setTimeout(function () { el.classList.remove('jalan'); self.t = setTimeout(function () { if (!self.n) { el.style.transition = 'none'; self._set(0); } }, 300); }, 220);
    }
  };
  var Layar = {
    tampil: function (teks) { var el = qs('#layar-awal'); if (!el) return; el.classList.remove('hilang'); var p = qs('p', el); if (p && teks) p.textContent = teks; },
    sembunyikan: function () { var el = qs('#layar-awal'); if (el) el.classList.add('hilang'); }
  };

  /* ---------- 2. pil proses kontekstual (LockService / hash / unggah) ---------- */
  var Pill = {
    el: null, t: null, n: 0,
    tampil: function (teks) {
      var el = this.el || (this.el = qs('#pill-proses')); if (!el) return;
      this.n++; clearTimeout(this.t); el.classList.remove('ok');
      el.innerHTML = '<span class="titik"></span><span class="teks-pp">' + U.e(teks) + '</span>'; el.classList.add('tampil');
    },
    ganti: function (teks) { var el = this.el; if (!el || !el.classList.contains('tampil')) return; var t = qs('.teks-pp', el); if (t) { var b = D.createElement('span'); b.className = 'teks-pp'; b.textContent = teks; t.replaceWith(b); } },
    selesai: function (teks) {
      var el = this.el, self = this; if (!el) return; this.n = Math.max(0, this.n - 1); if (this.n) return;
      if (teks) { el.classList.add('ok'); el.innerHTML = '<span class="titik"></span><span class="teks-pp">' + U.e(teks) + '</span>'; }
      this.t = setTimeout(function () { el.classList.remove('tampil'); }, teks ? 1100 : 120);
    }
  };

  /* ---------- 3. umpan balik ---------- */
  var tumpukan = [];
  var UI = {
    ikon: function (n) { return W.AKP && W.AKP.ikon ? W.AKP.ikon(n) : ''; },
    toast: function (pesan, jenis, o) {
      o = o || {}; var w = qs('#toast'); if (!w) return null; jenis = jenis || 'info';
      var nama = { ok: 'cekbulat', bahaya: 'xbulat', warn: 'alert', info: 'info' }[jenis] || 'info';
      var dur = o.durasi || (jenis === 'bahaya' ? 6500 : 3800), t = null;
      var el = D.createElement('div'); el.className = 'toast ' + jenis; el.setAttribute('role', jenis === 'bahaya' ? 'alert' : 'status');
      el.innerHTML = UI.ikon(nama) + '<div class="tumbuh">' + (o.judul ? '<b>' + U.e(o.judul) + '</b>' : '') + U.e(pesan) + '</div>' +
        (o.aksi ? '<button type="button">' + U.e(o.aksi.label) + '</button>' : '') + '<i class="waktu" style="animation-duration:' + dur + 'ms"></i>';
      var garis = el.querySelector('.waktu');
      function hilang() { clearTimeout(t); if (el.classList.contains('keluar')) return; el.classList.add('keluar'); setTimeout(function () { el.remove(); }, 240); }
      if (o.aksi) el.querySelector('button').onclick = function () { o.aksi.fn(); hilang(); };
      el.onmouseenter = function () { clearTimeout(t); garis.style.animationPlayState = 'paused'; };
      el.onmouseleave = function () { garis.style.animationPlayState = 'running'; t = setTimeout(hilang, 1800); };
      w.appendChild(el);
      while (w.children.length > (U.hp() ? 2 : 4)) w.firstChild.remove();
      t = setTimeout(hilang, dur);
      return { tutup: hilang };
    },
    galat: function (er, judul) {
      var m = er && er.message ? er.message : String(er);
      UI.toast(m, er && /VALIDATION|GERBANG|DUPLIKAT|URUTAN/.test(er.code || '') ? 'warn' : 'bahaya', { judul: judul || (er && er.code === 'FORBIDDEN' ? 'Akses ditolak' : '') });
    },
    _lapis: function (jenis, o) {
      var lap = D.createElement('div'); lap.className = 'lapis';
      var el = D.createElement('div'); el.className = jenis + (o.lebar ? ' lebar' : '') + (o.sangatLebar ? ' sangat-lebar' : '') + (o.sempit ? ' sempit' : '') + (o.kelas ? ' ' + o.kelas : '');
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); if (o.judul) el.setAttribute('aria-label', o.judul);
      el.innerHTML = '<div class="ov-kepala">' + (o.ikon ? '<div class="ubin-ikon ' + (o.ikonKelas || 'tint') + '">' + UI.ikon(o.ikon) + '</div>' : '') + '<div class="tumpuk tumbuh"><h2>' + U.e(o.judul || '') + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' +
        '<button type="button" class="btn ikon hantu kecil" data-tutup aria-label="Tutup">' + UI.ikon('x') + '</button></div>' +
        '<div class="ov-isi">' + (o.isi || '') + '</div>' +
        (o.kaki !== false ? '<div class="ov-kaki">' + (o.kaki || '<button type="button" class="btn" data-tutup>Tutup</button>') + '</div>' : '');
      D.body.appendChild(lap); D.body.appendChild(el);
      requestAnimationFrame(function () { void el.offsetWidth; lap.classList.add('buka'); el.classList.add('buka'); });
      var api = {
        el: el, isi: el.querySelector('.ov-isi'), kaki: el.querySelector('.ov-kaki'), tertutup: false,
        tutup: function (v) {
          if (api.tertutup) return; api.tertutup = true;
          lap.classList.remove('buka'); el.classList.remove('buka');
          setTimeout(function () { lap.remove(); el.remove(); }, 320);
          tumpukan = tumpukan.filter(function (x) { return x !== api; });
          if (!tumpukan.length) D.body.style.overflow = '';
          if (o.saatTutup) o.saatTutup(v);
          if (api._fokus && api._fokus.focus) try { api._fokus.focus({ preventScroll: true }); } catch (e) { }
        },
        on: function (ev, sel, fn) { el.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(t, e); }); return api; },
        aksi: function (peta) { el.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t || !el.contains(t) || !peta[t.dataset.a]) return; e.preventDefault(); peta[t.dataset.a](t, e); }); return api; },
        $: function (s) { return el.querySelector(s); }
      };
      api._fokus = D.activeElement;
      lap.onclick = function () { if (!o.tanpaTutupLuar) api.tutup(); };
      el.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) api.tutup(); });
      tumpukan.push(api); D.body.style.overflow = 'hidden';
      setTimeout(function () { var f = el.querySelector('[autofocus], .ov-isi input:not([type=hidden]):not([readonly]):not([type=checkbox]):not([type=file]), .ov-isi select, .ov-isi textarea'); if (f && W.innerWidth > 860) try { f.focus({ preventScroll: true }); } catch (e) { } }, 80);
      return api;
    },
    modal: function (o) { return UI._lapis('modal', o || {}); },
    laci: function (o) { return UI._lapis('laci', o || {}); },
    adaLapis: function () { return tumpukan.length > 0; },
    tutupAtas: function () { var a = tumpukan[tumpukan.length - 1]; if (a) { a.tutup(); return true; } return false; },
    tutupSemua: function () { tumpukan.slice().forEach(function (a) { a.tutup(); }); },
    konfirmasi: function (o) {
      return new Promise(function (ok) {
        var m = UI.modal({ judul: o.judul, sempit: true, ikon: o.ikon || (o.bahaya ? 'alert' : 'info'), ikonKelas: o.bahaya ? 'merah' : 'tint', isi: '<p class="redup" style="line-height:1.6">' + (o.html || U.e(o.pesan || '')) + '</p>',
          kaki: '<button type="button" class="btn" data-tutup>' + U.e(o.batal || 'Batal') + '</button><button type="button" class="btn ' + (o.bahaya ? 'bahaya' : 'brand') + '" data-ok>' + U.e(o.ok || 'Lanjutkan') + '</button>',
          saatTutup: function (v) { ok(v === true); } });
        m.el.querySelector('[data-ok]').onclick = function () { m.tutup(true); };
      });
    },
    kerja: function (tombol, fn, o) {
      o = o || {};
      if (tombol && tombol.classList.contains('memuat')) return new Promise(function () { });
      if (tombol) tombol.classList.add('memuat');
      return Promise.resolve().then(fn).then(function (r) { if (tombol) tombol.classList.remove('memuat'); return r; }, function (er) {
        if (tombol) tombol.classList.remove('memuat');
        if (o.form && er && er.fields) UI.tandaiGalat(o.form, er.fields);
        if (!o.diam) UI.galat(er); throw er;
      });
    },
    tandaiGalat: function (form, fields) {
      qsa('.fld.salah', form).forEach(function (f) { f.classList.remove('salah'); });
      var pertama = null;
      Object.keys(fields || {}).forEach(function (k) { var f = form.querySelector('.fld[data-k="' + k + '"]'); if (!f) return; f.classList.add('salah'); var g = f.querySelector('.galat'); if (g) g.textContent = fields[k]; if (!pertama) pertama = f; });
      if (pertama) { var i = pertama.querySelector('input,select,textarea'); if (i) try { i.focus({ preventScroll: true }); } catch (e) { } pertama.scrollIntoView({ block: 'center', behavior: U.gerakDikurangi() ? 'auto' : 'smooth' }); }
    },
    kerangka: function (jenis) {
      var k = function (w, h, extra) { return '<div class="kerangka" style="width:' + w + ';height:' + (h || 12) + 'px;' + (extra || '') + '"></div>'; };
      var kepala = '<div class="kepala-hal"><div style="width:100%">' + k('34%', 30) + '<div style="height:10px"></div>' + k('22%', 12) + '</div></div>';
      if (jenis === 'tabel') return kepala + '<div class="kartu pad">' + [1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<div class="baris" style="padding:12px 0;border-bottom:1px solid var(--border-subtle)"><div class="kerangka" style="width:38px;height:38px;border-radius:50%"></div><div class="tumbuh">' + k((40 + i * 7 % 40) + '%') + k((20 + i * 11 % 30) + '%', 10, 'margin-top:8px') + '</div>' + k('90px', 24, 'border-radius:99px') + '</div>'; }).join('') + '</div>';
      if (jenis === 'detail') return kepala + '<div class="grid g-sisi"><div class="kerangka blok" style="height:360px"></div><div class="tumpuk lega"><div class="kerangka blok" style="height:120px"></div><div class="kerangka blok" style="height:300px"></div></div></div>';
      if (jenis === 'kartu') return kepala + '<div class="grid g3">' + [1, 2, 3, 4, 5, 6].map(function () { return '<div class="kerangka blok" style="height:180px"></div>'; }).join('') + '</div>';
      return kepala + '<div class="grid g4">' + [1, 2, 3, 4].map(function () { return '<div class="kartu pad">' + k('50%') + k('60%', 30, 'margin-top:14px') + k('40%', 12, 'margin-top:14px') + '</div>'; }).join('') + '</div>' +
        '<div class="grid g-2-1" style="margin-top:18px"><div class="kerangka blok" style="height:300px"></div><div class="kerangka blok" style="height:300px"></div></div>';
    },
    kosong: function (judul, sub, aksi, gambar) { return '<div class="kosong"><img src="' + U.e(gambar || 'assets/demo/kosong.svg') + '" alt="" loading="lazy"><b>' + U.e(judul || 'Belum ada data') + '</b>' + (sub ? '<p>' + U.e(sub) + '</p>' : '') + (aksi || '') + '</div>'; }
  };
  ['input', 'change'].forEach(function (ev) { D.addEventListener(ev, function (e) { var f = e.target && e.target.closest && e.target.closest('.fld.salah'); if (f) { f.classList.remove('salah'); var g = f.querySelector('.galat'); if (g) g.textContent = ''; } }, true); });

  /* ---------- 4. router instan ---------- */
  var Halaman = {}, HST = {};
  var Router = {
    awal: 'dashboard', sekarang: null, seq: 0, _ctx: null, penjaga: null, saatAktif: null,
    daftar: function (id, def) { Halaman[id] = def; },
    def: function (id) { return Halaman[id]; },
    ke: function (rute, ganti) { var h = '#/' + String(rute).replace(/^#?\/?/, ''); if (ganti) { history.replaceState(null, '', h); this.tampilkan(); } else if (location.hash !== h) location.hash = h; else this.tampilkan(); },
    parse: function () {
      var h = location.hash.replace(/^#\/?/, ''), p = h.split('?'), seg = p[0].split('/').filter(Boolean).map(function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } }), q = {};
      (p[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); try { q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); } catch (e) { } });
      return { id: seg[0] || '', arg: seg.slice(1), q: q };
    },
    segarkanDiam: U.debounce(function () { if (Router._ctx && !UI.adaLapis()) Router.tampilkan({ diam: true }); }, 120),
    muatUlang: function () { Router.tampilkan({ diam: true, bingkai: true }); },
    lupakan: function () { Object.keys(HST).forEach(function (k) { delete HST[k]; }); },
    tampilkan: function (o) {
      o = o || {}; var r = this.parse(), self = this, isi = qs('#isi');
      if (!r.id) return this.ke(this.awal, true);
      var def = Halaman[r.id];
      if (this.penjaga && this.penjaga(r, def)) return;
      if (!isi) return;
      if (!def) { this.sekarang = r; isi.innerHTML = '<div class="kartu pad hal-masuk">' + UI.kosong('Halaman tidak ditemukan', 'Alamat "' + r.id + '" tidak tersedia.') + '</div>'; return; }
      var pindah = !this.sekarang || this.sekarang.id !== r.id || this.sekarang.arg.join('/') !== r.arg.join('/');
      this.sekarang = r; if (this.saatAktif) this.saatAktif(r, def);
      var seq = ++this.seq, wadah = D.createElement('div'); wadah.className = 'isi-hal';
      var ctx = {
        id: r.id, arg: r.arg, q: r.q, st: (HST[r.id + '/' + r.arg.join('/')] = HST[r.id + '/' + r.arg.join('/')] || {}), el: wadah, seq: seq, _nanti: [], _ulang: [], _bersih: [], diam: !!o.diam,
        basi: function () { return seq !== self.seq; },
        segar: function () { Router.muatUlang(); },
        on: function (ev, sel, fn) { wadah.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && wadah.contains(t)) fn(t, e); }); },
        aksi: function (peta) { wadah.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t || !wadah.contains(t) || !peta[t.dataset.a]) return; e.preventDefault(); peta[t.dataset.a](t, e); }); },
        nanti: function (fn) { this._nanti.push(fn); },
        grafik: function (fn) { this._nanti.push(fn); this._ulang.push(fn); },
        bersih: function (fn) { this._bersih.push(fn); }
      };
      var lama = this._ctx; if (lama && lama._bersih) lama._bersih.forEach(function (fn) { try { fn(); } catch (x) { } });
      this._ctx = ctx;
      var tSkel = null, gulir = W.scrollY;
      if (o.bingkai) isi.classList.add('memuat-ulang');
      else if (!o.diam) tSkel = setTimeout(function () { if (seq === self.seq) isi.innerHTML = '<div class="pudar">' + UI.kerangka(def.kerangka) + '</div>'; }, 90);
      var jalan; try { jalan = Promise.resolve(def.render(ctx)); } catch (er) { jalan = Promise.reject(er); }
      jalan.then(function () {
        clearTimeout(tSkel); if (seq !== self.seq) return;
        isi.classList.remove('memuat-ulang');
        if (!o.diam) wadah.classList.add('hal-masuk'); else if (o.bingkai) wadah.classList.add('pudar');
        isi.innerHTML = ''; isi.appendChild(wadah);
        if (o.diam) W.scrollTo(0, gulir); else if (pindah) W.scrollTo(0, 0);
        if (def.setelah) def.setelah(ctx);
        ctx._nanti.forEach(function (fn) { try { fn(); } catch (x) { if (W.console) console.error(x); } });
        MR.pasangEfek(wadah);
      }, function (er) {
        clearTimeout(tSkel); if (seq !== self.seq) return;
        isi.classList.remove('memuat-ulang');
        if (er && er.code === 'AUTH') return;
        var tolak = er && /FORBIDDEN|SOD/.test(er.code || '');
        isi.innerHTML = '<div class="kartu pad hal-masuk">' + UI.kosong(tolak ? 'Akses ditolak' : 'Gagal memuat data', (er && er.message ? er.message : String(er)) + (tolak ? ' Menu ini tidak termasuk hak akses peran Anda — hubungi Direktur bila memerlukannya.' : ''),
          tolak ? '<a class="btn lembut kecil" href="#/dashboard">' + UI.ikon('grid') + 'Kembali ke Dashboard</a>' : '<button type="button" class="btn brand kecil" data-ulang>' + UI.ikon('refresh') + 'Coba lagi</button>') + '</div>';
        var b = qs('[data-ulang]', isi); if (b) b.onclick = function () { Router.tampilkan(); };
        if (W.console && !tolak) console.error(er);
      });
    }
  };
  W.addEventListener('hashchange', function () { UI.tutupSemua(); Router.tampilkan(); });
  var lebarAkhir = W.innerWidth;
  W.addEventListener('resize', U.debounce(function () { if (Math.abs(W.innerWidth - lebarAkhir) < 30) return; lebarAkhir = W.innerWidth; var c = Router._ctx; if (c) c._ulang.forEach(function (fn) { try { fn(); } catch (x) { } }); MR.posisiSemuaGlider(); }, 200));

  /* ---------- 5. glider magnetik (pil navbar & segmen) ---------- */
  function geserGlider(wadah, target, segera) {
    var g = qs(':scope > .nav-glider, :scope > .glider', wadah); if (!g) return;
    if (!target || !target.offsetParent) { g.style.opacity = '0'; return; }
    var a = wadah.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (segera) { g.style.transition = 'none'; }
    g.style.opacity = '1'; g.style.width = b.width + 'px'; g.style.transform = 'translateX(' + (b.left - a.left + wadah.scrollLeft) + 'px)';
    if (segera) { void g.offsetWidth; g.style.transition = ''; }
  }
  MR.glider = function (wadah, selAktif) {
    if (!wadah) return;
    if (!qs(':scope > .nav-glider, :scope > .glider', wadah)) { var g = D.createElement('span'); g.className = wadah.classList.contains('segmen') ? 'glider' : 'nav-glider'; wadah.insertBefore(g, wadah.firstChild); }
    var aktif = function () { return qs(selAktif, wadah); };
    wadah._gliderAktif = aktif;
    geserGlider(wadah, aktif(), !wadah._gliderSiap); wadah._gliderSiap = true;
    if (!wadah._gliderMagnet && !wadah.classList.contains('segmen')) {
      wadah._gliderMagnet = true;
      wadah.addEventListener('mouseover', function (e) { var t = e.target.closest('.nav-tab'); if (t && wadah.contains(t)) geserGlider(wadah, t); });
      wadah.addEventListener('mouseleave', function () { geserGlider(wadah, aktif()); });
    }
  };
  MR.posisiSemuaGlider = function () { qsa('.pill-nav, .segmen, .bawah-nav').forEach(function (w) { if (w._gliderAktif) geserGlider(w, w._gliderAktif(), true); }); };

  /* ---------- 6. spotlight, ripple, odometer ---------- */
  D.addEventListener('pointermove', function (e) {
    var t = e.target.closest && e.target.closest('.sorot'); if (!t) return;
    var r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  D.addEventListener('pointerdown', function (e) {
    var t = e.target.closest && e.target.closest('.petak, .btn.brand, .btn.gelap'); if (!t || U.gerakDikurangi()) return;
    var r = t.getBoundingClientRect(), s = Math.max(r.width, r.height), el = D.createElement('span');
    el.className = 'riak-el'; el.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px;opacity:.3';
    t.appendChild(el); setTimeout(function () { el.remove(); }, 560);
  }, { passive: true });
  /* odometer: digit bergulir (tabular-nums Montserrat). format = fungsi angka → teks */
  MR.odometer = function (el, nilai, format) {
    if (!el) return; var teks = format ? format(nilai) : String(nilai);
    if (U.gerakDikurangi()) { el.textContent = teks; return; }
    var html = '<span class="odo" aria-label="' + U.e(teks) + '">';
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (/\d/.test(c)) { var gul = ''; for (var d = 0; d <= 9; d++) gul += '<span>' + d + '</span>'; html += '<span class="kol" aria-hidden="true"><span class="gul" data-d="' + c + '">' + gul + '</span></span>'; }
      else html += '<span aria-hidden="true">' + U.e(c) + '</span>';
    }
    el.innerHTML = html + '</span>';
    requestAnimationFrame(function () { requestAnimationFrame(function () { qsa('.gul', el).forEach(function (g, i) { g.style.transitionDelay = (i * 35) + 'ms'; g.style.transform = 'translateY(-' + (Number(g.dataset.d) * 1.12) + 'em)'; }); }); });
  };
  /* efek bawaan setiap halaman tampil: odometer [data-odo], batang [data-persen], garis grafik */
  MR.pasangEfek = function (root) {
    qsa('[data-odo]', root).forEach(function (el) { if (el.dataset.odoSiap) return; el.dataset.odoSiap = '1'; var v = Number(el.dataset.odo); MR.odometer(el, v, MR.formatOdo[el.dataset.fmt || 'angka']); });
    requestAnimationFrame(function () { qsa('[data-persen]', root).forEach(function (el) { el.style.transform = 'scaleX(' + Math.max(0, Math.min(100, Number(el.dataset.persen) || 0)) / 100 + ')'; }); });
  };
  MR.formatOdo = { angka: function (v) { return Math.round(v).toLocaleString('id-ID'); } };

  /* ---------- 7. pintasan keyboard ---------- */
  D.addEventListener('keydown', function (e) {
    var kunci = String(e.key || '').toLowerCase();
    var ketik = /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName) || (e.target && e.target.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && kunci === 'k' && MR.palet) { e.preventDefault(); MR.palet(); return; }
    if (kunci === 'escape') { if (UI.tutupAtas()) return; if (MR.saatEsc) MR.saatEsc(); return; }
    if (!kunci || ketik || e.metaKey || e.ctrlKey || e.altKey || UI.adaLapis()) return;
    if (kunci === '/') { var c = qs('#isi [data-f=q]') || qs('#cari-global'); if (c && c.offsetParent) { e.preventDefault(); c.focus(); } return; }
    var b = qs('#isi [data-kunci="' + kunci.replace(/"/g, '') + '"]'); if (b && b.offsetParent) { e.preventDefault(); b.click(); }
  });

  function daftarSW() { try { if (!('serviceWorker' in navigator) || location.protocol !== 'https:' || W.top !== W.self) return; navigator.serviceWorker.register('sw.js').catch(function () { }); } catch (e) { } }
  MR.mulai = function (o) {
    o = o || {};
    Promise.resolve().then(function () { return o.siapkan ? o.siapkan() : null; })
      .then(function () { Layar.sembunyikan(); Router.tampilkan(); }, function (er) { Layar.sembunyikan(); UI.galat(er); Router.tampilkan(); });
    if (o.sw !== false) { if (D.readyState === 'complete') daftarSW(); else W.addEventListener('load', daftarSW); }
  };
  MR.qs = qs; MR.qsa = qsa; MR.U = U; MR.Pref = Pref; MR.Muat = Muat; MR.Layar = Layar; MR.Pill = Pill; MR.UI = UI; MR.Router = Router;
})(window, document);
