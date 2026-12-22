/* Alfi Kheir Property — backend Mode Demo v1.3.3 (DIBANGUN OTOMATIS oleh tools/build-demo.js dari backend/*.gs — jangan diedit manual) */
window.AKP_BACKEND = function (G) {
"use strict";
var SpreadsheetApp = G.SpreadsheetApp; var DriveApp = G.DriveApp; var DocumentApp = G.DocumentApp; var CacheService = G.CacheService; var PropertiesService = G.PropertiesService; var LockService = G.LockService; var Utilities = G.Utilities; var ContentService = G.ContentService; var MailApp = G.MailApp; var UrlFetchApp = G.UrlFetchApp; var ScriptApp = G.ScriptApp; var Session = G.Session; var Logger = G.Logger; var console = G.console; var HtmlService = G.HtmlService;
var __AKP_DEMO__ = true;
/* ==== Lib.gs ==== */
/* Lib.gs — DIBANGUN OTOMATIS dari frontend/js/lib/qr.js & xlsx.js (jangan edit manual) */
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
/* =====================================================================
 * XlsxLib — penulis berkas Excel .xlsx minimal (tanpa pustaka luar)
 * Dipakai backend (laporan server) & frontend (Mode Demo).
 * buku = { lembar: [{ nama, kop:[baris teks], kolom:[{judul, lebar, tipe:'teks'|'angka'|'rupiah'|'persen'}], baris:[[...]], total:[...] }] }
 * Hasil: array byte 0..255 (zip tanpa kompresi).
 * ===================================================================== */
var XlsxLib = (function () {
  'use strict';
  function utf8(s) {
    s = String(s); var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) c = 0x10000 + ((c - 0xD800) << 10) + (s.charCodeAt(++i) - 0xDC00);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  var CRC_T = null;
  function crc32(a) {
    if (!CRC_T) { CRC_T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC_T.push(c >>> 0); } }
    var crc = 0xFFFFFFFF; for (var i = 0; i < a.length; i++) crc = CRC_T[(crc ^ a[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function kol(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function zip(berkas) {
    var out = [], pusat = [], offset = 0;
    function u16(a, v) { a.push(v & 255, (v >>> 8) & 255); }
    function u32(a, v) { a.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255); }
    berkas.forEach(function (f) {
      var nama = utf8(f.nama), data = utf8(f.isi), crc = crc32(data), h = [];
      u32(h, 0x04034b50); u16(h, 20); u16(h, 0x0800); u16(h, 0); u16(h, 0); u16(h, 0x5A21);
      u32(h, crc); u32(h, data.length); u32(h, data.length); u16(h, nama.length); u16(h, 0);
      var c = [];
      u32(c, 0x02014b50); u16(c, 20); u16(c, 20); u16(c, 0x0800); u16(c, 0); u16(c, 0); u16(c, 0x5A21);
      u32(c, crc); u32(c, data.length); u32(c, data.length); u16(c, nama.length); u16(c, 0); u16(c, 0); u16(c, 0); u16(c, 0); u32(c, 0); u32(c, offset);
      Array.prototype.push.apply(c, nama); pusat.push(c);
      var semua = h.concat(nama);
      for (var i = 0; i < semua.length; i++) out.push(semua[i]);
      for (i = 0; i < data.length; i++) out.push(data[i]);
      offset += semua.length + data.length;
    });
    var mulaiPusat = offset, panjangPusat = 0;
    pusat.forEach(function (c) { for (var i = 0; i < c.length; i++) out.push(c[i]); panjangPusat += c.length; });
    var e = []; u32(e, 0x06054b50); u16(e, 0); u16(e, 0); u16(e, berkas.length); u16(e, berkas.length); u32(e, panjangPusat); u32(e, mulaiPusat); u16(e, 0);
    for (var i = 0; i < e.length; i++) out.push(e[i]);
    return out;
  }
  // gaya: 0 biasa,1 kepala,2 angka,3 judul,4 sub,5 rupiah,6 persen,7 total-teks,8 total-angka,9 teks-bungkus
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;Rp&quot;\\ #,##0"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts>' +
    '<fonts count="5"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><color rgb="FF16181D"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FFE50113"/><name val="Arial"/></font><font><i/><sz val="9"/><color rgb="FF6B7280"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6F2FB"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE6E6E7"/></left><right style="thin"><color rgb="FFE6E6E7"/></right><top style="thin"><color rgb="FFE6E6E7"/></top><bottom style="thin"><color rgb="FFE6E6E7"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>' +
    '<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
    '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="164" fontId="4" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment vertical="top" wrapText="1"/></xf>' +
    '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  function sel(ref, v, gaya, tipe) {
    if (v === null || v === undefined || v === '') return '<c r="' + ref + '" s="' + gaya + '"/>';
    if (tipe !== 'teks' && typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '" s="' + gaya + '"><v>' + v + '</v></c>';
    return '<c r="' + ref + '" s="' + gaya + '" t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
  }
  function lembarXml(l) {
    var kolom = l.kolom || [], baris = [], gabung = [], r = 0, lebarKol = kolom.length || 1;
    (l.kop || []).forEach(function (t, i) {
      r++; baris.push('<row r="' + r + '">' + sel('A' + r, t, i === 0 ? 3 : 4, 'teks') + '</row>');
      if (lebarKol > 1) gabung.push('A' + r + ':' + kol(lebarKol - 1) + r);
    });
    if ((l.kop || []).length) r++;
    var barisKepala = 0;
    if (kolom.length) {
      r++; barisKepala = r;
      baris.push('<row r="' + r + '" ht="22" customHeight="1">' + kolom.map(function (k, i) { return sel(kol(i) + r, k.judul, 1, 'teks'); }).join('') + '</row>');
    }
    function gayaKol(k, total) {
      var t = (k && k.tipe) || 'teks';
      if (total) return t === 'rupiah' || t === 'angka' ? 8 : 7;
      return t === 'angka' ? 2 : t === 'rupiah' ? 5 : t === 'persen' ? 6 : t === 'panjang' ? 9 : 0;
    }
    (l.baris || []).forEach(function (row) {
      r++; baris.push('<row r="' + r + '">' + row.map(function (v, i) {
        var k = kolom[i] || {}, t = k.tipe || 'teks';
        if ((t === 'angka' || t === 'rupiah' || t === 'persen') && v !== '' && v != null && !isNaN(Number(v))) v = Number(v);
        return sel(kol(i) + r, v, gayaKol(k), t === 'panjang' ? 'teks' : t);
      }).join('') + '</row>');
    });
    if (l.total) {
      r++; baris.push('<row r="' + r + '">' + l.total.map(function (v, i) {
        var k = kolom[i] || {}; if (k.tipe === 'rupiah' || k.tipe === 'angka') v = v === '' || v == null ? '' : Number(v);
        return sel(kol(i) + r, v, gayaKol(k, true), k.tipe);
      }).join('') + '</row>');
    }
    if ((l.catatan || []).length) r++;
    (l.catatan || []).forEach(function (t) { r++; baris.push('<row r="' + r + '">' + sel('A' + r, t, 4, 'teks') + '</row>'); });
    var cols = kolom.length ? '<cols>' + kolom.map(function (k, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (k.lebar || 16) + '" customWidth="1"/>'; }).join('') + '</cols>' : '';
    var beku = barisKepala ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="' + barisKepala + '" topLeftCell="A' + (barisKepala + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      beku + '<sheetFormatPr defaultRowHeight="15"/>' + cols + '<sheetData>' + baris.join('') + '</sheetData>' +
      (gabung.length ? '<mergeCells count="' + gabung.length + '">' + gabung.map(function (g) { return '<mergeCell ref="' + g + '"/>'; }).join('') + '</mergeCells>' : '') +
      '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
  }
  function buat(buku) {
    var lembar = buku.lembar || [];
    var namaAman = lembar.map(function (l, i) { return String(l.nama || ('Lembar' + (i + 1))).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31); });
    var berkas = [
      { nama: '[Content_Types].xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        lembar.map(function (l, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { nama: '_rels/.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { nama: 'xl/workbook.xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        namaAman.map(function (n, i) { return '<sheet name="' + esc(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { nama: 'xl/_rels/workbook.xml.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        lembar.map(function (l, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (lembar.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { nama: 'xl/styles.xml', isi: STYLES }
    ];
    lembar.forEach(function (l, i) { berkas.push({ nama: 'xl/worksheets/sheet' + (i + 1) + '.xml', isi: lembarXml(l) }); });
    return zip(berkas);
  }
  return { buat: buat, kol: kol };
})();

;
/* ==== Kode.gs ==== */
/* =====================================================================
 * ALFI KHEIR PROPERTY — Backend REST API (Google Apps Script)
 * Kode.gs : konfigurasi, skema, DB, cache, keamanan, audit, router
 * Frontend: GitHub Pages (fetch POST text/plain). Tidak memakai HtmlService.
 * Semua rahasia di Script Properties. Tidak ada ID/token di kode ini.
 * ===================================================================== */
var APP_VERSION = '1.3.3';
var SCHEMA_VERSION = 1;
var TZ = 'Asia/Jakarta';

/* ---------------------------------------------------------------------
 * SKEMA — 5 spreadsheet: INTI, KONSUMEN, BANGUN, KEUANGAN, LOG
 * Tipe kolom: tanpa akhiran = teks, ':n' angka, ':j' JSON
 * ------------------------------------------------------------------- */
var SCHEMA = {
  // ===== INTI =====
  Pengguna: { db: 'INTI', pk: 'ID', awalan: 'USR', cols: ['ID', 'Username', 'Nama', 'WhatsApp', 'Email', 'Peran', 'PinHash', 'PinSalt', 'WajibGantiPin', 'Aktif', 'LingkupData', 'MarketingID', 'LokasiProyek:j', 'GagalPin:n', 'TerkunciSampai', 'LoginTerakhir', 'Foto', 'Dibuat', 'Diperbarui', 'Arsip', 'ArsipAlasan'] },
  Peran_Izin: { db: 'INTI', pk: 'Peran', cols: ['Peran', 'Label', 'Izin:j', 'Sistem', 'Diperbarui'] },
  Pengaturan: { db: 'INTI', pk: 'Kunci', cols: ['Kunci', 'Nilai', 'Kelompok', 'Diperbarui', 'Oleh'] },
  Aturan_Bisnis: { db: 'INTI', pk: 'ID', awalan: 'ATR', cols: ['ID', 'Kode', 'Nilai:j', 'Versi:n', 'BerlakuMulai', 'Dibuat', 'Oleh', 'Alasan'] },
  Master_Data: { db: 'INTI', pk: 'ID', awalan: 'MD', cols: ['ID', 'Kelompok', 'Kode', 'Nama', 'Urut:n', 'Data:j', 'Aktif'] },
  Aset_Aplikasi: { db: 'INTI', pk: 'ID', awalan: 'AST', cols: ['ID', 'Jenis', 'Versi:n', 'FileID', 'Mime', 'Ukuran:n', 'Aktif', 'Dibuat', 'Oleh'] },
  Hari_Libur: { db: 'INTI', pk: 'ID', awalan: 'LBR', cols: ['ID', 'Tanggal', 'Nama', 'Aktif'] },
  Proyek: { db: 'INTI', pk: 'ID', awalan: 'PRY', cols: ['ID', 'Kode', 'Nama', 'Lokasi', 'Tipe', 'LuasLahan:n', 'JumlahKavling:n', 'JumlahSubsidi:n', 'JumlahKomersial:n', 'HargaTipe:j', 'RAB:n', 'Lat:n', 'Lng:n', 'RadiusM:n', 'Foto', 'FolderID', 'Aktif', 'Dibuat', 'Arsip', 'ArsipAlasan'] },
  Tahap_Proyek: { db: 'INTI', pk: 'ID', awalan: 'THP', cols: ['ID', 'ProyekID', 'Kode', 'Nama', 'Urut:n', 'Aktif', 'Arsip'] },
  Unit: { db: 'INTI', pk: 'Kode', cols: ['Kode', 'ProyekID', 'TahapID', 'Blok', 'Nomor', 'Tipe', 'Segmen', 'LuasTanah:n', 'LuasBangunan:n', 'HargaStandar:n', 'StatusJual', 'StatusBangun', 'StatusKhusus', 'VersiTahap:n', 'PengawasID', 'TargetSelesai', 'MulaiBangun', 'Progres:n', 'Hook', 'Catatan', 'Foto', 'FolderID', 'DataHistoris', 'BatchID', 'Arsip', 'ArsipAlasan', 'Diperbarui'] },
  Master_Marketing: { db: 'INTI', pk: 'ID', awalan: 'MKT', cols: ['ID', 'Nama', 'Tipe', 'WhatsApp', 'PenggunaID', 'Foto', 'Aktif', 'Dibuat'] },
  Permintaan_Koreksi: { db: 'INTI', pk: 'ID', awalan: 'KRK', cols: ['ID', 'Jenis', 'Entitas', 'EntitasID', 'Ringkasan', 'Data:j', 'NilaiLama', 'NilaiBaru', 'Alasan', 'Pengaju', 'PengajuNama', 'Status', 'Penyetuju', 'PenyetujuNama', 'Catatan', 'Dibuat', 'Diputuskan'] },
  Notifikasi: { db: 'INTI', pk: 'ID', awalan: 'NTF', cache: false, cols: ['ID', 'Untuk', 'Judul', 'Pesan', 'Link', 'Jenis', 'Dibaca', 'Waktu'] },
  Batch_Impor: { db: 'INTI', pk: 'ID', awalan: 'IMP', cols: ['ID', 'Sumber', 'Jenis', 'Jumlah:n', 'Ringkasan:j', 'Status', 'Oleh', 'Waktu', 'Dibatalkan'] },
  DE_Template: { db: 'INTI', pk: 'ID', awalan: 'TPL', cols: ['ID', 'Kode', 'Nama', 'Modul', 'Engine', 'FileID', 'Bidang:j', 'SlotTtd:j', 'FormatNomor', 'Keluaran', 'Versi:n', 'Aktif', 'Diperbarui'] },
  DE_Template_Versi: { db: 'INTI', pk: 'ID', awalan: 'TPV', cols: ['ID', 'TemplateID', 'Versi:n', 'FileIDSalinan', 'Bidang:j', 'SlotTtd:j', 'Dibuat', 'Oleh'] },
  DE_Pejabat: { db: 'INTI', pk: 'ID', awalan: 'PJB', cols: ['ID', 'PenggunaID', 'Nama', 'Gelar', 'NIP', 'Jabatan', 'SpesimenID', 'StempelID', 'Mulai', 'Selesai', 'Aktif'] },
  DE_Dokumen: { db: 'INTI', pk: 'ID', awalan: 'DOK', cols: ['ID', 'TemplateID', 'Kode', 'Versi:n', 'Nomor', 'Status', 'TransaksiID', 'KonsumenID', 'Data:j', 'Penandatangan:j', 'KodeVerifikasi', 'Sig', 'HashPdf', 'Berkas:j', 'Dibuat', 'DibuatOleh', 'DibuatNama', 'Terbit', 'Ditarik', 'AlasanTarik'] },
  DE_Persetujuan: { db: 'INTI', pk: 'ID', awalan: 'DEP', cols: ['ID', 'DokumenID', 'Slot:n', 'PejabatID', 'Status', 'Catatan', 'Metode', 'Waktu', 'Oleh'] },
  DE_Nomor: { db: 'INTI', pk: 'ID', cols: ['ID', 'Kode', 'Tahun', 'Urut:n'] },
  Absensi: { db: 'INTI', pk: 'ID', awalan: 'ABS', cols: ['ID', 'UserID', 'Nama', 'Peran', 'Tanggal', 'Masuk', 'Pulang', 'LokasiMasuk', 'LokasiPulang', 'FotoMasuk', 'FotoPulang', 'HashMasuk', 'HashPulang', 'LatM:n', 'LngM:n', 'JarakM:n', 'LatP:n', 'LngP:n', 'JarakP:n', 'LuarMasuk', 'LuarPulang', 'Status', 'TelatMenit:n', 'KerjaMenit:n', 'Catatan', 'Dibuat', 'WajahM', 'SkorM:n', 'WajahP', 'SkorP:n', 'HashWajahM', 'HashWajahP'] },
  /* sidik wajah (data biometrik): tidak di-cache, tidak pernah dikirim ke frontend */
  Wajah: { db: 'INTI', pk: 'ID', awalan: 'WJH', cache: false, cols: ['ID', 'UserID', 'Nama', 'Status', 'Deskriptor:j', 'Panjang:n', 'Model', 'FotoID', 'Setuju', 'Dikecualikan', 'KecualiAlasan', 'Dibuat', 'Diperbarui', 'Oleh'] },
  Lokasi_Absen: { db: 'INTI', pk: 'ID', awalan: 'LOK', cols: ['ID', 'Nama', 'Jenis', 'Lat:n', 'Lng:n', 'RadiusM:n', 'Aktif'] },
  Cuti: { db: 'INTI', pk: 'ID', awalan: 'CTI', cols: ['ID', 'UserID', 'Nama', 'Jenis', 'Dari', 'Sampai', 'Hari:n', 'Alasan', 'LampiranID', 'Status', 'Pemutus', 'PemutusNama', 'Catatan', 'Dibuat', 'Diputuskan'] },
  // ===== KONSUMEN =====
  Konsumen: { db: 'KONSUMEN', pk: 'ID', awalan: 'KSM', cols: ['ID', 'NoReg', 'Nama', 'WhatsApp', 'NIKHash', 'NIKMask', 'NIKEnc', 'Alamat', 'Pekerjaan', 'Penghasilan:n', 'StatusNikah', 'Sumber', 'MarketingID', 'TglMasuk', 'FolderID', 'DataHistoris', 'BatchID', 'Catatan', 'Dibuat', 'DibuatOleh', 'Diperbarui', 'Arsip', 'ArsipAlasan'] },
  Pasangan_Konsumen: { db: 'KONSUMEN', pk: 'ID', awalan: 'PSG', cols: ['ID', 'KonsumenID', 'Nama', 'WhatsApp', 'NIKHash', 'NIKMask', 'NIKEnc', 'Pekerjaan', 'Penghasilan:n'] },
  Transaksi_Unit: { db: 'KONSUMEN', pk: 'ID', awalan: 'TRU', cols: ['ID', 'KonsumenID', 'UnitKode', 'Jalur', 'Bank', 'HargaDeal:n', 'Plafon:n', 'DP:n', 'Siklus:n', 'StatusNo:n', 'TglStatus', 'Aktif', 'Lunas', 'Menunggu', 'MenungguMulai', 'MenungguSampai', 'PerkiraanAkad', 'DanaAkadSiap', 'MarketingID', 'DataHistoris', 'BatchID', 'Dibuat', 'Diperbarui', 'Batal', 'TglBatal', 'AlasanBatal'] },
  Riwayat_Status: { db: 'KONSUMEN', pk: 'ID', awalan: 'RWS', cols: ['ID', 'TransaksiID', 'KonsumenID', 'StatusNo:n', 'Siklus:n', 'Arah', 'TglKejadian', 'TglCatat', 'Oleh', 'OlehNama', 'Catatan', 'Kendala', 'BuktiID', 'Selisih:n', 'Ekstra:j'] },
  Dokumen_Konsumen: { db: 'KONSUMEN', pk: 'ID', awalan: 'DKS', cols: ['ID', 'KonsumenID', 'TransaksiID', 'Jenis', 'Versi:n', 'FileID', 'NamaFile', 'Mime', 'Ukuran:n', 'Status', 'Pemeriksa', 'PemeriksaNama', 'TglPeriksa', 'Catatan', 'Diunggah', 'DiunggahOleh', 'DiunggahNama', 'Arsip'] },
  Log_Akses_Dokumen: { db: 'KONSUMEN', pk: 'ID', awalan: 'LAD', cache: false, cols: ['ID', 'Waktu', 'UserID', 'Nama', 'Peran', 'DokumenID', 'Jenis', 'KonsumenID', 'Aksi', 'Hasil'] },
  CRM_Kontak: { db: 'KONSUMEN', pk: 'KontakID', awalan: 'KTK', cols: ['KontakID', 'Nama', 'Email', 'NoWA', 'Segmen', 'Sumber', 'RefID', 'Tag', 'StatusWA', 'CekWAAt', 'EmailValid', 'OptOut', 'Catatan', 'JumlahPesan:n', 'TerakhirDihubungi', 'Info:j', 'DibuatPada', 'DiperbaruiPada'] },
  CRM_Interaksi: { db: 'KONSUMEN', pk: 'InteraksiID', awalan: 'INT', cols: ['InteraksiID', 'KontakID', 'Kanal', 'Arah', 'Ringkasan', 'RefID', 'Oleh', 'Tanggal'] },
  // ===== BANGUN =====
  Templat_Tahap: { db: 'BANGUN', pk: 'ID', awalan: 'TTH', cols: ['ID', 'Versi:n', 'Urut:n', 'Nama', 'Bobot:n', 'Lingkup', 'BerlakuMulai', 'Aktif'] },
  Progres_Fisik: { db: 'BANGUN', pk: 'ID', awalan: 'PRG', cols: ['ID', 'UnitKode', 'Versi:n', 'Urut:n', 'Nama', 'Bobot:n', 'Status', 'Pengaju', 'PengajuNama', 'TglAjukan', 'Catatan', 'Verifikator', 'VerifikatorNama', 'TglVerifikasi', 'AlasanTolak', 'JumlahFoto:n', 'Historis'] },
  Foto_Progres: { db: 'BANGUN', pk: 'ID', awalan: 'FTP', cols: ['ID', 'UnitKode', 'ProgresID', 'Urut:n', 'FileID', 'Hash', 'Lat:n', 'Lng:n', 'JarakM:n', 'LuarRadius', 'Oleh', 'OlehNama', 'Waktu', 'Versi:n', 'Aktif'] },
  Templat_QC: { db: 'BANGUN', pk: 'ID', awalan: 'TQC', cols: ['ID', 'Versi:n', 'ProyekID', 'Urut:n', 'Butir', 'Keterangan', 'Aktif'] },
  QC_Unit: { db: 'BANGUN', pk: 'ID', awalan: 'QCU', cols: ['ID', 'UnitKode', 'Versi:n', 'Urut:n', 'Butir', 'Hasil', 'Pemeriksa', 'PemeriksaNama', 'Waktu', 'Catatan', 'FotoID'] },
  Laporan_Harian: { db: 'BANGUN', pk: 'ID', awalan: 'LHR', cols: ['ID', 'Tanggal', 'ProyekID', 'UnitKode', 'TenagaKerja:n', 'Material:j', 'Estimasi:n', 'Realisasi:n', 'Target', 'TglSelesai', 'Catatan', 'FotoID', 'Oleh', 'OlehNama', 'Dibuat', 'Selisih'] },
  // ===== KEUANGAN =====
  Transaksi_Keuangan: { db: 'KEUANGAN', pk: 'ID', awalan: 'TRK', cols: ['ID', 'Nomor', 'Tanggal', 'Jenis', 'Kategori', 'ProyekID', 'UnitKode', 'KonsumenID', 'TransaksiUnitID', 'Nominal:n', 'Keterangan', 'BuktiID', 'Status', 'Pengaju', 'PengajuNama', 'Persetujuan:j', 'TingkatPerlu:n', 'Rujukan', 'Alasan', 'Sumber', 'Bulan', 'Dibuat', 'Diperbarui'] },
  Tagihan_Konsumen: { db: 'KEUANGAN', pk: 'ID', awalan: 'TGH', cols: ['ID', 'TransaksiUnitID', 'KonsumenID', 'Jenis', 'Ke:n', 'Nominal:n', 'JatuhTempo', 'Dibayar:n', 'Status', 'Dibuat'] },
  Anggaran_Proyek: { db: 'KEUANGAN', pk: 'ID', awalan: 'ANG', cols: ['ID', 'ProyekID', 'Kategori', 'Tahun', 'Nominal:n'] },
  Permintaan_Material: { db: 'KEUANGAN', pk: 'ID', awalan: 'PMT', cols: ['ID', 'Nomor', 'Tanggal', 'ProyekID', 'Lokasi', 'UnitKode', 'Item', 'Jumlah:n', 'Satuan', 'HargaSatuan:n', 'Estimasi:n', 'Keperluan', 'Pengaju', 'PengajuNama', 'Status', 'Penyetuju', 'PenyetujuNama', 'TglSetuju', 'Catatan', 'Selisih'] },
  Pembelian_Material: { db: 'KEUANGAN', pk: 'ID', awalan: 'PBM', cols: ['ID', 'PermintaanID', 'Supplier', 'Tanggal', 'Total:n', 'NotaID', 'Pembeli', 'PembeliNama', 'FotoTerimaID', 'Penerima', 'PenerimaNama', 'TglTerima', 'TrxID', 'Status'] },
  Tutup_Buku: { db: 'KEUANGAN', pk: 'ID', cols: ['ID', 'Bulan', 'Status', 'Oleh', 'OlehNama', 'Waktu', 'Ringkasan:j'] },
  // ===== LOG =====
  Audit_Log: { db: 'LOG', pk: 'ID', awalan: 'AUD', cache: false, cols: ['ID', 'Waktu', 'UserID', 'Nama', 'Peran', 'Aksi', 'Entitas', 'EntitasID', 'Lama', 'Baru', 'Alasan', 'Prev', 'Hash'] },
  Log_Laporan: { db: 'LOG', pk: 'ID', awalan: 'LLP', cache: false, cols: ['ID', 'Nomor', 'Jenis', 'Periode', 'Format', 'Baris:n', 'Oleh', 'OlehNama', 'Waktu'] },
  AntrianNotif: { db: 'LOG', pk: 'AntrianID', awalan: 'ANT', cache: false, cols: ['AntrianID', 'Kanal', 'Tujuan', 'NamaPenerima', 'Subjek', 'Pesan', 'Event', 'RefID', 'BlastID', 'Status', 'Percobaan:n', 'Respon', 'DibuatPada', 'DikirimPada'] },
  BlastWA: { db: 'LOG', pk: 'BlastID', awalan: 'BLW', cols: ['BlastID', 'Judul', 'Pesan', 'Sasaran', 'Total:n', 'Terkirim:n', 'Gagal:n', 'UkuranBatch:n', 'JedaDetik', 'Status', 'DibuatOleh', 'Tanggal', 'SelesaiPada'] }
};
var DB_GRUP = ['INTI', 'KONSUMEN', 'BANGUN', 'KEUANGAN', 'LOG'];
var DB_NAMA = { INTI: 'Inti & Pengaturan', KONSUMEN: 'Konsumen & KPR', BANGUN: 'Pembangunan', KEUANGAN: 'Keuangan & Pembelian', LOG: 'Log & Audit' };

/* ---------------------------------------------------------------------
 * SCRIPT PROPERTIES — satu pintu (gas-rahasia-script-properties)
 * ------------------------------------------------------------------- */
var _PROPS = null, _PROP_MEMO = null;
function PROPS_() { if (!_PROPS) _PROPS = PropertiesService.getScriptProperties(); return _PROPS; }
function prop_(k, d) {
  if (!_PROP_MEMO) _PROP_MEMO = PROPS_().getProperties();
  var v = _PROP_MEMO[k];
  return v === undefined || v === null || v === '' ? (d === undefined ? '' : d) : v;
}
function setProp_(k, v) { PROPS_().setProperty(k, String(v)); if (_PROP_MEMO) _PROP_MEMO[k] = String(v); }
function setProps_(o) { PROPS_().setProperties(o); if (_PROP_MEMO) Object.keys(o).forEach(function (k) { _PROP_MEMO[k] = String(o[k]); }); }
function delProp_(k) { PROPS_().deleteProperty(k); if (_PROP_MEMO) delete _PROP_MEMO[k]; }
function segarProp_() { _PROP_MEMO = PROPS_().getProperties(); }

/* ---------------------------------------------------------------------
 * KRIPTO & RAHASIA
 * ------------------------------------------------------------------- */
function hex_(bytes) { return bytes.map(function (b) { return ((b + 256) % 256).toString(16); }).map(function (s) { return s.length < 2 ? '0' + s : s; }).join(''); }
function sha256Hex_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function sha256BytesHex_(bytes) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes)); }
function hmacHex_(s, k) { return hex_(Utilities.computeHmacSha256Signature(s, k)); }
function acak_(n, huruf) {
  huruf = huruf || 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  var s = '';
  while (s.length < n) {
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now())
      .forEach(function (b) { if (s.length < n) s += huruf[((b & 0xff) % huruf.length)]; });
  }
  return s;
}
function pinAcak_() { return acak_(6, '0123456789'); }
function hashPin_(pin, salt) {
  var h = String(pin);
  for (var i = 0; i < 300; i++) h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(h + salt, salt));
  return h;
}
function samaAman_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function samarkan_(v) { v = String(v || ''); return !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); }
function secret_() { var s = prop_('SESSION_SECRET'); if (!s) { s = acak_(64); setProp_('SESSION_SECRET', s); } return s; }
function kunciNik_() { var s = prop_('NIK_KEY'); if (!s) { s = acak_(64); setProp_('NIK_KEY', s); } return s; }
/* Enkripsi HMAC-CTR untuk NIK (kunci di Script Properties) */
function enkripsi_(teks) {
  if (!teks) return '';
  var k = kunciNik_(), nonce = acak_(16), plain = Utilities.newBlob(String(teks)).getBytes(), out = [], blok = 0, ks = [];
  for (var i = 0; i < plain.length; i++) {
    if (i % 32 === 0) ks = Utilities.computeHmacSha256Signature(nonce + ':' + (blok++), k);
    out.push(((plain[i] ^ ks[i % 32]) << 24) >> 24);
  }
  var c = Utilities.base64EncodeWebSafe(out);
  return 'v1.' + nonce + '.' + c + '.' + hmacHex_(nonce + c, k).slice(0, 16);
}
function dekripsi_(enc) {
  if (!enc) return '';
  var p = String(enc).split('.'); if (p.length !== 4) return '';
  var k = kunciNik_();
  if (!samaAman_(hmacHex_(p[1] + p[2], k).slice(0, 16), p[3])) throw galat_('Data terenkripsi rusak atau dimanipulasi.', 'INTEGRITAS');
  var c = Utilities.base64DecodeWebSafe(p[2]), out = [], blok = 0, ks = [];
  for (var i = 0; i < c.length; i++) {
    if (i % 32 === 0) ks = Utilities.computeHmacSha256Signature(p[1] + ':' + (blok++), k);
    out.push(((c[i] ^ ks[i % 32]) << 24) >> 24);
  }
  return Utilities.newBlob(out).getDataAsString();
}
function hashNik_(nik) { return nik ? hmacHex_(String(nik).replace(/\D/g, ''), kunciNik_()) : ''; }
function maskNik_(nik) { nik = String(nik || '').replace(/\D/g, ''); return nik ? nik.slice(0, 4) + new Array(Math.max(0, nik.length - 3)).join('*') : ''; }

/* Redaksi untuk log/audit */
var POLA_RAHASIA = /(token|password|sandi|secret|rahasia|kredensial|api[_-]?key|hash|salt|authorization|otp|pin|b64|nik$)/i;
function redaksi_(o, d) {
  d = d || 0;
  if (o === null || typeof o !== 'object' || d > 4) return o;
  if (Array.isArray(o)) return o.slice(0, 20).map(function (x) { return redaksi_(x, d + 1); });
  var out = {};
  Object.keys(o).forEach(function (k) { out[k] = POLA_RAHASIA.test(k) ? '[DISAMARKAN]' : redaksi_(o[k], d + 1); });
  return out;
}

/* ---------------------------------------------------------------------
 * UTIL UMUM
 * ------------------------------------------------------------------- */
function galat_(pesan, kode, fields) { var e = new Error(pesan); e.kode = kode || 'GAGAL'; e.fields = fields || null; e.app = true; return e; }
function ok_(data, pesan) { return { success: true, data: data === undefined ? null : data, message: pesan || '' }; }
function nowIso_() { return new Date().toISOString(); }
function hariIni_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function tglWib_(d) { return Utilities.formatDate(d instanceof Date ? d : new Date(d), TZ, 'yyyy-MM-dd'); }
function jamWib_(d) { return Utilities.formatDate(d ? (d instanceof Date ? d : new Date(d)) : new Date(), TZ, 'dd MMM yyyy, HH:mm') + ' WIB'; }
function tglValid_(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(new Date(s + 'T00:00:00Z').getTime()); }
function tglUtc_(s) { return Date.parse(String(s).slice(0, 10) + 'T00:00:00Z'); }
function selisihHari_(a, b) { return Math.round((tglUtc_(b) - tglUtc_(a)) / 86400000); }
function tambahHari_(t, n) { return new Date(tglUtc_(t) + n * 86400000).toISOString().slice(0, 10); }
function bulanDari_(t) { return String(t || '').slice(0, 7); }
var BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
function tglIndo_(t) { if (!t) return '-'; var p = String(t).slice(0, 10).split('-'); return Number(p[2]) + ' ' + BULAN_ID[Number(p[1]) - 1] + ' ' + p[0]; }
function rupiah_(n) { n = Math.round(Number(n) || 0); var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-' : '') + 'Rp' + s; }
function angkaId_(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function str_(v) { return v === null || v === undefined ? '' : String(v).trim(); }
function num_(v) { var n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }
function hp08_(v) {
  var s = String(v == null ? '' : v).trim().replace(/\.0+$/, '').replace(/[^0-9+]/g, '').replace(/^\+/, '');
  if (!s) return '';
  if (s.indexOf('62') === 0) s = '0' + s.substring(2); else if (s.indexOf('8') === 0) s = '0' + s;
  return s;
}
function hp62_(v) { var s = hp08_(v); return s ? (s[0] === '0' ? '62' + s.substring(1) : s) : ''; }
function hpValid_(v) { return /^08\d{8,12}$/.test(hp08_(v)); }
function emailValid_(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e || '').trim()); }
function J_(v, d) { if (v && typeof v === 'object') return v; try { return v ? JSON.parse(v) : (d === undefined ? null : d); } catch (e) { return d === undefined ? null : d; } }
function pilih_(o, keys) { var r = {}; keys.forEach(function (k) { if (o && o[k] !== undefined) r[k] = o[k]; }); return r; }
function indeks_(arr, k) { var m = {}; (arr || []).forEach(function (x) { m[x[k]] = x; }); return m; }
function kelompok_(arr, k) { var m = {}; (arr || []).forEach(function (x) { (m[x[k]] = m[x[k]] || []).push(x); }); return m; }
function wajibIsi_(d, daftar) {
  var f = {};
  daftar.forEach(function (p) { var v = d[p[0]]; if (v === undefined || v === null || String(v).trim() === '') f[p[0]] = p[1] + ' wajib diisi.'; });
  if (Object.keys(f).length) throw galat_('Periksa kembali isian yang wajib.', 'VALIDATION', f);
}
function aktif_(r) { return r && r.Arsip !== 'YA'; }

/* ---------------------------------------------------------------------
 * CACHE BERVERSI + CacheX (pecah >100 KB)  — gas-scale-turbo
 * ------------------------------------------------------------------- */
var CacheX = {
  SZ: 90000,
  c: function () { return CacheService.getScriptCache(); },
  get: function (key) {
    try {
      var c = this.c(), head = c.get(key);
      if (head == null) return null;
      if (head.indexOf('__chunks:') !== 0) return JSON.parse(head);
      var n = +head.slice(9), keys = [];
      for (var i = 0; i < n; i++) keys.push(key + '#' + i);
      var parts = c.getAll(keys), s = '';
      for (i = 0; i < n; i++) { if (parts[keys[i]] == null) return null; s += parts[keys[i]]; }
      return JSON.parse(s);
    } catch (e) { return null; }
  },
  put: function (key, val, ttl) {
    try {
      var s = JSON.stringify(val), c = this.c();
      if (s.length <= this.SZ) { c.put(key, s, ttl || 21600); return true; }
      var n = Math.ceil(s.length / this.SZ); if (n > 25) return false;
      var m = {}; for (var i = 0; i < n; i++) m[key + '#' + i] = s.substr(i * this.SZ, this.SZ);
      c.putAll(m, ttl || 21600); c.put(key, '__chunks:' + n, ttl || 21600);
      return true;
    } catch (e) { return false; }
  },
  del: function (key) { try { this.c().remove(key); } catch (e) { } }
};
var _VER_MEMO = {};
function ver_(scope) {
  if (_VER_MEMO[scope]) return _VER_MEMO[scope];
  var c = CacheService.getScriptCache(), v = c.get('ver_' + scope);
  if (!v) { v = String(Date.now()) + Math.floor(Math.random() * 1000); c.put('ver_' + scope, v, 21600); }
  _VER_MEMO[scope] = v; return v;
}
function hashPendek_(s) { var h1 = 5381, h2 = 52711; s = String(s); for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = (h1 * 33) ^ c; h2 = (h2 * 33) ^ c; } return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36); }
function bump_(scope) { var v = String(Date.now()) + Math.floor(Math.random() * 1000); CacheService.getScriptCache().put('ver_' + scope, v, 21600); _VER_MEMO[scope] = v; }
/* Cache hasil hitung (dashboard, peta, dsb) bergantung pada versi tabel */
function cacheHitung_(nama, tabel, ttl, fn) {
  var kunci = 'h_' + nama + '_' + hashPendek_(tabel.map(function (t) { return ver_('t_' + t); }).join('|'));
  var hit = CacheX.get(kunci);
  if (hit !== null) return hit;
  var hasil = fn(); CacheX.put(kunci, hasil, ttl || 600); return hasil;
}

/* ---------------------------------------------------------------------
 * DB — lapisan data Google Sheets (baca sekali, tulis blok)
 * ------------------------------------------------------------------- */
var _SS_MEMO = {};
function ssGrup_(g) {
  if (_SS_MEMO[g]) return _SS_MEMO[g];
  var id = prop_('SS_' + g);
  if (!id) throw galat_('Database belum disiapkan. Jalankan setupAppEnvironment() di editor Apps Script.', 'SETUP');
  _SS_MEMO[g] = SpreadsheetApp.openById(id); return _SS_MEMO[g];
}
var DB = (function () {
  var memo = {};
  function meta(t) {
    var s = SCHEMA[t]; if (!s) throw galat_('Tabel tidak dikenal: ' + t);
    if (!s._k) { s._k = s.cols.map(function (c) { return c.split(':')[0]; }); s._t = s.cols.map(function (c) { return c.split(':')[1] || ''; }); }
    return s;
  }
  function sheet(t) { var sh = ssGrup_(meta(t).db).getSheetByName(t); if (!sh) throw galat_('Sheet ' + t + ' tidak ditemukan. Jalankan setupAppEnvironment().', 'SETUP'); return sh; }
  function normSel(v) {
    if (v instanceof Date) { if (v.getUTCFullYear() < 1900) return Utilities.formatDate(v, TZ, 'HH:mm'); var iso = v.toISOString(); return /T17:00:00\.000Z$/.test(iso) ? tglWib_(v) : iso; }
    return v;
  }
  function keObjek(s, r) {
    var o = {};
    for (var i = 0; i < s._k.length; i++) {
      var v = r[i], t = s._t[i];
      if (t === 'n') o[s._k[i]] = v === '' || v === null || v === undefined ? 0 : (Number(v) || 0);
      else if (t === 'j') o[s._k[i]] = v === '' || v === null || v === undefined ? null : J_(v, v);
      else o[s._k[i]] = v === null || v === undefined ? '' : String(v);
    }
    return o;
  }
  function keBaris(s, o) {
    return s._k.map(function (k, i) {
      var v = o[k], t = s._t[i];
      if (v === undefined || v === null) return '';
      if (t === 'j') return JSON.stringify(v);
      if (t === 'n') return v === '' ? '' : String(Number(v) || 0);
      return String(v);
    });
  }
  function muat(t) {
    if (memo[t]) return memo[t];
    var s = meta(t), raw = null, kunci = 'tb_' + t + '_' + ver_('t_' + t);
    if (s.cache !== false) raw = CacheX.get(kunci);
    if (!raw) {
      var sh = sheet(t), lr = sh.getLastRow();
      raw = lr > 1 ? sh.getRange(2, 1, lr - 1, s._k.length).getValues() : [];
      raw = raw.map(function (r) { return r.map(normSel); });
      if (s.cache !== false) CacheX.put(kunci, raw, 21600);
    }
    var rows = [], pos = {};
    raw.forEach(function (r, i) { var o = keObjek(s, r); rows.push(o); if (o[s.pk] !== '') pos[o[s.pk]] = i; });
    memo[t] = { rows: rows, pos: pos };
    return memo[t];
  }
  function siapkanBaris(sh, akhir, ncol) {
    var max = sh.getMaxRows();
    if (akhir > max) {
      var tambah = akhir - max + 500;
      sh.insertRowsAfter(max, tambah);
      sh.getRange(max + 1, 1, tambah, ncol).setNumberFormat('@');
    }
  }
  /* idBaru(t) → satu ID; idBaru(t, n) → array n ID (Script Properties ditulis sekali) */
  function idBaru(t, jumlah) {
    var s = meta(t), k = 'SEQ_' + t, n = Number(prop_(k, '0'));
    if (!n) {
      var mx = 0;
      if (s.cache !== false || memo[t]) muat(t).rows.forEach(function (r) { var m = String(r[s.pk]).match(/(\d+)$/); if (m) mx = Math.max(mx, Number(m[1])); });
      else { var lr = sheet(t).getLastRow(); mx = Math.max(0, lr - 1); }
      n = mx;
    }
    var awal = s.awalan || t.slice(0, 3).toUpperCase(), out = [];
    for (var i = 0; i < (jumlah || 1); i++) { n++; out.push(awal + '-' + ('000000' + n).slice(-6)); }
    setProp_(k, String(n));
    return jumlah ? out : out[0];
  }
  var api = {
    meta: meta, sheet: sheet,
    all: function (t) { return muat(t).rows; },
    aktif: function (t) { return muat(t).rows.filter(aktif_); },
    get: function (t, id) { var m = muat(t), i = m.pos[id]; return i === undefined ? null : m.rows[i]; },
    where: function (t, fn) { return muat(t).rows.filter(fn); },
    one: function (t, fn) { var r = muat(t).rows; for (var i = 0; i < r.length; i++) if (fn(r[i])) return r[i]; return null; },
    idBaru: idBaru,
    /* sisip satu/banyak; ID otomatis bila kosong. Tidak membaca tabel non-cache. */
    insert: function (t, data) {
      var list = Array.isArray(data) ? data : [data]; if (!list.length) return [];
      var s = meta(t), sh = sheet(t), tanpa = list.filter(function (o) { return !o[s.pk]; });
      if (tanpa.length) { var ids = idBaru(t, tanpa.length); tanpa.forEach(function (o, i) { o[s.pk] = ids[i]; }); }
      var lr = sh.getLastRow(), mulai = Math.max(lr, 1) + 1;
      siapkanBaris(sh, mulai + list.length - 1, s._k.length);
      sh.getRange(mulai, 1, list.length, s._k.length).setValues(list.map(function (o) { return keBaris(s, o); }));
      if (memo[t]) list.forEach(function (o) { var c = keObjek(s, keBaris(s, o)); memo[t].pos[c[s.pk]] = memo[t].rows.length; memo[t].rows.push(c); });
      bump_('t_' + t);
      return Array.isArray(data) ? list : list[0];
    },
    /* perbarui banyak baris: [{pk:..., kolom: nilai}] → tulis blok min..max sekali */
    updateMany: function (t, patches) {
      if (!patches.length) return [];
      var s = meta(t), m = muat(t), idx = [], hasil = [];
      patches.forEach(function (p) {
        var i = m.pos[p[s.pk]]; if (i === undefined) throw galat_('Data ' + t + ' ' + p[s.pk] + ' tidak ditemukan.');
        var r = m.rows[i]; Object.keys(p).forEach(function (k) { if (s._k.indexOf(k) > -1) r[k] = p[k]; });
        idx.push(i); hasil.push(r);
      });
      var a = Math.min.apply(null, idx), b = Math.max.apply(null, idx), blok = [];
      for (var i = a; i <= b; i++) blok.push(keBaris(s, m.rows[i]));
      sheet(t).getRange(a + 2, 1, blok.length, s._k.length).setValues(blok);
      bump_('t_' + t);
      return hasil;
    },
    update: function (t, id, patch) { var p = Object.assign({}, patch); p[meta(t).pk] = id; return api.updateMany(t, [p])[0]; },
    /* hapus baris permanen berdasarkan kunci. Wajib dipanggil di bawah kunci tulis
       (rute tulis): posisi baris bergeser, jadi pemanggil lain harus memuat ulang. */
    hapus: function (t, ids) {
      var m = muat(t), sh = sheet(t), idx = [];
      (ids || []).forEach(function (id) { var i = m.pos[id]; if (i === undefined) throw galat_('Data ' + t + ' ' + id + ' tidak ditemukan.'); if (idx.indexOf(i) === -1) idx.push(i); });
      if (!idx.length) return 0;
      idx.sort(function (a, b) { return b - a; });                                   // dari bawah agar posisi di atasnya tidak bergeser
      if (sh.getMaxRows() - idx.length < 2) sh.insertRowsAfter(sh.getMaxRows(), 10);  // Sheets menolak bila semua baris non-beku terhapus
      for (var k = 0; k < idx.length;) {
        var akhir = idx[k], n = 1; while (k + n < idx.length && idx[k + n] === akhir - n) n++;
        sh.deleteRows(akhir - n + 3, n);                                              // indeks i = baris sheet i+2
        k += n;
      }
      delete memo[t]; bump_('t_' + t);
      return idx.length;
    },
    /* baca N baris terakhir tanpa memuat seluruh tabel (untuk log besar) */
    tail: function (t, n) {
      var s = meta(t), sh = sheet(t), lr = sh.getLastRow(); if (lr < 2) return [];
      var mulai = Math.max(2, lr - n + 1);
      return sh.getRange(mulai, 1, lr - mulai + 1, s._k.length).getValues().map(function (r) { return keObjek(s, r.map(normSel)); });
    },
    hitung: function (t) { return Math.max(0, sheet(t).getLastRow() - 1); },
    lupakan: function (t) { if (t) delete memo[t]; else Object.keys(memo).forEach(function (k) { delete memo[k]; }); },
    bersihkanSemuaCache: function () { Object.keys(SCHEMA).forEach(function (t) { bump_('t_' + t); }); memo = {}; }
  };
  return api;
})();

/* ---------------------------------------------------------------------
 * PENGATURAN, ATURAN BISNIS, MASTER DATA
 * ------------------------------------------------------------------- */
function setting_(k, d) { var r = DB.get('Pengaturan', k); return r && r.Nilai !== '' ? r.Nilai : (d === undefined ? '' : d); }
function settingJ_(k, d) { return J_(setting_(k, ''), d); }
function setSetting_(ctx, k, v, kelompok) {
  var lama = DB.get('Pengaturan', k), nilai = typeof v === 'object' ? JSON.stringify(v) : String(v == null ? '' : v);
  if (lama) DB.update('Pengaturan', k, { Nilai: nilai, Diperbarui: nowIso_(), Oleh: ctx && ctx.user ? ctx.user.Nama : 'SISTEM' });
  else DB.insert('Pengaturan', { Kunci: k, Nilai: nilai, Kelompok: kelompok || 'UMUM', Diperbarui: nowIso_(), Oleh: ctx && ctx.user ? ctx.user.Nama : 'SISTEM' });
  return nilai;
}
/* Aturan berversi: ambil versi terbaru yang berlaku pada tanggal (default hari ini) */
function aturan_(kode, tanggal, d) {
  var t = tanggal || hariIni_(), baris = DB.where('Aturan_Bisnis', function (r) { return r.Kode === kode && String(r.BerlakuMulai || '') <= t; });
  if (!baris.length) baris = DB.where('Aturan_Bisnis', function (r) { return r.Kode === kode; });
  if (!baris.length) return d === undefined ? null : d;
  baris.sort(function (a, b) { return (a.BerlakuMulai < b.BerlakuMulai ? -1 : a.BerlakuMulai > b.BerlakuMulai ? 1 : a.Versi - b.Versi); });
  var v = baris[baris.length - 1].Nilai;
  return v === null || v === undefined ? (d === undefined ? null : d) : v;
}
function master_(kel, semua) {
  return DB.where('Master_Data', function (r) { return r.Kelompok === kel && (semua || r.Aktif !== 'TIDAK'); }).sort(function (a, b) { return a.Urut - b.Urut; });
}
function liburSet_() { var m = {}; DB.where('Hari_Libur', function (r) { return r.Aktif !== 'TIDAK'; }).forEach(function (r) { m[r.Tanggal] = 1; }); return m; }
/* Hitung hari antara a (eksklusif) dan b (inklusif); satuan KERJA melewati Sabtu/Minggu/libur */
function hitungHari_(a, b, satuan, libur, jeda) {
  if (!a || !b) return 0;
  var n = 0, t = a, guard = 0;
  if (satuan !== 'KERJA') n = selisihHari_(a, b);
  else {
    while (t < b && guard++ < 1500) {
      t = tambahHari_(t, 1);
      var dow = new Date(tglUtc_(t)).getUTCDay();
      if (dow !== 0 && dow !== 6 && !(libur && libur[t])) n++;
    }
  }
  return Math.max(0, n - (jeda || 0));
}

/* ---------------------------------------------------------------------
 * PERAN & IZIN (RBAC) — dicek di server setiap permintaan
 * ------------------------------------------------------------------- */
var PERAN_SISTEM = ['DIREKTUR', 'MANAGER', 'MARKETING', 'ADMIN_KPR', 'PENGAWAS', 'PEMBELIAN', 'KEUANGAN'];
var DAFTAR_IZIN = [
  { k: 'konsumen.lihat', l: 'Lihat data konsumen', p: ['TIDAK', 'LINGKUP', 'SEMUA', 'TAGIHAN'] },
  { k: 'konsumen.ubah', l: 'Tambah & ubah konsumen', p: ['TIDAK', 'YA'] },
  { k: 'konsumen.sensitif', l: 'Lihat NIK, alamat, penghasilan', p: ['TIDAK', 'YA'] },
  { k: 'status.catat', l: 'Status yang boleh dicatat (mis. 1,2,3,5)', p: 'teks' },
  { k: 'status.ajukanSerahTerima', l: 'Ajukan serah terima rumah', p: ['TIDAK', 'YA'] },
  { k: 'dokumen.lihat', l: 'Lihat berkas konsumen', p: ['TIDAK', 'TERBATAS', 'PENUH'] },
  { k: 'dokumen.unggah', l: 'Unggah berkas konsumen', p: ['TIDAK', 'YA'] },
  { k: 'dokumen.periksa', l: 'Periksa status berkas', p: ['TIDAK', 'YA'] },
  { k: 'dokumen.rahasia', l: 'Buka dokumen rahasia', p: ['TIDAK', 'YA'] },
  { k: 'kavling.lihat', l: 'Lihat peta kavling', p: ['TIDAK', 'YA'] },
  { k: 'kavling.namaKonsumen', l: 'Nama konsumen di peta', p: ['TIDAK', 'YA'] },
  { k: 'bangun.lihat', l: 'Lihat progres pembangunan', p: ['TIDAK', 'YA'] },
  { k: 'bangun.ajukan', l: 'Ajukan progres & unggah foto', p: ['TIDAK', 'YA'] },
  { k: 'bangun.laporanHarian', l: 'Buat laporan harian lapangan', p: ['TIDAK', 'YA'] },
  { k: 'material.lihat', l: 'Lihat pembelian material', p: ['TIDAK', 'YA'] },
  { k: 'material.ajukan', l: 'Ajukan permintaan material', p: ['TIDAK', 'YA'] },
  { k: 'material.proses', l: 'Proses pembelian material', p: ['TIDAK', 'YA'] },
  { k: 'keuangan.lihat', l: 'Lihat transaksi keuangan', p: ['TIDAK', 'YA'] },
  { k: 'keuangan.catat', l: 'Catat & ajukan transaksi', p: ['TIDAK', 'YA', 'MATERIAL'] },
  { k: 'keuangan.setujui', l: 'Setujui transaksi (sesuai tingkat)', p: ['TIDAK', 'YA'] },
  { k: 'dashboard', l: 'Jenis dashboard', p: ['MARKETING', 'KPR', 'BANGUN', 'BELI', 'KEUANGAN', 'DIREKTUR'] },
  { k: 'statistik', l: 'Tab statistik (koma)', p: 'teks' },
  { k: 'leaderboard', l: 'Lihat leaderboard marketing', p: ['TIDAK', 'YA'] },
  { k: 'laporan', l: 'Laporan yang boleh diunduh (koma)', p: 'teks' },
  { k: 'koreksi.ajukan', l: 'Ajukan permintaan koreksi', p: ['TIDAK', 'YA'] },
  { k: 'dokresmi.buat', l: 'Buat draf dokumen resmi (kode template, koma)', p: 'teks' },
  { k: 'crm.lihat', l: 'Lihat CRM kontak', p: ['TIDAK', 'YA'] },
  /* Kewenangan yang biasanya hanya Direktur. Dipakai rute ber-izinSetara —
   * Direktur menyalakan/mematikan per peran di Panel → Peran & izin. */
  { k: 'bangun.verifikasi', l: 'Verifikasi progres & buka kembali tahap', p: ['TIDAK', 'YA'] },
  { k: 'qc.putuskan', l: 'Nyatakan rumah siap serah terima (QC)', p: ['TIDAK', 'YA'] },
  { k: 'serahterima.konfirmasi', l: 'Konfirmasi serah terima rumah', p: ['TIDAK', 'YA'] },
  { k: 'cuti.putuskan', l: 'Putuskan izin & cuti karyawan', p: ['TIDAK', 'YA'] },
  { k: 'absen.lihatSemua', l: 'Lihat absensi & rekap semua karyawan', p: ['TIDAK', 'YA'] },
  { k: 'dokumen.ttd', l: 'Tanda tangani dokumen resmi (harus terdaftar sebagai pejabat)', p: ['TIDAK', 'YA'] }
];
var IZIN_DEFAULT = {
  MARKETING: { 'konsumen.lihat': 'LINGKUP', 'konsumen.ubah': 'YA', 'status.catat': '1,2,3,5', 'dokumen.lihat': 'TERBATAS', 'dokumen.unggah': 'YA', 'kavling.lihat': 'YA', 'kavling.namaKonsumen': 'YA', 'bangun.lihat': 'YA', 'dashboard': 'MARKETING', 'statistik': 'konsumen,penjualan,marketing', 'leaderboard': 'YA', 'laporan': 'KONSUMEN,MARKETING,STOK', 'koreksi.ajukan': 'YA', 'dokresmi.buat': 'SPR' },
  ADMIN_KPR: { 'konsumen.lihat': 'SEMUA', 'konsumen.ubah': 'YA', 'konsumen.sensitif': 'YA', 'status.catat': '4,5,6,7,8,9,10', 'status.ajukanSerahTerima': 'YA', 'dokumen.lihat': 'PENUH', 'dokumen.unggah': 'YA', 'dokumen.periksa': 'YA', 'dokumen.rahasia': 'YA', 'kavling.lihat': 'YA', 'kavling.namaKonsumen': 'YA', 'bangun.lihat': 'YA', 'dashboard': 'KPR', 'statistik': 'konsumen,penjualan,bank', 'leaderboard': 'YA', 'laporan': 'KONSUMEN,BERKAS,SP3K_AKAD,STOK', 'koreksi.ajukan': 'YA', 'dokresmi.buat': 'SPR,BAST,BA_PEMBATALAN', 'crm.lihat': 'YA' },
  PENGAWAS: { 'kavling.lihat': 'YA', 'bangun.lihat': 'YA', 'bangun.ajukan': 'YA', 'bangun.laporanHarian': 'YA', 'material.lihat': 'YA', 'material.ajukan': 'YA', 'dashboard': 'BANGUN', 'statistik': 'pembangunan', 'laporan': 'PEMBANGUNAN,RUMAH100', 'koreksi.ajukan': 'YA' },
  PEMBELIAN: { 'kavling.lihat': 'YA', 'bangun.lihat': 'YA', 'material.lihat': 'YA', 'material.proses': 'YA', 'keuangan.catat': 'MATERIAL', 'dashboard': 'BELI', 'statistik': 'pembangunan', 'laporan': 'PEMBELIAN', 'koreksi.ajukan': 'YA' },
  MANAGER: { 'konsumen.lihat': 'SEMUA', 'konsumen.ubah': 'YA', 'dokumen.lihat': 'TERBATAS', 'kavling.lihat': 'YA', 'kavling.namaKonsumen': 'YA',
    'bangun.lihat': 'YA', 'material.lihat': 'YA', 'keuangan.lihat': 'YA', 'keuangan.setujui': 'YA',
    'bangun.verifikasi': 'YA', 'qc.putuskan': 'YA', 'serahterima.konfirmasi': 'YA', 'cuti.putuskan': 'YA', 'absen.lihatSemua': 'YA',
    'dashboard': 'DIREKTUR', 'statistik': 'konsumen,pembangunan,penjualan,keuangan,marketing,bank', 'leaderboard': 'YA',
    'laporan': 'SEMUA', 'koreksi.ajukan': 'YA', 'dokresmi.buat': 'KUITANSI,BAST', 'dokumen.ttd': 'YA', 'crm.lihat': 'YA' },
  KEUANGAN: { 'konsumen.lihat': 'TAGIHAN', 'kavling.lihat': 'YA', 'kavling.namaKonsumen': 'YA', 'bangun.lihat': 'YA', 'material.lihat': 'YA', 'keuangan.lihat': 'YA', 'keuangan.catat': 'YA', 'keuangan.setujui': 'YA', 'dashboard': 'KEUANGAN', 'statistik': 'keuangan,penjualan', 'laporan': 'PENGELUARAN,PEMBELIAN,KAS,LABA_RUGI,STOK', 'koreksi.ajukan': 'YA', 'dokresmi.buat': 'KUITANSI' }
};
var LABEL_PERAN = { DIREKTUR: 'Direktur', MANAGER: 'Manager', MARKETING: 'Marketing', ADMIN_KPR: 'Admin KPR', PENGAWAS: 'Pengawas Lapangan', PEMBELIAN: 'Pembelian', KEUANGAN: 'Keuangan' };
function izinPeran_(peran) {
  if (peran === 'DIREKTUR') return { semua: true };
  var r = DB.get('Peran_Izin', peran);
  return Object.assign({}, IZIN_DEFAULT[peran] || {}, r ? (r.Izin || {}) : {});
}
function izin_(ctx, k) {
  if (!ctx || !ctx.user) return '';
  if (ctx.user.Peran === 'DIREKTUR') {
    var penuh = { 'konsumen.lihat': 'SEMUA', 'dokumen.lihat': 'PENUH', 'status.catat': '1,2,3,4,5,6,7,8,9,10,11', 'dashboard': 'DIREKTUR', 'statistik': 'konsumen,pembangunan,penjualan,keuangan,marketing,bank', 'laporan': 'SEMUA', 'dokresmi.buat': 'SEMUA', 'keuangan.catat': 'YA' };
    return penuh[k] || 'YA';
  }
  var v = (ctx.izin || {})[k];
  return v === undefined || v === null ? '' : String(v);
}
function boleh_(ctx, k, nilai) {
  var v = izin_(ctx, k);
  if (nilai) return v === nilai || ('' + v).split(',').indexOf(nilai) > -1 || v === 'SEMUA';
  return v !== '' && v !== 'TIDAK';
}
function wajibIzin_(ctx, k, nilai) { if (!boleh_(ctx, k, nilai)) throw galat_('Anda tidak memiliki izin untuk tindakan ini.', 'FORBIDDEN'); }
function isDirektur_(ctx) { return ctx && ctx.user && ctx.user.Peran === 'DIREKTUR'; }
function wajibDirektur_(ctx) { if (!isDirektur_(ctx)) throw galat_('Hanya Direktur (Superadmin) yang dapat melakukan tindakan ini.', 'FORBIDDEN'); }
/* Direktur, ATAU peran yang Direktur beri izin setara di Panel → Peran & izin. */
function setara_(ctx, k) { return isDirektur_(ctx) || boleh_(ctx, k); }

/* ---------------------------------------------------------------------
 * SESI — token HMAC tanpa state + pencabutan per akun
 * ------------------------------------------------------------------- */
function hmacB64_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, secret_())).replace(/=+$/, ''); }
function buatToken_(u, google) {
  var jam = Number(aturan_('SESI_JAM', null, 12)) || 12, now = Date.now();
  var p = { u: u.ID, r: u.Peran, i: now, x: now + jam * 3600000 };
  if (google) p.g = 1;
  var body = Utilities.base64EncodeWebSafe(JSON.stringify(p)).replace(/=+$/, '');
  return { token: body + '.' + hmacB64_(body), kedaluwarsa: new Date(p.x).toISOString() };
}
function bacaToken_(t) {
  try {
    var parts = String(t || '').split('.');
    if (parts.length !== 2 || !samaAman_(hmacB64_(parts[0]), parts[1])) return null;
    var b = parts[0]; while (b.length % 4) b += '=';
    var p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(b)).getDataAsString());
    if (!p.x || p.x < Date.now()) return null;
    var rev = Number(prop_('REV_' + p.u, '0'));
    if (p.i < rev) return null;
    return p;
  } catch (e) { return null; }
}
function cabutSesi_(userId) { setProp_('REV_' + userId, String(Date.now())); }

/* ---------------------------------------------------------------------
 * AUDIT LOG BERANTAI (hash SHA-256 baris + hash sebelumnya)
 * ------------------------------------------------------------------- */
var _AUDIT_Q = [];
function audit_(ctx, aksi, entitas, id, lama, baru, alasan) {
  function ringkas(v) { if (v === undefined || v === null) return ''; var s = typeof v === 'string' ? v : JSON.stringify(redaksi_(v)); return s.length > 1500 ? s.slice(0, 1497) + '…' : s; }
  _AUDIT_Q.push({ Waktu: nowIso_(), UserID: ctx && ctx.user ? ctx.user.ID : 'SISTEM', Nama: ctx && ctx.user ? ctx.user.Nama : 'Sistem', Peran: ctx && ctx.user ? ctx.user.Peran : 'SISTEM', Aksi: aksi, Entitas: entitas || '', EntitasID: id || '', Lama: ringkas(lama), Baru: ringkas(baru), Alasan: alasan || '' });
}
function isiHashAudit_(r, prev) { return sha256Hex_([prev, r.ID, r.Waktu, r.UserID, r.Aksi, r.Entitas, r.EntitasID, r.Lama, r.Baru, r.Alasan].join('|')); }
/* ---------------------------------------------------------------------
 * KUNCI SKRIP — satu pintu untuk semua penulisan
 * Dua hal wajib yang mudah terlewat, sebab itu dikumpulkan di sini:
 *  1. SESUDAH kunci didapat: buang semua yang dibaca sebelum/selama menunggu
 *     (Script Properties, versi cache, isi tabel). Eksekusi lain bisa sudah
 *     menulis, sehingga nomor urut & ujung rantai audit di memo sudah basi.
 *  2. SEBELUM kunci dilepas: SpreadsheetApp.flush(). Tulisan ke Sheets ditunda
 *     oleh Google; tanpa flush, eksekusi berikutnya melihat baris terakhir yang
 *     lama lalu menimpa baris yang baru saja ditulis.
 * Jangan memakai LockService langsung di tempat lain.
 * ------------------------------------------------------------------- */
var _KUNCI_AKTIF = null;
function ambilKunci_(tungguMs) {
  var k = LockService.getScriptLock(), dapat = false;
  try { dapat = k.tryLock(tungguMs || 20000); } catch (e) { dapat = false; }
  if (!dapat) return false;
  _KUNCI_AKTIF = k;
  var ss = _PROP_MEMO ? DB_GRUP.map(function (g) { return _PROP_MEMO['SS_' + g]; }).join() : '';
  segarProp_(); _VER_MEMO = {}; DB.lupakan();
  if (ss !== DB_GRUP.map(function (g) { return _PROP_MEMO['SS_' + g]; }).join()) _SS_MEMO = {};   // database baru dibuat selagi menunggu
  return true;
}
function lepasKunci_() {
  var k = _KUNCI_AKTIF; if (!k) return;
  try { SpreadsheetApp.flush(); } finally { _KUNCI_AKTIF = null; try { k.releaseLock(); } catch (e) { } }
}
/* Sheets mengubah sebagian teks saat menyimpan (petik/sama dengan di depan, \r\n, emoji
 * terpotong). Samakan dulu, supaya sidik jari dihitung dari isi yang benar-benar tersimpan. */
function teksAudit_(v) {
  var t = String(v === undefined || v === null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (m) { return m.length === 2 ? m : '\uFFFD'; });
  return /^['=]/.test(t) ? ' ' + t : t;
}
function flushAudit_() {
  if (!_AUDIT_Q.length) return null;
  var milik = !_KUNCI_AKTIF;
  if (milik && !ambilKunci_(20000)) {
    /* Jangan pernah menyambung rantai tanpa kunci. Titipkan; ikut tersimpan pada penulisan berikutnya. */
    _AUDIT_Q.forEach(function (r, i) { try { setProp_('AUDIT_TUNDA_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1e6), JSON.stringify(r)); } catch (e) { console.error('audit tertunda gagal dititipkan: ' + e.message); } });
    _AUDIT_Q = []; return null;
  }
  try {
    var sp = PROPS_().getProperties(), titip = Object.keys(sp).filter(function (k) { return /^AUDIT_TUNDA_/.test(k); }).sort();
    var antre = titip.map(function (k) { return J_(sp[k], null); }).filter(Boolean).concat(_AUDIT_Q);
    var prev = sp.AUDIT_LAST_HASH || 'GENESIS', ids = DB.idBaru('Audit_Log', antre.length), terakhir = null;
    antre.forEach(function (r, i) {
      ['Waktu', 'UserID', 'Nama', 'Peran', 'Aksi', 'Entitas', 'EntitasID', 'Lama', 'Baru', 'Alasan'].forEach(function (k) { r[k] = teksAudit_(r[k]); });
      r.ID = ids[i]; r.Prev = prev; r.Hash = isiHashAudit_(r, prev); prev = r.Hash; terakhir = r;
    });
    DB.insert('Audit_Log', antre);
    SpreadsheetApp.flush();   // pastikan barisnya benar-benar tersimpan dulu, baru ujung rantai dimajukan
    setProps_({ AUDIT_LAST_HASH: prev, AUDIT_COUNT: String(Number(sp.AUDIT_COUNT || '0') + antre.length) });
    titip.forEach(delProp_);
    _AUDIT_Q = [];
    return { hash: terakhir.Hash, id: terakhir.ID, waktu: terakhir.Waktu };
  } finally { if (milik) lepasKunci_(); }
}
/* Diperiksa trigger harian & dari Panel. Hasil disimpan ke AUDIT_INTEGRITAS.
 * Selalu di dalam kunci: isi sheet dan catatan sistem harus dari saat yang sama. */
function periksaRantaiAudit_() {
  var milik = !_KUNCI_AKTIF;
  if (milik && !ambilKunci_(20000)) return J_(prop_('AUDIT_INTEGRITAS', ''), null) || { ok: true, diperiksa: 0, belumDiperiksa: true };
  try {
    var sh = DB.sheet('Audit_Log'), s = DB.meta('Audit_Log'), lr = sh.getLastRow(), prev = 'GENESIS', rusak = null, n = 0;
    if (lr > 1) {
      var rows = sh.getRange(2, 1, lr - 1, s._k.length).getValues();
      for (var i = 0; i < rows.length; i++) {
        var r = barisAudit_(s, rows[i]);
        if (!r.ID) continue; n++;
        if (r.Prev !== prev) { rusak = { baris: i + 2, id: r.ID, pesan: 'Baris ' + (i + 2) + ' (' + r.ID + ') tidak menyambung ke baris sebelumnya: ada catatan yang hilang atau tertimpa.' }; break; }
        if (isiHashAudit_(r, prev) !== r.Hash) { rusak = { baris: i + 2, id: r.ID, pesan: 'Isi baris ' + (i + 2) + ' (' + r.ID + ') berubah setelah dicatat.' }; break; }
        prev = r.Hash;
      }
    }
    var tercatat = Number(prop_('AUDIT_COUNT', '0'));
    if (!rusak && n !== tercatat) rusak = { baris: lr, id: 'JUMLAH', pesan: 'Jumlah baris audit (' + n + ') tidak sama dengan catatan sistem (' + tercatat + '). Ada baris yang dihapus/ditambah manual.' };
    if (!rusak && prev !== prop_('AUDIT_LAST_HASH', 'GENESIS')) rusak = { baris: lr, id: 'UJUNG', pesan: 'Hash terakhir tidak cocok dengan catatan sistem.' };
    var hasil = { ok: !rusak, diperiksa: n, waktu: nowIso_(), rusak: rusak };
    setProp_('AUDIT_INTEGRITAS', JSON.stringify(hasil));
    return hasil;
  } finally { if (milik) lepasKunci_(); }
}
function barisAudit_(s, sel) { var r = {}; s._k.forEach(function (k, j) { r[k] = sel[j] instanceof Date ? sel[j].toISOString() : String(sel[j]); }); return r; }

/* ---------------------------------------------------------------------
 * NOTIFIKASI DALAM APLIKASI (lonceng)
 * ------------------------------------------------------------------- */
var _NOTIF_IN = [];
function notifApp_(untuk, judul, pesan, link, jenis) {
  (Array.isArray(untuk) ? untuk : [untuk]).forEach(function (u) { if (u) _NOTIF_IN.push({ Untuk: u, Judul: judul, Pesan: pesan || '', Link: link || '', Jenis: jenis || 'INFO', Dibaca: '', Waktu: nowIso_() }); });
}
function flushNotifApp_() { if (_NOTIF_IN.length) { DB.insert('Notifikasi', _NOTIF_IN); _NOTIF_IN = []; } }
function idDirektur_() { var d = DB.one('Pengguna', function (u) { return u.Peran === 'DIREKTUR' && aktif_(u); }); return d ? d.ID : ''; }

/* ---------------------------------------------------------------------
 * BERKAS (Drive) — semua lewat backend setelah izin dicek
 * ------------------------------------------------------------------- */
var BATAS_BERKAS = 10 * 1024 * 1024;
var MIME_IZIN = /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/;
function folder_(kunci) { var id = prop_('FOLDER_' + kunci); if (!id) throw galat_('Folder ' + kunci + ' belum disiapkan. Jalankan setupAppEnvironment().', 'SETUP'); return DriveApp.getFolderById(id); }
function subfolder_(induk, nama) { var it = induk.getFoldersByName(nama); return it.hasNext() ? it.next() : induk.createFolder(nama); }
/* berkas = { nama, mime, b64 } → { id, nama, mime, ukuran, bytes } */
function simpanBerkas_(berkas, folder, namaBaru, opsi) {
  opsi = opsi || {};
  if (!berkas || !berkas.b64) throw galat_('Berkas belum dipilih.', 'VALIDATION');
  var mime = String(berkas.mime || '');
  if (!(opsi.mime || MIME_IZIN).test(mime)) throw galat_('Jenis berkas tidak diizinkan (' + mime + '). Gunakan foto JPG/PNG atau PDF.', 'VALIDATION');
  var bytes = Utilities.base64Decode(String(berkas.b64).replace(/^data:[^,]+,/, ''));
  if (bytes.length > (opsi.maks || BATAS_BERKAS)) throw galat_('Ukuran berkas melebihi ' + Math.round((opsi.maks || BATAS_BERKAS) / 1048576) + ' MB.', 'VALIDATION');
  var nama = namaBaru || berkas.nama || ('berkas-' + Date.now());
  var f = folder.createFile(Utilities.newBlob(bytes, mime, nama));
  return { id: f.getId(), nama: nama, mime: mime, ukuran: bytes.length, bytes: bytes };
}
function bacaBerkas_(fileId) {
  if (!fileId) throw galat_('Berkas tidak ada.', 'NOT_FOUND');
  if (String(fileId).indexOf('demo:') === 0) return { url: String(fileId).slice(5), demo: true };
  var f = DriveApp.getFileById(fileId), b = f.getBlob();
  return { b64: Utilities.base64Encode(b.getBytes()), mime: b.getContentType(), nama: f.getName(), ukuran: f.getSize() };
}
/* Ubah nilai kolom foto menjadi sesuatu yang bisa langsung dipakai <img src>.
 *   ''             → ''            (frontend menampilkan gambar pengganti)
 *   'demo:berkas'  → tetap         (frontend membuang awalan 'demo:')
 *   'file:<id>'    → data URL      (foto diunggah; frontend tidak bisa membaca Drive langsung)
 * Foto besar dilewati supaya muatan halaman tidak berat; frontend akan menampilkan
 * gambar pengganti dan Panel memberi tahu agar fotonya diunggah ulang. */
/* Foto unit: pakai foto unit itu sendiri, kalau belum ada pakai foto proyeknya. */
function fotoUnit_(u) {
  if (!u) return '';
  if (u.Foto) return fotoUrl_(u.Foto);
  var p = DB.get('Proyek', u.ProyekID);
  return p ? fotoUrl_(p.Foto) : '';
}
var BATAS_FOTO_SISIP = 800 * 1024;
var _FOTO_MEMO = {};
function fotoUrl_(nilai) {
  var v = String(nilai || '');
  if (!v || v.indexOf('demo:') === 0) return v;
  if (v.indexOf('file:') !== 0) return v;
  if (_FOTO_MEMO[v] !== undefined) return _FOTO_MEMO[v];
  var hasil = '';
  try {
    var f = DriveApp.getFileById(v.slice(5));
    if (f.getSize() <= BATAS_FOTO_SISIP) {
      var b = f.getBlob();
      hasil = 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
    }
  } catch (e) { hasil = ''; }
  _FOTO_MEMO[v] = hasil;
  return hasil;
}

/* =====================================================================
 * ROUTER — doGet / doPost
 * Setiap rute: { fn, izin?, tulis?, pin?, publik?, direktur? }
 * ===================================================================== */
var _RUTE = null;
function rute_() {
  if (_RUTE) return _RUTE;
  _RUTE = {
    // --- publik ---
    'publik.identitas': { fn: apiIdentitas_, publik: true },
    'publik.verifikasi': { fn: apiVerifikasiPublik_, publik: true },
    'auth.login': { fn: apiLogin_, publik: true, tulis: true },
    // --- sesi ---
    'auth.gantiPin': { fn: apiGantiPin_, tulis: true, bebasGantiPin: true },
    'auth.logout': { fn: apiLogout_, tulis: true, bebasGantiPin: true },
    'auth.cekPin': { fn: apiCekPin_, pin: true },
    'app.boot': { fn: apiBoot_ },
    'app.waktu': { fn: function () { return ok_({ server: nowIso_() }); } },
    'batch': { fn: apiBatch_ },
    'notif.daftar': { fn: apiNotifDaftar_ },
    'notif.baca': { fn: apiNotifBaca_, tulis: true, tanpaAudit: true },
    'berkas.lihat': { fn: apiBerkasLihat_, tulis: true, tanpaAudit: true },
    'cari.global': { fn: apiCariGlobal_ },
    'tindakan.daftar': { fn: apiPerluTindakan_ },
    // --- konsumen & KPR (Konsumen.gs) ---
    'konsumen.daftar': { fn: apiKonsumenDaftar_ },
    'konsumen.detail': { fn: apiKonsumenDetail_ },
    'konsumen.simpan': { fn: apiKonsumenSimpan_, tulis: true },
    'konsumen.cekDuplikat': { fn: apiKonsumenCekDuplikat_ },
    'konsumen.lihatSensitif': { fn: apiKonsumenLihatSensitif_, tulis: true },
    'transaksi.baru': { fn: apiTransaksiBaru_, tulis: true },
    'transaksi.status': { fn: apiTransaksiStatus_, tulis: true },
    'transaksi.hasilBank': { fn: apiTransaksiHasilBank_, tulis: true },
    'transaksi.jeda': { fn: apiTransaksiJeda_, tulis: true },
    'transaksi.ubahHarga': { fn: apiTransaksiUbahHarga_, tulis: true },
    'transaksi.ajukanBatal': { fn: apiTransaksiAjukanBatal_, tulis: true },
    'transaksi.konfirmasiSerahTerima': { fn: apiKonfirmasiSerahTerima_, tulis: true, direktur: true, izinSetara: 'serahterima.konfirmasi', pin: true },
    'pipeline.data': { fn: apiPipeline_ },
    'berkas.daftar': { fn: apiBerkasDaftar_ },
    'berkas.unggah': { fn: apiBerkasUnggah_, tulis: true },
    'berkas.periksa': { fn: apiBerkasPeriksa_, tulis: true },
    'koreksi.ajukan': { fn: apiKoreksiAjukan_, tulis: true },
    'koreksi.daftar': { fn: apiKoreksiDaftar_ },
    'koreksi.putuskan': { fn: apiKoreksiPutuskan_, tulis: true },
    'marketing.daftar': { fn: apiMarketingDaftar_ },
    'auth.google': { fn: apiAuthGoogle_, publik: true, tulis: true },
    'masuk.atur': { fn: apiMasukAtur_, direktur: true },
    'masuk.aturSimpan': { fn: apiMasukAturSimpan_, tulis: true, direktur: true, pin: true },
    'sistem.goLive': { fn: apiGoLive_, tulis: true, direktur: true, pin: true },
    // --- absensi (Absensi.gs) ---
    'absen.hariIni': { fn: apiAbsenHariIni_ },
    'absen.rekam': { fn: apiAbsenRekam_, tulis: true },
    'absen.riwayat': { fn: apiAbsenRiwayat_ },
    'absen.rekap': { fn: apiAbsenRekap_ },
    'absen.atur': { fn: apiAbsenAtur_, direktur: true },
    'absen.aturSimpan': { fn: apiAbsenAturSimpan_, tulis: true, direktur: true, pin: true },
    'absen.lokasiSimpan': { fn: apiAbsenLokasiSimpan_, tulis: true, direktur: true },
    'cuti.daftar': { fn: apiCutiDaftar_ },
    'cuti.ajukan': { fn: apiCutiAjukan_, tulis: true },
    'cuti.putuskan': { fn: apiCutiPutuskan_, tulis: true, direktur: true, izinSetara: 'cuti.putuskan' },
    'cuti.batal': { fn: apiCutiBatal_, tulis: true },
    'wajah.daftar': { fn: apiWajahDaftar_, tulis: true },
    'wajah.hapusSaya': { fn: apiWajahHapusSaya_, tulis: true },
    'wajah.semua': { fn: apiWajahSemua_, direktur: true },
    'wajah.reset': { fn: apiWajahReset_, tulis: true, direktur: true, pin: true },
    'wajah.kecualikan': { fn: apiWajahKecualikan_, tulis: true, direktur: true },
    'wajah.aturSimpan': { fn: apiWajahAturSimpan_, tulis: true, direktur: true, pin: true },
    // --- kavling & pembangunan (Pembangunan.gs) ---
    'kavling.peta': { fn: apiKavlingPeta_ },
    'kavling.detail': { fn: apiKavlingDetail_ },
    'bangun.daftar': { fn: apiBangunDaftar_ },
    'bangun.unit': { fn: apiBangunUnit_ },
    'bangun.ajukan': { fn: apiBangunAjukan_, tulis: true },
    'bangun.antrean': { fn: apiBangunAntrean_ },
    'bangun.verifikasi': { fn: apiBangunVerifikasi_, tulis: true, direktur: true, izinSetara: 'bangun.verifikasi' },
    'bangun.bukaKembali': { fn: apiBangunBukaKembali_, tulis: true, direktur: true, izinSetara: 'bangun.verifikasi', pin: true },
    'bangun.pindahVersi': { fn: apiBangunPindahVersi_, tulis: true, direktur: true, izinSetara: 'bangun.verifikasi', pin: true },
    'bangun.atur': { fn: apiBangunAtur_, tulis: true, direktur: true },
    'qc.data': { fn: apiQcData_ },
    'qc.simpan': { fn: apiQcSimpan_, tulis: true },
    'qc.siapSerahTerima': { fn: apiQcSiapSerahTerima_, tulis: true, direktur: true, izinSetara: 'qc.putuskan', pin: true },
    'harian.daftar': { fn: apiHarianDaftar_ },
    'harian.simpan': { fn: apiHarianSimpan_, tulis: true },
    // --- keuangan & pembelian (Keuangan.gs) ---
    'keuangan.daftar': { fn: apiKeuDaftar_ },
    'keuangan.detail': { fn: apiKeuDetail_ },
    'keuangan.simpan': { fn: apiKeuSimpan_, tulis: true },
    'keuangan.putuskan': { fn: apiKeuPutuskan_, tulis: true },
    'keuangan.balik': { fn: apiKeuBalik_, tulis: true },
    'keuangan.ringkasan': { fn: apiKeuRingkasan_ },
    'keuangan.piutang': { fn: apiKeuPiutang_ },
    'keuangan.tutupBuku': { fn: apiKeuTutupBuku_, tulis: true, direktur: true, pin: true },
    'keuangan.anggaran': { fn: apiKeuAnggaranSimpan_, tulis: true, direktur: true },
    'tagihan.daftar': { fn: apiTagihanDaftar_ },
    'tagihan.simpan': { fn: apiTagihanSimpan_, tulis: true },
    'material.daftar': { fn: apiMaterialDaftar_ },
    'material.ajukan': { fn: apiMaterialAjukan_, tulis: true },
    'material.putuskan': { fn: apiMaterialPutuskan_, tulis: true },
    'material.beli': { fn: apiMaterialBeli_, tulis: true },
    'material.terima': { fn: apiMaterialTerima_, tulis: true },
    // --- dashboard, statistik, laporan (Dashboard.gs) ---
    'dashboard.data': { fn: apiDashboard_ },
    'statistik.data': { fn: apiStatistik_ },
    'leaderboard.data': { fn: apiLeaderboard_ },
    'laporan.jenis': { fn: apiLaporanJenis_ },
    'laporan.pratinjau': { fn: apiLaporanPratinjau_ },
    'laporan.buat': { fn: apiLaporanBuat_, tulis: true },
    'laporan.riwayat': { fn: apiLaporanRiwayat_ },
    // --- panel kontrol (Panel.gs) ---
    'panel.pengguna': { fn: apiPanelPengguna_, direktur: true },
    'panel.penggunaSimpan': { fn: apiPanelPenggunaSimpan_, tulis: true, direktur: true },
    'panel.penggunaResetPin': { fn: apiPanelResetPin_, tulis: true, direktur: true, pin: true },
    'panel.penggunaUsername': { fn: apiPanelPenggunaUsername_, tulis: true, direktur: true, pin: true },
    'panel.penggunaArsip': { fn: apiPanelPenggunaArsip_, tulis: true, direktur: true, pin: true },
    'panel.peran': { fn: apiPanelPeran_, direktur: true },
    'panel.peranSimpan': { fn: apiPanelPeranSimpan_, tulis: true, direktur: true, pin: true },
    'panel.marketingSimpan': { fn: apiPanelMarketingSimpan_, tulis: true, direktur: true },
    'panel.db': { fn: apiPanelDb_, direktur: true },
    'panel.dbSimpan': { fn: apiPanelDbSimpan_, tulis: true, direktur: true },
    'panel.dbArsip': { fn: apiPanelDbArsip_, tulis: true, direktur: true, pin: true },
    'panel.master': { fn: apiPanelMaster_, direktur: true },
    'panel.masterSimpan': { fn: apiPanelMasterSimpan_, tulis: true, direktur: true },
    'panel.aturan': { fn: apiPanelAturan_, direktur: true },
    'panel.aturanSimpan': { fn: apiPanelAturanSimpan_, tulis: true, direktur: true, pin: true },
    'panel.tahap': { fn: apiPanelTahap_, direktur: true },
    'panel.tahapSimpan': { fn: apiPanelTahapSimpan_, tulis: true, direktur: true, pin: true },
    'panel.qcSimpan': { fn: apiPanelQcSimpan_, tulis: true, direktur: true, pin: true },
    'panel.proyekSimpan': { fn: apiPanelProyekSimpan_, tulis: true, direktur: true },
    'panel.unitSimpan': { fn: apiPanelUnitSimpan_, tulis: true, direktur: true },
    'panel.unitMassal': { fn: apiPanelUnitMassal_, tulis: true, direktur: true },
    'panel.blokDaftar': { fn: apiPanelBlokDaftar_, direktur: true },
    'panel.blokUbah': { fn: apiPanelBlokUbah_, tulis: true, direktur: true, pin: true },
    'panel.blokHapus': { fn: apiPanelBlokHapus_, tulis: true, direktur: true, pin: true },
    'panel.unitDaftar': { fn: apiPanelUnitDaftar_, direktur: true },
    'panel.unitHapus': { fn: apiPanelUnitHapus_, tulis: true, direktur: true, pin: true },
    'panel.pengaturan': { fn: apiPanelPengaturan_, direktur: true },
    'panel.pengaturanSimpan': { fn: apiPanelPengaturanSimpan_, tulis: true, direktur: true },
    'panel.asetUnggah': { fn: apiPanelAsetUnggah_, tulis: true, direktur: true },
    'panel.asetBawaan': { fn: apiPanelAsetBawaan_, tulis: true, direktur: true },
    'panel.audit': { fn: apiPanelAudit_, direktur: true },
    'panel.auditPeriksa': { fn: apiPanelAuditPeriksa_, tulis: true, direktur: true },
    'panel.aksesDokumen': { fn: apiPanelAksesDokumen_, direktur: true },
    'panel.sistem': { fn: apiPanelSistem_, direktur: true },
    'panel.libur': { fn: apiPanelLibur_, direktur: true },
    'panel.liburSimpan': { fn: apiPanelLiburSimpan_, tulis: true, direktur: true },
    'panel.backup': { fn: apiPanelBackup_, tulis: true, direktur: true },
    // --- impor data lama (Impor.gs) ---
    'impor.baca': { fn: apiImporBaca_, direktur: true },
    'impor.pindai': { fn: apiImporPindai_, direktur: true },
    'impor.jalankan': { fn: apiImporJalankan_, tulis: true, direktur: true, pin: true },
    'impor.batch': { fn: apiImporBatch_, direktur: true },
    'impor.batal': { fn: apiImporBatal_, tulis: true, direktur: true, pin: true },
    // --- notifikasi WA/Email + CRM (Notifikasi.gs) ---
    'notif.config': { fn: apiNotifConfig_, direktur: true },
    'notif.configSave': { fn: apiNotifConfigSave_, tulis: true, direktur: true },
    'notif.queue': { fn: apiNotifQueue_, direktur: true },
    'notif.retry': { fn: apiNotifRetry_, tulis: true, direktur: true },
    'notif.processNow': { fn: apiNotifProcessNow_, direktur: true },
    'wa.device': { fn: apiWaDevice_, direktur: true },
    'wa.test': { fn: apiWaTest_, direktur: true },
    'email.test': { fn: apiEmailTest_, direktur: true },
    'wa.validate': { fn: apiWaValidate_, tulis: true, tanpaAudit: true, direktur: true },
    'wa.audience': { fn: apiWaAudience_, direktur: true },
    'wa.blastCreate': { fn: apiWaBlastCreate_, tulis: true, direktur: true },
    'wa.blastList': { fn: apiWaBlastList_, direktur: true },
    'wa.blastProcess': { fn: apiWaBlastProcess_, direktur: true },
    'wa.blastStop': { fn: apiWaBlastStop_, tulis: true, direktur: true },
    'crm.list': { fn: apiCrmList_ },
    'crm.stats': { fn: apiCrmStats_ },
    'crm.detail': { fn: apiCrmDetail_ },
    'crm.sync': { fn: apiCrmSync_, tulis: true },
    'crm.save': { fn: apiCrmSave_, tulis: true },
    'crm.bulk': { fn: apiCrmBulk_, tulis: true },
    'crm.interaksi': { fn: apiCrmInteraksi_, tulis: true },
    'crm.import': { fn: apiCrmImport_, tulis: true, direktur: true },
    'crm.merge': { fn: apiCrmMerge_, tulis: true, direktur: true },
    'crm.export': { fn: apiCrmExport_, tulis: true, direktur: true },
    // --- dokumen resmi (DocEngine.gs) ---
    'de.template': { fn: apiDeTemplate_ },
    'de.pindai': { fn: apiDePindai_, tulis: true, direktur: true },
    'de.templateSimpan': { fn: apiDeTemplateSimpan_, tulis: true, direktur: true },
    'de.pejabat': { fn: apiDePejabat_ },
    'de.pejabatSimpan': { fn: apiDePejabatSimpan_, tulis: true, direktur: true },
    'de.prefill': { fn: apiDePrefill_ },
    'de.daftar': { fn: apiDeDaftar_ },
    'de.detail': { fn: apiDeDetail_ },
    'de.simpanDraf': { fn: apiDeSimpanDraf_, tulis: true },
    'de.ajukan': { fn: apiDeAjukan_, tulis: true },
    'de.setujui': { fn: apiDeSetujui_, tulis: true, direktur: true, izinSetara: 'dokumen.ttd', pin: true },
    'de.tolak': { fn: apiDeTolak_, tulis: true, direktur: true, izinSetara: 'dokumen.ttd' },
    'de.tarik': { fn: apiDeTarik_, tulis: true, direktur: true, pin: true },
    'de.unduh': { fn: apiDeUnduh_, tulis: true, tanpaAudit: true }
  };
  return _RUTE;
}

function keluaranJson_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  var p = (e && e.parameter) || {}, t0 = Date.now();
  try {
    if (p.w) { return keluaranJson_({ success: true, data: { warm: panaskan_(p.w) }, ms: Date.now() - t0, v: APP_VERSION }); }
    var aksi = p.action || 'publik.identitas';
    if (aksi !== 'publik.identitas' && aksi !== 'publik.verifikasi') return keluaranJson_({ success: false, message: 'Gunakan POST untuk aksi ini.', v: APP_VERSION });
    var res = jalankan_(aksi, '', p, true);
    res.ms = Date.now() - t0; res.v = APP_VERSION;
    return keluaranJson_(res);
  } catch (err) { return keluaranJson_({ success: false, message: err.message, v: APP_VERSION }); }
}

function doPost(e) {
  var t0 = Date.now(), req;
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (er) { return keluaranJson_({ success: false, message: 'Format permintaan tidak valid.', v: APP_VERSION }); }
  var res = jalankan_(String(req.action || ''), req.token, req.data || {}, false);
  res.ms = Date.now() - t0; res.v = APP_VERSION;
  if (res.ms > 8000) try { console.warn('LAMBAT ' + req.action + ' ' + res.ms + ' ms'); } catch (x) { }
  return keluaranJson_(res);
}

/* Inti eksekusi: dipakai doPost, doGet, batch, dan Mode Demo */
function jalankan_(aksi, token, data, viaGet) {
  resetEksekusi_();
  var r = rute_()[aksi], ctx = { aksi: aksi, data: data };
  _AUDIT_Q = []; _NOTIF_IN = []; _NQ_WEB = []; _AUDIT_TOLAK = [];
  try {
    if (!r) throw galat_('Aksi tidak dikenal: ' + aksi, 'NOT_FOUND');
    if (viaGet && !r.publik) throw galat_('Gunakan POST.', 'METHOD');
    if (!r.publik) {
      var p = bacaToken_(token);
      if (!p) { catatAksesDitolak_(aksi, 'TOKEN'); throw galat_('Sesi berakhir atau tidak valid. Silakan masuk kembali.', 'AUTH'); }
      var u = DB.get('Pengguna', p.u);
      if (!u || u.Aktif !== 'YA' || u.Arsip === 'YA') throw galat_('Akun tidak aktif.', 'AUTH');
      if (u.Peran !== p.r) throw galat_('Peran akun berubah. Silakan masuk kembali.', 'AUTH');
      ctx.user = u; ctx.izin = izinPeran_(u.Peran);
      if (modeLogin_() === 'GOOGLE' && !p.g) throw galat_('Cara masuk diubah. Silakan masuk dengan Google.', 'AUTH');
      if (u.WajibGantiPin === 'YA' && !r.bebasGantiPin && !(p.g && u.Peran !== 'DIREKTUR')) throw galat_('Anda wajib mengganti PIN terlebih dahulu.', 'GANTI_PIN');
      if (r.direktur && u.Peran !== 'DIREKTUR' && !(r.izinSetara && boleh_(ctx, r.izinSetara))) { catatAksesDitolak_(aksi, 'PERAN', u); throw galat_('Hanya Direktur (Superadmin) yang dapat melakukan tindakan ini.', 'FORBIDDEN'); }
      if (r.pin) verifikasiPin_(u, data && data.pinKonfirmasi);
    }
    if (r.tulis && !ambilKunci_(25000)) throw galat_('Server sedang sibuk memproses antrean. Coba lagi beberapa detik.', 'BUSY');
    var res = r.fn(ctx, data || {}) || ok_(null);
    if (r.tulis && !r.tanpaAudit && res.success !== false && !res._tanpaAudit) {
      if (!_AUDIT_Q.length) audit_(ctx, aksi.toUpperCase().replace('.', '_'), res.auditEntitas || '', res.auditId || '', null, redaksi_(ringkasData_(data)), data && data.alasan);
    }
    var cap = flushAudit_(); flushNotifApp_(); simpanAntrianWeb_();
    if (cap) res.cap = cap;
    delete res.auditEntitas; delete res.auditId; delete res._tanpaAudit;
    lepasKunci_();
    return res;
  } catch (err) {
    _AUDIT_Q = []; _NOTIF_IN = []; _NQ_WEB = [];
    // catatan penolakan keamanan tetap disimpan (flushAudit_ mengambil kunci sendiri bila perlu)
    try { if (_AUDIT_TOLAK.length) { _AUDIT_Q = _AUDIT_TOLAK; _AUDIT_TOLAK = []; flushAudit_(); } } catch (x) { }
    try { lepasKunci_(); } catch (x2) { }
    if (!err.app) try { console.error(aksi + ': ' + (err.stack || err.message)); } catch (x3) { }
    return { success: false, message: err.app ? err.message : 'Terjadi kesalahan server: ' + err.message, code: err.kode || 'ERROR', fields: err.fields || undefined };
  }
}
var _AUDIT_TOLAK = [];
/* Setiap permintaan mulai dari keadaan bersih (seperti eksekusi GAS baru) */
function resetEksekusi_() { DB.lupakan(); _PROP_MEMO = null; _VER_MEMO = {}; _SS_MEMO = {}; _FOTO_MEMO = {}; if (typeof resetIdx_ === 'function') resetIdx_(); }
function auditGagal_(u, aksi, entitas, id, ket) {
  _AUDIT_TOLAK.push({ Waktu: nowIso_(), UserID: u ? u.ID : 'ANONIM', Nama: u ? u.Nama : 'Tanpa sesi', Peran: u ? u.Peran : '-', Aksi: aksi, Entitas: entitas, EntitasID: id || '', Lama: '', Baru: ket || '', Alasan: '' });
}
function catatAksesDitolak_(aksi, alasan, u) {
  _AUDIT_TOLAK.push({ Waktu: nowIso_(), UserID: u ? u.ID : 'ANONIM', Nama: u ? u.Nama : 'Tanpa sesi', Peran: u ? u.Peran : '-', Aksi: 'AKSES_DITOLAK', Entitas: 'API', EntitasID: aksi, Lama: '', Baru: alasan, Alasan: '' });
}
function ringkasData_(d) { try { var s = JSON.stringify(redaksi_(d || {})); return s.length > 600 ? s.slice(0, 597) + '…' : s; } catch (e) { return ''; } }

/* Batch: maks 10 aksi BACA dalam satu eksekusi (hemat cold start) */
function apiBatch_(ctx, d) {
  var calls = (d.calls || []).slice(0, 10), rute = rute_(), out = [];
  calls.forEach(function (c) {
    var r = rute[c.action];
    if (!r || r.tulis || r.pin || c.action === 'batch') { out.push({ success: false, message: 'Aksi tidak boleh di-batch: ' + c.action }); return; }
    try {
      if (r.direktur && !isDirektur_(ctx) && !(r.izinSetara && boleh_(ctx, r.izinSetara))) throw galat_('Hanya Direktur.', 'FORBIDDEN');
      out.push(r.fn(ctx, c.data || {}));
    } catch (err) { out.push({ success: false, message: err.message, code: err.kode || 'ERROR' }); }
  });
  return ok_(out);
}

/* PIN konfirmasi ulang untuk tindakan sensitif */
function verifikasiPin_(u, pin) {
  if (!pin) throw galat_('Masukkan PIN Anda untuk konfirmasi tindakan ini.', 'PIN_WAJIB');
  if (u.TerkunciSampai && Date.parse(u.TerkunciSampai) > Date.now()) throw galat_('Akun dikunci sementara karena PIN salah berulang. Coba lagi ' + Math.ceil((Date.parse(u.TerkunciSampai) - Date.now()) / 60000) + ' menit lagi.', 'LOCKED');
  if (!samaAman_(hashPin_(String(pin), u.PinSalt), u.PinHash)) {
    var n = (u.GagalPin || 0) + 1, patch = { GagalPin: n };
    if (n >= 5) { patch.TerkunciSampai = new Date(Date.now() + 15 * 60000).toISOString(); patch.GagalPin = 0; }
    var dapat = ambilKunci_(3000);
    try { DB.update('Pengguna', u.ID, patch); } finally { if (dapat) lepasKunci_(); }
    auditGagal_(u, 'PIN_KONFIRMASI_SALAH', 'Pengguna', u.ID, 'Percobaan ke-' + n);
    throw galat_('PIN konfirmasi salah.' + (n >= 3 && n < 5 ? ' Sisa percobaan: ' + (5 - n) + '.' : ''), 'PIN_SALAH');
  }
  if (u.GagalPin) { u.GagalPin = 0; }
}
function apiCekPin_() { return ok_({ valid: true }, 'PIN benar.'); }

/* ---------------------------------------------------------------------
 * AUTH
 * ------------------------------------------------------------------- */
function apiLogin_(ctx, d) {
  var username = str_(d.username).toLowerCase(), pin = str_(d.pin);
  if (modeLogin_() === 'GOOGLE') throw galat_('Login PIN dimatikan Direktur. Gunakan tombol Google.', 'LOGIN');
  if (!username || !pin) throw galat_('Username dan PIN wajib diisi.', 'VALIDATION');
  var u = DB.one('Pengguna', function (x) { return String(x.Username).toLowerCase() === username && x.Arsip !== 'YA'; });
  if (!u) { auditGagal_(null, 'LOGIN_GAGAL', 'Pengguna', username, 'Username tidak dikenal'); Utilities.sleep(400); throw galat_('Username atau PIN salah.', 'LOGIN'); }
  if (u.Aktif !== 'YA') throw galat_('Akun dinonaktifkan. Hubungi Direktur.', 'LOGIN');
  if (u.TerkunciSampai && Date.parse(u.TerkunciSampai) > Date.now()) {
    throw galat_('Akun terkunci 15 menit karena 5 kali PIN salah. Coba lagi ' + Math.ceil((Date.parse(u.TerkunciSampai) - Date.now()) / 60000) + ' menit lagi.', 'LOCKED', { sisa: 0 });
  }
  if (!samaAman_(hashPin_(pin, u.PinSalt), u.PinHash)) {
    var n = (u.GagalPin || 0) + 1, patch = { GagalPin: n };
    if (n >= 5) { patch.TerkunciSampai = new Date(Date.now() + 15 * 60000).toISOString(); patch.GagalPin = 0; }
    DB.update('Pengguna', u.ID, patch);
    auditGagal_(u, 'LOGIN_GAGAL', 'Pengguna', u.ID, 'Percobaan ke-' + n);
    Utilities.sleep(400);
    var e = galat_(n >= 5 ? 'PIN salah 5 kali. Akun dikunci 15 menit.' : 'Username atau PIN salah.', n >= 5 ? 'LOCKED' : 'LOGIN', { sisa: Math.max(0, 5 - n) });
    throw e;
  }
  DB.update('Pengguna', u.ID, { GagalPin: 0, TerkunciSampai: '', LoginTerakhir: nowIso_() });
  audit_({ user: u }, 'LOGIN', 'Pengguna', u.ID, '', 'Masuk ke aplikasi');
  var tk = buatToken_(u);
  if (d.appUrl && /^https:\/\//.test(d.appUrl) && !setting_('APP_URL')) setSetting_({ user: u }, 'APP_URL', String(d.appUrl).slice(0, 300), 'UMUM');
  return { success: true, data: { token: tk.token, kedaluwarsa: tk.kedaluwarsa, wajibGantiPin: u.WajibGantiPin === 'YA', user: profilPublik_(u) }, message: 'Selamat datang, ' + u.Nama + '.', _tanpaAudit: true };
}
function apiGantiPin_(ctx, d) {
  var u = ctx.user, lama = str_(d.pinLama), baru = str_(d.pinBaru);
  if (!samaAman_(hashPin_(lama, u.PinSalt), u.PinHash)) throw galat_('PIN lama salah.', 'VALIDATION', { pinLama: 'PIN lama salah.' });
  if (!/^\d{6,8}$/.test(baru)) throw galat_('PIN baru harus 6–8 digit angka.', 'VALIDATION', { pinBaru: 'PIN harus 6–8 digit angka.' });
  if (/^(\d)\1+$/.test(baru) || '0123456789'.indexOf(baru) > -1 || '9876543210'.indexOf(baru) > -1) throw galat_('PIN terlalu mudah ditebak. Hindari angka berurutan atau berulang.', 'VALIDATION', { pinBaru: 'PIN terlalu mudah ditebak.' });
  if (baru === lama) throw galat_('PIN baru harus berbeda dari PIN lama.', 'VALIDATION', { pinBaru: 'Harus berbeda.' });
  var salt = Utilities.getUuid();
  DB.update('Pengguna', u.ID, { PinHash: hashPin_(baru, salt), PinSalt: salt, WajibGantiPin: '', Diperbarui: nowIso_() });
  cabutSesi_(u.ID);
  audit_(ctx, 'GANTI_PIN', 'Pengguna', u.ID, '', 'PIN diganti');
  u.WajibGantiPin = '';
  var tk = buatToken_(u);
  return { success: true, data: { token: tk.token, kedaluwarsa: tk.kedaluwarsa, user: profilPublik_(u) }, message: 'PIN berhasil diganti.' };
}
function apiLogout_(ctx) { cabutSesi_(ctx.user.ID); audit_(ctx, 'LOGOUT', 'Pengguna', ctx.user.ID, '', 'Keluar dari semua perangkat'); return ok_(null, 'Anda telah keluar.'); }
function profilPublik_(u) {
  return { id: u.ID, username: u.Username, nama: u.Nama, peran: u.Peran, peranLabel: labelPeran_(u.Peran), wa: u.WhatsApp, email: u.Email, marketingId: u.MarketingID, lingkup: u.LingkupData || 'SENDIRI', lokasi: u.LokasiProyek || [], foto: u.Foto || '' };
}
function labelPeran_(p) { var r = DB.get('Peran_Izin', p); return labelSah_(r && r.Label, p) || LABEL_PERAN[p] || rapiPeran_(p); }
/* Label yang persis sama dengan kunci peran (mis. Label "MANAGER" untuk peran MANAGER)
 * berasal dari isian otomatis versi lama, bukan label pilihan Direktur. */
function labelSah_(label, peran) { var l = String(label || '').trim(); return l && l !== String(peran) ? l : ''; }
/* Kunci peran buatan sendiri yang belum diberi label: MANAGER → Manager, KEPALA_TIM → Kepala Tim */
function rapiPeran_(p) {
  return String(p || '').split(/[_\s]+/).filter(Boolean)
    .map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }).join(' ') || String(p || '');
}

/* ---------------------------------------------------------------------
 * IDENTITAS & TEMA (endpoint publik terbatas — tanpa data bisnis)
 * ------------------------------------------------------------------- */
var TEMA_BAWAAN = {
  preset: 'Biru Mewah', mode: 'terang', radius: 16, kepadatan: 'normal', fontJudul: 'Montserrat', fontIsi: 'Inter',
  warna: { utama: '#0A5C9E', aksen: '#0A7FC2', gradA: '#0A7FC2', gradB: '#07457A', latar: '#F3F7FB', kartu: '#FFFFFF', teks: '#0D1B2A', teks2: '#5B6B7F', garis: '#DEE7F0', gelap: '#071E36', sukses: '#16A34A', peringatan: '#F5B301', bahaya: '#D92D20', grafik: ['#0A7FC2', '#E2B714', '#0E9F8E', '#6D5BD0', '#C2367F'] },
  kavling: { tersedia: '#22C55E', booking: '#FACC15', akad: '#3B82F6', bangun: '#F97316', selesai: '#9CA3AF', nonjual: '#374151', belum: '#E5E7EB' }
};
/* Identitas untuk pengguna yang sudah masuk: latar login dibuang karena hanya
 * dipakai di layar login dan ukurannya bisa ratusan KB di tiap boot. */
function identitasBoot_() {
  var id = identitas_();
  if (!id || !id.aset || !id.aset.LATAR_LOGIN) return id;
  var aset = Object.assign({}, id.aset); delete aset.LATAR_LOGIN;
  return Object.assign({}, id, { aset: aset });
}
function identitas_() {
  return cacheHitung_('identitas', ['Pengaturan', 'Aset_Aplikasi'], 3600, function () {
    var tema = settingJ_('TEMA', null) || TEMA_BAWAAN;
    var aset = {};
    ['LOGO_UTAMA', 'LOGO_IKON', 'FAVICON', 'LATAR_LOGIN'].forEach(function (j) {
      var a = DB.where('Aset_Aplikasi', function (r) { return r.Jenis === j && r.Aktif === 'YA'; }).sort(function (x, y) { return y.Versi - x.Versi; })[0];
      if (a && a.FileID && a.Ukuran < 400000) { try { var b = bacaBerkas_(a.FileID); aset[j] = b.url || ('data:' + b.mime + ';base64,' + b.b64); } catch (e) { } }
    });
    return {
      nama: setting_('APP_NAMA', 'Alfi Kheir Property'), tagline: setting_('APP_TAGLINE', 'Enterprise Housing ERP'),
      perusahaan: setting_('PERUSAHAAN', 'PT Alfi Kheir Property'), loginJudul: setting_('LOGIN_JUDUL', ''), loginSub: setting_('LOGIN_SUB', ''),
      loginPoin: settingJ_('LOGIN_POIN', null), tema: Object.assign({}, TEMA_BAWAAN, tema, { warna: Object.assign({}, TEMA_BAWAAN.warna, (tema || {}).warna || {}), kavling: Object.assign({}, TEMA_BAWAAN.kavling, (tema || {}).kavling || {}) }),
      masuk: infoMasuk_(), animasi: setting_('ANIMASI', 'normal'), kecepatan: setting_('ANIMASI_KECEPATAN', '1'), aset: aset, versi: APP_VERSION
    };
  });
}
function apiIdentitas_() { return ok_(identitas_()); }

/* ---------------------------------------------------------------------
 * BOOT — satu panggilan setelah login: profil, izin, menu, master, ringkas
 * ------------------------------------------------------------------- */
var MENU_SEMUA = [
  { id: 'dashboard', label: 'Dashboard', ikon: 'grid' },
  { id: 'konsumen', label: 'Konsumen & KPR', ikon: 'users' },
  { id: 'pipeline', label: 'Pipeline KPR', ikon: 'kanban' },
  { id: 'kavling', label: 'Peta Kavling', ikon: 'map' },
  { id: 'pembangunan', label: 'Pembangunan', ikon: 'hammer' },
  { id: 'keuangan', label: 'Keuangan', ikon: 'wallet' },
  { id: 'pembelian', label: 'Pembelian', ikon: 'box' },
  { id: 'absensi', label: 'Absensi', ikon: 'camera' },
  { id: 'statistik', label: 'Statistik', ikon: 'chart' },
  { id: 'leaderboard', label: 'Leaderboard', ikon: 'trophy' },
  { id: 'laporan', label: 'Laporan', ikon: 'file' },
  { id: 'dokumen', label: 'Dokumen Resmi', ikon: 'stamp' },
  { id: 'panel', label: 'Pengaturan', ikon: 'settings' }
];
function menuUntuk_(ctx) {
  var b = function (k, v) { return boleh_(ctx, k, v); }, kl = izin_(ctx, 'konsumen.lihat');
  var syarat = {
    dashboard: true, absensi: true, konsumen: kl !== '' && kl !== 'TIDAK', pipeline: kl === 'LINGKUP' || kl === 'SEMUA',
    kavling: b('kavling.lihat'), pembangunan: b('bangun.lihat'), keuangan: b('keuangan.lihat'),
    pembelian: b('material.lihat') || b('material.ajukan') || b('material.proses'), statistik: !!izin_(ctx, 'statistik'),
    leaderboard: b('leaderboard'), laporan: !!izin_(ctx, 'laporan'), dokumen: !!izin_(ctx, 'dokresmi.buat') && izin_(ctx, 'dokresmi.buat') !== 'TIDAK', panel: isDirektur_(ctx) || boleh_(ctx, 'serahterima.konfirmasi')
  };
  var atur = (settingJ_('MENU', {}) || {})[ctx.user.Peran] || {};
  var hasil = MENU_SEMUA.filter(function (m) { return syarat[m.id] && !(atur[m.id] && atur[m.id].sembunyi); }).map(function (m) {
    var a = atur[m.id] || {}; return { id: m.id, label: a.label || m.label, ikon: a.ikon || m.ikon, urut: a.urut == null ? MENU_SEMUA.indexOf(m) : Number(a.urut) };
  });
  return hasil.sort(function (x, y) { return x.urut - y.urut; });
}
function apiBoot_(ctx) {
  var u = ctx.user, izin = {};
  DAFTAR_IZIN.forEach(function (z) { izin[z.k] = izin_(ctx, z.k); });
  var master = {};
  ['BANK', 'SUMBER', 'PEKERJAAN', 'JENIS_DOKUMEN', 'KATEGORI_MASUK', 'KATEGORI_KELUAR', 'ALASAN_MENUNGGU', 'HASIL_BANK', 'SATUAN', 'STATUS_NIKAH', 'ALASAN_BATAL', 'TIPE_RUMAH', 'KANAL_INTERAKSI'].forEach(function (k) {
    master[k] = master_(k).map(function (r) { return { kode: r.Kode, nama: r.Nama, data: r.Data || {} }; });
  });
  var proyek = DB.aktif('Proyek').map(function (p) { return pilih_(p, ['ID', 'Kode', 'Nama', 'Lokasi', 'Tipe', 'Lat', 'Lng', 'RadiusM', 'JumlahKavling']); });
  var tahap = DB.aktif('Tahap_Proyek').map(function (t) { return pilih_(t, ['ID', 'ProyekID', 'Kode', 'Nama']); });
  var marketing = DB.where('Master_Marketing', function (m) { return m.Aktif !== 'TIDAK'; }).map(function (m) { return pilih_(m, ['ID', 'Nama', 'Tipe', 'Foto', 'PenggunaID']); });
  var integritas = isDirektur_(ctx) ? J_(prop_('AUDIT_INTEGRITAS', ''), null) : null;
  var belumDibaca = DB.where('Notifikasi', function (n) { return !n.Dibaca && (n.Untuk === u.ID || n.Untuk === 'PERAN:' + u.Peran); }).length;
  return ok_({
    user: profilPublik_(u), izin: izin, menu: menuUntuk_(ctx), identitas: identitasBoot_(), master: master, proyek: proyek, tahap: tahap, marketing: marketing,
    status: STATUS_KONSUMEN, jalur: JALUR, tahapBangun: tahapAktif_(), integritas: integritas, belumDibaca: belumDibaca,
    aturan: { batasMundur: aturan_('BATAS_MUNDUR_HARI', null, 3), minFoto: aturan_('MIN_FOTO', null, 2), minProgresAkad: aturan_('MIN_PROGRES_AKAD', null, 0), potonganBatal: aturan_('POTONGAN_BATAL', null, 50), jedaMaks: aturan_('JEDA_MAKS_HARI', null, 14) },
    pengaturan: { kartuDashboard: (settingJ_('DASHBOARD_KARTU', {}) || {})[u.Peran] || null, demo: prop_('MODE_DEMO') === 'YA', simulasi: typeof __AKP_DEMO__ !== 'undefined', appUrl: setting_('APP_URL', '') },
    server: nowIso_(), versi: APP_VERSION
  });
}

function apiNotifDaftar_(ctx) {
  var u = ctx.user, list = DB.where('Notifikasi', function (n) { return n.Untuk === u.ID || n.Untuk === 'PERAN:' + u.Peran; });
  list = list.slice(-80).reverse();
  return ok_({ daftar: list, belumDibaca: list.filter(function (n) { return !n.Dibaca; }).length });
}
function apiNotifBaca_(ctx, d) {
  var u = ctx.user, ids = d.semua ? DB.where('Notifikasi', function (n) { return !n.Dibaca && (n.Untuk === u.ID || n.Untuk === 'PERAN:' + u.Peran); }).map(function (n) { return n.ID; }) : (d.ids || []);
  if (ids.length) DB.updateMany('Notifikasi', ids.map(function (id) { return { ID: id, Dibaca: nowIso_() }; }));
  return ok_({ dibaca: ids.length });
}

/* Lihat berkas: izin dicek per jenis sumber; akses dokumen rahasia dicatat */
function apiBerkasLihat_(ctx, d) {
  var id = str_(d.id), sumber = str_(d.sumber), fileId = '', jenis = '', ksm = '';
  if (sumber === 'dokumen') {
    var dk = DB.get('Dokumen_Konsumen', id); if (!dk) throw galat_('Dokumen tidak ditemukan.', 'NOT_FOUND');
    var k = DB.get('Konsumen', dk.KonsumenID); cekLingkupKonsumen_(ctx, k);
    var aturanDok = jenisDokumen_(dk.Jenis), rahasia = aturanDok.rahasia === 'RAHASIA';
    var bisa = izin_(ctx, 'dokumen.lihat') === 'PENUH' || (izin_(ctx, 'dokumen.lihat') === 'TERBATAS' && !rahasia);
    if (rahasia && !boleh_(ctx, 'dokumen.rahasia') && !isDirektur_(ctx)) bisa = false;
    if ((aturanDok.lihat || []).length && !isDirektur_(ctx) && aturanDok.lihat.indexOf(ctx.user.Peran) === -1) bisa = false;
    DB.insert('Log_Akses_Dokumen', { Waktu: nowIso_(), UserID: ctx.user.ID, Nama: ctx.user.Nama, Peran: ctx.user.Peran, DokumenID: id, Jenis: dk.Jenis, KonsumenID: dk.KonsumenID, Aksi: d.unduh ? 'UNDUH' : 'LIHAT', Hasil: bisa ? 'DIIZINKAN' : 'DITOLAK' });
    if (!bisa) { auditGagal_(ctx.user, 'AKSES_DOKUMEN_DITOLAK', 'Dokumen_Konsumen', id, dk.Jenis); throw galat_('Anda tidak berwenang membuka dokumen ' + dk.Jenis + '. Percobaan ini tercatat.', 'FORBIDDEN'); }
    fileId = dk.FileID; jenis = dk.Jenis; ksm = dk.KonsumenID;
  } else if (sumber === 'foto') {
    if (!boleh_(ctx, 'bangun.lihat') && !isDirektur_(ctx)) throw galat_('Tidak berwenang.', 'FORBIDDEN');
    var f = DB.get('Foto_Progres', id); if (!f) throw galat_('Foto tidak ditemukan.', 'NOT_FOUND'); fileId = f.FileID;
  } else if (sumber === 'bukti') {
    var rw = DB.get('Riwayat_Status', id);
    if (rw) { cekLingkupKonsumen_(ctx, DB.get('Konsumen', rw.KonsumenID)); fileId = rw.BuktiID; }
    else {
      var tk = DB.get('Transaksi_Keuangan', id);
      if (tk) { if (!boleh_(ctx, 'keuangan.lihat') && !(boleh_(ctx, 'keuangan.catat') && tk.Pengaju === ctx.user.ID)) throw galat_('Tidak berwenang.', 'FORBIDDEN'); fileId = tk.BuktiID; }
      else {
        var pb = DB.get('Pembelian_Material', id); if (!pb) throw galat_('Bukti tidak ditemukan.', 'NOT_FOUND');
        if (!boleh_(ctx, 'material.lihat') && !boleh_(ctx, 'material.proses')) throw galat_('Tidak berwenang.', 'FORBIDDEN');
        fileId = d.jenis === 'terima' ? pb.FotoTerimaID : pb.NotaID;
      }
    }
  } else if (sumber === 'harian') {
    wajibIzin_(ctx, 'bangun.lihat');
    var lh = DB.get('Laporan_Harian', id); if (!lh) throw galat_('Laporan tidak ditemukan.', 'NOT_FOUND'); fileId = lh.FotoID;
  } else if (sumber === 'proyek') {
    wajibIzin_(ctx, 'kavling.lihat');
    var pj = DB.get('Proyek', id); if (!pj || !pj.Foto) throw galat_('Foto proyek tidak ada.', 'NOT_FOUND'); fileId = String(pj.Foto).replace(/^file:/, '');
  } else if (sumber === 'qc') {
    wajibIzin_(ctx, 'bangun.lihat');
    var q = DB.get('QC_Unit', id); if (!q) throw galat_('Foto QC tidak ditemukan.', 'NOT_FOUND'); fileId = q.FotoID;
  } else if (sumber === 'koreksi') {
    var kr = DB.get('Permintaan_Koreksi', id); if (!kr) throw galat_('Permintaan tidak ditemukan.', 'NOT_FOUND');
    if (!isDirektur_(ctx) && kr.Pengaju !== ctx.user.ID) throw galat_('Tidak berwenang.', 'FORBIDDEN');
    fileId = kr.Data && kr.Data.buktiId;
  } else if (sumber === 'absen') {
    var ab = DB.get('Absensi', id); if (!ab) throw galat_('Foto absensi tidak ditemukan.', 'NOT_FOUND');
    if (!isDirektur_(ctx) && ab.UserID !== ctx.user.ID) throw galat_('Tidak berwenang.', 'FORBIDDEN');
    fileId = d.jenis === 'PULANG' ? ab.FotoPulang : ab.FotoMasuk;
  } else if (sumber === 'wajah') {
    var wj = DB.get('Wajah', id); if (!wj) throw galat_('Data wajah tidak ditemukan.', 'NOT_FOUND');
    var bolehWj = isDirektur_(ctx) || wj.UserID === ctx.user.ID;
    DB.insert('Log_Akses_Dokumen', { Waktu: nowIso_(), UserID: ctx.user.ID, Nama: ctx.user.Nama, Peran: ctx.user.Peran, DokumenID: id, Jenis: 'FOTO_WAJAH', KonsumenID: '', Aksi: d.unduh ? 'UNDUH' : 'LIHAT', Hasil: bolehWj ? 'DIIZINKAN' : 'DITOLAK' });
    if (!bolehWj) throw galat_('Tidak berwenang.', 'FORBIDDEN');
    fileId = wj.FotoID;
  } else if (sumber === 'cuti') {
    var ct = DB.get('Cuti', id); if (!ct) throw galat_('Pengajuan tidak ditemukan.', 'NOT_FOUND');
    if (!isDirektur_(ctx) && ct.UserID !== ctx.user.ID) throw galat_('Tidak berwenang.', 'FORBIDDEN');
    fileId = ct.LampiranID;
  } else throw galat_('Sumber berkas tidak dikenal.', 'VALIDATION');
  if (!fileId) throw galat_('Berkas belum diunggah.', 'NOT_FOUND');
  var hasil = bacaBerkas_(fileId); hasil.jenis = jenis; hasil.konsumenId = ksm;
  return { success: true, data: hasil, _tanpaAudit: true };
}

/* Pencarian global (bilah atas): unit, konsumen, berkas, transaksi */
function apiCariGlobal_(ctx, d) {
  var q = str_(d.q).toLowerCase(); if (q.length < 2) return ok_([]);
  var hasil = [], kl = izin_(ctx, 'konsumen.lihat');
  if (kl && kl !== 'TIDAK') {
    konsumenTerlihat_(ctx).forEach(function (k) {
      if (hasil.length < 25 && (k.Nama.toLowerCase().indexOf(q) > -1 || k.NoReg.toLowerCase().indexOf(q) > -1 || String(k.WhatsApp).indexOf(q) > -1))
        hasil.push({ jenis: 'Konsumen', judul: k.Nama, sub: k.NoReg + ' · ' + k.WhatsApp, link: 'konsumen/' + k.ID });
    });
  }
  if (boleh_(ctx, 'kavling.lihat')) DB.aktif('Unit').forEach(function (u) {
    if (hasil.length < 40 && u.Kode.toLowerCase().indexOf(q) > -1) hasil.push({ jenis: 'Unit', judul: u.Kode, sub: 'Tipe ' + u.Tipe + ' · ' + labelJual_(u), link: 'kavling?unit=' + encodeURIComponent(u.Kode) });
  });
  if (boleh_(ctx, 'keuangan.lihat')) DB.all('Transaksi_Keuangan').forEach(function (t) {
    if (hasil.length < 50 && String(t.Nomor).toLowerCase().indexOf(q) > -1) hasil.push({ jenis: 'Transaksi', judul: t.Nomor, sub: t.Kategori + ' · ' + rupiah_(t.Nominal), link: 'keuangan/' + t.ID });
  });
  return ok_(hasil);
}

/* Warmup cache (doGet ?w=pub|admin dan trigger keepWarm) */
function panaskan_(scope) {
  var c = CacheService.getScriptCache(), flag = 'warm_' + scope;
  if (scope !== 'setup' && c.get(flag)) return 'skip';
  c.put(flag, '1', scope === 'tick' ? 50 : 60);
  try {
    identitas_();
    ['Pengguna', 'Pengaturan', 'Peran_Izin', 'Master_Data', 'Aturan_Bisnis', 'Proyek', 'Unit', 'Konsumen', 'Transaksi_Unit', 'Progres_Fisik', 'Templat_Tahap'].forEach(function (t) { try { DB.all(t); } catch (e) { } });
  } catch (e) { return 'gagal: ' + e.message; }
  c.put('warm_last', JSON.stringify({ at: nowIso_(), scope: scope }), 21600);
  return 'ok';
}

;
/* ==== Konsumen.gs ==== */
/* =====================================================================
 * Konsumen.gs — CRM konsumen, transaksi unit, 11 status KPR, SLA,
 * koreksi, pembatalan, serah terima, berkas konsumen.
 * Server yang memutuskan: urutan, gerbang, tanggal, izin, lingkup.
 * ===================================================================== */
var STATUS_KONSUMEN = [
  { no: 1, nama: 'Konsumen baru', singkat: 'Baru' },
  { no: 2, nama: 'Survey / kunjungan', singkat: 'Survey' },
  { no: 3, nama: 'Booking fee', singkat: 'Booking' },
  { no: 4, nama: 'BI Checking / SLIK', singkat: 'SLIK' },
  { no: 5, nama: 'Pengumpulan berkas', singkat: 'Kumpul berkas' },
  { no: 6, nama: 'Berkas lengkap', singkat: 'Berkas lengkap' },
  { no: 7, nama: 'Berkas masuk bank', singkat: 'Masuk bank' },
  { no: 8, nama: 'SP3K terbit', singkat: 'SP3K' },
  { no: 9, nama: 'Persiapan akad', singkat: 'Prakad' },
  { no: 10, nama: 'Sudah akad', singkat: 'Akad' },
  { no: 11, nama: 'Serah terima rumah', singkat: 'Serah terima' }
];
var JALUR = [
  { kode: 'KPR', nama: 'KPR' }, { kode: 'CASH_KERAS', nama: 'Cash keras' },
  { kode: 'CASH_BERTAHAP', nama: 'Cash bertahap' }, { kode: 'KAPLING', nama: 'Kapling (tanah saja)' }
];
/* bukti wajib per status (jenis dokumen) */
var BUKTI_STATUS = { 3: 'BUKTI_BAYAR', 4: 'SLIK', 7: 'TANDA_TERIMA_BANK', 8: 'SP3K', 10: 'AKAD', 11: 'BAST' };
var SLA_BAWAAN = [
  { kode: 'KON_BER', nama: 'Berkas lengkap (KON BER)', status: 6, mulai: 3, satuan: 'KERJA', target: 7, targetMaks: 0, ambang: 2 },
  { kode: 'BANK_BER', nama: 'Berkas masuk bank (BANK BER)', status: 7, mulai: 6, satuan: 'KERJA', target: 5, targetMaks: 14, ambang: 2 },
  { kode: 'SP3K', nama: 'SP3K terbit', status: 8, mulai: 7, satuan: 'KERJA', target: 7, targetMaks: 0, ambang: 2 },
  { kode: 'AKAD', nama: 'Akad', status: 10, mulai: 8, satuan: 'KALENDER', target: 3, targetMaks: 7, ambang: 2 }
];
function namaStatus_(n) { var s = STATUS_KONSUMEN[n - 1]; return n === 0 ? 'Batal' : s ? s.nama : '-'; }

/* ---------------- lingkup data ---------------- */
function konsumenTerlihat_(ctx) {
  var kl = izin_(ctx, 'konsumen.lihat'), semua = DB.aktif('Konsumen');
  if (kl === 'SEMUA' || kl === 'TAGIHAN') return semua;
  if (kl === 'LINGKUP') {
    if (ctx.user.LingkupData === 'SEMUA') return semua;
    var m = ctx.user.MarketingID; return semua.filter(function (k) { return m && k.MarketingID === m; });
  }
  return [];
}
function bolehLihatKonsumen_(ctx, k) {
  if (!k) return false;
  var kl = izin_(ctx, 'konsumen.lihat');
  if (kl === 'SEMUA' || kl === 'TAGIHAN') return true;
  if (kl === 'LINGKUP') return ctx.user.LingkupData === 'SEMUA' || (!!ctx.user.MarketingID && k.MarketingID === ctx.user.MarketingID);
  return false;
}
function cekLingkupKonsumen_(ctx, k) {
  if (!k || k.Arsip === 'YA') throw galat_('Konsumen tidak ditemukan.', 'NOT_FOUND');
  if (!bolehLihatKonsumen_(ctx, k)) throw galat_('Konsumen ini di luar lingkup data Anda.', 'FORBIDDEN');
}
function lihatSensitif_(ctx) { return isDirektur_(ctx) || boleh_(ctx, 'konsumen.sensitif'); }
function bolehCatatStatus_(ctx, no) { return isDirektur_(ctx) || izin_(ctx, 'status.catat').split(',').map(function (x) { return Number(x); }).indexOf(no) > -1; }

/* ---------------- indeks cepat (sekali per eksekusi) ---------------- */
var _IDX = {};
function idxRiwayat_() { if (!_IDX.rw) _IDX.rw = kelompok_(DB.all('Riwayat_Status'), 'TransaksiID'); return _IDX.rw; }
function idxTrxKonsumen_() { if (!_IDX.tk) _IDX.tk = kelompok_(DB.all('Transaksi_Unit'), 'KonsumenID'); return _IDX.tk; }
function resetIdx_() { _IDX = {}; }
function trxUtama_(list) {
  list = list || [];
  var aktif = list.filter(function (t) { return t.Aktif === 'YA'; });
  var pool = aktif.length ? aktif : list;
  return pool.slice().sort(function (a, b) { return (b.Dibuat > a.Dibuat ? 1 : -1); })[0] || null;
}

/* ---------------- SLA ---------------- */
function aturanSla_(tgl) { var a = aturan_('SLA', tgl, null); return Array.isArray(a) && a.length ? a : SLA_BAWAAN; }
function tglStatusTerakhir_(riwayat, no) {
  var t = ''; (riwayat || []).forEach(function (r) { if (r.StatusNo === no && (r.Arah === 'MAJU' || r.Arah === 'HASIL_BANK' || r.Arah === 'IMPOR') && r.TglKejadian > t) t = r.TglKejadian; });
  return t;
}
function hariJeda_(riwayat, dari, sampai) {
  var n = 0, mulai = null;
  (riwayat || []).slice().sort(function (a, b) { return a.TglCatat < b.TglCatat ? -1 : 1; }).forEach(function (r) {
    if (r.Arah === 'JEDA') mulai = r.TglKejadian;
    else if (r.Arah === 'LANJUT' && mulai) { n += Math.max(0, selisihHari_(mulai > dari ? mulai : dari, r.TglKejadian)); mulai = null; }
  });
  if (mulai) n += Math.max(0, selisihHari_(mulai > dari ? mulai : dari, sampai));
  return Math.min(n, 9999);
}
/* hasil: {kode,nama,warna:HIJAU|KUNING|MERAH|JEDA|SELESAI|NA,hari,target,targetMaks,label} */
function slaTrx_(t, riwayat, libur) {
  if (!t || t.Jalur !== 'KPR' || t.Aktif !== 'YA') return { warna: t && t.StatusNo >= 10 ? 'SELESAI' : 'NA', label: t && t.StatusNo >= 10 ? 'Selesai' : '-' };
  if (t.StatusNo >= 10) return { warna: 'SELESAI', label: 'Selesai' };
  var aturanList = aturanSla_(), rule = null;
  aturanList.slice().sort(function (a, b) { return a.status - b.status; }).forEach(function (r) { if (!rule && r.status > t.StatusNo && r.mulai <= t.StatusNo) rule = r; });
  if (!rule) return { warna: 'NA', label: '-' };
  var mulai = tglStatusTerakhir_(riwayat, rule.mulai);
  if (!mulai) return { warna: 'NA', label: '-' };
  rule = aturanSla_(mulai).filter(function (r) { return r.kode === rule.kode; })[0] || rule;   // versi yang berlaku saat jam mulai
  var hariIni = hariIni_(), jeda = hariJeda_(riwayat, mulai, hariIni);
  var hari = hitungHari_(mulai, hariIni, rule.satuan, libur, jeda), batas = rule.targetMaks || rule.target;
  var sisa = batas - hari, warna = hari > batas ? 'MERAH' : (sisa <= (rule.ambang == null ? 2 : rule.ambang) ? 'KUNING' : 'HIJAU');
  var res = { kode: rule.kode, nama: rule.nama, hari: hari, target: rule.target, targetMaks: rule.targetMaks, satuan: rule.satuan, mulai: mulai, warna: warna, sisa: sisa };
  if (t.Menunggu === 'YA' && (!t.MenungguSampai || t.MenungguSampai >= hariIni)) { res.warna = 'JEDA'; res.label = 'Jeda SLA'; res.alasanJeda = t.MenungguAlasan || ''; }
  else res.label = warna === 'MERAH' ? 'Lewat batas (+' + (hari - batas) + ' hr)' : warna === 'KUNING' ? (sisa <= 0 ? 'Hari ini' : 'H-' + sisa) : 'On time';
  return res;
}

/* ---------------- daftar konsumen ---------------- */
function barisKonsumen_(ctx, k, units, mkt, libur) {
  var trxs = idxTrxKonsumen_()[k.ID] || [], t = trxUtama_(trxs), rw = t ? (idxRiwayat_()[t.ID] || []) : [];
  var u = t && t.UnitKode ? units[t.UnitKode] : null, m = mkt[k.MarketingID];
  var sla = t ? slaTrx_(t, rw, libur) : { warna: 'NA', label: '-' };
  var r = {
    id: k.ID, noReg: k.NoReg, nama: k.Nama, wa: k.WhatsApp, tglMasuk: k.TglMasuk, historis: k.DataHistoris === 'YA', nikLengkap: !!k.NIKHash,
    marketingId: k.MarketingID, marketing: m ? m.Nama : '-', sumber: k.Sumber,
    trxId: t ? t.ID : '', unit: t ? t.UnitKode : '', tipe: u ? u.Tipe : '', proyekId: u ? u.ProyekID : '', jalur: t ? t.Jalur : '', bank: t ? t.Bank : '',
    harga: t ? t.HargaDeal : 0, status: t ? (t.Batal === 'YA' ? 0 : t.StatusNo) : 0, batal: t ? t.Batal === 'YA' : false, lunas: t ? t.Lunas === 'YA' : false,
    tglStatus: t ? t.TglStatus : '', sla: sla, jumlahTrx: trxs.length, jeda: t ? t.Menunggu === 'YA' : false
  };
  if (izin_(ctx, 'konsumen.lihat') === 'TAGIHAN') { delete r.wa; delete r.sumber; delete r.sla; delete r.marketing; }
  return r;
}
function apiKonsumenDaftar_(ctx) {
  var kl = izin_(ctx, 'konsumen.lihat'); if (!kl || kl === 'TIDAK') throw galat_('Tidak berwenang melihat konsumen.', 'FORBIDDEN');
  var kunci = ctx.user.Peran + '_' + (kl === 'LINGKUP' && ctx.user.LingkupData !== 'SEMUA' ? ctx.user.MarketingID : 'all') + '_' + hariIni_();
  var data = cacheHitung_('ksmList_' + kunci, ['Konsumen', 'Transaksi_Unit', 'Riwayat_Status', 'Unit', 'Master_Marketing', 'Aturan_Bisnis', 'Hari_Libur'], 600, function () {
    var units = indeks_(DB.all('Unit'), 'Kode'), mkt = indeks_(DB.all('Master_Marketing'), 'ID'), libur = liburSet_();
    return konsumenTerlihat_(ctx).map(function (k) { return barisKonsumen_(ctx, k, units, mkt, libur); });
  });
  var rk = { total: data.length, proses: 0, akad: 0, overdue: 0, pemesanan: 0 };
  data.forEach(function (r) {
    if (r.status >= 3 && !r.batal) rk.pemesanan++;
    if (r.status >= 4 && r.status <= 9 && !r.batal && r.jalur === 'KPR') rk.proses++;
    if (r.status >= 8 && !r.batal) rk.akad++;
    if (r.sla && r.sla.warna === 'MERAH') rk.overdue++;
  });
  return ok_({ daftar: data, ringkas: rk });
}

/* ---------------- detail konsumen ---------------- */
function apiKonsumenDetail_(ctx, d) {
  var k = DB.get('Konsumen', d.id); cekLingkupKonsumen_(ctx, k);
  var tagihanSaja = izin_(ctx, 'konsumen.lihat') === 'TAGIHAN', sens = lihatSensitif_(ctx);
  var trxs = (idxTrxKonsumen_()[k.ID] || []).slice().sort(function (a, b) { return a.Dibuat > b.Dibuat ? -1 : 1; });
  var units = indeks_(DB.all('Unit'), 'Kode'), proyek = indeks_(DB.all('Proyek'), 'ID'), libur = liburSet_(), m = DB.get('Master_Marketing', k.MarketingID);
  var konsumen = {
    id: k.ID, noReg: k.NoReg, nama: k.Nama, wa: tagihanSaja ? '' : k.WhatsApp, nikMask: tagihanSaja ? '' : k.NIKMask, nikAda: !!k.NIKHash,
    alamat: sens ? k.Alamat : (k.Alamat ? '••••••••' : ''), pekerjaan: k.Pekerjaan, penghasilan: sens ? k.Penghasilan : null,
    statusNikah: k.StatusNikah, sumber: k.Sumber, marketingId: k.MarketingID, marketing: m ? m.Nama : '-', marketingTipe: m ? m.Tipe : '',
    tglMasuk: k.TglMasuk, historis: k.DataHistoris === 'YA', catatan: k.Catatan, dibuat: k.Dibuat, sensitif: sens
  };
  var psg = DB.one('Pasangan_Konsumen', function (p) { return p.KonsumenID === k.ID; });
  var pasangan = psg && !tagihanSaja ? { id: psg.ID, nama: psg.Nama, wa: psg.WhatsApp, nikMask: psg.NIKMask, pekerjaan: psg.Pekerjaan, penghasilan: sens ? psg.Penghasilan : null } : null;
  var daftarTrx = trxs.map(function (t) {
    var rw = (idxRiwayat_()[t.ID] || []).slice().sort(function (a, b) { return a.TglCatat > b.TglCatat ? -1 : 1; });
    var u = units[t.UnitKode], p = u ? proyek[u.ProyekID] : null, kunci = t.StatusNo >= 10;
    var tg = DB.where('Tagihan_Konsumen', function (x) { return x.TransaksiUnitID === t.ID; });
    var bayar = DB.where('Transaksi_Keuangan', function (x) { return x.TransaksiUnitID === t.ID && x.Jenis === 'MASUK'; }).map(function (x) { return pilih_(x, ['ID', 'Nomor', 'Tanggal', 'Kategori', 'Nominal', 'Status', 'Keterangan']); });
    var terbayar = bayar.filter(function (x) { return x.Status === 'DISETUJUI'; }).reduce(function (s, x) { return s + x.Nominal; }, 0);
    var o = {
      id: t.ID, unit: t.UnitKode, jalur: t.Jalur, bank: t.Bank, harga: t.HargaDeal, plafon: t.Plafon, dp: t.DP, siklus: t.Siklus, status: t.StatusNo, tglStatus: t.TglStatus,
      aktif: t.Aktif === 'YA', batal: t.Batal === 'YA', tglBatal: t.TglBatal, alasanBatal: t.AlasanBatal, lunas: t.Lunas === 'YA', menunggu: t.Menunggu === 'YA', menungguSampai: t.MenungguSampai,
      perkiraanAkad: t.PerkiraanAkad, danaAkadSiap: t.DanaAkadSiap === 'YA', historis: t.DataHistoris === 'YA', terkunci: kunci, hargaTerkunci: t.StatusNo >= 8,
      unitInfo: u ? { kode: u.Kode, tipe: u.Tipe, segmen: u.Segmen, lt: u.LuasTanah, lb: u.LuasBangunan, harga: u.HargaStandar, statusJual: u.StatusJual, statusBangun: u.StatusBangun, progres: u.Progres, target: u.TargetSelesai, pengawas: namaPengguna_(u.PengawasID), foto: fotoUnit_(u), proyek: p ? p.Nama : '', proyekKode: p ? p.Kode : '', lokasi: p ? p.Lokasi : '' } : null,
      sla: slaTrx_(t, rw, libur), riwayat: tagihanSaja ? [] : rw.map(function (r) { return pilih_(r, ['ID', 'StatusNo', 'Siklus', 'Arah', 'TglKejadian', 'TglCatat', 'OlehNama', 'Catatan', 'Kendala', 'BuktiID', 'Selisih', 'Ekstra']); }),
      tagihan: tg, pembayaran: bayar, terbayar: terbayar, berikut: tagihanSaja ? null : statusBerikut_(ctx, t)
    };
    return o;
  });
  var koreksi = DB.where('Permintaan_Koreksi', function (r) { return r.Status === 'MENUNGGU' && (r.EntitasID === k.ID || trxs.some(function (t) { return t.ID === r.EntitasID; })); });
  var dok = tagihanSaja ? [] : DB.where('DE_Dokumen', function (x) { return x.KonsumenID === k.ID; }).map(function (x) { return pilih_(x, ['ID', 'Kode', 'Nomor', 'Status', 'Terbit', 'Dibuat']); });
  return ok_({ konsumen: konsumen, pasangan: pasangan, transaksi: daftarTrx, koreksiMenunggu: koreksi, dokumenResmi: dok, bolehUbah: boleh_(ctx, 'konsumen.ubah'), tagihanSaja: tagihanSaja });
}
function namaPengguna_(id) { var u = id ? DB.get('Pengguna', id) : null; return u ? u.Nama : ''; }

/* Status yang boleh dituju berikutnya + syaratnya (untuk tombol "Ubah Status") */
function statusBerikut_(ctx, t) {
  if (t.Aktif !== 'YA') return null;
  var s = t.StatusNo, tujuan = null, cash = t.Jalur === 'CASH_KERAS' || t.Jalur === 'CASH_BERTAHAP';
  if (s < 3) tujuan = s + 1;
  else if (t.Jalur === 'KPR') tujuan = s < 10 ? s + 1 : (s === 10 ? 11 : null);
  else if (cash && s === 3) tujuan = 11;
  if (!tujuan || tujuan > 11) return { selesai: true, pesan: t.Jalur === 'KAPLING' && s >= 3 ? (t.Lunas === 'YA' ? 'Kapling lunas — transaksi selesai.' : 'Kapling: catat pelunasan hingga lunas.') : 'Transaksi selesai.' };
  var syarat = [], bukti = BUKTI_STATUS[tujuan] || '';
  if (tujuan === 2) syarat.push('Catatan kunjungan wajib');
  if (tujuan === 3) syarat.push('Kavling berstatus Tersedia', 'Jalur bayar dipilih', 'Nominal booking > 0', 'Bukti pembayaran');
  if (tujuan === 6) syarat.push('KTP diunggah & diperiksa', 'Dokumen wajib sesuai checklist bank');
  if (tujuan === 7) syarat.push('Bank dipilih', 'Foto tanda terima bank');
  if (tujuan === 9) syarat.push('Dana akad siap tercatat');
  if (tujuan === 10) syarat.push('Scan akad', 'Progres fisik ≥ ' + aturan_('MIN_PROGRES_AKAD', null, 0) + '%');
  if (tujuan === 11) syarat.push(cash ? 'Pelunasan penuh berbukti' : 'Sudah akad', 'Unit Siap Serah Terima (lolos QC)', 'Berita acara serah terima', 'Diajukan Admin KPR, dikonfirmasi Direktur');
  var bisa = tujuan === 11 ? (boleh_(ctx, 'status.ajukanSerahTerima') || isDirektur_(ctx)) : bolehCatatStatus_(ctx, tujuan);
  return { tujuan: tujuan, nama: namaStatus_(tujuan), bukti: bukti, syarat: syarat, bisa: bisa, alasanTidak: bisa ? '' : 'Status ini dicatat oleh peran lain.', menungguSt: !!DB.one('Permintaan_Koreksi', function (r) { return r.Jenis === 'SERAH_TERIMA' && r.EntitasID === t.ID && r.Status === 'MENUNGGU'; }) };
}

/* ---------------- simpan konsumen ---------------- */
function apiKonsumenCekDuplikat_(ctx, d) {
  var nikH = d.nik ? hashNik_(d.nik) : '', wa = hp08_(d.wa), nama = str_(d.nama).toLowerCase(), hasil = [];
  DB.aktif('Konsumen').forEach(function (k) {
    if (d.kecuali && k.ID === d.kecuali) return;
    var alasan = [];
    if (nikH && k.NIKHash === nikH) alasan.push('NIK sama');
    if (wa && hp08_(k.WhatsApp) === wa) alasan.push('WhatsApp sama');
    if (!alasan.length && nama.length > 3 && wa && k.Nama.toLowerCase().indexOf(nama.split(' ')[0]) === 0 && hp08_(k.WhatsApp).slice(0, 8) === wa.slice(0, 8)) alasan.push('Nama & WhatsApp mirip');
    if (alasan.length) hasil.push({ id: k.ID, noReg: k.NoReg, nama: bolehLihatKonsumen_(ctx, k) ? k.Nama : k.Nama.charAt(0) + '•••', alasan: alasan, keras: alasan[0] !== 'Nama & WhatsApp mirip', bisaBuka: bolehLihatKonsumen_(ctx, k) });
  });
  return ok_(hasil);
}
function noRegBaru_(tgl) {
  var th = String(tgl || hariIni_()).slice(0, 4), k = 'SEQ_REG_' + th, n = Number(prop_(k, '0'));
  if (!n) DB.all('Konsumen').forEach(function (x) { var m = String(x.NoReg).match(/^REG-(\d{4})-(\d+)$/); if (m && m[1] === th) n = Math.max(n, Number(m[2])); });
  n++; setProp_(k, String(n));
  return 'REG-' + th + '-' + ('0000' + n).slice(-4);
}
function apiKonsumenSimpan_(ctx, d) {
  wajibIzin_(ctx, 'konsumen.ubah');
  var baru = !d.id, lama = baru ? null : DB.get('Konsumen', d.id);
  if (!baru) cekLingkupKonsumen_(ctx, lama);
  var nik = String(d.nik || '').replace(/\D/g, ''), wa = hp08_(d.wa);
  var f = {};
  if (!str_(d.nama)) f.nama = 'Nama wajib diisi.';
  if (!hpValid_(wa)) f.wa = 'Nomor WhatsApp tidak valid (format 08…).';
  if (baru && nik.length !== 16) f.nik = 'NIK harus 16 digit.';
  if (!baru && nik && nik.length !== 16) f.nik = 'NIK harus 16 digit.';
  if (baru && !str_(d.sumber)) f.sumber = 'Sumber konsumen wajib dipilih.';
  if (Object.keys(f).length) throw galat_('Periksa kembali isian.', 'VALIDATION', f);
  // anti-duplikat
  var nikH = nik ? hashNik_(nik) : (lama ? lama.NIKHash : '');
  var dupNik = nik ? DB.one('Konsumen', function (k) { return k.NIKHash === nikH && k.ID !== d.id && k.Arsip !== 'YA'; }) : null;
  if (dupNik) throw galat_('NIK sudah terdaftar atas konsumen ' + (bolehLihatKonsumen_(ctx, dupNik) ? dupNik.Nama : '(di luar lingkup Anda)') + ' (' + dupNik.NoReg + ').', 'DUPLIKAT', { nik: 'NIK sudah terdaftar.', _id: dupNik.ID, _noReg: dupNik.NoReg });
  var dupWa = DB.one('Konsumen', function (k) { return hp08_(k.WhatsApp) === wa && k.ID !== d.id && k.Arsip !== 'YA'; });
  if (dupWa) {
    if (!isDirektur_(ctx) && !d._disetujuiDirektur) {
      if (d.ajukanPengecualian) {
        var kr = buatKoreksi_(ctx, 'PENGECUALIAN_WA', 'Konsumen', d.id || '', 'Nomor WA ' + wa + ' sama dengan ' + dupWa.NoReg, Object.assign({}, d, { nik: nik }), '', wa, d.alasan || 'Nomor keluarga');
        return ok_({ menunggu: true, koreksiId: kr.ID }, 'Pengecualian nomor WhatsApp diajukan ke Direktur.');
      }
      throw galat_('Nomor WhatsApp sudah dipakai konsumen ' + dupWa.NoReg + '. Ajukan pengecualian ke Direktur bila nomor keluarga.', 'DUPLIKAT_WA', { wa: 'Nomor WhatsApp sudah dipakai.', _id: dupWa.ID, _noReg: dupWa.NoReg });
    }
    if (isDirektur_(ctx) && !d._disetujuiDirektur && !str_(d.alasan)) throw galat_('Nomor WhatsApp sama dengan ' + dupWa.NoReg + '. Isi alasan pengecualian untuk melanjutkan.', 'DUPLIKAT_WA', { wa: 'Isi alasan pengecualian.' });
  }
  // kunci pasca akad
  if (!baru) {
    var akad = (idxTrxKonsumen_()[lama.ID] || []).some(function (t) { return t.StatusNo >= 10 && t.Batal !== 'YA'; });
    if (akad || lama.DataHistoris === 'YA') {
      if (!isDirektur_(ctx)) throw galat_(akad ? 'Data konsumen terkunci setelah akad. Ajukan Permintaan Koreksi ke Direktur.' : 'Data historis hanya bisa dikoreksi Direktur.', 'TERKUNCI');
      if (!str_(d.alasan)) throw galat_('Alasan wajib diisi untuk mengubah data terkunci.', 'VALIDATION', { alasan: 'Alasan wajib.' });
      verifikasiPin_(ctx.user, d.pinKonfirmasi);
    }
  }
  var mid = str_(d.marketingId);
  if (ctx.user.Peran === 'MARKETING' && ctx.user.MarketingID) mid = baru ? ctx.user.MarketingID : lama.MarketingID;
  var obj = {
    Nama: str_(d.nama), WhatsApp: wa, Pekerjaan: str_(d.pekerjaan), StatusNikah: str_(d.statusNikah) || 'Belum menikah',
    Sumber: str_(d.sumber) || (lama ? lama.Sumber : ''), MarketingID: mid || (lama ? lama.MarketingID : ''), Catatan: str_(d.catatan), Diperbarui: nowIso_()
  };
  if (baru || lihatSensitif_(ctx) || d.alamat !== undefined && d.alamat !== '••••••••') { if (d.alamat !== undefined && d.alamat !== '••••••••') obj.Alamat = str_(d.alamat); }
  if (d.penghasilan !== undefined && d.penghasilan !== null && d.penghasilan !== '') obj.Penghasilan = num_(d.penghasilan);
  if (nik) { obj.NIKHash = nikH; obj.NIKMask = maskNik_(nik); obj.NIKEnc = enkripsi_(nik); }
  var k;
  if (baru) {
    var tgl = tglValid_(d.tglMasuk) && d.tglMasuk <= hariIni_() ? d.tglMasuk : hariIni_();
    obj.ID = DB.idBaru('Konsumen'); obj.NoReg = noRegBaru_(tgl); obj.TglMasuk = tgl; obj.Dibuat = nowIso_(); obj.DibuatOleh = ctx.user.ID;
    k = DB.insert('Konsumen', obj);
    var t = DB.insert('Transaksi_Unit', { KonsumenID: k.ID, Jalur: str_(d.jalur) || 'KPR', Siklus: 1, StatusNo: 1, TglStatus: tgl, Aktif: 'YA', MarketingID: obj.MarketingID, Dibuat: nowIso_(), Diperbarui: nowIso_() });
    DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: 1, Siklus: 1, Arah: 'MAJU', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: 'Konsumen baru dicatat', Selisih: selisihHari_(tgl, hariIni_()) });
    audit_(ctx, 'KONSUMEN_TAMBAH', 'Konsumen', k.ID, null, { NoReg: k.NoReg, Nama: k.Nama, WA: wa, Sumber: obj.Sumber }, dupWa ? 'Pengecualian WA: ' + (d.alasan || '') : '');
  } else {
    var sebelum = pilih_(lama, ['Nama', 'WhatsApp', 'Alamat', 'Pekerjaan', 'Penghasilan', 'StatusNikah', 'Sumber', 'MarketingID', 'NIKMask']);
    k = DB.update('Konsumen', lama.ID, obj);
    audit_(ctx, 'KONSUMEN_UBAH', 'Konsumen', k.ID, sebelum, pilih_(k, Object.keys(sebelum)), d.alasan || '');
  }
  // pasangan
  if (d.pasangan && str_(d.pasangan.nama)) {
    var ps = DB.one('Pasangan_Konsumen', function (p) { return p.KonsumenID === k.ID; }), pn = String(d.pasangan.nik || '').replace(/\D/g, '');
    var po = { KonsumenID: k.ID, Nama: str_(d.pasangan.nama), WhatsApp: hp08_(d.pasangan.wa), Pekerjaan: str_(d.pasangan.pekerjaan) };
    if (d.pasangan.penghasilan !== undefined && d.pasangan.penghasilan !== null && d.pasangan.penghasilan !== '') po.Penghasilan = num_(d.pasangan.penghasilan);
    if (pn) { po.NIKHash = hashNik_(pn); po.NIKMask = maskNik_(pn); po.NIKEnc = enkripsi_(pn); }
    if (ps) DB.update('Pasangan_Konsumen', ps.ID, po); else DB.insert('Pasangan_Konsumen', po);
  }
  if (baru) { kirimNotif_('KONSUMEN_BARU', { nama: k.Nama, hp: k.WhatsApp }, { noReg: k.NoReg }, k.ID); crmUpsertKonsumen_(k); }
  else crmUpsertKonsumen_(k);
  return ok_({ id: k.ID, noReg: k.NoReg }, baru ? 'Konsumen ' + k.Nama + ' tercatat (' + k.NoReg + ').' : 'Data konsumen diperbarui.');
}
function apiKonsumenLihatSensitif_(ctx, d) {
  var k = DB.get('Konsumen', d.id); cekLingkupKonsumen_(ctx, k);
  var bisa = lihatSensitif_(ctx);
  DB.insert('Log_Akses_Dokumen', { Waktu: nowIso_(), UserID: ctx.user.ID, Nama: ctx.user.Nama, Peran: ctx.user.Peran, DokumenID: k.ID, Jenis: 'DATA_SENSITIF', KonsumenID: k.ID, Aksi: 'LIHAT_NIK', Hasil: bisa ? 'DIIZINKAN' : 'DITOLAK' });
  if (!bisa) { auditGagal_(ctx.user, 'AKSES_SENSITIF_DITOLAK', 'Konsumen', k.ID, 'NIK'); throw galat_('Anda tidak berwenang melihat NIK lengkap. Percobaan ini tercatat.', 'FORBIDDEN'); }
  var psg = DB.one('Pasangan_Konsumen', function (p) { return p.KonsumenID === k.ID; });
  audit_(ctx, 'LIHAT_DATA_SENSITIF', 'Konsumen', k.ID, '', 'NIK, alamat, penghasilan');
  return ok_({ nik: dekripsi_(k.NIKEnc), alamat: k.Alamat, penghasilan: k.Penghasilan, nikPasangan: psg ? dekripsi_(psg.NIKEnc) : '' });
}

/* ---------------- transaksi & status ---------------- */
function trx_(id) { var t = DB.get('Transaksi_Unit', id); if (!t) throw galat_('Transaksi tidak ditemukan.', 'NOT_FOUND'); return t; }
function apiTransaksiBaru_(ctx, d) {
  wajibIzin_(ctx, 'konsumen.ubah');
  var k = DB.get('Konsumen', d.konsumenId); cekLingkupKonsumen_(ctx, k);
  var t = DB.insert('Transaksi_Unit', { KonsumenID: k.ID, Jalur: str_(d.jalur) || 'KPR', Siklus: 1, StatusNo: 1, TglStatus: hariIni_(), Aktif: 'YA', MarketingID: k.MarketingID, Dibuat: nowIso_(), Diperbarui: nowIso_() });
  DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: 1, Siklus: 1, Arah: 'MAJU', TglKejadian: hariIni_(), TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: 'Transaksi baru untuk unit tambahan', Selisih: 0 });
  audit_(ctx, 'TRANSAKSI_BARU', 'Transaksi_Unit', t.ID, null, { konsumen: k.NoReg });
  return ok_({ id: t.ID }, 'Transaksi baru dibuat.');
}
/* Validasi tanggal kejadian: masa depan ditolak; mundur ≤ batas dengan alasan; lebih → persetujuan */
function cekTanggalKejadian_(ctx, tgl, sebelumnya, alasan) {
  var hariIni = hariIni_(), batas = Number(aturan_('BATAS_MUNDUR_HARI', null, 3));
  if (!tglValid_(tgl)) throw galat_('Tanggal kejadian tidak valid.', 'VALIDATION', { tglKejadian: 'Format tanggal tidak valid.' });
  if (tgl > hariIni) throw galat_('Tanggal kejadian tidak boleh di masa depan.', 'VALIDATION', { tglKejadian: 'Tanggal masa depan ditolak.' });
  var mundur = selisihHari_(tgl, hariIni);
  if (mundur > 0 && !str_(alasan)) throw galat_('Tanggal dimundurkan ' + mundur + ' hari — alasan wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib bila tanggal mundur.' });
  var perluSetuju = mundur > batas || (sebelumnya && tgl < sebelumnya);
  return { mundur: mundur, perluSetuju: perluSetuju && !isDirektur_(ctx), sebabSetuju: sebelumnya && tgl < sebelumnya ? 'sebelum milestone sebelumnya (' + tglIndo_(sebelumnya) + ')' : 'mundur ' + mundur + ' hari (batas ' + batas + ' hari)' };
}
function dokumenTerkini_(konsumenId) {
  var m = {};
  DB.where('Dokumen_Konsumen', function (x) { return x.KonsumenID === konsumenId && x.Arsip !== 'YA'; }).forEach(function (x) { if (!m[x.Jenis] || m[x.Jenis].Versi < x.Versi) m[x.Jenis] = x; });
  return m;
}
function jenisDokumen_(kode) { var r = DB.one('Master_Data', function (x) { return x.Kelompok === 'JENIS_DOKUMEN' && x.Kode === kode; }); return r ? Object.assign({ nama: r.Nama }, r.Data || {}) : { nama: kode }; }
function dokumenWajib_(bank) {
  return master_('JENIS_DOKUMEN').filter(function (r) { var w = (r.Data || {}).wajib || []; return w.indexOf('SEMUA') > -1 || (bank && w.indexOf(bank) > -1); }).map(function (r) { return r.Kode; });
}
function progresUnit_(kode) { var u = DB.get('Unit', kode); return u ? u.Progres : 0; }
function terbayarTrx_(trxId) { return DB.where('Transaksi_Keuangan', function (x) { return x.TransaksiUnitID === trxId && x.Jenis === 'MASUK' && x.Status === 'DISETUJUI'; }).reduce(function (s, x) { return s + x.Nominal; }, 0); }

function apiTransaksiStatus_(ctx, d) {
  var t = trx_(d.transaksiId), k = DB.get('Konsumen', t.KonsumenID); cekLingkupKonsumen_(ctx, k);
  if (t.Aktif !== 'YA') throw galat_('Transaksi tidak aktif (batal/selesai).', 'VALIDATION');
  var info = statusBerikut_(ctx, t);
  if (!info || info.selesai) throw galat_('Tidak ada status berikutnya untuk transaksi ini.', 'VALIDATION');
  var tujuan = Number(d.tujuan);
  if (tujuan !== info.tujuan) throw galat_('Status harus berurutan. Status berikutnya adalah "' + info.nama + '" — tidak boleh melompat atau mundur.', 'URUTAN');
  if (tujuan === 11) return ajukanSerahTerima_(ctx, t, k, d);
  if (!bolehCatatStatus_(ctx, tujuan)) throw galat_('Status "' + info.nama + '" dicatat oleh peran lain.', 'FORBIDDEN');
  var rw = idxRiwayat_()[t.ID] || [], tglSebelum = t.TglStatus, tgl = str_(d.tglKejadian) || hariIni_();
  var cek = cekTanggalKejadian_(ctx, tgl, tglSebelum, d.alasan);
  // gerbang diperiksa dulu, baru bukti disimpan (dipakai juga bila menunggu persetujuan)
  var buktiId = str_(d.buktiId);
  validasiGerbang_(ctx, t, k, tujuan, d, buktiId || (d.bukti && d.bukti.b64 ? 'BARU' : ''));
  if (d.bukti && d.bukti.b64) buktiId = simpanBukti_(k, BUKTI_STATUS[tujuan] || 'LAINNYA', d.bukti, ctx, t.ID).FileID;
  if (cek.perluSetuju) {
    var kr = buatKoreksi_(ctx, 'STATUS_TERLAMBAT', 'Transaksi_Unit', t.ID, k.Nama + ' → ' + namaStatus_(tujuan) + ' tgl ' + tglIndo_(tgl) + ' (' + cek.sebabSetuju + ')', Object.assign({}, d, { bukti: null, buktiId: buktiId }), namaStatus_(t.StatusNo), namaStatus_(tujuan), d.alasan);
    notifApp_(idDirektur_(), 'Status menunggu persetujuan', k.Nama + ': ' + namaStatus_(tujuan) + ' dengan tanggal ' + cek.sebabSetuju, 'panel/persetujuan', 'KOREKSI');
    return ok_({ menunggu: true, koreksiId: kr.ID }, 'Tanggal ' + cek.sebabSetuju + ' — perubahan status ditahan sampai disetujui Direktur.');
  }
  terapkanStatus_(ctx, t, k, tujuan, tgl, d, buktiId);
  return ok_({ id: t.ID, status: tujuan }, 'Status diperbarui: ' + namaStatus_(tujuan) + '.');
}
function simpanBukti_(k, jenis, berkas, ctx, trxId) {
  var fld = folderKonsumen_(k);
  var sv = simpanBerkas_(berkas, fld, jenis + '_' + k.NoReg + '_' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss') + extDari_(berkas.mime));
  var versi = DB.where('Dokumen_Konsumen', function (x) { return x.KonsumenID === k.ID && x.Jenis === jenis; }).reduce(function (m, x) { return Math.max(m, x.Versi); }, 0) + 1;
  return DB.insert('Dokumen_Konsumen', { KonsumenID: k.ID, TransaksiID: trxId || '', Jenis: jenis, Versi: versi, FileID: sv.id, NamaFile: sv.nama, Mime: sv.mime, Ukuran: sv.ukuran, Status: 'Diterima', Diunggah: nowIso_(), DiunggahOleh: ctx.user.ID, DiunggahNama: ctx.user.Nama });
}
function extDari_(m) { return m === 'application/pdf' ? '.pdf' : m === 'image/png' ? '.png' : m === 'image/webp' ? '.webp' : '.jpg'; }
function folderKonsumen_(k) {
  if (k.FolderID) { try { return DriveApp.getFolderById(k.FolderID); } catch (e) { } }
  var f = folder_('KONSUMEN').createFolder(k.NoReg + ' — ' + k.Nama);
  DB.update('Konsumen', k.ID, { FolderID: f.getId() }); k.FolderID = f.getId();
  return f;
}
function validasiGerbang_(ctx, t, k, tujuan, d, buktiId) {
  var f = {};
  if (BUKTI_STATUS[tujuan] && !buktiId && tujuan !== 11) f.bukti = 'Bukti wajib dilampirkan (' + (jenisDokumen_(BUKTI_STATUS[tujuan]).nama || BUKTI_STATUS[tujuan]) + ').';
  if (tujuan === 2 && !str_(d.catatan)) f.catatan = 'Catatan kunjungan wajib diisi.';
  if (tujuan === 3) {
    var u = DB.get('Unit', str_(d.unitKode));
    if (!u || u.Arsip === 'YA') f.unitKode = 'Kavling tidak ditemukan.';
    else {
      var bolehKapling = str_(d.jalur) === 'KAPLING' && u.StatusKhusus === 'TANAH_KAPLING';
      if (u.StatusJual !== 'TERSEDIA' || (u.StatusKhusus && !bolehKapling)) f.unitKode = 'Kavling ' + u.Kode + ' tidak tersedia (' + labelJual_(u) + ').';
      var lain = DB.one('Transaksi_Unit', function (x) { return x.UnitKode === u.Kode && x.Aktif === 'YA' && x.ID !== t.ID; });
      if (lain) f.unitKode = 'Kavling ' + u.Kode + ' sudah memiliki transaksi aktif.';
    }
    if (!JALUR.some(function (j) { return j.kode === str_(d.jalur); })) f.jalur = 'Jalur bayar wajib dipilih.';
    if (!(num_(d.nominal) > 0)) f.nominal = 'Nominal booking fee harus lebih dari 0.';
    if (str_(d.jalur) === 'KPR' && !(k.Penghasilan > 0) && !(num_(d.penghasilan) > 0)) f.penghasilan = 'Penghasilan wajib diisi untuk jalur KPR.';
  }
  if (tujuan === 4 && t.Jalur !== 'KPR') f.tujuan = 'SLIK hanya untuk jalur KPR.';
  if (tujuan === 6) {
    var dok = dokumenTerkini_(k.ID), kurang = [];
    dokumenWajib_(t.Bank).forEach(function (j) { var x = dok[j]; if (!x || (x.Status !== 'Diterima' && x.Status !== 'Lengkap')) kurang.push(jenisDokumen_(j).nama || j); });
    if (!dok.KTP || (dok.KTP.Status !== 'Diterima' && dok.KTP.Status !== 'Lengkap')) { if (kurang.indexOf('KTP') === -1) kurang.unshift('KTP'); }
    if (kurang.length) f.dokumen = 'Dokumen wajib belum lengkap/diperiksa: ' + kurang.join(', ') + '.';
  }
  if (tujuan === 7 && !str_(d.bank) && !t.Bank) f.bank = 'Bank wajib dipilih.';
  if (tujuan === 9 && !(d.danaAkadSiap === true || d.danaAkadSiap === 'YA')) f.danaAkadSiap = 'Dana akad harus tercatat siap.';
  if (tujuan === 10) {
    var min = Number(aturan_('MIN_PROGRES_AKAD', null, 0)), pr = progresUnit_(t.UnitKode);
    if (pr < min) f.progres = 'Progres fisik unit ' + pr + '% belum mencapai batas minimal ' + min + '% sebelum akad.';
  }
  if (Object.keys(f).length) throw galat_(f.unitKode || f.dokumen || f.progres || f.bukti || 'Syarat status belum terpenuhi.', 'GERBANG', f);
}
function terapkanStatus_(ctx, t, k, tujuan, tgl, d, buktiId) {
  var patch = { StatusNo: tujuan, TglStatus: tgl, Diperbarui: nowIso_() }, unitPatch = null, ekstra = {};
  if (t.Menunggu === 'YA') { patch.Menunggu = ''; patch.MenungguSampai = ''; DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: t.StatusNo, Siklus: t.Siklus, Arah: 'LANJUT', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: 'Jeda berakhir otomatis (status maju)', Selisih: 0 }); }
  if (tujuan === 3) {
    var u = DB.get('Unit', str_(d.unitKode));
    patch.UnitKode = u.Kode; patch.Jalur = str_(d.jalur); patch.HargaDeal = num_(d.hargaDeal) || u.HargaStandar; patch.DP = num_(d.dp) || 0;
    unitPatch = { Kode: u.Kode, StatusJual: 'BOOKING', Diperbarui: nowIso_() };
    if (num_(d.penghasilan) > 0) DB.update('Konsumen', k.ID, { Penghasilan: num_(d.penghasilan) });
    ekstra = { unit: u.Kode, jalur: patch.Jalur, nominal: num_(d.nominal), harga: patch.HargaDeal };
    // pemasukan booking fee → antre persetujuan Keuangan
    buatTransaksiKeuanganOtomatis_(ctx, { Jenis: 'MASUK', Kategori: 'Booking fee', Tanggal: tgl, ProyekID: u.ProyekID, UnitKode: u.Kode, KonsumenID: k.ID, TransaksiUnitID: t.ID, Nominal: num_(d.nominal), Keterangan: 'Booking fee ' + k.Nama + ' · ' + u.Kode, BuktiID: buktiId, Sumber: 'BOOKING' });
    if (patch.Jalur === 'CASH_BERTAHAP' && Array.isArray(d.cicilan)) buatJadwalTagihan_(t.ID, k.ID, d.cicilan);
  }
  if (tujuan === 6) { var u6 = DB.get('Unit', t.UnitKode); if (u6 && u6.StatusJual === 'BOOKING') unitPatch = { Kode: u6.Kode, StatusJual: 'PROSES', Diperbarui: nowIso_() }; }
  if (tujuan === 7) { if (str_(d.bank)) patch.Bank = str_(d.bank); ekstra.bank = patch.Bank || t.Bank; }
  if (tujuan === 8) { if (num_(d.plafon) > 0) patch.Plafon = num_(d.plafon); if (tglValid_(d.perkiraanAkad)) patch.PerkiraanAkad = d.perkiraanAkad; }
  if (tujuan === 9) { patch.DanaAkadSiap = 'YA'; if (tglValid_(d.perkiraanAkad)) patch.PerkiraanAkad = d.perkiraanAkad; }
  if (tujuan === 10) { unitPatch = { Kode: t.UnitKode, StatusJual: 'AKAD', Diperbarui: nowIso_() }; }
  var sebelum = { StatusNo: t.StatusNo, TglStatus: t.TglStatus };
  DB.update('Transaksi_Unit', t.ID, patch);
  if (unitPatch) DB.update('Unit', unitPatch.Kode, unitPatch);
  DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: tujuan, Siklus: t.Siklus || 1, Arah: 'MAJU', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: str_(d.catatan), Kendala: str_(d.kendala), BuktiID: buktiId || '', Selisih: selisihHari_(tgl, hariIni_()), Ekstra: Object.keys(ekstra).length || d.alasan ? Object.assign(ekstra, d.alasan ? { alasanMundur: d.alasan } : {}) : null });
  audit_(ctx, 'STATUS_KONSUMEN', 'Transaksi_Unit', t.ID, sebelum, { StatusNo: tujuan, Status: namaStatus_(tujuan), TglKejadian: tgl }, d.alasan || '');
  resetIdx_();
  // notifikasi
  var evt = { 3: 'BOOKING_DITERIMA', 7: 'BERKAS_MASUK_BANK', 8: 'SP3K_TERBIT', 10: 'AKAD_SELESAI' }[tujuan];
  if (evt) kirimNotif_(evt, { nama: k.Nama, hp: k.WhatsApp }, { unit: patch.UnitKode || t.UnitKode, bank: patch.Bank || t.Bank, tanggal: tglIndo_(tgl) }, t.ID);
  if (tujuan === 3) notifApp_('PERAN:KEUANGAN', 'Booking fee perlu diverifikasi', k.Nama + ' · ' + (patch.UnitKode || ''), 'keuangan', 'KEUANGAN');
}
function buatJadwalTagihan_(trxId, ksmId, cicilan) {
  var rows = cicilan.filter(function (c) { return num_(c.nominal) > 0 && tglValid_(c.jatuhTempo); }).map(function (c, i) {
    return { TransaksiUnitID: trxId, KonsumenID: ksmId, Jenis: c.jenis || 'Cicilan', Ke: i + 1, Nominal: num_(c.nominal), JatuhTempo: c.jatuhTempo, Dibayar: 0, Status: 'BELUM', Dibuat: nowIso_() };
  });
  if (rows.length) DB.insert('Tagihan_Konsumen', rows);
}
function ajukanSerahTerima_(ctx, t, k, d) {
  if (!(boleh_(ctx, 'status.ajukanSerahTerima') || isDirektur_(ctx))) throw galat_('Serah terima diajukan oleh Admin KPR.', 'FORBIDDEN');
  var cek = cekSerahTerima_(t);
  if (cek) throw galat_(cek, 'GERBANG');
  var tgl = str_(d.tglKejadian) || hariIni_(); cekTanggalKejadian_(ctx, tgl, t.TglStatus, d.alasan || 'Serah terima');
  var buktiId = str_(d.buktiId);
  if (d.bukti && d.bukti.b64) buktiId = simpanBukti_(k, 'BAST', d.bukti, ctx, t.ID).FileID;
  if (!buktiId) { var bd = DB.one('DE_Dokumen', function (x) { return x.Kode === 'BAST' && x.TransaksiID === t.ID && x.Status === 'TERBIT'; }); if (bd && bd.Berkas) buktiId = bd.Berkas.pdfId || ''; }
  if (!buktiId) throw galat_('Berita acara serah terima wajib dilampirkan (unggah atau terbitkan BAST dari Dokumen Resmi).', 'GERBANG', { bukti: 'BAST wajib.' });
  if (DB.one('Permintaan_Koreksi', function (r) { return r.Jenis === 'SERAH_TERIMA' && r.EntitasID === t.ID && r.Status === 'MENUNGGU'; })) throw galat_('Serah terima sudah diajukan dan menunggu konfirmasi Direktur.', 'VALIDATION');
  var kr = buatKoreksi_(ctx, 'SERAH_TERIMA', 'Transaksi_Unit', t.ID, 'Serah terima ' + t.UnitKode + ' kepada ' + k.Nama, { transaksiId: t.ID, tglKejadian: tgl, buktiId: buktiId, catatan: str_(d.catatan) }, namaStatus_(t.StatusNo), namaStatus_(11), str_(d.catatan) || 'Pengajuan serah terima');
  notifApp_(idDirektur_(), 'Konfirmasi serah terima', t.UnitKode + ' · ' + k.Nama, 'konsumen/' + k.ID, 'SERAH_TERIMA');
  return ok_({ menunggu: true, koreksiId: kr.ID }, 'Serah terima diajukan. Menunggu konfirmasi Direktur.');
}
function cekSerahTerima_(t) {
  var u = DB.get('Unit', t.UnitKode), cash = t.Jalur === 'CASH_KERAS' || t.Jalur === 'CASH_BERTAHAP';
  if (t.Jalur === 'KAPLING') return 'Kapling tidak memiliki serah terima bangunan.';
  if (t.Jalur === 'KPR' && t.StatusNo !== 10) return 'Serah terima hanya setelah status Sudah akad.';
  if (cash && t.StatusNo !== 3) return 'Status transaksi tidak sesuai untuk serah terima.';
  if (cash && t.Lunas !== 'YA' && terbayarTrx_(t.ID) < t.HargaDeal) return 'Pelunasan penuh belum tercatat dan disetujui Keuangan.';
  if (!u) return 'Unit tidak ditemukan.';
  if (progresUnit_(u.Kode) < 100) return 'Progres fisik unit ' + u.Kode + ' belum 100% terverifikasi.';
  if (u.StatusBangun !== 'SIAP_ST') return 'Unit ' + u.Kode + ' belum berstatus Siap Serah Terima (harus lolos QC).';
  return '';
}
function apiKonfirmasiSerahTerima_(ctx, d) {
  var kr = DB.get('Permintaan_Koreksi', d.koreksiId || d.id);
  if (!kr || kr.Jenis !== 'SERAH_TERIMA') throw galat_('Pengajuan serah terima tidak ditemukan.', 'NOT_FOUND');
  return putuskanKoreksi_(ctx, kr, 'DISETUJUI', d.catatan);
}

function apiTransaksiHasilBank_(ctx, d) {
  var t = trx_(d.transaksiId), k = DB.get('Konsumen', t.KonsumenID); cekLingkupKonsumen_(ctx, k);
  if (t.Aktif !== 'YA' || t.Jalur !== 'KPR' || t.StatusNo !== 7) throw galat_('Hasil bank hanya dicatat saat status Berkas masuk bank.', 'VALIDATION');
  if (!bolehCatatStatus_(ctx, 7)) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var hasil = str_(d.hasil); if (!master_('HASIL_BANK').some(function (h) { return h.Kode === hasil; })) throw galat_('Hasil bank tidak dikenal.', 'VALIDATION', { hasil: 'Pilih hasil bank.' });
  var tgl = str_(d.tglKejadian) || hariIni_(); var cek = cekTanggalKejadian_(ctx, tgl, t.TglStatus, d.alasan);
  if (cek.perluSetuju) throw galat_('Tanggal ' + cek.sebabSetuju + '. Ajukan koreksi tanggal ke Direktur.', 'VALIDATION');
  var bankBaru = str_(d.bankBaru) || t.Bank, buktiId = '';
  if (d.bukti && d.bukti.b64) buktiId = simpanBukti_(k, 'TANDA_TERIMA_BANK', d.bukti, ctx, t.ID).FileID;
  DB.update('Transaksi_Unit', t.ID, { Siklus: (t.Siklus || 1) + 1, Bank: bankBaru, TglStatus: tgl, Plafon: num_(d.plafonBaru) || t.Plafon, Diperbarui: nowIso_() });
  DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: 7, Siklus: (t.Siklus || 1) + 1, Arah: 'HASIL_BANK', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: str_(d.catatan), Kendala: hasil, BuktiID: buktiId, Selisih: selisihHari_(tgl, hariIni_()), Ekstra: { hasil: hasil, bankLama: t.Bank, bankBaru: bankBaru, siklusLama: t.Siklus || 1 } });
  audit_(ctx, 'HASIL_BANK', 'Transaksi_Unit', t.ID, { Bank: t.Bank, Siklus: t.Siklus }, { Hasil: hasil, Bank: bankBaru, Siklus: (t.Siklus || 1) + 1 });
  return ok_({ id: t.ID }, 'Hasil bank "' + hasil + '" tercatat. Siklus baru dimulai di status Berkas masuk bank.');
}
function apiTransaksiJeda_(ctx, d) {
  var t = trx_(d.transaksiId), k = DB.get('Konsumen', t.KonsumenID); cekLingkupKonsumen_(ctx, k);
  if (!bolehCatatStatus_(ctx, Math.max(4, t.StatusNo)) && !bolehCatatStatus_(ctx, t.StatusNo)) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  if (t.Aktif !== 'YA') throw galat_('Transaksi tidak aktif.', 'VALIDATION');
  var tgl = hariIni_();
  if (d.aksi === 'LANJUT') {
    if (t.Menunggu !== 'YA') throw galat_('Transaksi tidak sedang dijeda.', 'VALIDATION');
    DB.update('Transaksi_Unit', t.ID, { Menunggu: '', MenungguSampai: '', Diperbarui: nowIso_() });
    DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: t.StatusNo, Siklus: t.Siklus, Arah: 'LANJUT', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: str_(d.catatan) || 'Jeda SLA diakhiri', Selisih: 0 });
    audit_(ctx, 'SLA_LANJUT', 'Transaksi_Unit', t.ID, null, null);
    return ok_(null, 'Jam SLA berjalan kembali.');
  }
  if (t.Menunggu === 'YA') throw galat_('Transaksi sudah dalam status menunggu.', 'VALIDATION');
  var alasan = str_(d.alasan); if (!alasan) throw galat_('Alasan menunggu wajib dipilih.', 'VALIDATION', { alasan: 'Pilih alasan.' });
  var maks = Number(aturan_('JEDA_MAKS_HARI', null, 14)), sampai = tglValid_(d.sampai) ? d.sampai : tambahHari_(tgl, maks);
  if (selisihHari_(tgl, sampai) > maks) sampai = tambahHari_(tgl, maks);
  if (sampai < tgl) throw galat_('Tanggal akhir jeda tidak valid.', 'VALIDATION');
  DB.update('Transaksi_Unit', t.ID, { Menunggu: 'YA', MenungguMulai: tgl, MenungguSampai: sampai, Diperbarui: nowIso_() });
  DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: k.ID, StatusNo: t.StatusNo, Siklus: t.Siklus, Arah: 'JEDA', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: str_(d.catatan), Kendala: alasan, Selisih: 0, Ekstra: { sampai: sampai } });
  audit_(ctx, 'SLA_JEDA', 'Transaksi_Unit', t.ID, null, { alasan: alasan, sampai: sampai });
  return ok_(null, 'Jam SLA dijeda sampai ' + tglIndo_(sampai) + ' (maks ' + maks + ' hari).');
}
function apiTransaksiUbahHarga_(ctx, d) {
  var t = trx_(d.transaksiId), k = DB.get('Konsumen', t.KonsumenID); cekLingkupKonsumen_(ctx, k);
  wajibIzin_(ctx, 'konsumen.ubah');
  var harga = num_(d.harga); if (!(harga > 0)) throw galat_('Harga tidak valid.', 'VALIDATION', { harga: 'Isi harga deal.' });
  if (!t.UnitKode) throw galat_('Harga deal ditetapkan saat booking.', 'VALIDATION');
  if (t.StatusNo >= 8) {
    if (!isDirektur_(ctx)) {
      var kr = buatKoreksi_(ctx, 'UBAH_HARGA', 'Transaksi_Unit', t.ID, 'Harga ' + t.UnitKode + ' ' + rupiah_(t.HargaDeal) + ' → ' + rupiah_(harga), { transaksiId: t.ID, harga: harga }, String(t.HargaDeal), String(harga), d.alasan || '');
      return ok_({ menunggu: true, koreksiId: kr.ID }, 'Harga terkunci setelah SP3K. Perubahan diajukan ke Direktur.');
    }
    if (!str_(d.alasan)) throw galat_('Alasan wajib untuk mengubah harga terkunci.', 'VALIDATION', { alasan: 'Alasan wajib.' });
    verifikasiPin_(ctx.user, d.pinKonfirmasi);
  }
  DB.update('Transaksi_Unit', t.ID, { HargaDeal: harga, Diperbarui: nowIso_() });
  audit_(ctx, 'UBAH_HARGA', 'Transaksi_Unit', t.ID, { HargaDeal: t.HargaDeal }, { HargaDeal: harga }, d.alasan || '');
  return ok_(null, 'Harga deal diperbarui.');
}
function apiTransaksiAjukanBatal_(ctx, d) {
  var t = trx_(d.transaksiId), k = DB.get('Konsumen', t.KonsumenID); cekLingkupKonsumen_(ctx, k);
  if (!(isDirektur_(ctx) || bolehCatatStatus_(ctx, 1) || bolehCatatStatus_(ctx, 6))) throw galat_('Tidak berwenang mengajukan pembatalan.', 'FORBIDDEN');
  if (t.Aktif !== 'YA') throw galat_('Transaksi sudah tidak aktif.', 'VALIDATION');
  if (t.StatusNo >= 11) throw galat_('Transaksi sudah serah terima.', 'VALIDATION');
  if (!str_(d.alasan)) throw galat_('Alasan pembatalan wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  if (DB.one('Permintaan_Koreksi', function (r) { return r.Jenis === 'PEMBATALAN' && r.EntitasID === t.ID && r.Status === 'MENUNGGU'; })) throw galat_('Pembatalan sudah diajukan.', 'VALIDATION');
  var kr = buatKoreksi_(ctx, 'PEMBATALAN', 'Transaksi_Unit', t.ID, 'Batal ' + (t.UnitKode || '-') + ' · ' + k.Nama, { transaksiId: t.ID, kategori: str_(d.kategori) }, namaStatus_(t.StatusNo), 'Batal', d.alasan);
  if (isDirektur_(ctx)) { verifikasiPin_(ctx.user, d.pinKonfirmasi); return putuskanKoreksi_(ctx, kr, 'DISETUJUI', 'Dibatalkan langsung oleh Direktur'); }
  notifApp_(idDirektur_(), 'Persetujuan pembatalan', k.Nama + ' · ' + (t.UnitKode || ''), 'panel/persetujuan', 'PEMBATALAN');
  return ok_({ menunggu: true, koreksiId: kr.ID }, 'Pembatalan diajukan ke Direktur.');
}
function eksekusiBatal_(ctx, t, kr) {
  var k = DB.get('Konsumen', t.KonsumenID), pot = Number(aturan_('POTONGAN_BATAL', null, 50));
  var dibayar = terbayarTrx_(t.ID), kembali = Math.round(dibayar * (100 - pot) / 100);
  DB.update('Transaksi_Unit', t.ID, { Aktif: '', Batal: 'YA', TglBatal: hariIni_(), AlasanBatal: kr.Alasan, Menunggu: '', Diperbarui: nowIso_() });
  if (t.UnitKode) {
    var lain = DB.one('Transaksi_Unit', function (x) { return x.UnitKode === t.UnitKode && x.Aktif === 'YA' && x.ID !== t.ID; });
    if (!lain) DB.update('Unit', t.UnitKode, { StatusJual: 'TERSEDIA', Diperbarui: nowIso_() });
  }
  DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: t.KonsumenID, StatusNo: t.StatusNo, Siklus: t.Siklus, Arah: 'BATAL', TglKejadian: hariIni_(), TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: kr.Alasan, Selisih: 0, Ekstra: { dibayar: dibayar, potongan: pot, dikembalikan: kembali, ditahan: dibayar - kembali } });
  if (kembali > 0) {
    var u = DB.get('Unit', t.UnitKode);
    buatTransaksiKeuanganOtomatis_(ctx, { Jenis: 'KELUAR', Kategori: 'Pengembalian DP (pembatalan)', Tanggal: hariIni_(), ProyekID: u ? u.ProyekID : '', UnitKode: t.UnitKode, KonsumenID: t.KonsumenID, TransaksiUnitID: t.ID, Nominal: kembali, Keterangan: 'Usulan pengembalian ' + (100 - pot) + '% dari ' + rupiah_(dibayar) + ' · ' + k.Nama, BuktiID: '', Sumber: 'PEMBATALAN' });
    notifApp_('PERAN:KEUANGAN', 'Usulan transaksi pembalik', 'Pengembalian ' + rupiah_(kembali) + ' untuk ' + k.Nama, 'keuangan', 'KEUANGAN');
  }
  audit_(ctx, 'TRANSAKSI_BATAL', 'Transaksi_Unit', t.ID, { StatusNo: t.StatusNo }, { Batal: 'YA', Dibayar: dibayar, Kembali: kembali }, kr.Alasan);
  kirimNotif_('PEMBATALAN', { nama: k.Nama, hp: k.WhatsApp }, { unit: t.UnitKode, kembali: rupiah_(kembali) }, t.ID);
  return { dibayar: dibayar, kembali: kembali, ditahan: dibayar - kembali };
}

/* ---------------- pipeline (kanban & daftar) ---------------- */
function apiPipeline_(ctx, d) {
  var kl = izin_(ctx, 'konsumen.lihat'); if (kl !== 'LINGKUP' && kl !== 'SEMUA') throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var lst = apiKonsumenDaftar_(ctx).data.daftar.filter(function (r) { return !r.batal && r.status >= 3 && r.status <= 10 && (!d.jalur || r.jalur === d.jalur); });
  var kolom = [];
  for (var s = 3; s <= 10; s++) {
    var isi = lst.filter(function (r) { return r.status === s; });
    var rata = isi.length ? Math.round(isi.reduce(function (a, r) { return a + Math.max(0, selisihHari_(r.tglStatus || hariIni_(), hariIni_())); }, 0) / isi.length) : 0;
    kolom.push({ status: s, nama: namaStatus_(s), jumlah: isi.length, rataHari: rata, kartu: isi });
  }
  var merah = lst.filter(function (r) { return r.sla && r.sla.warna === 'MERAH'; }).length, kuning = lst.filter(function (r) { return r.sla && r.sla.warna === 'KUNING'; }).length;
  var bulan = hariIni_().slice(0, 7), sp3kBulan = DB.where('Riwayat_Status', function (r) { return r.StatusNo === 8 && r.Arah === 'MAJU' && String(r.TglKejadian).slice(0, 7) === bulan; }).length;
  var akadJadwal = lst.filter(function (r) { return r.status === 9; }).length;
  var kpr = lst.filter(function (r) { return r.jalur === 'KPR'; }), ontime = kpr.filter(function (r) { return r.sla && (r.sla.warna === 'HIJAU' || r.sla.warna === 'KUNING' || r.sla.warna === 'JEDA'); }).length;
  return ok_({ kolom: kolom, ringkas: { aktif: lst.length, nilai: lst.reduce(function (a, r) { return a + (r.harga || 0); }, 0), merah: merah, kuning: kuning, sp3kBulan: sp3kBulan, akadJadwal: akadJadwal, performa: kpr.length ? Math.round(ontime * 1000 / kpr.length) / 10 : 100 } });
}

/* ---------------- berkas konsumen ---------------- */
function apiBerkasDaftar_(ctx, d) {
  var k = DB.get('Konsumen', d.konsumenId); cekLingkupKonsumen_(ctx, k);
  var dl = izin_(ctx, 'dokumen.lihat'); if (!dl || dl === 'TIDAK') throw galat_('Tidak berwenang melihat berkas.', 'FORBIDDEN');
  var t = trxUtama_(idxTrxKonsumen_()[k.ID] || []), wajib = dokumenWajib_(t ? t.Bank : ''), semua = DB.where('Dokumen_Konsumen', function (x) { return x.KonsumenID === k.ID && x.Arsip !== 'YA'; });
  var jenis = master_('JENIS_DOKUMEN').map(function (j) {
    var versi = semua.filter(function (x) { return x.Jenis === j.Kode; }).sort(function (a, b) { return b.Versi - a.Versi; });
    var rahasia = (j.Data || {}).rahasia === 'RAHASIA', bisaBuka = isDirektur_(ctx) || dl === 'PENUH' && (!rahasia || boleh_(ctx, 'dokumen.rahasia')) || dl === 'TERBATAS' && !rahasia;
    return { kode: j.Kode, nama: j.Nama, wajib: j.Kode === 'KTP' || wajib.indexOf(j.Kode) > -1, rahasia: rahasia, bisaBuka: bisaBuka, kategori: (j.Data || {}).kategori || 'BERKAS',
      status: versi.length ? versi[0].Status : 'Belum ada', versi: versi.map(function (v) { return pilih_(v, ['ID', 'Versi', 'NamaFile', 'Mime', 'Ukuran', 'Status', 'PemeriksaNama', 'TglPeriksa', 'Catatan', 'Diunggah', 'DiunggahNama']); }) };
  });
  var w = jenis.filter(function (j) { return j.wajib; }), lengkap = w.filter(function (j) { return j.status === 'Lengkap' || j.status === 'Diterima'; }).length;
  var perbaikan = w.some(function (j) { return j.status === 'Perlu perbaikan'; });
  return ok_({ jenis: jenis, ringkas: { wajib: w.length, lengkap: lengkap, status: perbaikan ? 'Perlu perbaikan' : lengkap === w.length ? 'Lengkap' : lengkap ? 'Sebagian' : 'Belum ada' }, bolehUnggah: boleh_(ctx, 'dokumen.unggah'), bolehPeriksa: isDirektur_(ctx) || boleh_(ctx, 'dokumen.periksa') });
}
function apiBerkasUnggah_(ctx, d) {
  wajibIzin_(ctx, 'dokumen.unggah');
  var k = DB.get('Konsumen', d.konsumenId); cekLingkupKonsumen_(ctx, k);
  var jenis = str_(d.jenis); if (!master_('JENIS_DOKUMEN', true).some(function (j) { return j.Kode === jenis; })) throw galat_('Jenis dokumen tidak dikenal.', 'VALIDATION');
  var t = trxUtama_(idxTrxKonsumen_()[k.ID] || []);
  var rec = simpanBukti_(k, jenis, d.file, ctx, t ? t.ID : '');
  audit_(ctx, 'BERKAS_UNGGAH', 'Dokumen_Konsumen', rec.ID, null, { Jenis: jenis, Versi: rec.Versi, Nama: rec.NamaFile });
  return ok_({ id: rec.ID, versi: rec.Versi }, 'Dokumen ' + (jenisDokumen_(jenis).nama || jenis) + ' versi ' + rec.Versi + ' tersimpan.');
}
function apiBerkasPeriksa_(ctx, d) {
  if (!isDirektur_(ctx) && !boleh_(ctx, 'dokumen.periksa')) throw galat_('Tidak berwenang memeriksa berkas.', 'FORBIDDEN');
  var x = DB.get('Dokumen_Konsumen', d.id); if (!x) throw galat_('Dokumen tidak ditemukan.', 'NOT_FOUND');
  cekLingkupKonsumen_(ctx, DB.get('Konsumen', x.KonsumenID));
  var st = str_(d.status); if (['Diterima', 'Perlu perbaikan', 'Lengkap'].indexOf(st) === -1) throw galat_('Status dokumen tidak valid.', 'VALIDATION');
  if (st === 'Perlu perbaikan' && !str_(d.catatan)) throw galat_('Catatan perbaikan wajib diisi.', 'VALIDATION', { catatan: 'Jelaskan yang perlu diperbaiki.' });
  DB.update('Dokumen_Konsumen', x.ID, { Status: st, Pemeriksa: ctx.user.ID, PemeriksaNama: ctx.user.Nama, TglPeriksa: nowIso_(), Catatan: str_(d.catatan) });
  audit_(ctx, 'BERKAS_PERIKSA', 'Dokumen_Konsumen', x.ID, { Status: x.Status }, { Status: st }, d.catatan);
  return ok_(null, 'Status dokumen: ' + st + '.');
}

/* ---------------- permintaan koreksi & persetujuan ---------------- */
function buatKoreksi_(ctx, jenis, entitas, id, ringkas, data, lama, baru, alasan) {
  return DB.insert('Permintaan_Koreksi', { Jenis: jenis, Entitas: entitas, EntitasID: id, Ringkasan: ringkas, Data: data || {}, NilaiLama: lama || '', NilaiBaru: baru || '', Alasan: alasan || '', Pengaju: ctx.user.ID, PengajuNama: ctx.user.Nama, Status: 'MENUNGGU', Dibuat: nowIso_() });
}
function apiKoreksiAjukan_(ctx, d) {
  wajibIzin_(ctx, 'koreksi.ajukan');
  var jenis = str_(d.jenis), alasan = str_(d.alasan);
  if (!alasan) throw galat_('Alasan koreksi wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var kr;
  if (jenis === 'MUNDUR_STATUS') {
    var t = trx_(d.transaksiId), k = DB.get('Konsumen', t.KonsumenID); cekLingkupKonsumen_(ctx, k);
    if (t.StatusNo <= 1 || t.Aktif !== 'YA') throw galat_('Status tidak dapat dimundurkan.', 'VALIDATION');
    kr = buatKoreksi_(ctx, jenis, 'Transaksi_Unit', t.ID, k.Nama + ': ' + namaStatus_(t.StatusNo) + ' → ' + namaStatus_(t.StatusNo - 1), { transaksiId: t.ID }, namaStatus_(t.StatusNo), namaStatus_(t.StatusNo - 1), alasan);
  } else if (jenis === 'KOREKSI_TANGGAL') {
    var r = DB.get('Riwayat_Status', d.riwayatId); if (!r) throw galat_('Riwayat tidak ditemukan.', 'NOT_FOUND');
    cekLingkupKonsumen_(ctx, DB.get('Konsumen', r.KonsumenID));
    if (!tglValid_(d.tglBaru) || d.tglBaru > hariIni_()) throw galat_('Tanggal baru tidak valid.', 'VALIDATION', { tglBaru: 'Tanggal tidak valid / masa depan.' });
    kr = buatKoreksi_(ctx, jenis, 'Riwayat_Status', r.ID, namaStatus_(r.StatusNo) + ': ' + tglIndo_(r.TglKejadian) + ' → ' + tglIndo_(d.tglBaru), { riwayatId: r.ID, tglBaru: d.tglBaru }, r.TglKejadian, d.tglBaru, alasan);
  } else if (jenis === 'KOREKSI_DATA') {
    var kd = DB.get('Konsumen', d.konsumenId); cekLingkupKonsumen_(ctx, kd);
    var kolom = str_(d.kolom); if (['Nama', 'WhatsApp', 'Alamat', 'Pekerjaan', 'Penghasilan', 'StatusNikah', 'Sumber'].indexOf(kolom) === -1) throw galat_('Kolom tidak dapat dikoreksi lewat permintaan.', 'VALIDATION');
    kr = buatKoreksi_(ctx, jenis, 'Konsumen', kd.ID, kd.Nama + ': ' + kolom, { konsumenId: kd.ID, kolom: kolom, nilai: d.nilai }, kolom === 'Alamat' || kolom === 'Penghasilan' ? '(rahasia)' : String(kd[kolom]), String(d.nilai), alasan);
  } else if (jenis === 'KOREKSI_PROGRES') {
    var p = DB.get('Progres_Fisik', d.progresId); if (!p) throw galat_('Tahap tidak ditemukan.', 'NOT_FOUND');
    kr = buatKoreksi_(ctx, jenis, 'Progres_Fisik', p.ID, p.UnitKode + ' · tahap ' + p.Urut + ' ' + p.Nama + ' dibuka kembali', { progresId: p.ID }, p.Status, 'BELUM', alasan);
  } else if (jenis === 'KOREKSI_KEUANGAN') {
    var tk = DB.get('Transaksi_Keuangan', d.trxId); if (!tk) throw galat_('Transaksi tidak ditemukan.', 'NOT_FOUND');
    kr = buatKoreksi_(ctx, jenis, 'Transaksi_Keuangan', tk.ID, tk.Nomor + ': ' + str_(d.ringkas), { trxId: tk.ID }, '', str_(d.ringkas), alasan);
  } else throw galat_('Jenis koreksi tidak dikenal.', 'VALIDATION');
  notifApp_(idDirektur_(), 'Permintaan koreksi baru', kr.Ringkasan, 'panel/persetujuan', 'KOREKSI');
  return ok_({ id: kr.ID }, 'Permintaan koreksi diajukan ke Direktur.');
}
function apiKoreksiDaftar_(ctx, d) {
  var semua = DB.all('Permintaan_Koreksi').filter(function (r) { return isDirektur_(ctx) || r.Pengaju === ctx.user.ID; });
  if (d.status) semua = semua.filter(function (r) { return r.Status === d.status; });
  return ok_(semua.slice().reverse().slice(0, 300).map(function (r) { var o = Object.assign({}, r); delete o.Data; o.ada = { bukti: !!(r.Data && r.Data.buktiId) }; return o; }));
}
function apiKoreksiPutuskan_(ctx, d) {
  var kr = DB.get('Permintaan_Koreksi', d.id); if (!kr) throw galat_('Permintaan tidak ditemukan.', 'NOT_FOUND');
  /* Serah terima boleh didelegasikan (Panel → Peran & izin). Pembatalan & ubah harga tetap Direktur. */
  if (!(isDirektur_(ctx) || (kr.Jenis === 'SERAH_TERIMA' && boleh_(ctx, 'serahterima.konfirmasi')))) throw galat_('Hanya Direktur yang dapat memutuskan permintaan ini.', 'FORBIDDEN');
  if (['SERAH_TERIMA', 'PEMBATALAN', 'UBAH_HARGA'].indexOf(kr.Jenis) > -1 && d.keputusan === 'DISETUJUI') verifikasiPin_(ctx.user, d.pinKonfirmasi);
  return putuskanKoreksi_(ctx, kr, d.keputusan === 'DITOLAK' ? 'DITOLAK' : 'DISETUJUI', d.catatan);
}
function putuskanKoreksi_(ctx, kr, keputusan, catatan) {
  if (kr.Status !== 'MENUNGGU') throw galat_('Permintaan ini sudah diputuskan.', 'VALIDATION');
  if (kr.Pengaju === ctx.user.ID && !isDirektur_(ctx)) throw galat_('Pengaju tidak boleh menyetujui permintaannya sendiri.', 'SOD');
  if (keputusan === 'DITOLAK' && !str_(catatan)) throw galat_('Alasan penolakan wajib diisi.', 'VALIDATION', { catatan: 'Alasan wajib.' });
  var data = kr.Data || {}, hasil = null, pesan = 'Permintaan ditolak.';
  if (keputusan === 'DISETUJUI') {
    switch (kr.Jenis) {
      case 'STATUS_TERLAMBAT': {
        var t = trx_(kr.EntitasID), k = DB.get('Konsumen', t.KonsumenID), tujuan = Number(data.tujuan);
        if (t.StatusNo + 1 !== tujuan && !(tujuan === 11)) throw galat_('Status transaksi sudah berubah sejak pengajuan. Tolak permintaan ini.', 'VALIDATION');
        var ctxP = { user: DB.get('Pengguna', kr.Pengaju) || ctx.user, izin: ctx.izin };
        validasiGerbang_(ctx, t, k, tujuan, data, data.buktiId);
        terapkanStatus_(ctxP, t, k, tujuan, data.tglKejadian, data, data.buktiId);
        pesan = 'Disetujui — status ' + namaStatus_(tujuan) + ' tercatat.'; break;
      }
      case 'SERAH_TERIMA': {
        var t2 = trx_(kr.EntitasID), k2 = DB.get('Konsumen', t2.KonsumenID), cek = cekSerahTerima_(t2);
        if (cek) throw galat_(cek, 'GERBANG');
        var tgl = data.tglKejadian || hariIni_();
        DB.update('Transaksi_Unit', t2.ID, { StatusNo: 11, TglStatus: tgl, Diperbarui: nowIso_() });
        DB.insert('Riwayat_Status', { TransaksiID: t2.ID, KonsumenID: k2.ID, StatusNo: 11, Siklus: t2.Siklus || 1, Arah: 'MAJU', TglKejadian: tgl, TglCatat: nowIso_(), Oleh: kr.Pengaju, OlehNama: kr.PengajuNama, Catatan: 'Dikonfirmasi Direktur: ' + ctx.user.Nama + (catatan ? ' — ' + catatan : ''), BuktiID: data.buktiId || '', Selisih: selisihHari_(tgl, hariIni_()) });
        audit_(ctx, 'SERAH_TERIMA', 'Transaksi_Unit', t2.ID, { StatusNo: t2.StatusNo }, { StatusNo: 11 }, catatan);
        kirimNotif_('SERAH_TERIMA', { nama: k2.Nama, hp: k2.WhatsApp }, { unit: t2.UnitKode, tanggal: tglIndo_(tgl) }, t2.ID);
        pesan = 'Serah terima rumah dikonfirmasi.'; break;
      }
      case 'PEMBATALAN': { hasil = eksekusiBatal_(ctx, trx_(kr.EntitasID), kr); pesan = 'Pembatalan disetujui. Usulan pengembalian ' + rupiah_(hasil.kembali) + ' dikirim ke Keuangan.'; break; }
      case 'UBAH_HARGA': {
        var t3 = trx_(kr.EntitasID); DB.update('Transaksi_Unit', t3.ID, { HargaDeal: num_(data.harga), Diperbarui: nowIso_() });
        audit_(ctx, 'UBAH_HARGA', 'Transaksi_Unit', t3.ID, { HargaDeal: t3.HargaDeal }, { HargaDeal: num_(data.harga) }, kr.Alasan); pesan = 'Harga deal diperbarui.'; break;
      }
      case 'MUNDUR_STATUS': {
        var t4 = trx_(kr.EntitasID); if (t4.StatusNo <= 1) throw galat_('Status tidak bisa mundur.', 'VALIDATION');
        var rw = (idxRiwayat_()[t4.ID] || []).filter(function (r) { return r.Arah === 'MAJU' && r.StatusNo === t4.StatusNo - 1; }).sort(function (a, b) { return a.TglCatat > b.TglCatat ? -1 : 1; })[0];
        var baru = t4.StatusNo - 1, up = null;
        if (t4.UnitKode) {
          if (baru < 3) up = 'TERSEDIA'; else if (baru < 6) up = 'BOOKING'; else if (baru < 10) up = 'PROSES';
          if (baru < 3) DB.update('Transaksi_Unit', t4.ID, { UnitKode: '' });
          if (up) DB.update('Unit', t4.UnitKode, { StatusJual: up, Diperbarui: nowIso_() });
        }
        DB.update('Transaksi_Unit', t4.ID, { StatusNo: baru, TglStatus: rw ? rw.TglKejadian : t4.TglStatus, Diperbarui: nowIso_() });
        DB.insert('Riwayat_Status', { TransaksiID: t4.ID, KonsumenID: t4.KonsumenID, StatusNo: baru, Siklus: t4.Siklus, Arah: 'MUNDUR', TglKejadian: hariIni_(), TglCatat: nowIso_(), Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Catatan: 'Koreksi disetujui: ' + kr.Alasan, Selisih: 0, Ekstra: { dari: t4.StatusNo, ke: baru, pengaju: kr.PengajuNama } });
        audit_(ctx, 'STATUS_MUNDUR', 'Transaksi_Unit', t4.ID, { StatusNo: t4.StatusNo }, { StatusNo: baru }, kr.Alasan); pesan = 'Status dimundurkan ke ' + namaStatus_(baru) + '.'; break;
      }
      case 'KOREKSI_TANGGAL': {
        var r = DB.get('Riwayat_Status', data.riwayatId), ek = Object.assign({}, r.Ekstra || {}, { koreksiTanggal: { lama: r.TglKejadian, baru: data.tglBaru, oleh: ctx.user.Nama, waktu: nowIso_() } });
        DB.update('Riwayat_Status', r.ID, { TglKejadian: data.tglBaru, Ekstra: ek });
        var t5 = DB.get('Transaksi_Unit', r.TransaksiID);
        if (t5 && t5.StatusNo === r.StatusNo && t5.TglStatus === r.TglKejadian) DB.update('Transaksi_Unit', t5.ID, { TglStatus: data.tglBaru });
        audit_(ctx, 'KOREKSI_TANGGAL', 'Riwayat_Status', r.ID, { TglKejadian: r.TglKejadian }, { TglKejadian: data.tglBaru }, kr.Alasan); pesan = 'Tanggal dikoreksi.'; break;
      }
      case 'KOREKSI_DATA': {
        var kd = DB.get('Konsumen', data.konsumenId), patch = {}; patch[data.kolom] = data.kolom === 'WhatsApp' ? hp08_(data.nilai) : data.kolom === 'Penghasilan' ? num_(data.nilai) : str_(data.nilai);
        DB.update('Konsumen', kd.ID, patch); audit_(ctx, 'KOREKSI_DATA', 'Konsumen', kd.ID, pilih_(kd, [data.kolom]), patch, kr.Alasan); pesan = 'Data konsumen dikoreksi.'; break;
      }
      case 'KOREKSI_PROGRES': { bukaKembaliTahap_(ctx, DB.get('Progres_Fisik', data.progresId), kr.Alasan); pesan = 'Tahap dibuka kembali.'; break; }
      case 'PENGECUALIAN_WA': {
        var payload = Object.assign({}, data, { _disetujuiDirektur: true, alasan: kr.Alasan });
        var ctxP2 = { user: DB.get('Pengguna', kr.Pengaju) || ctx.user, izin: izinPeran_((DB.get('Pengguna', kr.Pengaju) || ctx.user).Peran) };
        hasil = apiKonsumenSimpan_(ctxP2, payload).data; pesan = 'Pengecualian disetujui — konsumen tercatat.'; break;
      }
      case 'KOREKSI_KEUANGAN': { pesan = 'Disetujui — Keuangan diminta membuat transaksi pembalik.'; notifApp_(kr.Pengaju, 'Koreksi keuangan disetujui', kr.Ringkasan + ' — buat transaksi pembalik.', 'keuangan', 'KEUANGAN'); break; }
      default: throw galat_('Jenis permintaan tidak dikenal.', 'VALIDATION');
    }
  }
  DB.update('Permintaan_Koreksi', kr.ID, { Status: keputusan, Penyetuju: ctx.user.ID, PenyetujuNama: ctx.user.Nama, Catatan: str_(catatan), Diputuskan: nowIso_() });
  audit_(ctx, 'KOREKSI_' + keputusan, 'Permintaan_Koreksi', kr.ID, { Jenis: kr.Jenis, Ringkasan: kr.Ringkasan }, { Status: keputusan }, catatan || kr.Alasan);
  notifApp_(kr.Pengaju, 'Permintaan ' + (keputusan === 'DISETUJUI' ? 'disetujui' : 'ditolak'), kr.Ringkasan + (catatan ? ' — ' + catatan : ''), '', 'KOREKSI');
  resetIdx_();
  return ok_({ hasil: hasil }, pesan);
}
function apiMarketingDaftar_(ctx) {
  return ok_(DB.where('Master_Marketing', function (m) { return m.Aktif !== 'TIDAK'; }).map(function (m) { return pilih_(m, ['ID', 'Nama', 'Tipe', 'WhatsApp', 'Foto', 'PenggunaID']); }));
}

;
/* ==== Pembangunan.gs ==== */
/* =====================================================================
 * Pembangunan.gs — peta kavling, 9 tahap berbobot berversi, foto
 * kamera langsung (hash, GPS), verifikasi Direktur, QC, laporan harian.
 * ===================================================================== */
var TAHAP_BAWAAN = [
  ['Persiapan dan pondasi', 10, 'Pembersihan lahan, galian, pondasi batu kali/footplat'],
  ['Sloof dan struktur', 15, 'Sloof, kolom praktis, pembesian'],
  ['Dinding dan kolom', 15, 'Pasangan bata/hebel, kolom'],
  ['Ring balok dan rangka atap', 15, 'Ring balok, kuda-kuda baja ringan'],
  ['Penutup atap', 10, 'Genteng/seng, nok, talang'],
  ['Plester dan acian', 10, 'Plester dinding dalam & luar, acian'],
  ['Lantai dan keramik', 10, 'Rabat, keramik lantai & kamar mandi'],
  ['Pintu, jendela, dan instalasi', 10, 'Kusen, pintu, jendela, plafon, listrik, air'],
  ['Pengecatan dan finishing', 5, 'Cat dinding & plafon, pembersihan akhir']
];
var STATUS_BANGUN = { BELUM: 'Belum dibangun', SEDANG: 'Sedang dibangun', PROGRES_100: 'Progres 100%', LOLOS_QC: 'Lolos QC', SIAP_ST: 'Siap Serah Terima', SELESAI_HISTORIS: 'Selesai (historis)' };
var STATUS_JUAL = { TERSEDIA: 'Tersedia', BOOKING: 'Booking', PROSES: 'Proses berkas/bank', AKAD: 'Sudah akad' };
var STATUS_KHUSUS = { TIDAK_DIJUAL: 'Tidak dijual', TANAH_KAPLING: 'Tanah kapling', KANTOR: 'Kantor/fasilitas', BELUM_RILIS: 'Belum dirilis' };
function labelJual_(u) { return u.StatusKhusus ? (STATUS_KHUSUS[u.StatusKhusus] || u.StatusKhusus) : (STATUS_JUAL[u.StatusJual] || u.StatusJual || '-'); }

/* ---------------- templat tahap berversi ---------------- */
function versiTahapTerkini_() {
  var hari = hariIni_(), v = 0;
  DB.where('Templat_Tahap', function (r) { return r.Aktif !== 'TIDAK' && String(r.BerlakuMulai || '') <= hari; }).forEach(function (r) { v = Math.max(v, r.Versi); });
  if (!v) DB.all('Templat_Tahap').forEach(function (r) { v = Math.max(v, r.Versi); });
  return v || 1;
}
function tahapVersi_(v) { return DB.where('Templat_Tahap', function (r) { return r.Versi === v && r.Aktif !== 'TIDAK'; }).sort(function (a, b) { return a.Urut - b.Urut; }); }
function tahapAktif_() { return tahapVersi_(versiTahapTerkini_()).map(function (t) { return { urut: t.Urut, nama: t.Nama, bobot: t.Bobot, lingkup: t.Lingkup }; }); }
function progresRows_(kode) { return DB.where('Progres_Fisik', function (p) { return p.UnitKode === kode; }).sort(function (a, b) { return a.Urut - b.Urut; }); }
/* pastikan baris progres unit ada (dibuat saat konstruksi pertama kali disentuh) */
function siapkanProgres_(u) {
  var ada = progresRows_(u.Kode); if (ada.length) return ada;
  var v = u.VersiTahap || versiTahapTerkini_(), tpl = tahapVersi_(v);
  if (!u.VersiTahap) DB.update('Unit', u.Kode, { VersiTahap: v });
  DB.insert('Progres_Fisik', tpl.map(function (t) { return { UnitKode: u.Kode, Versi: v, Urut: t.Urut, Nama: t.Nama, Bobot: t.Bobot, Status: 'BELUM', JumlahFoto: 0 }; }));
  return progresRows_(u.Kode);
}
function hitungProgres_(kode) { return Math.round(progresRows_(kode).reduce(function (s, p) { return s + (p.Status === 'TERVERIFIKASI' ? p.Bobot : 0); }, 0) * 10) / 10; }
function perbaruiStatusUnit_(kode) {
  var u = DB.get('Unit', kode), pr = hitungProgres_(kode), rows = progresRows_(kode), patch = { Progres: pr, Diperbarui: nowIso_() };
  var adaGerak = rows.some(function (p) { return p.Status !== 'BELUM'; });
  if (pr >= 100) { if (['LOLOS_QC', 'SIAP_ST'].indexOf(u.StatusBangun) === -1) patch.StatusBangun = 'PROGRES_100'; }
  else if (adaGerak || pr > 0) { patch.StatusBangun = 'SEDANG'; if (!u.MulaiBangun) patch.MulaiBangun = hariIni_(); }
  else patch.StatusBangun = u.StatusBangun === 'SELESAI_HISTORIS' ? u.StatusBangun : 'BELUM';
  DB.update('Unit', kode, patch);
  return patch;
}
function terlambat_(u) { return !!u.TargetSelesai && u.TargetSelesai < hariIni_() && (u.Progres || 0) < 100 && u.StatusBangun !== 'SELESAI_HISTORIS'; }

/* ---------------- lingkup pengawas ---------------- */
function proyekPengawas_(ctx) {
  if (ctx.user.Peran !== 'PENGAWAS') return null;
  var l = ctx.user.LokasiProyek; return Array.isArray(l) ? l : [];
}
function cekLokasiPengawas_(ctx, u) {
  var l = proyekPengawas_(ctx);
  if (l && l.indexOf(u.ProyekID) === -1) throw galat_('Unit ' + u.Kode + ' berada di luar lokasi yang ditugaskan kepada Anda.', 'FORBIDDEN');
}
function unit_(kode) { var u = DB.get('Unit', kode); if (!u || u.Arsip === 'YA') throw galat_('Unit ' + kode + ' tidak ditemukan.', 'NOT_FOUND'); return u; }

/* ---------------- PETA KAVLING ---------------- */
function apiKavlingPeta_(ctx, d) {
  wajibIzin_(ctx, 'kavling.lihat');
  var proyek = DB.aktif('Proyek'), pid = str_(d.proyekId) || (proyek[0] ? proyek[0].ID : '');
  var nama = boleh_(ctx, 'kavling.namaKonsumen');
  var data = cacheHitung_('peta_' + pid + '_' + (nama ? 1 : 0) + '_' + hariIni_(), ['Unit', 'Transaksi_Unit', 'Konsumen', 'Proyek', 'Tahap_Proyek'], 600, function () {
    var trx = {}; DB.where('Transaksi_Unit', function (t) { return t.Aktif === 'YA' && t.UnitKode; }).forEach(function (t) { trx[t.UnitKode] = t; });
    var ksm = indeks_(DB.all('Konsumen'), 'ID'), tahap = indeks_(DB.all('Tahap_Proyek'), 'ID');
    var units = DB.aktif('Unit').filter(function (u) { return u.ProyekID === pid; });
    var blok = {};
    units.forEach(function (u) {
      var t = trx[u.Kode], k = t ? ksm[t.KonsumenID] : null;
      (blok[u.Blok] = blok[u.Blok] || []).push({
        kode: u.Kode, no: u.Nomor, tipe: u.Tipe, segmen: u.Segmen, jual: u.StatusJual, bangun: u.StatusBangun, khusus: u.StatusKhusus, progres: u.Progres, hook: u.Hook === 'YA',
        tahap: tahap[u.TahapID] ? tahap[u.TahapID].Nama : '', status: t ? t.StatusNo : 0, konsumen: nama && k ? k.Nama : (k ? '•••' : ''), terlambat: terlambat_(u), harga: u.HargaStandar
      });
    });
    var hasil = Object.keys(blok).sort().map(function (b) {
      var isi = blok[b].sort(function (x, y) { return (Number(x.no) || 0) - (Number(y.no) || 0) || String(x.no).localeCompare(String(y.no)); });
      var hit = { tersedia: 0, booking: 0, akad: 0, nonjual: 0, sedang: 0, selesai: 0 };
      isi.forEach(function (u) {
        if (u.khusus) hit.nonjual++; else if (u.jual === 'TERSEDIA') hit.tersedia++; else if (u.jual === 'AKAD') hit.akad++; else hit.booking++;
        if (u.bangun === 'SEDANG') hit.sedang++; else if (u.bangun && u.bangun !== 'BELUM') hit.selesai++;
      });
      var tipe = {}; isi.forEach(function (u) { tipe[u.tipe] = 1; });
      return { blok: b, unit: isi, hitung: hit, tipe: Object.keys(tipe).join(' & ') };
    });
    return hasil;
  });
  return ok_({ proyekId: pid, proyek: proyek.map(function (p) { return { id: p.ID, nama: p.Nama, kode: p.Kode, jumlah: DB.where('Unit', function (u) { return u.ProyekID === p.ID && u.Arsip !== 'YA'; }).length }; }), blok: data });
}
function apiKavlingDetail_(ctx, d) {
  wajibIzin_(ctx, 'kavling.lihat');
  var u = unit_(d.kode), p = DB.get('Proyek', u.ProyekID), t = DB.one('Transaksi_Unit', function (x) { return x.UnitKode === u.Kode && x.Aktif === 'YA'; });
  var k = t ? DB.get('Konsumen', t.KonsumenID) : null, nama = boleh_(ctx, 'kavling.namaKonsumen'), m = k ? DB.get('Master_Marketing', k.MarketingID) : null;
  var rows = progresRows_(u.Kode), foto = DB.where('Foto_Progres', function (f) { return f.UnitKode === u.Kode && f.Aktif !== 'TIDAK'; }).sort(function (a, b) { return a.Waktu > b.Waktu ? -1 : 1; }).slice(0, 4);
  return ok_({
    unit: { kode: u.Kode, tipe: u.Tipe, segmen: u.Segmen, lt: u.LuasTanah, lb: u.LuasBangunan, harga: u.HargaStandar, jual: u.StatusJual, bangun: u.StatusBangun, khusus: u.StatusKhusus, labelJual: labelJual_(u), labelBangun: STATUS_BANGUN[u.StatusBangun] || '-', progres: u.Progres, target: u.TargetSelesai, hook: u.Hook === 'YA', catatan: u.Catatan, foto: fotoUnit_(u), terlambat: terlambat_(u), pengawas: namaPengguna_(u.PengawasID) },
    proyek: p ? { nama: p.Nama, kode: p.Kode, lokasi: p.Lokasi } : null,
    transaksi: t ? { id: t.ID, status: t.StatusNo, statusNama: namaStatus_(t.StatusNo), jalur: t.Jalur, bank: t.Bank } : null,
    konsumen: k ? (nama ? { id: k.ID, nama: k.Nama, noReg: k.NoReg, marketing: m ? m.Nama : '-', bisaBuka: bolehLihatKonsumen_(ctx, k) } : { tersembunyi: true }) : null,
    tahap: (rows.length ? rows : tahapVersi_(u.VersiTahap || versiTahapTerkini_())).map(function (r) { return { urut: r.Urut, nama: r.Nama, bobot: r.Bobot, status: r.Status || 'BELUM' }; }),
    terverifikasi: rows.filter(function (r) { return r.Status === 'TERVERIFIKASI'; }).length,
    foto: foto.map(function (f) { return { id: f.ID, urut: f.Urut, waktu: f.Waktu, lat: f.Lat, lng: f.Lng, luar: f.LuarRadius === 'YA', demo: String(f.FileID).indexOf('demo:') === 0 ? f.FileID.slice(5) : '' }; })
  });
}

/* ---------------- DAFTAR PEMBANGUNAN ---------------- */
function apiBangunDaftar_(ctx, d) {
  wajibIzin_(ctx, 'bangun.lihat');
  var lok = proyekPengawas_(ctx), proyek = indeks_(DB.all('Proyek'), 'ID');
  var progres = kelompok_(DB.all('Progres_Fisik'), 'UnitKode');
  var units = DB.aktif('Unit').filter(function (u) { return !u.StatusKhusus; }).filter(function (u) { return !lok || lok.indexOf(u.ProyekID) > -1; });
  var daftar = units.map(function (u) {
    var rows = progres[u.Kode] || [], menunggu = rows.filter(function (r) { return r.Status === 'MENUNGGU'; }), ditolak = rows.filter(function (r) { return r.Status === 'DITOLAK'; });
    var ver = rows.filter(function (r) { return r.Status === 'TERVERIFIKASI'; }).length;
    return { kode: u.Kode, proyekId: u.ProyekID, proyek: proyek[u.ProyekID] ? proyek[u.ProyekID].Nama : '', tipe: u.Tipe, target: u.TargetSelesai, pengawasId: u.PengawasID, pengawas: namaPengguna_(u.PengawasID),
      progres: u.Progres, terverifikasi: ver, total: rows.length || 9, bangun: u.StatusBangun, menunggu: menunggu.map(function (r) { return r.Nama; }), ditolak: ditolak.map(function (r) { return { nama: r.Nama, alasan: r.AlasanTolak }; }), terlambat: terlambat_(u), jual: u.StatusJual };
  });
  var rk = { sedang: 0, menunggu: 0, seratus: 0, siap: 0, terlambat: 0, belum: 0 };
  daftar.forEach(function (x) {
    if (x.bangun === 'SEDANG') rk.sedang++; if (x.bangun === 'BELUM' || !x.bangun) rk.belum++;
    rk.menunggu += x.menunggu.length; if (x.progres >= 100) rk.seratus++; if (x.bangun === 'SIAP_ST') rk.siap++; if (x.terlambat) rk.terlambat++;
  });
  return ok_({ daftar: daftar, ringkas: rk, lingkup: lok });
}
function apiBangunUnit_(ctx, d) {
  wajibIzin_(ctx, 'bangun.lihat');
  var u = unit_(d.kode); if (ctx.user.Peran === 'PENGAWAS') cekLokasiPengawas_(ctx, u);
  var p = DB.get('Proyek', u.ProyekID), rows = progresRows_(u.Kode), tpl = rows.length ? null : tahapVersi_(u.VersiTahap || versiTahapTerkini_());
  var foto = kelompok_(DB.where('Foto_Progres', function (f) { return f.UnitKode === u.Kode; }), 'ProgresID');
  var t = DB.one('Transaksi_Unit', function (x) { return x.UnitKode === u.Kode && x.Aktif === 'YA'; }), k = t ? DB.get('Konsumen', t.KonsumenID) : null;
  var nama = boleh_(ctx, 'kavling.namaKonsumen');
  var qc = DB.where('QC_Unit', function (q) { return q.UnitKode === u.Kode; });
  return ok_({
    unit: { kode: u.Kode, tipe: u.Tipe, proyekId: u.ProyekID, proyek: p ? p.Nama : '', lokasi: p ? p.Lokasi : '', lat: p ? p.Lat : 0, lng: p ? p.Lng : 0, radius: p ? (p.RadiusM || 300) : 300, target: u.TargetSelesai, mulai: u.MulaiBangun, progres: u.Progres, bangun: u.StatusBangun, labelBangun: STATUS_BANGUN[u.StatusBangun] || '-', versi: u.VersiTahap || versiTahapTerkini_(), versiTerkini: versiTahapTerkini_(), pengawasId: u.PengawasID, pengawas: namaPengguna_(u.PengawasID), terlambat: terlambat_(u), foto: fotoUnit_(u) },
    konsumen: k ? { nama: nama ? k.Nama : '•••', status: namaStatus_(t.StatusNo), statusNo: t.StatusNo } : null,
    tahap: rows.length ? rows.map(function (r) {
      return { id: r.ID, urut: r.Urut, nama: r.Nama, bobot: r.Bobot, status: r.Status, pengaju: r.PengajuNama, tglAjukan: r.TglAjukan, catatan: r.Catatan, verifikator: r.VerifikatorNama, tglVerifikasi: r.TglVerifikasi, alasanTolak: r.AlasanTolak, historis: r.Historis === 'YA',
        foto: (foto[r.ID] || []).filter(function (f) { return f.Aktif !== 'TIDAK'; }).map(function (f) { return { id: f.ID, waktu: f.Waktu, lat: f.Lat, lng: f.Lng, jarak: f.JarakM, luar: f.LuarRadius === 'YA', oleh: f.OlehNama, hash: String(f.Hash).slice(0, 16), demo: String(f.FileID).indexOf('demo:') === 0 ? f.FileID.slice(5) : '' }; }) };
    }) : tpl.map(function (r) { return { id: '', urut: r.Urut, nama: r.Nama, bobot: r.Bobot, status: 'BELUM', foto: [] }; }),
    lingkupTahap: tahapVersi_(u.VersiTahap || versiTahapTerkini_()).map(function (r) { return { urut: r.Urut, lingkup: r.Lingkup }; }),
    qc: { hasil: qc, lolos: qc.length && qc.every(function (q) { return q.Hasil === 'LOLOS'; }) },
    bolehAjukan: boleh_(ctx, 'bangun.ajukan') && (!proyekPengawas_(ctx) || proyekPengawas_(ctx).indexOf(u.ProyekID) > -1),
    minFoto: Number(aturan_('MIN_FOTO', null, 2)), urutanWajib: aturan_('URUTAN_TAHAP_WAJIB', null, false) === true
  });
}
function jarakMeter_(a1, o1, a2, o2) {
  if (!a1 || !o1 || !a2 || !o2) return -1;
  var R = 6371000, r = Math.PI / 180, da = (a2 - a1) * r, dob = (o2 - o1) * r;
  var h = Math.sin(da / 2) * Math.sin(da / 2) + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin(dob / 2) * Math.sin(dob / 2);
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
function folderUnit_(u) {
  if (u.FolderID) { try { return DriveApp.getFolderById(u.FolderID); } catch (e) { } }
  var p = DB.get('Proyek', u.ProyekID), fp = null;
  if (p && p.FolderID) { try { fp = DriveApp.getFolderById(p.FolderID); } catch (e2) { } }
  if (!fp) { fp = folder_('PROGRES').createFolder((p ? p.Kode + ' — ' + p.Nama : 'Proyek')); if (p) DB.update('Proyek', p.ID, { FolderID: fp.getId() }); }
  var fu = fp.createFolder(u.Kode); DB.update('Unit', u.Kode, { FolderID: fu.getId() }); u.FolderID = fu.getId();
  return fu;
}
function semuaHashFoto_() { var m = {}; DB.all('Foto_Progres').forEach(function (f) { if (f.Hash) m[f.Hash] = f; }); return m; }

function apiBangunAjukan_(ctx, d) {
  wajibIzin_(ctx, 'bangun.ajukan');
  var u = unit_(d.kode); cekLokasiPengawas_(ctx, u);
  if (u.StatusKhusus) throw galat_('Unit non-jual tidak memiliki progres pembangunan.', 'VALIDATION');
  var tj = DB.one('Transaksi_Unit', function (x) { return x.UnitKode === u.Kode && x.Aktif === 'YA'; });
  if (tj && tj.Jalur === 'KAPLING') throw galat_('Kapling (tanah saja) tidak memiliki jalur pembangunan.', 'VALIDATION');
  var rows = siapkanProgres_(u), urut = Number(d.urut), r = rows.filter(function (x) { return x.Urut === urut; })[0];
  if (!r) throw galat_('Tahap tidak ditemukan.', 'NOT_FOUND');
  if (r.Status === 'MENUNGGU') throw galat_('Tahap ini sedang menunggu verifikasi Direktur.', 'VALIDATION');
  if (r.Status === 'TERVERIFIKASI') throw galat_('Tahap sudah terverifikasi. Pembukaan kembali hanya oleh Superadmin.', 'VALIDATION');
  if (aturan_('URUTAN_TAHAP_WAJIB', null, false) === true) {
    var blm = rows.filter(function (x) { return x.Urut < urut && x.Status !== 'TERVERIFIKASI'; });
    if (blm.length) throw galat_('Urutan tahap wajib: tahap ' + blm[0].Urut + ' (' + blm[0].Nama + ') belum terverifikasi.', 'URUTAN');
  }
  var foto = (d.foto || []).filter(function (f) { return f && f.b64; }), min = Number(aturan_('MIN_FOTO', null, 2));
  if (foto.length < min) throw galat_('Minimal ' + min + ' foto per tahap dari kamera langsung.', 'VALIDATION', { foto: 'Ambil minimal ' + min + ' foto.' });
  if (foto.some(function (f) { return f.sumber !== 'kamera'; })) throw galat_('Foto harus diambil langsung dari kamera aplikasi, bukan galeri.', 'VALIDATION');
  var p = DB.get('Proyek', u.ProyekID), radius = p && p.RadiusM ? p.RadiusM : Number(aturan_('RADIUS_DEFAULT', null, 300));
  var hashAda = semuaHashFoto_(), hashBaru = {}, siap = [];
  foto.forEach(function (f, i) {
    var bytes = Utilities.base64Decode(String(f.b64).replace(/^data:[^,]+,/, '')), h = sha256BytesHex_(bytes);
    if (hashAda[h]) throw galat_('Foto ke-' + (i + 1) + ' sudah pernah diunggah (' + hashAda[h].UnitKode + ' tahap ' + hashAda[h].Urut + '). Foto berulang ditolak.', 'DUPLIKAT_FOTO');
    if (hashBaru[h]) throw galat_('Foto ke-' + (i + 1) + ' sama dengan foto lain di pengajuan ini.', 'DUPLIKAT_FOTO');
    hashBaru[h] = 1;
    var jarak = jarakMeter_(p ? p.Lat : 0, p ? p.Lng : 0, num_(f.lat), num_(f.lng));
    siap.push({ bytes: bytes, hash: h, mime: f.mime || 'image/jpeg', lat: num_(f.lat), lng: num_(f.lng), jarak: jarak, luar: jarak < 0 || jarak > radius });
  });
  var fld = folderUnit_(u), waktu = nowIso_(), versiFoto = DB.where('Foto_Progres', function (x) { return x.ProgresID === r.ID; }).reduce(function (m, x) { return Math.max(m, x.Versi || 1); }, 0) + 1;
  // foto versi lama dinonaktifkan (tidak dihapus) bila tahap pernah ditolak
  var lama = DB.where('Foto_Progres', function (x) { return x.ProgresID === r.ID && x.Aktif !== 'TIDAK'; });
  if (lama.length) DB.updateMany('Foto_Progres', lama.map(function (x) { return { ID: x.ID, Aktif: 'TIDAK' }; }));
  var catat = siap.map(function (s, i) {
    var f = fld.createFile(Utilities.newBlob(s.bytes, s.mime, u.Kode + '_T' + urut + '_' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss') + '_' + (i + 1) + '.jpg'));
    return { UnitKode: u.Kode, ProgresID: r.ID, Urut: urut, FileID: f.getId(), Hash: s.hash, Lat: s.lat, Lng: s.lng, JarakM: s.jarak, LuarRadius: s.luar ? 'YA' : '', Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Waktu: waktu, Versi: versiFoto, Aktif: 'YA' };
  });
  DB.insert('Foto_Progres', catat);
  DB.update('Progres_Fisik', r.ID, { Status: 'MENUNGGU', Pengaju: ctx.user.ID, PengajuNama: ctx.user.Nama, TglAjukan: waktu, Catatan: str_(d.catatan), AlasanTolak: '', JumlahFoto: catat.length });
  if (u.StatusBangun === 'BELUM' || !u.StatusBangun) DB.update('Unit', u.Kode, { StatusBangun: 'SEDANG', MulaiBangun: u.MulaiBangun || hariIni_(), PengawasID: u.PengawasID || ctx.user.ID });
  var luar = catat.filter(function (c) { return c.LuarRadius === 'YA'; }).length;
  audit_(ctx, 'PROGRES_AJUKAN', 'Progres_Fisik', r.ID, { Status: r.Status }, { Unit: u.Kode, Tahap: urut + '. ' + r.Nama, Foto: catat.length, LuarRadius: luar });
  notifApp_(idDirektur_(), 'Verifikasi progres fisik', u.Kode + ' · ' + r.Nama + (luar ? ' · ⚠ ' + luar + ' foto di luar radius' : ''), 'verifikasi-progres', 'PROGRES');
  kirimNotif_('VERIFIKASI_PROGRES', penerimaPengguna_(idDirektur_()), { unit: u.Kode, tahap: r.Nama, pengawas: ctx.user.Nama }, r.ID);
  return ok_({ id: r.ID, luarRadius: luar }, 'Tahap ' + r.Nama + ' diajukan untuk verifikasi.' + (luar ? ' Perhatian: ' + luar + ' foto di luar radius proyek.' : ''));
}
function apiBangunAntrean_(ctx) {
  wajibIzin_(ctx, 'bangun.lihat');
  var lok = proyekPengawas_(ctx), units = indeks_(DB.all('Unit'), 'Kode'), proyek = indeks_(DB.all('Proyek'), 'ID'), foto = kelompok_(DB.where('Foto_Progres', function (f) { return f.Aktif !== 'TIDAK'; }), 'ProgresID');
  var trx = {}; DB.where('Transaksi_Unit', function (t) { return t.Aktif === 'YA' && t.UnitKode; }).forEach(function (t) { trx[t.UnitKode] = t; });
  var nama = boleh_(ctx, 'kavling.namaKonsumen');
  function bentuk(r) {
    var u = units[r.UnitKode] || {}, p = proyek[u.ProyekID] || {}, t = trx[r.UnitKode], k = t ? DB.get('Konsumen', t.KonsumenID) : null;
    var jam = r.TglAjukan ? Math.round((Date.now() - Date.parse(r.TglAjukan)) / 3600000) : 0;
    return { id: r.ID, unit: r.UnitKode, proyek: p.Nama, urut: r.Urut, nama: r.Nama, bobot: r.Bobot, pengaju: r.PengajuNama, pengajuId: r.Pengaju, tglAjukan: r.TglAjukan, jam: jam, overdue: jam > 24, catatan: r.Catatan,
      progres: u.Progres, tipe: u.Tipe, konsumen: k ? (nama ? k.Nama : '•••') : '', jalur: t ? t.Jalur : '', bank: t ? t.Bank : '', statusKonsumen: t ? namaStatus_(t.StatusNo) : '', status: r.Status, verifikator: r.VerifikatorNama, tglVerifikasi: r.TglVerifikasi, alasanTolak: r.AlasanTolak,
      titik: { lat: p.Lat, lng: p.Lng, radius: p.RadiusM || 300 },
      foto: (foto[r.ID] || []).map(function (f) { return { id: f.ID, lat: f.Lat, lng: f.Lng, jarak: f.JarakM, luar: f.LuarRadius === 'YA', waktu: f.Waktu, oleh: f.OlehNama, hash: f.Hash, demo: String(f.FileID).indexOf('demo:') === 0 ? f.FileID.slice(5) : '' }; }) };
  }
  var semua = DB.all('Progres_Fisik').filter(function (r) { var u = units[r.UnitKode]; return u && (!lok || lok.indexOf(u.ProyekID) > -1); });
  var menunggu = semua.filter(function (r) { return r.Status === 'MENUNGGU'; }).sort(function (a, b) { return a.TglAjukan < b.TglAjukan ? -1 : 1; }).map(bentuk);
  var ditolak = semua.filter(function (r) { return r.Status === 'DITOLAK'; }).sort(function (a, b) { return a.TglVerifikasi > b.TglVerifikasi ? -1 : 1; }).slice(0, 50).map(bentuk);
  var terverif = semua.filter(function (r) { return r.Status === 'TERVERIFIKASI' && r.Historis !== 'YA'; }).sort(function (a, b) { return a.TglVerifikasi > b.TglVerifikasi ? -1 : 1; });
  return ok_({ menunggu: menunggu, ditolak: ditolak, terverifikasi: terverif.slice(0, 50).map(bentuk), jumlah: { menunggu: menunggu.length, ditolak: semua.filter(function (r) { return r.Status === 'DITOLAK'; }).length, terverifikasi: terverif.length } });
}
function apiBangunVerifikasi_(ctx, d) {
  var r = DB.get('Progres_Fisik', d.progresId); if (!r) throw galat_('Tahap tidak ditemukan.', 'NOT_FOUND');
  if (r.Status !== 'MENUNGGU') throw galat_('Tahap ini tidak sedang menunggu verifikasi.', 'VALIDATION');
  if (r.Pengaju === ctx.user.ID) throw galat_('Pengaju progres tidak boleh memverifikasi pengajuannya sendiri.', 'SOD');
  var ok = d.keputusan !== 'DITOLAK';
  if (!ok && !str_(d.alasan)) throw galat_('Alasan penolakan wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  DB.update('Progres_Fisik', r.ID, { Status: ok ? 'TERVERIFIKASI' : 'DITOLAK', Verifikator: ctx.user.ID, VerifikatorNama: ctx.user.Nama, TglVerifikasi: nowIso_(), AlasanTolak: ok ? '' : str_(d.alasan) });
  var st = perbaruiStatusUnit_(r.UnitKode);
  audit_(ctx, ok ? 'PROGRES_VERIFIKASI' : 'PROGRES_TOLAK', 'Progres_Fisik', r.ID, { Status: 'MENUNGGU' }, { Status: ok ? 'TERVERIFIKASI' : 'DITOLAK', Unit: r.UnitKode, Tahap: r.Nama, Progres: st.Progres }, d.alasan || '');
  notifApp_(r.Pengaju, ok ? 'Progres terverifikasi' : 'Progres ditolak', r.UnitKode + ' · ' + r.Nama + (ok ? '' : ' — ' + d.alasan), 'pembangunan/' + r.UnitKode, 'PROGRES');
  if (!ok) kirimNotif_('PROGRES_DITOLAK', penerimaPengguna_(r.Pengaju), { unit: r.UnitKode, tahap: r.Nama, alasan: d.alasan }, r.ID);
  if (st.Progres >= 100) notifApp_(idDirektur_(), 'Unit siap QC', r.UnitKode + ' mencapai 100% terverifikasi.', 'qc/' + r.UnitKode, 'QC');
  return ok_({ progres: st.Progres }, ok ? 'Tahap terverifikasi. Progres resmi ' + r.UnitKode + ': ' + st.Progres + '%.' : 'Tahap ditolak dan dikembalikan ke pengawas.');
}
function bukaKembaliTahap_(ctx, r, alasan) {
  if (!r) throw galat_('Tahap tidak ditemukan.', 'NOT_FOUND');
  if (r.Status !== 'TERVERIFIKASI') throw galat_('Hanya tahap terverifikasi yang bisa dibuka kembali.', 'VALIDATION');
  DB.update('Progres_Fisik', r.ID, { Status: 'BELUM', AlasanTolak: 'Dibuka kembali: ' + alasan, Historis: '' });
  var u = DB.get('Unit', r.UnitKode);
  if (['LOLOS_QC', 'SIAP_ST', 'PROGRES_100'].indexOf(u.StatusBangun) > -1) DB.update('Unit', u.Kode, { StatusBangun: 'SEDANG' });
  perbaruiStatusUnit_(r.UnitKode);
  audit_(ctx, 'PROGRES_BUKA_KEMBALI', 'Progres_Fisik', r.ID, { Status: 'TERVERIFIKASI' }, { Status: 'BELUM' }, alasan);
}
function apiBangunBukaKembali_(ctx, d) {
  if (!str_(d.alasan)) throw galat_('Alasan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  bukaKembaliTahap_(ctx, DB.get('Progres_Fisik', d.progresId), d.alasan);
  return ok_(null, 'Tahap dibuka kembali. Progres dihitung ulang.');
}
function apiBangunPindahVersi_(ctx, d) {
  if (!str_(d.alasan)) throw galat_('Alasan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var u = unit_(d.kode), v = Number(d.versi) || versiTahapTerkini_(), tpl = tahapVersi_(v);
  if (!tpl.length) throw galat_('Versi templat tidak ditemukan.', 'NOT_FOUND');
  var lama = progresRows_(u.Kode), petaLama = indeks_(lama, 'Urut');
  if (lama.length) DB.updateMany('Progres_Fisik', lama.map(function (r) { return { ID: r.ID, UnitKode: u.Kode + '#v' + r.Versi }; }));
  DB.insert('Progres_Fisik', tpl.map(function (t) {
    var o = petaLama[t.Urut] || {};
    return { UnitKode: u.Kode, Versi: v, Urut: t.Urut, Nama: t.Nama, Bobot: t.Bobot, Status: o.Status || 'BELUM', Pengaju: o.Pengaju || '', PengajuNama: o.PengajuNama || '', TglAjukan: o.TglAjukan || '', Verifikator: o.Verifikator || '', VerifikatorNama: o.VerifikatorNama || '', TglVerifikasi: o.TglVerifikasi || '', JumlahFoto: o.JumlahFoto || 0, Historis: o.Historis || '' };
  }));
  var fotoLama = DB.where('Foto_Progres', function (f) { return f.UnitKode === u.Kode; }), baru = indeks_(progresRows_(u.Kode), 'Urut');
  if (fotoLama.length) DB.updateMany('Foto_Progres', fotoLama.map(function (f) { return { ID: f.ID, ProgresID: baru[f.Urut] ? baru[f.Urut].ID : f.ProgresID }; }));
  DB.update('Unit', u.Kode, { VersiTahap: v });
  perbaruiStatusUnit_(u.Kode);
  audit_(ctx, 'TEMPLAT_TAHAP_PINDAH', 'Unit', u.Kode, { Versi: u.VersiTahap }, { Versi: v }, d.alasan);
  return ok_(null, 'Unit ' + u.Kode + ' kini memakai templat tahap versi ' + v + '.');
}
function apiBangunAtur_(ctx, d) {
  var kode = Array.isArray(d.kode) ? d.kode : [d.kode], patch = [];
  kode.forEach(function (k) {
    var u = unit_(k), p = { Kode: u.Kode };
    if (d.pengawasId !== undefined) { var pg = d.pengawasId ? DB.get('Pengguna', d.pengawasId) : null; if (d.pengawasId && (!pg || pg.Peran !== 'PENGAWAS')) throw galat_('Pengawas tidak valid.', 'VALIDATION'); p.PengawasID = d.pengawasId; }
    if (d.target !== undefined) { if (d.target && !tglValid_(d.target)) throw galat_('Target tidak valid.', 'VALIDATION'); p.TargetSelesai = d.target; }
    patch.push(p);
  });
  DB.updateMany('Unit', patch);
  audit_(ctx, 'UNIT_ATUR_BANGUN', 'Unit', kode.join(','), null, { pengawas: d.pengawasId, target: d.target });
  return ok_(null, patch.length + ' unit diperbarui.');
}

/* ---------------- QC ---------------- */
function templatQc_(proyekId) {
  var semua = DB.where('Templat_QC', function (q) { return q.Aktif !== 'TIDAK'; }), vk = 0, vu = 0;
  semua.forEach(function (q) { if (q.ProyekID === proyekId) vk = Math.max(vk, q.Versi); if (!q.ProyekID) vu = Math.max(vu, q.Versi); });
  var pakai = vk ? semua.filter(function (q) { return q.ProyekID === proyekId && q.Versi === vk; }) : semua.filter(function (q) { return !q.ProyekID && q.Versi === vu; });
  return pakai.sort(function (a, b) { return a.Urut - b.Urut; });
}
function pemeriksaQc_() { var v = aturan_('PEMERIKSA_QC', null, ''); return v || idDirektur_(); }
function apiQcData_(ctx, d) {
  wajibIzin_(ctx, 'bangun.lihat');
  var u = unit_(d.kode), tpl = templatQc_(u.ProyekID), hasil = DB.where('QC_Unit', function (q) { return q.UnitKode === u.Kode; }), peta = indeks_(hasil, 'Urut');
  var pengaju = {}; progresRows_(u.Kode).forEach(function (r) { if (r.Pengaju) pengaju[r.Pengaju] = r.PengajuNama; });
  var pemeriksa = pemeriksaQc_(), p = DB.get('Proyek', u.ProyekID);
  return ok_({
    unit: { kode: u.Kode, tipe: u.Tipe, proyek: p ? p.Nama : '', progres: u.Progres, bangun: u.StatusBangun, labelBangun: STATUS_BANGUN[u.StatusBangun], selesai: u.Diperbarui },
    butir: tpl.map(function (t) { var h = peta[t.Urut]; return { urut: t.Urut, butir: t.Butir, ket: t.Keterangan, hasil: h ? h.Hasil : '', catatan: h ? h.Catatan : '', pemeriksa: h ? h.PemeriksaNama : '', waktu: h ? h.Waktu : '', fotoId: h && h.FotoID ? h.ID : '' }; }),
    pemeriksa: { id: pemeriksa, nama: namaPengguna_(pemeriksa) }, pengajuProgres: Object.keys(pengaju).map(function (k) { return pengaju[k]; }),
    bolehPeriksa: (ctx.user.ID === pemeriksa || isDirektur_(ctx)) && !pengaju[ctx.user.ID], siap100: u.Progres >= 100
  });
}
function apiQcSimpan_(ctx, d) {
  var u = unit_(d.kode), pemeriksa = pemeriksaQc_();
  if (ctx.user.ID !== pemeriksa && !isDirektur_(ctx)) throw galat_('Hanya pemeriksa QC yang ditunjuk (' + namaPengguna_(pemeriksa) + ') yang dapat mengisi QC.', 'FORBIDDEN');
  if (progresRows_(u.Kode).some(function (r) { return r.Pengaju === ctx.user.ID; })) throw galat_('Pemeriksa QC tidak boleh sama dengan pengaju progres pada unit ini.', 'SOD');
  if (hitungProgres_(u.Kode) < 100) throw galat_('QC hanya untuk unit dengan progres 100% terverifikasi.', 'GERBANG');
  var tpl = indeks_(templatQc_(u.ProyekID), 'Urut'), lama = indeks_(DB.where('QC_Unit', function (q) { return q.UnitKode === u.Kode; }), 'Urut'), baru = [], ubah = [];
  (d.hasil || []).forEach(function (h) {
    var t = tpl[Number(h.urut)]; if (!t) return;
    if (['LOLOS', 'PERBAIKAN'].indexOf(h.hasil) === -1) throw galat_('Hasil QC butir ' + t.Butir + ' harus Lolos atau Perlu perbaikan.', 'VALIDATION');
    var fotoId = '';
    if (h.hasil === 'PERBAIKAN') {
      if (!(h.foto && h.foto.b64) && !(lama[t.Urut] && lama[t.Urut].FotoID)) throw galat_('Foto wajib untuk butir "' + t.Butir + '" yang perlu perbaikan.', 'VALIDATION');
      if (h.foto && h.foto.b64) fotoId = simpanBerkas_(h.foto, folderUnit_(u), u.Kode + '_QC' + t.Urut + '_' + Date.now() + '.jpg').id;
    }
    var row = { UnitKode: u.Kode, Versi: t.Versi, Urut: t.Urut, Butir: t.Butir, Hasil: h.hasil, Pemeriksa: ctx.user.ID, PemeriksaNama: ctx.user.Nama, Waktu: nowIso_(), Catatan: str_(h.catatan), FotoID: fotoId || (lama[t.Urut] ? lama[t.Urut].FotoID : '') };
    if (lama[t.Urut]) { row.ID = lama[t.Urut].ID; ubah.push(row); } else baru.push(row);
  });
  if (baru.length) DB.insert('QC_Unit', baru); if (ubah.length) DB.updateMany('QC_Unit', ubah);
  var semua = DB.where('QC_Unit', function (q) { return q.UnitKode === u.Kode; }), lengkap = Object.keys(tpl).every(function (k) { return semua.some(function (q) { return q.Urut === Number(k); }); });
  var lolos = lengkap && semua.every(function (q) { return q.Hasil === 'LOLOS'; });
  if (lolos && u.StatusBangun !== 'SIAP_ST') DB.update('Unit', u.Kode, { StatusBangun: 'LOLOS_QC' });
  else if (!lolos && ['LOLOS_QC', 'SIAP_ST'].indexOf(u.StatusBangun) > -1) DB.update('Unit', u.Kode, { StatusBangun: 'PROGRES_100' });
  audit_(ctx, 'QC_SIMPAN', 'Unit', u.Kode, null, { lolos: lolos, butir: semua.length });
  return ok_({ lolos: lolos }, lolos ? 'Semua butir lolos QC. Unit siap diterbitkan Berita Acara Siap Serah Terima.' : 'Hasil QC tersimpan.');
}
function apiQcSiapSerahTerima_(ctx, d) {
  var u = unit_(d.kode);
  if (u.StatusBangun !== 'LOLOS_QC') throw galat_('Unit harus lolos QC terlebih dahulu (status saat ini: ' + (STATUS_BANGUN[u.StatusBangun] || '-') + ').', 'GERBANG');
  if (hitungProgres_(u.Kode) < 100) throw galat_('Progres belum 100% terverifikasi.', 'GERBANG');
  DB.update('Unit', u.Kode, { StatusBangun: 'SIAP_ST', Diperbarui: nowIso_() });
  audit_(ctx, 'SIAP_SERAH_TERIMA', 'Unit', u.Kode, { StatusBangun: 'LOLOS_QC' }, { StatusBangun: 'SIAP_ST' }, d.catatan || '');
  notifApp_('PERAN:ADMIN_KPR', 'Unit siap serah terima', u.Kode + ' dapat dijadwalkan serah terima.', 'kavling?unit=' + encodeURIComponent(u.Kode), 'SERAH_TERIMA');
  return ok_(null, 'Unit ' + u.Kode + ' berstatus Siap Serah Terima.');
}

/* ---------------- LAPORAN HARIAN ---------------- */
function apiHarianDaftar_(ctx, d) {
  wajibIzin_(ctx, 'bangun.lihat');
  var lok = proyekPengawas_(ctx), proyek = indeks_(DB.all('Proyek'), 'ID');
  var rows = DB.all('Laporan_Harian').filter(function (r) { return (!lok || lok.indexOf(r.ProyekID) > -1) && (!d.proyekId || r.ProyekID === d.proyekId); });
  return ok_(rows.slice().reverse().slice(0, 200).map(function (r) { var o = Object.assign({}, r); o.Proyek = proyek[r.ProyekID] ? proyek[r.ProyekID].Nama : ''; o.adaFoto = !!r.FotoID; delete o.FotoID; return o; }));
}
function apiHarianSimpan_(ctx, d) {
  wajibIzin_(ctx, 'bangun.laporanHarian');
  var lok = proyekPengawas_(ctx);
  wajibIsi_(d, [['proyekId', 'Proyek'], ['tenagaKerja', 'Jumlah tenaga kerja']]);
  if (lok && lok.indexOf(d.proyekId) === -1) throw galat_('Proyek di luar lokasi tugas Anda.', 'FORBIDDEN');
  if (!d.foto || !d.foto.b64) throw galat_('Laporan harian wajib berfoto.', 'VALIDATION', { foto: 'Ambil foto lapangan.' });
  var tgl = hariIni_(), p = DB.get('Proyek', d.proyekId);
  var material = (d.material || []).filter(function (m) { return str_(m.item) && num_(m.jumlah) > 0; }).map(function (m) { return { item: str_(m.item), jumlah: num_(m.jumlah), satuan: str_(m.satuan) }; });
  // bandingkan pemakaian kumulatif vs material yang diterima untuk proyek ini
  var diterima = {}; DB.where('Permintaan_Material', function (x) { return x.ProyekID === d.proyekId && (x.Status === 'DITERIMA' || x.Status === 'DICATAT'); }).forEach(function (x) { var k = x.Item.toLowerCase(); diterima[k] = (diterima[k] || 0) + x.Jumlah; });
  var dipakai = {}; DB.where('Laporan_Harian', function (x) { return x.ProyekID === d.proyekId; }).forEach(function (x) { (x.Material || []).forEach(function (m) { var k = String(m.item).toLowerCase(); dipakai[k] = (dipakai[k] || 0) + Number(m.jumlah || 0); }); });
  var selisih = [];
  material.forEach(function (m) { var k = m.item.toLowerCase(), tot = (dipakai[k] || 0) + m.jumlah, ada = diterima[k] || 0; if (tot > ada * 1.1) selisih.push(m.item + ' (dipakai ' + tot + ' > diterima ' + ada + ')'); });
  var fotoId = simpanBerkas_(d.foto, subfolder_(folder_('PROGRES'), 'Laporan Harian'), (p ? p.Kode : 'PRY') + '_harian_' + tgl + '_' + Date.now() + '.jpg').id;
  var r = DB.insert('Laporan_Harian', { Tanggal: tgl, ProyekID: d.proyekId, UnitKode: str_(d.unitKode), TenagaKerja: num_(d.tenagaKerja), Material: material, Estimasi: num_(d.estimasi), Realisasi: num_(d.realisasi), Target: str_(d.target), TglSelesai: tglValid_(d.tglSelesai) ? d.tglSelesai : '', Catatan: str_(d.catatan), FotoID: fotoId, Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Dibuat: nowIso_(), Selisih: selisih.join('; ') });
  if (selisih.length) notifApp_(idDirektur_(), 'Selisih material', (p ? p.Nama : '') + ': ' + selisih.join(', '), 'pembelian', 'MATERIAL');
  audit_(ctx, 'LAPORAN_HARIAN', 'Laporan_Harian', r.ID, null, { proyek: d.proyekId, tenaga: r.TenagaKerja, selisih: selisih.length });
  return ok_({ id: r.ID, selisih: selisih }, 'Laporan harian tersimpan.' + (selisih.length ? ' Ada selisih material yang ditandai.' : ''));
}

;
/* ==== Keuangan.gs ==== */
/* =====================================================================
 * Keuangan.gs — transaksi berbukti, persetujuan bertingkat, transaksi
 * pembalik, tutup buku, tagihan, piutang/hutang, pembelian material.
 * Modul pengendalian kas — bukan akuntansi formal/pelaporan pajak.
 * ===================================================================== */
var STATUS_KEU = { DRAFT: 'Draft', MENUNGGU: 'Menunggu persetujuan', DISETUJUI: 'Disetujui', DITOLAK: 'Ditolak', DIBALIK: 'Dibalik' };

function bulanTutup_(bulan) { var r = DB.get('Tutup_Buku', bulan); return !!(r && r.Status === 'TUTUP'); }
function cekBulanTerbuka_(tgl) { var b = bulanDari_(tgl); if (bulanTutup_(b)) throw galat_('Bulan ' + b + ' sudah ditutup buku. Transaksi pada bulan ini terkunci.', 'TUTUP_BUKU'); }
function nomorTrx_(tgl) {
  var th = String(tgl).slice(0, 4), k = 'SEQ_TRX_' + th, n = Number(prop_(k, '0'));
  if (!n) DB.all('Transaksi_Keuangan').forEach(function (x) { var m = String(x.Nomor).match(/^TRX-(\d{4})-(\d+)$/); if (m && m[1] === th) n = Math.max(n, Number(m[2])); });
  n++; setProp_(k, String(n));
  return 'TRX-' + th + '-' + ('0000' + n).slice(-4);
}
/* aturan persetujuan: {tingkat:[{maks:angka|0, penyetuju:['KEUANGAN']}, ...]} */
function rantaiSetuju_(nominal) {
  var a = aturan_('PERSETUJUAN_KEUANGAN', null, null), t = a && Array.isArray(a.tingkat) ? a.tingkat : [];
  if (!t.length) return ['DIREKTUR'];
  var urut = t.slice().sort(function (x, y) { return (x.maks || Infinity) - (y.maks || Infinity); });
  for (var i = 0; i < urut.length; i++) { if (!urut[i].maks || nominal <= urut[i].maks) return (urut[i].penyetuju && urut[i].penyetuju.length) ? urut[i].penyetuju : ['DIREKTUR']; }
  return ['DIREKTUR'];
}
/* penyetuju aktif untuk tingkat berikutnya; bila tak ada akun berwenang selain pengaju → naik ke Direktur */
function penyetujuBerikut_(trx) {
  var rantai = rantaiSetuju_(trx.Nominal), sudah = (trx.Persetujuan || []).filter(function (p) { return p.keputusan === 'DISETUJUI'; }).length;
  if (sudah >= rantai.length) return null;
  var peran = rantai[sudah];
  if (peran !== 'DIREKTUR') {
    var calon = DB.where('Pengguna', function (u) { return u.Peran === peran && u.Aktif === 'YA' && u.Arsip !== 'YA' && u.ID !== trx.Pengaju && boleh_({ user: u, izin: izinPeran_(u.Peran) }, 'keuangan.setujui'); });
    if (!calon.length) return { peran: 'DIREKTUR', naik: true, tingkat: sudah + 1, dari: rantai.length };
  }
  return { peran: peran, naik: false, tingkat: sudah + 1, dari: rantai.length };
}
function buatTransaksiKeuanganOtomatis_(ctx, o) {
  cekBulanTerbuka_(o.Tanggal);
  var row = Object.assign({ Nomor: nomorTrx_(o.Tanggal), Status: o.BuktiID ? 'MENUNGGU' : 'DRAFT', Pengaju: ctx.user.ID, PengajuNama: ctx.user.Nama, Persetujuan: [], Bulan: bulanDari_(o.Tanggal), Dibuat: nowIso_(), Diperbarui: nowIso_() }, o);
  row.TingkatPerlu = rantaiSetuju_(row.Nominal).length;
  return DB.insert('Transaksi_Keuangan', row);
}
function bentukTrx_(t, ctx) {
  var nxt = t.Status === 'MENUNGGU' ? penyetujuBerikut_(t) : null, u = t.UnitKode ? DB.get('Unit', t.UnitKode) : null, p = t.ProyekID ? DB.get('Proyek', t.ProyekID) : null, k = t.KonsumenID ? DB.get('Konsumen', t.KonsumenID) : null;
  var bisa = false;
  if (nxt && ctx) bisa = (isDirektur_(ctx) || (ctx.user.Peran === nxt.peran && boleh_(ctx, 'keuangan.setujui') && ctx.user.ID !== t.Pengaju));
  return {
    id: t.ID, nomor: t.Nomor, tanggal: t.Tanggal, jenis: t.Jenis, kategori: t.Kategori, proyekId: t.ProyekID, proyek: p ? p.Nama : '', unit: t.UnitKode, blok: u ? u.Blok + '-' + u.Nomor : '',
    konsumen: k ? k.Nama : '', nominal: t.Nominal, ket: t.Keterangan, adaBukti: !!t.BuktiID, status: t.Status, statusLabel: STATUS_KEU[t.Status] || t.Status, pengaju: t.PengajuNama, pengajuId: t.Pengaju,
    persetujuan: t.Persetujuan || [], rujukan: t.Rujukan, alasan: t.Alasan, sumber: t.Sumber, bulan: t.Bulan, terkunci: bulanTutup_(t.Bulan), dibuat: t.Dibuat,
    berikut: nxt, bisaPutuskan: bisa, rantai: rantaiSetuju_(t.Nominal)
  };
}
function apiKeuDaftar_(ctx, d) {
  if (!boleh_(ctx, 'keuangan.lihat') && izin_(ctx, 'keuangan.catat') !== 'MATERIAL') throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var semua = DB.all('Transaksi_Keuangan');
  if (!boleh_(ctx, 'keuangan.lihat')) semua = semua.filter(function (t) { return t.Pengaju === ctx.user.ID; });
  // Batasi muatan: 800 transaksi terbaru + semua yang masih menunggu/draf (data lama tetap lewat Laporan & Isi Database)
  var urut = semua.slice().sort(function (a, b) { return a.Nomor < b.Nomor ? 1 : -1; }), BATAS = Number(d.batas) || 800;
  var rows = urut.filter(function (t, i) { return i < BATAS || t.Status === 'MENUNGGU' || t.Status === 'DRAFT'; }).map(function (t) { return bentukTrx_(t, ctx); });
  return ok_({ daftar: rows, total: semua.length, terpotong: Math.max(0, semua.length - rows.length), celah: celahNomor_(semua), tutup: DB.all('Tutup_Buku').filter(function (r) { return r.Status === 'TUTUP'; }).map(function (r) { return r.Bulan; }) });
}
function celahNomor_(semua) {
  var per = {}; semua.forEach(function (t) { var m = String(t.Nomor).match(/^TRX-(\d{4})-(\d+)$/); if (m) (per[m[1]] = per[m[1]] || {})[Number(m[2])] = 1; });
  var celah = [];
  Object.keys(per).forEach(function (th) { var nums = Object.keys(per[th]).map(Number), mx = Math.max.apply(null, nums); for (var i = 1; i <= mx; i++) if (!per[th][i]) celah.push('TRX-' + th + '-' + ('0000' + i).slice(-4)); });
  return celah;
}
function apiKeuDetail_(ctx, d) {
  var t = DB.get('Transaksi_Keuangan', d.id); if (!t) throw galat_('Transaksi tidak ditemukan.', 'NOT_FOUND');
  if (!boleh_(ctx, 'keuangan.lihat') && t.Pengaju !== ctx.user.ID) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var o = bentukTrx_(t, ctx), rj = t.Rujukan ? DB.get('Transaksi_Keuangan', t.Rujukan) : null, dibalik = DB.one('Transaksi_Keuangan', function (x) { return x.Rujukan === t.ID; });
  o.rujukanNomor = rj ? rj.Nomor : ''; o.dibalikOleh = dibalik ? { id: dibalik.ID, nomor: dibalik.Nomor, status: dibalik.Status } : null;
  if (t.BuktiID) { try { var f = String(t.BuktiID).indexOf('demo:') === 0 ? null : DriveApp.getFileById(t.BuktiID); o.buktiNama = f ? f.getName() : t.BuktiID.slice(5); o.buktiUkuran = f ? f.getSize() : 0; } catch (e) { o.buktiNama = 'bukti'; } }
  return ok_(o);
}
function apiKeuSimpan_(ctx, d) {
  var catat = izin_(ctx, 'keuangan.catat'); if (!catat || catat === 'TIDAK') throw galat_('Tidak berwenang mencatat transaksi.', 'FORBIDDEN');
  var lama = d.id ? DB.get('Transaksi_Keuangan', d.id) : null;
  if (lama) {
    if (lama.Status === 'DISETUJUI' || lama.Status === 'DIBALIK') throw galat_('Transaksi yang sudah disetujui tidak bisa diubah atau dihapus. Gunakan transaksi pembalik.', 'TERKUNCI');
    if (lama.Status === 'MENUNGGU' && !d.tambahBukti) throw galat_('Transaksi sedang menunggu persetujuan.', 'VALIDATION');
    if (lama.Pengaju !== ctx.user.ID && !isDirektur_(ctx)) throw galat_('Hanya pengaju yang dapat mengubah transaksi ini.', 'FORBIDDEN');
    cekBulanTerbuka_(lama.Tanggal);
  }
  var jenis = str_(d.jenis) || (lama ? lama.Jenis : ''), kat = str_(d.kategori) || (lama ? lama.Kategori : ''), tgl = str_(d.tanggal) || (lama ? lama.Tanggal : hariIni_());
  if (catat === 'MATERIAL' && (jenis !== 'KELUAR' || !/material/i.test(kat))) throw galat_('Peran Anda hanya dapat mengajukan pengeluaran material.', 'FORBIDDEN');
  var f = {};
  if (['MASUK', 'KELUAR'].indexOf(jenis) === -1) f.jenis = 'Pilih jenis transaksi.';
  if (!kat) f.kategori = 'Kategori wajib.';
  if (!(num_(d.nominal || (lama && lama.Nominal)) > 0)) f.nominal = 'Nominal harus lebih dari 0.';
  if (!str_(d.proyekId || (lama && lama.ProyekID))) f.proyekId = 'Proyek wajib dipilih.';
  if (!tglValid_(tgl) || tgl > hariIni_()) f.tanggal = 'Tanggal tidak valid atau di masa depan.';
  if (Object.keys(f).length) throw galat_('Periksa isian transaksi.', 'VALIDATION', f);
  cekBulanTerbuka_(tgl);
  var trxUnit = str_(d.transaksiUnitId || (lama && lama.TransaksiUnitID));
  if (/pencairan kpr/i.test(kat)) {
    var tu = trxUnit ? DB.get('Transaksi_Unit', trxUnit) : null;
    if (!tu || tu.StatusNo < 10 || tu.Batal === 'YA') throw galat_('Pencairan KPR hanya untuk transaksi berstatus Sudah akad.', 'GERBANG', { transaksiUnitId: 'Pilih transaksi yang sudah akad.' });
  }
  var buktiId = lama ? lama.BuktiID : '';
  if (d.bukti && d.bukti.b64) buktiId = simpanBerkas_(d.bukti, subfolder_(folder_('BUKTI'), tgl.slice(0, 7)), 'Bukti_' + (lama ? lama.Nomor : 'TRX') + '_' + Date.now() + extDari_(d.bukti.mime)).id;
  var o = { Tanggal: tgl, Jenis: jenis, Kategori: kat, ProyekID: str_(d.proyekId || (lama && lama.ProyekID)), UnitKode: str_(d.unitKode || (lama && lama.UnitKode)), KonsumenID: str_(d.konsumenId || (lama && lama.KonsumenID)), TransaksiUnitID: trxUnit, Nominal: num_(d.nominal || (lama && lama.Nominal)), Keterangan: str_(d.keterangan || (lama && lama.Keterangan)), BuktiID: buktiId, Bulan: bulanDari_(tgl), Diperbarui: nowIso_() };
  if (trxUnit && !o.KonsumenID) { var tu2 = DB.get('Transaksi_Unit', trxUnit); if (tu2) { o.KonsumenID = tu2.KonsumenID; o.UnitKode = o.UnitKode || tu2.UnitKode; } }
  o.Status = buktiId ? 'MENUNGGU' : 'DRAFT'; o.Persetujuan = []; o.TingkatPerlu = rantaiSetuju_(o.Nominal).length;
  var r;
  if (lama) { r = DB.update('Transaksi_Keuangan', lama.ID, o); audit_(ctx, 'KEUANGAN_UBAH', 'Transaksi_Keuangan', r.ID, pilih_(lama, ['Nominal', 'Kategori', 'Status']), pilih_(r, ['Nominal', 'Kategori', 'Status'])); }
  else {
    o.Nomor = nomorTrx_(tgl); o.Pengaju = ctx.user.ID; o.PengajuNama = ctx.user.Nama; o.Sumber = str_(d.sumber) || 'MANUAL'; o.Dibuat = nowIso_();
    r = DB.insert('Transaksi_Keuangan', o);
    audit_(ctx, 'KEUANGAN_CATAT', 'Transaksi_Keuangan', r.ID, null, { Nomor: r.Nomor, Jenis: jenis, Kategori: kat, Nominal: r.Nominal, Status: r.Status });
  }
  if (r.Status === 'MENUNGGU') { var nx = penyetujuBerikut_(r); notifApp_(nx && nx.peran === 'DIREKTUR' ? idDirektur_() : 'PERAN:' + (nx ? nx.peran : 'DIREKTUR'), 'Persetujuan transaksi', r.Nomor + ' · ' + r.Kategori + ' · ' + rupiah_(r.Nominal), 'keuangan/' + r.ID, 'KEUANGAN'); }
  return ok_({ id: r.ID, nomor: r.Nomor, status: r.Status }, r.Status === 'DRAFT' ? 'Tersimpan sebagai Draft (belum ada bukti — tidak dihitung).' : 'Transaksi ' + r.Nomor + ' diajukan untuk persetujuan.');
}
function apiKeuPutuskan_(ctx, d) {
  var t = DB.get('Transaksi_Keuangan', d.id); if (!t) throw galat_('Transaksi tidak ditemukan.', 'NOT_FOUND');
  if (t.Status !== 'MENUNGGU') throw galat_('Transaksi tidak sedang menunggu persetujuan.', 'VALIDATION');
  cekBulanTerbuka_(t.Tanggal);
  if (!isDirektur_(ctx) && !boleh_(ctx, 'keuangan.setujui')) throw galat_('Tidak berwenang menyetujui transaksi.', 'FORBIDDEN');
  if (t.Pengaju === ctx.user.ID && !isDirektur_(ctx)) throw galat_('Pengaju tidak boleh menyetujui transaksinya sendiri. Persetujuan naik ke Direktur.', 'SOD');
  var nx = penyetujuBerikut_(t);
  if (!isDirektur_(ctx) && (!nx || nx.peran !== ctx.user.Peran)) throw galat_('Nominal ' + rupiah_(t.Nominal) + ' memerlukan persetujuan ' + (nx ? labelPeran_(nx.peran) : 'Direktur') + '.', 'TINGKAT');
  var tolak = d.keputusan === 'DITOLAK';
  if (tolak && !str_(d.catatan)) throw galat_('Alasan penolakan wajib.', 'VALIDATION', { catatan: 'Alasan wajib.' });
  var pers = (t.Persetujuan || []).concat([{ oleh: ctx.user.ID, nama: ctx.user.Nama, peran: ctx.user.Peran, keputusan: tolak ? 'DITOLAK' : 'DISETUJUI', waktu: nowIso_(), catatan: str_(d.catatan), tingkat: nx ? nx.tingkat : 1 }]);
  var selesai = tolak || isDirektur_(ctx) || pers.filter(function (p) { return p.keputusan === 'DISETUJUI'; }).length >= rantaiSetuju_(t.Nominal).length;
  var status = tolak ? 'DITOLAK' : selesai ? 'DISETUJUI' : 'MENUNGGU';
  DB.update('Transaksi_Keuangan', t.ID, { Persetujuan: pers, Status: status, Alasan: tolak ? str_(d.catatan) : t.Alasan, Diperbarui: nowIso_() });
  if (status === 'DISETUJUI') efekDisetujui_(ctx, DB.get('Transaksi_Keuangan', t.ID));
  audit_(ctx, 'KEUANGAN_' + (tolak ? 'TOLAK' : 'SETUJUI'), 'Transaksi_Keuangan', t.ID, { Status: t.Status }, { Status: status, Nomor: t.Nomor, Nominal: t.Nominal }, d.catatan || '');
  notifApp_(t.Pengaju, 'Transaksi ' + (tolak ? 'ditolak' : status === 'DISETUJUI' ? 'disetujui' : 'disetujui tingkat ' + (nx ? nx.tingkat : 1)), t.Nomor + ' · ' + rupiah_(t.Nominal), 'keuangan/' + t.ID, 'KEUANGAN');
  return ok_({ status: status }, tolak ? 'Transaksi ditolak.' : status === 'DISETUJUI' ? 'Transaksi ' + t.Nomor + ' disetujui.' : 'Persetujuan tingkat ' + (nx ? nx.tingkat : 1) + ' tercatat, menunggu tingkat berikutnya.');
}
function efekDisetujui_(ctx, t) {
  if (t.Rujukan) { var asal = DB.get('Transaksi_Keuangan', t.Rujukan); if (asal && asal.Status === 'DISETUJUI') DB.update('Transaksi_Keuangan', asal.ID, { Status: 'DIBALIK', Diperbarui: nowIso_() }); }
  if (t.TransaksiUnitID && t.Jenis === 'MASUK') {
    var tu = DB.get('Transaksi_Unit', t.TransaksiUnitID);
    if (tu) {
      var bayar = terbayarTrx_(tu.ID);
      if (tu.HargaDeal > 0 && bayar >= tu.HargaDeal && tu.Lunas !== 'YA') DB.update('Transaksi_Unit', tu.ID, { Lunas: 'YA', Diperbarui: nowIso_() });
      // alokasi ke tagihan (FIFO jatuh tempo)
      var sisa = t.Nominal, tg = DB.where('Tagihan_Konsumen', function (x) { return x.TransaksiUnitID === tu.ID && x.Status !== 'LUNAS'; }).sort(function (a, b) { return a.JatuhTempo < b.JatuhTempo ? -1 : 1; }), ubah = [];
      tg.forEach(function (x) { if (sisa <= 0) return; var butuh = x.Nominal - x.Dibayar, pakai = Math.min(butuh, sisa); sisa -= pakai; var dib = x.Dibayar + pakai; ubah.push({ ID: x.ID, Dibayar: dib, Status: dib >= x.Nominal ? 'LUNAS' : 'SEBAGIAN' }); });
      if (ubah.length) DB.updateMany('Tagihan_Konsumen', ubah);
      var k = DB.get('Konsumen', tu.KonsumenID);
      if (k) kirimNotif_('PEMBAYARAN_DITERIMA', { nama: k.Nama, hp: k.WhatsApp }, { nominal: rupiah_(t.Nominal), kategori: t.Kategori, nomor: t.Nomor }, t.ID);
    }
  }
  if (t.Sumber === 'MATERIAL') {
    var pb = DB.one('Pembelian_Material', function (x) { return x.TrxID === t.ID; });
    if (pb) { DB.update('Pembelian_Material', pb.ID, { Status: 'DICATAT' }); DB.update('Permintaan_Material', pb.PermintaanID, { Status: 'DICATAT' }); }
  }
}
function apiKeuBalik_(ctx, d) {
  var catat = izin_(ctx, 'keuangan.catat'); if (catat !== 'YA') throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var t = DB.get('Transaksi_Keuangan', d.id); if (!t) throw galat_('Transaksi tidak ditemukan.', 'NOT_FOUND');
  if (t.Status !== 'DISETUJUI') throw galat_('Hanya transaksi yang disetujui yang dapat dibalik.', 'VALIDATION');
  if (!str_(d.alasan)) throw galat_('Alasan transaksi pembalik wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  if (DB.one('Transaksi_Keuangan', function (x) { return x.Rujukan === t.ID && x.Status !== 'DITOLAK'; })) throw galat_('Transaksi ini sudah memiliki pembalik.', 'VALIDATION');
  var tgl = hariIni_(); cekBulanTerbuka_(tgl);
  var r = buatTransaksiKeuanganOtomatis_(ctx, { Jenis: t.Jenis === 'MASUK' ? 'KELUAR' : 'MASUK', Kategori: 'Pembalik: ' + t.Kategori, Tanggal: tgl, ProyekID: t.ProyekID, UnitKode: t.UnitKode, KonsumenID: t.KonsumenID, TransaksiUnitID: '', Nominal: t.Nominal, Keterangan: 'Membalik ' + t.Nomor + ' — ' + str_(d.alasan), BuktiID: t.BuktiID, Rujukan: t.ID, Alasan: str_(d.alasan), Sumber: 'PEMBALIK' });
  audit_(ctx, 'KEUANGAN_PEMBALIK', 'Transaksi_Keuangan', r.ID, { Asal: t.Nomor }, { Nomor: r.Nomor, Nominal: r.Nominal }, d.alasan);
  return ok_({ id: r.ID, nomor: r.Nomor }, 'Transaksi pembalik ' + r.Nomor + ' dibuat dan menunggu persetujuan.');
}
function seriBulanan_(bulanAkhir, n) {
  var out = [], y = Number(bulanAkhir.slice(0, 4)), m = Number(bulanAkhir.slice(5, 7));
  for (var i = n - 1; i >= 0; i--) { var mm = m - i, yy = y; while (mm < 1) { mm += 12; yy--; } out.push(yy + '-' + ('0' + mm).slice(-2)); }
  return out;
}
function apiKeuRingkasan_(ctx, d) {
  if (!boleh_(ctx, 'keuangan.lihat')) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  return ok_(ringkasKeuangan_(d.proyekId, d.dari, d.sampai));
}
function ringkasKeuangan_(proyekId, dari, sampai) {
  var ok = DB.where('Transaksi_Keuangan', function (t) { return (t.Status === 'DISETUJUI' || t.Status === 'DIBALIK') && (!proyekId || t.ProyekID === proyekId); });
  function dalam(t) { return (!dari || t.Tanggal >= dari) && (!sampai || t.Tanggal <= sampai); }
  var masuk = 0, keluar = 0; ok.filter(dalam).forEach(function (t) { if (t.Jenis === 'MASUK') masuk += t.Nominal; else keluar += t.Nominal; });
  var bulan = seriBulanan_(hariIni_().slice(0, 7), 6), sm = {}, sk = {};
  ok.forEach(function (t) { if (t.Jenis === 'MASUK') sm[t.Bulan] = (sm[t.Bulan] || 0) + t.Nominal; else sk[t.Bulan] = (sk[t.Bulan] || 0) + t.Nominal; });
  var pi = piutang_(proyekId);
  return {
    pemasukan: masuk, pengeluaran: keluar, keuntungan: masuk - keluar, piutang: pi.total, hutang: hutang_(proyekId).total,
    seri: { bulan: bulan, masuk: bulan.map(function (b) { return sm[b] || 0; }), keluar: bulan.map(function (b) { return sk[b] || 0; }), laba: bulan.map(function (b) { return (sm[b] || 0) - (sk[b] || 0); }) },
    menunggu: DB.where('Transaksi_Keuangan', function (t) { return t.Status === 'MENUNGGU'; }).length, draft: DB.where('Transaksi_Keuangan', function (t) { return t.Status === 'DRAFT'; }).length
  };
}
function piutang_(proyekId) {
  var units = indeks_(DB.all('Unit'), 'Kode'), ksm = indeks_(DB.all('Konsumen'), 'ID'), hari = hariIni_(), rows = [], total = 0;
  DB.where('Tagihan_Konsumen', function (x) { return x.Status !== 'LUNAS' && x.JatuhTempo <= tambahHari_(hari, 30); }).forEach(function (x) {
    var tu = DB.get('Transaksi_Unit', x.TransaksiUnitID); if (!tu || tu.Batal === 'YA') return; var u = units[tu.UnitKode];
    if (proyekId && (!u || u.ProyekID !== proyekId)) return;
    var sisa = x.Nominal - x.Dibayar; total += sisa;
    rows.push({ jenis: 'Tagihan ' + x.Jenis + (x.Ke ? ' ke-' + x.Ke : ''), konsumen: ksm[x.KonsumenID] ? ksm[x.KonsumenID].Nama : '', unit: tu.UnitKode, nominal: sisa, jatuhTempo: x.JatuhTempo, telat: x.JatuhTempo < hari });
  });
  DB.where('Transaksi_Unit', function (t) { return t.Jalur === 'KPR' && t.StatusNo >= 10 && t.Batal !== 'YA' && t.Lunas !== 'YA'; }).forEach(function (t) {
    var u = units[t.UnitKode]; if (proyekId && (!u || u.ProyekID !== proyekId)) return;
    var sisa = t.HargaDeal - terbayarTrx_(t.ID); if (sisa <= 0) return; total += sisa;
    rows.push({ jenis: 'Pencairan KPR ' + (t.Bank || ''), konsumen: ksm[t.KonsumenID] ? ksm[t.KonsumenID].Nama : '', unit: t.UnitKode, nominal: sisa, jatuhTempo: t.TglStatus, telat: false });
  });
  return { total: total, daftar: rows };
}
function hutang_(proyekId) {
  var rows = [], total = 0;
  DB.where('Pembelian_Material', function (p) { return p.Status !== 'DICATAT'; }).forEach(function (p) {
    var pm = DB.get('Permintaan_Material', p.PermintaanID); if (!pm || (proyekId && pm.ProyekID !== proyekId)) return;
    total += p.Total; rows.push({ nomor: pm.Nomor, item: pm.Item, supplier: p.Supplier, nominal: p.Total, tanggal: p.Tanggal, status: p.Status });
  });
  return { total: total, daftar: rows };
}
function apiKeuPiutang_(ctx, d) {
  if (!boleh_(ctx, 'keuangan.lihat')) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var proyek = DB.aktif('Proyek'), lr = proyek.map(function (p) {
    var r = ringkasKeuangan_(p.ID, d.dari, d.sampai), angg = DB.where('Anggaran_Proyek', function (a) { return a.ProyekID === p.ID && (!d.tahun || a.Tahun === String(d.tahun)); }).reduce(function (s, a) { return s + a.Nominal; }, 0);
    return { proyekId: p.ID, proyek: p.Nama, masuk: r.pemasukan, keluar: r.pengeluaran, laba: r.keuntungan, anggaran: angg || p.RAB || 0 };
  });
  return ok_({ piutang: piutang_(d.proyekId), hutang: hutang_(d.proyekId), labaRugi: lr, tutup: DB.all('Tutup_Buku') });
}
function apiKeuTutupBuku_(ctx, d) {
  var b = str_(d.bulan); if (!/^\d{4}-\d{2}$/.test(b)) throw galat_('Bulan tidak valid (format yyyy-MM).', 'VALIDATION');
  if (b >= hariIni_().slice(0, 7)) throw galat_('Hanya bulan yang sudah lewat yang dapat ditutup.', 'VALIDATION');
  if (bulanTutup_(b)) throw galat_('Bulan ini sudah ditutup.', 'VALIDATION');
  var menunggu = DB.where('Transaksi_Keuangan', function (t) { return t.Bulan === b && t.Status === 'MENUNGGU'; });
  if (menunggu.length) throw galat_('Masih ada ' + menunggu.length + ' transaksi menunggu persetujuan di bulan ' + b + '. Selesaikan dahulu.', 'VALIDATION');
  var r = ringkasKeuangan_('', b + '-01', b + '-31');
  var row = { ID: b, Bulan: b, Status: 'TUTUP', Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Waktu: nowIso_(), Ringkasan: { masuk: r.pemasukan, keluar: r.pengeluaran, laba: r.keuntungan } };
  if (DB.get('Tutup_Buku', b)) DB.update('Tutup_Buku', b, row); else DB.insert('Tutup_Buku', row);
  audit_(ctx, 'TUTUP_BUKU', 'Tutup_Buku', b, null, row.Ringkasan);
  return ok_(null, 'Buku bulan ' + b + ' ditutup. Transaksi bulan ini terkunci.');
}
function apiKeuAnggaranSimpan_(ctx, d) {
  var p = DB.get('Proyek', d.proyekId); if (!p) throw galat_('Proyek tidak ditemukan.', 'NOT_FOUND');
  var ada = DB.one('Anggaran_Proyek', function (a) { return a.ProyekID === p.ID && a.Kategori === str_(d.kategori) && a.Tahun === String(d.tahun); });
  var o = { ProyekID: p.ID, Kategori: str_(d.kategori) || 'Total', Tahun: String(d.tahun || hariIni_().slice(0, 4)), Nominal: num_(d.nominal) };
  if (ada) DB.update('Anggaran_Proyek', ada.ID, o); else DB.insert('Anggaran_Proyek', o);
  return ok_(null, 'Anggaran tersimpan.');
}
function apiTagihanDaftar_(ctx, d) {
  if (!boleh_(ctx, 'keuangan.lihat') && izin_(ctx, 'konsumen.lihat') === 'TIDAK') throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var ksm = indeks_(DB.all('Konsumen'), 'ID');
  var rows = DB.where('Tagihan_Konsumen', function (x) { return !d.transaksiId || x.TransaksiUnitID === d.transaksiId; })
    .map(function (x) { var o = Object.assign({}, x), k = ksm[x.KonsumenID]; o.KonsumenNama = k ? k.Nama : ''; return o; });
  return ok_(rows);
}
function apiTagihanSimpan_(ctx, d) {
  if (izin_(ctx, 'keuangan.catat') !== 'YA') throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var tu = DB.get('Transaksi_Unit', d.transaksiId); if (!tu) throw galat_('Transaksi tidak ditemukan.', 'NOT_FOUND');
  var lama = DB.where('Tagihan_Konsumen', function (x) { return x.TransaksiUnitID === tu.ID; });
  if (lama.some(function (x) { return x.Dibayar > 0; }) && !d.tambahSaja) throw galat_('Jadwal sudah ada pembayaran — hanya bisa menambah tagihan.', 'VALIDATION');
  if (!d.tambahSaja && lama.length) DB.updateMany('Tagihan_Konsumen', lama.map(function (x) { return { ID: x.ID, Status: 'LUNAS', Nominal: x.Dibayar }; }));
  buatJadwalTagihan_(tu.ID, tu.KonsumenID, d.jadwal || []);
  audit_(ctx, 'TAGIHAN_JADWAL', 'Transaksi_Unit', tu.ID, null, { jumlah: (d.jadwal || []).length });
  return ok_(null, 'Jadwal tagihan tersimpan.');
}

/* ---------------- PEMBELIAN MATERIAL ---------------- */
function nomorReq_(tgl) {
  var th = String(tgl).slice(0, 4), k = 'SEQ_REQ_' + th, n = Number(prop_(k, '0'));
  if (!n) DB.all('Permintaan_Material').forEach(function (x) { var m = String(x.Nomor).match(/^REQ-(\d{4})-(\d+)$/); if (m && m[1] === th) n = Math.max(n, Number(m[2])); });
  n++; setProp_(k, String(n)); return 'REQ-' + th + '-' + ('000' + n).slice(-3);
}
function apiMaterialDaftar_(ctx, d) {
  if (!(boleh_(ctx, 'material.lihat') || boleh_(ctx, 'material.ajukan') || boleh_(ctx, 'material.proses'))) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var lok = proyekPengawas_(ctx), proyek = indeks_(DB.all('Proyek'), 'ID'), beli = indeks_(DB.all('Pembelian_Material'), 'PermintaanID');
  var dipakai = {}; DB.all('Laporan_Harian').forEach(function (x) { (x.Material || []).forEach(function (m) { var k = x.ProyekID + '|' + String(m.item).toLowerCase(); dipakai[k] = (dipakai[k] || 0) + Number(m.jumlah || 0); }); });
  var diterima = {}; DB.where('Permintaan_Material', function (x) { return x.Status === 'DITERIMA' || x.Status === 'DICATAT'; }).forEach(function (x) { var k = x.ProyekID + '|' + x.Item.toLowerCase(); diterima[k] = (diterima[k] || 0) + x.Jumlah; });
  var rows = DB.all('Permintaan_Material').filter(function (x) { return !lok || lok.indexOf(x.ProyekID) > -1; }).slice().reverse().map(function (x) {
    var b = beli[x.ID], k = x.ProyekID + '|' + x.Item.toLowerCase(), sel = (dipakai[k] || 0) > (diterima[k] || 0) * 1.1 && (diterima[k] || 0) > 0;
    var nx = x.Status === 'DIAJUKAN' ? rantaiSetuju_(x.Estimasi)[0] : '';
    return { id: x.ID, nomor: x.Nomor, tanggal: x.Tanggal, proyekId: x.ProyekID, proyek: proyek[x.ProyekID] ? proyek[x.ProyekID].Nama : '', lokasi: x.Lokasi, unit: x.UnitKode, item: x.Item, jumlah: x.Jumlah, satuan: x.Satuan, harga: x.HargaSatuan, estimasi: x.Estimasi, keperluan: x.Keperluan,
      pengaju: x.PengajuNama, pengajuId: x.Pengaju, status: x.Status, penyetuju: x.PenyetujuNama, catatan: x.Catatan, realisasi: b ? b.Total : 0, supplier: b ? b.Supplier : '', pembelianId: b ? b.ID : '', pembeliId: b ? b.Pembeli : '', pembeli: b ? b.PembeliNama : '', adaNota: !!(b && b.NotaID), adaFotoTerima: !!(b && b.FotoTerimaID), trxId: b ? b.TrxID : '',
      selisih: sel ? 'Dipakai ' + (dipakai[k] || 0) + ' > diterima ' + (diterima[k] || 0) : '', perluPeran: nx,
      bisaSetuju: x.Status === 'DIAJUKAN' && x.Pengaju !== ctx.user.ID && (isDirektur_(ctx) || (nx === ctx.user.Peran && boleh_(ctx, 'keuangan.setujui'))) };
  });
  var tahap = { DIAJUKAN: 0, DISETUJUI: 0, DIBELI: 0, DITERIMA: 0, DICATAT: 0, DITOLAK: 0 }; rows.forEach(function (r) { tahap[r.status] = (tahap[r.status] || 0) + 1; });
  return ok_({ daftar: rows, tahap: tahap, estimasiAktif: rows.filter(function (r) { return ['DIAJUKAN', 'DISETUJUI', 'DIBELI'].indexOf(r.status) > -1; }).reduce(function (s, r) { return s + r.estimasi; }, 0), selisih: rows.filter(function (r) { return r.selisih; }).length });
}
function apiMaterialAjukan_(ctx, d) {
  wajibIzin_(ctx, 'material.ajukan');
  wajibIsi_(d, [['proyekId', 'Proyek'], ['item', 'Item material'], ['jumlah', 'Jumlah'], ['satuan', 'Satuan']]);
  var lok = proyekPengawas_(ctx); if (lok && lok.indexOf(d.proyekId) === -1) throw galat_('Proyek di luar lokasi tugas Anda.', 'FORBIDDEN');
  var tgl = hariIni_(), jml = num_(d.jumlah), hs = num_(d.hargaSatuan);
  if (!(jml > 0)) throw galat_('Jumlah harus lebih dari 0.', 'VALIDATION', { jumlah: 'Jumlah > 0.' });
  var r = DB.insert('Permintaan_Material', { Nomor: nomorReq_(tgl), Tanggal: tgl, ProyekID: d.proyekId, Lokasi: str_(d.lokasi), UnitKode: str_(d.unitKode), Item: str_(d.item), Jumlah: jml, Satuan: str_(d.satuan), HargaSatuan: hs, Estimasi: jml * hs, Keperluan: str_(d.keperluan), Pengaju: ctx.user.ID, PengajuNama: ctx.user.Nama, Status: 'DIAJUKAN' });
  var peran = rantaiSetuju_(r.Estimasi)[0];
  notifApp_(peran === 'DIREKTUR' ? idDirektur_() : 'PERAN:' + peran, 'Permintaan material', r.Nomor + ' · ' + r.Item + ' ' + jml + ' ' + r.Satuan, 'pembelian', 'MATERIAL');
  audit_(ctx, 'MATERIAL_AJUKAN', 'Permintaan_Material', r.ID, null, { Nomor: r.Nomor, Item: r.Item, Estimasi: r.Estimasi });
  return ok_({ id: r.ID, nomor: r.Nomor }, 'Permintaan ' + r.Nomor + ' diajukan.');
}
function apiMaterialPutuskan_(ctx, d) {
  var x = DB.get('Permintaan_Material', d.id); if (!x) throw galat_('Permintaan tidak ditemukan.', 'NOT_FOUND');
  if (x.Status !== 'DIAJUKAN') throw galat_('Permintaan sudah diputuskan.', 'VALIDATION');
  if (x.Pengaju === ctx.user.ID && !isDirektur_(ctx)) throw galat_('Pengaju tidak boleh menyetujui permintaannya sendiri.', 'SOD');
  var peran = rantaiSetuju_(x.Estimasi)[0];
  if (!isDirektur_(ctx) && !(peran === ctx.user.Peran && boleh_(ctx, 'keuangan.setujui'))) throw galat_('Estimasi ' + rupiah_(x.Estimasi) + ' memerlukan persetujuan ' + labelPeran_(peran) + '.', 'TINGKAT');
  var tolak = d.keputusan === 'DITOLAK'; if (tolak && !str_(d.catatan)) throw galat_('Alasan penolakan wajib.', 'VALIDATION', { catatan: 'Alasan wajib.' });
  DB.update('Permintaan_Material', x.ID, { Status: tolak ? 'DITOLAK' : 'DISETUJUI', Penyetuju: ctx.user.ID, PenyetujuNama: ctx.user.Nama, TglSetuju: nowIso_(), Catatan: str_(d.catatan) });
  if (!tolak) notifApp_('PERAN:PEMBELIAN', 'Material siap dibeli', x.Nomor + ' · ' + x.Item, 'pembelian', 'MATERIAL');
  notifApp_(x.Pengaju, 'Permintaan material ' + (tolak ? 'ditolak' : 'disetujui'), x.Nomor + (tolak ? ' — ' + d.catatan : ''), 'pembelian', 'MATERIAL');
  audit_(ctx, 'MATERIAL_' + (tolak ? 'TOLAK' : 'SETUJUI'), 'Permintaan_Material', x.ID, { Status: 'DIAJUKAN' }, { Status: tolak ? 'DITOLAK' : 'DISETUJUI' }, d.catatan);
  return ok_(null, tolak ? 'Permintaan ditolak.' : 'Permintaan disetujui — diteruskan ke Pembelian.');
}
function apiMaterialBeli_(ctx, d) {
  wajibIzin_(ctx, 'material.proses');
  var x = DB.get('Permintaan_Material', d.id); if (!x) throw galat_('Permintaan tidak ditemukan.', 'NOT_FOUND');
  if (x.Status !== 'DISETUJUI') throw galat_('Hanya permintaan yang disetujui yang dapat dibeli.', 'VALIDATION');
  wajibIsi_(d, [['supplier', 'Supplier'], ['total', 'Total realisasi']]);
  if (!d.nota || !d.nota.b64) throw galat_('Nota pembelian wajib diunggah.', 'VALIDATION', { nota: 'Unggah nota.' });
  var nota = simpanBerkas_(d.nota, subfolder_(folder_('BUKTI'), 'Nota Material'), 'Nota_' + x.Nomor + extDari_(d.nota.mime));
  var b = DB.insert('Pembelian_Material', { PermintaanID: x.ID, Supplier: str_(d.supplier), Tanggal: hariIni_(), Total: num_(d.total), NotaID: nota.id, Pembeli: ctx.user.ID, PembeliNama: ctx.user.Nama, Status: 'DIBELI' });
  DB.update('Permintaan_Material', x.ID, { Status: 'DIBELI' });
  notifApp_(x.Pengaju, 'Material dibeli — konfirmasi penerimaan', x.Nomor + ' · ' + x.Item, 'pembelian', 'MATERIAL');
  audit_(ctx, 'MATERIAL_BELI', 'Pembelian_Material', b.ID, null, { Nomor: x.Nomor, Total: b.Total, Supplier: b.Supplier });
  return ok_({ id: b.ID }, 'Pembelian tercatat. Menunggu konfirmasi penerimaan dari pengawas.');
}
function apiMaterialTerima_(ctx, d) {
  var x = DB.get('Permintaan_Material', d.id); if (!x) throw galat_('Permintaan tidak ditemukan.', 'NOT_FOUND');
  if (x.Status !== 'DIBELI') throw galat_('Material belum dibeli.', 'VALIDATION');
  if (!isDirektur_(ctx) && !boleh_(ctx, 'material.ajukan')) throw galat_('Penerimaan dikonfirmasi oleh pengawas lapangan.', 'FORBIDDEN');
  var lok = proyekPengawas_(ctx); if (lok && lok.indexOf(x.ProyekID) === -1) throw galat_('Proyek di luar lokasi tugas Anda.', 'FORBIDDEN');
  if (!d.foto || !d.foto.b64) throw galat_('Foto penerimaan wajib.', 'VALIDATION', { foto: 'Ambil foto material diterima.' });
  var b = DB.one('Pembelian_Material', function (p) { return p.PermintaanID === x.ID; });
  if (b.Pembeli === ctx.user.ID) throw galat_('Pembeli tidak boleh mengonfirmasi penerimaan sendiri.', 'SOD');
  var ft = simpanBerkas_(d.foto, subfolder_(folder_('BUKTI'), 'Nota Material'), 'Terima_' + x.Nomor + '.jpg');
  // pengeluaran material diajukan atas nama pembeli, bukti = nota
  var pembeli = DB.get('Pengguna', b.Pembeli) || ctx.user;
  var trx = buatTransaksiKeuanganOtomatis_({ user: pembeli }, { Jenis: 'KELUAR', Kategori: 'Material', Tanggal: hariIni_(), ProyekID: x.ProyekID, UnitKode: x.UnitKode, KonsumenID: '', TransaksiUnitID: '', Nominal: b.Total, Keterangan: x.Nomor + ' · ' + x.Item + ' ' + x.Jumlah + ' ' + x.Satuan + ' · ' + b.Supplier, BuktiID: b.NotaID, Sumber: 'MATERIAL' });
  DB.update('Pembelian_Material', b.ID, { FotoTerimaID: ft.id, Penerima: ctx.user.ID, PenerimaNama: ctx.user.Nama, TglTerima: nowIso_(), TrxID: trx.ID, Status: 'DITERIMA' });
  DB.update('Permintaan_Material', x.ID, { Status: 'DITERIMA' });
  notifApp_('PERAN:KEUANGAN', 'Pengeluaran material', trx.Nomor + ' · ' + rupiah_(b.Total), 'keuangan/' + trx.ID, 'KEUANGAN');
  audit_(ctx, 'MATERIAL_TERIMA', 'Permintaan_Material', x.ID, { Status: 'DIBELI' }, { Status: 'DITERIMA', Trx: trx.Nomor });
  return ok_({ trx: trx.Nomor }, 'Penerimaan dikonfirmasi. Pengeluaran ' + trx.Nomor + ' diajukan ke Keuangan.');
}

;
/* ==== Dashboard.gs ==== */
/* =====================================================================
 * Dashboard.gs — dashboard per peran, Perlu Tindakan, statistik,
 * leaderboard marketing, laporan Excel/PDF bernomor & tercatat.
 * Semua angka dihitung server dari data sumber (tanpa input manual).
 * ===================================================================== */
function rentangPeriode_(d) {
  var hari = hariIni_(), p = str_(d && d.periode) || 'bulan', dari = hari, sampai = hari;
  if (p === 'hari') dari = hari;
  else if (p === 'minggu') { var dow = new Date(tglUtc_(hari)).getUTCDay(); dari = tambahHari_(hari, -((dow + 6) % 7)); }
  else if (p === 'bulan') dari = hari.slice(0, 8) + '01';
  else if (p === 'tahun') dari = hari.slice(0, 5) + '01-01';
  else if (p === 'rentang' && tglValid_(d.dari) && tglValid_(d.sampai)) { dari = d.dari; sampai = d.sampai; }
  var pj = selisihHari_(dari, sampai) + 1, dariLalu = tambahHari_(dari, -pj), sampaiLalu = tambahHari_(dari, -1);
  if (p === 'bulan') { var b = seriBulanan_(hari.slice(0, 7), 2)[0]; dariLalu = b + '-01'; sampaiLalu = tambahHari_(dari, -1); }
  return { periode: p, dari: dari, sampai: sampai, dariLalu: dariLalu, sampaiLalu: sampaiLalu };
}
function unitProyek_(proyekId) { var m = {}; DB.all('Unit').forEach(function (u) { if (!proyekId || u.ProyekID === proyekId) m[u.Kode] = u; }); return m; }
function trxDalamProyek_(proyekId) { var u = unitProyek_(proyekId); return DB.where('Transaksi_Unit', function (t) { return !proyekId || (t.UnitKode && u[t.UnitKode]); }); }
/* hitung kejadian milestone (status) dalam rentang */
function hitungMilestone_(no, dari, sampai, proyekId, trxFilter) {
  var trx = indeks_(trxFilter || trxDalamProyek_(proyekId), 'ID'), n = 0;
  DB.all('Riwayat_Status').forEach(function (r) { if (r.StatusNo === no && (r.Arah === 'MAJU' || r.Arah === 'IMPOR') && r.TglKejadian >= dari && r.TglKejadian <= sampai && trx[r.TransaksiID] && trx[r.TransaksiID].Batal !== 'YA') n++; });
  return n;
}
function seriMilestone_(no, proyekId, bulan, trxFilter) {
  var trx = indeks_(trxFilter || trxDalamProyek_(proyekId), 'ID'), m = {};
  DB.all('Riwayat_Status').forEach(function (r) { if (r.StatusNo === no && (r.Arah === 'MAJU' || r.Arah === 'IMPOR') && trx[r.TransaksiID] && trx[r.TransaksiID].Batal !== 'YA') { var b = String(r.TglKejadian).slice(0, 7); m[b] = (m[b] || 0) + 1; } });
  return bulan.map(function (b) { return m[b] || 0; });
}
function tgl100_(kode, rows) { var t = ''; (rows || progresRows_(kode)).forEach(function (r) { if (r.Status === 'TERVERIFIKASI' && String(r.TglVerifikasi) > t) t = String(r.TglVerifikasi).slice(0, 10); }); return t; }

/* ---------------- DASHBOARD ---------------- */
function apiDashboard_(ctx, d) {
  var jenis = izin_(ctx, 'dashboard') || 'MARKETING', rp = rentangPeriode_(d), pid = str_(d.proyekId);
  var kunci = 'dash_' + jenis + '_' + pid + '_' + rp.periode + rp.dari + rp.sampai + '_' + (jenis === 'MARKETING' ? ctx.user.MarketingID + ctx.user.LingkupData : '');
  var data = cacheHitung_(kunci, ['Riwayat_Status', 'Transaksi_Unit', 'Transaksi_Keuangan', 'Unit', 'Progres_Fisik', 'Konsumen', 'Permintaan_Material', 'Tagihan_Konsumen'], 300, function () {
    var bulan = seriBulanan_(hariIni_().slice(0, 7), 6), kartu = [], trxF = null;
    if (jenis === 'MARKETING' && ctx.user.LingkupData !== 'SEMUA') { var mine = {}; konsumenTerlihat_(ctx).forEach(function (k) { mine[k.ID] = 1; }); trxF = trxDalamProyek_(pid).filter(function (t) { return mine[t.KonsumenID]; }); }
    function km(id, label, no, ket, aksen) {
      var now = hitungMilestone_(no, rp.dari, rp.sampai, pid, trxF), lalu = hitungMilestone_(no, rp.dariLalu, rp.sampaiLalu, pid, trxF);
      kartu.push({ id: id, label: label, nilai: now, satuan: 'Unit', delta: now - lalu, deltaTipe: 'angka', seri: seriMilestone_(no, pid, bulan, trxF), ket: ket, aksen: !!aksen });
    }
    var units = unitProyek_(pid), daftarU = Object.keys(units).map(function (k) { return units[k]; }).filter(function (u) { return u.Arsip !== 'YA' && !u.StatusKhusus; });
    var prog = kelompok_(DB.all('Progres_Fisik'), 'UnitKode');
    function kartuBangun() {
      var selesai = daftarU.filter(function (u) { return (u.Progres || 0) >= 100 || u.StatusBangun === 'SELESAI_HISTORIS'; }), jalan = daftarU.filter(function (u) { return u.StatusBangun === 'SEDANG'; });
      var serSel = {}; selesai.forEach(function (u) { var t = tgl100_(u.Kode, prog[u.Kode]); if (t) serSel[t.slice(0, 7)] = (serSel[t.slice(0, 7)] || 0) + 1; });
      var baruSelesai = selesai.filter(function (u) { var t = tgl100_(u.Kode, prog[u.Kode]); return t >= rp.dari && t <= rp.sampai; }).length;
      kartu.push({ id: 'bangun100', label: 'Pembangunan 100%', nilai: selesai.length, satuan: 'Unit', delta: baruSelesai, deltaTipe: 'angka', seri: bulan.map(function (b) { return serSel[b] || 0; }), ket: 'Siap QC & BAST' });
      var mulai = {}; jalan.forEach(function (u) { if (u.MulaiBangun) mulai[u.MulaiBangun.slice(0, 7)] = (mulai[u.MulaiBangun.slice(0, 7)] || 0) + 1; });
      kartu.push({ id: 'bangunJalan', label: 'Pembangunan Berjalan', nilai: jalan.length, satuan: 'Unit', delta: jalan.filter(function (u) { return u.MulaiBangun >= rp.dari; }).length, deltaTipe: 'angka', seri: bulan.map(function (b) { return mulai[b] || 0; }), ket: jalan.filter(terlambat_).length + ' terlambat' });
    }
    function kartuUang() {
      var r = ringkasKeuangan_(pid, rp.dari, rp.sampai), rl = ringkasKeuangan_(pid, rp.dariLalu, rp.sampaiLalu);
      function pct(a, b) { return b ? Math.round((a - b) * 100 / Math.abs(b)) : (a ? 100 : 0); }
      kartu.push({ id: 'masuk', label: 'Total Pemasukan', nilai: r.pemasukan, satuan: 'Rp', delta: pct(r.pemasukan, rl.pemasukan), deltaTipe: 'persen', seri: r.seri.masuk, ket: 'Uang muka & KPR' });
      kartu.push({ id: 'keluar', label: 'Total Pengeluaran', nilai: r.pengeluaran, satuan: 'Rp', delta: pct(r.pengeluaran, rl.pengeluaran), deltaTipe: 'persen', seri: r.seri.keluar, ket: 'Konstruksi & operasional', balik: true });
      kartu.push({ id: 'piutang', label: 'Piutang & KPR Cair', nilai: r.piutang, satuan: 'Rp', delta: 0, deltaTipe: 'persen', seri: r.seri.masuk.map(function () { return 0; }), ket: 'Menunggu termin' });
      kartu.push({ id: 'laba', label: 'Keuntungan Bersih', nilai: r.keuntungan, satuan: 'Rp', delta: pct(r.keuntungan, rl.keuntungan), deltaTipe: 'persen', seri: r.seri.laba, ket: r.pemasukan ? 'Margin ' + Math.round(r.keuntungan * 1000 / r.pemasukan) / 10 + '%' : 'Basis kas' });
    }
    if (jenis === 'DIREKTUR') {
      km('akad', 'Sudah Akad', 10, 'bln ini', true); km('berkas', 'Berkas Lengkap', 6, 'Siap masuk bank'); km('bank', 'Berkas Masuk Bank', 7, 'Tahap verifikasi'); km('sp3k', 'SP3K Terbit', 8, 'Jadwalkan akad');
      kartuBangun(); kartuUang();
    } else if (jenis === 'MARKETING' || jenis === 'KPR') {
      km('booking', 'Booking', 3, 'Kavling dipesan', true); km('berkas', 'Berkas Lengkap', 6, ''); km('bank', 'Masuk Bank', 7, ''); km('sp3k', 'SP3K Terbit', 8, ''); km('akad', 'Sudah Akad', 10, '');
      var mine2 = trxF ? indeks_(trxF, 'KonsumenID') : null, baru = DB.aktif('Konsumen').filter(function (k) { return k.TglMasuk >= rp.dari && k.TglMasuk <= rp.sampai && (!mine2 || mine2[k.ID]); }).length;
      kartu.unshift({ id: 'prospek', label: 'Konsumen Baru', nilai: baru, satuan: 'Orang', delta: 0, deltaTipe: 'angka', seri: bulan.map(function (b) { return DB.aktif('Konsumen').filter(function (k) { return String(k.TglMasuk).slice(0, 7) === b && (!mine2 || mine2[k.ID]); }).length; }), ket: 'Prospek masuk' });
    } else if (jenis === 'BANGUN') {
      kartuBangun();
      var mn = DB.where('Progres_Fisik', function (r) { return r.Status === 'MENUNGGU' && units[r.UnitKode]; }).length, tl = DB.where('Progres_Fisik', function (r) { return r.Status === 'DITOLAK' && units[r.UnitKode]; }).length;
      kartu.push({ id: 'menunggu', label: 'Menunggu Verifikasi', nilai: mn, satuan: 'Tahap', delta: 0, seri: [], ket: 'Direktur' }, { id: 'ditolak', label: 'Tahap Ditolak', nilai: tl, satuan: 'Tahap', delta: 0, seri: [], ket: 'Perlu foto ulang' });
    } else if (jenis === 'BELI') {
      var pm = DB.all('Permintaan_Material');
      ['DIAJUKAN', 'DISETUJUI', 'DIBELI', 'DITERIMA'].forEach(function (s) { kartu.push({ id: s, label: { DIAJUKAN: 'Menunggu Persetujuan', DISETUJUI: 'Siap Dibeli', DIBELI: 'Menunggu Diterima', DITERIMA: 'Menunggu Dicatat' }[s], nilai: pm.filter(function (x) { return x.Status === s; }).length, satuan: 'Permintaan', delta: 0, seri: [], ket: '' }); });
    } else if (jenis === 'KEUANGAN') { kartuUang(); }
    // grafik & daftar pendukung
    var grafik = { bulan: bulan, prospek: bulan.map(function (b) { return DB.aktif('Konsumen').filter(function (k) { return String(k.TglMasuk).slice(0, 7) === b; }).length; }), sp3k: seriMilestone_(8, pid, bulan, trxF), akad: seriMilestone_(10, pid, bulan, trxF) };
    var funnel = funnel_(pid, trxF);
    return { kartu: kartu, grafik: grafik, funnel: funnel };
  });
  var tambahan = {};
  if (jenis === 'DIREKTUR' || jenis === 'MARKETING' || jenis === 'KPR') tambahan.leaderboard = leaderboard_(rp).slice(0, 5);
  if (jenis === 'DIREKTUR' || jenis === 'BANGUN') tambahan.proyek = kartuProyek_();
  if (jenis === 'DIREKTUR' || jenis === 'KPR') tambahan.bank = kuotaBank_();
  if (isDirektur_(ctx)) tambahan.integritas = J_(prop_('AUDIT_INTEGRITAS', ''), null);
  return ok_(Object.assign({ jenis: jenis, periode: rp, tindakan: perluTindakan_(ctx) }, data, tambahan));
}
function funnel_(pid, trxF) {
  var trx = trxF || trxDalamProyek_(pid), maks = {};
  trx.forEach(function (t) { maks[t.KonsumenID] = Math.max(maks[t.KonsumenID] || 0, t.StatusNo); });
  var total = pid ? Object.keys(maks).length : DB.aktif('Konsumen').length;
  function n(s) { return Object.keys(maks).filter(function (k) { return maks[k] >= s; }).length; }
  var tahap = [['Prospek Masuk', total], ['Survei Lokasi', n(2)], ['Booking Fee', n(3)], ['Berkas Lengkap', n(6)], ['SP3K Terbit', n(8)], ['Sudah Akad', n(10)]];
  return tahap.map(function (t, i) { return { label: t[0], nilai: t[1], persen: total ? Math.round(t[1] * 1000 / total) / 10 : 0, dariSebelum: i && tahap[i - 1][1] ? Math.round(t[1] * 100 / tahap[i - 1][1]) : 100 }; });
}
function kartuProyek_() {
  var trx = DB.where('Transaksi_Unit', function (t) { return t.Aktif === 'YA' || t.StatusNo >= 10; });
  return DB.aktif('Proyek').map(function (p) {
    var us = DB.where('Unit', function (u) { return u.ProyekID === p.ID && u.Arsip !== 'YA'; }), jual = us.filter(function (u) { return !u.StatusKhusus; });
    var terjual = jual.filter(function (u) { return u.StatusJual !== 'TERSEDIA'; }).length, akad = jual.filter(function (u) { return u.StatusJual === 'AKAD'; }).length;
    var prog = jual.length ? Math.round(jual.reduce(function (s, u) { return s + (u.Progres || 0); }, 0) / jual.length) : 0;
    var tipe = {}; jual.forEach(function (u) { tipe[u.Tipe] = 1; });
    return { id: p.ID, kode: p.Kode, nama: p.Nama, lokasi: p.Lokasi, tipe: p.Tipe, tipeRumah: Object.keys(tipe).join(', '), total: us.length, terjual: terjual, akad: akad, stok: jual.length - terjual, progres: prog, foto: fotoUrl_(p.Foto) };
  });
}
function kuotaBank_() {
  var a = aturan_('KUOTA_BANK', null, null) || {}, trx = DB.where('Transaksi_Unit', function (t) { return t.Jalur === 'KPR' && t.Bank && t.Batal !== 'YA' && t.StatusNo >= 7; }), per = {};
  trx.forEach(function (t) { per[t.Bank] = (per[t.Bank] || 0) + 1; });
  return Object.keys(per).map(function (b) { var kuota = Number((a[b] || 0)); return { bank: b, terpakai: per[b], kuota: kuota, persen: kuota ? Math.min(100, Math.round(per[b] * 100 / kuota)) : null }; });
}

/* ---------------- PERLU TINDAKAN ---------------- */
function apiPerluTindakan_(ctx) { return ok_(perluTindakan_(ctx)); }
function perluTindakan_(ctx) {
  var p = ctx.user.Peran, dir = p === 'DIREKTUR', out = [], hari = hariIni_();
  function tambah(kode, judul, sub, jumlah, link, warna, ikon) { if (jumlah > 0) out.push({ kode: kode, judul: judul, sub: sub, jumlah: jumlah, link: link, warna: warna || 'oranye', ikon: ikon || 'alert' }); }
  var integ = dir ? J_(prop_('AUDIT_INTEGRITAS', ''), null) : null;
  if (integ && !integ.ok) tambah('integritas', 'Peringatan integritas log', integ.rusak && integ.rusak.pesan ? integ.rusak.pesan : 'Rantai hash audit tidak cocok di baris ' + (integ.rusak ? integ.rusak.baris : '?'), 1, 'panel/audit', 'merah', 'shield');
  if (dir || p === 'PENGAWAS') {
    var mn = DB.where('Progres_Fisik', function (r) { return r.Status === 'MENUNGGU'; });
    if (dir) { var tua = mn.filter(function (r) { return Date.now() - Date.parse(r.TglAjukan) > 86400000; }).length; tambah('progres', 'Verifikasi Progres Fisik', mn.slice(0, 1).map(function (r) { return r.UnitKode + ' · ' + r.Nama; }).join('') + (tua ? ' · ' + tua + ' lewat 24 jam' : ''), mn.length, 'verifikasi-progres', tua ? 'merah' : 'oranye', 'camera'); }
    if (p === 'PENGAWAS') { var lok = proyekPengawas_(ctx), un = indeks_(DB.all('Unit'), 'Kode'); var tl = DB.where('Progres_Fisik', function (r) { return r.Status === 'DITOLAK' && un[r.UnitKode] && lok.indexOf(un[r.UnitKode].ProyekID) > -1; }); tambah('ditolak', 'Tahap ditolak — ambil foto ulang', tl.slice(0, 1).map(function (r) { return r.UnitKode + ' · ' + r.Nama; }).join(''), tl.length, 'pembangunan', 'merah', 'camera'); var ter = DB.where('Permintaan_Material', function (x) { return x.Status === 'DIBELI' && lok.indexOf(x.ProyekID) > -1; }); tambah('terima', 'Konfirmasi penerimaan material', ter.slice(0, 1).map(function (x) { return x.Nomor + ' · ' + x.Item; }).join(''), ter.length, 'pembelian', 'oranye', 'box'); var lh = DB.where('Laporan_Harian', function (r) { return r.Tanggal === hari && r.Oleh === ctx.user.ID; }).length; if (!lh) tambah('harian', 'Laporan harian hari ini', 'Belum dibuat', 1, 'laporan-harian', 'abu', 'file'); }
  }
  if (dir) {
    var kr = DB.where('Permintaan_Koreksi', function (r) { return r.Status === 'MENUNGGU'; });
    var st = kr.filter(function (r) { return r.Jenis === 'SERAH_TERIMA'; }), bt = kr.filter(function (r) { return r.Jenis === 'PEMBATALAN'; }), lain = kr.filter(function (r) { return r.Jenis !== 'SERAH_TERIMA' && r.Jenis !== 'PEMBATALAN'; });
    tambah('serahterima', 'Konfirmasi Serah Terima', st.slice(0, 1).map(function (r) { return r.Ringkasan; }).join(''), st.length, 'panel/persetujuan', 'oranye', 'key');
    tambah('pembatalan', 'Persetujuan Pembatalan', bt.slice(0, 1).map(function (r) { return r.Ringkasan; }).join(''), bt.length, 'panel/persetujuan', 'merah', 'user-x');
    tambah('koreksi', 'Permintaan Koreksi', lain.slice(0, 1).map(function (r) { return r.Ringkasan; }).join(''), lain.length, 'panel/persetujuan', 'oranye', 'edit');
    var dok = DB.where('DE_Dokumen', function (x) { return x.Status === 'MENUNGGU_TTD'; }); tambah('ttd', 'Dokumen menunggu tanda tangan', dok.slice(0, 1).map(function (x) { return x.Kode + ' · ' + (x.Data && x.Data.NAMA_KONSUMEN || ''); }).join(''), dok.length, 'dokumen', 'oranye', 'stamp');
    var qc = DB.where('Unit', function (u) { return u.StatusBangun === 'PROGRES_100'; }); tambah('qc', 'Unit 100% menunggu QC', qc.slice(0, 2).map(function (u) { return u.Kode; }).join(', '), qc.length, 'pembangunan', 'abu', 'check');
  }
  if (dir || p === 'KEUANGAN') {
    var keu = DB.where('Transaksi_Keuangan', function (t) { if (t.Status !== 'MENUNGGU') return false; var nx = penyetujuBerikut_(t); return dir ? (nx && nx.peran === 'DIREKTUR') : (nx && nx.peran === 'KEUANGAN' && t.Pengaju !== ctx.user.ID); });
    tambah('keuangan', 'Persetujuan Pengeluaran/Pemasukan', keu.slice(0, 1).map(function (t) { return t.Kategori + ' · ' + rupiah_(t.Nominal); }).join(''), keu.length, 'keuangan', 'oranye', 'wallet');
    var mt = DB.where('Permintaan_Material', function (x) { return x.Status === 'DIAJUKAN' && x.Pengaju !== ctx.user.ID && (dir || rantaiSetuju_(x.Estimasi)[0] === p); });
    tambah('material', 'Persetujuan Material', mt.slice(0, 1).map(function (x) { return x.Item + ' · ' + rupiah_(x.Estimasi); }).join(''), mt.length, 'pembelian', 'oranye', 'box');
  }
  if (p === 'KEUANGAN') {
    var dr = DB.where('Transaksi_Keuangan', function (t) { return t.Status === 'DRAFT'; }); tambah('draft', 'Transaksi Draft tanpa bukti', dr.slice(0, 1).map(function (t) { return t.Nomor + ' · ' + t.Kategori; }).join(''), dr.length, 'keuangan', 'abu', 'file');
    var tg = DB.where('Tagihan_Konsumen', function (x) { return x.Status !== 'LUNAS' && x.JatuhTempo <= hari; }); tambah('tagihan', 'Tagihan jatuh tempo', '', tg.length, 'keuangan?tab=piutang', 'merah', 'clock');
  }
  if (p === 'PEMBELIAN') { var sb = DB.where('Permintaan_Material', function (x) { return x.Status === 'DISETUJUI'; }); tambah('beli', 'Material siap dibeli', sb.slice(0, 1).map(function (x) { return x.Nomor + ' · ' + x.Item; }).join(''), sb.length, 'pembelian', 'oranye', 'box'); }
  var kl = izin_(ctx, 'konsumen.lihat');
  if (kl === 'SEMUA' || kl === 'LINGKUP') {
    var daftar = apiKonsumenDaftar_(ctx).data.daftar.filter(function (r) { return !r.batal && r.status > 0 && r.status < 10; });
    var merah = daftar.filter(function (r) { return r.sla && r.sla.warna === 'MERAH'; });
    tambah('sla', 'SLA Merah — Lewat Batas', merah.slice(0, 1).map(function (r) { return r.nama + ' · ' + (r.bank || '') + ' ' + r.sla.label; }).join(''), merah.length, 'konsumen?sla=MERAH', 'merah', 'timer');
    var batas = Number(aturan_('BATAS_MACET_HARI', null, 14)), macet = daftar.filter(function (r) { return r.tglStatus && selisihHari_(r.tglStatus, hari) > batas && !r.jeda && r.status >= 1; });
    tambah('macet', 'Konsumen macet > ' + batas + ' hari', macet.slice(0, 1).map(function (r) { return r.nama + ' · ' + namaStatus_(r.status); }).join(''), macet.length, 'konsumen?macet=1', 'abu', 'pause');
    var hb = Number(aturan_('PENGINGAT_BERKAS_HARI', null, 7)), blm = daftar.filter(function (r) { return r.status === 5 && selisihHari_(r.tglStatus, hari) > hb; });
    tambah('berkas', 'Berkas Wajib Belum Lengkap', blm.slice(0, 1).map(function (r) { return r.nama + ' · ' + selisihHari_(r.tglStatus, hari) + ' hari'; }).join(''), blm.length, 'konsumen?status=5', 'abu', 'file');
  }
  if (p === 'ADMIN_KPR') { var siap = DB.where('Unit', function (u) { return u.StatusBangun === 'SIAP_ST' && u.StatusJual === 'AKAD'; }).filter(function (u) { return !DB.one('Transaksi_Unit', function (t) { return t.UnitKode === u.Kode && t.StatusNo === 11; }); }); tambah('siapst', 'Unit siap dijadwalkan serah terima', siap.slice(0, 2).map(function (u) { return u.Kode; }).join(', '), siap.length, 'kavling', 'hijau', 'key'); }
  return out;
}

/* ---------------- LEADERBOARD ---------------- */
function apiLeaderboard_(ctx, d) {
  if (!isDirektur_(ctx) && !boleh_(ctx, 'leaderboard')) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var rp = rentangPeriode_(d), lb = leaderboard_(rp), bulan = seriBulanan_(hariIni_().slice(0, 7), 6);
  return ok_({ periode: rp, daftar: lb, saya: ctx.user.MarketingID || '', akadBulanan: { bulan: bulan, nilai: seriMilestone_(10, '', bulan) }, target: Number(aturan_('TARGET_AKAD_BULANAN', null, 0)) });
}
function leaderboard_(rp) {
  return cacheHitung_('lb_' + rp.dari + rp.sampai, ['Riwayat_Status', 'Transaksi_Unit', 'Konsumen', 'Master_Marketing'], 600, function () {
    var ksm = indeks_(DB.all('Konsumen'), 'ID'), trx = indeks_(DB.all('Transaksi_Unit'), 'ID'), rw = kelompok_(DB.all('Riwayat_Status'), 'TransaksiID');
    return DB.where('Master_Marketing', function (m) { return m.Aktif !== 'TIDAK'; }).map(function (m) {
      var r = { id: m.ID, nama: m.Nama, tipe: m.Tipe, foto: fotoUrl_(m.Foto), prospek: 0, booking: 0, berkas: 0, akad: 0, hariTahap: [], selisih: 0, catatan: 0 };
      Object.keys(ksm).forEach(function (k) { var x = ksm[k]; if (x.MarketingID === m.ID && x.Arsip !== 'YA' && x.TglMasuk >= rp.dari && x.TglMasuk <= rp.sampai) r.prospek++; });
      Object.keys(trx).forEach(function (id) {
        var t = trx[id], k = ksm[t.KonsumenID]; if (!k || k.MarketingID !== m.ID || t.Batal === 'YA') return;
        var list = (rw[id] || []).filter(function (x) { return x.Arah === 'MAJU'; }).sort(function (a, b) { return a.StatusNo - b.StatusNo; });
        list.forEach(function (x, i) {
          var dalam = x.TglKejadian >= rp.dari && x.TglKejadian <= rp.sampai;
          if (dalam && x.StatusNo === 3) r.booking++; if (dalam && x.StatusNo === 6) r.berkas++; if (dalam && x.StatusNo === 10) r.akad++;
          if (i && x.StatusNo <= 10) r.hariTahap.push(Math.max(0, selisihHari_(list[i - 1].TglKejadian, x.TglKejadian)));
          if (x.Selisih > 0) r.selisih++; r.catatan++;
        });
      });
      r.konversi = r.prospek ? Math.round(r.akad * 1000 / r.prospek) / 10 : 0;
      r.rataHari = r.hariTahap.length ? Math.round(r.hariTahap.reduce(function (a, b) { return a + b; }, 0) / r.hariTahap.length * 10) / 10 : 0;
      r.totalHari = Math.round(r.rataHari * 4);
      r.terlambatCatat = r.catatan ? Math.round(r.selisih * 100 / r.catatan) : 0;
      r.tingkatTerlambat = r.terlambatCatat <= 2 ? 'Tepat' : r.terlambatCatat <= 10 ? 'Normal' : 'Tinggi';
      delete r.hariTahap;
      return r;
    }).sort(function (a, b) { return b.akad - a.akad || b.konversi - a.konversi || b.booking - a.booking; }).map(function (r, i) { r.peringkat = i + 1; return r; });
  });
}

/* ---------------- STATISTIK ---------------- */
function apiStatistik_(ctx, d) {
  var tabs = izin_(ctx, 'statistik').split(','), tab = str_(d.tab) || tabs[0];
  if (!isDirektur_(ctx) && tabs.indexOf(tab) === -1) throw galat_('Tab statistik tidak tersedia untuk peran Anda.', 'FORBIDDEN');
  var pid = str_(d.proyekId), bulan = seriBulanan_(hariIni_().slice(0, 7), Number(d.bulan) || 6), units = unitProyek_(pid), trx = trxDalamProyek_(pid);
  var hasil = { tab: tab, bulan: bulan };
  if (tab === 'konsumen') {
    hasil.perBulan = { booking: seriMilestone_(3, pid, bulan), berkas: seriMilestone_(6, pid, bulan), akad: seriMilestone_(10, pid, bulan), baru: bulan.map(function (b) { return DB.aktif('Konsumen').filter(function (k) { return String(k.TglMasuk).slice(0, 7) === b; }).length; }) };
    hasil.funnel = funnel_(pid);
    var sumber = {}; DB.aktif('Konsumen').forEach(function (k) { sumber[k.Sumber || 'Lainnya'] = (sumber[k.Sumber || 'Lainnya'] || 0) + 1; });
    hasil.sumber = Object.keys(sumber).map(function (k) { return { label: k, nilai: sumber[k] }; }).sort(function (a, b) { return b.nilai - a.nilai; });
    var cair = {}; DB.where('Transaksi_Keuangan', function (t) { return t.Status === 'DISETUJUI' && /pencairan kpr/i.test(t.Kategori) && (!pid || t.ProyekID === pid); }).forEach(function (t) { cair[t.Bulan] = (cair[t.Bulan] || 0) + t.Nominal; });
    hasil.pencairan = bulan.map(function (b) { return cair[b] || 0; });
    // Konversi kohort: dari yang booking di bulan itu, berapa persen yang SUDAH akad sampai hari ini
    var idxTrx = indeks_(trx, 'ID'), kohort = {};
    DB.all('Riwayat_Status').forEach(function (r) { var t = idxTrx[r.TransaksiID]; if (r.StatusNo === 3 && (r.Arah === 'MAJU' || r.Arah === 'IMPOR') && t) { var b = String(r.TglKejadian).slice(0, 7), k = kohort[b] || (kohort[b] = { n: 0, akad: 0 }); k.n++; if (t.Batal !== 'YA' && Number(t.StatusNo) >= 10) k.akad++; } });
    hasil.tabel = bulan.slice().reverse().map(function (b, i) { var j = bulan.length - 1 - i, k = kohort[b] || { n: 0, akad: 0 }; return { bulan: b, booking: hasil.perBulan.booking[j], berkas: hasil.perBulan.berkas[j], sp3k: seriMilestone_(8, pid, [b])[0], akad: hasil.perBulan.akad[j], cair: cair[b] || 0, konversi: k.n ? Math.round(k.akad * 1000 / k.n) / 10 : 0 }; });
  }
  if (tab === 'penjualan' || tab === 'konsumen') {
    var seg = { Subsidi: {}, Komersial: {} };
    DB.all('Riwayat_Status').forEach(function (r) { if (r.StatusNo === 3 && r.Arah === 'MAJU') { var t = DB.get('Transaksi_Unit', r.TransaksiID), u = t ? units[t.UnitKode] : null; if (u && t.Batal !== 'YA') { var s = u.Segmen === 'Subsidi' ? 'Subsidi' : 'Komersial', b = String(r.TglKejadian).slice(0, 7); seg[s][b] = (seg[s][b] || 0) + 1; } } });
    hasil.segmen = { subsidi: bulan.map(function (b) { return seg.Subsidi[b] || 0; }), komersial: bulan.map(function (b) { return seg.Komersial[b] || 0; }) };
  }
  if (tab === 'penjualan') {
    var arr = Object.keys(units).map(function (k) { return units[k]; }).filter(function (u) { return u.Arsip !== 'YA' && !u.StatusKhusus; });
    hasil.ringkas = { total: arr.length, tersedia: arr.filter(function (u) { return u.StatusJual === 'TERSEDIA'; }).length, booking: arr.filter(function (u) { return u.StatusJual === 'BOOKING' || u.StatusJual === 'PROSES'; }).length, akad: arr.filter(function (u) { return u.StatusJual === 'AKAD'; }).length,
      subsidi: arr.filter(function (u) { return u.Segmen === 'Subsidi' && u.StatusJual !== 'TERSEDIA'; }).length, komersial: arr.filter(function (u) { return u.Segmen !== 'Subsidi' && u.StatusJual !== 'TERSEDIA'; }).length,
      batal: trx.filter(function (t) { return t.Batal === 'YA'; }).length };
    hasil.perProyek = kartuProyek_();
    hasil.perBulan = { booking: seriMilestone_(3, pid, bulan), akad: seriMilestone_(10, pid, bulan), batal: bulan.map(function (b) { return trx.filter(function (t) { return t.Batal === 'YA' && String(t.TglBatal).slice(0, 7) === b; }).length; }) };
  }
  if (tab === 'pembangunan') {
    var arr2 = Object.keys(units).map(function (k) { return units[k]; }).filter(function (u) { return u.Arsip !== 'YA' && !u.StatusKhusus; }), prog = kelompok_(DB.all('Progres_Fisik'), 'UnitKode');
    var durasi = arr2.filter(function (u) { return u.MulaiBangun && (u.Progres || 0) >= 100; }).map(function (u) { return selisihHari_(u.MulaiBangun, tgl100_(u.Kode, prog[u.Kode]) || hariIni_()); });
    hasil.ringkas = { belum: arr2.filter(function (u) { return u.StatusBangun === 'BELUM' || !u.StatusBangun; }).length, sedang: arr2.filter(function (u) { return u.StatusBangun === 'SEDANG'; }).length,
      p50: arr2.filter(function (u) { return u.Progres >= 50; }).length, p75: arr2.filter(function (u) { return u.Progres >= 75; }).length, p100: arr2.filter(function (u) { return u.Progres >= 100; }).length,
      terlambat: arr2.filter(terlambat_).length, lolosQc: arr2.filter(function (u) { return u.StatusBangun === 'LOLOS_QC' || u.StatusBangun === 'SIAP_ST'; }).length, siapSt: arr2.filter(function (u) { return u.StatusBangun === 'SIAP_ST'; }).length,
      rataDurasi: durasi.length ? Math.round(durasi.reduce(function (a, b) { return a + b; }, 0) / durasi.length) : 0 };
    var vb = {}; DB.where('Progres_Fisik', function (r) { return r.Status === 'TERVERIFIKASI' && units[r.UnitKode] && r.TglVerifikasi; }).forEach(function (r) { var b = String(r.TglVerifikasi).slice(0, 7); vb[b] = (vb[b] || 0) + 1; });
    hasil.verifikasiBulanan = bulan.map(function (b) { return vb[b] || 0; });
    var tahap = tahapAktif_(); hasil.perTahap = tahap.map(function (t) { return { nama: t.nama, selesai: DB.where('Progres_Fisik', function (r) { return r.Urut === t.urut && r.Status === 'TERVERIFIKASI' && units[r.UnitKode]; }).length }; });
  }
  if (tab === 'keuangan') {
    var rk = ringkasKeuangan_(pid);
    hasil.seri = rk.seri; hasil.ringkas = { masuk: rk.pemasukan, keluar: rk.pengeluaran, laba: rk.keuntungan, piutang: rk.piutang, hutang: rk.hutang };
    hasil.perProyek = DB.aktif('Proyek').map(function (p) { var r = ringkasKeuangan_(p.ID); var ang = DB.where('Anggaran_Proyek', function (a) { return a.ProyekID === p.ID; }).reduce(function (s, a) { return s + a.Nominal; }, 0) || p.RAB; return { proyek: p.Nama, masuk: r.pemasukan, keluar: r.pengeluaran, laba: r.keuntungan, anggaran: ang }; });
    var kat = {}; DB.where('Transaksi_Keuangan', function (t) { return t.Status === 'DISETUJUI' && t.Jenis === 'KELUAR' && (!pid || t.ProyekID === pid); }).forEach(function (t) { kat[t.Kategori] = (kat[t.Kategori] || 0) + t.Nominal; });
    hasil.kategoriKeluar = Object.keys(kat).map(function (k) { return { label: k, nilai: kat[k] }; }).sort(function (a, b) { return b.nilai - a.nilai; });
  }
  if (tab === 'marketing') { hasil.leaderboard = leaderboard_(rentangPeriode_(d)); }
  if (tab === 'bank') {
    var per = {};
    trx.filter(function (t) { return t.Jalur === 'KPR' && t.Bank; }).forEach(function (t) {
      var b = per[t.Bank] = per[t.Bank] || { bank: t.Bank, diajukan: 0, sp3k: 0, ditolak: 0, hari: [] };
      var rw = DB.where('Riwayat_Status', function (r) { return r.TransaksiID === t.ID; });
      if (t.StatusNo >= 7) b.diajukan++;
      var t7 = '', t8 = ''; rw.forEach(function (r) { if (r.StatusNo === 7 && (r.Arah === 'MAJU' || r.Arah === 'HASIL_BANK')) { if (!t7 || r.TglKejadian < t7) t7 = r.TglKejadian; } if (r.StatusNo === 8 && r.Arah === 'MAJU') t8 = r.TglKejadian; if (r.Arah === 'HASIL_BANK') b.ditolak++; });
      if (t8) { b.sp3k++; if (t7) b.hari.push(selisihHari_(t7, t8)); }
    });
    hasil.bank = Object.keys(per).map(function (k) { var b = per[k]; return { bank: b.bank, diajukan: b.diajukan, sp3k: b.sp3k, rataHari: b.hari.length ? Math.round(b.hari.reduce(function (a, x) { return a + x; }, 0) / b.hari.length * 10) / 10 : 0, tolak: b.diajukan ? Math.round(b.ditolak * 100 / (b.diajukan + b.ditolak)) : 0 }; });
  }
  return ok_(hasil);
}

/* ---------------- LAPORAN ---------------- */
var JENIS_LAPORAN = [
  { kode: 'KONSUMEN', nama: 'Laporan Konsumen', ket: 'Data pembeli, kavling & status' },
  { kode: 'MARKETING', nama: 'Laporan Marketing', ket: 'Prospek, booking, akad, konversi' },
  { kode: 'BERKAS', nama: 'Laporan Berkas KPR & SLA', ket: 'Kelengkapan berkas & badge SLA' },
  { kode: 'SP3K_AKAD', nama: 'Laporan SP3K & Akad', ket: 'SP3K terbit & akad per bank' },
  { kode: 'PEMBANGUNAN', nama: 'Laporan Progres Pembangunan', ket: 'Persentase fisik per unit' },
  { kode: 'RUMAH100', nama: 'Laporan Rumah 100%', ket: 'Unit selesai, QC & serah terima' },
  { kode: 'PENGELUARAN', nama: 'Laporan Pengeluaran', ket: 'Pengeluaran per kategori' },
  { kode: 'PEMBELIAN', nama: 'Laporan Pembelian Material', ket: 'Permintaan, realisasi, selisih' },
  { kode: 'KAS', nama: 'Laporan Kas', ket: 'Kas masuk & keluar' },
  { kode: 'LABA_RUGI', nama: 'Laporan Laba Rugi', ket: 'Basis kas per proyek' },
  { kode: 'KINERJA', nama: 'Laporan Kinerja Staf', ket: 'Aktivitas & kecepatan staf' },
  { kode: 'STOK', nama: 'Laporan Stok Unit', ket: 'Ketersediaan unit real-time' }
];
function bolehLaporan_(ctx, kode) { var l = izin_(ctx, 'laporan'); return l === 'SEMUA' || l.split(',').indexOf(kode) > -1 || (isDirektur_(ctx)); }
function apiLaporanJenis_(ctx) { return ok_(JENIS_LAPORAN.filter(function (j) { return bolehLaporan_(ctx, j.kode); })); }
function dataLaporan_(ctx, f) {
  var j = str_(f.jenis), dari = tglValid_(f.dari) ? f.dari : hariIni_().slice(0, 8) + '01', sampai = tglValid_(f.sampai) ? f.sampai : hariIni_(), pid = str_(f.proyekId);
  if (!bolehLaporan_(ctx, j)) throw galat_('Anda tidak berwenang mengunduh laporan ini.', 'FORBIDDEN');
  var proyek = indeks_(DB.all('Proyek'), 'ID'), units = unitProyek_(pid), mkt = indeks_(DB.all('Master_Marketing'), 'ID'), L = { kolom: [], baris: [], total: null };
  var dalam = function (t) { return t >= dari && t <= sampai; };
  if (j === 'KONSUMEN' || j === 'BERKAS') {
    var lst = apiKonsumenDaftar_(ctx).data.daftar.filter(function (r) { return (!pid || r.proyekId === pid) && (j === 'BERKAS' ? r.status >= 4 : dalam(r.tglMasuk) || dalam(r.tglStatus)); });
    if (j === 'KONSUMEN') { L.kolom = [{ judul: 'No. Reg', lebar: 15 }, { judul: 'Tgl Masuk', lebar: 12 }, { judul: 'Nama', lebar: 26 }, { judul: 'Kavling', lebar: 16 }, { judul: 'Jalur', lebar: 12 }, { judul: 'Bank', lebar: 16 }, { judul: 'Harga Deal', tipe: 'rupiah', lebar: 16 }, { judul: 'Status', lebar: 20 }, { judul: 'SLA', lebar: 16 }, { judul: 'Marketing', lebar: 18 }];
      L.baris = lst.map(function (r) { return [r.noReg, r.tglMasuk, r.nama, r.unit, r.jalur, r.bank, r.harga, r.batal ? 'Batal' : namaStatus_(r.status), r.sla ? r.sla.label : '', r.marketing]; }); L.total = ['', '', 'TOTAL ' + lst.length + ' konsumen', '', '', '', lst.reduce(function (s, r) { return s + (r.harga || 0); }, 0), '', '', '']; }
    else { L.kolom = [{ judul: 'Nama', lebar: 26 }, { judul: 'Kavling', lebar: 16 }, { judul: 'Bank', lebar: 16 }, { judul: 'Status', lebar: 20 }, { judul: 'Tgl Status', lebar: 12 }, { judul: 'Tahap SLA', lebar: 24 }, { judul: 'Hari', tipe: 'angka', lebar: 8 }, { judul: 'Badge', lebar: 18 }];
      L.baris = lst.map(function (r) { return [r.nama, r.unit, r.bank, namaStatus_(r.status), r.tglStatus, r.sla && r.sla.nama || '-', r.sla && r.sla.hari || '', r.sla ? r.sla.label : '']; }); }
  } else if (j === 'MARKETING' || j === 'KINERJA') {
    var lb = leaderboard_({ dari: dari, sampai: sampai });
    if (j === 'MARKETING') { L.kolom = [{ judul: 'Peringkat', tipe: 'angka', lebar: 10 }, { judul: 'Nama', lebar: 24 }, { judul: 'Tipe', lebar: 12 }, { judul: 'Prospek', tipe: 'angka' }, { judul: 'Booking', tipe: 'angka' }, { judul: 'Berkas Lengkap', tipe: 'angka' }, { judul: 'Akad', tipe: 'angka' }, { judul: 'Konversi %', tipe: 'angka' }, { judul: 'Rata2 Hari/Tahap', tipe: 'angka' }, { judul: 'Telat Catat %', tipe: 'angka' }];
      L.baris = lb.map(function (r) { return [r.peringkat, r.nama, r.tipe, r.prospek, r.booking, r.berkas, r.akad, r.konversi, r.rataHari, r.terlambatCatat]; }); }
    else {
      var aud = DB.tail('Audit_Log', 5000).filter(function (a) { return dalam(String(a.Waktu).slice(0, 10)); }), per = {};
      aud.forEach(function (a) { var p = per[a.UserID] = per[a.UserID] || { nama: a.Nama, peran: a.Peran, aksi: 0, status: 0, progres: 0, keu: 0, login: 0 }; p.aksi++; if (a.Aksi === 'STATUS_KONSUMEN') p.status++; if (/^PROGRES/.test(a.Aksi)) p.progres++; if (/^KEUANGAN/.test(a.Aksi)) p.keu++; if (a.Aksi === 'LOGIN') p.login++; });
      L.kolom = [{ judul: 'Nama', lebar: 24 }, { judul: 'Peran', lebar: 14 }, { judul: 'Total Aksi', tipe: 'angka' }, { judul: 'Ubah Status', tipe: 'angka' }, { judul: 'Progres', tipe: 'angka' }, { judul: 'Keuangan', tipe: 'angka' }, { judul: 'Login', tipe: 'angka' }];
      L.baris = Object.keys(per).filter(function (k) { return k !== 'SISTEM' && k !== 'ANONIM'; }).map(function (k) { var p = per[k]; return [p.nama, labelPeran_(p.peran), p.aksi, p.status, p.progres, p.keu, p.login]; });
    }
  } else if (j === 'SP3K_AKAD') {
    var ksm = indeks_(DB.all('Konsumen'), 'ID'), tr = indeks_(trxDalamProyek_(pid), 'ID');
    L.kolom = [{ judul: 'Tanggal', lebar: 12 }, { judul: 'Milestone', lebar: 14 }, { judul: 'Konsumen', lebar: 26 }, { judul: 'Kavling', lebar: 16 }, { judul: 'Bank', lebar: 16 }, { judul: 'Plafon', tipe: 'rupiah', lebar: 16 }, { judul: 'Dicatat', lebar: 18 }];
    L.baris = DB.where('Riwayat_Status', function (r) { return (r.StatusNo === 8 || r.StatusNo === 10) && r.Arah === 'MAJU' && dalam(r.TglKejadian) && tr[r.TransaksiID]; }).map(function (r) { var t = tr[r.TransaksiID]; return [r.TglKejadian, namaStatus_(r.StatusNo), ksm[t.KonsumenID] ? ksm[t.KonsumenID].Nama : '', t.UnitKode, t.Bank, t.Plafon, r.OlehNama]; });
  } else if (j === 'PEMBANGUNAN' || j === 'RUMAH100' || j === 'STOK') {
    var arr = Object.keys(units).map(function (k) { return units[k]; }).filter(function (u) { return u.Arsip !== 'YA'; });
    if (j === 'RUMAH100') arr = arr.filter(function (u) { return u.Progres >= 100; });
    if (j === 'PEMBANGUNAN') arr = arr.filter(function (u) { return !u.StatusKhusus; });
    if (j === 'STOK') { L.kolom = [{ judul: 'Kode Unit', lebar: 18 }, { judul: 'Proyek', lebar: 20 }, { judul: 'Blok', lebar: 8 }, { judul: 'Tipe', lebar: 10 }, { judul: 'Segmen', lebar: 12 }, { judul: 'Harga Standar', tipe: 'rupiah', lebar: 16 }, { judul: 'Status Jual', lebar: 18 }, { judul: 'Status Bangun', lebar: 18 }];
      L.baris = arr.map(function (u) { return [u.Kode, proyek[u.ProyekID] ? proyek[u.ProyekID].Nama : '', u.Blok, u.Tipe, u.Segmen, u.HargaStandar, labelJual_(u), STATUS_BANGUN[u.StatusBangun] || '-']; }); }
    else { L.kolom = [{ judul: 'Kode Unit', lebar: 18 }, { judul: 'Proyek', lebar: 20 }, { judul: 'Tipe', lebar: 10 }, { judul: 'Pengawas', lebar: 18 }, { judul: 'Mulai', lebar: 12 }, { judul: 'Target', lebar: 12 }, { judul: 'Progres %', tipe: 'angka' }, { judul: 'Status', lebar: 18 }, { judul: 'Terlambat', lebar: 10 }];
      L.baris = arr.map(function (u) { return [u.Kode, proyek[u.ProyekID] ? proyek[u.ProyekID].Nama : '', u.Tipe, namaPengguna_(u.PengawasID), u.MulaiBangun, u.TargetSelesai, u.Progres, STATUS_BANGUN[u.StatusBangun] || '-', terlambat_(u) ? 'Ya' : '']; }); }
  } else if (j === 'PENGELUARAN' || j === 'KAS') {
    var tk = DB.where('Transaksi_Keuangan', function (t) { return (t.Status === 'DISETUJUI' || t.Status === 'DIBALIK') && dalam(t.Tanggal) && (!pid || t.ProyekID === pid) && (j === 'KAS' || t.Jenis === 'KELUAR'); }).sort(function (a, b) { return a.Tanggal < b.Tanggal ? -1 : 1; });
    L.kolom = [{ judul: 'No. Transaksi', lebar: 16 }, { judul: 'Tanggal', lebar: 12 }, { judul: 'Proyek', lebar: 20 }, { judul: 'Kategori', lebar: 22 }, { judul: 'Keterangan', lebar: 40, tipe: 'panjang' }, { judul: 'Masuk', tipe: 'rupiah', lebar: 16 }, { judul: 'Keluar', tipe: 'rupiah', lebar: 16 }];
    var m = 0, k2 = 0; L.baris = tk.map(function (t) { if (t.Jenis === 'MASUK') m += t.Nominal; else k2 += t.Nominal; return [t.Nomor, t.Tanggal, proyek[t.ProyekID] ? proyek[t.ProyekID].Nama : '', t.Kategori, t.Keterangan, t.Jenis === 'MASUK' ? t.Nominal : '', t.Jenis === 'KELUAR' ? t.Nominal : '']; });
    L.total = ['', '', '', '', j === 'KAS' ? 'SALDO ' + rupiah_(m - k2) : 'TOTAL', m || '', k2];
  } else if (j === 'PEMBELIAN') {
    var mat = apiMaterialDaftar_(ctx, {}).data.daftar.filter(function (x) { return dalam(x.tanggal) && (!pid || x.proyekId === pid); });
    L.kolom = [{ judul: 'No. Request', lebar: 15 }, { judul: 'Tanggal', lebar: 12 }, { judul: 'Proyek', lebar: 18 }, { judul: 'Item', lebar: 24 }, { judul: 'Jumlah', tipe: 'angka' }, { judul: 'Satuan', lebar: 9 }, { judul: 'Estimasi', tipe: 'rupiah', lebar: 15 }, { judul: 'Realisasi', tipe: 'rupiah', lebar: 15 }, { judul: 'Supplier', lebar: 18 }, { judul: 'Status', lebar: 12 }, { judul: 'Selisih Lap. Harian', lebar: 24 }];
    L.baris = mat.map(function (x) { return [x.nomor, x.tanggal, x.proyek, x.item, x.jumlah, x.satuan, x.estimasi, x.realisasi, x.supplier, x.status, x.selisih]; });
  } else if (j === 'LABA_RUGI') {
    L.kolom = [{ judul: 'Proyek', lebar: 26 }, { judul: 'Pemasukan', tipe: 'rupiah', lebar: 18 }, { judul: 'Pengeluaran', tipe: 'rupiah', lebar: 18 }, { judul: 'Laba (Kas)', tipe: 'rupiah', lebar: 18 }, { judul: 'Anggaran/RAB', tipe: 'rupiah', lebar: 18 }, { judul: 'Serapan %', tipe: 'angka' }];
    var tm = 0, tkk = 0;
    L.baris = DB.aktif('Proyek').filter(function (p) { return !pid || p.ID === pid; }).map(function (p) { var r = ringkasKeuangan_(p.ID, dari, sampai); tm += r.pemasukan; tkk += r.pengeluaran; return [p.Nama, r.pemasukan, r.pengeluaran, r.keuntungan, p.RAB, p.RAB ? Math.round(r.pengeluaran * 1000 / p.RAB) / 10 : '']; });
    L.total = ['TOTAL', tm, tkk, tm - tkk, '', ''];
  } else throw galat_('Jenis laporan tidak dikenal.', 'VALIDATION');
  var info = JENIS_LAPORAN.filter(function (x) { return x.kode === j; })[0];
  L.judul = info.nama; L.periode = tglIndo_(dari) + ' – ' + tglIndo_(sampai); L.proyek = pid && proyek[pid] ? proyek[pid].Nama : 'Semua proyek';
  return L;
}
function apiLaporanPratinjau_(ctx, d) { var L = dataLaporan_(ctx, d); return ok_({ judul: L.judul, kolom: L.kolom, baris: L.baris.slice(0, 8), jumlah: L.baris.length, periode: L.periode }); }
function nomorLaporan_() {
  var th = hariIni_().slice(0, 4), k = 'SEQ_LAP_' + th, n = Number(prop_(k, '0')) + 1; setProp_(k, String(n));
  return 'LAP-' + th + '-' + ('0000' + n).slice(-4);
}
function htmlLaporan_(L, nomor, ctx) {
  var idn = identitas_(), w = idn.tema.warna, e = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var fmt = function (v, k) { return (k.tipe === 'rupiah' && v !== '' && v != null) ? rupiah_(v) : (k.tipe === 'angka' && v !== '' && v != null ? angkaId_(v) : e(v)); };
  return '<html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:14mm}body{font-family:Arial,sans-serif;font-size:9pt;color:#16181D}' +
    '.kop{display:flex;justify-content:space-between;border-bottom:3px solid ' + w.utama + ';padding-bottom:8px;margin-bottom:10px}.kop h1{margin:0;font-size:15pt;color:' + w.utama + '}.kop p{margin:2px 0;color:#6B7280;font-size:8.5pt}' +
    'table{width:100%;border-collapse:collapse}th{background:#E6F2FB;text-align:left;padding:5px;border:1px solid #E6E6E7;font-size:8pt}td{padding:4px 5px;border:1px solid #E6E6E7;font-size:8pt}td.n{text-align:right;white-space:nowrap}tr.t td{font-weight:bold;background:#E6F2FB}' +
    '.kaki{margin-top:10px;color:#6B7280;font-size:7.5pt}</style></head><body><div class="kop"><div><h1>' + e(idn.perusahaan) + '</h1><p>' + e(L.judul) + ' · ' + e(L.proyek) + '</p><p>Periode ' + e(L.periode) + '</p></div><div style="text-align:right"><p><b>No. ' + e(nomor) + '</b></p><p>Dibuat ' + e(jamWib_()) + '</p><p>Oleh ' + e(ctx.user.Nama) + '</p></div></div>' +
    '<table><thead><tr>' + L.kolom.map(function (k) { return '<th>' + e(k.judul) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    L.baris.map(function (r) { return '<tr>' + r.map(function (v, i) { var k = L.kolom[i] || {}; return '<td' + (k.tipe === 'rupiah' || k.tipe === 'angka' ? ' class="n"' : '') + '>' + fmt(v, k) + '</td>'; }).join('') + '</tr>'; }).join('') +
    (L.total ? '<tr class="t">' + L.total.map(function (v, i) { var k = L.kolom[i] || {}; return '<td' + (k.tipe === 'rupiah' || k.tipe === 'angka' ? ' class="n"' : '') + '>' + fmt(v, k) + '</td>'; }).join('') + '</tr>' : '') +
    '</tbody></table><p class="kaki">Laporan dibuat otomatis oleh server ' + e(idn.nama) + ' dari data sumber. Total ' + L.baris.length + ' baris. Setiap unduhan tercatat di audit log.</p></body></html>';
}
function apiLaporanBuat_(ctx, d) {
  var L = dataLaporan_(ctx, d), nomor = nomorLaporan_(), format = d.format === 'pdf' ? 'pdf' : 'xlsx', idn = identitas_(), blob;
  var namaFile = L.judul.replace(/[^\w ]/g, '').replace(/\s+/g, '_') + '_' + nomor + '.' + format;
  if (format === 'xlsx') {
    var bytes = XlsxLib.buat({ lembar: [{ nama: L.judul.slice(0, 31), kop: [idn.perusahaan.toUpperCase(), L.judul + ' · No. ' + nomor, 'Periode ' + L.periode + ' · ' + L.proyek + ' · Dibuat ' + jamWib_() + ' oleh ' + ctx.user.Nama], kolom: L.kolom, baris: L.baris, total: L.total, catatan: ['Dibuat otomatis oleh server dari data sumber. Setiap unduhan tercatat di audit log.'] }] });
    blob = Utilities.newBlob(bytes.map(function (b) { return b > 127 ? b - 256 : b; }), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', namaFile);
  } else if (typeof __AKP_DEMO__ !== 'undefined') {
    // Mode Demo (browser): kembalikan HTML siap cetak — konversi PDF dilakukan Google Drive di server asli
    DB.insert('Log_Laporan', { Nomor: nomor, Jenis: d.jenis, Periode: L.periode + ' · ' + L.proyek, Format: 'PDF', Baris: L.baris.length, Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Waktu: nowIso_() });
    audit_(ctx, 'LAPORAN_UNDUH', 'Log_Laporan', nomor, null, { jenis: d.jenis, format: 'pdf', baris: L.baris.length });
    return ok_({ nomor: nomor, nama: namaFile, html: htmlLaporan_(L, nomor, ctx), baris: L.baris.length }, 'Laporan ' + nomor + ' siap dicetak.');
  } else {
    blob = Utilities.newBlob(htmlLaporan_(L, nomor, ctx), 'text/html', namaFile.replace('.pdf', '.html')).getAs('application/pdf').setName(namaFile);
  }
  try { folder_('LAPORAN').createFile(blob.copyBlob().setName(namaFile)); } catch (e) { }
  DB.insert('Log_Laporan', { Nomor: nomor, Jenis: d.jenis, Periode: L.periode + ' · ' + L.proyek, Format: format.toUpperCase(), Baris: L.baris.length, Oleh: ctx.user.ID, OlehNama: ctx.user.Nama, Waktu: nowIso_() });
  audit_(ctx, 'LAPORAN_UNDUH', 'Log_Laporan', nomor, null, { jenis: d.jenis, format: format, baris: L.baris.length });
  return ok_({ nomor: nomor, nama: namaFile, mime: blob.getContentType(), b64: Utilities.base64Encode(blob.getBytes()), baris: L.baris.length }, 'Laporan ' + nomor + ' siap diunduh.');
}
function apiLaporanRiwayat_(ctx) {
  var rows = DB.tail('Log_Laporan', 300).filter(function (r) { return isDirektur_(ctx) || r.Oleh === ctx.user.ID; });
  return ok_(rows.reverse());
}

;
/* ==== Panel.gs ==== */
/* =====================================================================
 * Panel.gs — Panel Kontrol Superadmin (Direktur)
 * Pengguna & peran, Isi Database (CRUD beralasan, soft delete), master,
 * aturan bisnis berversi, templat tahap/QC, proyek & unit, identitas,
 * tampilan, audit log, status sistem, cadangan.
 * ===================================================================== */
function bentukPengguna_(u) {
  return { id: u.ID, username: u.Username, nama: u.Nama, wa: u.WhatsApp, email: u.Email, peran: u.Peran, peranLabel: labelPeran_(u.Peran), aktif: u.Aktif === 'YA', arsip: u.Arsip === 'YA', arsipAlasan: u.ArsipAlasan || '', lingkup: u.LingkupData || 'SENDIRI', marketingId: u.MarketingID, lokasi: u.LokasiProyek || [], wajibGanti: u.WajibGantiPin === 'YA', terkunci: !!(u.TerkunciSampai && Date.parse(u.TerkunciSampai) > Date.now()), login: u.LoginTerakhir, dibuat: u.Dibuat, arsip: u.Arsip === 'YA' };
}
function apiPanelPengguna_() {
  return ok_({ pengguna: DB.all('Pengguna').map(bentukPengguna_), marketing: DB.all('Master_Marketing'), peran: daftarPeran_() });
}
function daftarPeran_() {
  var semua = {}; PERAN_SISTEM.forEach(function (p) { semua[p] = { peran: p, label: LABEL_PERAN[p], sistem: true }; });
  DB.all('Peran_Izin').forEach(function (r) { semua[r.Peran] = { peran: r.Peran, label: labelSah_(r.Label, r.Peran) || LABEL_PERAN[r.Peran] || rapiPeran_(r.Peran), sistem: PERAN_SISTEM.indexOf(r.Peran) > -1 }; });
  return Object.keys(semua).map(function (k) { return semua[k]; });
}
function apiPanelPenggunaSimpan_(ctx, d) {
  var lama = d.id ? DB.get('Pengguna', d.id) : null, peran = str_(d.peran) || (lama ? lama.Peran : '');
  var f = {}, wa = hp08_(d.wa), username = str_(d.username).toLowerCase();
  if (!str_(d.nama)) f.nama = 'Nama lengkap wajib.';
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) f.username = 'Username 3–30 karakter (huruf kecil, angka, titik, garis).';
  if (!hpValid_(wa)) f.wa = 'Nomor WhatsApp tidak valid.';
  if (!daftarPeran_().some(function (p) { return p.peran === peran; })) f.peran = 'Pilih satu peran.';
  if (Object.keys(f).length) throw galat_('Periksa isian akun.', 'VALIDATION', f);
  if (DB.one('Pengguna', function (u) { return String(u.Username).toLowerCase() === username && u.ID !== d.id; })) throw galat_('Username sudah dipakai.', 'VALIDATION', { username: 'Username sudah dipakai.' });
  if (DB.one('Pengguna', function (u) { return hp08_(u.WhatsApp) === wa && u.ID !== d.id && u.Arsip !== 'YA'; })) throw galat_('Nomor WhatsApp sudah dipakai akun staf lain. Satu orang satu akun.', 'VALIDATION', { wa: 'Nomor sudah dipakai akun lain.' });
  if (peran === 'DIREKTUR' && (!lama || lama.Peran !== 'DIREKTUR')) throw galat_('Akun Direktur (Superadmin) hanya satu dan tidak bisa ditambah.', 'VALIDATION', { peran: 'Direktur hanya satu.' });
  if (lama && lama.Peran === 'DIREKTUR') {
    if (peran !== 'DIREKTUR') throw galat_('Peran akun Direktur tidak dapat diturunkan.', 'VALIDATION');
    if (d.aktif === false) throw galat_('Akun Direktur tidak dapat dinonaktifkan.', 'VALIDATION');
  }
  if (Array.isArray(d.peranLain) && d.peranLain.length) throw galat_('Satu akun hanya boleh memiliki satu peran.', 'VALIDATION');
  var o = { Username: username, Nama: str_(d.nama), WhatsApp: wa, Email: str_(d.email), Peran: peran, Aktif: d.aktif === false ? 'TIDAK' : 'YA', LingkupData: d.lingkup === 'SEMUA' ? 'SEMUA' : 'SENDIRI', LokasiProyek: Array.isArray(d.lokasi) ? d.lokasi : [], Diperbarui: nowIso_() };
  if (peran === 'MARKETING') {
    var mid = str_(d.marketingId);
    if (!mid) { var m = DB.insert('Master_Marketing', { Nama: o.Nama, Tipe: 'Staf', WhatsApp: wa, Aktif: 'YA', Dibuat: nowIso_() }); mid = m.ID; }
    o.MarketingID = mid;
  } else o.MarketingID = '';
  var pinAwal = '', u;
  if (lama) {
    u = DB.update('Pengguna', lama.ID, o);
    if (lama.Peran !== peran || (lama.Aktif === 'YA' && o.Aktif !== 'YA')) cabutSesi_(lama.ID);
    audit_(ctx, 'PENGGUNA_UBAH', 'Pengguna', u.ID, pilih_(lama, ['Nama', 'Peran', 'Aktif', 'WhatsApp', 'LingkupData']), pilih_(u, ['Nama', 'Peran', 'Aktif', 'WhatsApp', 'LingkupData']));
  } else {
    pinAwal = pinAcak_(); var salt = Utilities.getUuid();
    o.PinSalt = salt; o.PinHash = hashPin_(pinAwal, salt); o.WajibGantiPin = 'YA'; o.GagalPin = 0; o.Dibuat = nowIso_();
    u = DB.insert('Pengguna', o);
    audit_(ctx, 'PENGGUNA_TAMBAH', 'Pengguna', u.ID, null, { Username: username, Nama: o.Nama, Peran: peran });
  }
  if (o.MarketingID) DB.update('Master_Marketing', o.MarketingID, { PenggunaID: u.ID });
  return ok_({ id: u.ID, pinAwal: pinAwal }, lama ? 'Akun diperbarui.' : 'Akun dibuat. Berikan PIN awal kepada staf — wajib diganti saat login pertama.');
}
function apiPanelResetPin_(ctx, d) {
  var u = DB.get('Pengguna', d.id); if (!u) throw galat_('Akun tidak ditemukan.', 'NOT_FOUND');
  var pin = pinAcak_(), salt = Utilities.getUuid();
  DB.update('Pengguna', u.ID, { PinHash: hashPin_(pin, salt), PinSalt: salt, WajibGantiPin: 'YA', GagalPin: 0, TerkunciSampai: '', Diperbarui: nowIso_() });
  cabutSesi_(u.ID);
  audit_(ctx, 'PENGGUNA_RESET_PIN', 'Pengguna', u.ID, '', 'PIN direset');
  return ok_({ pinAwal: pin }, 'PIN ' + u.Nama + ' direset. Sesi lama dicabut.');
}
/* Ubah username akun lain. Username adalah kredensial login, jadi butuh PIN Direktur
 * (dipaksa di router lewat pin: true) dan dicatat di audit log. */
function apiPanelPenggunaUsername_(ctx, d) {
  var u = DB.get('Pengguna', d.id); if (!u) throw galat_('Akun tidak ditemukan.', 'NOT_FOUND');
  var baru = str_(d.username).toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(baru)) throw galat_('Username 3–30 karakter (huruf kecil, angka, titik, garis).', 'VALIDATION', { username: 'Format username tidak valid.' });
  if (baru === String(u.Username).toLowerCase()) throw galat_('Username tidak berubah.', 'VALIDATION', { username: 'Sama dengan username sekarang.' });
  if (DB.one('Pengguna', function (x) { return String(x.Username).toLowerCase() === baru && x.ID !== u.ID; })) throw galat_('Username sudah dipakai.', 'VALIDATION', { username: 'Username sudah dipakai akun lain.' });
  DB.update('Pengguna', u.ID, { Username: baru, Diperbarui: nowIso_() });
  cabutSesi_(u.ID);
  audit_(ctx, 'PENGGUNA_USERNAME', 'Pengguna', u.ID, { Username: u.Username }, { Username: baru }, str_(d.alasan));
  return ok_({ username: baru }, 'Username ' + u.Nama + ' menjadi "' + baru + '". Sesi lamanya dicabut — ia harus masuk dengan username baru.');
}
/* Hapus akun = diarsipkan, bukan dihapus dari spreadsheet: riwayat, audit log, dan
 * dokumen yang pernah dibuatnya tetap menunjuk akun ini. Akun terarsip tidak bisa masuk
 * dan nomor WhatsApp-nya bebas dipakai akun baru. Bisa dipulihkan kembali. */
function apiPanelPenggunaArsip_(ctx, d) {
  var u = DB.get('Pengguna', d.id); if (!u) throw galat_('Akun tidak ditemukan.', 'NOT_FOUND');
  var pulih = !!d.pulihkan;
  if (!pulih) {
    if (u.Peran === 'DIREKTUR') throw galat_('Akun Direktur tidak dapat dihapus.', 'VALIDATION');
    if (u.ID === ctx.user.ID) throw galat_('Anda tidak dapat menghapus akun sendiri.', 'VALIDATION');
    if (!str_(d.alasan)) throw galat_('Alasan penghapusan wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib.' });
    var pej = DB.one('DE_Pejabat', function (p) { return p.PenggunaID === u.ID && p.Aktif !== 'TIDAK'; });
    if (pej) throw galat_('Akun ini masih terdaftar sebagai pejabat penanda tangan aktif. Nonaktifkan dulu di Template dokumen & pejabat.', 'VALIDATION');
  }
  DB.update('Pengguna', u.ID, pulih
    ? { Arsip: '', ArsipAlasan: '', Aktif: 'TIDAK', Diperbarui: nowIso_() }
    : { Arsip: 'YA', ArsipAlasan: str_(d.alasan), Aktif: 'TIDAK', Diperbarui: nowIso_() });
  cabutSesi_(u.ID);
  audit_(ctx, pulih ? 'PENGGUNA_PULIH' : 'PENGGUNA_HAPUS', 'Pengguna', u.ID, { Nama: u.Nama, Username: u.Username, Peran: u.Peran }, { Arsip: pulih ? '' : 'YA' }, str_(d.alasan));
  return ok_(null, pulih
    ? 'Akun ' + u.Nama + ' dipulihkan. Statusnya masih nonaktif — aktifkan lewat Ubah bila perlu.'
    : 'Akun ' + u.Nama + ' dihapus (diarsipkan). Riwayat dan jejak auditnya tetap tersimpan.');
}
function apiPanelPeran_() {
  var peran = daftarPeran_().filter(function (p) { return p.peran !== 'DIREKTUR'; }).map(function (p) { return { peran: p.peran, label: p.label, sistem: p.sistem, izin: izinPeran_(p.peran) }; });
  return ok_({ daftarIzin: DAFTAR_IZIN, peran: peran, laporan: JENIS_LAPORAN, statistik: ['konsumen', 'pembangunan', 'penjualan', 'keuangan', 'marketing', 'bank'] });
}
function apiPanelPeranSimpan_(ctx, d) {
  var peran = str_(d.peran).toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  if (!peran || peran === 'DIREKTUR') throw galat_('Peran tidak valid.', 'VALIDATION');
  var izin = {}; DAFTAR_IZIN.forEach(function (z) { var v = d.izin ? d.izin[z.k] : undefined; if (v !== undefined && v !== null && v !== '') izin[z.k] = String(v); });
  var lama = DB.get('Peran_Izin', peran), o = { Peran: peran, Label: labelSah_(d.label, peran) || LABEL_PERAN[peran] || rapiPeran_(peran), Izin: izin, Sistem: PERAN_SISTEM.indexOf(peran) > -1 ? 'YA' : '', Diperbarui: nowIso_() };
  if (lama) DB.update('Peran_Izin', peran, o); else DB.insert('Peran_Izin', o);
  audit_(ctx, 'PERAN_IZIN', 'Peran_Izin', peran, lama ? lama.Izin : null, izin, d.alasan || '');
  return ok_(null, 'Matriks izin ' + o.Label + ' disimpan. Berlaku pada permintaan berikutnya.');
}
function apiPanelMarketingSimpan_(ctx, d) {
  if (!str_(d.nama)) throw galat_('Nama wajib.', 'VALIDATION', { nama: 'Nama wajib.' });
  var o = { Nama: str_(d.nama), Tipe: str_(d.tipe) || 'Staf', WhatsApp: hp08_(d.wa), PenggunaID: str_(d.penggunaId), Aktif: d.aktif === false ? 'TIDAK' : 'YA' };
  var r = d.id ? DB.update('Master_Marketing', d.id, o) : DB.insert('Master_Marketing', Object.assign(o, { Dibuat: nowIso_() }));
  audit_(ctx, 'MARKETING_SIMPAN', 'Master_Marketing', r.ID, null, o);
  return ok_({ id: r.ID }, 'Master marketing disimpan.');
}

/* ---------------- ISI DATABASE (CRUD generik beraturan) ---------------- */
var DB_PANEL = {
  Proyek: { ubah: true, arsip: true, label: 'Proyek' }, Tahap_Proyek: { ubah: true, arsip: true, label: 'Tahap Proyek' }, Unit: { ubah: true, arsip: true, label: 'Unit / Kavling' },
  Konsumen: { ubah: true, arsip: true, label: 'Konsumen' }, Pasangan_Konsumen: { ubah: true, label: 'Pasangan Konsumen' }, Master_Marketing: { ubah: true, nonaktif: true, label: 'Master Marketing' },
  Transaksi_Unit: { label: 'Transaksi Unit', ket: 'Mundur status hanya lewat Permintaan Koreksi. Pembatalan lewat menu konsumen.' },
  Riwayat_Status: { label: 'Riwayat Status', ket: 'Riwayat tidak bisa dihapus. Koreksi tanggal lewat Permintaan Koreksi.' },
  Dokumen_Konsumen: { arsip: true, label: 'Dokumen Konsumen', ket: 'Versi baru diunggah dari profil konsumen; versi lama tetap.' },
  Progres_Fisik: { label: 'Progres Fisik', ket: 'Buka kembali tahap dari halaman unit (beralasan + PIN).' },
  Foto_Progres: { label: 'Foto Progres', ket: 'Foto tidak dihapus; pengganti menjadi versi baru.' },
  QC_Unit: { label: 'Hasil QC' }, Laporan_Harian: { ubah: true, label: 'Laporan Harian' },
  Transaksi_Keuangan: { label: 'Transaksi Keuangan', ket: 'Tidak bisa diubah setelah disetujui. Koreksi lewat transaksi pembalik.' },
  Tagihan_Konsumen: { ubah: true, label: 'Tagihan Konsumen' }, Anggaran_Proyek: { ubah: true, label: 'Anggaran Proyek' },
  Permintaan_Material: { label: 'Permintaan Material' }, Pembelian_Material: { label: 'Pembelian Material' },
  Master_Data: { ubah: true, nonaktif: true, label: 'Master Data' }, Hari_Libur: { ubah: true, nonaktif: true, label: 'Hari Libur' },
  Permintaan_Koreksi: { label: 'Permintaan Koreksi' }, Notifikasi: { label: 'Notifikasi' },
  CRM_Kontak: { ubah: true, label: 'CRM Kontak' }, DE_Dokumen: { label: 'Dokumen Resmi' },
  Audit_Log: { label: 'Audit Log', ket: 'Hanya bisa ditambah oleh sistem. Tidak bisa diubah atau dihapus.' }, Log_Akses_Dokumen: { label: 'Log Akses Dokumen', ket: 'Tidak bisa diubah.' }
};
var KOLOM_RAHASIA = ['PinHash', 'PinSalt', 'NIKEnc', 'NIKHash'];
var KOLOM_SISTEM = ['ID', 'Dibuat', 'DibuatOleh', 'Diperbarui', 'Arsip', 'ArsipAlasan', 'FolderID', 'BatchID', 'NIKMask', 'Prev', 'Hash'];
function apiPanelDb_(ctx, d) {
  var t = str_(d.tabel);
  if (!t) return ok_({ tabel: Object.keys(DB_PANEL).map(function (k) { return { nama: k, label: DB_PANEL[k].label, ubah: !!DB_PANEL[k].ubah, ket: DB_PANEL[k].ket || '', jumlah: DB.hitung(k) }; }) });
  var cfg = DB_PANEL[t]; if (!cfg) throw galat_('Tabel tidak tersedia di panel.', 'FORBIDDEN');
  var s = DB.meta(t), rows = SCHEMA[t].cache === false ? DB.tail(t, 3000) : DB.all(t).slice();
  var q = str_(d.cari).toLowerCase();
  if (q) rows = rows.filter(function (r) { return JSON.stringify(r).toLowerCase().indexOf(q) > -1; });
  if (!d.arsip) rows = rows.filter(function (r) { return r.Arsip !== 'YA'; });
  var total = rows.length, per = Math.min(Number(d.per) || 50, 200), hal = Math.max(1, Number(d.halaman) || 1);
  rows = rows.slice().reverse().slice((hal - 1) * per, hal * per).map(function (r) { var o = Object.assign({}, r); KOLOM_RAHASIA.forEach(function (k) { if (o[k] !== undefined) o[k] = o[k] ? '••••' : ''; }); return o; });
  return ok_({ tabel: t, label: cfg.label, pk: s.pk, kolom: s.cols.map(function (c) { var k = c.split(':')[0]; return { nama: k, tipe: c.split(':')[1] || 's', sistem: KOLOM_SISTEM.indexOf(k) > -1 || KOLOM_RAHASIA.indexOf(k) > -1 || k === s.pk }; }), baris: rows, total: total, halaman: hal, per: per, ubah: !!cfg.ubah, arsip: !!cfg.arsip, nonaktif: !!cfg.nonaktif, ket: cfg.ket || '' });
}
function apiPanelDbSimpan_(ctx, d) {
  var t = str_(d.tabel), cfg = DB_PANEL[t]; if (!cfg || !cfg.ubah) throw galat_('Tabel ' + (cfg ? cfg.label : t) + ' tidak dapat diubah langsung. ' + (cfg && cfg.ket || ''), 'FORBIDDEN');
  var s = DB.meta(t), data = d.data || {}, lama = d.id ? DB.get(t, d.id) : null;
  if (d.id && !lama) throw galat_('Data tidak ditemukan.', 'NOT_FOUND');
  if (t === 'Konsumen') return apiKonsumenSimpan_(ctx, Object.assign({ id: d.id, nama: data.Nama, wa: data.WhatsApp, alamat: data.Alamat, pekerjaan: data.Pekerjaan, penghasilan: data.Penghasilan, statusNikah: data.StatusNikah, sumber: data.Sumber, marketingId: data.MarketingID, catatan: data.Catatan, alasan: d.alasan, pinKonfirmasi: d.pinKonfirmasi }, data.nik ? { nik: data.nik } : {}));
  var o = {};
  s._k.forEach(function (k, i) { if (KOLOM_SISTEM.indexOf(k) > -1 || KOLOM_RAHASIA.indexOf(k) > -1) return; if (data[k] !== undefined) o[k] = s._t[i] === 'n' ? num_(data[k]) : s._t[i] === 'j' ? J_(data[k], data[k]) : str_(data[k]); });
  if (t === 'Unit') {
    if (lama && o.StatusKhusus !== undefined && o.StatusKhusus !== lama.StatusKhusus && DB.one('Transaksi_Unit', function (x) { return x.UnitKode === lama.Kode && x.Aktif === 'YA'; })) throw galat_('Unit memiliki transaksi aktif — status khusus tidak bisa diubah.', 'VALIDATION');
    if (lama && o.StatusJual !== undefined && o.StatusJual !== lama.StatusJual) throw galat_('Status penjualan unit dikendalikan alur transaksi, bukan diubah manual.', 'VALIDATION');
  }
  if (lama && !str_(d.alasan)) throw galat_('Alasan perubahan wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var r;
  if (lama) { r = DB.update(t, d.id, o); audit_(ctx, 'DB_UBAH', t, d.id, pilih_(lama, Object.keys(o)), o, d.alasan); }
  else { if (s.pk !== 'ID' && !o[s.pk]) throw galat_('Kolom kunci ' + s.pk + ' wajib.', 'VALIDATION'); if (s._k.indexOf('Dibuat') > -1) o.Dibuat = nowIso_(); r = DB.insert(t, o); audit_(ctx, 'DB_TAMBAH', t, r[s.pk], null, o, d.alasan || ''); }
  if (t === 'CRM_Kontak' || t === 'Konsumen') bump_('t_CRM_Kontak');
  return ok_({ id: r[s.pk] }, 'Data tersimpan.');
}
function apiPanelDbArsip_(ctx, d) {
  var t = str_(d.tabel), cfg = DB_PANEL[t]; if (!cfg || !(cfg.arsip || cfg.nonaktif)) throw galat_('Data ' + (cfg ? cfg.label : t) + ' tidak bisa diarsipkan. ' + (cfg && cfg.ket || ''), 'FORBIDDEN');
  if (!str_(d.alasan)) throw galat_('Alasan wajib diisi.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var ids = Array.isArray(d.ids) ? d.ids : [d.id], s = DB.meta(t), patch = [], pulih = !!d.pulihkan;
  ids.forEach(function (id) {
    var r = DB.get(t, id); if (!r) throw galat_('Data ' + id + ' tidak ditemukan.', 'NOT_FOUND');
    if (!pulih) {
      if (t === 'Konsumen' && DB.one('Transaksi_Unit', function (x) { return x.KonsumenID === id && x.Aktif === 'YA'; })) throw galat_('Konsumen ' + r.Nama + ' masih memiliki transaksi aktif — tidak bisa diarsipkan.', 'VALIDATION');
      if (t === 'Unit' && DB.one('Transaksi_Unit', function (x) { return x.UnitKode === id && x.Aktif === 'YA'; })) throw galat_('Unit ' + id + ' memiliki transaksi aktif.', 'VALIDATION');
      if (t === 'Proyek' && DB.one('Transaksi_Unit', function (x) { var u = DB.get('Unit', x.UnitKode); return x.Aktif === 'YA' && u && u.ProyekID === id; })) throw galat_('Proyek masih memiliki transaksi aktif.', 'VALIDATION');
    }
    var p = {}; p[s.pk] = id;
    if (cfg.arsip) { p.Arsip = pulih ? '' : 'YA'; if (s._k.indexOf('ArsipAlasan') > -1) p.ArsipAlasan = pulih ? '' : str_(d.alasan); }
    else p.Aktif = pulih ? 'YA' : 'TIDAK';
    patch.push(p);
  });
  DB.updateMany(t, patch);
  audit_(ctx, pulih ? 'DB_PULIHKAN' : 'DB_ARSIP', t, ids.join(','), null, { jumlah: ids.length }, d.alasan);
  return ok_(null, ids.length + ' data ' + (pulih ? 'dipulihkan' : 'diarsipkan (dapat dipulihkan)') + '.');
}

/* ---------------- MASTER DATA ---------------- */
function apiPanelMaster_(ctx, d) {
  var rows = DB.all('Master_Data').filter(function (r) { return !d.kelompok || r.Kelompok === d.kelompok; }).sort(function (a, b) { return a.Kelompok < b.Kelompok ? -1 : a.Kelompok > b.Kelompok ? 1 : a.Urut - b.Urut; });
  var kel = {}; DB.all('Master_Data').forEach(function (r) { kel[r.Kelompok] = (kel[r.Kelompok] || 0) + 1; });
  return ok_({ baris: rows, kelompok: Object.keys(kel).map(function (k) { return { kode: k, jumlah: kel[k] }; }) });
}
function apiPanelMasterSimpan_(ctx, d) {
  wajibIsi_(d, [['kelompok', 'Kelompok'], ['kode', 'Kode'], ['nama', 'Nama']]);
  var kode = str_(d.kode), kel = str_(d.kelompok).toUpperCase();
  if (DB.one('Master_Data', function (r) { return r.Kelompok === kel && r.Kode === kode && r.ID !== d.id; })) throw galat_('Kode sudah ada di kelompok ini.', 'VALIDATION', { kode: 'Kode duplikat.' });
  var o = { Kelompok: kel, Kode: kode, Nama: str_(d.nama), Urut: num_(d.urut), Data: d.data || {}, Aktif: d.aktif === false ? 'TIDAK' : 'YA' };
  var lama = d.id ? DB.get('Master_Data', d.id) : null, r = lama ? DB.update('Master_Data', lama.ID, o) : DB.insert('Master_Data', o);
  audit_(ctx, 'MASTER_SIMPAN', 'Master_Data', r.ID, lama ? pilih_(lama, ['Nama', 'Data', 'Aktif']) : null, pilih_(r, ['Kelompok', 'Kode', 'Nama', 'Data', 'Aktif']));
  return ok_({ id: r.ID }, 'Master data tersimpan.');
}

/* ---------------- ATURAN BISNIS BERVERSI ---------------- */
var ATURAN_DAFTAR = [
  { kode: 'SLA', label: 'SLA per tahap', tipe: 'sla' },
  { kode: 'BATAS_MUNDUR_HARI', label: 'Batas mundur tanggal tanpa persetujuan (hari)', tipe: 'angka' },
  { kode: 'MIN_FOTO', label: 'Minimum foto per tahap', tipe: 'angka' },
  { kode: 'RADIUS_DEFAULT', label: 'Radius lokasi bawaan (meter)', tipe: 'angka' },
  { kode: 'MIN_PROGRES_AKAD', label: 'Minimum progres fisik sebelum Akad (%)', tipe: 'angka' },
  { kode: 'BATAS_MACET_HARI', label: 'Konsumen macet setelah (hari tanpa perubahan status)', tipe: 'angka' },
  { kode: 'PENGINGAT_BERKAS_HARI', label: 'Pengingat berkas wajib belum lengkap (hari)', tipe: 'angka' },
  { kode: 'JEDA_MAKS_HARI', label: 'Maksimum jeda SLA (hari)', tipe: 'angka' },
  { kode: 'POTONGAN_BATAL', label: 'Potongan pembatalan (% DP ditahan)', tipe: 'angka' },
  { kode: 'PERSETUJUAN_KEUANGAN', label: 'Tingkat persetujuan keuangan', tipe: 'persetujuan' },
  { kode: 'URUTAN_TAHAP_WAJIB', label: 'Urutan tahap pembangunan wajib', tipe: 'bool' },
  { kode: 'PEMERIKSA_QC', label: 'Pemeriksa QC (ID pengguna)', tipe: 'pengguna' },
  { kode: 'SESI_JAM', label: 'Masa berlaku sesi (jam)', tipe: 'angka' },
  { kode: 'TARGET_AKAD_BULANAN', label: 'Target akad bulanan (leaderboard)', tipe: 'angka' },
  { kode: 'KUOTA_BANK', label: 'Kuota KPR per bank (unit)', tipe: 'objek' }
];
function apiPanelAturan_() {
  var semua = DB.all('Aturan_Bisnis');
  return ok_(ATURAN_DAFTAR.map(function (a) {
    var riwayat = semua.filter(function (r) { return r.Kode === a.kode; }).sort(function (x, y) { return y.Versi - x.Versi; }).map(function (r) { return { versi: r.Versi, nilai: r.Nilai, berlaku: r.BerlakuMulai, oleh: r.Oleh, dibuat: r.Dibuat, alasan: r.Alasan }; });
    return { kode: a.kode, label: a.label, tipe: a.tipe, nilai: aturan_(a.kode, null, a.kode === 'SLA' ? SLA_BAWAAN : null), riwayat: riwayat };
  }));
}
function apiPanelAturanSimpan_(ctx, d) {
  var a = ATURAN_DAFTAR.filter(function (x) { return x.kode === d.kode; })[0]; if (!a) throw galat_('Aturan tidak dikenal.', 'VALIDATION');
  if (!str_(d.alasan)) throw galat_('Alasan perubahan aturan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var berlaku = tglValid_(d.berlakuMulai) ? d.berlakuMulai : hariIni_(), v = d.nilai;
  if (a.tipe === 'angka') { v = num_(v); if (v < 0) throw galat_('Nilai tidak boleh negatif.', 'VALIDATION'); }
  if (a.tipe === 'bool') v = v === true || v === 'YA' || v === 'true';
  if (a.tipe === 'sla') {
    if (!Array.isArray(v) || !v.length) throw galat_('Format SLA tidak valid.', 'VALIDATION');
    v = v.map(function (r) {
      var o = { kode: str_(r.kode), nama: str_(r.nama), status: num_(r.status), mulai: num_(r.mulai), satuan: r.satuan === 'KALENDER' ? 'KALENDER' : 'KERJA', target: num_(r.target), targetMaks: num_(r.targetMaks), ambang: num_(r.ambang) };
      if (!o.kode || o.status < 2 || o.status > 11 || o.mulai >= o.status || o.target <= 0 || (o.targetMaks && o.targetMaks < o.target)) throw galat_('Baris SLA "' + (o.nama || o.kode) + '" tidak valid.', 'VALIDATION');
      return o;
    });
  }
  if (a.tipe === 'persetujuan') {
    var t = (v && v.tingkat) || [];
    t.forEach(function (x) { if (!Array.isArray(x.penyetuju) || !x.penyetuju.length) throw galat_('Setiap tingkat wajib memiliki penyetuju.', 'VALIDATION'); x.maks = num_(x.maks); });
    v = { tingkat: t };
  }
  if (a.tipe === 'pengguna' && v) { var u = DB.get('Pengguna', v); if (!u) throw galat_('Pengguna tidak ditemukan.', 'VALIDATION'); }
  var versi = DB.where('Aturan_Bisnis', function (r) { return r.Kode === a.kode; }).reduce(function (m, r) { return Math.max(m, r.Versi); }, 0) + 1;
  DB.insert('Aturan_Bisnis', { Kode: a.kode, Nilai: v, Versi: versi, BerlakuMulai: berlaku, Dibuat: nowIso_(), Oleh: ctx.user.Nama, Alasan: str_(d.alasan) });
  audit_(ctx, 'ATURAN_UBAH', 'Aturan_Bisnis', a.kode, aturan_(a.kode, null, null), v, d.alasan);
  return ok_({ versi: versi }, a.label + ' versi ' + versi + ' berlaku mulai ' + tglIndo_(berlaku) + '. Data lama tetap dinilai dengan aturan saat itu.');
}

/* ---------------- TEMPLAT TAHAP & QC ---------------- */
function apiPanelTahap_() {
  var vs = {}; DB.all('Templat_Tahap').forEach(function (r) { (vs[r.Versi] = vs[r.Versi] || []).push(r); });
  var pemakai = {}; DB.aktif('Unit').forEach(function (u) { if (u.VersiTahap) pemakai[u.VersiTahap] = (pemakai[u.VersiTahap] || 0) + 1; });
  var qc = {}; DB.all('Templat_QC').forEach(function (r) { var k = (r.ProyekID || 'SEMUA') + '#' + r.Versi; (qc[k] = qc[k] || []).push(r); });
  return ok_({
    versi: Object.keys(vs).map(Number).sort(function (a, b) { return b - a; }).map(function (v) { var rows = vs[v].sort(function (a, b) { return a.Urut - b.Urut; }); return { versi: v, berlaku: rows[0].BerlakuMulai, tahap: rows.map(function (r) { return { urut: r.Urut, nama: r.Nama, bobot: r.Bobot, lingkup: r.Lingkup }; }), dipakai: pemakai[v] || 0 }; }),
    terkini: versiTahapTerkini_(),
    qc: Object.keys(qc).map(function (k) { var rows = qc[k].sort(function (a, b) { return a.Urut - b.Urut; }); return { proyekId: rows[0].ProyekID, versi: rows[0].Versi, butir: rows.map(function (r) { return { urut: r.Urut, butir: r.Butir, ket: r.Keterangan }; }) }; }).sort(function (a, b) { return b.versi - a.versi; }),
    pemeriksaQc: pemeriksaQc_()
  });
}
function apiPanelTahapSimpan_(ctx, d) {
  var t = (d.tahap || []).filter(function (x) { return str_(x.nama); });
  if (t.length < 1) throw galat_('Minimal satu tahap.', 'VALIDATION');
  var total = t.reduce(function (s, x) { return s + num_(x.bobot); }, 0);
  if (Math.abs(total - 100) > 0.001) throw galat_('Total bobot harus 100% (saat ini ' + total + '%).', 'VALIDATION', { bobot: 'Total ' + total + '%.' });
  if (!str_(d.alasan)) throw galat_('Alasan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var v = DB.all('Templat_Tahap').reduce(function (m, r) { return Math.max(m, r.Versi); }, 0) + 1, berlaku = tglValid_(d.berlakuMulai) ? d.berlakuMulai : hariIni_();
  DB.insert('Templat_Tahap', t.map(function (x, i) { return { Versi: v, Urut: i + 1, Nama: str_(x.nama), Bobot: num_(x.bobot), Lingkup: str_(x.lingkup), BerlakuMulai: berlaku, Aktif: 'YA' }; }));
  audit_(ctx, 'TEMPLAT_TAHAP', 'Templat_Tahap', 'v' + v, null, t, d.alasan);
  return ok_({ versi: v }, 'Templat tahap versi ' + v + ' dibuat. Unit yang sudah mulai dibangun tetap memakai versi lamanya.');
}
function apiPanelQcSimpan_(ctx, d) {
  var b = (d.butir || []).filter(function (x) { return str_(x.butir); }); if (!b.length) throw galat_('Minimal satu butir QC.', 'VALIDATION');
  if (!str_(d.alasan)) throw galat_('Alasan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var pid = str_(d.proyekId), v = DB.where('Templat_QC', function (r) { return r.ProyekID === pid; }).reduce(function (m, r) { return Math.max(m, r.Versi); }, 0) + 1;
  DB.insert('Templat_QC', b.map(function (x, i) { return { Versi: v, ProyekID: pid, Urut: i + 1, Butir: str_(x.butir), Keterangan: str_(x.ket), Aktif: 'YA' }; }));
  audit_(ctx, 'TEMPLAT_QC', 'Templat_QC', (pid || 'SEMUA') + ' v' + v, null, b, d.alasan);
  return ok_({ versi: v }, 'Checklist QC versi ' + v + ' disimpan.');
}

/* ---------------- PROYEK & UNIT ---------------- */
function apiPanelProyekSimpan_(ctx, d) {
  wajibIsi_(d, [['kode', 'Kode proyek'], ['nama', 'Nama proyek']]);
  var kode = str_(d.kode).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (DB.one('Proyek', function (p) { return p.Kode === kode && p.ID !== d.id; })) throw galat_('Kode proyek sudah dipakai.', 'VALIDATION', { kode: 'Kode duplikat.' });
  var o = { Kode: kode, Nama: str_(d.nama), Lokasi: str_(d.lokasi), Tipe: str_(d.tipe) || 'Campuran', LuasLahan: num_(d.luasLahan), JumlahKavling: num_(d.jumlahKavling), JumlahSubsidi: num_(d.jumlahSubsidi), JumlahKomersial: num_(d.jumlahKomersial), HargaTipe: d.hargaTipe || {}, RAB: num_(d.rab), Lat: num_(d.lat), Lng: num_(d.lng), RadiusM: num_(d.radiusM) || 300, Aktif: 'YA' };
  if (d.foto && d.foto.b64) o.Foto = 'file:' + simpanBerkas_(d.foto, folder_('ASET'), 'Proyek_' + kode + '.jpg').id;
  var lama = d.id ? DB.get('Proyek', d.id) : null, p = lama ? DB.update('Proyek', lama.ID, o) : DB.insert('Proyek', Object.assign(o, { Dibuat: nowIso_() }));
  (d.tahap || []).forEach(function (t, i) {
    if (!str_(t.nama)) return;
    var to = { ProyekID: p.ID, Kode: str_(t.kode).toUpperCase() || ('T' + (i + 1)), Nama: str_(t.nama), Urut: i + 1, Aktif: 'YA' };
    if (t.id) DB.update('Tahap_Proyek', t.id, to); else DB.insert('Tahap_Proyek', to);
  });
  audit_(ctx, lama ? 'PROYEK_UBAH' : 'PROYEK_TAMBAH', 'Proyek', p.ID, lama ? pilih_(lama, Object.keys(o)) : null, o);
  return ok_({ id: p.ID }, 'Proyek ' + p.Nama + ' tersimpan.');
}
function kodeUnit_(proyek, tahap, blok, nomor) { return [proyek.Kode, tahap ? tahap.Kode : '', String(blok).toUpperCase(), ('000' + nomor).slice(-3)].filter(Boolean).join('-'); }
function apiPanelUnitSimpan_(ctx, d) {
  /* Ubah unit (ada kode): proyek, tahap, blok, nomor, dan segmen diambil dari unit itu
     sendiri bila tidak dikirim — form "Ubah satu unit" hanya mengirim isian yang bisa diubah. */
  var lama = d.kode ? DB.get('Unit', str_(d.kode).toUpperCase()) : null;
  if (d.kode && !lama) throw galat_('Unit ' + str_(d.kode).toUpperCase() + ' tidak ditemukan.', 'NOT_FOUND');
  if (lama) d = Object.assign({ segmen: lama.Segmen }, d, { proyekId: lama.ProyekID, tahapId: lama.TahapID, blok: lama.Blok, nomor: lama.Nomor });   // identitas unit tidak berubah lewat Ubah unit
  var p = DB.get('Proyek', d.proyekId); if (!p) throw galat_('Proyek tidak ditemukan.', 'VALIDATION', { proyekId: 'Pilih proyek.' });
  var th = d.tahapId ? DB.get('Tahap_Proyek', d.tahapId) : null;
  wajibIsi_(d, [['blok', 'Blok'], ['nomor', 'Nomor'], ['tipe', 'Tipe rumah']]);
  var kode = lama ? lama.Kode : kodeUnit_(p, th, d.blok, d.nomor);
  if (!lama && DB.get('Unit', kode)) throw galat_('Kode unit ' + kode + ' sudah ada.', 'VALIDATION', { nomor: 'Unit sudah ada.' });
  var o = { ProyekID: p.ID, TahapID: th ? th.ID : '', Blok: str_(d.blok).toUpperCase(), Nomor: str_(d.nomor), Tipe: str_(d.tipe), Segmen: str_(d.segmen) || 'Subsidi', LuasTanah: num_(d.lt), LuasBangunan: num_(d.lb), HargaStandar: num_(d.harga), Hook: d.hook ? 'YA' : '', Catatan: str_(d.catatan), TargetSelesai: tglValid_(d.target) ? d.target : (lama ? lama.TargetSelesai : ''), Diperbarui: nowIso_() };
  if (d.statusKhusus !== undefined) {
    if (lama && d.statusKhusus !== lama.StatusKhusus && DB.one('Transaksi_Unit', function (x) { return x.UnitKode === kode && x.Aktif === 'YA'; })) throw galat_('Unit memiliki transaksi aktif — status khusus tidak bisa diubah.', 'VALIDATION');
    o.StatusKhusus = STATUS_KHUSUS[d.statusKhusus] ? d.statusKhusus : '';
  }
  if (d.pengawasId !== undefined) o.PengawasID = str_(d.pengawasId);
  if (d.foto && d.foto.b64) o.Foto = 'file:' + simpanBerkas_(d.foto, folder_('ASET'), 'Unit_' + kode + '.jpg', { mime: /^image\/(png|jpeg|webp)$/ }).id;
  var r;
  if (lama) { if (!str_(d.alasan)) throw galat_('Alasan perubahan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' }); r = DB.update('Unit', kode, o); audit_(ctx, 'UNIT_UBAH', 'Unit', kode, pilih_(lama, Object.keys(o)), o, d.alasan); }
  else { o.Kode = kode; o.StatusJual = 'TERSEDIA'; o.StatusBangun = 'BELUM'; o.Progres = 0; r = DB.insert('Unit', o); audit_(ctx, 'UNIT_TAMBAH', 'Unit', kode, null, o); }
  return ok_({ kode: r.Kode }, 'Unit ' + r.Kode + ' tersimpan.');
}
function apiPanelUnitMassal_(ctx, d) {
  var p = DB.get('Proyek', d.proyekId); if (!p) throw galat_('Proyek tidak ditemukan.', 'VALIDATION');
  var th = d.tahapId ? DB.get('Tahap_Proyek', d.tahapId) : null, dari = num_(d.dari), sampai = num_(d.sampai);
  if (!str_(d.blok) || !(dari > 0) || sampai < dari || sampai - dari > 300) throw galat_('Rentang nomor tidak valid (maks 300 unit sekali buat).', 'VALIDATION');
  var baru = [], lewat = [];
  for (var n = dari; n <= sampai; n++) {
    var kode = kodeUnit_(p, th, d.blok, n); if (DB.get('Unit', kode)) { lewat.push(kode); continue; }
    baru.push({ Kode: kode, ProyekID: p.ID, TahapID: th ? th.ID : '', Blok: str_(d.blok).toUpperCase(), Nomor: String(n), Tipe: str_(d.tipe), Segmen: str_(d.segmen) || 'Subsidi', LuasTanah: num_(d.lt), LuasBangunan: num_(d.lb), HargaStandar: num_(d.harga), StatusJual: 'TERSEDIA', StatusBangun: 'BELUM', StatusKhusus: '', Progres: 0, Diperbarui: nowIso_() });
  }
  if (baru.length) DB.insert('Unit', baru);
  audit_(ctx, 'UNIT_MASSAL', 'Unit', p.Kode + ' ' + d.blok, null, { dibuat: baru.length, dilewati: lewat.length });
  return ok_({ dibuat: baru.length, dilewati: lewat }, baru.length + ' unit dibuat' + (lewat.length ? ', ' + lewat.length + ' sudah ada dilewati' : '') + '.');
}

/* ---------------- KELOLA BLOK: ganti nama / hapus ----------------
 * Blok = unit aktif dengan ProyekID + TahapID + Blok yang sama.
 * Kode unit (KODE-TAHAP-BLOK-NNN) dirujuk tabel lain, jadi hanya blok yang
 * SEMUA unitnya belum terpakai yang boleh diganti nama atau dihapus sekaligus.
 * Di blok campuran, unit yang belum terpakai tetap bisa dihapus satu per satu. */
var RUJUKAN_UNIT = [['Transaksi_Unit', 'transaksi konsumen'], ['Progres_Fisik', 'progres pembangunan'], ['Foto_Progres', 'foto progres'], ['QC_Unit', 'QC'],
  ['Laporan_Harian', 'laporan harian'], ['Transaksi_Keuangan', 'transaksi keuangan'], ['Permintaan_Material', 'permintaan material']];
function pemakaianUnit_(units) {
  var set = {}, hasil = {};
  function catat(kode, alasan) { var a = hasil[kode] = hasil[kode] || []; if (a.indexOf(alasan) === -1) a.push(alasan); }
  units.forEach(function (u) {
    set[u.Kode] = 1;
    if (u.StatusJual && u.StatusJual !== 'TERSEDIA') catat(u.Kode, 'status jual ' + u.StatusJual.toLowerCase());
    if ((u.StatusBangun && u.StatusBangun !== 'BELUM') || u.Progres > 0) catat(u.Kode, 'pembangunan berjalan');
  });
  RUJUKAN_UNIT.forEach(function (r) { DB.all(r[0]).forEach(function (x) { if (set[x.UnitKode]) catat(x.UnitKode, r[1]); }); });
  return hasil;
}
function ringkasPakai_(pakai) {
  var kode = Object.keys(pakai);
  return kode.length + ' unit sudah terpakai, mis. ' + kode.slice(0, 3).map(function (k) { return k + ' (' + pakai[k].join(', ') + ')'; }).join('; ') + (kode.length > 3 ? '; …' : '') + '.';
}
function blokProyek_(d, tanpaAlasan) {
  var p = DB.get('Proyek', d.proyekId); if (!p) throw galat_('Proyek tidak ditemukan.', 'NOT_FOUND');
  var blok = str_(d.blok).toUpperCase(), tahap = str_(d.tahapId);
  var units = DB.aktif('Unit').filter(function (u) { return u.ProyekID === p.ID && (u.TahapID || '') === tahap && u.Blok === blok; });
  if (!units.length) throw galat_('Blok ' + blok + ' tidak ditemukan di proyek ini. Muat ulang halaman.', 'NOT_FOUND');
  if (!tanpaAlasan && !str_(d.alasan)) throw galat_('Alasan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  return { p: p, blok: blok, tahap: tahap, units: units };
}
function apiPanelBlokDaftar_(ctx, d) {
  var p = DB.get('Proyek', d.proyekId); if (!p) throw galat_('Proyek tidak ditemukan.', 'NOT_FOUND');
  var units = DB.aktif('Unit').filter(function (u) { return u.ProyekID === p.ID; }), pakai = pemakaianUnit_(units), th = indeks_(DB.all('Tahap_Proyek'), 'ID'), g = {};
  units.forEach(function (u) {
    var k = (u.TahapID || '') + '|' + u.Blok, b = g[k], n = Number(u.Nomor);
    if (!b) b = g[k] = { tahapId: u.TahapID || '', tahap: th[u.TahapID] ? th[u.TahapID].Nama : '', blok: u.Blok, jumlah: 0, terpakai: 0, min: null, max: null, alasan: [] };
    b.jumlah++;
    if (!isNaN(n)) { b.min = b.min === null ? n : Math.min(b.min, n); b.max = b.max === null ? n : Math.max(b.max, n); }
    if (pakai[u.Kode]) { b.terpakai++; pakai[u.Kode].forEach(function (a) { if (b.alasan.indexOf(a) === -1) b.alasan.push(a); }); }
  });
  var daftar = Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return a.tahap.localeCompare(b.tahap) || String(a.blok).localeCompare(String(b.blok), undefined, { numeric: true }); });
  return ok_({ proyek: { id: p.ID, kode: p.Kode, nama: p.Nama }, blok: daftar });
}
function apiPanelBlokUbah_(ctx, d) {
  var b = blokProyek_(d), baru = str_(d.blokBaru).toUpperCase();
  if (!/^[A-Z0-9]{1,10}$/.test(baru)) throw galat_('Nama blok baru hanya huruf dan angka, tanpa spasi (maks 10 karakter).', 'VALIDATION', { blokBaru: 'Mis. A, B2, 10.' });
  if (baru === b.blok) throw galat_('Nama blok baru sama dengan nama lama.', 'VALIDATION', { blokBaru: 'Sama dengan nama lama.' });
  var pakai = pemakaianUnit_(b.units);
  if (Object.keys(pakai).length) throw galat_('Blok ' + b.blok + ' tidak bisa diganti nama: ' + ringkasPakai_(pakai) + ' Kode unit yang sudah dipakai tidak boleh berubah agar riwayatnya tidak terputus.', 'VALIDATION');
  var th = b.tahap ? DB.get('Tahap_Proyek', b.tahap) : null, waktu = nowIso_(), lama = [], baruKode = {}, bentrok = [];
  var salinan = b.units.map(function (u) {
    var k = kodeUnit_(b.p, th, baru, u.Nomor);
    if (DB.get('Unit', k) || baruKode[k]) bentrok.push(k);
    baruKode[k] = 1; lama.push(u.Kode);
    return Object.assign({}, u, { Kode: k, Blok: baru, Diperbarui: waktu });
  });
  if (bentrok.length) throw galat_('Kode ' + bentrok.slice(0, 3).join(', ') + (bentrok.length > 3 ? ' dan ' + (bentrok.length - 3) + ' lainnya' : '') + ' sudah ada. Pilih nama blok lain.', 'VALIDATION', { blokBaru: 'Bentrok dengan unit yang sudah ada.' });
  var gabung = DB.aktif('Unit').some(function (u) { return u.ProyekID === b.p.ID && (u.TahapID || '') === b.tahap && u.Blok === baru; });
  DB.insert('Unit', salinan);   // sisip dulu, baru hapus: bila gagal di tengah, data tidak hilang
  DB.hapus('Unit', lama);
  audit_(ctx, 'BLOK_UBAH', 'Unit', b.p.Kode + ' ' + b.blok + '→' + baru, { blok: b.blok, jumlah: lama.length, kode: lama }, { blok: baru, kode: salinan.map(function (s) { return s.Kode; }) }, d.alasan);
  return ok_({ jumlah: lama.length, blok: baru }, 'Blok ' + b.blok + ' kini Blok ' + baru + (gabung ? ' (digabung dengan Blok ' + baru + ' yang sudah ada)' : '') + ' · ' + lama.length + ' unit. Kode unit ikut berubah, mis. ' + lama[0] + ' → ' + salinan[0].Kode + '.');
}
function apiPanelBlokHapus_(ctx, d) {
  var b = blokProyek_(d), pakai = pemakaianUnit_(b.units);
  if (Object.keys(pakai).length) throw galat_('Blok ' + b.blok + ' tidak bisa dihapus: ' + ringkasPakai_(pakai) + ' Unit yang sudah terpakai tidak boleh dihapus agar riwayatnya tetap utuh. Bila tidak dipakai lagi, tandai "Tidak dijual" lewat Ubah satu unit.', 'VALIDATION');
  var kode = b.units.map(function (u) { return u.Kode; }), u0 = b.units[0];
  DB.hapus('Unit', kode);
  audit_(ctx, 'BLOK_HAPUS', 'Unit', b.p.Kode + ' ' + b.blok, { blok: b.blok, tahapId: b.tahap, jumlah: kode.length, tipe: u0.Tipe, segmen: u0.Segmen, harga: u0.HargaStandar, kode: kode }, null, d.alasan);
  return ok_({ jumlah: kode.length }, 'Blok ' + b.blok + ' dihapus (' + kode.length + ' unit).');
}
/* Daftar unit satu blok, untuk memilih mana yang dihapus */
function apiPanelUnitDaftar_(ctx, d) {
  var b = blokProyek_(d, true), pakai = pemakaianUnit_(b.units);
  return ok_({ unit: b.units.map(function (u) { return { kode: u.Kode, nomor: u.Nomor, tipe: u.Tipe, alasan: pakai[u.Kode] || [] }; }).sort(function (x, y) { return String(x.nomor).localeCompare(String(y.nomor), undefined, { numeric: true }); }) });
}
/* Hapus satu atau beberapa unit dalam satu blok. Satu saja terpakai → semua ditolak, supaya hasilnya tidak setengah jalan. */
function apiPanelUnitHapus_(ctx, d) {
  var b = blokProyek_(d), minta = {}, n = 0;
  (Array.isArray(d.kode) ? d.kode : []).forEach(function (k) { k = str_(k).toUpperCase(); if (k && !minta[k]) { minta[k] = 1; n++; } });
  if (!n) throw galat_('Pilih minimal satu unit.', 'VALIDATION');
  var units = b.units.filter(function (u) { return minta[u.Kode]; });
  if (units.length !== n) throw galat_((n - units.length) + ' unit yang dipilih tidak ada di Blok ' + b.blok + '. Muat ulang halaman.', 'NOT_FOUND');
  var pakai = pemakaianUnit_(units);
  if (Object.keys(pakai).length) throw galat_('Tidak ada unit yang dihapus: ' + ringkasPakai_(pakai) + ' Unit yang sudah terpakai tidak boleh dihapus agar riwayatnya tetap utuh. Bila tidak dipakai lagi, tandai "Tidak dijual" lewat Ubah satu unit.', 'VALIDATION');
  function unik(k) { return units.map(function (u) { return u[k]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }); }
  DB.hapus('Unit', units.map(function (u) { return u.Kode; }));
  audit_(ctx, 'UNIT_HAPUS', 'Unit', n === 1 ? units[0].Kode : b.p.Kode + ' ' + b.blok, { blok: b.blok, tahapId: b.tahap, jumlah: n, nomor: units.map(function (u) { return u.Nomor; }), tipe: unik('Tipe'), harga: unik('HargaStandar') }, null, d.alasan);
  var sisa = b.units.length - n;
  return ok_({ jumlah: n, sisa: sisa }, (n === 1 ? 'Unit ' + units[0].Kode : n + ' unit di Blok ' + b.blok) + ' dihapus. ' + (sisa ? 'Blok ' + b.blok + ' tersisa ' + sisa + ' unit.' : 'Blok ' + b.blok + ' kini kosong dan hilang dari daftar.'));
}

/* ---------------- PENGATURAN, IDENTITAS, TAMPILAN ---------------- */
var KUNCI_PENGATURAN = ['APP_NAMA', 'APP_TAGLINE', 'PERUSAHAAN', 'ALAMAT_PERUSAHAAN', 'KOTA', 'TELEPON', 'EMAIL_PERUSAHAAN', 'LOGIN_JUDUL', 'LOGIN_SUB', 'LOGIN_POIN', 'TEMA', 'ANIMASI', 'ANIMASI_KECEPATAN', 'MENU', 'DASHBOARD_KARTU', 'EMAIL_HARIAN', 'EMAIL_JAM', 'APP_URL', 'KEEP_WARM', 'NPWP', 'REKENING_PERUSAHAAN'];
function apiPanelPengaturan_() {
  var o = {}; KUNCI_PENGATURAN.forEach(function (k) { o[k] = setting_(k, ''); });
  var aset = {}; DB.all('Aset_Aplikasi').forEach(function (a) { (aset[a.Jenis] = aset[a.Jenis] || []).push({ id: a.ID, versi: a.Versi, aktif: a.Aktif === 'YA', ukuran: a.Ukuran, dibuat: a.Dibuat, oleh: a.Oleh }); });
  return ok_({ pengaturan: o, temaBawaan: TEMA_BAWAAN, menuSemua: MENU_SEMUA, aset: aset, peran: daftarPeran_(), identitas: identitas_() });
}
function apiPanelPengaturanSimpan_(ctx, d) {
  var nilai = d.nilai || {}, diubah = [];
  (d.bawaan || []).forEach(function (k) { if (KUNCI_PENGATURAN.indexOf(k) > -1) { setSetting_(ctx, k, k === 'TEMA' ? '' : DEFAULT_PENGATURAN[k] || ''); diubah.push(k); } });
  Object.keys(nilai).forEach(function (k) {
    if (KUNCI_PENGATURAN.indexOf(k) === -1) throw galat_('Pengaturan ' + k + ' tidak dikenal.', 'VALIDATION');
    var v = nilai[k];
    if (k === 'TEMA') { if (typeof v !== 'object') throw galat_('Format tema tidak valid.', 'VALIDATION'); Object.keys(v.warna || {}).forEach(function (w) { var x = v.warna[w]; if (w !== 'grafik' && !/^#[0-9A-Fa-f]{6}$/.test(x)) throw galat_('Warna ' + w + ' tidak valid.', 'VALIDATION'); }); }
    if (k === 'ANIMASI' && ['normal', 'kurang', 'mati'].indexOf(v) === -1) throw galat_('Mode animasi tidak valid.', 'VALIDATION');
    if (k === 'APP_URL' && v && !/^https:\/\//.test(v)) throw galat_('URL aplikasi harus diawali https://', 'VALIDATION');
    setSetting_(ctx, k, v, /^(TEMA|ANIMASI)/.test(k) ? 'TAMPILAN' : /^(MENU|DASHBOARD)/.test(k) ? 'MENU' : 'IDENTITAS'); diubah.push(k);
  });
  if (diubah.indexOf('KEEP_WARM') > -1) pasangTrigger_();
  audit_(ctx, 'PENGATURAN_UBAH', 'Pengaturan', diubah.join(','), null, redaksi_(nilai), d.alasan || '');
  return ok_({ identitas: identitas_() }, 'Pengaturan tersimpan — langsung berlaku tanpa deploy ulang.');
}
var JENIS_ASET = { LOGO_UTAMA: { maks: 400000 }, LOGO_IKON: { maks: 200000 }, FAVICON: { maks: 100000 }, LATAR_LOGIN: { maks: 400000 } };
function apiPanelAsetUnggah_(ctx, d) {
  var j = JENIS_ASET[d.jenis]; if (!j) throw galat_('Jenis aset tidak dikenal.', 'VALIDATION');
  var sv = simpanBerkas_(d.file, folder_('ASET'), d.jenis + '_' + Date.now() + extDari_(d.file.mime), { mime: /^image\/(png|jpeg|webp)$/, maks: j.maks });
  var semua = DB.where('Aset_Aplikasi', function (a) { return a.Jenis === d.jenis; }), versi = semua.reduce(function (m, a) { return Math.max(m, a.Versi); }, 0) + 1;
  if (semua.length) DB.updateMany('Aset_Aplikasi', semua.filter(function (a) { return a.Aktif === 'YA'; }).map(function (a) { return { ID: a.ID, Aktif: '' }; }));
  DB.insert('Aset_Aplikasi', { Jenis: d.jenis, Versi: versi, FileID: sv.id, Mime: sv.mime, Ukuran: sv.ukuran, Aktif: 'YA', Dibuat: nowIso_(), Oleh: ctx.user.Nama });
  audit_(ctx, 'ASET_UNGGAH', 'Aset_Aplikasi', d.jenis, null, { versi: versi, ukuran: sv.ukuran });
  return ok_({ identitas: identitas_() }, 'Aset ' + d.jenis + ' versi ' + versi + ' aktif.');
}
function apiPanelAsetBawaan_(ctx, d) {
  var a = DB.where('Aset_Aplikasi', function (x) { return (!d.jenis || x.Jenis === d.jenis) && x.Aktif === 'YA'; });
  if (a.length) DB.updateMany('Aset_Aplikasi', a.map(function (x) { return { ID: x.ID, Aktif: '' }; }));
  if (!d.jenis) ['APP_NAMA', 'APP_TAGLINE', 'TEMA', 'LOGIN_JUDUL', 'LOGIN_SUB'].forEach(function (k) { setSetting_(ctx, k, k === 'TEMA' ? '' : DEFAULT_PENGATURAN[k] || ''); });
  audit_(ctx, 'IDENTITAS_BAWAAN', 'Aset_Aplikasi', d.jenis || 'SEMUA', null, 'Dikembalikan ke bawaan');
  return ok_({ identitas: identitas_() }, 'Dikembalikan ke bawaan Alfi Kheir Property.');
}

/* ---------------- AUDIT, AKSES, SISTEM ---------------- */
function apiPanelAudit_(ctx, d) {
  var rows = DB.tail('Audit_Log', 3000), q = str_(d.cari).toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.Nama + r.Aksi + r.Entitas + r.EntitasID + r.Baru + r.Alasan).toLowerCase().indexOf(q) > -1; });
  if (d.aksi) rows = rows.filter(function (r) { return r.Aksi === d.aksi; });
  if (d.userId) rows = rows.filter(function (r) { return r.UserID === d.userId; });
  rows = rows.reverse();
  var per = 100, hal = Math.max(1, Number(d.halaman) || 1);
  return ok_({ baris: rows.slice((hal - 1) * per, hal * per).map(function (r) { return { id: r.ID, waktu: r.Waktu, nama: r.Nama, peran: r.Peran, aksi: r.Aksi, entitas: r.Entitas, entitasId: r.EntitasID, lama: r.Lama, baru: r.Baru, alasan: r.Alasan, hash: String(r.Hash).slice(0, 12) }; }), total: rows.length, halaman: hal, integritas: J_(prop_('AUDIT_INTEGRITAS', ''), null), jumlahTotal: Number(prop_('AUDIT_COUNT', '0')) });
}
function apiPanelAuditPeriksa_(ctx) { var h = periksaRantaiAudit_(); return { success: true, data: h, message: h.ok ? 'Rantai audit utuh (' + h.diperiksa + ' baris diperiksa).' : 'PERINGATAN: rantai audit tidak cocok.', _tanpaAudit: false }; }
function apiPanelAksesDokumen_(ctx, d) { return ok_(DB.tail('Log_Akses_Dokumen', 500).reverse()); }
function apiPanelSistem_() {
  var tabel = {}; Object.keys(SCHEMA).forEach(function (t) { try { tabel[t] = DB.hitung(t); } catch (e) { tabel[t] = -1; } });
  var ss = {}; DB_GRUP.forEach(function (g) { var id = prop_('SS_' + g); ss[g] = { nama: DB_NAMA[g], url: id ? 'https://docs.google.com/spreadsheets/d/' + id + '/edit' : '' }; });
  var trig = []; try { trig = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); }); } catch (e) { }
  var drive = {}; try { drive = { terpakai: DriveApp.getStorageUsed(), batas: DriveApp.getStorageLimit() }; } catch (e2) { }
  var ukuranProp = 0; Object.keys(PROPS_().getProperties()).forEach(function (k) { ukuranProp += k.length + String(prop_(k)).length; });
  return ok_({ versi: APP_VERSION, skema: SCHEMA_VERSION, tabel: tabel, spreadsheet: ss, trigger: trig, drive: drive, propsByte: ukuranProp, warm: J_(CacheService.getScriptCache().get('warm_last'), null), demo: prop_('MODE_DEMO') === 'YA', keepWarm: setting_('KEEP_WARM', 'YA'), integritas: J_(prop_('AUDIT_INTEGRITAS', ''), null), cadangan: prop_('CADANGAN_TERAKHIR', ''), rootUrl: prop_('FOLDER_ROOT') ? 'https://drive.google.com/drive/folders/' + prop_('FOLDER_ROOT') : '' });
}
function apiPanelLibur_() { return ok_(DB.all('Hari_Libur').slice().sort(function (a, b) { return a.Tanggal < b.Tanggal ? -1 : 1; })); }
function apiPanelLiburSimpan_(ctx, d) {
  if (!tglValid_(d.tanggal) || !str_(d.nama)) throw galat_('Tanggal & nama libur wajib.', 'VALIDATION');
  var lama = d.id ? DB.get('Hari_Libur', d.id) : DB.one('Hari_Libur', function (x) { return x.Tanggal === d.tanggal; });
  var o = { Tanggal: d.tanggal, Nama: str_(d.nama), Aktif: d.aktif === false ? 'TIDAK' : 'YA' };
  var r = lama ? DB.update('Hari_Libur', lama.ID, o) : DB.insert('Hari_Libur', o);
  audit_(ctx, 'LIBUR_SIMPAN', 'Hari_Libur', r.ID, null, o);
  return ok_(null, 'Hari libur tersimpan.');
}
function apiPanelBackup_(ctx) { var n = buatCadangan_(); audit_(ctx, 'CADANGAN', 'Sistem', '', null, { file: n }); return ok_({ file: n }, n + ' spreadsheet dicadangkan.'); }
function buatCadangan_() {
  var fld = subfolder_(folder_('BACKUP'), Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd')), n = 0;
  DB_GRUP.forEach(function (g) { var id = prop_('SS_' + g); if (id) { DriveApp.getFileById(id).makeCopy('Cadangan ' + DB_NAMA[g] + ' ' + Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH.mm'), fld); n++; } });
  setProp_('CADANGAN_TERAKHIR', nowIso_());
  return n;
}

;
/* ==== Notifikasi.gs ==== */
/* =====================================================================
 * Notifikasi.gs — WhatsApp (Fonnte) + Email lewat antrean, matriks event,
 * blast per batch 10/20/50, deteksi nomor WA, dan CRM Kontak terpadu.
 * Saklar WA bawaan MATI. Token Fonnte di Script Properties (tersamar di UI).
 * ===================================================================== */
var FONNTE_API = 'https://api.fonnte.com';
var NOTIF_EVENTS = {
  KONSUMEN_BARU: { label: 'Konsumen baru tercatat (ke konsumen)', wa: false, email: false, subjek: 'Selamat datang di {institusi}', pesan: 'Assalamu\'alaikum {nama},\nTerima kasih telah berkunjung ke {institusi}. Nomor registrasi Anda: *{noReg}*. Marketing kami akan segera menghubungi Anda.' },
  BOOKING_DITERIMA: { label: 'Booking fee diterima', wa: true, email: false, subjek: 'Booking kavling {unit}', pesan: 'Assalamu\'alaikum {nama},\nBooking kavling *{unit}* telah kami catat pada {tanggal}. Simpan pesan ini sebagai tanda terima sementara.\n— {institusi}' },
  BERKAS_MASUK_BANK: { label: 'Berkas masuk bank', wa: true, email: false, subjek: 'Berkas KPR diserahkan ke bank', pesan: 'Assalamu\'alaikum {nama},\nBerkas KPR Anda untuk kavling *{unit}* telah diserahkan ke *{bank}* pada {tanggal}. Kami kabari perkembangan berikutnya.\n— {institusi}' },
  SP3K_TERBIT: { label: 'SP3K terbit', wa: true, email: false, subjek: 'SP3K terbit', pesan: 'Alhamdulillah {nama}, SP3K dari *{bank}* untuk kavling *{unit}* telah terbit ({tanggal}). Tim kami akan menghubungi untuk jadwal akad.\n— {institusi}' },
  AKAD_SELESAI: { label: 'Akad selesai', wa: true, email: false, subjek: 'Akad kredit selesai', pesan: 'Selamat {nama}! Akad kavling *{unit}* telah dilaksanakan pada {tanggal}. Terima kasih atas kepercayaan Anda.\n— {institusi}' },
  SERAH_TERIMA: { label: 'Serah terima rumah', wa: true, email: false, subjek: 'Serah terima rumah', pesan: 'Selamat menempati rumah baru, {nama}! Serah terima kunci kavling *{unit}* tercatat pada {tanggal}.\n— {institusi}' },
  PEMBAYARAN_DITERIMA: { label: 'Pembayaran diverifikasi', wa: true, email: false, subjek: 'Pembayaran diterima', pesan: 'Assalamu\'alaikum {nama},\nPembayaran *{kategori}* sebesar *{nominal}* telah diverifikasi (No. {nomor}). Terima kasih.\n— {institusi}' },
  TAGIHAN_JATUH_TEMPO: { label: 'Pengingat tagihan jatuh tempo', wa: true, email: false, subjek: 'Pengingat tagihan', pesan: 'Assalamu\'alaikum {nama},\nMengingatkan tagihan *{jenis}* sebesar *{nominal}* jatuh tempo pada {jatuhTempo}.\n— {institusi}' },
  PENGINGAT_BERKAS: { label: 'Pengingat berkas belum lengkap', wa: true, email: false, subjek: 'Kelengkapan berkas KPR', pesan: 'Assalamu\'alaikum {nama},\nBerkas KPR Anda masih kurang: {kurang}. Mohon segera dilengkapi agar proses ke bank tidak tertunda.\n— {institusi}' },
  PEMBATALAN: { label: 'Pembatalan disetujui', wa: false, email: false, subjek: 'Pembatalan pemesanan', pesan: 'Assalamu\'alaikum {nama},\nPembatalan pemesanan kavling *{unit}* telah diproses. Pengembalian dana sebesar {kembali} akan diproses bagian Keuangan.\n— {institusi}' },
  VERIFIKASI_PROGRES: { label: 'Progres menunggu verifikasi (ke Direktur)', wa: true, email: false, subjek: 'Verifikasi progres {unit}', pesan: 'Progres *{tahap}* unit *{unit}* diajukan oleh {pengawas}. Mohon diverifikasi di aplikasi.\n{link}' },
  PROGRES_DITOLAK: { label: 'Progres ditolak (ke pengawas)', wa: true, email: false, subjek: 'Progres ditolak', pesan: 'Tahap *{tahap}* unit *{unit}* ditolak Direktur.\nAlasan: {alasan}\nSilakan ambil foto ulang di aplikasi.' },
  DOKUMEN_TTD: { label: 'Dokumen menunggu tanda tangan (ke Direktur)', wa: true, email: true, subjek: 'Dokumen menunggu tanda tangan', pesan: 'Dokumen *{jenis}* untuk {konsumen} menunggu persetujuan & tanda tangan Anda.\n{link}' },
  RINGKASAN_HARIAN: { label: 'Ringkasan harian (email ke Direktur)', wa: false, email: true, subjek: 'Ringkasan harian {institusi} — {tanggal}', pesan: '{isi}' }
};
var SUMBER_KONTAK = {
  konsumen: { tabel: 'Konsumen', id: 'ID', nama: 'Nama', email: '', hp: 'WhatsApp', segmen: 'Konsumen' },
  pasangan: { tabel: 'Pasangan_Konsumen', id: 'ID', nama: 'Nama', email: '', hp: 'WhatsApp', segmen: 'Pasangan' },
  marketing: { tabel: 'Master_Marketing', id: 'ID', nama: 'Nama', email: '', hp: 'WhatsApp', segmen: 'Marketing/Agen' },
  staf: { tabel: 'Pengguna', id: 'ID', nama: 'Nama', email: 'Email', hp: 'WhatsApp', segmen: 'Staf' }
};
function penerimaPengguna_(id) { var u = id ? DB.get('Pengguna', id) : null; return u ? { nama: u.Nama, hp: u.WhatsApp, email: u.Email } : {}; }
function waAktif_() { return setting_('NOTIF_WA_AKTIF', 'TIDAK') === 'YA' && !!prop_('FONNTE_TOKEN'); }
function emailAktif_() { return setting_('NOTIF_EMAIL_AKTIF', 'TIDAK') === 'YA'; }
function isiTemplate_(tpl, v) { return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? '' : String(v[k]); }); }
function matriksNotif_() {
  var simpan = settingJ_('NOTIF_MATRIKS', {}) || {}, out = {};
  Object.keys(NOTIF_EVENTS).forEach(function (k) {
    var d = NOTIF_EVENTS[k], s = simpan[k] || {};
    out[k] = { kode: k, label: d.label, wa: s.wa !== undefined ? !!s.wa : d.wa, email: s.email !== undefined ? !!s.email : d.email, subjek: s.subjek || d.subjek, pesan: s.pesan || d.pesan, subjekDefault: d.subjek, pesanDefault: d.pesan };
  });
  return out;
}

/* ---------------- antrean (satu-satunya pintu kirim otomatis) ---------------- */
var _NQ_WEB = [];
function kirimNotif_(event, penerima, vars, refId) { return kirimNotifBatch_(event, [{ penerima: penerima, vars: vars, refId: refId }]); }
function kirimNotifBatch_(event, daftar) {
  try {
    var waOn = waAktif_(), emOn = emailAktif_(); if (!waOn && !emOn) return 0;
    var m = matriksNotif_()[event]; if (!m || (!m.wa && !m.email)) return 0;
    var dasar = { institusi: setting_('PERUSAHAAN', 'Alfi Kheir Property'), link: setting_('APP_URL', '') }, n = 0;
    daftar.forEach(function (d) {
      var p = d.penerima || {}, v = Object.assign({}, dasar, { nama: p.nama || 'Bapak/Ibu' }, d.vars || {});
      if (waOn && m.wa && hpValid_(p.hp)) { _NQ_WEB.push(barisAntrian_('WA', hp62_(p.hp), p.nama, '', isiTemplate_(m.pesan, v), event, d.refId, '')); n++; }
      if (emOn && m.email && emailValid_(p.email)) { _NQ_WEB.push(barisAntrian_('EMAIL', String(p.email).trim(), p.nama, isiTemplate_(m.subjek, v), isiTemplate_(m.pesan, v), event, d.refId, '')); n++; }
    });
    return n;
  } catch (e) { try { console.error('kirimNotif_ (tidak fatal): ' + e.message); } catch (x) { } return 0; }
}
function barisAntrian_(kanal, tujuan, nama, subjek, pesan, event, refId, blastId) {
  return { Kanal: kanal, Tujuan: tujuan, NamaPenerima: nama || '', Subjek: subjek || '', Pesan: pesan, Event: event || '', RefID: refId || '', BlastID: blastId || '', Status: 'Antri', Percobaan: 0, Respon: '', DibuatPada: nowIso_(), DikirimPada: '' };
}
function simpanAntrianWeb_() {
  if (!_NQ_WEB.length) return;
  try { DB.insert('AntrianNotif', _NQ_WEB); setProp_('ANTRIAN_ADA', '1'); } catch (e) { try { console.error('Antrean gagal disimpan: ' + e.message); } catch (x) { } }
  _NQ_WEB = [];
}

/* ---------------- Fonnte ---------------- */
function fonnte_(path, payload) {
  var token = prop_('FONNTE_TOKEN'); if (!token) return { status: false, reason: 'Token Fonnte belum diisi.' };
  try {
    var r = UrlFetchApp.fetch(FONNTE_API + path, { method: 'post', headers: { Authorization: token }, payload: payload || {}, muteHttpExceptions: true });
    try { return JSON.parse(r.getContentText()); } catch (e) { return { status: false, reason: r.getContentText().substring(0, 120) }; }
  } catch (e2) { return { status: false, reason: 'Koneksi Fonnte gagal: ' + e2.message }; }
}
function fonnteKirimBanyak_(pesan, jeda) {
  if (!pesan.length) return [];
  var data = pesan.map(function (m) { return { target: m.target, message: m.message, delay: String(jeda || '2'), countryCode: '62' }; });
  var res = fonnte_('/send', { data: JSON.stringify(data) });
  if (res && res.status) return pesan.map(function (m, i) { return { ok: true, respon: 'OK ' + ([].concat(res.id || [])[i] || '') }; });
  var token = prop_('FONNTE_TOKEN');
  var resps = UrlFetchApp.fetchAll(pesan.map(function (m) { return { url: FONNTE_API + '/send', method: 'post', headers: { Authorization: token }, payload: { target: m.target, message: m.message, countryCode: '62' }, muteHttpExceptions: true }; }));
  return resps.map(function (r) { try { var j = JSON.parse(r.getContentText()); return { ok: !!j.status, respon: j.status ? 'OK' : (j.reason || 'Ditolak') }; } catch (e) { return { ok: false, respon: 'HTTP ' + r.getResponseCode() }; } });
}
function htmlEmail_(subjek, pesan) {
  var w = identitas_().tema.warna, isi = String(pesan).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  return '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #E6E6E7;border-radius:12px;overflow:hidden"><div style="background:linear-gradient(135deg,' + w.gradA + ',' + w.gradB + ');color:#fff;padding:16px 20px;font-weight:bold">' + String(subjek).replace(/</g, '&lt;') + '</div><div style="padding:18px 20px;font-size:14px;line-height:1.6;color:#16181D">' + isi + '</div><div style="padding:10px 20px;background:#F7F7F7;color:#6B7280;font-size:11px">' + setting_('PERUSAHAAN', 'Alfi Kheir Property') + '</div></div>';
}

/* ---------------- prosesor antrean (target trigger — tanpa garis bawah) ---------------- */
function prosesAntrianNotif(opsi) {
  opsi = opsi || {};
  if (!opsi.paksa && prop_('ANTRIAN_ADA') !== '1') { if (waktunyaDeteksiWA_() && ambilKunci_(5000)) { try { deteksiWAOtomatis_(); } catch (e) { } finally { lepasKunci_(); } } return { info: 'antrean kosong' }; }
  if (!ambilKunci_(8000)) return { info: 'prosesor sedang berjalan' };
  var hasil = { wa: 0, email: 0, gagal: 0 };
  try {
    var sh = DB.sheet('AntrianNotif'), s = DB.meta('AntrianNotif'), lr = sh.getLastRow(), mulai = Math.max(2, Number(prop_('ANTRIAN_MULAI', '2')));
    if (lr < mulai) { setProp_('ANTRIAN_ADA', '0'); return hasil; }
    var vals = sh.getRange(mulai, 1, lr - mulai + 1, s._k.length).getValues(), iS = s._k.indexOf('Status'), iK = s._k.indexOf('Kanal'), iB = s._k.indexOf('BlastID');
    var blast = indeks_(DB.where('BlastWA', function (b) { return b.Status === 'Berjalan'; }), 'BlastID'), perBlast = {}, waEvt = [], email = [], sisaMail = 40;
    try { sisaMail = Math.min(40, MailApp.getRemainingDailyQuota()); } catch (e) { }
    vals.forEach(function (r, i) {
      if (r[iS] !== 'Antri') return;
      var b = r[iB];
      if (b) { if (opsi.blastId && b !== opsi.blastId) return; var bl = blast[b]; if (!bl) return; perBlast[b] = perBlast[b] || []; if (perBlast[b].length < (bl.UkuranBatch || 20)) perBlast[b].push(i); return; }
      if (opsi.hanyaBlast) return;
      if (r[iK] === 'WA' && waEvt.length < 30) waEvt.push(i); else if (r[iK] === 'EMAIL' && email.length < sisaMail) email.push(i);
    });
    var obj = function (i) { var o = {}; s._k.forEach(function (k, j) { o[k] = vals[i][j]; }); return o; }, tandai = function (i, ok, respon) {
      var iP = s._k.indexOf('Percobaan'), iR = s._k.indexOf('Respon'), iD = s._k.indexOf('DikirimPada'), p = Number(vals[i][iP] || 0) + 1;
      vals[i][iP] = String(p); vals[i][iR] = String(respon || '').slice(0, 200);
      if (ok) { vals[i][iS] = 'Terkirim'; vals[i][iD] = nowIso_(); } else if (p >= 3) vals[i][iS] = 'Gagal';
    };
    var semuaWa = waEvt.slice(), jedaPer = {};
    Object.keys(perBlast).forEach(function (b) { semuaWa = semuaWa.concat(perBlast[b]); jedaPer[b] = blast[b].JedaDetik || setting_('WA_JEDA_DETIK', '5'); });
    if (semuaWa.length && prop_('FONNTE_TOKEN')) {
      var grupJeda = {}; semuaWa.forEach(function (i) { var b = vals[i][iB], j = b ? jedaPer[b] : '2'; (grupJeda[j] = grupJeda[j] || []).push(i); });
      Object.keys(grupJeda).forEach(function (j) {
        var idx = grupJeda[j], res = fonnteKirimBanyak_(idx.map(function (i) { var o = obj(i); return { target: o.Tujuan, message: o.Pesan }; }), j);
        idx.forEach(function (i, k) { tandai(i, res[k] && res[k].ok, res[k] && res[k].respon); if (res[k] && res[k].ok) hasil.wa++; else hasil.gagal++; });
      });
    }
    email.forEach(function (i) {
      var o = obj(i);
      try { MailApp.sendEmail({ to: o.Tujuan, subject: o.Subjek, body: o.Pesan.replace(/\*/g, ''), htmlBody: htmlEmail_(o.Subjek, o.Pesan), name: setting_('PERUSAHAAN', 'Alfi Kheir Property') }); tandai(i, true, 'OK'); hasil.email++; }
      catch (e) { tandai(i, false, e.message); hasil.gagal++; }
    });
    var tersentuh = semuaWa.concat(email);
    if (tersentuh.length) {
      var a = Math.min.apply(null, tersentuh), b2 = Math.max.apply(null, tersentuh);
      sh.getRange(mulai + a, 1, b2 - a + 1, s._k.length).setValues(vals.slice(a, b2 + 1).map(function (r) { return r.map(function (v) { return v instanceof Date ? v.toISOString() : String(v === null || v === undefined ? '' : v); }); }));
      bump_('t_AntrianNotif');
    }
    // statistik blast
    Object.keys(perBlast).forEach(function (bid) {
      var bl = blast[bid], ter = 0, gag = 0, sisa = 0;
      vals.forEach(function (r) { if (r[iB] === bid) { if (r[iS] === 'Terkirim') ter++; else if (r[iS] === 'Gagal') gag++; else if (r[iS] === 'Antri') sisa++; } });
      var dulu = DB.get('BlastWA', bid), totTer = dulu.Terkirim, totGag = dulu.Gagal;
      perBlast[bid].forEach(function (i) { if (vals[i][iS] === 'Terkirim') totTer++; else if (vals[i][iS] === 'Gagal') totGag++; });
      DB.update('BlastWA', bid, { Terkirim: totTer, Gagal: totGag, Status: sisa ? 'Berjalan' : 'Selesai', SelesaiPada: sisa ? '' : nowIso_() });
    });
    crmCatatKirim_(tersentuh.filter(function (i) { return vals[i][iS] === 'Terkirim'; }).map(function (i) { return vals[i][s._k.indexOf('Tujuan')]; }));
    var pertama = -1; for (var q = 0; q < vals.length; q++) if (vals[q][iS] === 'Antri') { pertama = q; break; }
    if (pertama < 0) setProps_({ ANTRIAN_MULAI: String(lr + 1), ANTRIAN_ADA: '0' }); else setProp_('ANTRIAN_MULAI', String(mulai + pertama));
  } finally { lepasKunci_(); }
  return hasil;
}

/* ---------------- konfigurasi ---------------- */
function apiNotifConfig_() {
  var trig = []; try { trig = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); }); } catch (e) { }
  var kuota = 0; try { kuota = MailApp.getRemainingDailyQuota(); } catch (e2) { }
  return ok_({ waAktif: setting_('NOTIF_WA_AKTIF', 'TIDAK') === 'YA', emailAktif: emailAktif_(), tokenAda: !!prop_('FONNTE_TOKEN'), token: samarkan_(prop_('FONNTE_TOKEN')), batchDefault: Number(setting_('WA_BATCH_DEFAULT', '20')), jeda: setting_('WA_JEDA_DETIK', '5'), deteksiOtomatis: setting_('WA_DETEKSI_OTOMATIS', 'YA') === 'YA', namaPengirim: setting_('PERUSAHAAN', ''), appUrl: setting_('APP_URL', ''), matriks: matriksNotif_(), kuotaEmail: kuota, trigger: trig.indexOf('pemicuMenit') > -1 });
}
function apiNotifConfigSave_(ctx, d) {
  if (d.token === '__HAPUS__') delProp_('FONNTE_TOKEN');
  else if (str_(d.token)) { if (String(d.token).length > 200) throw galat_('Token terlalu panjang.', 'VALIDATION'); setProp_('FONNTE_TOKEN', str_(d.token)); }
  if (d.waAktif === true && !prop_('FONNTE_TOKEN')) throw galat_('Isi token Fonnte sebelum mengaktifkan WhatsApp.', 'VALIDATION', { token: 'Token wajib.' });
  if (d.waAktif !== undefined) setSetting_(ctx, 'NOTIF_WA_AKTIF', d.waAktif ? 'YA' : 'TIDAK', 'NOTIF');
  if (d.emailAktif !== undefined) setSetting_(ctx, 'NOTIF_EMAIL_AKTIF', d.emailAktif ? 'YA' : 'TIDAK', 'NOTIF');
  if (d.batchDefault !== undefined) { if ([10, 20, 50].indexOf(Number(d.batchDefault)) === -1) throw galat_('Ukuran batch harus 10, 20, atau 50.', 'VALIDATION'); setSetting_(ctx, 'WA_BATCH_DEFAULT', String(d.batchDefault), 'NOTIF'); }
  if (d.jeda !== undefined) { if (!/^\d{1,3}(-\d{1,3})?$/.test(String(d.jeda))) throw galat_('Jeda tidak valid (contoh 5 atau 3-8).', 'VALIDATION'); setSetting_(ctx, 'WA_JEDA_DETIK', String(d.jeda), 'NOTIF'); }
  if (d.deteksiOtomatis !== undefined) setSetting_(ctx, 'WA_DETEKSI_OTOMATIS', d.deteksiOtomatis ? 'YA' : 'TIDAK', 'NOTIF');
  if (d.appUrl !== undefined) setSetting_(ctx, 'APP_URL', str_(d.appUrl), 'UMUM');
  if (d.matriks) {
    var simpan = {};
    Object.keys(d.matriks).forEach(function (k) { if (!NOTIF_EVENTS[k]) return; var m = d.matriks[k], def = NOTIF_EVENTS[k], o = {};
      if (!!m.wa !== def.wa) o.wa = !!m.wa; if (!!m.email !== def.email) o.email = !!m.email;
      if (m.pesan && m.pesan !== def.pesan) o.pesan = String(m.pesan).slice(0, 2000); if (m.subjek && m.subjek !== def.subjek) o.subjek = String(m.subjek).slice(0, 200);
      if (Object.keys(o).length) simpan[k] = o; });
    setSetting_(ctx, 'NOTIF_MATRIKS', simpan, 'NOTIF');
  }
  pasangTrigger_();
  audit_(ctx, 'NOTIF_KONFIG', 'Pengaturan', 'NOTIF', null, { waAktif: d.waAktif, emailAktif: d.emailAktif, token: d.token ? (d.token === '__HAPUS__' ? 'dihapus' : 'diperbarui') : 'tetap' });
  return apiNotifConfig_();
}
function apiWaDevice_() { var r = fonnte_('/device', {}); if (!r || r.status === false) throw galat_(r && r.reason || 'Gagal membaca perangkat.', 'FONNTE'); return ok_({ nomor: r.device, status: r.device_status, paket: r.package, kuota: r.quota, kedaluwarsa: r.expired }); }
function apiWaTest_(ctx, d) { if (!hpValid_(d.nomor)) throw galat_('Nomor tidak valid.', 'VALIDATION'); var r = fonnte_('/send', { target: hp62_(d.nomor), message: 'Tes WhatsApp dari ' + setting_('APP_NAMA', 'Alfi Kheir Property') + ' ✅', countryCode: '62' }); if (!r || !r.status) throw galat_('Gagal: ' + (r && r.reason || '-'), 'FONNTE'); return ok_(null, 'Pesan tes terkirim.'); }
function apiEmailTest_(ctx, d) { if (!emailValid_(d.email)) throw galat_('Email tidak valid.', 'VALIDATION'); MailApp.sendEmail({ to: d.email, subject: 'Tes email ' + setting_('APP_NAMA', 'Alfi Kheir Property'), body: 'Email tes berhasil.', htmlBody: htmlEmail_('Tes email', 'Email tes dari aplikasi berhasil terkirim ✅'), name: setting_('PERUSAHAAN', 'Alfi Kheir Property') }); return ok_(null, 'Email tes terkirim.'); }
function apiNotifQueue_(ctx, d) {
  var rows = DB.tail('AntrianNotif', 3000);
  var rk = { antri: 0, terkirim: 0, gagal: 0, batal: 0 }; rows.forEach(function (r) { var k = String(r.Status).toLowerCase(); if (rk[k] !== undefined) rk[k]++; });
  rows = rows.filter(function (r) { return (!d.status || r.Status === d.status) && (!d.kanal || r.Kanal === d.kanal) && (!d.blastId || r.BlastID === d.blastId); });
  return ok_({ baris: rows.slice(-300).reverse().map(function (r) { return { id: r.AntrianID, kanal: r.Kanal, tujuan: r.Tujuan, nama: r.NamaPenerima, event: r.Event, pesan: String(r.Pesan).slice(0, 140), status: r.Status, respon: r.Respon, dibuat: r.DibuatPada, dikirim: r.DikirimPada }; }), ringkas: rk });
}
function apiNotifRetry_(ctx, d) {
  var rows = DB.tail('AntrianNotif', 5000).filter(function (r) { return r.Status === 'Gagal' && (!d.ids || d.ids.indexOf(r.AntrianID) > -1); });
  if (rows.length) { DB.updateMany('AntrianNotif', rows.map(function (r) { return { AntrianID: r.AntrianID, Status: 'Antri', Percobaan: 0 }; })); setProps_({ ANTRIAN_ADA: '1', ANTRIAN_MULAI: '2' }); }
  return ok_({ jumlah: rows.length }, rows.length + ' pesan diantrekan ulang.');
}
function apiNotifProcessNow_() { return ok_(prosesAntrianNotif({ paksa: true }), 'Antrean diproses.'); }

/* ---------------- deteksi nomor WA ---------------- */
function apiWaValidate_(ctx, d) {
  var nomor = []; (d.nomor || []).forEach(function (n) { var x = hp08_(n); if (hpValid_(x) && nomor.indexOf(x) === -1) nomor.push(x); });
  nomor = nomor.slice(0, 50); if (!nomor.length) return ok_({ hasil: {} });
  var r = fonnte_('/validate', { target: nomor.map(hp62_).join(','), countryCode: '62' });
  if (!r || r.status === false) throw galat_(r && r.reason ? 'Fonnte: ' + r.reason + ' (fitur validasi bergantung paket Fonnte).' : 'Validasi nomor gagal.', 'FONNTE');
  var peta = {}; (r.registered || []).forEach(function (x) { peta[hp08_(x)] = 'Terdaftar'; }); (r.not_registered || []).forEach(function (x) { peta[hp08_(x)] = 'Tidak Terdaftar'; });
  var waktu = nowIso_(), ubah = DB.where('CRM_Kontak', function (k) { return peta[hp08_(k.NoWA)]; }).map(function (k) { return { KontakID: k.KontakID, StatusWA: peta[hp08_(k.NoWA)], CekWAAt: waktu }; });
  if (ubah.length) DB.updateMany('CRM_Kontak', ubah);
  return { success: true, data: { hasil: peta }, _tanpaAudit: true };
}
function waktunyaDeteksiWA_() { return Date.now() - Number(prop_('DETEKSI_WA_TERAKHIR', '0')) >= 10 * 60000 && setting_('WA_DETEKSI_OTOMATIS', 'YA') === 'YA' && waAktif_(); }
function deteksiWAOtomatis_() {
  if (!waktunyaDeteksiWA_()) return;
  setProp_('DETEKSI_WA_TERAKHIR', String(Date.now()));
  var calon = DB.where('CRM_Kontak', function (k) { return !k.StatusWA && hpValid_(k.NoWA); }).slice(0, 50);
  if (calon.length) apiWaValidate_({}, { nomor: calon.map(function (k) { return k.NoWA; }) });
}

/* ---------------- blast per batch ---------------- */
function apiWaAudience_(ctx, d) {
  var rows = [];
  if (d.sumber === 'manual') {
    String(d.teks || '').split(/\n/).forEach(function (b) { var p = b.split('|'); if (str_(p[0])) rows.push({ id: '', nama: str_(p[1]) || 'Bapak/Ibu', hp: hp08_(p[0]), statusWA: '', optOut: false }); });
  } else {
    DB.where('CRM_Kontak', function (k) { return (!d.segmen || k.Segmen === d.segmen) && (!d.tag || String(k.Tag).split(',').map(function (x) { return x.trim(); }).indexOf(d.tag) > -1) && (!d.statusWA || k.StatusWA === d.statusWA) && String(k.Tag).indexOf('merged→') === -1; })
      .forEach(function (k) { var info = k.Info || {}; if (d.proyekId && info.ProyekID !== d.proyekId) return; if (d.status && String(info.Status) !== String(d.status)) return; rows.push({ id: k.KontakID, nama: k.Nama, hp: hp08_(k.NoWA), statusWA: k.StatusWA, optOut: k.OptOut === 'YA', unit: info.Unit || '' }); });
  }
  var lihat = {}, rk = { total: rows.length, valid: 0, tidakValid: 0, ganda: 0, terdaftarWA: 0, tidakTerdaftarWA: 0, optOut: 0 };
  rows.forEach(function (r) { r.valid = hpValid_(r.hp); r.ganda = !!lihat[r.hp]; if (r.valid) lihat[r.hp] = 1; if (r.valid && !r.ganda) rk.valid++; else if (!r.valid) rk.tidakValid++; else rk.ganda++; if (r.statusWA === 'Terdaftar') rk.terdaftarWA++; if (r.statusWA === 'Tidak Terdaftar') rk.tidakTerdaftarWA++; if (r.optOut) rk.optOut++; });
  return ok_({ rows: rows.slice(0, 5000), ringkas: rk });
}
function apiWaBlastCreate_(ctx, d) {
  if (!waAktif_()) throw galat_('WhatsApp belum aktif. Isi token Fonnte & nyalakan saklar di Konfigurasi.', 'VALIDATION');
  var uk = Number(d.ukuranBatch); if ([10, 20, 50].indexOf(uk) === -1) throw galat_('Ukuran batch harus 10, 20, atau 50.', 'VALIDATION');
  if (!str_(d.pesan)) throw galat_('Isi pesan wajib.', 'VALIDATION', { pesan: 'Pesan wajib.' });
  var jeda = str_(d.jeda) || setting_('WA_JEDA_DETIK', '5'); if (!/^\d{1,3}(-\d{1,3})?$/.test(jeda)) throw galat_('Jeda tidak valid.', 'VALIDATION');
  var opt = {}; DB.where('CRM_Kontak', function (k) { return k.OptOut === 'YA'; }).forEach(function (k) { opt[hp08_(k.NoWA)] = 1; });
  var lihat = {}, list = (d.penerima || []).filter(function (p) { var h = hp08_(p.hp); if (!hpValid_(h) || lihat[h] || opt[h]) return false; lihat[h] = 1; return true; }).slice(0, 5000);
  if (!list.length) throw galat_('Tidak ada penerima valid.', 'VALIDATION');
  var b = DB.insert('BlastWA', { Judul: str_(d.judul) || 'Blast ' + hariIni_(), Pesan: str_(d.pesan), Sasaran: str_(d.sasaran), Total: list.length, Terkirim: 0, Gagal: 0, UkuranBatch: uk, JedaDetik: jeda, Status: 'Berjalan', DibuatOleh: ctx.user.Nama, Tanggal: nowIso_() });
  var dasar = { institusi: setting_('PERUSAHAAN', ''), link: setting_('APP_URL', '') };
  DB.insert('AntrianNotif', list.map(function (p) { return barisAntrian_('WA', hp62_(p.hp), p.nama, '', isiTemplate_(d.pesan, Object.assign({}, dasar, p, { nama: p.nama || 'Bapak/Ibu' })), 'BLAST', p.id || '', b.BlastID); }));
  setProp_('ANTRIAN_ADA', '1');
  audit_(ctx, 'WA_BLAST', 'BlastWA', b.BlastID, null, { judul: b.Judul, total: list.length, batch: uk });
  return ok_({ blastId: b.BlastID, total: list.length }, 'Blast dimulai: ' + list.length + ' penerima, ' + Math.ceil(list.length / uk) + ' batch.');
}
function apiWaBlastList_() { return ok_(DB.all('BlastWA').slice(-100).reverse().map(function (b) { var s = b.Total - b.Terkirim - b.Gagal; return Object.assign({}, b, { sisa: Math.max(0, s), persen: b.Total ? Math.round((b.Terkirim + b.Gagal) * 100 / b.Total) : 0 }); })); }
function apiWaBlastProcess_(ctx, d) { prosesAntrianNotif({ paksa: true, blastId: d.blastId, hanyaBlast: true }); DB.lupakan('BlastWA'); var b = DB.get('BlastWA', d.blastId); return ok_(b); }
function apiWaBlastStop_(ctx, d) {
  var rows = DB.tail('AntrianNotif', 6000).filter(function (r) { return r.BlastID === d.blastId && r.Status === 'Antri'; });
  if (rows.length) DB.updateMany('AntrianNotif', rows.map(function (r) { return { AntrianID: r.AntrianID, Status: 'Batal' }; }));
  DB.update('BlastWA', d.blastId, { Status: 'Dihentikan', SelesaiPada: nowIso_() });
  return ok_(null, 'Blast dihentikan. ' + rows.length + ' pesan dibatalkan.');
}

/* ---------------- CRM KONTAK ---------------- */
function infoKontakKonsumen_(k) {
  var t = trxUtama_(DB.where('Transaksi_Unit', function (x) { return x.KonsumenID === k.ID; })), u = t && t.UnitKode ? DB.get('Unit', t.UnitKode) : null;
  return { NoReg: k.NoReg, Status: t ? t.StatusNo : '', Unit: t ? t.UnitKode : '', ProyekID: u ? u.ProyekID : '', Marketing: k.MarketingID, Jalur: t ? t.Jalur : '' };
}
function crmUpsertKonsumen_(k) {
  try {
    var ada = DB.one('CRM_Kontak', function (c) { return c.Sumber === 'konsumen' && c.RefID === k.ID; });
    var o = { Nama: k.Nama, NoWA: hp08_(k.WhatsApp), Segmen: 'Konsumen', Sumber: 'konsumen', RefID: k.ID, Info: infoKontakKonsumen_(k), DiperbaruiPada: nowIso_() };
    if (ada) { if (hp08_(ada.NoWA) !== o.NoWA) { o.StatusWA = ''; o.CekWAAt = ''; } DB.update('CRM_Kontak', ada.KontakID, o); }
    else DB.insert('CRM_Kontak', Object.assign({ Email: '', Tag: '', StatusWA: '', EmailValid: '', OptOut: 'TIDAK', Catatan: '', JumlahPesan: 0, TerakhirDihubungi: '', DibuatPada: nowIso_() }, o));
  } catch (e) { }
}
function apiCrmSync_(ctx) {
  if (!isDirektur_(ctx) && !boleh_(ctx, 'crm.lihat')) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var lama = DB.all('CRM_Kontak'), idx = {}, baru = [], ubah = [], now = nowIso_();
  lama.forEach(function (k, i) { idx[k.Sumber + ':' + k.RefID] = i; });
  Object.keys(SUMBER_KONTAK).forEach(function (kode) {
    var s = SUMBER_KONTAK[kode];
    DB.all(s.tabel).filter(function (r) { return r.Arsip !== 'YA' && r.Aktif !== 'TIDAK'; }).forEach(function (r) {
      var hp = hp08_(r[s.hp]), email = s.email ? str_(r[s.email]).toLowerCase() : '';
      if (!r[s.nama] && !hp) return;
      var info = kode === 'konsumen' ? infoKontakKonsumen_(r) : kode === 'staf' ? { Peran: r.Peran } : kode === 'marketing' ? { Tipe: r.Tipe } : { KonsumenID: r.KonsumenID };
      var data = { Nama: r[s.nama], Email: email, NoWA: hp, Segmen: s.segmen, Sumber: kode, RefID: r[s.id], EmailValid: email ? (emailValid_(email) ? 'YA' : 'TIDAK') : '', Info: info, DiperbaruiPada: now };
      var k = kode + ':' + r[s.id];
      if (idx[k] === undefined) baru.push(Object.assign({ Tag: '', StatusWA: '', CekWAAt: '', OptOut: 'TIDAK', Catatan: '', JumlahPesan: 0, TerakhirDihubungi: '', DibuatPada: now }, data));
      else { var l = lama[idx[k]]; if (['Nama', 'Email', 'NoWA'].some(function (f) { return String(l[f]) !== String(data[f]); }) || JSON.stringify(l.Info) !== JSON.stringify(info)) { if (hp08_(l.NoWA) !== hp) { data.StatusWA = ''; data.CekWAAt = ''; } data.KontakID = l.KontakID; ubah.push(data); } }
    });
  });
  if (baru.length) DB.insert('CRM_Kontak', baru); if (ubah.length) DB.updateMany('CRM_Kontak', ubah);
  setProp_('CRM_SYNC_TERAKHIR', String(Date.now()));
  return ok_({ ditambah: baru.length, diperbarui: ubah.length, total: lama.length + baru.length }, 'Sinkron CRM: +' + baru.length + ' baru, ' + ubah.length + ' diperbarui.');
}
function kontakTerlihat_(ctx) {
  var semua = DB.all('CRM_Kontak').filter(function (k) { return String(k.Tag).indexOf('merged→') === -1; });
  if (isDirektur_(ctx)) return semua;
  if (!boleh_(ctx, 'crm.lihat')) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  return semua.filter(function (k) { return k.Sumber !== 'staf'; });
}
function duplikatKontak_(semua) { var hp = {}, em = {}; semua.forEach(function (k) { if (k.NoWA) hp[k.NoWA] = (hp[k.NoWA] || 0) + 1; if (k.Email) em[k.Email] = (em[k.Email] || 0) + 1; }); return function (k) { return (k.NoWA && hp[k.NoWA] > 1) || (k.Email && em[k.Email] > 1); }; }
function apiCrmStats_(ctx) {
  var s = kontakTerlihat_(ctx), dup = duplikatKontak_(s), seg = {}, minggu = tambahHari_(hariIni_(), -7), bln = tambahHari_(hariIni_(), -30);
  s.forEach(function (k) { seg[k.Segmen] = (seg[k.Segmen] || 0) + 1; });
  return ok_({ total: s.length, waValid: s.filter(function (k) { return hpValid_(k.NoWA); }).length, terdaftarWA: s.filter(function (k) { return k.StatusWA === 'Terdaftar'; }).length, emailValid: s.filter(function (k) { return k.EmailValid === 'YA'; }).length,
    belumCek: s.filter(function (k) { return !k.StatusWA && hpValid_(k.NoWA); }).length, optOut: s.filter(function (k) { return k.OptOut === 'YA'; }).length, duplikat: s.filter(dup).length,
    takTerjangkau: s.filter(function (k) { return !hpValid_(k.NoWA) && k.EmailValid !== 'YA'; }).length, baru7: s.filter(function (k) { return String(k.DibuatPada).slice(0, 10) >= minggu; }).length,
    dihubungi30: s.filter(function (k) { return String(k.TerakhirDihubungi).slice(0, 10) >= bln; }).length, segmen: seg, sinkron: Number(prop_('CRM_SYNC_TERAKHIR', '0')) });
}
function apiCrmList_(ctx, d) {
  var s = kontakTerlihat_(ctx), dup = duplikatKontak_(s), q = str_(d.cari).toLowerCase();
  var rows = s.filter(function (k) {
    if (q && (k.Nama + ' ' + k.NoWA + ' ' + k.Email).toLowerCase().indexOf(q) === -1) return false;
    if (d.segmen && k.Segmen !== d.segmen) return false; if (d.tag && String(k.Tag).split(',').map(function (x) { return x.trim(); }).indexOf(d.tag) === -1) return false;
    if (d.statusWA === 'BELUM' ? !!k.StatusWA : d.statusWA && k.StatusWA !== d.statusWA) return false;
    if (d.optOut && k.OptOut !== 'YA') return false; if (d.duplikat && !dup(k)) return false;
    if (d.emailValid && k.EmailValid !== 'YA') return false; return true;
  });
  var per = Math.min(Number(d.per) || 50, 200), hal = Math.max(1, Number(d.halaman) || 1), tags = {};
  s.forEach(function (k) { String(k.Tag).split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (t) { tags[t] = 1; }); });
  return ok_({ rows: rows.slice((hal - 1) * per, hal * per).map(function (k) { return Object.assign({}, k, { duplikat: dup(k), waValid: hpValid_(k.NoWA) }); }), total: rows.length, halaman: hal, per: per, tags: Object.keys(tags) });
}
function apiCrmDetail_(ctx, d) {
  var k = DB.get('CRM_Kontak', d.kontakId); if (!k) throw galat_('Kontak tidak ditemukan.', 'NOT_FOUND'); kontakTerlihat_(ctx);
  var wa = hp62_(k.NoWA), pesan = DB.tail('AntrianNotif', 3000).filter(function (r) { return r.Tujuan === wa || (k.Email && r.Tujuan === k.Email); }).slice(-50).reverse();
  var inter = DB.where('CRM_Interaksi', function (i) { return i.KontakID === k.KontakID; }).slice().reverse();
  var link = k.Sumber === 'konsumen' ? 'konsumen/' + k.RefID : '';
  return ok_({ kontak: k, interaksi: inter, pesan: pesan.map(function (r) { return { waktu: r.DikirimPada || r.DibuatPada, kanal: r.Kanal, event: r.Event, pesan: String(r.Pesan).slice(0, 200), status: r.Status }; }), link: link });
}
function apiCrmSave_(ctx, d) {
  var k = DB.get('CRM_Kontak', d.kontakId); if (!k) throw galat_('Kontak tidak ditemukan.', 'NOT_FOUND'); kontakTerlihat_(ctx);
  var o = {}; if (d.tag !== undefined) o.Tag = (d.tag || []).join ? d.tag.join(', ') : str_(d.tag); if (d.catatan !== undefined) o.Catatan = str_(d.catatan); if (d.optOut !== undefined) o.OptOut = d.optOut ? 'YA' : 'TIDAK';
  if (k.Sumber === 'manual') { if (d.nama) o.Nama = str_(d.nama); if (d.noWA) o.NoWA = hp08_(d.noWA); if (d.email !== undefined) o.Email = str_(d.email).toLowerCase(); }
  o.DiperbaruiPada = nowIso_(); DB.update('CRM_Kontak', k.KontakID, o);
  audit_(ctx, 'CRM_SIMPAN', 'CRM_Kontak', k.KontakID, pilih_(k, Object.keys(o)), o);
  return ok_(null, 'Kontak diperbarui.');
}
function apiCrmBulk_(ctx, d) {
  kontakTerlihat_(ctx);
  var ids = d.ids || [], rows = ids.map(function (id) { return DB.get('CRM_Kontak', id); }).filter(Boolean), patch = [];
  if (d.aksi === 'deteksiWA') return apiWaValidate_(ctx, { nomor: rows.map(function (k) { return k.NoWA; }) });
  rows.forEach(function (k) {
    var p = { KontakID: k.KontakID, DiperbaruiPada: nowIso_() }, tags = String(k.Tag).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (d.aksi === 'tag' && tags.indexOf(d.nilai) === -1) { tags.push(d.nilai); p.Tag = tags.join(', '); }
    if (d.aksi === 'untag') p.Tag = tags.filter(function (t) { return t !== d.nilai; }).join(', ');
    if (d.aksi === 'optout') p.OptOut = 'YA'; if (d.aksi === 'optin') p.OptOut = 'TIDAK';
    patch.push(p);
  });
  if (patch.length) DB.updateMany('CRM_Kontak', patch);
  audit_(ctx, 'CRM_MASSAL', 'CRM_Kontak', ids.length + ' kontak', null, { aksi: d.aksi, nilai: d.nilai });
  return ok_({ jumlah: patch.length }, patch.length + ' kontak diperbarui.');
}
function apiCrmInteraksi_(ctx, d) {
  var k = DB.get('CRM_Kontak', d.kontakId); if (!k) throw galat_('Kontak tidak ditemukan.', 'NOT_FOUND'); kontakTerlihat_(ctx);
  if (!str_(d.ringkasan)) throw galat_('Ringkasan wajib.', 'VALIDATION', { ringkasan: 'Wajib.' });
  DB.insert('CRM_Interaksi', { KontakID: k.KontakID, Kanal: str_(d.kanal) || 'Catatan', Arah: 'Keluar', Ringkasan: str_(d.ringkasan), Oleh: ctx.user.Nama, Tanggal: nowIso_() });
  DB.update('CRM_Kontak', k.KontakID, { TerakhirDihubungi: nowIso_() });
  return ok_(null, 'Interaksi dicatat.');
}
function apiCrmImport_(ctx, d) {
  var ada = {}; DB.all('CRM_Kontak').forEach(function (k) { if (k.NoWA) ada[k.NoWA] = 1; });
  var baru = []; (d.rows || []).slice(0, 3000).forEach(function (r) { var hp = hp08_(r.wa); if (!str_(r.nama) || !hpValid_(hp) || ada[hp]) return; ada[hp] = 1;
    baru.push({ Nama: str_(r.nama), Email: str_(r.email).toLowerCase(), NoWA: hp, Segmen: str_(r.segmen) || 'Prospek luar', Sumber: 'manual', RefID: hp, Tag: str_(r.tag), StatusWA: '', CekWAAt: '', EmailValid: r.email ? (emailValid_(r.email) ? 'YA' : 'TIDAK') : '', OptOut: 'TIDAK', Catatan: '', JumlahPesan: 0, TerakhirDihubungi: '', Info: {}, DibuatPada: nowIso_(), DiperbaruiPada: nowIso_() }); });
  if (baru.length) DB.insert('CRM_Kontak', baru);
  audit_(ctx, 'CRM_IMPOR', 'CRM_Kontak', '', null, { ditambah: baru.length });
  return ok_({ ditambah: baru.length }, baru.length + ' kontak diimpor.');
}
function apiCrmMerge_(ctx, d) {
  var u = DB.get('CRM_Kontak', d.utama); if (!u) throw galat_('Kontak utama tidak ditemukan.', 'NOT_FOUND');
  var tags = String(u.Tag).split(',').map(function (x) { return x.trim(); }).filter(Boolean), jml = u.JumlahPesan, cat = u.Catatan, patch = [];
  (d.gabung || []).forEach(function (id) { var g = DB.get('CRM_Kontak', id); if (!g || id === u.KontakID) return;
    String(g.Tag).split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (t) { if (tags.indexOf(t) === -1) tags.push(t); });
    jml += g.JumlahPesan; if (g.Catatan) cat += (cat ? '\n' : '') + g.Catatan; patch.push({ KontakID: g.KontakID, Tag: 'merged→' + u.KontakID }); });
  patch.push({ KontakID: u.KontakID, Tag: tags.join(', '), JumlahPesan: jml, Catatan: cat });
  DB.updateMany('CRM_Kontak', patch);
  audit_(ctx, 'CRM_GABUNG', 'CRM_Kontak', u.KontakID, null, { digabung: d.gabung });
  return ok_(null, 'Kontak digabungkan.');
}
function apiCrmExport_(ctx, d) {
  var rows = apiCrmList_(ctx, Object.assign({}, d, { per: 200000 })).data.rows;
  audit_(ctx, 'CRM_EKSPOR', 'CRM_Kontak', '', null, { jumlah: rows.length });
  var bytes = XlsxLib.buat({ lembar: [{ nama: 'Kontak', kop: [setting_('PERUSAHAAN', '') + ' — Ekspor CRM Kontak', 'Dibuat ' + jamWib_() + ' oleh ' + ctx.user.Nama + ' (data pribadi — jaga kerahasiaan)'], kolom: [{ judul: 'Nama', lebar: 26 }, { judul: 'WhatsApp', lebar: 16 }, { judul: 'Email', lebar: 26 }, { judul: 'Segmen', lebar: 14 }, { judul: 'Tag', lebar: 18 }, { judul: 'Status WA', lebar: 14 }, { judul: 'Opt-out', lebar: 8 }, { judul: 'Terakhir dihubungi', lebar: 18 }], baris: rows.map(function (k) { return [k.Nama, k.NoWA, k.Email, k.Segmen, k.Tag, k.StatusWA, k.OptOut, String(k.TerakhirDihubungi).slice(0, 10)]; }) }] });
  return ok_({ nama: 'CRM_Kontak_' + hariIni_() + '.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', b64: Utilities.base64Encode(bytes.map(function (b) { return b > 127 ? b - 256 : b; })) });
}
function crmCatatKirim_(tujuan) {
  if (!tujuan || !tujuan.length) return;
  var hit = {}; tujuan.forEach(function (t) { var k = String(t).indexOf('@') > -1 ? String(t).toLowerCase() : hp08_(t); hit[k] = (hit[k] || 0) + 1; });
  var patch = DB.where('CRM_Kontak', function (k) { return hit[hp08_(k.NoWA)] || (k.Email && hit[k.Email]); }).map(function (k) { return { KontakID: k.KontakID, JumlahPesan: k.JumlahPesan + (hit[hp08_(k.NoWA)] || hit[k.Email] || 0), TerakhirDihubungi: nowIso_() }; });
  if (patch.length) DB.updateMany('CRM_Kontak', patch);
}

;
/* ==== DocEngine.gs ==== */
/* =====================================================================
 * DocEngine.gs — Mesin dokumen resmi ber-QR (gas-doc-engine)
 * Template Google Docs ber-placeholder {{...}} → pindai → form otomatis →
 * persetujuan Direktur (konfirmasi PIN) → render salinan → PDF → hash
 * SHA-256 → kode verifikasi ber-HMAC → halaman verifikasi publik.
 * Template master tidak pernah disentuh (selalu makeCopy).
 * ===================================================================== */
var DE_SISTEM = ['NOMOR', 'TANGGAL', 'TAHUN', 'BULAN_ROMAWI', 'HARI', 'KOTA'];
var DE_INSTITUSI = ['INSTITUSI_NAMA', 'INSTITUSI_ALAMAT', 'INSTITUSI_TELEPON', 'NPWP_PERUSAHAAN'];
var DE_VERIF = ['QR', 'KODE_VERIFIKASI', 'URL_VERIFIKASI'];
var DE_GAMBAR = /^(QR|LOGO|TTD_\d+|STEMPEL_\d+|QR_\d+)$/;
var DE_OTOMATIS_TERBIT = ['NIK_KONSUMEN', 'ALAMAT_KONSUMEN'];   // diisi server saat terbit (data sensitif)
var DE_POLA = /\{\{\s*([#?\/]?)([A-Z0-9_]+)\s*((?:\|[^}]*)?)\}\}/g;

/* ---------------- definisi template bawaan (dipakai setup & pratinjau) ---------------- */
var DE_BAWAAN = {
  SPR: { nama: 'Surat Pesanan Rumah (SPR)', modul: 'KONSUMEN', format: '{URUT}/SPR/AKP/{BULAN_ROMAWI}/{TAHUN}', blok: [
    { t: 'kop' }, { t: 'judul', teks: 'SURAT PESANAN RUMAH (SPR)' }, { t: 'sub', teks: 'Nomor: {{NOMOR}}' },
    { t: 'p', teks: 'Yang bertanda tangan di bawah ini, selaku Pemesan:' },
    { t: 'tabel', baris: [['Nama lengkap', ': {{NAMA_KONSUMEN}}'], ['NIK', ': {{NIK_KONSUMEN}}'], ['Alamat', ': {{ALAMAT_KONSUMEN}}'], ['No. WhatsApp', ': {{WA_KONSUMEN}}'], ['Pekerjaan', ': {{PEKERJAAN|bawaan:-}}']] },
    { t: 'p', teks: 'dengan ini memesan satu unit rumah dari {{INSTITUSI_NAMA}} dengan rincian sebagai berikut:' },
    { t: 'tabel', baris: [['Proyek', ': {{PROYEK}}'], ['Kode unit', ': {{KODE_UNIT}}'], ['Tipe / luas tanah', ': {{TIPE_RUMAH}} / {{LUAS_TANAH}} m²'], ['Harga kesepakatan', ': {{HARGA_DEAL|rupiah}} ({{HARGA_DEAL|terbilang:rupiah}})'], ['Jalur pembayaran', ': {{JALUR_BAYAR}} {{BANK|bawaan:}}'], ['Booking fee', ': {{BOOKING_FEE|rupiah}}'], ['Uang muka', ': {{UANG_MUKA|rupiah}}']] },
    { t: 'p', teks: 'Ketentuan pemesanan:' },
    { t: 'p', teks: '1. Pemesanan sah setelah booking fee diterima dan diverifikasi bagian Keuangan.' },
    { t: 'p', teks: '2. Bila pemesanan dibatalkan oleh Pemesan, {{POTONGAN_BATAL}}% dari dana yang telah dibayarkan ditahan sebagai biaya administrasi, sisanya dikembalikan.' },
    { t: 'p', teks: '3. Harga kesepakatan terkunci setelah SP3K terbit. Ketentuan lain mengikuti perjanjian jual beli.' },
    { t: 'p', teks: 'Catatan: {{CATATAN|bawaan:-}}' },
    { t: 'ttd', kiri: ['Pemesan', '', '', '{{NAMA_KONSUMEN}}'], kanan: ['{{KOTA}}, {{TANGGAL}}', '{{JABATAN_1}}', '{{TTD_1}}', '{{NAMA_PEJABAT_1}}'] },
    { t: 'verif' }] },
  KUITANSI: { nama: 'Kuitansi Pembayaran', modul: 'KEUANGAN', format: 'KWT/{TAHUN}/{URUT}', blok: [
    { t: 'kop' }, { t: 'judul', teks: 'KUITANSI' }, { t: 'sub', teks: 'Nomor: {{NOMOR}}' },
    { t: 'tabel', baris: [['Telah terima dari', ': {{NAMA_KONSUMEN}}'], ['Uang sejumlah', ': {{NOMINAL|terbilang:rupiah}}'], ['Untuk pembayaran', ': {{UNTUK_PEMBAYARAN}}'], ['Kavling', ': {{KODE_UNIT}} — {{PROYEK}}'], ['No. transaksi', ': {{NOMOR_TRANSAKSI}} ({{TANGGAL_BAYAR|tanggal}})']] },
    { t: 'nominal', teks: '{{NOMINAL|rupiah}}' },
    { t: 'ttd', kiri: ['', '', '', ''], kanan: ['{{KOTA}}, {{TANGGAL}}', '{{JABATAN_1}}', '{{TTD_1}}', '{{NAMA_PEJABAT_1}}'] },
    { t: 'verif' }] },
  BAST: { nama: 'Berita Acara Serah Terima Rumah (BAST)', modul: 'KONSUMEN', format: '{URUT}/BAST/AKP/{BULAN_ROMAWI}/{TAHUN}', blok: [
    { t: 'kop' }, { t: 'judul', teks: 'BERITA ACARA SERAH TERIMA RUMAH' }, { t: 'sub', teks: 'Nomor: {{NOMOR}}' },
    { t: 'p', teks: 'Pada hari ini {{HARI}}, tanggal {{TANGGAL}}, yang bertanda tangan di bawah ini:' },
    { t: 'tabel', baris: [['PIHAK PERTAMA', ': {{NAMA_PEJABAT_1}}, {{JABATAN_1}} {{INSTITUSI_NAMA}}'], ['PIHAK KEDUA', ': {{NAMA_KONSUMEN}}, NIK {{NIK_KONSUMEN}}'], ['Alamat Pihak Kedua', ': {{ALAMAT_KONSUMEN}}']] },
    { t: 'p', teks: 'PIHAK PERTAMA menyerahkan kepada PIHAK KEDUA satu unit rumah beserta kunci dan kelengkapannya, dalam keadaan baik dan telah lolos pemeriksaan mutu (QC), dengan rincian:' },
    { t: 'tabel', baris: [['Proyek', ': {{PROYEK}}'], ['Kode unit', ': {{KODE_UNIT}}'], ['Tipe / LT / LB', ': {{TIPE_RUMAH}} / {{LUAS_TANAH}} m² / {{LUAS_BANGUNAN}} m²'], ['Pembayaran', ': {{JALUR_BAYAR}} {{BANK|bawaan:}}'], ['Tanggal akad', ': {{TANGGAL_AKAD|bawaan:-}}'], ['Hasil QC', ': {{HASIL_QC}}']] },
    { t: 'p', teks: 'Kelengkapan yang diserahkan:' },
    { t: 'tabelBlok', kunci: 'KELENGKAPAN', kepala: ['No', 'Kelengkapan', 'Jumlah'], kolom: ['{{NO}}', '{{ITEM}}', '{{JUMLAH}}'] },
    { t: 'p', teks: 'Masa pemeliharaan: {{MASA_GARANSI|bawaan:100 hari}} sejak tanggal serah terima. Dengan ditandatanganinya berita acara ini, tanggung jawab atas unit beralih kepada PIHAK KEDUA.' },
    { t: 'ttd', kiri: ['PIHAK KEDUA', '', '', '{{NAMA_KONSUMEN}}'], kanan: ['PIHAK PERTAMA', '{{JABATAN_1}}', '{{TTD_1}}', '{{NAMA_PEJABAT_1}}'] },
    { t: 'verif' }] },
  BA_PEMBATALAN: { nama: 'Berita Acara Pembatalan Pemesanan', modul: 'KONSUMEN', format: '{URUT}/BAP/AKP/{BULAN_ROMAWI}/{TAHUN}', blok: [
    { t: 'kop' }, { t: 'judul', teks: 'BERITA ACARA PEMBATALAN PEMESANAN' }, { t: 'sub', teks: 'Nomor: {{NOMOR}}' },
    { t: 'p', teks: 'Pada tanggal {{TANGGAL}} telah disetujui pembatalan pemesanan unit rumah dengan data sebagai berikut:' },
    { t: 'tabel', baris: [['Nama konsumen', ': {{NAMA_KONSUMEN}}'], ['No. registrasi', ': {{NO_REG}}'], ['Proyek / kavling', ': {{PROYEK}} / {{KODE_UNIT}}'], ['Tanggal booking', ': {{TANGGAL_BOOKING|tanggal}}'], ['Alasan pembatalan', ': {{ALASAN_BATAL}}']] },
    { t: 'p', teks: 'Rincian dana:' },
    { t: 'tabel', baris: [['Total dana dibayarkan', ': {{TOTAL_DIBAYAR|rupiah}}'], ['Dikembalikan ({{PERSEN_KEMBALI}}%)', ': {{DIKEMBALIKAN|rupiah}} ({{DIKEMBALIKAN|terbilang:rupiah}})'], ['Ditahan ({{PERSEN_TAHAN}}%)', ': {{DITAHAN|rupiah}}']] },
    { t: 'p', teks: 'Dengan berita acara ini kavling {{KODE_UNIT}} kembali berstatus Tersedia. Pengembalian dana diproses bagian Keuangan dengan bukti transfer.' },
    { t: 'ttd', kiri: ['Konsumen', '', '', '{{NAMA_KONSUMEN}}'], kanan: ['{{KOTA}}, {{TANGGAL}}', '{{JABATAN_1}}', '{{TTD_1}}', '{{NAMA_PEJABAT_1}}'] },
    { t: 'verif' }] }
};

/* ---------------- util nilai & pengubah ---------------- */
var SATUAN_ID = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
function terbilang_(n) {
  n = Math.floor(Math.abs(Number(n) || 0));
  function t(x) {
    if (x < 12) return SATUAN_ID[x];
    if (x < 20) return t(x - 10) + ' belas';
    if (x < 100) return t(Math.floor(x / 10)) + ' puluh' + (x % 10 ? ' ' + t(x % 10) : '');
    if (x < 200) return 'seratus' + (x - 100 ? ' ' + t(x - 100) : '');
    if (x < 1000) return t(Math.floor(x / 100)) + ' ratus' + (x % 100 ? ' ' + t(x % 100) : '');
    if (x < 2000) return 'seribu' + (x - 1000 ? ' ' + t(x - 1000) : '');
    if (x < 1e6) return t(Math.floor(x / 1000)) + ' ribu' + (x % 1000 ? ' ' + t(x % 1000) : '');
    if (x < 1e9) return t(Math.floor(x / 1e6)) + ' juta' + (x % 1e6 ? ' ' + t(x % 1e6) : '');
    if (x < 1e12) return t(Math.floor(x / 1e9)) + ' miliar' + (x % 1e9 ? ' ' + t(x % 1e9) : '');
    return t(Math.floor(x / 1e12)) + ' triliun' + (x % 1e12 ? ' ' + t(x % 1e12) : '');
  }
  return n === 0 ? 'nol' : t(n).replace(/\s+/g, ' ').trim();
}
function terapkanPengubah_(nilai, pengubah) {
  var v = nilai === null || nilai === undefined ? '' : nilai;
  (pengubah || '').split('|').filter(Boolean).forEach(function (m) {
    var p = m.split(':'), nama = p[0].trim(), arg = p.slice(1).join(':');
    if (nama === 'bawaan') { if (v === '' || v === null) v = arg; }
    else if (v === '' || v === null) return;
    else if (nama === 'rupiah') v = rupiah_(num_(v));
    else if (nama === 'ribuan') v = angkaId_(num_(v));
    else if (nama === 'terbilang') { var s = terbilang_(num_(v)); v = (s.charAt(0).toUpperCase() + s.slice(1)) + (arg === 'rupiah' ? ' rupiah' : ''); }
    else if (nama === 'kapital') v = String(v).toUpperCase();
    else if (nama === 'kecil') v = String(v).toLowerCase();
    else if (nama === 'judul') v = String(v).toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    else if (nama === 'tanggal') { if (tglValid_(String(v).slice(0, 10))) v = tglIndo_(String(v).slice(0, 10)); }
  });
  return String(v).replace(/\{\{|\}\}/g, '');
}
function labelKunci_(k) { return k.toLowerCase().replace(/_/g, ' ').replace(/^\w/, function (c) { return c.toUpperCase(); }).replace(/\bwa\b/i, 'WhatsApp').replace(/\bnik\b/i, 'NIK').replace(/\bqc\b/i, 'QC'); }
function tipeKunci_(k, mod) {
  if (/rupiah|ribuan|terbilang/.test(mod || '') || /^(HARGA|NOMINAL|BIAYA|DP|UANG_MUKA|BOOKING_FEE|PLAFON|TOTAL|DIKEMBALIKAN|DITAHAN)/.test(k)) return 'angka';
  if (/^TANGGAL|_TANGGAL$/.test(k) || /tanggal/.test(mod || '')) return 'tanggal';
  if (/^(ISI|CATATAN|ALASAN|KETERANGAN|ALAMAT)/.test(k)) return 'paragraf';
  if (/EMAIL/.test(k)) return 'email';
  return 'teks';
}
function kategoriKunci_(k) {
  if (DE_SISTEM.indexOf(k) > -1) return 'sistem';
  if (DE_INSTITUSI.indexOf(k) > -1 || k === 'LOGO') return 'institusi';
  if (DE_VERIF.indexOf(k) > -1 || /^QR_\d+$/.test(k)) return 'verifikasi';
  if (/^(NAMA_PEJABAT|JABATAN|NIP|TTD|STEMPEL)_\d+$/.test(k)) return 'pejabat';
  return 'isian';
}
/* pindai teks → daftar bidang unik */
function pindaiTeks_(teks) {
  var bidang = {}, blok = {}, slot = 0, m; DE_POLA.lastIndex = 0;
  while ((m = DE_POLA.exec(teks))) {
    var jenis = m[1], k = m[2], mod = (m[3] || '').replace(/^\|/, '');
    if (jenis === '#') { blok[k] = { kunci: k, kolom: [] }; continue; }
    if (jenis === '/' || jenis === '?') continue;
    var sm = k.match(/_(\d+)$/); if (sm && kategoriKunci_(k) === 'pejabat') slot = Math.max(slot, Number(sm[1]));
    if (!bidang[k]) bidang[k] = { kunci: k, label: labelKunci_(k), kategori: kategoriKunci_(k), tipe: tipeKunci_(k, mod), pengubah: [] };
    if (mod && bidang[k].pengubah.indexOf(mod) === -1) bidang[k].pengubah.push(mod);
    if (/bawaan:/.test(mod) || DE_OTOMATIS_TERBIT.indexOf(k) > -1) bidang[k].opsional = true;
  }
  // kolom blok (placeholder di dalam baris berulang) ditandai oleh kunci pendek NO/ITEM/JUMLAH
  Object.keys(blok).forEach(function (b) { ['NO', 'ITEM', 'JUMLAH', 'KETERANGAN', 'NAMA', 'NILAI'].forEach(function (c) { if (bidang[c]) { blok[b].kolom.push(c); delete bidang[c]; } }); });
  return { bidang: Object.keys(bidang).map(function (k) { return bidang[k]; }), blok: Object.keys(blok).map(function (k) { return blok[k]; }), slotTtd: Math.max(slot, 1) };
}
function teksDokumen_(fileId) {
  var doc = DocumentApp.openById(fileId), t = doc.getBody().getText();
  if (doc.getHeader()) t += '\n' + doc.getHeader().getText(); if (doc.getFooter()) t += '\n' + doc.getFooter().getText();
  return t;
}

/* ---------------- pembuatan template Google Docs (setup) ---------------- */
function buatTemplateDoc_(kode, def, folder) {
  var doc = DocumentApp.create('Template — ' + def.nama), body = doc.getBody(), A = DocumentApp.HorizontalAlignment;
  try { body.setMarginTop(42).setMarginBottom(42).setMarginLeft(56).setMarginRight(56); } catch (e) { }
  var awal = body.getNumChildren() ? body.getChild(0) : null;
  function par(teks, opsi) { opsi = opsi || {}; var p = body.appendParagraph(teks); p.setAlignment(opsi.rata || A.JUSTIFY); var tx = p.editAsText(); if (opsi.tebal) tx.setBold(true); else tx.setBold(false); tx.setFontSize(opsi.ukuran || 10.5); tx.setFontFamily('Arial'); if (opsi.warna) tx.setForegroundColor(opsi.warna); p.setSpacingAfter(opsi.spasi === undefined ? 4 : opsi.spasi); return p; }
  def.blok.forEach(function (b) {
    if (b.t === 'kop') {
      var tb = body.appendTable([['{{LOGO}}', '{{INSTITUSI_NAMA}}\n{{INSTITUSI_ALAMAT}}\n{{INSTITUSI_TELEPON}}']]);
      try { tb.setBorderWidth(0); tb.setColumnWidth(0, 80); } catch (e) { }
      var c2 = tb.getCell(0, 1).editAsText(); c2.setFontSize(9).setFontFamily('Arial');
      try { tb.getCell(0, 1).getChild(0).asParagraph().editAsText().setBold(true).setFontSize(13).setForegroundColor('#E50113'); } catch (e2) { }
      body.appendHorizontalRule();
    } else if (b.t === 'judul') par(b.teks, { rata: A.CENTER, tebal: true, ukuran: 13, spasi: 0 });
    else if (b.t === 'sub') par(b.teks, { rata: A.CENTER, ukuran: 10, spasi: 12 });
    else if (b.t === 'p') par(b.teks);
    else if (b.t === 'nominal') par(b.teks, { rata: A.LEFT, tebal: true, ukuran: 16, warna: '#E50113', spasi: 12 });
    else if (b.t === 'tabel') { var t = body.appendTable(b.baris); try { t.setBorderWidth(0); t.setColumnWidth(0, 150); } catch (e3) { } t.editAsText().setFontSize(10.5).setFontFamily('Arial'); }
    else if (b.t === 'tabelBlok') { var tb2 = body.appendTable([b.kepala, ['{{#' + b.kunci + '}}' + b.kolom[0]].concat(b.kolom.slice(1, -1)).concat([b.kolom[b.kolom.length - 1] + '{{/' + b.kunci + '}}'])]); tb2.editAsText().setFontSize(10).setFontFamily('Arial'); try { tb2.getRow(0).editAsText().setBold(true); } catch (e4) { } }
    else if (b.t === 'ttd') { par('', { spasi: 6 }); var tt = body.appendTable(b.kiri.map(function (x, i) { return [x, b.kanan[i]]; })); try { tt.setBorderWidth(0); } catch (e5) { } tt.editAsText().setFontSize(10.5).setFontFamily('Arial'); }
    else if (b.t === 'verif') { par('', { spasi: 4 }); var tv = body.appendTable([['{{QR}}', 'Dokumen ini diterbitkan secara elektronik dan dapat diverifikasi.\nKode verifikasi: {{KODE_VERIFIKASI}}\n{{URL_VERIFIKASI}}']]); try { tv.setBorderWidth(0); tv.setColumnWidth(0, 90); } catch (e6) { } tv.editAsText().setFontSize(8).setFontFamily('Arial').setForegroundColor('#6B7280'); }
  });
  if (awal && body.getNumChildren() > 1) { try { awal.removeFromParent(); } catch (e7) { } }
  doc.saveAndClose();
  var f = DriveApp.getFileById(doc.getId()); f.moveTo(folder);
  return doc.getId();
}
function siapkanTemplateBawaan_() {
  var folder = folder_('TEMPLATE'), hasil = [];
  Object.keys(DE_BAWAAN).forEach(function (kode) {
    if (DB.one('DE_Template', function (t) { return t.Kode === kode; })) return;
    var def = DE_BAWAAN[kode], id = buatTemplateDoc_(kode, def, folder), sc = pindaiTeks_(teksDokumen_(id));
    DB.insert('DE_Template', { Kode: kode, Nama: def.nama, Modul: def.modul, Engine: 'docs', FileID: id, Bidang: sc, SlotTtd: Array.apply(null, Array(sc.slotTtd)).map(function (x, i) { return { slot: i + 1, pejabatId: '' }; }), FormatNomor: def.format, Keluaran: 'pdf', Versi: 1, Aktif: 'YA', Diperbarui: nowIso_() });
    hasil.push(kode);
  });
  return hasil;
}

/* ---------------- API template & pejabat ---------------- */
function bolehDokresmi_(ctx, kode) { var v = izin_(ctx, 'dokresmi.buat'); return v === 'SEMUA' || isDirektur_(ctx) || v.split(',').indexOf(kode) > -1; }
function apiDeTemplate_(ctx) {
  var rows = DB.where('DE_Template', function (t) { return t.Aktif !== 'TIDAK' && bolehDokresmi_(ctx, t.Kode); });
  return ok_(rows.map(function (t) { return { id: t.ID, kode: t.Kode, nama: t.Nama, modul: t.Modul, versi: t.Versi, bidang: t.Bidang, format: t.FormatNomor, url: isDirektur_(ctx) && t.FileID ? 'https://docs.google.com/document/d/' + t.FileID + '/edit' : '' }; }));
}
function apiDePindai_(ctx, d) {
  var t = DB.get('DE_Template', d.id); if (!t) throw galat_('Template tidak ditemukan.', 'NOT_FOUND');
  var sc = pindaiTeks_(teksDokumen_(t.FileID)), versi = t.Versi + 1;
  var salinan = DriveApp.getFileById(t.FileID).makeCopy('Arsip ' + t.Nama + ' v' + t.Versi, subfolder_(folder_('TEMPLATE'), 'Arsip versi'));
  DB.insert('DE_Template_Versi', { TemplateID: t.ID, Versi: t.Versi, FileIDSalinan: salinan.getId(), Bidang: t.Bidang, SlotTtd: t.SlotTtd, Dibuat: nowIso_(), Oleh: ctx.user.Nama });
  DB.update('DE_Template', t.ID, { Bidang: sc, Versi: versi, Diperbarui: nowIso_() });
  audit_(ctx, 'TEMPLATE_PINDAI', 'DE_Template', t.ID, { versi: t.Versi }, { versi: versi, bidang: sc.bidang.length });
  return ok_(sc, 'Template dipindai: ' + sc.bidang.length + ' bidang ditemukan (versi ' + versi + ').');
}
function apiDeTemplateSimpan_(ctx, d) {
  var t = DB.get('DE_Template', d.id); if (!t) throw galat_('Template tidak ditemukan.', 'NOT_FOUND');
  var o = { Diperbarui: nowIso_() }; if (d.format) o.FormatNomor = str_(d.format); if (d.aktif !== undefined) o.Aktif = d.aktif ? 'YA' : 'TIDAK'; if (d.nama) o.Nama = str_(d.nama);
  if (d.slot) o.SlotTtd = d.slot;
  DB.update('DE_Template', t.ID, o); audit_(ctx, 'TEMPLATE_UBAH', 'DE_Template', t.ID, null, o);
  return ok_(null, 'Template diperbarui.');
}
function apiDePejabat_() { return ok_(DB.all('DE_Pejabat').map(function (p) { return Object.assign({}, p, { adaSpesimen: !!p.SpesimenID }); })); }
function apiDePejabatSimpan_(ctx, d) {
  wajibIsi_(d, [['nama', 'Nama'], ['jabatan', 'Jabatan'], ['penggunaId', 'Akun pengguna']]);
  var u = DB.get('Pengguna', d.penggunaId); if (!u) throw galat_('Akun pengguna tidak ditemukan.', 'VALIDATION');
  var o = { PenggunaID: u.ID, Nama: str_(d.nama), Gelar: str_(d.gelar), NIP: str_(d.nip), Jabatan: str_(d.jabatan), Mulai: str_(d.mulai) || hariIni_(), Selesai: str_(d.selesai), Aktif: d.aktif === false ? 'TIDAK' : 'YA' };
  if (d.spesimen && d.spesimen.b64) o.SpesimenID = simpanBerkas_(d.spesimen, folder_('ASET'), 'Spesimen_' + u.Username + '.png', { mime: /^image\/(png|jpeg)$/, maks: 300000 }).id;
  var r = d.id ? DB.update('DE_Pejabat', d.id, o) : DB.insert('DE_Pejabat', o);
  audit_(ctx, 'PEJABAT_SIMPAN', 'DE_Pejabat', r.ID, null, pilih_(o, ['Nama', 'Jabatan', 'Aktif']));
  return ok_({ id: r.ID }, 'Pejabat penanda tangan disimpan.');
}

/* ---------------- prefill dari data aplikasi ---------------- */
function apiDePrefill_(ctx, d) {
  var t = DB.one('DE_Template', function (x) { return x.Kode === d.kode && x.Aktif !== 'TIDAK'; }); if (!t) throw galat_('Template tidak ditemukan.', 'NOT_FOUND');
  if (!bolehDokresmi_(ctx, t.Kode)) throw galat_('Anda tidak berwenang membuat dokumen ini.', 'FORBIDDEN');
  return ok_({ template: { id: t.ID, kode: t.Kode, nama: t.Nama, bidang: t.Bidang }, nilai: prefill_(ctx, t.Kode, d), kelengkapan: t.Kode === 'BAST' ? [{ NO: 1, ITEM: 'Kunci rumah', JUMLAH: '3 set' }, { NO: 2, ITEM: 'Meteran listrik (token)', JUMLAH: '1 unit' }, { NO: 3, ITEM: 'Sambungan air', JUMLAH: '1 titik' }] : null });
}
function prefill_(ctx, kode, d) {
  var tu = d.transaksiId ? DB.get('Transaksi_Unit', d.transaksiId) : null, k = tu ? DB.get('Konsumen', tu.KonsumenID) : (d.konsumenId ? DB.get('Konsumen', d.konsumenId) : null);
  if (k) cekLingkupKonsumen_(ctx, k);
  var u = tu && tu.UnitKode ? DB.get('Unit', tu.UnitKode) : null, p = u ? DB.get('Proyek', u.ProyekID) : null, psg = k ? DB.one('Pasangan_Konsumen', function (x) { return x.KonsumenID === k.ID; }) : null;
  var sens = lihatSensitif_(ctx), jalur = tu ? (JALUR.filter(function (j) { return j.kode === tu.Jalur; })[0] || {}).nama : '';
  var rw = tu ? DB.where('Riwayat_Status', function (r) { return r.TransaksiID === tu.ID; }) : [], m = k ? DB.get('Master_Marketing', k.MarketingID) : null;
  var booking = tu ? DB.where('Transaksi_Keuangan', function (x) { return x.TransaksiUnitID === tu.ID && x.Kategori === 'Booking fee'; })[0] : null;
  var v = {
    NAMA_KONSUMEN: k ? k.Nama : '', NO_REG: k ? k.NoReg : '', NIK_KONSUMEN: k ? (sens && k.NIKEnc ? dekripsi_(k.NIKEnc) : k.NIKMask) : '', ALAMAT_KONSUMEN: k ? (sens ? k.Alamat : (k.Alamat ? '(diisi otomatis saat terbit)' : '')) : '',
    WA_KONSUMEN: k ? k.WhatsApp : '', PEKERJAAN: k ? k.Pekerjaan : '', NAMA_PASANGAN: psg ? psg.Nama : '', MARKETING: m ? m.Nama : '',
    PROYEK: p ? p.Nama : '', LOKASI_PROYEK: p ? p.Lokasi : '', KODE_UNIT: u ? u.Kode : '', BLOK: u ? u.Blok : '', NOMOR_UNIT: u ? u.Nomor : '', TIPE_RUMAH: u ? u.Tipe : '', LUAS_TANAH: u ? u.LuasTanah : '', LUAS_BANGUNAN: u ? u.LuasBangunan : '',
    HARGA_DEAL: tu ? tu.HargaDeal : '', JALUR_BAYAR: jalur, BANK: tu && tu.Bank ? '· ' + tu.Bank : '', PLAFON: tu ? tu.Plafon : '', UANG_MUKA: tu ? tu.DP : '', BOOKING_FEE: booking ? booking.Nominal : '',
    TANGGAL_BOOKING: tglStatusTerakhir_(rw, 3), TANGGAL_AKAD: tglStatusTerakhir_(rw, 10) ? tglIndo_(tglStatusTerakhir_(rw, 10)) : '', POTONGAN_BATAL: aturan_('POTONGAN_BATAL', null, 50), CATATAN: ''
  };
  if (kode === 'KUITANSI') {
    var bayar = d.trxKeuanganId ? DB.get('Transaksi_Keuangan', d.trxKeuanganId) : (tu ? DB.where('Transaksi_Keuangan', function (x) { return x.TransaksiUnitID === tu.ID && x.Jenis === 'MASUK' && x.Status === 'DISETUJUI'; }).slice(-1)[0] : null);
    if (bayar) { v.NOMINAL = bayar.Nominal; v.UNTUK_PEMBAYARAN = bayar.Kategori + (bayar.Keterangan ? ' — ' + bayar.Keterangan : ''); v.NOMOR_TRANSAKSI = bayar.Nomor; v.TANGGAL_BAYAR = bayar.Tanggal; v._trxKeuanganId = bayar.ID; if (!k && bayar.KonsumenID) { var kk = DB.get('Konsumen', bayar.KonsumenID); if (kk) v.NAMA_KONSUMEN = kk.Nama; } }
  }
  if (kode === 'BA_PEMBATALAN') {
    var bt = rw.filter(function (r) { return r.Arah === 'BATAL'; }).slice(-1)[0], e = bt ? (bt.Ekstra || {}) : {}, pot = Number(e.potongan != null ? e.potongan : aturan_('POTONGAN_BATAL', null, 50));
    var dibayar = e.dibayar != null ? e.dibayar : (tu ? terbayarTrx_(tu.ID) : 0), kembali = e.dikembalikan != null ? e.dikembalikan : Math.round(dibayar * (100 - pot) / 100);
    v.TOTAL_DIBAYAR = dibayar; v.DIKEMBALIKAN = kembali; v.DITAHAN = dibayar - kembali; v.PERSEN_KEMBALI = 100 - pot; v.PERSEN_TAHAN = pot; v.ALASAN_BATAL = tu ? tu.AlasanBatal || (bt ? bt.Catatan : '') : '';
  }
  if (kode === 'BAST' && u) { var qc = DB.where('QC_Unit', function (q) { return q.UnitKode === u.Kode; }); v.HASIL_QC = qc.length ? (qc.every(function (q) { return q.Hasil === 'LOLOS'; }) ? 'Lolos ' + qc.length + '/' + qc.length + ' butir' : 'Ada butir perlu perbaikan') : 'Belum diperiksa'; v.MASA_GARANSI = '100 hari'; }
  return v;
}

/* ---------------- dokumen: draf → ajukan → setujui (PIN) → terbit ---------------- */
function bentukDok_(x) {
  var t = DB.get('DE_Template', x.TemplateID), k = x.KonsumenID ? DB.get('Konsumen', x.KonsumenID) : null;
  return { id: x.ID, kode: x.Kode, nama: t ? t.Nama : x.Kode, nomor: x.Nomor, status: x.Status, konsumen: k ? k.Nama : (x.Data || {}).NAMA_KONSUMEN || '', konsumenId: x.KonsumenID, transaksiId: x.TransaksiID, dibuat: x.Dibuat, olehNama: x.DibuatNama, terbit: x.Terbit, kode_verifikasi: x.KodeVerifikasi, hash: x.HashPdf, ditarik: x.Ditarik, alasanTarik: x.AlasanTarik, penandatangan: x.Penandatangan || [] };
}
function apiDeDaftar_(ctx, d) {
  var rows = DB.all('DE_Dokumen').filter(function (x) { return (isDirektur_(ctx) || x.DibuatOleh === ctx.user.ID || (x.KonsumenID && bolehLihatKonsumen_(ctx, DB.get('Konsumen', x.KonsumenID)))) && (!d.status || x.Status === d.status) && (!d.konsumenId || x.KonsumenID === d.konsumenId); });
  return ok_(rows.slice().reverse().map(bentukDok_));
}
function dok_(ctx, id) {
  var x = DB.get('DE_Dokumen', id); if (!x) throw galat_('Dokumen tidak ditemukan.', 'NOT_FOUND');
  if (!isDirektur_(ctx) && x.DibuatOleh !== ctx.user.ID && !(x.KonsumenID && bolehLihatKonsumen_(ctx, DB.get('Konsumen', x.KonsumenID)))) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  return x;
}
function apiDeDetail_(ctx, d) { var x = dok_(ctx, d.id), t = DB.get('DE_Template', x.TemplateID); var o = bentukDok_(x); o.data = x.Data; o.bidang = t ? t.Bidang : null; o.persetujuan = DB.where('DE_Persetujuan', function (p) { return p.DokumenID === x.ID; }); return ok_(o); }
function apiDeSimpanDraf_(ctx, d) {
  var t = DB.one('DE_Template', function (x) { return x.Kode === d.kode && x.Aktif !== 'TIDAK'; }); if (!t) throw galat_('Template tidak ditemukan.', 'NOT_FOUND');
  if (!bolehDokresmi_(ctx, t.Kode)) throw galat_('Tidak berwenang.', 'FORBIDDEN');
  var data = {}, sc = t.Bidang || { bidang: [], blok: [] };
  (sc.bidang || []).forEach(function (b) { if (b.kategori === 'isian' && d.nilai && d.nilai[b.kunci] !== undefined) data[b.kunci] = d.nilai[b.kunci]; });
  (sc.blok || []).forEach(function (b) { if (d.nilai && Array.isArray(d.nilai[b.kunci])) data[b.kunci] = d.nilai[b.kunci].slice(0, 50); });
  if (d.nilai && d.nilai._trxKeuanganId) data._trxKeuanganId = d.nilai._trxKeuanganId;
  var kurang = (sc.bidang || []).filter(function (b) { return b.kategori === 'isian' && !b.opsional && (data[b.kunci] === undefined || data[b.kunci] === ''); }).map(function (b) { return b.label; });
  var tu = d.transaksiId ? DB.get('Transaksi_Unit', d.transaksiId) : null;
  if (tu) cekLingkupKonsumen_(ctx, DB.get('Konsumen', tu.KonsumenID));
  var lama = d.id ? DB.get('DE_Dokumen', d.id) : null;
  if (lama && lama.Status !== 'DRAF' && lama.Status !== 'DITOLAK') throw galat_('Dokumen sudah diajukan/terbit — tidak bisa diubah.', 'TERKUNCI');
  var o = { TemplateID: t.ID, Kode: t.Kode, Versi: t.Versi, Status: 'DRAF', TransaksiID: tu ? tu.ID : '', KonsumenID: tu ? tu.KonsumenID : str_(d.konsumenId), Data: data };
  var r = lama ? DB.update('DE_Dokumen', lama.ID, o) : DB.insert('DE_Dokumen', Object.assign(o, { Dibuat: nowIso_(), DibuatOleh: ctx.user.ID, DibuatNama: ctx.user.Nama }));
  audit_(ctx, 'DOK_DRAF', 'DE_Dokumen', r.ID, null, { kode: t.Kode });
  return ok_({ id: r.ID, kurang: kurang }, kurang.length ? 'Draf tersimpan. Belum lengkap: ' + kurang.join(', ') : 'Draf tersimpan.');
}
function apiDeAjukan_(ctx, d) {
  if (!d.id) d.id = apiDeSimpanDraf_(ctx, d).data.id; else if (d.nilai) apiDeSimpanDraf_(ctx, d);
  var x = dok_(ctx, d.id); if (x.Status !== 'DRAF' && x.Status !== 'DITOLAK') throw galat_('Dokumen sudah diajukan.', 'VALIDATION');
  var t = DB.get('DE_Template', x.TemplateID), kurang = ((t.Bidang || {}).bidang || []).filter(function (b) { return b.kategori === 'isian' && !b.opsional && ((x.Data || {})[b.kunci] === undefined || (x.Data || {})[b.kunci] === ''); });
  if (kurang.length) throw galat_('Lengkapi isian: ' + kurang.map(function (b) { return b.label; }).join(', ') + '.', 'VALIDATION');
  DB.update('DE_Dokumen', x.ID, { Status: 'MENUNGGU_TTD' });
  audit_(ctx, 'DOK_AJUKAN', 'DE_Dokumen', x.ID, { Status: x.Status }, { Status: 'MENUNGGU_TTD' });
  notifApp_(idDirektur_(), 'Dokumen menunggu tanda tangan', t.Nama + ' · ' + ((x.Data || {}).NAMA_KONSUMEN || ''), 'dokumen', 'DOKUMEN');
  kirimNotif_('DOKUMEN_TTD', penerimaPengguna_(idDirektur_()), { jenis: t.Nama, konsumen: (x.Data || {}).NAMA_KONSUMEN || '' }, x.ID);
  if (isDirektur_(ctx) && d.langsungTerbit) { verifikasiPin_(ctx.user, d.pinKonfirmasi); return terbitkanDok_(ctx, DB.get('DE_Dokumen', x.ID), d.catatan); }
  return ok_({ id: x.ID }, 'Dokumen diajukan ke Direktur untuk ditandatangani.');
}
function apiDeTolak_(ctx, d) {
  var x = dok_(ctx, d.id); if (x.Status !== 'MENUNGGU_TTD') throw galat_('Dokumen tidak menunggu tanda tangan.', 'VALIDATION');
  if (!str_(d.catatan)) throw galat_('Alasan penolakan wajib.', 'VALIDATION', { catatan: 'Alasan wajib.' });
  DB.update('DE_Dokumen', x.ID, { Status: 'DITOLAK' });
  DB.insert('DE_Persetujuan', { DokumenID: x.ID, Slot: 1, PejabatID: pejabatAktif_(ctx.user.ID) ? pejabatAktif_(ctx.user.ID).ID : '', Status: 'DITOLAK', Catatan: str_(d.catatan), Metode: 'PIN', Waktu: nowIso_(), Oleh: ctx.user.Nama });
  notifApp_(x.DibuatOleh, 'Dokumen dikembalikan', d.catatan, 'dokumen', 'DOKUMEN');
  audit_(ctx, 'DOK_TOLAK', 'DE_Dokumen', x.ID, null, null, d.catatan);
  return ok_(null, 'Dokumen dikembalikan ke pembuat.');
}
function apiDeSetujui_(ctx, d) {
  var x = dok_(ctx, d.id); if (x.Status !== 'MENUNGGU_TTD') throw galat_('Dokumen tidak menunggu tanda tangan.', 'VALIDATION');
  /* Bukan Direktur: hanya boleh menandatangani jenis dokumen yang diizinkan baginya
   * (Panel → Peran & izin → "Buat draf dokumen resmi"). */
  if (!isDirektur_(ctx)) {
    var t = DB.get('DE_Template', x.TemplateID);
    if (!t || !boleh_(ctx, 'dokresmi.buat', t.Kode)) throw galat_('Anda tidak berwenang menandatangani jenis dokumen ini.', 'FORBIDDEN');
  }
  return terbitkanDok_(ctx, x, d.catatan);
}
function pejabatAktif_(penggunaId) { var h = hariIni_(); return DB.one('DE_Pejabat', function (p) { return p.PenggunaID === penggunaId && p.Aktif !== 'TIDAK' && (!p.Selesai || p.Selesai >= h); }); }
function nomorDok_(t) {
  var th = hariIni_().slice(0, 4), id = t.Kode + '-' + th, r = DB.get('DE_Nomor', id), n = (r ? r.Urut : 0) + 1;
  if (r) DB.update('DE_Nomor', id, { Urut: n }); else DB.insert('DE_Nomor', { ID: id, Kode: t.Kode, Tahun: th, Urut: n });
  var bln = Number(hariIni_().slice(5, 7));
  return String(t.FormatNomor || '{URUT}/{KODE}/{TAHUN}').replace('{URUT}', ('000' + n).slice(-3)).replace('{KODE}', t.Kode).replace('{TAHUN}', th).replace('{BULAN_ROMAWI}', ROMAWI[bln - 1]).replace('{BULAN}', ('0' + bln).slice(-2));
}
function kunciDok_() { var s = prop_('DOC_HMAC_KEY'); if (!s) { s = acak_(48); setProp_('DOC_HMAC_KEY', s); } return s; }
function sigDok_(kode, nomor, hash, terbit) { return hmacHex_([kode, nomor, hash, terbit].join('|'), kunciDok_()).slice(0, 32); }
function urlVerifikasi_(kode) { var base = setting_('APP_URL', ''); if (base && base.slice(-1) !== '/') base = base.replace(/[^\/]*$/, ''); return (base || 'https://verifikasi.local/') + 'verifikasi.html?k=' + kode; }
var HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function nilaiLengkap_(x, t, pejabat, kode) {
  var h = hariIni_(), idn = identitas_(), v = Object.assign({}, x.Data || {});
  // NIK & alamat lengkap diisi saat terbit (oleh Direktur) bila draf memakai versi tersamar
  if (x.KonsumenID) { var k = DB.get('Konsumen', x.KonsumenID); if (k) { if (!v.NIK_KONSUMEN || /\*/.test(v.NIK_KONSUMEN)) v.NIK_KONSUMEN = k.NIKEnc ? dekripsi_(k.NIKEnc) : k.NIKMask; if (!v.ALAMAT_KONSUMEN || /diisi otomatis/.test(v.ALAMAT_KONSUMEN)) v.ALAMAT_KONSUMEN = k.Alamat; } }
  return Object.assign(v, {
    NOMOR: x.Nomor, TANGGAL: tglIndo_(h), TAHUN: h.slice(0, 4), BULAN_ROMAWI: ROMAWI[Number(h.slice(5, 7)) - 1], HARI: HARI_ID[new Date(tglUtc_(h)).getUTCDay()], KOTA: setting_('KOTA', 'Pontianak'),
    INSTITUSI_NAMA: idn.perusahaan, INSTITUSI_ALAMAT: setting_('ALAMAT_PERUSAHAAN', ''), INSTITUSI_TELEPON: setting_('TELEPON', ''), NPWP_PERUSAHAAN: setting_('NPWP', ''),
    NAMA_PEJABAT_1: pejabat ? (pejabat.Nama + (pejabat.Gelar ? ', ' + pejabat.Gelar : '')) : '', JABATAN_1: pejabat ? pejabat.Jabatan : 'Direktur', NIP_1: pejabat ? pejabat.NIP : '',
    KODE_VERIFIKASI: kode, URL_VERIFIKASI: urlVerifikasi_(kode)
  });
}
function terbitkanDok_(ctx, x, catatan) {
  var t = DB.get('DE_Template', x.TemplateID), pej = pejabatAktif_(ctx.user.ID);
  if (!pej) throw galat_('Akun Anda belum terdaftar sebagai pejabat penanda tangan aktif. Atur di Pengaturan → Dokumen Resmi.', 'VALIDATION');
  var nomor = x.Nomor || nomorDok_(t), kode = acak_(20, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
  x.Nomor = nomor;
  var nilai = nilaiLengkap_(x, t, pej, kode), berkas = renderDok_(t, x, nilai, pej);
  var terbit = nowIso_(), sig = sigDok_(kode, nomor, berkas.hash, terbit);
  var ttd = [{ slot: 1, pejabatId: pej.ID, nama: nilai.NAMA_PEJABAT_1, jabatan: pej.Jabatan, waktu: terbit, metode: 'PIN' }];
  DB.update('DE_Dokumen', x.ID, { Nomor: nomor, Status: 'TERBIT', KodeVerifikasi: kode, Sig: sig, HashPdf: berkas.hash, Berkas: { docId: berkas.docId, pdfId: berkas.pdfId, nama: berkas.nama }, Terbit: terbit, Penandatangan: ttd, Data: Object.assign({}, x.Data, { _nilai: pilih_(nilai, ['TANGGAL', 'NAMA_KONSUMEN', 'KODE_UNIT', 'PROYEK']) }) });
  DB.insert('DE_Persetujuan', { DokumenID: x.ID, Slot: 1, PejabatID: pej.ID, Status: 'DISETUJUI', Catatan: str_(catatan), Metode: 'PIN', Waktu: terbit, Oleh: ctx.user.Nama });
  if (x.KonsumenID) {
    var versi = DB.where('Dokumen_Konsumen', function (q) { return q.KonsumenID === x.KonsumenID && q.Jenis === t.Kode; }).reduce(function (m, q) { return Math.max(m, q.Versi); }, 0) + 1;
    DB.insert('Dokumen_Konsumen', { KonsumenID: x.KonsumenID, TransaksiID: x.TransaksiID, Jenis: t.Kode, Versi: versi, FileID: berkas.pdfId, NamaFile: berkas.nama, Mime: 'application/pdf', Ukuran: berkas.ukuran, Status: 'Lengkap', Pemeriksa: ctx.user.ID, PemeriksaNama: ctx.user.Nama, TglPeriksa: terbit, Catatan: 'Dokumen resmi ' + nomor, Diunggah: terbit, DiunggahOleh: ctx.user.ID, DiunggahNama: ctx.user.Nama });
  }
  audit_(ctx, 'DOK_TERBIT', 'DE_Dokumen', x.ID, { Status: x.Status }, { Nomor: nomor, Kode: kode, Hash: berkas.hash.slice(0, 16) }, catatan || '');
  notifApp_(x.DibuatOleh, 'Dokumen terbit', t.Nama + ' ' + nomor, 'dokumen', 'DOKUMEN');
  return ok_({ id: x.ID, nomor: nomor, kode: kode, hash: berkas.hash, url: urlVerifikasi_(kode) }, t.Nama + ' ' + nomor + ' terbit dan dapat diverifikasi.');
}
function apiDeTarik_(ctx, d) {
  var x = dok_(ctx, d.id); if (x.Status !== 'TERBIT') throw galat_('Hanya dokumen terbit yang bisa ditarik.', 'VALIDATION');
  if (!str_(d.alasan)) throw galat_('Alasan penarikan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  DB.update('DE_Dokumen', x.ID, { Status: 'DITARIK', Ditarik: nowIso_(), AlasanTarik: str_(d.alasan) });
  audit_(ctx, 'DOK_TARIK', 'DE_Dokumen', x.ID, { Status: 'TERBIT' }, { Status: 'DITARIK' }, d.alasan);
  return ok_(null, 'Dokumen ditarik. Verifikasi publik akan menampilkan status DITARIK.');
}
function apiDeUnduh_(ctx, d) {
  var x = dok_(ctx, d.id), t = DB.get('DE_Template', x.TemplateID);
  if (x.Status !== 'TERBIT' && x.Status !== 'DITARIK') {
    return { success: true, data: { html: htmlDok_(t.Kode, nilaiLengkap_(Object.assign({}, x, { Nomor: '(nomor saat terbit)' }), t, pejabatAktif_(idDirektur_()), 'PRATINJAU'), 'PRATINJAU') }, _tanpaAudit: true };
  }
  if (typeof __AKP_DEMO__ !== 'undefined' || !x.Berkas || !x.Berkas.pdfId || String(x.Berkas.pdfId).indexOf('demo:') === 0) {
    var nil = Object.assign({}, nilaiLengkap_(x, t, DB.get('DE_Pejabat', (x.Penandatangan || [{}])[0].pejabatId), x.KodeVerifikasi), x.Data && x.Data._nilai || {}, { NOMOR: x.Nomor });
    return { success: true, data: { html: htmlDok_(t.Kode, nil, x.KodeVerifikasi), nomor: x.Nomor }, _tanpaAudit: true };
  }
  var f = DriveApp.getFileById(x.Berkas.pdfId);
  audit_(ctx, 'DOK_UNDUH', 'DE_Dokumen', x.ID, null, x.Nomor);
  return { success: true, data: { nama: f.getName(), mime: 'application/pdf', b64: Utilities.base64Encode(f.getBlob().getBytes()), nomor: x.Nomor } };
}

/* ---------------- RENDER (Google Docs → PDF) ---------------- */
function escRe_(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function gantiTeks_(wadah, nilai) {
  var pola = '\\{\\{[^{}]+\\}\\}', r, n = 0;
  while ((r = wadah.findText(pola)) && n++ < 3000) {
    var el = r.getElement().asText(), s = r.getStartOffset(), e = r.getEndOffsetInclusive(), asli = el.getText().substring(s, e + 1);
    var m = asli.match(/^\{\{\s*([#?\/]?)([A-Z0-9_]+)\s*((?:\|[^}]*)?)\}\}$/), v = '';
    if (m && !m[1] && !DE_GAMBAR.test(m[2])) v = terapkanPengubah_(nilai[m[2]], (m[3] || '').replace(/^\|/, ''));
    if (v !== '') { el.insertText(e + 1, v); el.deleteText(s, e); } else el.deleteText(s, e);
  }
}
function gantiGambar_(wadah, kunci, blob, lebar) {
  var pola = '\\{\\{\\s*' + kunci + '\\s*\\}\\}', r, n = 0;
  while ((r = wadah.findText(pola)) && n++ < 20) {
    var el = r.getElement().asText(), par = el.getParent();
    el.deleteText(r.getStartOffset(), r.getEndOffsetInclusive());
    if (blob) { try { var img = par.appendInlineImage(blob.copyBlob ? blob.copyBlob() : blob), w = img.getWidth(), h = img.getHeight(); img.setWidth(lebar); img.setHeight(Math.round(h * lebar / (w || lebar))); } catch (e) { } }
  }
}
function prosesBlok_(wadah, nilai) {
  var r, n = 0;
  while ((r = wadah.findText('\\{\\{#[A-Z0-9_]+\\}\\}')) && n++ < 20) {
    var el = r.getElement(), kunci = el.asText().getText().substring(r.getStartOffset() + 3, r.getEndOffsetInclusive() - 1), baris = el, guard = 0;
    while (baris && baris.getType() !== DocumentApp.ElementType.TABLE_ROW && guard++ < 6) baris = baris.getParent();
    var item = Array.isArray(nilai[kunci]) ? nilai[kunci] : [];
    if (!baris || baris.getType() !== DocumentApp.ElementType.TABLE_ROW) { el.asText().deleteText(r.getStartOffset(), r.getEndOffsetInclusive()); continue; }
    var tabel = baris.getParent(), idx = tabel.getChildIndex(baris);
    item.forEach(function (it, i) {
      var b = tabel.insertTableRow(idx + 1 + i, baris.copy());
      var tutup; while ((tutup = b.findText('\\{\\{[#\\/][A-Z0-9_]+\\}\\}'))) tutup.getElement().asText().deleteText(tutup.getStartOffset(), tutup.getEndOffsetInclusive());
      var lokal = Object.assign({}, nilai); Object.keys(it).forEach(function (k) { lokal[String(k).toUpperCase()] = it[k]; }); if (lokal.NO === undefined) lokal.NO = i + 1;
      gantiTeks_(b, lokal);
    });
    baris.removeFromParent();
  }
}
function prosesSyarat_(wadah, nilai) {
  var r, n = 0;
  while ((r = wadah.findText('\\{\\{\\?[A-Z0-9_]+\\}\\}')) && n++ < 50) {
    var el = r.getElement().asText(), teks = el.getText(), kunci = teks.substring(r.getStartOffset() + 3, r.getEndOffsetInclusive() - 1);
    var tutup = '{{/' + kunci + '}}', akhir = teks.indexOf(tutup, r.getEndOffsetInclusive());
    var ya = nilai[kunci] && nilai[kunci] !== '0' && nilai[kunci] !== 'TIDAK';
    if (akhir < 0) { el.deleteText(r.getStartOffset(), r.getEndOffsetInclusive()); continue; }
    if (ya) { el.deleteText(akhir, akhir + tutup.length - 1); el.deleteText(r.getStartOffset(), r.getEndOffsetInclusive()); }
    else el.deleteText(r.getStartOffset(), akhir + tutup.length - 1);
  }
}
function blobQr_(teks) { var b = QRLib.png(teks, { level: 'M', skala: 6, tepi: 2 }); return Utilities.newBlob(b.map(function (x) { return x > 127 ? x - 256 : x; }), 'image/png', 'qr.png'); }
function blobLogo_() {
  var a = DB.where('Aset_Aplikasi', function (r) { return r.Jenis === 'LOGO_UTAMA' && r.Aktif === 'YA'; })[0];
  if (a && a.FileID && String(a.FileID).indexOf('demo:') !== 0) { try { return DriveApp.getFileById(a.FileID).getBlob(); } catch (e) { } }
  var id = prop_('LOGO_BAWAAN_ID'); if (id) { try { return DriveApp.getFileById(id).getBlob(); } catch (e2) { } }
  return null;
}
function renderDok_(t, x, nilai, pej) {
  var folder = subfolder_(folder_('DOKUMEN'), t.Kode), nama = t.Kode + '_' + String(nilai.NOMOR).replace(/[\/\\]/g, '-') + '_' + (nilai.NAMA_KONSUMEN || '').replace(/[^\w ]/g, '').slice(0, 30);
  var salin = DriveApp.getFileById(t.FileID).makeCopy(nama, folder), doc = DocumentApp.openById(salin.getId());
  var bagian = [doc.getBody()]; if (doc.getHeader()) bagian.push(doc.getHeader()); if (doc.getFooter()) bagian.push(doc.getFooter());
  var qr = blobQr_(nilai.URL_VERIFIKASI), logo = blobLogo_(), ttd = null;
  if (pej && pej.SpesimenID) { try { ttd = DriveApp.getFileById(pej.SpesimenID).getBlob(); } catch (e) { } }
  bagian.forEach(function (w) {
    prosesBlok_(w, nilai); prosesSyarat_(w, nilai);
    gantiGambar_(w, 'QR', qr, 78); gantiGambar_(w, 'LOGO', logo, 64); gantiGambar_(w, 'TTD_1', ttd, 110); gantiGambar_(w, 'STEMPEL_1', null, 80);
    gantiTeks_(w, nilai);
  });
  doc.saveAndClose();
  var pdf = DriveApp.getFileById(salin.getId()).getAs('application/pdf').setName(nama + '.pdf'), fp = folder.createFile(pdf), bytes = pdf.getBytes();
  return { docId: salin.getId(), pdfId: fp.getId(), nama: nama + '.pdf', ukuran: bytes.length, hash: sha256BytesHex_(bytes) };
}
/* Pratinjau HTML (Mode Demo & sebelum terbit) — dari definisi bawaan */
function htmlDok_(kode, nilai, kodeVer) {
  var def = DE_BAWAAN[kode]; if (!def) return '<p>Pratinjau tidak tersedia.</p>';
  var e = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  function isi(teks, lokal) {
    var v = lokal || nilai;
    return e(teks).replace(/\{\{\s*([#?\/]?)([A-Z0-9_]+)\s*((?:\|[^}]*)?)\}\}/g, function (m, j, k, mod) {
      if (j) return '';
      if (k === 'QR') return '<span class="qr" data-qr="' + e(v.URL_VERIFIKASI) + '"></span>';
      if (k === 'LOGO') return '<img class="logo" src="assets/img/logo.png" alt="">';
      if (/^TTD_/.test(k)) return '<span class="ttd">(ditandatangani elektronik)</span>';
      return e(terapkanPengubah_(v[k], (mod || '').replace(/^\|/, ''))).replace(/\n/g, '<br>');
    }).replace(/\n/g, '<br>');
  }
  var h = '<div class="dok">';
  def.blok.forEach(function (b) {
    if (b.t === 'kop') h += '<div class="kop"><img src="assets/img/logo.png" alt=""><div><b>' + e(nilai.INSTITUSI_NAMA) + '</b><span>' + e(nilai.INSTITUSI_ALAMAT) + '</span><span>' + e(nilai.INSTITUSI_TELEPON) + '</span></div></div>';
    else if (b.t === 'judul') h += '<h2>' + isi(b.teks) + '</h2>';
    else if (b.t === 'sub') h += '<p class="sub">' + isi(b.teks) + '</p>';
    else if (b.t === 'p') h += '<p>' + isi(b.teks) + '</p>';
    else if (b.t === 'nominal') h += '<div class="nominal">' + isi(b.teks) + '</div>';
    else if (b.t === 'tabel') h += '<table class="data">' + b.baris.map(function (r) { return '<tr><td>' + isi(r[0]) + '</td><td>' + isi(r[1]) + '</td></tr>'; }).join('') + '</table>';
    else if (b.t === 'tabelBlok') h += '<table class="blok"><tr>' + b.kepala.map(function (x) { return '<th>' + e(x) + '</th>'; }).join('') + '</tr>' + (nilai[b.kunci] || []).map(function (it, i) { var l = Object.assign({}, nilai, { NO: i + 1 }); Object.keys(it).forEach(function (k) { l[k.toUpperCase()] = it[k]; }); return '<tr>' + b.kolom.map(function (c) { return '<td>' + isi(c, l) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    else if (b.t === 'ttd') h += '<table class="ttd-t"><tr><td>' + b.kiri.map(function (x) { return isi(x) || '&nbsp;'; }).join('<br>') + '</td><td>' + b.kanan.map(function (x) { return isi(x) || '&nbsp;'; }).join('<br>') + '</td></tr></table>';
    else if (b.t === 'verif') h += '<div class="verif"><span class="qr" data-qr="' + e(nilai.URL_VERIFIKASI) + '"></span><div>Dokumen ini diterbitkan secara elektronik dan dapat diverifikasi.<br>Kode verifikasi: <b>' + e(kodeVer || nilai.KODE_VERIFIKASI) + '</b><br>' + e(nilai.URL_VERIFIKASI) + '</div></div>';
  });
  return h + '</div>';
}

/* ---------------- VERIFIKASI PUBLIK ---------------- */
function samarNama_(n) { return String(n || '').split(/\s+/).filter(Boolean).map(function (w) { return w.charAt(0) + (w.length > 2 ? w.slice(1, 2) : '') + '•••'; }).join(' '); }
function apiVerifikasiPublik_(ctx, d) {
  var kode = str_(d.k).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (kode.length < 10) throw galat_('Kode verifikasi tidak valid.', 'VALIDATION');
  var x = DB.one('DE_Dokumen', function (r) { return r.KodeVerifikasi === kode; });
  if (!x) return ok_({ ditemukan: false });
  var t = DB.get('DE_Template', x.TemplateID), utuh = samaAman_(sigDok_(x.KodeVerifikasi, x.Nomor, x.HashPdf, x.Terbit), x.Sig || '');
  var nil = (x.Data || {})._nilai || {};
  return ok_({ ditemukan: true, valid: utuh && x.Status === 'TERBIT', status: x.Status, utuh: utuh, jenis: t ? t.Nama : x.Kode, nomor: x.Nomor, terbit: x.Terbit, ditarik: x.Ditarik, alasanTarik: x.AlasanTarik,
    penandatangan: (x.Penandatangan || []).map(function (p) { return { nama: p.nama, jabatan: p.jabatan, waktu: p.waktu }; }), konsumen: samarNama_(nil.NAMA_KONSUMEN), unit: nil.KODE_UNIT || '', proyek: nil.PROYEK || '',
    hash: x.HashPdf, penerbit: setting_('PERUSAHAAN', 'Alfi Kheir Property') });
}

;
/* ==== Impor.gs ==== */
/* =====================================================================
 * Impor.gs — Migrasi data lama 2022–2026 (gas-migrasi-database)
 * Sumber hanya DIBACA (Sheets akun yang sama atau CSV). Baca per NAMA
 * kolom, pindai (dry-run) dengan laporan anomali, koreksi oleh Direktur,
 * jalankan sebagai Data Historis per batch, dan batal per batch.
 * ===================================================================== */
var IMPOR_TARGET = {
  KONSUMEN: { label: 'Konsumen & status KPR', bidang: [
    ['nama', 'Nama konsumen', ['NAMA', 'NAMA KONSUMEN', 'NAMA LENGKAP', 'KONSUMEN', 'NAMA PEMBELI']], ['wa', 'No. HP / WA', ['NO HP', 'HP', 'WA', 'WHATSAPP', 'NO WA', 'TELP', 'TELEPON', 'NO TELP']],
    ['nik', 'NIK', ['NIK', 'NO KTP', 'KTP']], ['alamat', 'Alamat', ['ALAMAT']], ['pekerjaan', 'Pekerjaan', ['PEKERJAAN', 'PROFESI']], ['marketing', 'Marketing', ['MARKETING', 'SALES', 'MKT', 'NAMA MARKETING']],
    ['sumber', 'Sumber', ['SUMBER', 'SUMBER KONSUMEN']], ['proyek', 'Proyek (kode/nama)', ['PROYEK', 'PERUMAHAN', 'LOKASI']], ['kodeUnit', 'Kode unit lengkap', ['KODE UNIT', 'KODE']],
    ['blok', 'Blok', ['BLOK']], ['nomor', 'Nomor kavling', ['NO KAVLING', 'KAVLING', 'NO UNIT', 'NOMOR', 'NO']], ['tipe', 'Tipe rumah', ['TIPE', 'TYPE', 'TIPE RUMAH']],
    ['jalur', 'Jalur bayar', ['JALUR', 'CARA BAYAR', 'PEMBAYARAN', 'KPR/CASH']], ['bank', 'Bank', ['BANK']], ['harga', 'Harga', ['HARGA', 'HARGA JUAL', 'HARGA DEAL']],
    ['tglMasuk', 'Tgl masuk', ['TGL MASUK', 'TANGGAL MASUK', 'TGL']], ['tglBooking', 'Tgl DP / booking', ['TGL DP', 'TANGGAL DP', 'DP', 'TGL BOOKING', 'BOOKING']], ['tglSlik', 'Tgl SLIK', ['SLIK', 'BI CHECKING', 'TGL SLIK']],
    ['tglKonBer', 'Tgl KON BER (berkas lengkap)', ['KON BER', 'TGL KON BER', 'BERKAS LENGKAP', 'KONBER']], ['tglBankBer', 'Tgl BANK BER (masuk bank)', ['BANK BER', 'TGL BANK BER', 'MASUK BANK', 'BANKBER']],
    ['tglSp3k', 'Tgl SP3K', ['SP3K', 'TGL SP3K']], ['tglAkad', 'Tgl akad', ['AKAD', 'TGL AKAD', 'TANGGAL AKAD']], ['tglSerah', 'Tgl serah terima', ['SERAH TERIMA', 'TGL SERAH TERIMA', 'BAST']],
    ['status', 'Status (teks)', ['STATUS', 'KETERANGAN', 'KET']]] },
  UNIT: { label: 'Unit / kavling', bidang: [['proyek', 'Proyek', ['PROYEK', 'PERUMAHAN']], ['kodeUnit', 'Kode unit', ['KODE UNIT', 'KODE']], ['blok', 'Blok', ['BLOK']], ['nomor', 'Nomor', ['NO', 'NOMOR', 'NO KAVLING', 'KAVLING']], ['tipe', 'Tipe', ['TIPE', 'TYPE']], ['segmen', 'Subsidi/Komersial', ['SEGMEN', 'JENIS', 'SUBSIDI']], ['lt', 'Luas tanah', ['LT', 'LUAS TANAH']], ['harga', 'Harga standar', ['HARGA', 'HARGA STANDAR']], ['status', 'Status', ['STATUS', 'KET']]] },
  PROGRES: { label: 'Progres pembangunan lama', bidang: [['proyek', 'Proyek', ['PROYEK', 'PERUMAHAN']], ['kodeUnit', 'Kode unit', ['KODE UNIT', 'KODE']], ['blok', 'Blok', ['BLOK']], ['nomor', 'Nomor', ['NO', 'NOMOR', 'NO KAVLING', 'KAVLING']],
    ['t1', 'Pondasi → tahap 1', ['PONDASI']], ['t2', 'Sloof → tahap 2', ['SLOOF']], ['t3', 'Bata → tahap 3', ['BATA', 'DINDING']], ['t4', 'Rangka atap → tahap 4', ['RANGKA', 'RING BALOK', 'KUDA KUDA']], ['t5', 'Seng → tahap 5', ['SENG', 'ATAP', 'GENTENG']], ['t6', 'Plaster → tahap 6', ['PLASTER', 'PLESTER']], ['t7', 'Poslen → tahap 7', ['POSLEN', 'KERAMIK', 'LANTAI']], ['t8', 'Pin/Jend, Listrik, Plafond → tahap 8', ['PIN/JEND', 'PINTU', 'JENDELA', 'LISTRIK', 'PLAFOND', 'PLAFON']], ['t9', 'Cat → tahap 9', ['CAT', 'FINISHING']], ['persen', 'Persen progres', ['PROGRES', '%', 'PERSEN']]] }
};
var BANK_NORMAL = [[/btn.*syar|bsn.*syar|syariah.*btn/i, 'BTN Syariah'], [/btn/i, 'BTN Konvensional'], [/mandiri/i, 'Mandiri'], [/bsn|bank.*syariah.*nasional/i, 'BSN'], [/kalbar/i, 'Kalbar']];
var BULAN_NAMA = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, ags: 8, agustus: 8, aug: 8, sep: 9, sept: 9, september: 9, okt: 10, oct: 10, oktober: 10, nov: 11, november: 11, des: 12, dec: 12, desember: 12 };
function normBank_(v) { v = str_(v); if (!v) return ''; for (var i = 0; i < BANK_NORMAL.length; i++) if (BANK_NORMAL[i][0].test(v)) return BANK_NORMAL[i][1]; return v; }
function normKepala_(h) { return String(h || '').toUpperCase().replace(/[._]/g, ' ').replace(/\s+/g, ' ').trim(); }
/* parse tanggal campur → {tgl:'yyyy-MM-dd'|'' , salah:pesan} ; format 'DMY'|'MDY' */
function parseTglLama_(v, format) {
  if (v === '' || v === null || v === undefined) return { tgl: '' };
  if (v instanceof Date) return { tgl: isNaN(v.getTime()) ? '' : tglWib_(v) };
  var s = String(v).trim(), m, y, mo, d;
  if (/^(v|√|✓|ok|x|ya|sudah|selesai|done)$/i.test(s)) return { tgl: '', tanda: true };
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/))) {
    var a = +m[1], b = +m[2]; y = +m[3]; if (y < 100) y += 2000;
    if (a > 12) { d = a; mo = b; } else if (b > 12) { mo = a; d = b; } else if (format === 'MDY') { mo = a; d = b; } else { d = a; mo = b; }
  } else if ((m = s.match(/^(\d{1,2})[\s\-]+([A-Za-z]+)[\s\-]+(\d{2,4})$/))) { d = +m[1]; mo = BULAN_NAMA[m[2].toLowerCase()] || BULAN_NAMA[m[2].toLowerCase().slice(0, 3)]; y = +m[3]; if (y < 100) y += 2000; }
  else if (/^\d{5}$/.test(s)) { var dt = new Date(Date.UTC(1899, 11, 30) + Number(s) * 86400000); return { tgl: dt.toISOString().slice(0, 10) }; }
  else return { tgl: '', salah: 'format tanggal tidak dikenal "' + s + '"' };
  if (!mo || mo < 1 || mo > 12 || d < 1 || d > 31) return { tgl: '', salah: 'tanggal tidak valid "' + s + '"' };
  var tgl = y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2), thIni = Number(hariIni_().slice(0, 4));
  if (y < 2015 || y > thIni + 1 || tgl > tambahHari_(hariIni_(), 60)) return { tgl: tgl, salah: 'tanggal tidak masuk akal "' + s + '"' };
  return { tgl: tgl };
}
function parseCsv_(teks) {
  var rows = [], row = [], f = '', q = false, s = String(teks || '').replace(/^﻿/, ''), sep = (s.split('\n')[0].match(/;/g) || []).length > (s.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ''; } else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f !== '' || row.length) { row.push(f.replace(/\r$/, '')); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); });
}
function bacaSumber_(d) {
  if (d.sumber === 'csv') return { judul: 'CSV', lembar: ['CSV'], nilai: parseCsv_(d.teks) };
  var idm = String(d.id || '').match(/\/d\/([A-Za-z0-9_-]{20,})/), id = idm ? idm[1] : str_(d.id);
  if (!id) throw galat_('Tempel URL atau ID spreadsheet lama.', 'VALIDATION');
  if (DB_GRUP.some(function (g) { return prop_('SS_' + g) === id; })) throw galat_('Itu spreadsheet aplikasi baru. Tempel spreadsheet data LAMA.', 'VALIDATION');
  var ss; try { ss = SpreadsheetApp.openById(id); } catch (e) { throw galat_('Spreadsheet tidak bisa dibuka. Pastikan ID benar & milik akun Google yang sama.', 'VALIDATION'); }
  var lembar = ss.getSheets().map(function (s) { return s.getName(); }), sh = ss.getSheetByName(d.sheet || lembar[0]);
  if (!sh) throw galat_('Sheet tidak ditemukan.', 'VALIDATION');
  return { judul: ss.getName(), lembar: lembar, nilai: sh.getDataRange().getValues().filter(function (r) { return r.join('') !== ''; }) };
}
function sarankanPeta_(jenis, kepala) {
  var peta = {}, norm = kepala.map(normKepala_);
  IMPOR_TARGET[jenis].bidang.forEach(function (b) { for (var i = 0; i < b[2].length; i++) { var idx = norm.indexOf(b[2][i]); if (idx > -1 && Object.keys(peta).map(function (k) { return peta[k]; }).indexOf(idx) === -1) { peta[b[0]] = idx; break; } } });
  return peta;
}
function apiImporBaca_(ctx, d) {
  var src = bacaSumber_(d), baris = Number(d.barisKepala) || 1, kepala = (src.nilai[baris - 1] || []).map(function (h) { return String(h); }), jenis = IMPOR_TARGET[d.jenis] ? d.jenis : 'KONSUMEN';
  return ok_({ judul: src.judul, lembar: src.lembar, kepala: kepala, contoh: src.nilai.slice(baris, baris + 5).map(function (r) { return r.map(function (v) { return v instanceof Date ? tglWib_(v) : String(v); }); }), jumlah: Math.max(0, src.nilai.length - baris), saran: sarankanPeta_(jenis, kepala), target: Object.keys(IMPOR_TARGET).map(function (k) { return { kode: k, label: IMPOR_TARGET[k].label, bidang: IMPOR_TARGET[k].bidang.map(function (b) { return { kode: b[0], label: b[1] }; }) }; }) });
}
function cariUnitLama_(r, proyekIdx) {
  if (r.kodeUnit) { var u = DB.get('Unit', String(r.kodeUnit).toUpperCase().trim()); if (u) return { unit: u }; }
  var p = proyekIdx[String(r.proyek || '').toUpperCase().replace(/\s+/g, '')] || (DB.aktif('Proyek').length === 1 ? DB.aktif('Proyek')[0] : null);
  if (!p) return { salah: 'proyek "' + (r.proyek || '-') + '" tidak dikenal' };
  var blok = String(r.blok || '').toUpperCase().trim(), no = String(r.nomor || '').replace(/^0+/, '').trim();
  if (!blok || !no) return { salah: 'blok/nomor kavling kosong', proyek: p };
  var u2 = DB.one('Unit', function (x) { return x.ProyekID === p.ID && x.Blok === blok && String(x.Nomor).replace(/^0+/, '') === no; });
  return { unit: u2, proyek: p, blok: blok, nomor: no, kodeBaru: kodeUnit_(p, null, blok, no) };
}
/* bentuk baris & anomali (dipakai pindai & jalankan) */
function siapkanBarisImpor_(d) {
  var jenis = d.jenis, rows = d.baris, fmt = d.formatTanggal === 'MDY' ? 'MDY' : 'DMY', proyekIdx = {};
  DB.aktif('Proyek').forEach(function (p) { proyekIdx[p.Kode.toUpperCase()] = p; proyekIdx[p.Nama.toUpperCase().replace(/\s+/g, '')] = p; });
  var seenUnit = {}, seenNama = {}, hasil = [];
  rows.forEach(function (r, i) {
    var an = [], out = { no: r._no || i + 1, abaikan: !!r._abaikan, data: r };
    if (jenis === 'KONSUMEN') {
      if (!str_(r.nama)) an.push('nama kosong');
      var wa = hp08_(r.wa); if (r.wa && !hpValid_(wa)) an.push('nomor HP tidak valid');
      var tgl = {};
      ['tglMasuk', 'tglBooking', 'tglSlik', 'tglKonBer', 'tglBankBer', 'tglSp3k', 'tglAkad', 'tglSerah'].forEach(function (k) { var t = parseTglLama_(r[k], fmt); if (t.salah) an.push(k.replace('tgl', 'Tgl ') + ': ' + t.salah); tgl[k] = t.tgl; if (t.tanda) tgl[k] = 'TANDA'; });
      var urut = ['tglBooking', 'tglKonBer', 'tglBankBer', 'tglSp3k', 'tglAkad', 'tglSerah'], prev = '';
      urut.forEach(function (k) { if (tgl[k] && tgl[k] !== 'TANDA') { if (prev && tgl[k] < prev) an.push('urutan tanggal terbalik (' + k.replace('tgl', '') + ' sebelum tahap sebelumnya)'); prev = tgl[k]; } });
      var cu = cariUnitLama_(r, proyekIdx);
      if (cu.salah) an.push('status unit tidak jelas: ' + cu.salah);
      var kunciU = cu.unit ? cu.unit.Kode : cu.kodeBaru;
      if (kunciU) { if (seenUnit[kunciU]) an.push('kavling ganda dengan baris ' + seenUnit[kunciU]); else seenUnit[kunciU] = out.no; }
      if (cu.unit) { var tAkt = DB.one('Transaksi_Unit', function (x) { return x.UnitKode === cu.unit.Kode && x.Aktif === 'YA' && x.DataHistoris !== 'YA'; }); if (tAkt) an.push('kavling ' + cu.unit.Kode + ' sudah punya transaksi aktif di aplikasi'); }
      var nm = str_(r.nama).toLowerCase(); if (nm) { if (seenNama[nm]) an.push('nama ganda dengan baris ' + seenNama[nm]); else seenNama[nm] = out.no; }
      out.norm = { nama: str_(r.nama), wa: wa, nik: String(r.nik || '').replace(/\D/g, ''), bank: normBank_(r.bank), jalur: /cash|tunai/i.test(r.jalur || '') ? (/bertahap|cicil/i.test(r.jalur) ? 'CASH_BERTAHAP' : 'CASH_KERAS') : /kapling|tanah/i.test(r.jalur || '') ? 'KAPLING' : 'KPR', harga: num_(r.harga), tgl: tgl, unitKode: kunciU || '', unitAda: !!cu.unit, proyekId: cu.proyek ? cu.proyek.ID : (cu.unit ? cu.unit.ProyekID : ''), blok: cu.blok, nomor: cu.nomor, tipe: str_(r.tipe) };
    } else if (jenis === 'UNIT' || jenis === 'PROGRES') {
      var cu2 = cariUnitLama_(r, proyekIdx);
      if (cu2.salah) an.push(cu2.salah);
      if (jenis === 'PROGRES' && !cu2.unit && !cu2.salah) an.push('unit ' + cu2.kodeBaru + ' belum ada — impor unit dulu');
      var k2 = cu2.unit ? cu2.unit.Kode : cu2.kodeBaru; if (k2) { if (seenUnit[k2]) an.push('unit ganda dengan baris ' + seenUnit[k2]); else seenUnit[k2] = out.no; }
      out.norm = { unitKode: k2, unitAda: !!cu2.unit, proyekId: cu2.proyek ? cu2.proyek.ID : (cu2.unit ? cu2.unit.ProyekID : ''), blok: cu2.blok, nomor: cu2.nomor };
      if (jenis === 'PROGRES') { var t = {}; for (var x = 1; x <= 9; x++) { var v = str_(r['t' + x]); t[x] = !!v && !/^(0|-|x|tidak|belum|no)$/i.test(v); } out.norm.tahap = t; out.norm.persen = num_(r.persen); }
    }
    out.anomali = an; out.valid = !an.length; hasil.push(out);
  });
  return hasil;
}
function apiImporPindai_(ctx, d) {
  if (!IMPOR_TARGET[d.jenis]) throw galat_('Jenis impor tidak dikenal.', 'VALIDATION');
  if (!Array.isArray(d.baris)) { var src = bacaSumber_(d), bk = Number(d.barisKepala) || 1, peta = d.peta || {}; d.baris = src.nilai.slice(bk).map(function (r, i) { var o = { _no: i + bk + 1 }; Object.keys(peta).forEach(function (k) { var idx = Number(peta[k]); if (idx > -1) o[k] = r[idx] instanceof Date ? tglWib_(r[idx]) : r[idx]; }); o._catatanLama = r.map(function (v, j) { return Object.keys(peta).some(function (k) { return Number(peta[k]) === j; }) ? '' : (v instanceof Date ? tglWib_(v) : String(v)); }).filter(Boolean).join(' | ').slice(0, 300); return o; }); }
  var h = siapkanBarisImpor_(d);
  return ok_({ baris: h, ringkas: { total: h.length, valid: h.filter(function (x) { return x.valid; }).length, anomali: h.filter(function (x) { return !x.valid; }).length } });
}
function apiImporJalankan_(ctx, d) {
  var h = siapkanBarisImpor_(d), ambil = h.filter(function (x) { return !x.abaikan; }), salah = ambil.filter(function (x) { return !x.valid; });
  if (salah.length) throw galat_(salah.length + ' baris masih memiliki anomali (contoh baris ' + salah[0].no + ': ' + salah[0].anomali[0] + '). Koreksi atau tandai "abaikan" sebelum menyimpan.', 'ANOMALI');
  if (!ambil.length) throw galat_('Tidak ada baris untuk diimpor.', 'VALIDATION');
  var batch = DB.insert('Batch_Impor', { Sumber: str_(d.judul) || d.sumber || 'Sheets', Jenis: d.jenis, Jumlah: 0, Status: 'BERJALAN', Oleh: ctx.user.Nama, Waktu: nowIso_() });
  var bid = batch.ID, rk = { konsumen: 0, transaksi: 0, unitBaru: 0, progres: 0, dilewati: 0 }, now = nowIso_();
  var mkt = {}; DB.all('Master_Marketing').forEach(function (m) { mkt[m.Nama.toLowerCase()] = m.ID; });
  ambil.forEach(function (x) {
    var n = x.norm, r = x.data;
    if (d.jenis === 'UNIT' || (d.jenis === 'KONSUMEN' && !n.unitAda && n.unitKode)) {
      if (!DB.get('Unit', n.unitKode)) { DB.insert('Unit', { Kode: n.unitKode, ProyekID: n.proyekId, TahapID: '', Blok: n.blok, Nomor: n.nomor, Tipe: str_(r.tipe) || n.tipe || '', Segmen: /komer/i.test(r.segmen || '') ? 'Komersial' : 'Subsidi', LuasTanah: num_(r.lt), HargaStandar: num_(r.harga), StatusJual: 'TERSEDIA', StatusBangun: 'BELUM', StatusKhusus: '', Progres: 0, DataHistoris: 'YA', BatchID: bid, Diperbarui: now }); rk.unitBaru++; }
    }
    if (d.jenis === 'KONSUMEN') {
      var nikH = n.nik.length === 16 ? hashNik_(n.nik) : '';
      var ada = DB.one('Konsumen', function (k) { return k.Arsip !== 'YA' && ((nikH && k.NIKHash === nikH) || (n.wa && hp08_(k.WhatsApp) === n.wa && k.Nama.toLowerCase() === n.nama.toLowerCase())); });
      if (ada && DB.one('Transaksi_Unit', function (t) { return t.KonsumenID === ada.ID && t.UnitKode === n.unitKode; })) { rk.dilewati++; return; }
      var mid = mkt[String(r.marketing || '').toLowerCase().trim()]; if (!mid && str_(r.marketing)) { mid = DB.insert('Master_Marketing', { Nama: str_(r.marketing), Tipe: 'Staf', Aktif: 'YA', Dibuat: now }).ID; mkt[str_(r.marketing).toLowerCase()] = mid; }
      var tglMasuk = n.tgl.tglMasuk && n.tgl.tglMasuk !== 'TANDA' ? n.tgl.tglMasuk : (n.tgl.tglBooking && n.tgl.tglBooking !== 'TANDA' ? n.tgl.tglBooking : hariIni_());
      var k = ada || DB.insert('Konsumen', { NoReg: noRegBaru_(tglMasuk), Nama: n.nama, WhatsApp: n.wa, NIKHash: nikH, NIKMask: n.nik ? maskNik_(n.nik) : '', NIKEnc: n.nik ? enkripsi_(n.nik) : '', Alamat: str_(r.alamat), Pekerjaan: str_(r.pekerjaan), Penghasilan: 0, StatusNikah: '', Sumber: str_(r.sumber) || 'Data lama', MarketingID: mid || '', TglMasuk: tglMasuk, DataHistoris: 'YA', BatchID: bid, Catatan: [str_(r.status), r._catatanLama].filter(Boolean).join(' · ').slice(0, 500), Dibuat: now, DibuatOleh: ctx.user.ID, Diperbarui: now });
      if (!ada) rk.konsumen++;
      var peta = [['tglMasuk', 1], ['tglBooking', 3], ['tglSlik', 4], ['tglKonBer', 6], ['tglBankBer', 7], ['tglSp3k', 8], ['tglAkad', 10], ['tglSerah', 11]], st = 1, tglSt = tglMasuk, rw = [];
      peta.forEach(function (p) { var t = n.tgl[p[0]]; if (t) { st = Math.max(st, p[1]); var tg = t === 'TANDA' ? tglSt : t; if (tg >= tglSt || p[1] === 1) tglSt = tg; rw.push([p[1], tg]); } });
      if (n.unitKode && st < 3) st = 3;
      var tr = DB.insert('Transaksi_Unit', { KonsumenID: k.ID, UnitKode: n.unitKode, Jalur: n.jalur, Bank: n.bank, HargaDeal: n.harga, Siklus: 1, StatusNo: st, TglStatus: tglSt, Aktif: 'YA', Lunas: n.jalur !== 'KPR' && st >= 3 && /lunas/i.test(r.status || '') ? 'YA' : '', MarketingID: mid || '', DataHistoris: 'YA', BatchID: bid, Dibuat: now, Diperbarui: now });
      rk.transaksi++;
      DB.insert('Riwayat_Status', rw.map(function (p) { return { TransaksiID: tr.ID, KonsumenID: k.ID, StatusNo: p[0], Siklus: 1, Arah: 'IMPOR', TglKejadian: p[1], TglCatat: now, Oleh: ctx.user.ID, OlehNama: 'Impor ' + bid, Catatan: 'Data historis', Selisih: 0, Ekstra: { batch: bid } }; }));
      if (n.unitKode) DB.update('Unit', n.unitKode, { StatusJual: st >= 10 ? 'AKAD' : st >= 6 ? 'PROSES' : 'BOOKING', Diperbarui: now });
    }
    if (d.jenis === 'PROGRES') {
      var u = DB.get('Unit', n.unitKode), rows = siapkanProgres_(u), patch = [];
      rows.forEach(function (p) { var sel = n.tahap[p.Urut] || n.persen >= 100; if (sel && p.Status !== 'TERVERIFIKASI') patch.push({ ID: p.ID, Status: 'TERVERIFIKASI', Historis: 'YA', VerifikatorNama: 'Impor ' + bid, TglVerifikasi: now, PengajuNama: 'Data historis' }); });
      if (patch.length) DB.updateMany('Progres_Fisik', patch);
      var pr = hitungProgres_(u.Kode); DB.update('Unit', u.Kode, { Progres: pr, StatusBangun: pr >= 100 ? 'SELESAI_HISTORIS' : pr > 0 ? 'SEDANG' : u.StatusBangun, BatchID: u.BatchID || bid, Diperbarui: now });
      rk.progres++;
    }
  });
  DB.update('Batch_Impor', bid, { Jumlah: ambil.length, Ringkasan: rk, Status: 'SELESAI' });
  DB.bersihkanSemuaCache();
  audit_(ctx, 'IMPOR_RUN', 'Batch_Impor', bid, null, rk);
  return ok_({ batch: bid, ringkas: rk }, 'Impor selesai (' + bid + '): ' + rk.konsumen + ' konsumen, ' + rk.transaksi + ' transaksi, ' + rk.unitBaru + ' unit baru, ' + rk.progres + ' progres, ' + rk.dilewati + ' dilewati.');
}
function apiImporBatch_() { return ok_(DB.all('Batch_Impor').slice().reverse()); }
function apiImporBatal_(ctx, d) {
  var b = DB.get('Batch_Impor', d.id); if (!b) throw galat_('Batch tidak ditemukan.', 'NOT_FOUND');
  if (b.Status === 'DIBATALKAN') throw galat_('Batch sudah dibatalkan.', 'VALIDATION');
  if (!str_(d.alasan)) throw galat_('Alasan wajib.', 'VALIDATION', { alasan: 'Alasan wajib.' });
  var ks = DB.where('Konsumen', function (k) { return k.BatchID === b.ID && k.Arsip !== 'YA'; }), tr = DB.where('Transaksi_Unit', function (t) { return t.BatchID === b.ID && t.Aktif === 'YA'; }), us = DB.where('Unit', function (u) { return u.BatchID === b.ID; });
  if (tr.some(function (t) { return DB.one('Riwayat_Status', function (r) { return r.TransaksiID === t.ID && r.Arah === 'MAJU'; }); })) throw galat_('Sebagian data batch ini sudah diproses di aplikasi (ada status baru). Batalkan manual per data.', 'VALIDATION');
  if (ks.length) DB.updateMany('Konsumen', ks.map(function (k) { return { ID: k.ID, Arsip: 'YA', ArsipAlasan: 'Batal impor ' + b.ID + ': ' + d.alasan }; }));
  if (tr.length) DB.updateMany('Transaksi_Unit', tr.map(function (t) { return { ID: t.ID, Aktif: '', DataHistoris: 'BATAL_IMPOR' }; }));
  var unitPatch = [];
  us.forEach(function (u) { if (u.DataHistoris === 'YA' && b.Jenis !== 'PROGRES') unitPatch.push({ Kode: u.Kode, Arsip: 'YA', ArsipAlasan: 'Batal impor ' + b.ID }); });
  tr.forEach(function (t) { if (t.UnitKode && !unitPatch.some(function (p) { return p.Kode === t.UnitKode; }) && !DB.one('Transaksi_Unit', function (x) { return x.UnitKode === t.UnitKode && x.Aktif === 'YA' && x.BatchID !== b.ID; })) unitPatch.push({ Kode: t.UnitKode, StatusJual: 'TERSEDIA' }); });
  if (b.Jenis === 'PROGRES') { var pr = DB.where('Progres_Fisik', function (p) { return p.Historis === 'YA' && String(p.VerifikatorNama).indexOf(b.ID) > -1; }); if (pr.length) DB.updateMany('Progres_Fisik', pr.map(function (p) { return { ID: p.ID, Status: 'BELUM', Historis: '' }; })); us.forEach(function (u) { perbaruiStatusUnit_(u.Kode); }); }
  if (unitPatch.length) DB.updateMany('Unit', unitPatch);
  DB.update('Batch_Impor', b.ID, { Status: 'DIBATALKAN', Dibatalkan: nowIso_() });
  DB.bersihkanSemuaCache();
  audit_(ctx, 'IMPOR_BATAL', 'Batch_Impor', b.ID, null, { konsumen: ks.length, transaksi: tr.length, unit: unitPatch.length }, d.alasan);
  return ok_(null, 'Batch ' + b.ID + ' dibatalkan: ' + ks.length + ' konsumen & ' + tr.length + ' transaksi keluar dari data aktif.');
}

;
/* ==== Absensi.gs ==== */
/* =====================================================================
 * Absensi.gs — absensi karyawan berfoto + GPS, rekap kehadiran, izin/cuti,
 * pengaturan jam kerja & lokasi (Superadmin). Waktu selalu dicap server.
 * ===================================================================== */
var ABSEN_BAWAAN = { jamMasuk: '08:00', jamPulang: '17:00', toleransi: 15, hariKerja: [1, 2, 3, 4, 5, 6], wajibRadius: true, lokasiProyek: true, kuotaCuti: 12,
  verifWajah: false, wajahAksi: 'TANDAI', ambangWajah: 50, cekKedip: true };
var LABEL_WAJAH = { COCOK: 'Wajah cocok', TIDAK_COCOK: 'Wajah tidak cocok', TANPA_KEDIP: 'Tanpa kedip', DIKECUALIKAN: 'Tanpa cek wajah' };
var JENIS_CUTI = { CUTI: 'Cuti tahunan', IZIN: 'Izin', SAKIT: 'Sakit', DINAS: 'Dinas luar' };

function aturAbsen_() { return Object.assign({}, ABSEN_BAWAAN, settingJ_('ABSEN_ATUR', {}) || {}); }
function jamKini_() { return Utilities.formatDate(new Date(), TZ, 'HH:mm'); }
function menit_(hhmm) { var p = String(hhmm || '0:0').split(':'); return Number(p[0]) * 60 + Number(p[1]); }
function hariKe_(tgl) { return new Date(tglUtc_(tgl)).getUTCDay(); }
function hariKerja_(tgl, atur, libur) { return atur.hariKerja.indexOf(hariKe_(tgl)) > -1 && !libur[tgl]; }
function lokasiAbsen_(atur) {
  var out = DB.where('Lokasi_Absen', function (l) { return l.Aktif === 'YA'; }).map(function (l) { return { nama: l.Nama, jenis: l.Jenis, lat: l.Lat, lng: l.Lng, radius: l.RadiusM }; });
  if (atur.lokasiProyek) DB.aktif('Proyek').forEach(function (p) { if (p.Lat || p.Lng) out.push({ nama: p.Nama, jenis: 'PROYEK', lat: p.Lat, lng: p.Lng, radius: p.RadiusM || 300 }); });
  return out;
}
function lokasiTerdekat_(lat, lng, daftar) {
  var best = null;
  daftar.forEach(function (l) {
    var j = Math.round(jarakMeter_(lat, lng, l.lat, l.lng)), dalam = j <= l.radius;
    if (!best || (dalam && !best.dalam) || (dalam === best.dalam && j < best.jarak)) best = { nama: l.nama, jarak: j, dalam: dalam };
  });
  return best;
}
function bentukAbsen_(r) {
  return { id: r.ID, userId: r.UserID, nama: r.Nama, peran: labelPeran_(r.Peran), tanggal: r.Tanggal, masuk: r.Masuk, pulang: r.Pulang, lokasiMasuk: r.LokasiMasuk, lokasiPulang: r.LokasiPulang, jarakMasuk: r.JarakM, jarakPulang: r.JarakP,
    luarMasuk: r.LuarMasuk === 'YA', luarPulang: r.LuarPulang === 'YA', wajahMasuk: r.WajahM, skorMasuk: r.SkorM, wajahPulang: r.WajahP, skorPulang: r.SkorP, status: r.Status, telat: r.TelatMenit, kerja: r.KerjaMenit, catatan: r.Catatan, adaFotoMasuk: !!r.FotoMasuk, adaFotoPulang: !!r.FotoPulang };
}
function cutiPada_(userId, tgl) { return DB.one('Cuti', function (c) { return c.UserID === userId && c.Status === 'DISETUJUI' && c.Dari <= tgl && c.Sampai >= tgl; }); }

function apiAbsenHariIni_(ctx) {
  var atur = aturAbsen_(), hari = hariIni_(), u = ctx.user;
  var r = DB.one('Absensi', function (a) { return a.UserID === u.ID && a.Tanggal === hari; });
  var cuti = cutiPada_(u.ID, hari);
  return ok_({ tanggal: hari, server: nowIso_(), jam: jamKini_(), atur: atur, lokasi: lokasiAbsen_(atur), absen: r ? bentukAbsen_(r) : null, hariKerja: hariKerja_(hari, atur, liburSet_()), cuti: cuti ? JENIS_CUTI[cuti.Jenis] : '', wajah: infoWajah_(u.ID, atur) });
}
function apiAbsenRekam_(ctx, d) {
  var u = ctx.user, hari = hariIni_(), jam = jamKini_(), atur = aturAbsen_(), jenis = d.jenis === 'PULANG' ? 'PULANG' : 'MASUK';
  var foto = d.foto || {};
  if (foto.sumber !== 'kamera') throw galat_('Foto absensi wajib diambil langsung dari kamera.', 'VALIDATION');
  var lat = Number(foto.lat), lng = Number(foto.lng);
  if (!isFinite(lat) || !isFinite(lng) || (!lat && !lng)) throw galat_('Lokasi GPS belum terbaca. Aktifkan lokasi lalu coba lagi.', 'VALIDATION');
  var r = DB.one('Absensi', function (a) { return a.UserID === u.ID && a.Tanggal === hari; });
  if (jenis === 'MASUK' && r) throw galat_('Anda sudah absen masuk hari ini.', 'DUPLIKAT');
  if (jenis === 'PULANG' && !r) throw galat_('Belum ada absen masuk hari ini.', 'URUTAN');
  if (jenis === 'PULANG' && r.Pulang) throw galat_('Anda sudah absen pulang hari ini.', 'DUPLIKAT');
  if (jenis === 'MASUK' && cutiPada_(u.ID, hari)) throw galat_('Anda tercatat izin/cuti hari ini. Batalkan dulu lewat Direktur bila ternyata masuk.', 'GERBANG');
  var dekat = lokasiTerdekat_(lat, lng, lokasiAbsen_(atur));
  if (atur.wajibRadius && (!dekat || !dekat.dalam)) throw galat_(dekat ? 'Anda berada ' + dekat.jarak + ' m dari ' + dekat.nama + ', di luar radius yang diizinkan.' : 'Titik lokasi absensi belum diatur Direktur.', 'GERBANG');
  var hash = sha256Hex_(String(foto.b64 || ''));
  if (DB.one('Absensi', function (a) { return a.HashMasuk === hash || a.HashPulang === hash; })) throw galat_('Foto ini sudah pernah dipakai. Ambil foto baru.', 'DUPLIKAT');
  var vw = verifikasiWajah_(u, d.wajah, atur); // sebelum foto disimpan: bila ditolak, tidak ada berkas tertinggal
  var folder = subfolder_(folder_('ABSENSI'), hari.slice(0, 7));
  var sv = simpanBerkas_(foto, folder, hari + '_' + u.Username + '_' + jenis + '.jpg', { mime: /^image\/(jpeg|png)$/, maks: 3 * 1048576 });
  var luar = dekat && dekat.dalam ? '' : 'YA', baru;
  if (jenis === 'MASUK') {
    var telat = 0;
    if (hariKerja_(hari, atur, liburSet_())) { var selisih = menit_(jam) - menit_(atur.jamMasuk); if (selisih > Number(atur.toleransi)) telat = selisih; }
    baru = DB.insert('Absensi', { UserID: u.ID, Nama: u.Nama, Peran: u.Peran, Tanggal: hari, Masuk: jam, Pulang: '', LokasiMasuk: dekat ? dekat.nama : '', FotoMasuk: sv.id, HashMasuk: hash, LatM: lat, LngM: lng, JarakM: dekat ? dekat.jarak : 0, LuarMasuk: luar, Status: telat ? 'TERLAMBAT' : 'HADIR', TelatMenit: telat, KerjaMenit: 0, Catatan: str_(d.catatan).slice(0, 300), Dibuat: nowIso_(), WajahM: vw.status, SkorM: vw.skor, HashWajahM: vw.hash });
  } else {
    baru = DB.update('Absensi', r.ID, { Pulang: jam, LokasiPulang: dekat ? dekat.nama : '', FotoPulang: sv.id, HashPulang: hash, LatP: lat, LngP: lng, JarakP: dekat ? dekat.jarak : 0, LuarPulang: luar, KerjaMenit: Math.max(0, menit_(jam) - menit_(r.Masuk)), WajahP: vw.status, SkorP: vw.skor, HashWajahP: vw.hash });
  }
  // audit manual: data wajah (sidik) tidak boleh ikut tercatat di audit log
  audit_(ctx, 'ABSEN_REKAM', 'Absensi', baru.ID, null, { jenis: jenis, jam: jam, lokasi: dekat ? dekat.nama : '', luarRadius: !!luar, wajah: vw.status || 'TIDAK_AKTIF', skorWajah: vw.skor });
  var bermasalah = vw.status === 'TIDAK_COCOK' || vw.status === 'TANPA_KEDIP';
  if (bermasalah) notifApp_(idDirektur_(), 'Absensi perlu diperiksa', u.Nama + ' · absen ' + jenis.toLowerCase() + ' · ' + LABEL_WAJAH[vw.status] + (vw.skor !== '' ? ' (' + vw.skor + '%)' : ''), 'absensi/riwayat', 'SISTEM');
  return ok_(bentukAbsen_(baru), 'Absen ' + jenis.toLowerCase() + ' tercatat pukul ' + jam + ' WIB.' + (bermasalah ? ' Catatan: ' + LABEL_WAJAH[vw.status].toLowerCase() + ', akan diperiksa Direktur.' : ''));
}
function bulanSah_(b) { return /^\d{4}-\d{2}$/.test(String(b || '')) ? b : hariIni_().slice(0, 7); }
function apiAbsenRiwayat_(ctx, d) {
  var lihatSemua = setara_(ctx, 'absen.lihatSemua');
  var bulan = bulanSah_(d.bulan), semua = lihatSemua && d.semua, uid = lihatSemua && d.userId ? d.userId : ctx.user.ID;
  var rows = DB.where('Absensi', function (a) { return a.Tanggal.slice(0, 7) === bulan && (semua || a.UserID === uid); });
  rows.sort(function (a, b) { return (b.Tanggal + b.Masuk).localeCompare(a.Tanggal + a.Masuk); });
  var wj = lihatSemua && rows.some(function (a) { return a.WajahM || a.WajahP; }) ? indeks_(DB.where('Wajah', function (w) { return w.Status === 'AKTIF'; }), 'UserID') : {};
  return ok_({ bulan: bulan, daftar: rows.map(function (a) { var o = bentukAbsen_(a); if (wj[a.UserID]) o.wajahId = wj[a.UserID].ID; return o; }) });
}
/* Rekap bulanan. Alpa = hari kerja yang sudah lewat tanpa absen maupun izin/cuti disetujui. */
function apiAbsenRekap_(ctx, d) {
  var bulan = bulanSah_(d.bulan), hari = hariIni_(), atur = aturAbsen_(), libur = liburSet_(), mulai = String(setting_('ABSEN_MULAI', hari));
  var tanggal = [], t = bulan + '-01';
  while (t.slice(0, 7) === bulan) { tanggal.push(t); t = tambahHari_(t, 1); }
  var orang = DB.aktif('Pengguna').filter(function (u) { return u.Peran !== 'DIREKTUR' && u.Aktif === 'YA' && (setara_(ctx, 'absen.lihatSemua') || u.ID === ctx.user.ID); });
  var abs = kelompok_(DB.where('Absensi', function (a) { return a.Tanggal.slice(0, 7) === bulan; }), 'UserID');
  var cuti = kelompok_(DB.where('Cuti', function (c) { return c.Status === 'DISETUJUI'; }), 'UserID');
  var baris = orang.map(function (u) {
    var ada = indeks_(abs[u.ID] || [], 'Tanggal'), o = { userId: u.ID, nama: u.Nama, peran: labelPeran_(u.Peran), hariKerja: 0, hadir: 0, terlambat: 0, menitTelat: 0, cuti: 0, izin: 0, sakit: 0, dinas: 0, alpa: 0, jam: 0, tanpaPulang: 0, wajahMasalah: 0 };
    var sejak = u.Dibuat ? tglWib_(u.Dibuat) : mulai; if (mulai > sejak) sejak = mulai;
    tanggal.forEach(function (tg) {
      var a = ada[tg], kerja = hariKerja_(tg, atur, libur);
      if (kerja) o.hariKerja++;
      if (a) { o.hadir++; if (a.Status === 'TERLAMBAT') o.terlambat++; o.menitTelat += a.TelatMenit; o.jam += a.KerjaMenit; if (!a.Pulang && tg < hari) o.tanpaPulang++; [a.WajahM, a.WajahP].forEach(function (w) { if (w === 'TIDAK_COCOK' || w === 'TANPA_KEDIP') o.wajahMasalah++; }); return; }
      if (!kerja) return;
      var c = (cuti[u.ID] || []).filter(function (x) { return x.Dari <= tg && x.Sampai >= tg; })[0];
      if (c) { o[c.Jenis.toLowerCase()]++; return; }
      if (tg < hari && tg >= sejak) o.alpa++;
    });
    o.jam = Math.round(o.jam / 6) / 10;
    o.sisaCuti = sisaCuti_(u.ID, bulan.slice(0, 4), atur);
    return o;
  });
  return ok_({ bulan: bulan, baris: baris, mulai: mulai });
}
function daftarHariCuti_(dari, sampai, atur, libur) {
  var out = [], t = dari, n = 0;
  while (t <= sampai && n++ < 120) { if (hariKerja_(t, atur, libur)) out.push(t); t = tambahHari_(t, 1); }
  return out;
}
function sisaCuti_(userId, tahun, atur) {
  var libur = liburSet_(), pakai = 0;
  DB.where('Cuti', function (c) { return c.UserID === userId && c.Jenis === 'CUTI' && (c.Status === 'DISETUJUI' || c.Status === 'MENUNGGU'); }).forEach(function (c) {
    pakai += daftarHariCuti_(c.Dari, c.Sampai, atur, libur).filter(function (t) { return t.slice(0, 4) === tahun; }).length;
  });
  return Math.max(0, Number(atur.kuotaCuti) - pakai);
}
function bentukCuti_(c) { return { id: c.ID, userId: c.UserID, nama: c.Nama, jenis: c.Jenis, label: JENIS_CUTI[c.Jenis] || c.Jenis, dari: c.Dari, sampai: c.Sampai, hari: c.Hari, alasan: c.Alasan, lampiran: !!c.LampiranID, status: c.Status, pemutus: c.PemutusNama, catatan: c.Catatan, dibuat: c.Dibuat }; }
function apiCutiDaftar_(ctx) {
  var rows = DB.where('Cuti', function (c) { return setara_(ctx, 'cuti.putuskan') || c.UserID === ctx.user.ID; }).slice(-200).reverse();
  var atur = aturAbsen_();
  return ok_({ daftar: rows.map(bentukCuti_), sisa: sisaCuti_(ctx.user.ID, hariIni_().slice(0, 4), atur), kuota: atur.kuotaCuti, jenis: JENIS_CUTI });
}
function apiCutiAjukan_(ctx, d) {
  var u = ctx.user, jenis = str_(d.jenis), dari = str_(d.dari), sampai = str_(d.sampai), alasan = str_(d.alasan), atur = aturAbsen_();
  if (isDirektur_(ctx)) throw galat_('Pengajuan izin/cuti untuk karyawan, bukan akun Direktur.', 'VALIDATION');
  if (!JENIS_CUTI[jenis]) throw galat_('Pilih jenis pengajuan.', 'VALIDATION', { jenis: 'Wajib dipilih.' });
  if (!tglValid_(dari) || !tglValid_(sampai) || sampai < dari) throw galat_('Rentang tanggal tidak valid.', 'VALIDATION', { sampai: 'Periksa tanggal.' });
  if (selisihHari_(dari, sampai) > 90) throw galat_('Rentang maksimal 90 hari.', 'VALIDATION', { sampai: 'Terlalu panjang.' });
  if (alasan.length < 5) throw galat_('Tuliskan alasan.', 'VALIDATION', { alasan: 'Minimal 5 karakter.' });
  var hariList = daftarHariCuti_(dari, sampai, atur, liburSet_());
  if (!hariList.length) throw galat_('Tidak ada hari kerja pada rentang tersebut.', 'VALIDATION');
  if (DB.one('Cuti', function (c) { return c.UserID === u.ID && (c.Status === 'MENUNGGU' || c.Status === 'DISETUJUI') && c.Dari <= sampai && c.Sampai >= dari; })) throw galat_('Sudah ada pengajuan pada tanggal yang bertumpuk.', 'DUPLIKAT');
  if (jenis === 'CUTI') {
    var per = {}; hariList.forEach(function (t) { per[t.slice(0, 4)] = (per[t.slice(0, 4)] || 0) + 1; });
    Object.keys(per).forEach(function (th) { var s = sisaCuti_(u.ID, th, atur); if (per[th] > s) throw galat_('Sisa cuti ' + th + ' tinggal ' + s + ' hari.', 'GERBANG'); });
  }
  var lampiran = '';
  if (d.lampiran && d.lampiran.b64) lampiran = simpanBerkas_(d.lampiran, subfolder_(folder_('ABSENSI'), 'Lampiran'), 'LAMPIRAN_' + u.Username + '_' + dari + extDari_(d.lampiran.mime)).id;
  var c = DB.insert('Cuti', { UserID: u.ID, Nama: u.Nama, Jenis: jenis, Dari: dari, Sampai: sampai, Hari: hariList.length, Alasan: alasan.slice(0, 500), LampiranID: lampiran, Status: 'MENUNGGU', Dibuat: nowIso_() });
  notifApp_(idDirektur_(), 'Pengajuan ' + JENIS_CUTI[jenis], u.Nama + ' · ' + tglIndo_(dari) + ' s.d. ' + tglIndo_(sampai), 'absensi/cuti', 'SISTEM');
  var res = ok_(bentukCuti_(c), 'Pengajuan terkirim, menunggu persetujuan Direktur.'); res.auditEntitas = 'Cuti'; res.auditId = c.ID; return res;
}
function apiCutiPutuskan_(ctx, d) {
  var c = DB.get('Cuti', str_(d.id)); if (!c) throw galat_('Pengajuan tidak ditemukan.', 'NOT_FOUND');
  if (c.Status !== 'MENUNGGU') throw galat_('Pengajuan ini sudah diputuskan.', 'URUTAN');
  var setuju = d.keputusan === 'DISETUJUI';
  if (!setuju && !str_(d.catatan)) throw galat_('Alasan penolakan wajib.', 'VALIDATION');
  var x = DB.update('Cuti', c.ID, { Status: setuju ? 'DISETUJUI' : 'DITOLAK', Pemutus: ctx.user.ID, PemutusNama: ctx.user.Nama, Catatan: str_(d.catatan), Diputuskan: nowIso_() });
  notifApp_(c.UserID, 'Pengajuan ' + (setuju ? 'disetujui' : 'ditolak'), JENIS_CUTI[c.Jenis] + ' ' + tglIndo_(c.Dari), 'absensi/cuti', 'SISTEM');
  var res = ok_(bentukCuti_(x), setuju ? 'Disetujui.' : 'Ditolak.'); res.auditEntitas = 'Cuti'; res.auditId = c.ID; return res;
}
function apiCutiBatal_(ctx, d) {
  var c = DB.get('Cuti', str_(d.id)); if (!c) throw galat_('Pengajuan tidak ditemukan.', 'NOT_FOUND');
  var boleh = (c.UserID === ctx.user.ID && c.Status === 'MENUNGGU') || (setara_(ctx, 'cuti.putuskan') && (c.Status === 'MENUNGGU' || c.Status === 'DISETUJUI'));
  if (!boleh) throw galat_('Pengajuan ini tidak bisa Anda batalkan.', 'FORBIDDEN');
  DB.update('Cuti', c.ID, { Status: 'BATAL', Diputuskan: nowIso_() });
  var res = ok_(null, 'Pengajuan dibatalkan.'); res.auditEntitas = 'Cuti'; res.auditId = c.ID; return res;
}
function apiAbsenAtur_() {
  return ok_({ atur: aturAbsen_(), lokasi: DB.all('Lokasi_Absen').map(function (l) { return { id: l.ID, nama: l.Nama, jenis: l.Jenis, lat: l.Lat, lng: l.Lng, radius: l.RadiusM, aktif: l.Aktif === 'YA' }; }) });
}
function apiAbsenAturSimpan_(ctx, d) {
  var jamOk = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!jamOk.test(d.jamMasuk) || !jamOk.test(d.jamPulang) || d.jamPulang <= d.jamMasuk) throw galat_('Jam masuk/pulang tidak valid.', 'VALIDATION');
  var hk = (d.hariKerja || []).map(Number).filter(function (x) { return x >= 0 && x <= 6; });
  if (!hk.length) throw galat_('Pilih minimal satu hari kerja.', 'VALIDATION');
  var lama = aturAbsen_();
  var a = Object.assign({}, lama, { jamMasuk: d.jamMasuk, jamPulang: d.jamPulang, toleransi: Math.max(0, Math.min(180, num_(d.toleransi))), hariKerja: hk, wajibRadius: !!d.wajibRadius, lokasiProyek: !!d.lokasiProyek, kuotaCuti: Math.max(0, Math.min(60, num_(d.kuotaCuti))) });
  setSetting_(ctx, 'ABSEN_ATUR', a, 'ABSENSI');
  audit_(ctx, 'ABSEN_ATUR', 'Pengaturan', 'ABSEN_ATUR', lama, a);
  return ok_(a, 'Aturan absensi tersimpan.');
}
function apiAbsenLokasiSimpan_(ctx, d) {
  var nama = str_(d.nama), lat = Number(d.lat), lng = Number(d.lng), radius = num_(d.radius);
  if (!nama) throw galat_('Nama lokasi wajib.', 'VALIDATION', { nama: 'Wajib.' });
  if (str_(d.lat) === '' || str_(d.lng) === '' || !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180) || (!lat && !lng)) throw galat_('Koordinat tidak valid.', 'VALIDATION', { lat: 'Periksa koordinat.' });
  if (radius < 20 || radius > 5000) throw galat_('Radius 20–5000 meter.', 'VALIDATION', { radius: '20–5000 m.' });
  var o = { Nama: nama, Jenis: d.jenis === 'PROYEK' ? 'PROYEK' : 'KANTOR', Lat: lat, Lng: lng, RadiusM: radius, Aktif: d.aktif === false ? '' : 'YA' };
  var x = d.id && DB.get('Lokasi_Absen', d.id) ? DB.update('Lokasi_Absen', d.id, o) : DB.insert('Lokasi_Absen', o);
  var res = ok_({ id: x.ID }, 'Lokasi tersimpan.'); res.auditEntitas = 'Lokasi_Absen'; res.auditId = x.ID; return res;
}

/* =====================================================================
 * VERIFIKASI WAJAH (opsional) — pustaka Human berjalan di HP karyawan
 * dan hanya mengirim "sidik wajah" (deretan angka). Pencocokan dilakukan
 * di server; sidik wajah tidak pernah dikirim balik ke browser.
 * ===================================================================== */
var MODEL_WAJAH = 'human-faceres';
/* Sama persis dengan human.match.similarity (order 2, multiplier 25, min 0.2, max 0.8) */
function jarakWajah_(a, b) { var s = 0; for (var i = 0; i < a.length; i++) { var x = a[i] - b[i]; s += x * x; } return Math.round(100 * 25 * s) / 100; }
function miripWajah_(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  var dist = jarakWajah_(a, b); if (dist === 0) return 1;
  var norm = (1 - Math.sqrt(dist) / 100 - 0.2) / 0.6;
  return Math.round(100 * Math.max(Math.min(norm, 1), 0)) / 100;
}
function bacaDeskriptor_(x) {
  if (!Array.isArray(x) || x.length < 128 || x.length > 2048) return null;
  var out = [], bukanNol = 0;
  for (var i = 0; i < x.length; i++) { var v = Number(x[i]); if (!isFinite(v) || Math.abs(v) > 50) return null; v = Math.round(v * 1000) / 1000; if (v) bukanNol++; out.push(v); }
  return bukanNol < 32 ? null : out;
}
function wajahUser_(uid) { return DB.one('Wajah', function (w) { return w.UserID === uid; }); }
function infoWajah_(uid, atur) {
  var w = wajahUser_(uid);
  return { aktif: !!atur.verifWajah, terdaftar: !!(w && w.Status === 'AKTIF'), tanggal: w && w.Status === 'AKTIF' ? w.Setuju : '', id: w ? w.ID : '', dikecualikan: !!(w && w.Dikecualikan === 'YA'), kedip: !!atur.cekKedip, aksi: atur.wajahAksi, ambang: atur.ambangWajah };
}
function buangBerkas_(id) { if (!id) return; try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { } }
function skorTerbaik_(desk, sampel) {
  var o = { skor: 0, identik: false };
  (sampel || []).forEach(function (s) { if (!s || s.length !== desk.length) return; if (jarakWajah_(desk, s) === 0) o.identik = true; var m = miripWajah_(desk, s); if (m > o.skor) o.skor = m; });
  return o;
}
/* Dipanggil absen.rekam. Mengembalikan {status, skor, hash}; melempar galat bila aturan = TOLAK. */
function verifikasiWajah_(u, w, atur) {
  if (!atur.verifWajah) return { status: '', skor: '', hash: '' };
  var row = wajahUser_(u.ID);
  if (row && row.Dikecualikan === 'YA') return { status: 'DIKECUALIKAN', skor: '', hash: '' };
  if (!row || row.Status !== 'AKTIF') throw galat_('Daftarkan wajah Anda terlebih dahulu di halaman Absen hari ini.', 'WAJAH_BELUM');
  w = w || {};
  var desk = bacaDeskriptor_(w.deskriptor);
  if (!desk) throw galat_('Wajah tidak terbaca pada foto. Ulangi dengan wajah terlihat jelas.', 'VALIDATION');
  if (desk.length !== row.Panjang) throw galat_('Versi pengenal wajah berbeda dengan saat pendaftaran. Minta Direktur mereset data wajah Anda.', 'VALIDATION');
  var hash = sha256Hex_(desk.join(',')), h = skorTerbaik_(desk, row.Deskriptor);
  if (h.identik || DB.one('Absensi', function (a) { return a.HashWajahM === hash || a.HashWajahP === hash; })) {
    auditGagal_(u, 'ABSEN_WAJAH_DITOLAK', 'Absensi', '', 'Data wajah identik dengan data lama (diduga dikirim ulang)');
    throw galat_('Data wajah tidak wajar. Ambil foto baru langsung dari kamera.', 'GERBANG');
  }
  var skor = Math.round(h.skor * 100), cocok = skor >= Number(atur.ambangWajah);
  var status = !cocok ? 'TIDAK_COCOK' : (atur.cekKedip && w.kedip !== true ? 'TANPA_KEDIP' : 'COCOK');
  if (status !== 'COCOK' && atur.wajahAksi === 'TOLAK') {
    auditGagal_(u, 'ABSEN_WAJAH_DITOLAK', 'Absensi', '', LABEL_WAJAH[status] + ' · kemiripan ' + skor + '%');
    throw galat_(status === 'TIDAK_COCOK' ? 'Wajah tidak cocok dengan data terdaftar (kemiripan ' + skor + '%, minimal ' + atur.ambangWajah + '%). Coba lagi di tempat terang dengan wajah menghadap kamera.' : 'Kedipkan mata saat kamera aktif, lalu ambil foto lagi.', 'WAJAH_TOLAK');
  }
  return { status: status, skor: skor, hash: hash };
}

/* Karyawan mendaftarkan wajah sendiri (sekali). Daftar ulang hanya setelah direset Direktur. */
function apiWajahDaftar_(ctx, d) {
  var u = ctx.user, atur = aturAbsen_();
  if (!atur.verifWajah) throw galat_('Verifikasi wajah sedang tidak diaktifkan Direktur.', 'GERBANG');
  if (d.setuju !== true) throw galat_('Centang persetujuan pemrosesan data wajah terlebih dahulu.', 'VALIDATION');
  var row = wajahUser_(u.ID);
  if (row && row.Status === 'AKTIF') throw galat_('Wajah Anda sudah terdaftar. Minta Direktur mereset bila perlu daftar ulang.', 'DUPLIKAT');
  var sampel = (Array.isArray(d.sampel) ? d.sampel : []).slice(0, 5).map(bacaDeskriptor_);
  if (sampel.length < 3 || sampel.some(function (s) { return !s || s.length !== sampel[0].length; })) throw galat_('Sampel wajah kurang atau tidak terbaca. Ulangi pendaftaran.', 'VALIDATION');
  var ambang = Number(atur.ambangWajah) / 100;
  for (var i = 0; i < sampel.length; i++) for (var j = i + 1; j < sampel.length; j++) {
    if (jarakWajah_(sampel[i], sampel[j]) === 0) throw galat_('Sampel wajah identik. Ulangi langsung dari kamera.', 'VALIDATION');
    if (miripWajah_(sampel[i], sampel[j]) < ambang) throw galat_('Sampel wajah tidak konsisten. Ulangi di tempat terang, hanya Anda yang terlihat di kamera.', 'VALIDATION');
  }
  // satu wajah, satu akun: tolak bila mirip wajah yang sudah terdaftar di akun lain
  var batasGanda = Math.max(ambang, 0.45);
  DB.where('Wajah', function (w) { return w.Status === 'AKTIF' && w.UserID !== u.ID; }).forEach(function (w) {
    var maks = 0; sampel.forEach(function (s) { maks = Math.max(maks, skorTerbaik_(s, w.Deskriptor).skor); });
    if (maks >= batasGanda) { auditGagal_(u, 'WAJAH_GANDA', 'Wajah', w.ID, 'Mirip wajah akun ' + w.Nama + ' (' + Math.round(maks * 100) + '%)'); throw galat_('Wajah ini mirip wajah yang sudah terdaftar pada akun lain. Hubungi Direktur.', 'DUPLIKAT'); }
  });
  var foto = d.foto || {};
  if (foto.sumber !== 'kamera') throw galat_('Foto pendaftaran wajib dari kamera.', 'VALIDATION');
  var sv = simpanBerkas_(foto, subfolder_(folder_('ABSENSI'), 'Wajah'), 'WAJAH_' + u.Username + '_' + hariIni_() + '.jpg', { mime: /^image\/(jpeg|png)$/, maks: 3 * 1048576 });
  var o = { UserID: u.ID, Nama: u.Nama, Status: 'AKTIF', Deskriptor: sampel, Panjang: sampel[0].length, Model: MODEL_WAJAH, FotoID: sv.id, Setuju: nowIso_(), Diperbarui: nowIso_(), Oleh: u.Nama };
  var x = row ? DB.update('Wajah', row.ID, o) : DB.insert('Wajah', Object.assign({ Dibuat: nowIso_(), Dikecualikan: '' }, o));
  audit_(ctx, 'WAJAH_DAFTAR', 'Wajah', x.ID, null, { sampel: sampel.length, model: MODEL_WAJAH, persetujuan: o.Setuju });
  notifApp_(idDirektur_(), 'Pendaftaran wajah', u.Nama + ' mendaftarkan wajah untuk absensi.', 'absensi/atur', 'SISTEM');
  return ok_(infoWajah_(u.ID, atur), 'Wajah terdaftar. Sekarang Anda bisa absen.');
}
function hapusDataWajah_(row, oleh) {
  buangBerkas_(row.FotoID);
  return DB.update('Wajah', row.ID, { Status: '', Deskriptor: null, Panjang: 0, FotoID: '', Setuju: '', Diperbarui: nowIso_(), Oleh: oleh });
}
/* Karyawan menarik persetujuan: sidik wajah dan foto pendaftaran dihapus */
function apiWajahHapusSaya_(ctx) {
  var row = wajahUser_(ctx.user.ID);
  if (!row || row.Status !== 'AKTIF') throw galat_('Anda tidak punya data wajah tersimpan.', 'NOT_FOUND');
  hapusDataWajah_(row, ctx.user.Nama);
  audit_(ctx, 'WAJAH_HAPUS', 'Wajah', row.ID, null, 'Dihapus atas permintaan pemilik data');
  notifApp_(idDirektur_(), 'Data wajah dihapus', ctx.user.Nama + ' menarik persetujuan dan menghapus data wajahnya.', 'absensi/atur', 'SISTEM');
  return ok_(infoWajah_(ctx.user.ID, aturAbsen_()), 'Data wajah Anda sudah dihapus.');
}
function apiWajahSemua_() {
  var idx = indeks_(DB.all('Wajah'), 'UserID');
  var daftar = DB.aktif('Pengguna').filter(function (u) { return u.Aktif === 'YA'; }).map(function (u) {
    var w = idx[u.ID];
    return { userId: u.ID, nama: u.Nama, peran: labelPeran_(u.Peran), id: w ? w.ID : '', terdaftar: !!(w && w.Status === 'AKTIF'), tanggal: w && w.Status === 'AKTIF' ? w.Setuju : '', dikecualikan: !!(w && w.Dikecualikan === 'YA'), alasan: w ? w.KecualiAlasan : '' };
  });
  return ok_(daftar);
}
function apiWajahReset_(ctx, d) {
  var row = wajahUser_(str_(d.userId));
  if (!row || row.Status !== 'AKTIF') throw galat_('Pengguna ini belum punya data wajah.', 'NOT_FOUND');
  hapusDataWajah_(row, ctx.user.Nama);
  audit_(ctx, 'WAJAH_RESET', 'Wajah', row.ID, null, { pengguna: row.Nama, alasan: str_(d.alasan) });
  notifApp_(row.UserID, 'Data wajah direset', 'Silakan daftarkan wajah lagi saat absen berikutnya.', 'absensi/hari', 'SISTEM');
  return ok_(null, 'Data wajah ' + row.Nama + ' dihapus. Ia akan diminta mendaftar ulang.');
}
function apiWajahKecualikan_(ctx, d) {
  var u = DB.get('Pengguna', str_(d.userId)); if (!u) throw galat_('Pengguna tidak ditemukan.', 'NOT_FOUND');
  var ya = d.kecuali === true, alasan = str_(d.alasan);
  if (ya && alasan.length < 5) throw galat_('Tuliskan alasan pengecualian.', 'VALIDATION', { alasan: 'Minimal 5 karakter.' });
  var row = wajahUser_(u.ID), o = { Dikecualikan: ya ? 'YA' : '', KecualiAlasan: ya ? alasan.slice(0, 200) : '', Diperbarui: nowIso_(), Oleh: ctx.user.Nama };
  var x = row ? DB.update('Wajah', row.ID, o) : DB.insert('Wajah', Object.assign({ UserID: u.ID, Nama: u.Nama, Status: '', Panjang: 0, Dibuat: nowIso_() }, o));
  audit_(ctx, ya ? 'WAJAH_KECUALI' : 'WAJAH_KECUALI_BATAL', 'Wajah', x.ID, null, { pengguna: u.Nama, alasan: alasan });
  return ok_(null, ya ? u.Nama + ' absen dengan foto saja (tanpa cek wajah).' : 'Pengecualian ' + u.Nama + ' dicabut.');
}
function apiWajahAturSimpan_(ctx, d) {
  var lama = aturAbsen_(), ambang = num_(d.ambangWajah);
  if (ambang < 30 || ambang > 95) throw galat_('Ambang kemiripan 30–95%.', 'VALIDATION', { ambangWajah: '30–95.' });
  var a = Object.assign({}, lama, { verifWajah: !!d.verifWajah, wajahAksi: d.wajahAksi === 'TOLAK' ? 'TOLAK' : 'TANDAI', ambangWajah: Math.round(ambang), cekKedip: !!d.cekKedip });
  setSetting_(ctx, 'ABSEN_ATUR', a, 'ABSENSI');
  audit_(ctx, 'ABSEN_WAJAH_ATUR', 'Pengaturan', 'ABSEN_ATUR', { verifWajah: lama.verifWajah, wajahAksi: lama.wajahAksi, ambangWajah: lama.ambangWajah, cekKedip: lama.cekKedip }, { verifWajah: a.verifWajah, wajahAksi: a.wajahAksi, ambangWajah: a.ambangWajah, cekKedip: a.cekKedip });
  return ok_(a, a.verifWajah ? 'Verifikasi wajah aktif.' : 'Absensi kembali memakai foto saja.');
}

;
/* ==== Masuk.gs ==== */
/* =====================================================================
 * Masuk.gs — cara masuk (PIN / Google OAuth 2.0 / keduanya) dan Go Live.
 * Client ID disimpan di Script Properties. ID token diverifikasi server.
 * ===================================================================== */
var MODE_LOGIN = ['PIN', 'GOOGLE', 'KEDUANYA'];
function modeLogin_() { var m = setting_('LOGIN_MODE', 'PIN'); return MODE_LOGIN.indexOf(m) > -1 ? m : 'PIN'; }
function infoMasuk_() { var m = modeLogin_(); return { mode: m, googleClientId: m === 'PIN' ? '' : prop_('GOOGLE_CLIENT_ID') }; }

function apiAuthGoogle_(ctx, d) {
  if (modeLogin_() === 'PIN') throw galat_('Login Google tidak diaktifkan.', 'LOGIN');
  var cid = prop_('GOOGLE_CLIENT_ID'), tok = str_(d.idToken);
  if (!cid || !tok || tok.length > 4096) throw galat_('Login Google belum siap.', 'LOGIN');
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(tok), { muteHttpExceptions: true });
  var p = r.getResponseCode() === 200 ? J_(r.getContentText(), null) : null;
  if (!p || p.aud !== cid || ['accounts.google.com', 'https://accounts.google.com'].indexOf(p.iss) === -1 || Number(p.exp) * 1000 < Date.now() || String(p.email_verified) !== 'true') {
    auditGagal_(null, 'LOGIN_GAGAL', 'Pengguna', '', 'Token Google tidak sah');
    throw galat_('Verifikasi akun Google gagal.', 'LOGIN');
  }
  var email = String(p.email).toLowerCase();
  var cocok = DB.where('Pengguna', function (x) { return String(x.Email).toLowerCase() === email && x.Arsip !== 'YA' && x.Aktif === 'YA'; });
  if (cocok.length !== 1) {
    auditGagal_(null, 'LOGIN_GAGAL', 'Pengguna', email, cocok.length ? 'Email Google dipakai lebih dari satu akun' : 'Email Google belum terdaftar');
    throw galat_(cocok.length ? 'Email ini terpasang pada lebih dari satu akun. Hubungi Direktur.' : 'Email ' + email + ' belum didaftarkan Direktur.', 'LOGIN');
  }
  var u = cocok[0];
  DB.update('Pengguna', u.ID, { LoginTerakhir: nowIso_() });
  audit_({ user: u }, 'LOGIN_GOOGLE', 'Pengguna', u.ID, '', 'Masuk dengan Google');
  var tk = buatToken_(u, true);
  return { success: true, data: { token: tk.token, kedaluwarsa: tk.kedaluwarsa, wajibGantiPin: false, user: profilPublik_(u) }, message: 'Selamat datang, ' + u.Nama + '.', _tanpaAudit: true };
}
function apiMasukAtur_(ctx) {
  var tanpa = DB.aktif('Pengguna').filter(function (u) { return u.Aktif === 'YA' && !emailValid_(u.Email); }).map(function (u) { return u.Nama; });
  return ok_({ mode: modeLogin_(), googleClientId: prop_('GOOGLE_CLIENT_ID'), tanpaEmail: tanpa, emailDirektur: ctx.user.Email });
}
function apiMasukAturSimpan_(ctx, d) {
  var mode = str_(d.mode), cid = str_(d.googleClientId);
  if (MODE_LOGIN.indexOf(mode) === -1) throw galat_('Pilih cara masuk.', 'VALIDATION');
  if (cid && !/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(cid)) throw galat_('Format Client ID tidak dikenali (…apps.googleusercontent.com).', 'VALIDATION', { googleClientId: 'Format salah.' });
  if (mode !== 'PIN') {
    if (!cid) throw galat_('Isi Google Client ID terlebih dahulu.', 'VALIDATION', { googleClientId: 'Wajib.' });
    if (!emailValid_(ctx.user.Email)) throw galat_('Isi email Google akun Direktur terlebih dahulu (Pengguna & marketing).', 'GERBANG');
  }
  var lama = modeLogin_();
  if (cid) setProp_('GOOGLE_CLIENT_ID', cid); else delProp_('GOOGLE_CLIENT_ID');
  setSetting_(ctx, 'LOGIN_MODE', mode, 'KEAMANAN');
  audit_(ctx, 'CARA_MASUK_UBAH', 'Pengaturan', 'LOGIN_MODE', lama, mode);
  return ok_({ identitas: identitas_() }, 'Cara masuk disimpan.');
}
/* Fungsi editor: pemulihan bila login Google bermasalah */
function aktifkanLoginPin() { resetEksekusi_(); setSetting_(null, 'LOGIN_MODE', 'PIN', 'KEAMANAN'); DB.bersihkanSemuaCache(); Logger.log('✅ Cara masuk dikembalikan ke PIN.'); }

/* Go Live: arsipkan data contoh, buat database produksi bersih */
function apiGoLive_(ctx, d) {
  if (typeof __AKP_DEMO__ !== 'undefined') throw galat_('Mode Demo di browser tidak punya data asli. Pasang server dulu, lalu jalankan Go Live di sana.', 'GERBANG');
  if (prop_('MODE_DEMO') !== 'YA') throw galat_('Aplikasi sudah memakai data live.', 'URUTAN');
  if (str_(d.kata).toUpperCase() !== 'GO LIVE') throw galat_('Ketik GO LIVE untuk konfirmasi.', 'VALIDATION', { kata: 'Ketik GO LIVE.' });
  buatProduksi_();
  return { success: true, data: null, message: 'Aplikasi sekarang memakai data live.', _tanpaAudit: true };
}

;
/* ==== Setup.gs ==== */
/* =====================================================================
 * Setup.gs — Pemasangan sekali jalan (idempoten), data bawaan, data demo,
 * trigger, dan fungsi editor (reset PIN Direktur, rotasi sesi, produksi).
 * Jalankan setupAppEnvironment() dari editor Apps Script.
 * ===================================================================== */
var DEFAULT_PENGATURAN = {
  APP_NAMA: 'Alfi Kheir Property', APP_TAGLINE: 'Enterprise Housing ERP', PERUSAHAAN: 'PT Alfi Kheir Property', ALAMAT_PERUSAHAAN: '', KOTA: 'Pontianak', TELEPON: '', EMAIL_PERUSAHAAN: '', NPWP: '', REKENING_PERUSAHAAN: '',
  LOGIN_JUDUL: 'Kelola penjualan, KPR, dan pembangunan dalam satu aplikasi terintegrasi.',
  LOGIN_SUB: 'Sistem operasional internal properti yang terverifikasi, aman, dan anti-manipulasi untuk integritas transaksi kavling & perumahan.',
  LOGIN_POIN: JSON.stringify([{ ikon: 'kanban', judul: 'Pipeline KPR & SLA Bank Real-time', sub: 'Monitoring SLA 11 tahap pengajuan berkas bank' }, { ikon: 'map', judul: 'Peta Kavling Interaktif & Status Unit', sub: 'Denah site plan live dengan penguncian booking' }, { ikon: 'shield', judul: 'Verifikasi Progres Konstruksi & Foto GPS', sub: 'Validasi lapangan berbasis kamera langsung & geotag' }]),
  ANIMASI: 'normal', ANIMASI_KECEPATAN: '1', EMAIL_HARIAN: 'YA', EMAIL_JAM: '7', KEEP_WARM: 'YA', APP_URL: '',
  NOTIF_WA_AKTIF: 'TIDAK', NOTIF_EMAIL_AKTIF: 'TIDAK', WA_BATCH_DEFAULT: '20', WA_JEDA_DETIK: '5', WA_DETEKSI_OTOMATIS: 'YA'
};
var FOLDER_DAFTAR = { KONSUMEN: '📂 Berkas Konsumen', PROGRES: '📂 Foto Progres Pembangunan', BUKTI: '📂 Bukti Transaksi', ASET: '📂 Aset Aplikasi', TEMPLATE: '📂 Template Dokumen', DOKUMEN: '📂 Dokumen Terbit', LAPORAN: '📂 Laporan', BACKUP: '📂 Cadangan Harian', ABSENSI: '📂 Foto Absensi' };
var MASTER_BAWAAN = {
  BANK: ['BTN Konvensional', 'BTN Syariah', 'Mandiri', 'BSN', 'Kalbar'],
  SUMBER: ['Iklan Facebook', 'Instagram', 'TikTok', 'Walk-in / datang langsung', 'Referral konsumen', 'Agen mitra', 'Pameran', 'Website', 'Brosur / spanduk'],
  PEKERJAAN: ['PNS', 'TNI/Polri', 'Karyawan swasta', 'Karyawan BUMN', 'Wiraswasta', 'Guru/Dosen', 'Tenaga kesehatan', 'Pekerja lepas', 'Lainnya'],
  STATUS_NIKAH: ['Belum menikah', 'Menikah', 'Cerai hidup', 'Cerai mati'],
  KATEGORI_MASUK: ['Booking fee', 'Uang muka (DP)', 'Cicilan', 'Pelunasan', 'Pencairan KPR', 'Pembayaran unit komersial', 'Lainnya'],
  KATEGORI_KELUAR: ['Material', 'Upah tukang', 'Operasional kantor', 'Perizinan', 'Pemasaran', 'Listrik dan air', 'Alat', 'Transportasi', 'Pengembalian DP (pembatalan)', 'Lainnya'],
  ALASAN_MENUNGGU: ['Nunggu Surat Cerai', 'Pergantian KK', 'Nambah uang tanah', 'Lainnya'],
  HASIL_BANK: ['Pindah Bank', 'Turun Plafon', 'Pindah Syariah', 'Banding', 'Eksepsi'],
  ALASAN_BATAL: ['Ditolak bank', 'Kendala keuangan konsumen', 'Pindah domisili', 'Membeli di tempat lain', 'Lainnya'],
  SATUAN: ['batang', 'sak', 'kubik', 'm²', 'unit', 'lembar', 'kg', 'liter', 'roll', 'set'],
  TIPE_RUMAH: ['36/60', '36/72', '45/90', '54/108'],
  KANAL_INTERAKSI: ['Telepon', 'WA Manual', 'Kunjungan', 'Catatan']
};
var JENIS_DOK_BAWAAN = [
  ['KTP', 'KTP', { wajib: ['SEMUA'], rahasia: 'RAHASIA', kategori: 'BERKAS' }], ['KK', 'Kartu Keluarga', { wajib: ['SEMUA'], rahasia: 'RAHASIA', kategori: 'BERKAS' }],
  ['BUKU_NIKAH', 'Buku nikah', { wajib: [], rahasia: 'BIASA', kategori: 'BERKAS' }], ['NPWP', 'NPWP', { wajib: [], rahasia: 'BIASA', kategori: 'BERKAS' }],
  ['SLIP_GAJI', 'Slip gaji / SK penghasilan', { wajib: ['BTN Konvensional', 'BTN Syariah', 'Mandiri', 'BSN', 'Kalbar'], rahasia: 'RAHASIA', kategori: 'BERKAS' }],
  ['REKENING_KORAN', 'Rekening koran', { wajib: ['Mandiri'], rahasia: 'RAHASIA', kategori: 'BERKAS' }], ['SK_KERJA', 'Surat keterangan kerja', { wajib: [], rahasia: 'BIASA', kategori: 'BERKAS' }],
  ['TAMBAHAN_BANK', 'Dokumen tambahan bank', { wajib: [], rahasia: 'BIASA', kategori: 'BERKAS' }], ['FOTO_KUNJUNGAN', 'Foto kunjungan', { wajib: [], rahasia: 'BIASA', kategori: 'BUKTI' }],
  ['BUKTI_BAYAR', 'Bukti pembayaran', { wajib: [], rahasia: 'BIASA', kategori: 'BUKTI' }], ['SLIK', 'Hasil SLIK / BI Checking', { wajib: [], rahasia: 'RAHASIA', kategori: 'BUKTI' }],
  ['TANDA_TERIMA_BANK', 'Tanda terima bank', { wajib: [], rahasia: 'BIASA', kategori: 'BUKTI' }], ['SP3K', 'SP3K', { wajib: [], rahasia: 'BIASA', kategori: 'BUKTI' }],
  ['AKAD', 'Dokumen akad', { wajib: [], rahasia: 'RAHASIA', kategori: 'BUKTI' }], ['BAST', 'Berita acara serah terima', { wajib: [], rahasia: 'BIASA', kategori: 'BUKTI' }],
  ['SPR', 'Surat Pesanan Rumah', { wajib: [], rahasia: 'BIASA', kategori: 'RESMI' }], ['KUITANSI', 'Kuitansi', { wajib: [], rahasia: 'BIASA', kategori: 'RESMI' }],
  ['BA_PEMBATALAN', 'BA Pembatalan', { wajib: [], rahasia: 'BIASA', kategori: 'RESMI' }], ['LAINNYA', 'Lainnya', { wajib: [], rahasia: 'BIASA', kategori: 'BERKAS' }]
];
var QC_BAWAAN = [['Struktur & dinding tanpa retak', 'Permukaan tegak lurus, bebas retak rambut, acian rata'], ['Atap tidak bocor', 'Rangka kokoh, penutup atap rapi, uji siram bebas bocor'], ['Lantai & keramik rata', 'Tanpa ubin kopong (uji ketuk), nat rapi'], ['Pintu & jendela berfungsi', 'Engsel, kunci, dan grendel berfungsi normal'], ['Instalasi listrik & air berfungsi', 'Titik lampu & stopkontak menyala, air mengalir, saluran lancar'], ['Pengecatan rapi', 'Merata dua lapis, tanpa tetesan'], ['Unit bersih', 'Sisa material & puing dibersihkan']];

/* =====================================================================
 * SETUP UTAMA — aman dijalankan berulang
 * ===================================================================== */
var _PIN_STAF_DEMO = [];
function setupAppEnvironment(opsi) {
  opsi = opsi || {};
  if (!ambilKunci_(30000)) throw new Error('Server sedang sibuk. Tunggu sebentar lalu jalankan lagi.');
  try {
    segarProp_();
    Logger.log('🚀 Setup Alfi Kheir Property v' + APP_VERSION + ' dimulai…');
    // 1. Folder Drive
    var root = null; if (prop_('FOLDER_ROOT')) { try { root = DriveApp.getFolderById(prop_('FOLDER_ROOT')); } catch (e) { root = null; } }
    if (!root) { root = DriveApp.createFolder('📁 Alfi Kheir Property — Aplikasi'); setProp_('FOLDER_ROOT', root.getId()); }
    Object.keys(FOLDER_DAFTAR).forEach(function (k) { var ada = null; if (prop_('FOLDER_' + k)) { try { ada = DriveApp.getFolderById(prop_('FOLDER_' + k)); } catch (e) { } } if (!ada) setProp_('FOLDER_' + k, root.createFolder(FOLDER_DAFTAR[k]).getId()); });
    // 2. Spreadsheet per modul + sheet + kolom (aditif)
    DB_GRUP.forEach(function (g) {
      var ss = null; if (prop_('SS_' + g)) { try { ss = SpreadsheetApp.openById(prop_('SS_' + g)); } catch (e) { ss = null; } }
      if (!ss) { ss = SpreadsheetApp.create('🗃️ AKP — ' + DB_NAMA[g]); DriveApp.getFileById(ss.getId()).moveTo(root); setProp_('SS_' + g, ss.getId()); }
      _SS_MEMO[g] = ss;
      Object.keys(SCHEMA).filter(function (t) { return SCHEMA[t].db === g; }).forEach(function (t) { siapkanSheet_(ss, t); });
      var s1 = ss.getSheetByName('Sheet1'); if (s1 && ss.getSheets().length > 1) ss.deleteSheet(s1);
    });
    setProp_('SCHEMA_VERSION', String(SCHEMA_VERSION));
    // 3. Rahasia (dibangkitkan sekali, tidak pernah ditimpa)
    secret_(); kunciNik_(); kunciDok_();
    // 4. Data bawaan
    isiBawaan_();
    var dir = DB.one('Pengguna', function (u) { return u.Peran === 'DIREKTUR'; }), pinDir = '';
    if (!dir) {
      pinDir = opsi.pinDemo || pinAcak_(); var salt = Utilities.getUuid();
      dir = DB.insert('Pengguna', { Username: 'direktur', Nama: opsi.namaDirektur || 'Direktur', WhatsApp: opsi.waDirektur || '', Email: Session.getEffectiveUser().getEmail(), Peran: 'DIREKTUR', PinHash: hashPin_(pinDir, salt), PinSalt: salt, WajibGantiPin: opsi.pinDemo ? '' : 'YA', Aktif: 'YA', LingkupData: 'SEMUA', LokasiProyek: [], GagalPin: 0, Dibuat: nowIso_(), Diperbarui: nowIso_() });
    }
    if (!DB.one('DE_Pejabat', function (p) { return p.PenggunaID === dir.ID; })) DB.insert('DE_Pejabat', { PenggunaID: dir.ID, Nama: dir.Nama, Gelar: '', NIP: '', Jabatan: 'Direktur', Mulai: '2022-01-01', Aktif: 'YA' });
    if (!prop_('SEQ_Lokasi_Absen') && !DB.all('Lokasi_Absen').length) DB.insert('Lokasi_Absen', { Nama: 'Kantor Pusat', Jenis: 'KANTOR', Lat: opsi.pinDemo ? -0.0263 : 0, Lng: opsi.pinDemo ? 109.3425 : 0, RadiusM: 150, Aktif: opsi.pinDemo ? 'YA' : '' });
    if (!DB.get('Pengaturan', 'ABSEN_MULAI')) setSetting_(null, 'ABSEN_MULAI', hariIni_(), 'ABSENSI');
    // 5. Template dokumen resmi (Google Docs)
    try { var tpl = siapkanTemplateBawaan_(); if (tpl.length) Logger.log('📄 Template dokumen dibuat: ' + tpl.join(', ')); } catch (e) { Logger.log('⚠ Template dokumen gagal dibuat: ' + e.message + ' (jalankan ulang setup)'); }
    // 6. Data demo (hanya bila database masih kosong)
    var demo = opsi.demo !== false && !DB.all('Proyek').length;
    if (demo) { isiDataDemo_({ pinDemo: opsi.pinDemo || '', direktur: dir }); setProp_('MODE_DEMO', 'YA'); Logger.log('🧪 Data demo diisi (proyek, unit, konsumen, transaksi, foto ilustrasi). Jalankan mulaiDataProduksi() sebelum go-live.'); if (_PIN_STAF_DEMO.length) { Logger.log('👥 Akun staf DEMO (username · PIN awal, wajib ganti saat login; dihapus oleh mulaiDataProduksi):'); _PIN_STAF_DEMO.forEach(function (x) { Logger.log('   ' + x); }); } }
    audit_({ user: dir }, 'SETUP', 'Sistem', APP_VERSION, null, { demo: demo });
    flushAudit_(); flushNotifApp_();
    if (!prop_('AUDIT_INTEGRITAS')) periksaRantaiAudit_();
    // 7. Trigger
    if (!opsi.tanpaTrigger) pasangTrigger_();
    DB.bersihkanSemuaCache();
    Logger.log('');
    Logger.log('✅ SETUP SELESAI');
    DB_GRUP.forEach(function (g) { Logger.log('   🗃️ ' + DB_NAMA[g] + ': https://docs.google.com/spreadsheets/d/' + prop_('SS_' + g)); });
    Logger.log('   📁 Folder: https://drive.google.com/drive/folders/' + prop_('FOLDER_ROOT'));
    if (pinDir && !opsi.pinDemo) {
      Logger.log('');
      Logger.log('🔐 AKUN DIREKTUR (catat sekarang — PIN hanya tampil sekali, wajib diganti saat login pertama)');
      Logger.log('   Username : direktur');
      Logger.log('   PIN awal : ' + pinDir);
    }
    Logger.log('');
    Logger.log('➡ Langkah berikutnya: Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone) lalu salin URL /exec ke js/config.js.');
    return { ok: true, pinDirektur: opsi.pinDemo ? opsi.pinDemo : (pinDir ? '(lihat log)' : '') };
  } finally { lepasKunci_(); }
}
function siapkanSheet_(ss, t) {
  var s = DB.meta(t), sh = ss.getSheetByName(t);
  if (!sh) { sh = ss.insertSheet(t); sh.getRange(1, 1, sh.getMaxRows(), s._k.length).setNumberFormat('@'); sh.getRange(1, 1, 1, s._k.length).setValues([s._k]); }
  else {
    var lc = Math.max(1, sh.getLastColumn()), kepala = sh.getRange(1, 1, 1, lc).getValues()[0].map(String);
    if (kepala.join('') === '') { sh.getRange(1, 1, sh.getMaxRows(), s._k.length).setNumberFormat('@'); sh.getRange(1, 1, 1, s._k.length).setValues([s._k]); }
    else {
      for (var i = 0; i < s._k.length; i++) {
        if (kepala[i] === s._k[i]) continue;
        // kolom baru di ujung kanan (pembaruan versi): tambahkan judulnya, data lama tetap
        if (kepala.slice(i).join('') === '') { sh.getRange(1, i + 1, sh.getMaxRows(), s._k.length - i).setNumberFormat('@'); sh.getRange(1, i + 1, 1, s._k.length - i).setValues([s._k.slice(i)]); break; }
        throw new Error('Kolom ' + t + ' tidak sesuai skema (kolom ' + (i + 1) + ': "' + kepala[i] + '" seharusnya "' + s._k[i] + '"). Jangan ubah urutan kolom manual.');
      }
    }
  }
  sh.setFrozenRows(1);
  try { sh.getRange(1, 1, 1, s._k.length).setFontWeight('bold').setBackground('#E6F2FB').setFontColor('#16181D'); } catch (e) { }
  return sh;
}
function isiBawaan_() {
  var now = nowIso_();
  if (!DB.all('Pengaturan').length) DB.insert('Pengaturan', Object.keys(DEFAULT_PENGATURAN).map(function (k) { return { Kunci: k, Nilai: DEFAULT_PENGATURAN[k], Kelompok: /^NOTIF|^WA_/.test(k) ? 'NOTIF' : /ANIMASI/.test(k) ? 'TAMPILAN' : 'IDENTITAS', Diperbarui: now, Oleh: 'SISTEM' }; }));
  else { var ada = indeks_(DB.all('Pengaturan'), 'Kunci'), kurang = Object.keys(DEFAULT_PENGATURAN).filter(function (k) { return !ada[k]; }); if (kurang.length) DB.insert('Pengaturan', kurang.map(function (k) { return { Kunci: k, Nilai: DEFAULT_PENGATURAN[k], Kelompok: 'UMUM', Diperbarui: now, Oleh: 'SISTEM' }; })); }
  if (!DB.all('Aturan_Bisnis').length) {
    var a = [['SLA', SLA_BAWAAN], ['BATAS_MUNDUR_HARI', 3], ['MIN_FOTO', 2], ['RADIUS_DEFAULT', 300], ['MIN_PROGRES_AKAD', 0], ['BATAS_MACET_HARI', 14], ['PENGINGAT_BERKAS_HARI', 7], ['JEDA_MAKS_HARI', 14], ['POTONGAN_BATAL', 50], ['URUTAN_TAHAP_WAJIB', false], ['SESI_JAM', 12], ['TARGET_AKAD_BULANAN', 0]];
    DB.insert('Aturan_Bisnis', a.map(function (x) { return { Kode: x[0], Nilai: x[1], Versi: 1, BerlakuMulai: '2022-01-01', Dibuat: now, Oleh: 'SISTEM', Alasan: 'Nilai bawaan PRD' }; }));
  }
  if (!DB.all('Master_Data').length) {
    var rows = [];
    Object.keys(MASTER_BAWAAN).forEach(function (kel) { MASTER_BAWAAN[kel].forEach(function (n, i) { rows.push({ Kelompok: kel, Kode: n, Nama: n, Urut: i + 1, Data: {}, Aktif: 'YA' }); }); });
    JENIS_DOK_BAWAAN.forEach(function (j, i) { rows.push({ Kelompok: 'JENIS_DOKUMEN', Kode: j[0], Nama: j[1], Urut: i + 1, Data: j[2], Aktif: 'YA' }); });
    DB.insert('Master_Data', rows);
  }
  if (!DB.all('Templat_Tahap').length) DB.insert('Templat_Tahap', TAHAP_BAWAAN.map(function (t, i) { return { Versi: 1, Urut: i + 1, Nama: t[0], Bobot: t[1], Lingkup: t[2], BerlakuMulai: '2022-01-01', Aktif: 'YA' }; }));
  if (!DB.all('Templat_QC').length) DB.insert('Templat_QC', QC_BAWAAN.map(function (q, i) { return { Versi: 1, ProyekID: '', Urut: i + 1, Butir: q[0], Keterangan: q[1], Aktif: 'YA' }; }));
  if (!DB.all('Hari_Libur').length) DB.insert('Hari_Libur', [['2026-01-01', 'Tahun Baru Masehi'], ['2026-05-01', 'Hari Buruh'], ['2026-06-01', 'Hari Lahir Pancasila'], ['2026-08-17', 'HUT Kemerdekaan RI'], ['2026-12-25', 'Hari Raya Natal']].map(function (x) { return { Tanggal: x[0], Nama: x[1], Aktif: 'YA' }; }));
}

/* ---------------- trigger ---------------- */
function pasangTrigger_() {
  var ada = {}; ScriptApp.getProjectTriggers().forEach(function (t) { ada[t.getHandlerFunction()] = t; });
  if (!ada.pemicuMenit) ScriptApp.newTrigger('pemicuMenit').timeBased().everyMinutes(1).create();
  if (!ada.tugasHarian) ScriptApp.newTrigger('tugasHarian').timeBased().everyDays(1).atHour(6).create();
  return true;
}
function pasangTrigger() { pasangTrigger_(); Logger.log('✅ Trigger aktif: pemicuMenit (1 menit), tugasHarian (06.00 WIB).'); }
/* Trigger tiap menit: kirim antrean notifikasi + jaga cache tetap hangat */
function pemicuMenit() {
  try { prosesAntrianNotif(); } catch (e) { console.error('antrean: ' + e.message); }
  try { if (setting_('KEEP_WARM', 'YA') === 'YA') panaskan_('tick'); } catch (e2) { }
}
/* Trigger harian: integritas audit, cadangan, jeda SLA kedaluwarsa, pengingat, ringkasan email */
function tugasHarian() {
  var hasil = periksaRantaiAudit_();
  try { buatCadangan_(); } catch (e) { console.error('cadangan: ' + e.message); }
  if (!ambilKunci_(20000)) return;
  try {
    _AUDIT_Q = []; _NQ_WEB = []; _NOTIF_IN = [];
    var hari = hariIni_(), sistem = { user: { ID: 'SISTEM', Nama: 'Sistem', Peran: 'SISTEM' } };
    // jeda SLA yang lewat batas otomatis berakhir
    DB.where('Transaksi_Unit', function (t) { return t.Menunggu === 'YA' && t.MenungguSampai && t.MenungguSampai < hari; }).forEach(function (t) {
      DB.update('Transaksi_Unit', t.ID, { Menunggu: '', MenungguSampai: '' });
      DB.insert('Riwayat_Status', { TransaksiID: t.ID, KonsumenID: t.KonsumenID, StatusNo: t.StatusNo, Siklus: t.Siklus, Arah: 'LANJUT', TglKejadian: hari, TglCatat: nowIso_(), Oleh: 'SISTEM', OlehNama: 'Sistem', Catatan: 'Jeda SLA berakhir otomatis (batas maksimum)', Selisih: 0 });
    });
    // pengingat tagihan H-3 & jatuh tempo
    var ksm = indeks_(DB.all('Konsumen'), 'ID'), tg = [];
    DB.where('Tagihan_Konsumen', function (x) { return x.Status !== 'LUNAS' && (x.JatuhTempo === tambahHari_(hari, 3) || x.JatuhTempo === hari); }).forEach(function (x) { var k = ksm[x.KonsumenID]; if (k) tg.push({ penerima: { nama: k.Nama, hp: k.WhatsApp }, vars: { jenis: x.Jenis + (x.Ke ? ' ke-' + x.Ke : ''), nominal: rupiah_(x.Nominal - x.Dibayar), jatuhTempo: tglIndo_(x.JatuhTempo) }, refId: x.ID }); });
    if (tg.length) kirimNotifBatch_('TAGIHAN_JATUH_TEMPO', tg);
    // pengingat berkas wajib > N hari (status Pengumpulan berkas), seminggu sekali per konsumen
    var nHari = Number(aturan_('PENGINGAT_BERKAS_HARI', null, 7)), pb = [];
    DB.where('Transaksi_Unit', function (t) { return t.Aktif === 'YA' && t.StatusNo === 5 && selisihHari_(t.TglStatus, hari) >= nHari && selisihHari_(t.TglStatus, hari) % 7 === nHari % 7; }).forEach(function (t) {
      var k = ksm[t.KonsumenID], dok = dokumenTerkini_(t.KonsumenID), kurang = dokumenWajib_(t.Bank).filter(function (j) { return !dok[j] || dok[j].Status === 'Perlu perbaikan'; }).map(function (j) { return jenisDokumen_(j).nama; });
      if (k && kurang.length) pb.push({ penerima: { nama: k.Nama, hp: k.WhatsApp }, vars: { kurang: kurang.join(', ') }, refId: t.ID });
    });
    if (pb.length) kirimNotifBatch_('PENGINGAT_BERKAS', pb);
    // ringkasan harian email ke Direktur
    if (setting_('EMAIL_HARIAN', 'YA') === 'YA') {
      var dir = DB.one('Pengguna', function (u) { return u.Peran === 'DIREKTUR'; });
      if (dir && dir.Email) {
        var tind = perluTindakan_({ user: dir, izin: {} }), isi = 'Ringkasan ' + tglIndo_(hari) + '\n\n' + (tind.length ? tind.map(function (x) { return '• ' + x.judul + ': ' + x.jumlah + (x.sub ? ' — ' + x.sub : ''); }).join('\n') : 'Tidak ada tindakan yang menunggu.') + '\n\nIntegritas audit log: ' + (hasil.belumDiperiksa ? 'belum sempat diperiksa (server sibuk)' : hasil.ok ? 'utuh ✅' : 'PERLU DIPERIKSA ⚠');
        kirimNotif_('RINGKASAN_HARIAN', { nama: dir.Nama, email: dir.Email }, { isi: isi, tanggal: tglIndo_(hari) }, 'HARIAN-' + hari);
      }
    }
    audit_(sistem, 'TUGAS_HARIAN', 'Sistem', hari, null, { integritas: hasil.ok, tagihan: tg.length, berkas: pb.length });
    flushAudit_(); simpanAntrianWeb_(); flushNotifApp_();
  } finally { lepasKunci_(); }
}

/* ---------------- fungsi editor (jalankan manual bila perlu) ---------------- */
function resetPinDirektur() {
  if (!ambilKunci_(20000)) throw new Error('Server sedang sibuk. Tunggu sebentar lalu jalankan lagi.');
  try {
    var d = DB.one('Pengguna', function (u) { return u.Peran === 'DIREKTUR'; }); if (!d) { Logger.log('Akun Direktur belum ada. Jalankan setupAppEnvironment().'); return; }
    var pin = pinAcak_(), salt = Utilities.getUuid();
    DB.update('Pengguna', d.ID, { PinHash: hashPin_(pin, salt), PinSalt: salt, WajibGantiPin: 'YA', GagalPin: 0, TerkunciSampai: '', Aktif: 'YA' });
    cabutSesi_(d.ID); audit_({ user: { ID: 'EDITOR', Nama: 'Editor Apps Script', Peran: 'SISTEM' } }, 'RESET_PIN_DIREKTUR', 'Pengguna', d.ID, '', 'Pemulihan PIN dari editor'); flushAudit_();
    Logger.log('🔐 PIN Direktur baru → username: ' + d.Username + ' · PIN: ' + pin + ' (wajib diganti saat login).');
  } finally { lepasKunci_(); }
}
function rotasiSecretSesi() { setProp_('SESSION_SECRET', acak_(64)); Logger.log('✅ SESSION_SECRET dirotasi — semua pengguna harus login ulang.'); }
function cekIntegritasAudit() { var h = periksaRantaiAudit_(); Logger.log(h.ok ? '✅ Rantai audit utuh (' + h.diperiksa + ' baris).' : '⚠ RUSAK: ' + JSON.stringify(h.rusak)); }
/* Perbaiki rantai audit yang terlanjur putus (mis. akibat bug penulisan serentak
 * sebelum v1.3.0, atau baris yang diedit langsung di spreadsheet).
 * Isi catatan TIDAK diubah — hanya kolom Prev & Hash yang dihitung ulang berurutan.
 * Perbaikan ini sendiri dicatat sebagai baris audit RANTAI_DIPERBAIKI. Jalankan dari editor. */
function perbaikiRantaiAudit() {
  if (!ambilKunci_(60000)) throw new Error('Server sedang sibuk. Tunggu sebentar lalu jalankan lagi.');
  try {
    var sebelum = periksaRantaiAudit_();
    if (sebelum.ok) { Logger.log('✅ Rantai audit sudah utuh (' + sebelum.diperiksa + ' baris). Tidak ada yang diperbaiki.'); return; }
    var sh = DB.sheet('Audit_Log'), s = DB.meta('Audit_Log'), lr = sh.getLastRow();
    var iPrev = s._k.indexOf('Prev'), iHash = s._k.indexOf('Hash');
    if (lr < 2) { Logger.log('Audit log kosong.'); return; }
    var rows = sh.getRange(2, 1, lr - 1, s._k.length).getValues();
    var prev = 'GENESIS', n = 0, ubah = 0, tulis = [];
    for (var i = 0; i < rows.length; i++) {
      var r = barisAudit_(s, rows[i]);
      if (!r.ID) { tulis.push([rows[i][iPrev], rows[i][iHash]]); continue; }
      n++;
      var h = isiHashAudit_(r, prev);
      if (r.Prev !== prev || r.Hash !== h) ubah++;
      tulis.push([prev, h]); prev = h;
    }
    sh.getRange(2, iPrev + 1, tulis.length, 2).setValues(tulis);
    setProps_({ AUDIT_LAST_HASH: prev, AUDIT_COUNT: String(n) });
    DB.lupakan();
    audit_({ user: { ID: 'EDITOR', Nama: 'Editor Apps Script', Peran: 'SISTEM' } }, 'RANTAI_DIPERBAIKI', 'Audit_Log', '',
      { rusakDi: sebelum.rusak }, { baris: n, dirantaiUlang: ubah }, 'Perbaikan rantai audit dari editor Apps Script');
    flushAudit_();
    var sesudah = periksaRantaiAudit_();
    Logger.log(sesudah.ok
      ? '✅ Rantai audit diperbaiki. ' + n + ' baris dirantai ulang (' + ubah + ' baris sidik jarinya berubah). Perbaikan ini tercatat sebagai RANTAI_DIPERBAIKI.'
      : '⚠ Masih rusak setelah perbaikan: ' + JSON.stringify(sesudah.rusak));
  } finally { lepasKunci_(); }
}
/* HANYA MEMBACA. Jalankan dari editor sebelum perbaikiRantaiAudit untuk melihat penyebab rantai putus,
 * dan apakah ada nomor data yang ganda atau loncat (jejak dua penyimpanan bersamaan sebelum v1.3.2). */
function diagnosaData() {
  if (!ambilKunci_(60000)) throw new Error('Server sedang sibuk. Tunggu sebentar lalu jalankan lagi.');
  try {
    var s = DB.meta('Audit_Log'), sh = DB.sheet('Audit_Log'), lr = sh.getLastRow(), rows = lr > 1 ? sh.getRange(2, 1, lr - 1, s._k.length).getValues() : [];
    var prev = 'GENESIS', putus = [], isi = [], n = 0;
    rows.forEach(function (sel, i) {
      var r = barisAudit_(s, sel); if (!r.ID) return; n++;
      if (r.Prev !== prev) putus.push('baris ' + (i + 2) + ' · ' + r.ID + ' · ' + r.Waktu + ' · ' + r.Aksi);
      if (isiHashAudit_(r, r.Prev) !== r.Hash) isi.push('baris ' + (i + 2) + ' · ' + r.ID + ' · ' + r.Waktu + ' · ' + r.Aksi);
      prev = r.Hash;
    });
    Logger.log('=== DIAGNOSA v' + APP_VERSION + ' (hanya membaca, tidak mengubah apa pun) ===');
    Logger.log('Audit: ' + n + ' baris di sheet, ' + prop_('AUDIT_COUNT', '0') + ' menurut catatan sistem.');
    Logger.log('• Sambungan putus (catatan tertimpa/hilang karena penyimpanan bersamaan): ' + putus.length); putus.slice(0, 15).forEach(function (x) { Logger.log('    ' + x); });
    Logger.log('• Isi baris berubah setelah dicatat (diedit di spreadsheet): ' + isi.length); isi.slice(0, 15).forEach(function (x) { Logger.log('    ' + x); });
    var masalah = 0;
    Object.keys(SCHEMA).forEach(function (t) {
      var m = DB.meta(t), shT, nomor = {}, ganda = [], maks = 0, min = Infinity, loncat = [], pola = new RegExp('^' + (m.awalan || t.slice(0, 3).toUpperCase()) + '-(\\d+)$');
      try { shT = DB.sheet(t); } catch (e) { return; }
      var l = shT.getLastRow(); if (l < 2) return;
      shT.getRange(2, m._k.indexOf(m.pk) + 1, l - 1, 1).getValues().forEach(function (x) { var c = pola.exec(String(x[0])); if (!c) return; var q = Number(c[1]); if (nomor[q]) ganda.push(String(x[0])); nomor[q] = 1; maks = Math.max(maks, q); min = Math.min(min, q); });
      for (var q = min; q < maks; q++) if (!nomor[q]) loncat.push(q);
      if (ganda.length || loncat.length) { masalah++; Logger.log('• ' + t + ': ' + (ganda.length ? 'NOMOR GANDA ' + ganda.slice(0, 10).join(', ') + (ganda.length > 10 ? ' …' : '') : '') + (ganda.length && loncat.length ? ' · ' : '') + (loncat.length ? loncat.length + ' nomor loncat (mis. ' + loncat.slice(0, 8).join(', ') + ')' : '')); }
    });
    Logger.log(masalah ? 'Catatan: nomor loncat bisa wajar (penyimpanan yang dibatalkan, akun demo yang dibuang). NOMOR GANDA perlu ditinjau.' : '• Nomor data semua tabel: tidak ada yang ganda atau loncat.');
    return { audit: n, putus: putus.length, isi: isi.length, tabelBermasalah: masalah };
  } finally { lepasKunci_(); }
}
function matikanKeepWarm() { DB.update('Pengaturan', 'KEEP_WARM', { Nilai: 'TIDAK' }); Logger.log('Keep-warm dimatikan.'); }
function cekPerforma() { Logger.log(JSON.stringify(apiPanelSistem_().data, null, 2)); }
/* Mulai data produksi: buat database baru yang bersih (data demo tetap tersimpan di spreadsheet lama) */
function mulaiDataProduksi() {
  if (!ambilKunci_(30000)) throw new Error('Server sedang sibuk. Tunggu sebentar lalu jalankan lagi.');
  try { buatProduksi_(); } finally { lepasKunci_(); }
}
/* Pemanggil wajib sudah memegang kunci skrip */
function buatProduksi_() {
    segarProp_();
    var bawa = ['Pengguna', 'Peran_Izin', 'Pengaturan', 'Aturan_Bisnis', 'Master_Data', 'Aset_Aplikasi', 'Hari_Libur', 'Templat_Tahap', 'Templat_QC', 'DE_Template', 'DE_Template_Versi', 'DE_Pejabat', 'Lokasi_Absen'], salinan = {};
    bawa.forEach(function (t) { salinan[t] = DB.all(t).slice(); });
    salinan.Pengguna = salinan.Pengguna.filter(function (u) { return u.Peran === 'DIREKTUR' || !/@demo\.alfikheir\.id$/.test(u.Email); }).map(function (u) { u.MarketingID = ''; u.LokasiProyek = []; return u; });
    var dirIds = salinan.Pengguna.map(function (u) { return u.ID; });
    salinan.DE_Pejabat = salinan.DE_Pejabat.filter(function (p) { return dirIds.indexOf(p.PenggunaID) > -1; });
    salinan.Aturan_Bisnis = salinan.Aturan_Bisnis.filter(function (a) { return ['KUOTA_BANK', 'PERSETUJUAN_KEUANGAN'].indexOf(a.Kode) === -1 || a.Oleh !== 'DEMO'; });
    var root = DriveApp.getFolderById(prop_('FOLDER_ROOT')), lama = {};
    DB_GRUP.forEach(function (g) { lama[g] = prop_('SS_' + g); try { DriveApp.getFileById(lama[g]).setName('ARSIP DEMO — ' + DB_NAMA[g]); } catch (e) { } delProp_('SS_' + g); });
    Object.keys(PROPS_().getProperties()).forEach(function (k) { if (/^(SEQ_|AUDIT_|ANTRIAN_|REV_|CRM_SYNC|DETEKSI_WA|CADANGAN)/.test(k)) delProp_(k); });
    _SS_MEMO = {}; DB.lupakan();
    DB_GRUP.forEach(function (g) { var ss = SpreadsheetApp.create('🗃️ AKP — ' + DB_NAMA[g]); DriveApp.getFileById(ss.getId()).moveTo(root); setProp_('SS_' + g, ss.getId()); _SS_MEMO[g] = ss; Object.keys(SCHEMA).filter(function (t) { return SCHEMA[t].db === g; }).forEach(function (t) { siapkanSheet_(ss, t); }); var s1 = ss.getSheetByName('Sheet1'); if (s1) ss.deleteSheet(s1); });
    bawa.forEach(function (t) { if (salinan[t].length) DB.insert(t, salinan[t]); });
    setProp_('MODE_DEMO', 'TIDAK');
    setSetting_(null, 'ABSEN_MULAI', hariIni_(), 'ABSENSI');
    audit_({ user: { ID: 'EDITOR', Nama: 'Editor Apps Script', Peran: 'SISTEM' } }, 'MULAI_PRODUKSI', 'Sistem', '', null, { arsipDemo: lama }); flushAudit_(); periksaRantaiAudit_();
    DB.bersihkanSemuaCache();
    Logger.log('✅ Database produksi baru siap. Data demo diarsipkan (nama spreadsheet diawali "ARSIP DEMO").');
    Logger.log('   Akun staf demo tidak dibawa. Buat akun staf asli dari Pengaturan → Pengguna & Peran.');
}

/* =====================================================================
 * DATA DEMO — fiktif, tanpa data pribadi asli. Foto = ilustrasi di repo.
 * ===================================================================== */
function isiDataDemo_(opsi) {
  var seed = 20261127; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); } function pilih(a) { return a[Math.floor(rnd() * a.length)]; }
  function hex(n) { var s = ''; while (s.length < n) s += Math.floor(rnd() * 16).toString(16); return s; }
  var H = hariIni_(), now = nowIso_(), dir = opsi.direktur, pinDemo = opsi.pinDemo;
  function mundur(n) { return tambahHari_(H, -n); }
  function waktu(tgl, jam) { return new Date(tglUtc_(tgl) + ((jam == null ? ri(8, 16) : jam) - 7) * 3600000 + ri(0, 59) * 60000).toISOString(); }
  function akun(o) { var salt = Utilities.getUuid(), pin = pinDemo || pinAcak_(); if (!pinDemo) _PIN_STAF_DEMO.push(o.Username + ' · ' + pin); return Object.assign({ PinHash: hashPin_(pin, salt), PinSalt: salt, WajibGantiPin: pinDemo ? '' : 'YA', Aktif: 'YA', GagalPin: 0, LokasiProyek: [], LingkupData: 'SENDIRI', Dibuat: now, Diperbarui: now }, o); }
  if (pinDemo) {   // Mode Demo browser: Direktur bernama fiktif agar data contoh terasa nyata
    DB.update('Pengguna', dir.ID, { Nama: 'Hendra Saputra', WhatsApp: '081200000001' });
    DB.update('DE_Pejabat', DB.one('DE_Pejabat', function (p) { return p.PenggunaID === dir.ID; }).ID, { Nama: 'Hendra Saputra' });
    dir = Object.assign({}, dir, { Nama: 'Hendra Saputra' });
  }

  // --- master marketing & akun staf demo ---
  var mk = DB.insert('Master_Marketing', [['Rian Pratama', 'Staf'], ['Siti Nurhaliza', 'Staf'], ['Ahmad Fauzi', 'Agen mitra'], ['Dewi Lestari', 'Referral'], ['Tim Digital Ads', 'Kanal iklan']].map(function (m, i) { return { Nama: m[0], Tipe: m[1], WhatsApp: '08120000' + (1100 + i), Foto: 'demo:assets/demo/avatar-' + (i + 1) + '.svg', Aktif: 'YA', Dibuat: now }; }));
  var P = DB.insert('Proyek', [
    { Kode: 'AKP1', Nama: 'AKP 1 Grand Residence', Lokasi: 'Pontianak Utara, Kalbar', Tipe: 'Subsidi', LuasLahan: 9800, JumlahKavling: 30, JumlahSubsidi: 30, JumlahKomersial: 0, HargaTipe: { '36/60': 175000000 }, RAB: 3600000000, Lat: -0.0021, Lng: 109.3356, RadiusM: 300, Foto: 'demo:assets/demo/proyek-1.svg', Aktif: 'YA', Dibuat: now },
    { Kode: 'AKP2', Nama: 'AKP 2 Graha Akasia', Lokasi: 'Pontianak Barat, Kalbar', Tipe: 'Komersial', LuasLahan: 26500, JumlahKavling: 88, JumlahSubsidi: 0, JumlahKomersial: 88, HargaTipe: { '45/90': 182000000, '36/72': 168000000 }, RAB: 12800000000, Lat: -0.0264, Lng: 109.3421, RadiusM: 300, Foto: 'demo:assets/demo/proyek-2.svg', Aktif: 'YA', Dibuat: now },
    { Kode: 'AKP3', Nama: 'AKP 3 Kheir Harmoni', Lokasi: 'Sungai Raya, Kubu Raya', Tipe: 'Campuran', LuasLahan: 7600, JumlahKavling: 24, JumlahSubsidi: 12, JumlahKomersial: 12, HargaTipe: { '36/72': 168000000, '45/90': 195000000 }, RAB: 3900000000, Lat: -0.0712, Lng: 109.3698, RadiusM: 300, Foto: 'demo:assets/demo/proyek-3.svg', Aktif: 'YA', Dibuat: now },
    { Kode: 'AKP5', Nama: 'AKP 5 Kheir Asri', Lokasi: 'Siantan, Mempawah', Tipe: 'Subsidi', LuasLahan: 15200, JumlahKavling: 48, JumlahSubsidi: 48, JumlahKomersial: 0, HargaTipe: { '36/72': 168000000 }, RAB: 6400000000, Lat: 0.0412, Lng: 109.3118, RadiusM: 300, Foto: 'demo:assets/demo/proyek-4.svg', Aktif: 'YA', Dibuat: now }
  ]);
  var TH = DB.insert('Tahap_Proyek', [{ ProyekID: P[0].ID, Kode: 'T1', Nama: 'Tahap 1', Urut: 1, Aktif: 'YA' }, { ProyekID: P[1].ID, Kode: 'T3', Nama: 'Tahap 3', Urut: 3, Aktif: 'YA' }, { ProyekID: P[2].ID, Kode: 'T1', Nama: 'Tahap 1', Urut: 1, Aktif: 'YA' }, { ProyekID: P[3].ID, Kode: 'T1', Nama: 'Tahap 1', Urut: 1, Aktif: 'YA' }]);
  var staf = DB.insert('Pengguna', [
    akun({ Username: 'sri', Nama: 'Sri Wahyuni', WhatsApp: '081200000900', Email: 'sri@demo.alfikheir.id', Peran: 'MANAGER', LingkupData: 'SEMUA' }),
    akun({ Username: 'rian', Nama: 'Rian Pratama', WhatsApp: '081200001100', Email: 'rian@demo.alfikheir.id', Peran: 'MARKETING', MarketingID: mk[0].ID }),
    akun({ Username: 'siti', Nama: 'Siti Nurhaliza', WhatsApp: '081200001101', Email: 'siti@demo.alfikheir.id', Peran: 'MARKETING', MarketingID: mk[1].ID }),
    akun({ Username: 'citra', Nama: 'Citra Lestari', WhatsApp: '081200002001', Email: 'citra@demo.alfikheir.id', Peran: 'ADMIN_KPR', LingkupData: 'SEMUA' }),
    akun({ Username: 'syarif', Nama: 'Syarif Hidayat', WhatsApp: '081200003001', Email: 'syarif@demo.alfikheir.id', Peran: 'PENGAWAS', LokasiProyek: [P[0].ID, P[1].ID] }),
    akun({ Username: 'hendro', Nama: 'Hendro Wibowo', WhatsApp: '081200003002', Email: 'hendro@demo.alfikheir.id', Peran: 'PENGAWAS', LokasiProyek: [P[2].ID, P[3].ID] }),
    akun({ Username: 'rizki', Nama: 'Ahmad Rizki', WhatsApp: '081200004001', Email: 'rizki@demo.alfikheir.id', Peran: 'PEMBELIAN' }),
    akun({ Username: 'budi', Nama: 'Budi Hartono', WhatsApp: '081200005001', Email: 'budi@demo.alfikheir.id', Peran: 'KEUANGAN' })
  ]);
  DB.updateMany('Master_Marketing', [{ ID: mk[0].ID, PenggunaID: staf[0].ID }, { ID: mk[1].ID, PenggunaID: staf[1].ID }]);
  var U = { rian: staf[0], siti: staf[1], citra: staf[2], syarif: staf[3], hendro: staf[4], rizki: staf[5], budi: staf[6] };
  var pengawasProyek = {}; pengawasProyek[P[0].ID] = U.syarif; pengawasProyek[P[1].ID] = U.syarif; pengawasProyek[P[2].ID] = U.hendro; pengawasProyek[P[3].ID] = U.hendro;
  DB.insert('Aturan_Bisnis', [{ Kode: 'PERSETUJUAN_KEUANGAN', Nilai: { tingkat: [{ maks: 10000000, penyetuju: ['KEUANGAN'] }, { maks: 0, penyetuju: ['DIREKTUR'] }] }, Versi: 1, BerlakuMulai: '2022-01-01', Dibuat: now, Oleh: 'DEMO', Alasan: 'Contoh batas persetujuan (ubah sebelum go-live)' },
    { Kode: 'KUOTA_BANK', Nilai: { 'BTN Syariah': 40, 'BTN Konvensional': 60, 'Mandiri': 30 }, Versi: 1, BerlakuMulai: '2022-01-01', Dibuat: now, Oleh: 'DEMO', Alasan: 'Contoh kuota' },
    { Kode: 'TARGET_AKAD_BULANAN', Nilai: 12, Versi: 2, BerlakuMulai: '2022-01-01', Dibuat: now, Oleh: 'DEMO', Alasan: 'Contoh target' }]);

  // --- unit ---
  var units = [];
  function buatUnit(p, th, blok, dari, sampai, tipe, seg, lt, lb, harga) { for (var n = dari; n <= sampai; n++) units.push({ Kode: kodeUnit_(p, th, blok, n), ProyekID: p.ID, TahapID: th.ID, Blok: blok, Nomor: String(n), Tipe: tipe, Segmen: seg, LuasTanah: lt, LuasBangunan: lb, HargaStandar: harga, StatusJual: 'TERSEDIA', StatusBangun: 'BELUM', StatusKhusus: '', VersiTahap: 0, Progres: 0, Hook: n === dari || n === sampai ? 'YA' : '', Foto: 'demo:assets/demo/rumah-' + (lb >= 45 ? '45' : '36') + '.svg', Diperbarui: now }); }
  buatUnit(P[0], TH[0], 'A', 1, 16, '36/60', 'Subsidi', 60, 36, 175000000); buatUnit(P[0], TH[0], 'B', 1, 14, '36/60', 'Subsidi', 60, 36, 175000000);
  buatUnit(P[1], TH[1], 'A', 1, 44, '45/90', 'Komersial', 90, 45, 182000000); buatUnit(P[1], TH[1], 'B', 1, 24, '36/72', 'Komersial', 72, 36, 168000000); buatUnit(P[1], TH[1], 'C', 1, 20, '45/90', 'Komersial', 90, 45, 182000000);
  buatUnit(P[2], TH[2], 'A', 1, 12, '36/72', 'Subsidi', 72, 36, 168000000); buatUnit(P[2], TH[2], 'B', 1, 12, '45/90', 'Komersial', 90, 45, 195000000);
  buatUnit(P[3], TH[3], 'A', 1, 24, '36/72', 'Subsidi', 72, 36, 168000000); buatUnit(P[3], TH[3], 'B', 1, 24, '36/72', 'Subsidi', 72, 36, 168000000);
  var uIdx = indeks_(units, 'Kode');
  uIdx['AKP2-T3-C-001'].StatusKhusus = 'KANTOR'; uIdx['AKP2-T3-C-020'].StatusKhusus = 'BELUM_RILIS'; uIdx['AKP5-T1-B-024'].StatusKhusus = 'TIDAK_DIJUAL'; uIdx['AKP3-T1-B-012'].StatusKhusus = 'TANAH_KAPLING';

  // --- konsumen & transaksi ---
  var depan = ['Budi', 'Dewi', 'Hendra', 'Siti', 'Agus', 'Rizky', 'Tri', 'Maya', 'Fajar', 'Joko', 'Ratna', 'Eko', 'Rina', 'Andi', 'Wulan', 'Yusuf', 'Nur', 'Fitri', 'Arif', 'Lina', 'Dimas', 'Sri', 'Bayu', 'Indah', 'Hadi', 'Ayu', 'Rudi', 'Tika', 'Ilham', 'Mega', 'Reza', 'Putri', 'Yoga', 'Sari', 'Taufik', 'Nanda', 'Galih', 'Desi', 'Irfan', 'Lestari'];
  var belakang = ['Santoso', 'Anggraini', 'Wijaya', 'Aminah', 'Kurniawan', 'Febrian', 'Wulandari', 'Indah', 'Sidiq', 'Anwar', 'Sari', 'Prasetyo', 'Marlina', 'Saputra', 'Hidayat', 'Rahman', 'Permata', 'Gunawan', 'Utami', 'Ramadhan', 'Pratiwi', 'Nugroho', 'Lubis', 'Siregar', 'Syahputra', 'Kusuma', 'Halim', 'Firmansyah'];
  var dipakai = {}, namaList = [];
  while (namaList.length < 128) { var nm = pilih(depan) + ' ' + pilih(belakang); if (!dipakai[nm]) { dipakai[nm] = 1; namaList.push(nm); } }
  var distribusi = [];
  [[1, 10], [2, 9], [3, 7], [4, 4], [5, 7], [6, 5], [7, 7], [8, 5], [9, 3], [10, 37], [11, 22], [0, 12]].forEach(function (x) { for (var i = 0; i < x[1]; i++) distribusi.push(x[0]); });
  var durasi = { 2: [1, 6], 3: [2, 10], 4: [1, 3], 5: [1, 3], 6: [2, 5], 7: [2, 7], 8: [5, 12], 9: [1, 3], 10: [1, 4], 11: [30, 75] };
  var ksmRows = [], trxRows = [], rwRows = [], dokRows = [], keuRows = [], tagRows = [], psgRows = [];
  var ksmIds = DB.idBaru('Konsumen', 128), trxIds = DB.idBaru('Transaksi_Unit', 128), seqReg = {};
  var tersedia = {}; P.forEach(function (p) { tersedia[p.ID] = units.filter(function (u) { return u.ProyekID === p.ID && !u.StatusKhusus; }).map(function (u) { return u.Kode; }); });
  function ambilUnit(pid) { var l = tersedia[pid]; if (!l.length) return null; var i = Math.floor(rnd() * l.length); return l.splice(i, 1)[0]; }
  var mktBobot = [0, 0, 0, 1, 1, 1, 2, 2, 3, 4], adminKpr = U.citra;
  function catat(trx, kid, no, tgl, oleh, arah, ekstra, bukti, siklus) {
    var sel = arah === 'MAJU' && rnd() < 0.18 ? ri(1, 3) : 0, tc = tambahHari_(tgl, sel);
    if (tc > H) { sel = selisihHari_(tgl, H); tc = H; }
    rwRows.push({ TransaksiID: trx, KonsumenID: kid, StatusNo: no, Siklus: siklus || 1, Arah: arah || 'MAJU', TglKejadian: tgl, TglCatat: waktu(tc), Oleh: oleh.ID, OlehNama: oleh.Nama, Catatan: no === 2 ? pilih(['Survey lokasi bersama keluarga', 'Kunjungan unit contoh', 'Konsultasi KPR di kantor pemasaran']) : '', Kendala: '', BuktiID: bukti || '', Selisih: sel, Ekstra: ekstra || null });
  }
  function bayar(o) { keuRows.push(Object.assign({ Status: 'DISETUJUI', Pengaju: U.budi.ID, PengajuNama: U.budi.Nama, Persetujuan: [{ oleh: dir.ID, nama: dir.Nama, peran: 'DIREKTUR', keputusan: 'DISETUJUI', waktu: waktu(o.Tanggal, 15), tingkat: 1 }], BuktiID: 'demo:assets/demo/bukti-transfer.svg', Sumber: 'MANUAL', Dibuat: waktu(o.Tanggal, 10), Diperbarui: waktu(o.Tanggal, 15) }, o)); }
  var hb = 0, jeda = 0;
  for (var i = 0; i < 128; i++) {
    var target = distribusi[i], batal = target === 0; if (batal) target = ri(3, 7);
    var proyek = target === 11 && rnd() < 0.5 ? P[0] : pilih([P[1], P[1], P[1], P[3], P[3], P[2]]);
    var historis = proyek === P[0], mkt = mk[pilih(mktBobot)], oleh = mkt.ID === mk[1].ID ? U.siti : U.rian;
    var jalur = target >= 4 && target <= 10 ? 'KPR' : (target === 3 || target === 11) ? pilih(['KPR', 'KPR', 'KPR', 'CASH_KERAS', 'CASH_BERTAHAP']) : 'KPR';
    if (target === 3 && i % 9 === 0) jalur = 'KAPLING';
    var langkah = [], total = 0;
    for (var s = 2; s <= target; s++) { if (jalur !== 'KPR' && s > 3 && s < 11) continue; var dd = durasi[s]; var d = ri(dd[0], dd[1]); langkah.push([s, d]); total += d; }
    var lag = batal ? ri(5, 150) : target <= 2 ? (rnd() < 0.55 ? ri(0, 12) : ri(13, 75)) : target <= 9 ? (rnd() < 0.2 ? ri(7, 16) : ri(0, 5)) : target === 10 ? ri(2, 165) : ri(1, 120);
    if (historis) lag = ri(200, 700);
    var tglMasuk = tambahHari_(H, -(total + lag)), kid = ksmIds[i], tid = trxIds[i];
    var th = tglMasuk.slice(0, 4); seqReg[th] = (seqReg[th] || 0) + 1;
    var nikNo = '6171' + String(ri(10, 99)) + String(ri(100000, 999999)) + String(ri(1000, 9999));
    var nikada = !(target === 5 && i % 5 === 0);
    ksmRows.push({ ID: kid, NoReg: 'REG-' + th + '-' + ('000' + seqReg[th]).slice(-4), Nama: namaList[i], WhatsApp: '08' + pilih(['12', '13', '21', '52', '57', '78', '81']) + String(ri(10000000, 99999999)), NIKHash: nikada ? hashNik_(nikNo) : '', NIKMask: nikada ? maskNik_(nikNo) : '', NIKEnc: nikada ? enkripsi_(nikNo) : '', Alamat: 'Jl. ' + pilih(['Merdeka', 'Gajah Mada', 'Ahmad Yani', 'Tanjungpura', 'Sungai Raya Dalam', 'Purnama', 'Perdana', 'Imam Bonjol']) + ' No. ' + ri(1, 120) + ', ' + pilih(['Pontianak Barat', 'Pontianak Kota', 'Pontianak Selatan', 'Sungai Raya', 'Siantan']), Pekerjaan: pilih(MASTER_BAWAAN.PEKERJAAN.slice(0, 8)), Penghasilan: ri(35, 140) * 100000, StatusNikah: pilih(['Menikah', 'Menikah', 'Belum menikah']), Sumber: pilih(MASTER_BAWAAN.SUMBER), MarketingID: mkt.ID, TglMasuk: tglMasuk, DataHistoris: historis ? 'YA' : '', BatchID: historis ? 'IMP-DEMO' : '', Catatan: '', Dibuat: waktu(tglMasuk), DibuatOleh: oleh.ID, Diperbarui: now });
    if (ksmRows[i].StatusNikah === 'Menikah' && rnd() < 0.7) psgRows.push({ KonsumenID: kid, Nama: pilih(depan) + ' ' + namaList[i].split(' ')[1], WhatsApp: '', NIKMask: '', Pekerjaan: pilih(['Ibu rumah tangga', 'Karyawan swasta', 'Wiraswasta', 'PNS']), Penghasilan: ri(0, 60) * 100000 });
    var unitKode = '', tgl = tglMasuk, bank = pilih(['BTN Syariah', 'BTN Konvensional', 'BTN Konvensional', 'Mandiri', 'BSN', 'Kalbar']), harga = 0, siklus = 1;
    catat(tid, kid, 1, tglMasuk, oleh, historis ? 'IMPOR' : 'MAJU');
    langkah.forEach(function (l) {
      tgl = tambahHari_(tgl, l[1]); if (tgl > H) tgl = H;
      var no = l[0], ol = (no >= 4 && no <= 10) || no === 11 ? adminKpr : oleh, bukti = BUKTI_STATUS[no] ? (no === 3 ? 'demo:assets/demo/bukti-transfer.svg' : 'demo:assets/demo/dokumen-bank.svg') : '';
      if (no === 3) {
        unitKode = ambilUnit(proyek.ID) || ambilUnit(P[1].ID); var u = uIdx[unitKode]; harga = u.HargaStandar - (rnd() < 0.3 ? ri(1, 5) * 1000000 : 0);
        if (jalur === 'KAPLING') { unitKode = 'AKP3-T1-B-012'; harga = 85000000; tersedia[P[2].ID] = tersedia[P[2].ID].filter(function (x) { return x !== unitKode; }); }
        var fee = u && u.Segmen === 'Komersial' ? 10000000 : 5000000;
        bayar({ Tanggal: tgl, Jenis: 'MASUK', Kategori: 'Booking fee', ProyekID: uIdx[unitKode].ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: fee, Keterangan: 'Booking fee ' + namaList[i] + ' · ' + unitKode, Sumber: 'BOOKING', Status: selisihHari_(tgl, H) <= 2 && !historis ? 'MENUNGGU' : 'DISETUJUI', Persetujuan: selisihHari_(tgl, H) <= 2 && !historis ? [] : [{ oleh: U.budi.ID, nama: U.budi.Nama, peran: 'KEUANGAN', keputusan: 'DISETUJUI', waktu: waktu(tgl, 16), tingkat: 1 }], Pengaju: oleh.ID, PengajuNama: oleh.Nama });
        catat(tid, kid, 3, tgl, ol, historis ? 'IMPOR' : 'MAJU', { unit: unitKode, jalur: jalur, nominal: fee, harga: harga }, bukti);
        return;
      }
      if (no === 7 && jalur === 'KPR' && hb < 3 && target >= 8 && rnd() < 0.4) { catat(tid, kid, 7, tgl, ol, 'MAJU', { bank: bank }, bukti); hb++; var lama = bank; bank = pilih(['BTN Syariah', 'Mandiri', 'BSN']); siklus = 2; tgl = tambahHari_(tgl, ri(5, 9)); if (tgl > H) tgl = H; catat(tid, kid, 7, tgl, ol, 'HASIL_BANK', { hasil: pilih(['Turun Plafon', 'Pindah Bank']), bankLama: lama, bankBaru: bank, siklusLama: 1 }, bukti, 2); return; }
      catat(tid, kid, no, tgl, ol, historis ? 'IMPOR' : 'MAJU', no === 7 ? { bank: bank } : null, bukti, siklus);
    });
    var u2 = unitKode ? uIdx[unitKode] : null, t = { ID: tid, KonsumenID: kid, UnitKode: unitKode, Jalur: jalur, Bank: jalur === 'KPR' && target >= 7 ? bank : '', HargaDeal: harga, Plafon: jalur === 'KPR' && target >= 8 ? Math.round(harga * 0.9 / 1000000) * 1000000 : 0, DP: u2 && u2.Segmen === 'Komersial' ? Math.round(harga * 0.1) : 0, Siklus: siklus, StatusNo: target, TglStatus: tgl, Aktif: batal ? '' : 'YA', Lunas: '', Menunggu: '', MenungguMulai: '', MenungguSampai: '', PerkiraanAkad: target >= 8 && target < 10 ? tambahHari_(H, ri(3, 12)) : '', DanaAkadSiap: target >= 9 ? 'YA' : '', MarketingID: mkt.ID, DataHistoris: historis ? 'YA' : '', BatchID: historis ? 'IMP-DEMO' : '', Dibuat: waktu(tglMasuk), Diperbarui: now, Batal: batal ? 'YA' : '', TglBatal: batal ? tambahHari_(tgl, ri(2, 6)) > H ? H : tambahHari_(tgl, ri(2, 6)) : '', AlasanBatal: batal ? pilih(MASTER_BAWAAN.ALASAN_BATAL.slice(0, 4)) : '' };
    if (!batal && target >= 5 && target <= 8 && jeda < 2 && rnd() < 0.15) { jeda++; t.Menunggu = 'YA'; t.MenungguMulai = mundur(ri(1, 4)); t.MenungguSampai = tambahHari_(t.MenungguMulai, 14); rwRows.push({ TransaksiID: tid, KonsumenID: kid, StatusNo: target, Siklus: 1, Arah: 'JEDA', TglKejadian: t.MenungguMulai, TglCatat: waktu(t.MenungguMulai), Oleh: adminKpr.ID, OlehNama: adminKpr.Nama, Catatan: '', Kendala: pilih(['Nunggu Surat Cerai', 'Pergantian KK']), Selisih: 0, Ekstra: { sampai: t.MenungguSampai } }); }
    // pembayaran lanjutan
    if (u2 && !batal) {
      var tglAkad = (rwRows.filter(function (r) { return r.TransaksiID === tid && r.StatusNo === 10; })[0] || {}).TglKejadian;
      if (jalur === 'KPR' && tglAkad) {
        if (t.DP) bayar({ Tanggal: tambahHari_(tglAkad, -ri(3, 10)), Jenis: 'MASUK', Kategori: 'Uang muka (DP)', ProyekID: u2.ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: t.DP - 10000000, Keterangan: 'Pelunasan DP ' + namaList[i] });
        var cair = tambahHari_(tglAkad, ri(10, 30)), tglST = (rwRows.filter(function (r) { return r.TransaksiID === tid && r.StatusNo === 11; })[0] || {}).TglKejadian;
        if (tglST && cair > tglST) cair = tambahHari_(tglAkad, 7);
        if (cair <= H && (tglST || rnd() < 0.85)) { bayar({ Tanggal: cair, Jenis: 'MASUK', Kategori: 'Pencairan KPR', ProyekID: u2.ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: harga - (t.DP || (u2.Segmen === 'Komersial' ? 10000000 : 5000000)), Keterangan: 'Pencairan KPR ' + (t.Bank || bank) + ' · ' + namaList[i] }); t.Lunas = 'YA'; }
      }
      if (jalur === 'CASH_KERAS' && target >= 3) { var tl = tambahHari_(tgl, -ri(0, 5)); bayar({ Tanggal: tl < tglMasuk ? tglMasuk : tl, Jenis: 'MASUK', Kategori: 'Pelunasan', ProyekID: u2.ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: harga - 10000000, Keterangan: 'Pelunasan cash keras ' + namaList[i] }); t.Lunas = 'YA'; }
      if (jalur === 'KAPLING' && target >= 3) { bayar({ Tanggal: tgl, Jenis: 'MASUK', Kategori: 'Pelunasan', ProyekID: u2.ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: harga - 5000000, Keterangan: 'Pelunasan kapling ' + namaList[i] }); t.Lunas = 'YA'; }
      if (jalur === 'CASH_BERTAHAP') {
        var sisaC = harga - 10000000, per = Math.round(sisaC / 6);
        for (var c = 1; c <= 6; c++) { var jt = tambahHari_(tgl, 30 * c), lunasC = jt < H && (target === 11 || rnd() < 0.85); tagRows.push({ TransaksiUnitID: tid, KonsumenID: kid, Jenis: 'Cicilan', Ke: c, Nominal: per, JatuhTempo: jt, Dibayar: lunasC ? per : 0, Status: lunasC ? 'LUNAS' : 'BELUM', Dibuat: now }); if (lunasC) bayar({ Tanggal: jt, Jenis: 'MASUK', Kategori: 'Cicilan', ProyekID: u2.ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: per, Keterangan: 'Cicilan ke-' + c + ' ' + namaList[i] }); }
        if (target === 11) t.Lunas = 'YA';
      }
      u2.StatusJual = target >= 10 ? 'AKAD' : target >= 6 ? 'PROSES' : 'BOOKING';
    }
    if (batal && u2) {
      var dib = keuRows.filter(function (x) { return x.TransaksiUnitID === tid && x.Status === 'DISETUJUI'; }).reduce(function (a, x) { return a + x.Nominal; }, 0), kmb = Math.round(dib / 2);
      rwRows.push({ TransaksiID: tid, KonsumenID: kid, StatusNo: target, Siklus: 1, Arah: 'BATAL', TglKejadian: t.TglBatal, TglCatat: waktu(t.TglBatal), Oleh: dir.ID, OlehNama: dir.Nama, Catatan: t.AlasanBatal, Selisih: 0, Ekstra: { dibayar: dib, potongan: 50, dikembalikan: kmb, ditahan: dib - kmb } });
      if (kmb) keuRows.push({ Tanggal: t.TglBatal, Jenis: 'KELUAR', Kategori: 'Pengembalian DP (pembatalan)', ProyekID: u2.ProyekID, UnitKode: unitKode, KonsumenID: kid, TransaksiUnitID: tid, Nominal: kmb, Keterangan: 'Pengembalian 50% dari ' + rupiah_(dib) + ' · ' + namaList[i], BuktiID: selisihHari_(t.TglBatal, H) > 10 ? 'demo:assets/demo/bukti-transfer.svg' : '', Status: selisihHari_(t.TglBatal, H) > 10 ? 'DISETUJUI' : 'DRAFT', Pengaju: U.budi.ID, PengajuNama: U.budi.Nama, Persetujuan: selisihHari_(t.TglBatal, H) > 10 ? [{ oleh: dir.ID, nama: dir.Nama, peran: 'DIREKTUR', keputusan: 'DISETUJUI', waktu: waktu(t.TglBatal, 15), tingkat: 1 }] : [], Sumber: 'PEMBATALAN', Dibuat: waktu(t.TglBatal), Diperbarui: now });
      u2.StatusJual = 'TERSEDIA'; tersedia[u2.ProyekID].push(unitKode);
    }
    if (historis && !batal) t.Lunas = 'YA';
    trxRows.push(t);
    // berkas konsumen
    if (target >= 4 || (target >= 3 && i % 3 === 0)) {
      var jenisD = ['KTP', 'KK', 'SLIP_GAJI', 'REKENING_KORAN', 'NPWP', 'BUKU_NIKAH'], tglDok = tambahHari_(tglMasuk, 5);
      jenisD.forEach(function (j, x) {
        if (target < 6 && x > 2 && rnd() < 0.6) return;
        var st = target >= 6 ? 'Lengkap' : (j === 'SLIP_GAJI' && i % 4 === 0 ? 'Perlu perbaikan' : 'Diterima');
        dokRows.push({ KonsumenID: kid, TransaksiID: tid, Jenis: j, Versi: 1, FileID: 'demo:assets/demo/' + (j === 'KTP' ? 'berkas-ktp' : 'dokumen') + '.svg', NamaFile: j + '_' + ksmRows[i].NoReg + '.jpg', Mime: 'image/svg+xml', Ukuran: ri(180, 900) * 1000, Status: st, Pemeriksa: adminKpr.ID, PemeriksaNama: adminKpr.Nama, TglPeriksa: waktu(tglDok), Catatan: st === 'Perlu perbaikan' ? 'Slip gaji 3 bulan terakhir belum lengkap' : '', Diunggah: waktu(tglDok), DiunggahOleh: oleh.ID, DiunggahNama: oleh.Nama });
      });
      [[3, 'BUKTI_BAYAR'], [4, 'SLIK'], [7, 'TANDA_TERIMA_BANK'], [8, 'SP3K'], [10, 'AKAD'], [11, 'BAST']].forEach(function (b) { if (target >= b[0] && (jalur === 'KPR' || b[0] === 3 || b[0] === 11)) dokRows.push({ KonsumenID: kid, TransaksiID: tid, Jenis: b[1], Versi: 1, FileID: 'demo:assets/demo/' + (b[0] === 3 ? 'bukti-transfer' : 'dokumen-bank') + '.svg', NamaFile: b[1] + '_' + ksmRows[i].NoReg + '.pdf', Mime: 'image/svg+xml', Ukuran: ri(300, 1800) * 1000, Status: 'Diterima', Diunggah: now, DiunggahOleh: adminKpr.ID, DiunggahNama: adminKpr.Nama }); });
    }
  }
  Object.keys(seqReg).forEach(function (th) { setProp_('SEQ_REG_' + th, String(seqReg[th])); });

  // --- progres pembangunan ---
  var tpl = tahapVersi_(1), prgRows = [], fotoRows = [], qcRows = [], trxPerUnit = {};
  trxRows.forEach(function (t) { if (t.UnitKode && t.Aktif === 'YA') trxPerUnit[t.UnitKode] = t; });
  var antre = 0, tolak = 0;
  units.forEach(function (u, ui) {
    if (u.StatusKhusus) return;
    var t = trxPerUnit[u.Kode], p = P.filter(function (x) { return x.ID === u.ProyekID; })[0], pg = pengawasProyek[u.ProyekID], selesai = 0;
    if (u.ProyekID === P[0].ID) selesai = 9;
    else if (t) selesai = t.StatusNo >= 11 ? 9 : t.StatusNo >= 10 ? ri(6, 9) : t.StatusNo >= 6 ? ri(2, 7) : t.StatusNo >= 3 ? ri(0, 3) : 0;
    else if (ui % 5 === 0) selesai = ri(1, 4);
    if (t && t.Jalur === 'KAPLING') selesai = 0;
    var mulai = selesai || (t && t.StatusNo >= 3) ? mundur(selesai * 12 + ri(5, 20)) : '';
    if (!mulai) return;
    var urutMenunggu = selesai < 9 && antre < 9 && rnd() < 0.45 ? selesai + 1 : 0, urutTolak = !urutMenunggu && selesai < 9 && tolak < 2 && rnd() < 0.15 ? selesai + 1 : 0;
    if (urutMenunggu) antre++; if (urutTolak) tolak++;
    var ids = DB.idBaru('Progres_Fisik', tpl.length), hist = u.ProyekID === P[0].ID;
    tpl.forEach(function (tp, k) {
      var urut = tp.Urut, st = urut <= selesai ? 'TERVERIFIKASI' : urut === urutMenunggu ? 'MENUNGGU' : urut === urutTolak ? 'DITOLAK' : 'BELUM';
      var tAj = urut <= selesai ? tambahHari_(mulai, urut * 11) : mundur(ri(0, 2)); if (tAj > H) tAj = H;
      prgRows.push({ ID: ids[k], UnitKode: u.Kode, Versi: 1, Urut: urut, Nama: tp.Nama, Bobot: tp.Bobot, Status: st, Pengaju: st !== 'BELUM' ? pg.ID : '', PengajuNama: st !== 'BELUM' ? (hist ? 'Data historis' : pg.Nama) : '', TglAjukan: st !== 'BELUM' ? waktu(tAj) : '', Catatan: st === 'MENUNGGU' ? pilih(['Pekerjaan selesai sesuai gambar kerja.', 'Plester dinding luar dan dalam selesai, acian tahap 1.', 'Rangka atap terpasang, siap penutup.']) : '', Verifikator: st === 'TERVERIFIKASI' || st === 'DITOLAK' ? dir.ID : '', VerifikatorNama: st === 'TERVERIFIKASI' || st === 'DITOLAK' ? (hist ? 'Impor IMP-DEMO' : dir.Nama) : '', TglVerifikasi: st === 'TERVERIFIKASI' || st === 'DITOLAK' ? waktu(tambahHari_(tAj, 1) > H ? H : tambahHari_(tAj, 1)) : '', AlasanTolak: st === 'DITOLAK' ? 'Foto tidak menunjukkan kondisi sloof secara utuh, mohon ambil ulang dari sudut lain.' : '', JumlahFoto: hist || st === 'BELUM' ? 0 : 2, Historis: hist ? 'YA' : '' });
      if (!hist && st !== 'BELUM' && fotoRows.length < 900) for (var f = 0; f < 2; f++) {
        var luar = st === 'MENUNGGU' && antre === 3 && f === 1, dLat = (rnd() - 0.5) * (luar ? 0.01 : 0.0016), dLng = (rnd() - 0.5) * (luar ? 0.01 : 0.0016), lat = p.Lat + dLat, lng = p.Lng + dLng, jr = jarakMeter_(p.Lat, p.Lng, lat, lng);
        fotoRows.push({ UnitKode: u.Kode, ProgresID: ids[k], Urut: urut, FileID: 'demo:assets/demo/progres-' + urut + '.svg', Hash: hex(64), Lat: Math.round(lat * 1e6) / 1e6, Lng: Math.round(lng * 1e6) / 1e6, JarakM: jr, LuarRadius: jr > 300 ? 'YA' : '', Oleh: pg.ID, OlehNama: pg.Nama, Waktu: waktu(tAj), Versi: st === 'DITOLAK' ? 1 : 1, Aktif: 'YA' });
      }
    });
    var pr = tpl.reduce(function (a, tp) { return a + (tp.Urut <= selesai ? tp.Bobot : 0); }, 0);
    u.Progres = pr; u.VersiTahap = 1; u.MulaiBangun = mulai; u.PengawasID = pg.ID; u.TargetSelesai = tambahHari_(mulai, ui % 6 === 0 ? 70 : 150);
    u.StatusBangun = hist ? 'SELESAI_HISTORIS' : pr >= 100 ? (t && t.StatusNo >= 10 ? 'SIAP_ST' : (ui % 3 ? 'LOLOS_QC' : 'PROGRES_100')) : 'SEDANG';
    if (u.StatusBangun === 'SIAP_ST' || u.StatusBangun === 'LOLOS_QC') QC_BAWAAN.forEach(function (q, k) { qcRows.push({ UnitKode: u.Kode, Versi: 1, Urut: k + 1, Butir: q[0], Hasil: 'LOLOS', Pemeriksa: dir.ID, PemeriksaNama: dir.Nama, Waktu: waktu(mundur(ri(2, 20))), Catatan: '', FotoID: '' }); });
  });

  // --- keuangan operasional & material ---
  var bulan = seriBulanan_(H.slice(0, 7), 6), proyekAktif = [P[1], P[2], P[3]];
  bulan.forEach(function (b, bi) {
    proyekAktif.forEach(function (p) {
      [['Upah tukang', 30, 70], ['Upah tukang', 25, 60], ['Material', 40, 110], ['Material', 9, 9.9], ['Listrik dan air', 1, 3], ['Alat', 2, 8]].forEach(function (k, x) {
        var tg = b + '-' + ('0' + ri(2, 26)).slice(-2); if (tg > H) tg = mundur(ri(0, 3));
        var nom = k[2] < 10 && k[1] === 9 ? ri(70, 98) * 100000 : ri(k[1], k[2]) * 1000000 + ri(0, 9) * 100000, akhirBln = bi === bulan.length - 1, pending = akhirBln && x === 0 && p === P[1];
        keuRows.push({ Tanggal: tg, Jenis: 'KELUAR', Kategori: k[0], ProyekID: p.ID, UnitKode: '', KonsumenID: '', TransaksiUnitID: '', Nominal: nom, Keterangan: k[0] + ' ' + p.Nama + ' ' + BULAN_ID[Number(b.slice(5)) - 1], BuktiID: 'demo:assets/demo/nota.svg', Status: pending ? 'MENUNGGU' : 'DISETUJUI', Pengaju: k[0] === 'Material' ? U.rizki.ID : U.budi.ID, PengajuNama: k[0] === 'Material' ? U.rizki.Nama : U.budi.Nama, Persetujuan: pending ? [] : [{ oleh: nom > 10000000 ? dir.ID : U.budi.ID, nama: nom > 10000000 ? dir.Nama : U.budi.Nama, peran: nom > 10000000 ? 'DIREKTUR' : 'KEUANGAN', keputusan: 'DISETUJUI', waktu: waktu(tg, 16), tingkat: 1 }], Sumber: 'MANUAL', Dibuat: waktu(tg), Diperbarui: waktu(tg) });
      });
    });
    [['Operasional kantor', 5, 11], ['Pemasaran', 3, 9]].forEach(function (k) { var tg = b + '-' + ('0' + ri(3, 25)).slice(-2); if (tg > H) tg = mundur(1); var nom = ri(k[1], k[2]) * 1000000; keuRows.push({ Tanggal: tg, Jenis: 'KELUAR', Kategori: k[0], ProyekID: P[1].ID, Nominal: nom, Keterangan: k[0] + ' ' + BULAN_ID[Number(b.slice(5)) - 1], BuktiID: 'demo:assets/demo/nota.svg', Status: 'DISETUJUI', Pengaju: U.budi.ID, PengajuNama: U.budi.Nama, Persetujuan: [{ oleh: dir.ID, nama: dir.Nama, peran: 'DIREKTUR', keputusan: 'DISETUJUI', waktu: waktu(tg, 16), tingkat: 1 }], Sumber: 'MANUAL', Dibuat: waktu(tg), Diperbarui: waktu(tg) }); });
  });
  keuRows.push({ Tanggal: mundur(1), Jenis: 'KELUAR', Kategori: 'Perizinan', ProyekID: P[3].ID, Nominal: 7500000, Keterangan: 'Biaya PBG blok B (bukti menyusul)', BuktiID: '', Status: 'DRAFT', Pengaju: U.budi.ID, PengajuNama: U.budi.Nama, Persetujuan: [], Sumber: 'MANUAL', Dibuat: waktu(mundur(1)), Diperbarui: now });
  keuRows.push({ Tanggal: mundur(0), Jenis: 'KELUAR', Kategori: 'Material', ProyekID: P[1].ID, Nominal: 24500000, Keterangan: 'Besi 12mm 120 batang + semen — Blok C', BuktiID: 'demo:assets/demo/nota.svg', Status: 'MENUNGGU', Pengaju: U.rizki.ID, PengajuNama: U.rizki.Nama, Persetujuan: [], Sumber: 'MANUAL', Dibuat: waktu(H, 9), Diperbarui: now });
  // pasangan transaksi pembalik
  var salah = { Tanggal: mundur(20), Jenis: 'MASUK', Kategori: 'Booking fee', ProyekID: P[1].ID, Nominal: 5000000, Keterangan: 'Salah input nominal booking (seharusnya 10 jt)', BuktiID: 'demo:assets/demo/bukti-transfer.svg', Status: 'DIBALIK', Pengaju: U.budi.ID, PengajuNama: U.budi.Nama, Persetujuan: [{ oleh: dir.ID, nama: dir.Nama, peran: 'DIREKTUR', keputusan: 'DISETUJUI', waktu: waktu(mundur(20), 15), tingkat: 1 }], Sumber: 'MANUAL', Dibuat: waktu(mundur(20)), Diperbarui: now };
  keuRows.push(salah);
  keuRows.sort(function (a, b) { return a.Tanggal < b.Tanggal ? -1 : a.Tanggal > b.Tanggal ? 1 : (a.Dibuat < b.Dibuat ? -1 : 1); });
  var nomPer = {}, keuIds = DB.idBaru('Transaksi_Keuangan', keuRows.length);
  keuRows.forEach(function (r, x) { var th = r.Tanggal.slice(0, 4); nomPer[th] = (nomPer[th] || 0) + 1; r.ID = keuIds[x]; r.Nomor = 'TRX-' + th + '-' + ('000' + nomPer[th]).slice(-4); r.Bulan = r.Tanggal.slice(0, 7); r.TingkatPerlu = rantaiSetujuDemo_(r.Nominal); r.UnitKode = r.UnitKode || ''; r.KonsumenID = r.KonsumenID || ''; r.TransaksiUnitID = r.TransaksiUnitID || ''; });
  var pembalik = { Tanggal: mundur(19), Jenis: 'KELUAR', Kategori: 'Pembalik: Booking fee', ProyekID: P[1].ID, Nominal: 5000000, Keterangan: 'Membalik ' + salah.Nomor + ' — salah input nominal', BuktiID: salah.BuktiID, Status: 'DISETUJUI', Pengaju: U.budi.ID, PengajuNama: U.budi.Nama, Persetujuan: [{ oleh: dir.ID, nama: dir.Nama, peran: 'DIREKTUR', keputusan: 'DISETUJUI', waktu: waktu(mundur(19), 15), tingkat: 1 }], Rujukan: salah.ID, Alasan: 'Salah input nominal', Sumber: 'PEMBALIK', Dibuat: waktu(mundur(19)), Diperbarui: now, Bulan: mundur(19).slice(0, 7), TingkatPerlu: 1, UnitKode: '', KonsumenID: '', TransaksiUnitID: '' };
  nomPer[H.slice(0, 4)]++; pembalik.Nomor = 'TRX-' + H.slice(0, 4) + '-' + ('000' + nomPer[H.slice(0, 4)]).slice(-4);
  keuRows.push(pembalik);
  Object.keys(nomPer).forEach(function (th) { setProp_('SEQ_TRX_' + th, String(nomPer[th])); });
  var mat = [['Besi 12mm', 120, 'batang', 115000, P[1], 'Struktur sloof & kolom', 'DIAJUKAN', 'C'], ['Semen Tiga Roda', 200, 'sak', 62000, P[1], 'Plesteran & acian dinding', 'DIAJUKAN', 'A'], ['Keramik 40x40', 180, 'm²', 58000, P[3], 'Lantai blok A', 'DIAJUKAN', 'A'],
    ['Bata ringan hebel', 18, 'kubik', 640000, P[1], 'Pasangan dinding', 'DISETUJUI', 'B'], ['Baja ringan C75', 140, 'batang', 98000, P[3], 'Rangka atap blok B', 'DISETUJUI', 'B'],
    ['Genteng metal', 600, 'lembar', 42000, P[2], 'Penutup atap', 'DIBELI', 'A'], ['Pasir pasang', 24, 'kubik', 260000, P[3], 'Pasangan & plester', 'DIBELI', 'A'],
    ['Cat tembok 25kg', 30, 'unit', 520000, P[1], 'Finishing blok A', 'DITERIMA', 'A'],
    ['Paving block K300', 450, 'm²', 95000, P[1], 'Akses jalan utama', 'DICATAT', 'D'], ['Pipa PVC 3"', 80, 'batang', 87000, P[3], 'Instalasi air', 'DICATAT', 'A'], ['Kabel NYM 2x1.5', 25, 'roll', 410000, P[2], 'Instalasi listrik', 'DICATAT', 'B'], ['Semen Tiga Roda', 300, 'sak', 62000, P[3], 'Pondasi blok B', 'DICATAT', 'B']];
  var matIds = DB.idBaru('Permintaan_Material', mat.length), pmRows = [], pbRows = [], seqReq = 0;
  mat.forEach(function (m, x) {
    var tg = mundur(30 - x * 2), est = m[1] * m[3], pg = pengawasProyek[m[4].ID]; seqReq++;
    pmRows.push({ ID: matIds[x], Nomor: 'REQ-' + tg.slice(0, 4) + '-' + ('00' + seqReq).slice(-3), Tanggal: tg, ProyekID: m[4].ID, Lokasi: 'Blok ' + m[7], UnitKode: '', Item: m[0], Jumlah: m[1], Satuan: m[2], HargaSatuan: m[3], Estimasi: est, Keperluan: m[5], Pengaju: pg.ID, PengajuNama: pg.Nama, Status: m[6], Penyetuju: m[6] !== 'DIAJUKAN' ? (est > 10000000 ? dir.ID : U.budi.ID) : '', PenyetujuNama: m[6] !== 'DIAJUKAN' ? (est > 10000000 ? dir.Nama : U.budi.Nama) : '', TglSetuju: m[6] !== 'DIAJUKAN' ? waktu(tambahHari_(tg, 1)) : '', Catatan: '', Selisih: '' });
    if (['DIBELI', 'DITERIMA', 'DICATAT'].indexOf(m[6]) > -1) {
      var real = Math.round(est * (0.95 + rnd() * 0.06) / 1000) * 1000, trxId = '';
      if (m[6] !== 'DIBELI') { var kr = { ID: DB.idBaru('Transaksi_Keuangan'), Tanggal: tambahHari_(tg, 3), Jenis: 'KELUAR', Kategori: 'Material', ProyekID: m[4].ID, UnitKode: '', KonsumenID: '', TransaksiUnitID: '', Nominal: real, Keterangan: pmRows[x].Nomor + ' · ' + m[0] + ' ' + m[1] + ' ' + m[2], BuktiID: 'demo:assets/demo/nota.svg', Status: m[6] === 'DICATAT' ? 'DISETUJUI' : 'MENUNGGU', Pengaju: U.rizki.ID, PengajuNama: U.rizki.Nama, Persetujuan: m[6] === 'DICATAT' ? [{ oleh: real > 10000000 ? dir.ID : U.budi.ID, nama: real > 10000000 ? dir.Nama : U.budi.Nama, peran: real > 10000000 ? 'DIREKTUR' : 'KEUANGAN', keputusan: 'DISETUJUI', waktu: waktu(tambahHari_(tg, 4)), tingkat: 1 }] : [], Sumber: 'MATERIAL', Bulan: tambahHari_(tg, 3).slice(0, 7), TingkatPerlu: 1, Dibuat: waktu(tambahHari_(tg, 3)), Diperbarui: now }; nomPer[H.slice(0, 4)]++; kr.Nomor = 'TRX-' + H.slice(0, 4) + '-' + ('000' + nomPer[H.slice(0, 4)]).slice(-4); keuRows.push(kr); trxId = kr.ID; }
      pbRows.push({ PermintaanID: matIds[x], Supplier: pilih(['Toko Bangunan Jaya Abadi', 'UD Sumber Makmur', 'CV Kalbar Baja', 'TB Sinar Terang']), Tanggal: tambahHari_(tg, 2), Total: real, NotaID: 'demo:assets/demo/nota.svg', Pembeli: U.rizki.ID, PembeliNama: U.rizki.Nama, FotoTerimaID: m[6] !== 'DIBELI' ? 'demo:assets/demo/progres-3.svg' : '', Penerima: m[6] !== 'DIBELI' ? pg.ID : '', PenerimaNama: m[6] !== 'DIBELI' ? pg.Nama : '', TglTerima: m[6] !== 'DIBELI' ? waktu(tambahHari_(tg, 3)) : '', TrxID: trxId, Status: m[6] });
    }
  });
  setProp_('SEQ_TRX_' + H.slice(0, 4), String(nomPer[H.slice(0, 4)])); setProp_('SEQ_REQ_' + H.slice(0, 4), String(seqReq));
  var lhRows = [];
  for (var hh = 0; hh < 6; hh++) [P[1], P[3]].forEach(function (p) { var pg = pengawasProyek[p.ID]; lhRows.push({ Tanggal: mundur(hh + 1), ProyekID: p.ID, UnitKode: '', TenagaKerja: ri(8, 22), Material: [{ item: 'Semen Tiga Roda', jumlah: ri(20, 45), satuan: 'sak' }, { item: 'Pasir pasang', jumlah: ri(1, 4), satuan: 'kubik' }], Estimasi: ri(6, 14) * 1000000, Realisasi: ri(6, 15) * 1000000, Target: pilih(['Plester blok A selesai', 'Pemasangan rangka atap 4 unit', 'Pengecoran sloof blok C']), TglSelesai: tambahHari_(H, ri(5, 20)), Catatan: '', FotoID: 'demo:assets/demo/progres-' + ri(3, 7) + '.svg', Oleh: pg.ID, OlehNama: pg.Nama, Dibuat: waktu(mundur(hh + 1), 17), Selisih: p === P[3] && hh === 0 ? 'Semen Tiga Roda (dipakai 412 > diterima 300)' : '' }); });

  // --- simpan semua (satu tulis per tabel) ---
  DB.insert('Unit', units); DB.insert('Konsumen', ksmRows); DB.insert('Pasangan_Konsumen', psgRows); DB.insert('Transaksi_Unit', trxRows); DB.insert('Riwayat_Status', rwRows);
  DB.insert('Dokumen_Konsumen', dokRows); DB.insert('Transaksi_Keuangan', keuRows); DB.insert('Tagihan_Konsumen', tagRows); DB.insert('Progres_Fisik', prgRows); DB.insert('Foto_Progres', fotoRows); DB.insert('QC_Unit', qcRows);
  DB.insert('Permintaan_Material', pmRows); DB.insert('Pembelian_Material', pbRows); DB.insert('Laporan_Harian', lhRows);
  bulan.slice(0, 3).forEach(function (b) { var r = ringkasKeuangan_('', b + '-01', b + '-31'); DB.insert('Tutup_Buku', { ID: b, Bulan: b, Status: 'TUTUP', Oleh: dir.ID, OlehNama: dir.Nama, Waktu: waktu(tambahHari_(b + '-28', 5)), Ringkasan: { masuk: r.pemasukan, keluar: r.pengeluaran, laba: r.keuntungan } }); });
  resetIdx_();

  // --- permintaan koreksi, dokumen resmi, notifikasi ---
  var t5 = trxRows.filter(function (t) { return t.Aktif === 'YA' && t.StatusNo === 5; })[0], t7 = trxRows.filter(function (t) { return t.Aktif === 'YA' && t.StatusNo === 7; })[0], t4 = trxRows.filter(function (t) { return t.Aktif === 'YA' && t.StatusNo === 4; })[1];
  var t10 = trxRows.filter(function (t) { return t.Aktif === 'YA' && t.StatusNo === 10 && uIdx[t.UnitKode] && uIdx[t.UnitKode].StatusBangun === 'SIAP_ST'; })[0];
  var kr = [];
  function nk(id) { return ksmRows.filter(function (k) { return k.ID === id; })[0].Nama; }
  if (t5) kr.push({ Jenis: 'MUNDUR_STATUS', Entitas: 'Transaksi_Unit', EntitasID: t5.ID, Ringkasan: nk(t5.KonsumenID) + ': Pengumpulan berkas → BI Checking / SLIK', Data: { transaksiId: t5.ID }, NilaiLama: 'Pengumpulan berkas', NilaiBaru: 'BI Checking / SLIK', Alasan: 'Hasil SLIK perlu diulang, salah input NIK pasangan', Pengaju: U.rian.ID, PengajuNama: U.rian.Nama, Status: 'MENUNGGU', Dibuat: waktu(mundur(1)) });
  var rw7 = t7 ? rwRows.filter(function (r) { return r.TransaksiID === t7.ID && r.StatusNo === 7; })[0] : null;
  var krTgl = null;
  if (rw7) kr.push(krTgl = { Jenis: 'KOREKSI_TANGGAL', Entitas: 'Riwayat_Status', EntitasID: '', Ringkasan: 'Berkas masuk bank: ' + tglIndo_(rw7.TglKejadian) + ' → ' + tglIndo_(tambahHari_(rw7.TglKejadian, -1)), Data: { riwayatId: '', tglBaru: tambahHari_(rw7.TglKejadian, -1), _trx: t7.ID }, NilaiLama: rw7.TglKejadian, NilaiBaru: tambahHari_(rw7.TglKejadian, -1), Alasan: 'Berkas diserahkan sore hari sebelumnya, tanda terima bank menyusul', Pengaju: U.citra.ID, PengajuNama: U.citra.Nama, Status: 'MENUNGGU', Dibuat: waktu(mundur(0), 9) });
  if (t4) kr.push({ Jenis: 'PEMBATALAN', Entitas: 'Transaksi_Unit', EntitasID: t4.ID, Ringkasan: 'Batal ' + t4.UnitKode + ' · ' + nk(t4.KonsumenID), Data: { transaksiId: t4.ID }, NilaiLama: 'BI Checking / SLIK', NilaiBaru: 'Batal', Alasan: 'Konsumen memutuskan menunda pembelian', Pengaju: U.siti.ID, PengajuNama: U.siti.Nama, Status: 'MENUNGGU', Dibuat: waktu(mundur(0), 10) });
  if (t10) kr.push({ Jenis: 'SERAH_TERIMA', Entitas: 'Transaksi_Unit', EntitasID: t10.ID, Ringkasan: 'Serah terima ' + t10.UnitKode + ' kepada ' + nk(t10.KonsumenID), Data: { transaksiId: t10.ID, tglKejadian: H, buktiId: 'demo:assets/demo/dokumen-bank.svg' }, NilaiLama: 'Sudah akad', NilaiBaru: 'Serah terima rumah', Alasan: 'Kunci & BAST siap, konsumen hadir', Pengaju: U.citra.ID, PengajuNama: U.citra.Nama, Status: 'MENUNGGU', Dibuat: waktu(H, 8) });
  kr.push({ Jenis: 'KOREKSI_DATA', Entitas: 'Konsumen', EntitasID: ksmRows[20].ID, Ringkasan: ksmRows[20].Nama + ': Pekerjaan', Data: { konsumenId: ksmRows[20].ID, kolom: 'Pekerjaan', nilai: 'Karyawan BUMN' }, NilaiLama: ksmRows[20].Pekerjaan, NilaiBaru: 'Karyawan BUMN', Alasan: 'Konsumen pindah kerja', Pengaju: U.rian.ID, PengajuNama: U.rian.Nama, Status: 'DISETUJUI', Penyetuju: dir.ID, PenyetujuNama: dir.Nama, Catatan: 'OK', Dibuat: waktu(mundur(9)), Diputuskan: waktu(mundur(8)) });
  if (krTgl) { var rwSimpan = DB.one('Riwayat_Status', function (r) { return r.TransaksiID === t7.ID && r.StatusNo === 7; }); krTgl.EntitasID = rwSimpan.ID; krTgl.Data.riwayatId = rwSimpan.ID; delete krTgl.Data._trx; }
  DB.insert('Permintaan_Koreksi', kr);
  var tplRow = indeks_(DB.all('DE_Template'), 'Kode'), dokRes = [], pej = DB.one('DE_Pejabat', function (p) { return p.PenggunaID === dir.ID; }), deNom = {};
  trxRows.filter(function (t) { return t.Aktif === 'YA' && t.StatusNo >= 3 && t.UnitKode; }).slice(0, 10).forEach(function (t, x) {
    var kode = x < 6 ? 'SPR' : x < 8 ? 'KUITANSI' : 'BAST'; if (!tplRow[kode]) return;
    if (kode === 'BAST' && t.StatusNo < 11) kode = 'SPR';
    var th = H.slice(0, 4); deNom[kode] = (deNom[kode] || 0) + 1;
    var nomor = String(tplRow[kode].FormatNomor).replace('{URUT}', ('00' + deNom[kode]).slice(-3)).replace('{TAHUN}', th).replace('{BULAN_ROMAWI}', ROMAWI[Number(H.slice(5, 7)) - 1]);
    var kodeV = acak_(20, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'), hash = hex(64), terbit = waktu(mundur(ri(1, 30)));
    var u = uIdx[t.UnitKode], p = P.filter(function (q) { return q.ID === u.ProyekID; })[0];
    dokRes.push({ TemplateID: tplRow[kode].ID, Kode: kode, Versi: 1, Nomor: nomor, Status: x === 9 ? 'MENUNGGU_TTD' : 'TERBIT', TransaksiID: t.ID, KonsumenID: t.KonsumenID, Data: { NAMA_KONSUMEN: nk(t.KonsumenID), KODE_UNIT: t.UnitKode, PROYEK: p.Nama, TIPE_RUMAH: u.Tipe, LUAS_TANAH: u.LuasTanah, LUAS_BANGUNAN: u.LuasBangunan, HARGA_DEAL: t.HargaDeal, JALUR_BAYAR: t.Jalur, BOOKING_FEE: u.Segmen === 'Komersial' ? 10000000 : 5000000, UANG_MUKA: t.DP, NOMINAL: u.Segmen === 'Komersial' ? 10000000 : 5000000, UNTUK_PEMBAYARAN: 'Booking fee', NOMOR_TRANSAKSI: '-', TANGGAL_BAYAR: t.TglStatus, POTONGAN_BATAL: 50, HASIL_QC: 'Lolos 7/7 butir', KELENGKAPAN: [{ ITEM: 'Kunci rumah', JUMLAH: '3 set' }, { ITEM: 'Token listrik', JUMLAH: '1 unit' }], _nilai: { TANGGAL: tglIndo_(terbit.slice(0, 10)), NAMA_KONSUMEN: nk(t.KonsumenID), KODE_UNIT: t.UnitKode, PROYEK: p.Nama } },
      Penandatangan: x === 9 ? [] : [{ slot: 1, pejabatId: pej.ID, nama: dir.Nama, jabatan: 'Direktur', waktu: terbit, metode: 'PIN' }], KodeVerifikasi: x === 9 ? '' : kodeV, Sig: x === 9 ? '' : sigDok_(kodeV, nomor, hash, terbit), HashPdf: x === 9 ? '' : hash, Berkas: x === 9 ? null : { docId: 'demo:', pdfId: 'demo:assets/demo/dokumen.svg', nama: kode + '.pdf' }, Dibuat: terbit, DibuatOleh: U.citra.ID, DibuatNama: U.citra.Nama, Terbit: x === 9 ? '' : terbit });
  });
  Object.keys(deNom).forEach(function (k) { DB.insert('DE_Nomor', { ID: k + '-' + H.slice(0, 4), Kode: k, Tahun: H.slice(0, 4), Urut: deNom[k] }); });
  if (dokRes.length) DB.insert('DE_Dokumen', dokRes);
  DB.insert('Notifikasi', [
    { Untuk: dir.ID, Judul: 'Verifikasi progres fisik', Pesan: antre + ' tahap menunggu verifikasi Direktur', Link: 'verifikasi-progres', Jenis: 'PROGRES', Dibaca: '', Waktu: waktu(H, 8) },
    { Untuk: dir.ID, Judul: 'Persetujuan pembatalan', Pesan: t4 ? nk(t4.KonsumenID) + ' · ' + t4.UnitKode : '', Link: 'panel/persetujuan', Jenis: 'PEMBATALAN', Dibaca: '', Waktu: waktu(H, 10) },
    { Untuk: dir.ID, Judul: 'Persetujuan transaksi', Pesan: 'Material Rp24.500.000 menunggu persetujuan', Link: 'keuangan', Jenis: 'KEUANGAN', Dibaca: '', Waktu: waktu(H, 9) },
    { Untuk: 'PERAN:KEUANGAN', Judul: 'Booking fee perlu diverifikasi', Pesan: 'Ada booking fee baru dari marketing', Link: 'keuangan', Jenis: 'KEUANGAN', Dibaca: '', Waktu: waktu(mundur(1), 14) },
    { Untuk: 'PERAN:PEMBELIAN', Judul: 'Material siap dibeli', Pesan: '2 permintaan disetujui', Link: 'pembelian', Jenis: 'MATERIAL', Dibaca: '', Waktu: waktu(mundur(1), 11) },
    { Untuk: U.syarif.ID, Judul: 'Progres ditolak', Pesan: 'Mohon ambil ulang foto sloof dari sudut lain', Link: 'pembangunan', Jenis: 'PROGRES', Dibaca: '', Waktu: waktu(mundur(1), 15) }
  ]);
  // --- jejak audit contoh (berantai) ---
  var aksiContoh = [[U.rian, 'LOGIN', 'Pengguna', ''], [U.rian, 'KONSUMEN_TAMBAH', 'Konsumen', ''], [U.citra, 'STATUS_KONSUMEN', 'Transaksi_Unit', ''], [U.syarif, 'PROGRES_AJUKAN', 'Progres_Fisik', ''], [dir, 'PROGRES_VERIFIKASI', 'Progres_Fisik', ''], [U.budi, 'KEUANGAN_SETUJUI', 'Transaksi_Keuangan', ''], [U.rizki, 'MATERIAL_BELI', 'Pembelian_Material', ''], [dir, 'TUTUP_BUKU', 'Tutup_Buku', bulan[2]], [U.citra, 'BERKAS_PERIKSA', 'Dokumen_Konsumen', ''], [dir, 'LAPORAN_UNDUH', 'Log_Laporan', '']];
  for (var a = 0; a < 40; a++) { var c = aksiContoh[a % aksiContoh.length], tg2 = mundur(Math.floor((40 - a) / 6)); _AUDIT_Q.push({ Waktu: waktu(tg2), UserID: c[0].ID, Nama: c[0].Nama, Peran: c[0].Peran, Aksi: c[1], Entitas: c[2], EntitasID: c[3] || '', Lama: '', Baru: 'Data demo', Alasan: '' }); }
  flushAudit_();
  apiCrmSync_({ user: dir, izin: {} });
  DB.bersihkanSemuaCache();
  return { konsumen: ksmRows.length, unit: units.length, keuangan: keuRows.length, progres: prgRows.length, foto: fotoRows.length };
}
function rantaiSetujuDemo_(n) { return n > 10000000 ? 1 : 1; }

;

;return { versi: APP_VERSION, jalankan_: jalankan_, setupAppEnvironment: setupAppEnvironment, prosesAntrianNotif: prosesAntrianNotif, tugasHarian: tugasHarian, identitas_: identitas_, perbaikiRantaiAudit: perbaikiRantaiAudit, diagnosaData: diagnosaData, mulaiDataProduksi: mulaiDataProduksi };
};
window.AKP_BACKEND.versiData = "1.3.3-40a33854f4";
