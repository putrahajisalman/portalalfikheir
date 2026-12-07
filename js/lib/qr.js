/* =====================================================================
 * QRLib — pembuat QR Code mandiri (tanpa pustaka luar)
 * Dipakai di backend (Lib.gs) dan frontend. Mode byte, level L/M/Q/H.
 * Keluaran: matriks boolean, SVG, atau PNG (array byte 0..255).
 * ===================================================================== */
var QRLib = (function () {
  'use strict';
  var ECC = {
    L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
  };
  var BLOK = {
    L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
  };
  var FORMAT = { L: 1, M: 0, Q: 3, H: 2 };

  function utf8(s) {
    s = String(s); var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) { c = 0x10000 + ((c - 0xD800) << 10) + (s.charCodeAt(++i) - 0xDC00); }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  function rawModul(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function jumlahData(v, l) { return Math.floor(rawModul(v) / 8) - ECC[l][v] * BLOK[l][v]; }
  function gfMul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 0xFF; }
  function rsPembagi(n) {
    var r = []; for (var i = 0; i < n - 1; i++) r.push(0); r.push(1);
    var akar = 1;
    for (i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) { r[j] = gfMul(r[j], akar); if (j + 1 < n) r[j] ^= r[j + 1]; }
      akar = gfMul(akar, 0x02);
    }
    return r;
  }
  function rsSisa(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= gfMul(c, f); });
    });
    return r;
  }
  function posisiAlign(v, size) {
    if (v === 1) return [];
    var n = Math.floor(v / 7) + 2, step = (v === 32) ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6];
    for (var p = size - 7; r.length < n; p -= step) r.splice(1, 0, p);
    return r;
  }

  function buat(teks, opsi) {
    opsi = opsi || {};
    var level = opsi.level || 'M', data = utf8(teks), versi = 0;
    for (var v = opsi.minVersi || 1; v <= 40; v++) {
      var bitCount = v < 10 ? 8 : 16;
      if (4 + bitCount + data.length * 8 <= jumlahData(v, level) * 8) { versi = v; break; }
    }
    if (!versi) throw new Error('Teks terlalu panjang untuk QR.');
    // ----- bit stream -----
    var bits = [];
    function tambah(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    tambah(4, 4); tambah(data.length, versi < 10 ? 8 : 16);
    data.forEach(function (b) { tambah(b, 8); });
    var kap = jumlahData(versi, level) * 8;
    tambah(0, Math.min(4, kap - bits.length));
    tambah(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < kap; pad ^= 0xEC ^ 0x11) tambah(pad, 8);
    var cw = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; cw.push(b); }
    // ----- ECC & interleave -----
    var nb = BLOK[level][versi], eccLen = ECC[level][versi], raw = Math.floor(rawModul(versi) / 8);
    var nPendek = nb - raw % nb, panjangPendek = Math.floor(raw / nb), div = rsPembagi(eccLen), blok = [], p = 0;
    for (i = 0; i < nb; i++) {
      var dl = panjangPendek - eccLen + (i < nPendek ? 0 : 1), dat = cw.slice(p, p + dl); p += dl;
      var ec = rsSisa(dat, div); if (i < nPendek) dat.push(0);
      blok.push(dat.concat(ec));
    }
    var akhir = [];
    for (i = 0; i < blok[0].length; i++) for (var j = 0; j < blok.length; j++) {
      if (i !== panjangPendek - eccLen || j >= nPendek) akhir.push(blok[j][i]);
    }
    // ----- matriks -----
    var size = versi * 4 + 17, m = [], fn = [];
    for (i = 0; i < size; i++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    function set(x, y, d) { m[y][x] = d; fn[y][x] = true; }
    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4);
      }
    });
    var al = posisiAlign(versi, size), na = al.length;
    for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) set(al[i] + dx2, al[j] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
    }
    function formatBits(mask) {
      var d = FORMAT[level] << 3 | mask, r = d;
      for (var q = 0; q < 10; q++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bt = ((d << 10) | r) ^ 0x5412;
      function g(n) { return ((bt >>> n) & 1) !== 0; }
      for (q = 0; q <= 5; q++) set(8, q, g(q));
      set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
      for (q = 9; q < 15; q++) set(14 - q, 8, g(q));
      for (q = 0; q < 8; q++) set(size - 1 - q, 8, g(q));
      for (q = 8; q < 15; q++) set(8, size - 15 + q, g(q));
      set(8, size - 8, true);
    }
    formatBits(0);
    if (versi >= 7) {
      var r = versi; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var vb = versi << 12 | r;
      for (i = 0; i < 18; i++) { var bit = ((vb >>> i) & 1) !== 0, a = size - 11 + i % 3, bb = Math.floor(i / 3); set(a, bb, bit); set(bb, a, bit); }
    }
    // data
    var idx = 0;
    for (var kanan = size - 1; kanan >= 1; kanan -= 2) {
      if (kanan === 6) kanan = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        var x = kanan - j, naik = ((kanan + 1) & 2) === 0, y = naik ? size - 1 - vert : vert;
        if (!fn[y][x] && idx < akhir.length * 8) { m[y][x] = ((akhir[idx >>> 3] >>> (7 - (idx & 7))) & 1) !== 0; idx++; }
      }
    }
    function maskFn(k, x, y) {
      switch (k) {
        case 0: return (x + y) % 2 === 0; case 1: return y % 2 === 0; case 2: return x % 3 === 0; case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; case 5: return x * y % 2 + x * y % 3 === 0;
        case 6: return (x * y % 2 + x * y % 3) % 2 === 0; default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
    }
    function terapkan(k) { for (var yy = 0; yy < size; yy++) for (var xx = 0; xx < size; xx++) if (!fn[yy][xx] && maskFn(k, xx, yy)) m[yy][xx] = !m[yy][xx]; }
    function skor() {
      var s = 0, yy, xx, run, gelap = 0;
      function baris(get) {
        for (var a = 0; a < size; a++) {
          run = 1; var str = '';
          for (var b = 0; b < size; b++) {
            var c = get(a, b); str += c ? '1' : '0';
            if (b > 0) { if (c === get(a, b - 1)) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; }
          }
          var re = /(?=(10111010000|00001011101))/g; while (re.exec(str)) { s += 40; re.lastIndex++; }
        }
      }
      baris(function (a, b) { return m[a][b]; }); baris(function (a, b) { return m[b][a]; });
      for (yy = 0; yy < size - 1; yy++) for (xx = 0; xx < size - 1; xx++) { var c0 = m[yy][xx]; if (c0 === m[yy][xx + 1] && c0 === m[yy + 1][xx] && c0 === m[yy + 1][xx + 1]) s += 3; }
      for (yy = 0; yy < size; yy++) for (xx = 0; xx < size; xx++) if (m[yy][xx]) gelap++;
      var total = size * size; s += (Math.ceil(Math.abs(gelap * 20 - total * 10) / total) - 1) * 10;
      return s;
    }
    var terbaik = 0, min = Infinity;
    for (var k2 = 0; k2 < 8; k2++) { terapkan(k2); formatBits(k2); var sc = skor(); if (sc < min) { min = sc; terbaik = k2; } terapkan(k2); }
    terapkan(terbaik); formatBits(terbaik);
    return { versi: versi, ukuran: size, modul: m };
  }

  function svg(teks, opsi) {
    opsi = opsi || {};
    var q = buat(teks, opsi), tepi = opsi.tepi == null ? 4 : opsi.tepi, n = q.ukuran + tepi * 2, d = '';
    for (var y = 0; y < q.ukuran; y++) for (var x = 0; x < q.ukuran; x++) if (q.modul[y][x]) d += 'M' + (x + tepi) + ' ' + (y + tepi) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges"' + (opsi.ukuranPx ? ' width="' + opsi.ukuranPx + '" height="' + opsi.ukuranPx + '"' : '') + '>' +
      '<rect width="100%" height="100%" fill="' + (opsi.latar || '#fff') + '"/><path d="' + d + '" fill="' + (opsi.warna || '#000') + '"/></svg>';
  }

  /* ---------- PNG 1-bit (deflate tersimpan, tanpa kompresi) ---------- */
  var CRC_T = null;
  function crc32(arr, awal, akhir) {
    if (!CRC_T) { CRC_T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T.push(c >>> 0); } }
    var crc = 0xFFFFFFFF;
    for (var i = awal || 0; i < (akhir == null ? arr.length : akhir); i++) crc = CRC_T[(crc ^ arr[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function u32(out, v) { out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); }
  function chunk(out, tipe, data) {
    u32(out, data.length); var mulai = out.length;
    for (var i = 0; i < 4; i++) out.push(tipe.charCodeAt(i));
    for (i = 0; i < data.length; i++) out.push(data[i]);
    u32(out, crc32(out, mulai, out.length));
  }
  function png(teks, opsi) {
    opsi = opsi || {};
    var q = buat(teks, opsi), tepi = opsi.tepi == null ? 4 : opsi.tepi, skala = opsi.skala || 8;
    var n = (q.ukuran + tepi * 2) * skala, perBaris = Math.ceil(n / 8), raw = [];
    for (var py = 0; py < n; py++) {
      raw.push(0);
      var my = Math.floor(py / skala) - tepi;
      for (var bx = 0; bx < perBaris; bx++) {
        var byte = 0;
        for (var bit = 0; bit < 8; bit++) {
          var px = bx * 8 + bit, mx = Math.floor(px / skala) - tepi, gelap = px < n && my >= 0 && my < q.ukuran && mx >= 0 && mx < q.ukuran && q.modul[my][mx];
          byte = (byte << 1) | (gelap ? 0 : 1);
        }
        raw.push(byte);
      }
    }
    var z = [0x78, 0x01], pos = 0;
    while (pos < raw.length) {
      var len = Math.min(65535, raw.length - pos), final = pos + len >= raw.length ? 1 : 0;
      z.push(final, len & 255, len >>> 8, (~len) & 255, ((~len) >>> 8) & 255);
      for (var i = 0; i < len; i++) z.push(raw[pos + i]);
      pos += len;
    }
    var s1 = 1, s2 = 0;
    for (i = 0; i < raw.length; i++) { s1 = (s1 + raw[i]) % 65521; s2 = (s2 + s1) % 65521; }
    u32(z, ((s2 << 16) | s1) >>> 0);
    var out = [137, 80, 78, 71, 13, 10, 26, 10], ihdr = [];
    u32(ihdr, n); u32(ihdr, n); ihdr.push(1, 0, 0, 0, 0);
    chunk(out, 'IHDR', ihdr); chunk(out, 'IDAT', z); chunk(out, 'IEND', []);
    return out;
  }
  return { buat: buat, svg: svg, png: png, utf8: utf8, crc32: crc32 };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = QRLib;
