/* =====================================================================
 * ALFI KHEIR PROPERTY — js/core/grafik.js  (grafik SVG tanpa pustaka)
 * Mengikuti spesifikasi dataviz: batang ≤24px ujung data membulat 4px,
 * garis 2px, penanda r=4 bercincin permukaan 2px, area 10%, grid garis
 * rambut solid, satu sumbu, legenda untuk ≥2 seri, tooltip saat hover,
 * warna kategori urutan tetap (--seri-1..5) yang sudah divalidasi CVD.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var A = W.AKP = W.AKP || {}, e = MR.U.e, NS = 'http://www.w3.org/2000/svg';
  var G = A.G = {};
  function warna(i) { return 'var(--seri-' + ((i % 5) + 1) + ')'; }
  G.warna = warna;
  function skala(min, maks, n) {
    if (maks === min) { maks = min + 1; }
    var kasar = (maks - min) / (n || 4), p = Math.pow(10, Math.floor(Math.log10(Math.abs(kasar) || 1))), f = kasar / p;
    var langkah = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
    var a = Math.floor(min / langkah) * langkah, b = Math.ceil(maks / langkah) * langkah, t = [];
    for (var v = a; v <= b + langkah / 2; v += langkah) t.push(Math.round(v * 1e6) / 1e6);
    return { min: a, maks: b, tik: t };
  }
  function fmtSingkat(v, fmt) { if (fmt === 'rp') return A.rpS(v).replace('Rp', ''); if (fmt === 'persen') return A.angka(v) + '%'; return Math.abs(v) >= 1000 ? A.angka(v / 1000, 1) + 'rb' : A.angka(v, 1); }
  function fmtPenuh(v, fmt) { if (fmt === 'rp') return A.rp(v); if (fmt === 'persen') return A.angka(v, 1) + '%'; return A.angka(v, 1); }
  function legenda(seri) { return seri.length < 2 ? '' : '<div class="legenda-g" style="margin-bottom:12px">' + seri.map(function (s, i) { return '<span><i style="background:' + (s.warna || warna(i)) + '"></i>' + e(s.nama) + '</span>'; }).join('') + '</div>'; }
  function siapWadah(el, o) {
    el.classList.add('grafik'); el.innerHTML = legenda(o.seri || []) + '<div class="grafik-plot" style="position:relative"></div>';
    var plot = el.querySelector('.grafik-plot'), tip = D.createElement('div'); tip.className = 'grafik-tip'; tip.setAttribute('role', 'tooltip'); plot.appendChild(tip);
    return { plot: plot, tip: tip, lebar: Math.max(260, plot.clientWidth || el.clientWidth || 600) };
  }
  function tampilTip(tip, x, y, html, lebar) {
    tip.innerHTML = html; tip.classList.add('tampil');
    var w = tip.offsetWidth || 140, xx = Math.max(w / 2 + 4, Math.min(lebar - w / 2 - 4, x));
    tip.style.left = xx + 'px'; tip.style.top = y + 'px';
  }
  function jalurBatang(x, y0, y1, w, r) {
    // y0 = baseline, y1 = ujung data. Ujung data membulat r, baseline persegi.
    var h = y1 - y0; if (Math.abs(h) < 0.5) return '';
    r = Math.min(r, w / 2, Math.abs(h));
    if (h < 0) return 'M' + x + ',' + y0 + 'V' + (y1 + r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 + r) + 'V' + y0 + 'Z';
    return 'M' + x + ',' + y0 + 'V' + (y1 - r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 - r) + 'V' + y0 + 'Z';
  }

  /* -------- batang berkelompok / bertumpuk --------
   * o = { label:[], seri:[{nama,data,warna}], fmt:'angka'|'rp'|'persen', tinggi, tumpuk, labelLengkap:[] } */
  G.batang = function (el, o) {
    if (!el) return; var w = siapWadah(el, o), L = w.lebar, H = o.tinggi || 240, n = o.label.length, S = o.seri;
    var nilai = []; S.forEach(function (s) { s.data.forEach(function (v) { nilai.push(Number(v) || 0); }); });
    var tot = o.tumpuk ? o.label.map(function (_, i) { return S.reduce(function (a, s) { return a + Math.max(0, Number(s.data[i]) || 0); }, 0); }) : nilai;
    var sk = skala(Math.min(0, Math.min.apply(null, nilai.concat([0]))), Math.max.apply(null, tot.concat([0])) || 1, 4);
    var kiri = Math.max(34, String(fmtSingkat(sk.maks, o.fmt)).length * 7 + 12), atas = 8, bawah = 26, pw = L - kiri - 6, ph = H - atas - bawah;
    var y = function (v) { return atas + ph - (v - sk.min) / (sk.maks - sk.min) * ph; }, band = pw / n, nS = o.tumpuk ? 1 : S.length;
    var bw = Math.min(24, (band * .62 - (nS - 1) * 2) / nS), gw = bw * nS + (nS - 1) * 2;
    var s = '<svg viewBox="0 0 ' + L + ' ' + H + '" height="' + H + '" role="img" aria-label="' + e(o.judul || 'Grafik batang') + '"><g class="grid-g">';
    sk.tik.forEach(function (t) { s += '<line x1="' + kiri + '" x2="' + (L - 6) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>'; });
    s += '</g><g class="sumbu">';
    sk.tik.forEach(function (t) { s += '<text x="' + (kiri - 8) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + e(fmtSingkat(t, o.fmt)) + '</text>'; });
    var lompat = Math.ceil(n / Math.max(1, Math.floor(pw / 46)));
    o.label.forEach(function (l, i) { if (i % lompat === 0) s += '<text x="' + (kiri + band * i + band / 2) + '" y="' + (H - 7) + '" text-anchor="middle">' + e(l) + '</text>'; });
    s += '</g><g class="sorot-g"></g><g class="batang-g">';
    var y0 = y(0);
    o.label.forEach(function (l, i) {
      var x0 = kiri + band * i + (band - gw) / 2, akum = 0;
      S.forEach(function (sr, j) {
        var v = Number(sr.data[i]) || 0, c = sr.warna || warna(j);
        if (o.tumpuk) { var ya = y(akum), yb = y(akum + Math.max(0, v)); akum += Math.max(0, v); var atasSeg = j === S.length - 1 || S.slice(j + 1).every(function (z) { return !(Number(z.data[i]) > 0); });
          if (v > 0) s += atasSeg ? '<path d="' + jalurBatang(x0, ya - (j ? 1 : 0), yb, bw, 4) + '" fill="' + c + '"/>' : '<rect x="' + x0 + '" y="' + (yb + 1) + '" width="' + bw + '" height="' + Math.max(0, ya - yb - (j ? 2 : 1)) + '" fill="' + c + '"/>'; }
        else s += '<path d="' + jalurBatang(x0 + j * (bw + 2), y0, y(v), bw, 4) + '" fill="' + c + '"/>';
      });
    });
    s += '</g><line x1="' + kiri + '" x2="' + (L - 6) + '" y1="' + y0 + '" y2="' + y0 + '" stroke="var(--border-kuat)" stroke-width="1"/><g class="hit-g">';
    o.label.forEach(function (l, i) { s += '<rect data-i="' + i + '" x="' + (kiri + band * i) + '" y="' + atas + '" width="' + band + '" height="' + ph + '" fill="transparent"/>'; });
    s += '</g></svg>';
    w.plot.insertAdjacentHTML('afterbegin', s);
    var svg = w.plot.querySelector('svg'), sorot = svg.querySelector('.sorot-g');
    svg.addEventListener('pointermove', function (ev) {
      var r = ev.target.closest('rect[data-i]'); if (!r) return; var i = +r.dataset.i;
      sorot.innerHTML = '<rect x="' + (kiri + band * i + 2) + '" y="' + atas + '" width="' + (band - 4) + '" height="' + ph + '" rx="8" fill="var(--surface-sub)"/>';
      var html = '<b>' + e((o.labelLengkap || o.label)[i]) + '</b>' + S.map(function (sr, j) { return '<div class="baris" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:' + (sr.warna || warna(j)) + '"></i>' + e(sr.nama) + ': <b style="display:inline;margin:0">' + e(fmtPenuh(sr.data[i], o.fmt)) + '</b></div>'; }).join('');
      tampilTip(w.tip, (kiri + band * i + band / 2) * (w.plot.clientWidth / L), atas + 4, html, w.plot.clientWidth);
    });
    svg.addEventListener('pointerleave', function () { sorot.innerHTML = ''; w.tip.classList.remove('tampil'); });
  };

  /* -------- garis / area --------  o = { label, seri:[{nama,data,warna}], fmt, tinggi, area } */
  G.garis = function (el, o) {
    if (!el) return; var w = siapWadah(el, o), L = w.lebar, H = o.tinggi || 240, n = o.label.length, S = o.seri;
    var semua = []; S.forEach(function (s) { s.data.forEach(function (v) { semua.push(Number(v) || 0); }); });
    var sk = skala(Math.min(0, Math.min.apply(null, semua)), Math.max.apply(null, semua.concat([1])), 4);
    var kiri = Math.max(34, String(fmtSingkat(sk.maks, o.fmt)).length * 7 + 12), atas = 10, bawah = 26, pw = L - kiri - 14, ph = H - atas - bawah;
    var x = function (i) { return kiri + (n === 1 ? pw / 2 : pw * i / (n - 1)); }, y = function (v) { return atas + ph - (v - sk.min) / (sk.maks - sk.min) * ph; };
    var s = '<svg viewBox="0 0 ' + L + ' ' + H + '" height="' + H + '" role="img" aria-label="' + e(o.judul || 'Grafik garis') + '"><g class="grid-g">';
    sk.tik.forEach(function (t) { s += '<line x1="' + kiri + '" x2="' + (L - 6) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>'; });
    s += '</g><g class="sumbu">';
    sk.tik.forEach(function (t) { s += '<text x="' + (kiri - 8) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + e(fmtSingkat(t, o.fmt)) + '</text>'; });
    var lompat = Math.ceil(n / Math.max(1, Math.floor(pw / 48)));
    o.label.forEach(function (l, i) { if (i % lompat === 0 || i === n - 1) s += '<text x="' + x(i) + '" y="' + (H - 7) + '" text-anchor="middle">' + e(l) + '</text>'; });
    s += '</g><line class="silang" x1="0" x2="0" y1="' + atas + '" y2="' + (atas + ph) + '" stroke="var(--border-kuat)" stroke-width="1" opacity="0"/><g class="garis-g">';
    S.forEach(function (sr, j) {
      var c = sr.warna || warna(j), d = sr.data.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(Number(v) || 0).toFixed(1); }).join('');
      if (o.area !== false) s += '<path d="' + d + 'L' + x(n - 1) + ',' + y(Math.max(0, sk.min)) + 'L' + x(0) + ',' + y(Math.max(0, sk.min)) + 'Z" fill="' + c + '" opacity=".1"/>';
      s += '<path class="garis garis-seri" d="' + d + '" stroke="' + c + '"/>';
      s += '<circle cx="' + x(n - 1) + '" cy="' + y(Number(sr.data[n - 1]) || 0) + '" r="4" fill="' + c + '" stroke="var(--surface-card)" stroke-width="2"/>';
    });
    s += '</g><g class="titik-g"></g><rect class="hit" x="' + kiri + '" y="' + atas + '" width="' + pw + '" height="' + ph + '" fill="transparent"/></svg>';
    w.plot.insertAdjacentHTML('afterbegin', s);
    var svg = w.plot.querySelector('svg'), silang = svg.querySelector('.silang'), tg = svg.querySelector('.titik-g');
    svg.addEventListener('pointermove', function (ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * (L / r.width), i = Math.max(0, Math.min(n - 1, Math.round((px - kiri) / (pw / Math.max(1, n - 1)))));
      silang.setAttribute('x1', x(i)); silang.setAttribute('x2', x(i)); silang.setAttribute('opacity', '1');
      tg.innerHTML = S.map(function (sr, j) { return '<circle cx="' + x(i) + '" cy="' + y(Number(sr.data[i]) || 0) + '" r="4.5" fill="' + (sr.warna || warna(j)) + '" stroke="var(--surface-card)" stroke-width="2"/>'; }).join('');
      var html = '<b>' + e((o.labelLengkap || o.label)[i]) + '</b>' + S.map(function (sr, j) { return '<div class="baris" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:' + (sr.warna || warna(j)) + '"></i>' + e(sr.nama) + ': <b style="display:inline;margin:0">' + e(fmtPenuh(sr.data[i], o.fmt)) + '</b></div>'; }).join('');
      tampilTip(w.tip, x(i) * (r.width / L), atas, html, r.width);
    });
    svg.addEventListener('pointerleave', function () { silang.setAttribute('opacity', '0'); tg.innerHTML = ''; w.tip.classList.remove('tampil'); });
    if (!MR.U.gerakDikurangi()) MR.qsa('path.garis-seri', svg).forEach(function (p) { try { var len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; requestAnimationFrame(function () { requestAnimationFrame(function () { p.style.transition = 'stroke-dashoffset 1s cubic-bezier(.16,1,.3,1)'; p.style.strokeDashoffset = '0'; }); }); } catch (x) { } });
  };

  /* -------- donat --------  o = { data:[{label,nilai}], fmt, tengah:{nilai,label} } */
  G.donat = function (el, o) {
    if (!el) return; el.classList.add('grafik');
    var data = o.data.filter(function (d) { return Number(d.nilai) > 0; }), tot = data.reduce(function (a, d) { return a + Number(d.nilai); }, 0) || 1;
    if (data.length > 5) { var lain = data.slice(4).reduce(function (a, d) { return a + Number(d.nilai); }, 0); data = data.slice(0, 4).concat([{ label: 'Lainnya', nilai: lain }]); }
    var R = 70, r = 50, cx = 80, cy = 80, a0 = -Math.PI / 2, s = '<svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="' + e(o.judul || 'Komposisi') + '">';
    data.forEach(function (d, i) {
      var sudut = Number(d.nilai) / tot * Math.PI * 2, celah = data.length > 1 ? 0.025 : 0, a1 = a0 + celah, a2 = a0 + sudut - celah, besar = a2 - a1 > Math.PI ? 1 : 0;
      if (data.length === 1) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((R + r) / 2) + '" fill="none" stroke="' + warna(0) + '" stroke-width="' + (R - r) + '"/>';
      else s += '<path data-i="' + i + '" d="M' + (cx + R * Math.cos(a1)) + ',' + (cy + R * Math.sin(a1)) + 'A' + R + ',' + R + ' 0 ' + besar + ' 1 ' + (cx + R * Math.cos(a2)) + ',' + (cy + R * Math.sin(a2)) + 'L' + (cx + r * Math.cos(a2)) + ',' + (cy + r * Math.sin(a2)) + 'A' + r + ',' + r + ' 0 ' + besar + ' 0 ' + (cx + r * Math.cos(a1)) + ',' + (cy + r * Math.sin(a1)) + 'Z" fill="' + warna(i) + '"/>';
      a0 += sudut;
    });
    if (o.tengah) s += '<text x="80" y="78" text-anchor="middle" style="font:700 20px var(--f-judul);fill:var(--teks)">' + e(o.tengah.nilai) + '</text><text x="80" y="96" text-anchor="middle" style="font:500 10.5px var(--f-isi);fill:var(--teks-2)">' + e(o.tengah.label) + '</text>';
    s += '</svg>';
    el.innerHTML = '<div class="baris" style="gap:22px;align-items:center;flex-wrap:wrap"><div style="flex:none">' + s + '</div><div class="tumpuk tumbuh" style="gap:9px;min-width:150px">' + data.map(function (d, i) {
      return '<div class="baris rata kecil" style="gap:10px"><span class="baris" style="gap:8px;min-width:0"><i style="width:9px;height:9px;border-radius:50%;background:' + warna(i) + ';flex:none"></i><span class="potong">' + e(d.label) + '</span></span><b class="num">' + e(fmtPenuh(d.nilai, o.fmt)) + ' <span class="redup" style="font-weight:500">· ' + A.angka(d.nilai / tot * 100) + '%</span></b></div>';
    }).join('') + '</div></div>';
  };

  /* -------- batang horizontal (peringkat kategori) -------- */
  G.hbatang = function (el, o) {
    if (!el) return; var maks = Math.max.apply(null, o.data.map(function (d) { return Number(d.nilai) || 0; }).concat([1]));
    el.innerHTML = '<div class="tumpuk" style="gap:12px">' + o.data.map(function (d, i) {
      return '<div class="tumpuk" style="gap:6px"><div class="baris rata kecil"><span class="potong">' + e(d.label) + '</span><b class="num">' + e(fmtPenuh(d.nilai, o.fmt)) + '</b></div><div class="batang" style="height:10px"><i data-persen="' + (Number(d.nilai) / maks * 100) + '" style="transform:scaleX(0);background:' + (o.warna || warna(0)) + '"></i></div></div>';
    }).join('') + '</div>';
    MR.pasangEfek(el);
  };

  /* -------- sparkline (string SVG) -------- */
  G.spark = function (arr, c) {
    arr = (arr || []).map(function (v) { return Number(v) || 0; }); if (arr.length < 2) return '';
    var w = 120, h = 34, mn = Math.min.apply(null, arr), mx = Math.max.apply(null, arr), rg = mx - mn || 1;
    var pts = arr.map(function (v, i) { return [i * (w - 6) / (arr.length - 1) + 3, h - 5 - (v - mn) / rg * (h - 12)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(''), col = c || 'var(--brand-orange)', last = pts[pts.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path d="' + d + 'L' + last[0] + ',' + h + 'L3,' + h + 'Z" fill="' + col + '" opacity=".12"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="3.5" fill="' + col + '" stroke="var(--surface-card)" stroke-width="2"/></svg>';
  };

  /* -------- tampilan tabel untuk grafik (aksesibilitas) -------- */
  G.tabelData = function (o) {
    return '<div class="tabel-wadah"><table class="tabel"><thead><tr><th>' + e(o.judulLabel || 'Periode') + '</th>' + o.seri.map(function (s) { return '<th class="angka">' + e(s.nama) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      o.label.map(function (l, i) { return '<tr><td>' + e((o.labelLengkap || o.label)[i]) + '</td>' + o.seri.map(function (s) { return '<td class="angka">' + e(fmtPenuh(s.data[i], o.fmt)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  /* -------- corong (sequential satu hue) -------- */
  G.corong = function (data) {
    var mx = Math.max.apply(null, data.map(function (d) { return d.nilai; }).concat([1])), n = data.length;
    return '<div class="funnel-b">' + data.map(function (d, i) {
      var t = n > 1 ? i / (n - 1) : 0, bg = 'color-mix(in srgb, var(--seri-1) ' + Math.round(100 - t * 62) + '%, var(--surface-card))';
      return '<span class="kecil redup">' + e(d.label) + '</span><div class="bar" title="' + e(d.label + ': ' + A.angka(d.nilai)) + '"><i data-persen="' + Math.max(2, d.nilai / mx * 100) + '" style="transform:scaleX(0);background:' + bg + '"></i></div><span class="nilai-f">' + A.angka(d.nilai) + '<span>' + A.angka(d.persen, 1) + '%</span></span>';
    }).join('') + '</div>';
  };
})(window, document);
