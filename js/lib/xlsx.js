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
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFDEEE2"/><bgColor indexed="64"/></patternFill></fill></fills>' +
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
if (typeof module !== 'undefined' && module.exports) module.exports = XlsxLib;
