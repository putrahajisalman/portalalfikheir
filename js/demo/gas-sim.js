/* =====================================================================
 * GasSim — simulator layanan Google Apps Script (untuk Mode Demo & uji)
 * Meniru: SpreadsheetApp (konversi angka/tanggal Sheets), DriveApp,
 * CacheService (batas 100 KB), PropertiesService (batas 9 KB/500 KB),
 * LockService, Utilities (SHA-256, HMAC, base64), DocumentApp (minimal),
 * MailApp, UrlFetchApp, ScriptApp, ContentService, Session, Logger.
 * Berjalan di browser maupun Node. Tidak dipakai di server GAS asli.
 * ===================================================================== */
(function (root) {
  'use strict';

  /* ---------------- byte & kripto ---------------- */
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
  function dariUtf8(b) {
    var s = '', i = 0;
    while (i < b.length) {
      var c = b[i++] & 255;
      if (c < 0x80) s += String.fromCharCode(c);
      else if (c < 0xE0) s += String.fromCharCode(((c & 31) << 6) | (b[i++] & 63));
      else if (c < 0xF0) s += String.fromCharCode(((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63));
      else { var cp = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63); cp -= 0x10000; s += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 1023)); }
    }
    return s;
  }
  function keUnsigned(a) { var o = new Array(a.length); for (var i = 0; i < a.length; i++) o[i] = a[i] & 255; return o; }
  function keSigned(a) { var o = new Array(a.length); for (var i = 0; i < a.length; i++) { var v = a[i] & 255; o[i] = v > 127 ? v - 256 : v; } return o; }
  function bytesDari(v) { return typeof v === 'string' ? utf8(v) : keUnsigned(v || []); }

  var K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function sha256(bytes) {
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var l = bytes.length, m = bytes.slice(); m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    var hi = Math.floor(l / 0x20000000), lo = (l * 8) >>> 0;
    m.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var w = new Array(64);
    for (var o = 0; o < m.length; o += 64) {
      for (var i = 0; i < 16; i++) w[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3];
      for (i = 16; i < 64; i++) {
        var s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        var s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var t1 = (hh + S1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    var out = []; h.forEach(function (v) { out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); });
    return out;
  }
  function hmac(pesan, kunci) {
    var k = kunci.length > 64 ? sha256(kunci) : kunci.slice();
    while (k.length < 64) k.push(0);
    var ip = k.map(function (x) { return x ^ 0x36; }), op = k.map(function (x) { return x ^ 0x5c; });
    return sha256(op.concat(sha256(ip.concat(pesan))));
  }
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function b64enc(bytes) {
    var s = '', i;
    for (i = 0; i + 2 < bytes.length; i += 3) { var n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]; s += B64[n >> 18] + B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63]; }
    if (i < bytes.length) { var n2 = bytes[i] << 16 | ((i + 1 < bytes.length ? bytes[i + 1] : 0) << 8); s += B64[n2 >> 18] + B64[(n2 >> 12) & 63] + (i + 1 < bytes.length ? B64[(n2 >> 6) & 63] : '=') + '='; }
    return s;
  }
  function b64dec(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
    var out = [], buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) { buf = (buf << 6) | B64.indexOf(s[i]); bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); } }
    return out;
  }
  function acakHex(n) {
    var c = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto : null, out = '';
    if (c) { var a = new Uint8Array(n); c.getRandomValues(a); for (var i = 0; i < n; i++) out += (a[i] + 256).toString(16).slice(1); return out; }
    for (var j = 0; j < n; j++) out += Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
    return out;
  }
  function uuid() { var h = acakHex(16); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32); }

  /* ---------------- tanggal ---------------- */
  var TZ = { 'Asia/Jakarta': 7, 'GMT+7': 7, 'GMT': 0, 'UTC': 0, 'Etc/GMT': 0 };
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var BLN_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function formatDate(d, tz, pola) {
    d = d instanceof Date ? d : new Date(d);
    var off = TZ[tz] != null ? TZ[tz] : 7, t = new Date(d.getTime() + off * 3600000);
    var v = { yyyy: t.getUTCFullYear(), MM: t.getUTCMonth() + 1, dd: t.getUTCDate(), HH: t.getUTCHours(), mm: t.getUTCMinutes(), ss: t.getUTCSeconds() };
    function p(n, l) { return String(n).padStart(l || 2, '0'); }
    return String(pola).replace(/yyyy|MMMM|MMM|MM|dd|HH|mm|ss|SSS|yy|Z|'T'/g, function (k) {
      switch (k) {
        case 'yyyy': return v.yyyy; case 'yy': return String(v.yyyy).slice(2); case 'MMMM': return BULAN[v.MM - 1]; case 'MMM': return BLN_EN[v.MM - 1];
        case 'MM': return p(v.MM); case 'dd': return p(v.dd); case 'HH': return p(v.HH); case 'mm': return p(v.mm); case 'ss': return p(v.ss);
        case 'SSS': return p(t.getUTCMilliseconds(), 3); case 'Z': return (off >= 0 ? '+' : '-') + p(Math.abs(off)) + '00'; case "'T'": return 'T';
      }
    });
  }

  /* =====================================================================
   * PEMBUAT SIMULATOR
   * opsi.simpan(stateJSON) dipanggil saat flush (Mode Demo → localStorage)
   * opsi.state: state awal (hasil simpan sebelumnya)
   * ===================================================================== */
  function buatSim(opsi) {
    opsi = opsi || {};
    var S = opsi.state || { ss: {}, drive: { folder: {}, file: {} }, props: {}, triggers: [], seq: 1 };
    var cache = {}, kunciDipegang = false, surat = [], log = [], handlerFetch = opsi.fetch || null;
    function idBaru(awalan) { S.seq = (S.seq || 1) + 1; return (awalan || 'id') + '_' + S.seq.toString(36) + acakHex(6); }

    /* ---------------- Spreadsheet ---------------- */
    var POLA_ANGKA = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i, POLA_TGL = /^\d{4}-\d{1,2}-\d{1,2}$/;
    function konversi(v, teks) {
      if (v === null || v === undefined) return '';
      if (teks) return v instanceof Date ? formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss') : (typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v));
      if (typeof v === 'string') {
        var t = v.trim();
        if (t !== '' && POLA_ANGKA.test(t) && t.length < 16) return Number(t);
        if (POLA_TGL.test(t)) { var a = t.split('-'); return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2]) - 7 * 3600000); }
      }
      return v;
    }
    function lembar(ssId, nama) {
      var api = {};
      function sh() { var s = S.ss[ssId]; var x = s && s.sheets.filter(function (q) { return q.nama === nama; })[0]; if (!x) throw new Error('Sheet ' + nama + ' sudah dihapus.'); return x; }
      function lastRow() { var d = sh().data; for (var r = d.length - 1; r >= 0; r--) { if (d[r] && d[r].some(function (v) { return v !== '' && v != null; })) return r + 1; } return 0; }
      function lastCol() { var d = sh().data, m = 0; d.forEach(function (row) { for (var c = row.length - 1; c >= 0; c--) if (row[c] !== '' && row[c] != null) { m = Math.max(m, c + 1); break; } }); return m; }
      function range(r, c, nr, nc) {
        nr = nr || 1; nc = nc || 1;
        if (r < 1 || c < 1 || nr < 1 || nc < 1) throw new Error('Koordinat range tidak valid.');
        if (r + nr - 1 > sh().maxRows) throw new Error('The coordinates of the range are outside the dimensions of the sheet.');
        var rg = {
          getValues: function () {
            var d = sh().data, out = [];
            for (var i = 0; i < nr; i++) { var row = d[r - 1 + i] || [], o = []; for (var j = 0; j < nc; j++) { var v = row[c - 1 + j]; o.push(v === undefined || v === null ? '' : (v instanceof Date ? new Date(v.getTime()) : v)); } out.push(o); }
            return out;
          },
          getValue: function () { return rg.getValues()[0][0]; },
          setValues: function (vals) {
            if (!vals || vals.length !== nr) throw new Error('Jumlah baris data (' + (vals && vals.length) + ') tidak cocok dengan range (' + nr + ').');
            var s = sh(), d = s.data;
            for (var i = 0; i < nr; i++) {
              if (vals[i].length !== nc) throw new Error('Jumlah kolom data (' + vals[i].length + ') tidak cocok dengan range (' + nc + ').');
              var ri = r - 1 + i; while (d.length <= ri) d.push([]);
              for (var j = 0; j < nc; j++) {
                var ci = c - 1 + j, teks = (s.fmt[ri] && s.fmt[ri][ci] === '@') || (s.teksBaris >= ri + 1 && s.teksKolom >= ci + 1);
                var cell = vals[i][j]; if (typeof cell === 'string' && cell.length > 50000) throw new Error('Isi sel melebihi 50.000 karakter.');
                d[ri][ci] = konversi(cell, teks);
              }
            }
            return rg;
          },
          setValue: function (v) { return rg.setValues([[v]]); },
          setNumberFormat: function (f) {
            var s = sh();
            if (f === '@' && r === 1 && c === 1) { s.teksBaris = Math.max(s.teksBaris || 0, nr); s.teksKolom = Math.max(s.teksKolom || 0, nc); return rg; }
            for (var i = 0; i < nr; i++) { var ri = r - 1 + i; s.fmt[ri] = s.fmt[ri] || {}; for (var j = 0; j < nc; j++) s.fmt[ri][c - 1 + j] = f; }
            return rg;
          },
          clearContent: function () { var d = sh().data; for (var i = 0; i < nr; i++) { var row = d[r - 1 + i]; if (row) for (var j = 0; j < nc; j++) row[c - 1 + j] = ''; } return rg; },
          getNumRows: function () { return nr; }, getNumColumns: function () { return nc; }, getRow: function () { return r; }, getColumn: function () { return c; },
          getA1Notation: function () { return 'R' + r + 'C' + c; }
        };
        ['setFontWeight', 'setBackground', 'setFontColor', 'setFontSize', 'setHorizontalAlignment', 'setWrap', 'setBorder', 'setVerticalAlignment', 'setFontFamily', 'protect', 'setNote', 'merge', 'setDataValidation'].forEach(function (m) { rg[m] = function () { return rg; }; });
        return rg;
      }
      api.getName = function () { return nama; };
      api.setName = function (n) { sh().nama = n; nama = n; return api; };
      api.getLastRow = lastRow; api.getLastColumn = lastCol;
      api.getMaxRows = function () { return sh().maxRows; };
      api.getMaxColumns = function () { return 26; };
      api.getRange = function (a, b, c2, d2) { if (typeof a === 'string') throw new Error('Notasi A1 tidak didukung simulator.'); return range(a, b, c2, d2); };
      api.getDataRange = function () { var lr = Math.max(lastRow(), 1), lc = Math.max(lastCol(), 1); return range(1, 1, lr, lc); };
      api.appendRow = function (vals) { var lr = lastRow(); if (lr + 1 > sh().maxRows) sh().maxRows = lr + 1; range(lr + 1, 1, 1, vals.length).setValues([vals]); return api; };
      api.insertRowsAfter = function (after, n) {
        var s = sh(); s.maxRows += n;
        if (s.fmt[after - 1]) for (var i = 0; i < n; i++) s.fmt[after + i] = JSON.parse(JSON.stringify(s.fmt[after - 1]));
        if (s.teksBaris >= after) s.teksBaris += n;
        s.data.splice.apply(s.data, [after, 0].concat(Array.apply(null, Array(n)).map(function () { return []; })));
        return api;
      };
      api.deleteRow = function (r) { var s = sh(); s.data.splice(r - 1, 1); s.maxRows--; return api; };
      api.deleteRows = function (r, n) { var s = sh(); if (s.maxRows - n < 2) throw new Error('Sorry, it is not possible to delete all non-frozen rows.'); s.data.splice(r - 1, n); s.maxRows -= n; return api; };
      api.clear = function () { sh().data = []; return api; };
      api.getSheetId = function () { return sh().id; };
      ['setFrozenRows', 'autoResizeColumns', 'setColumnWidth', 'setColumnWidths', 'hideSheet', 'setTabColor', 'activate', 'protect'].forEach(function (m) { api[m] = function () { return api; }; });
      return api;
    }
    function ssObj(id) {
      var api = {
        getId: function () { return id; },
        getName: function () { return S.ss[id].nama; },
        getUrl: function () { return 'https://docs.google.com/spreadsheets/d/' + id + '/edit'; },
        getSheetByName: function (n) { return S.ss[id].sheets.some(function (s) { return s.nama === n; }) ? lembar(id, n) : null; },
        getSheets: function () { return S.ss[id].sheets.map(function (s) { return lembar(id, s.nama); }); },
        insertSheet: function (n) {
          n = n || ('Sheet' + (S.ss[id].sheets.length + 1));
          if (api.getSheetByName(n)) throw new Error('Sheet dengan nama "' + n + '" sudah ada.');
          S.ss[id].sheets.push({ id: S.ss[id].sheets.length, nama: n, data: [], fmt: {}, maxRows: 1000 }); return lembar(id, n);
        },
        getActiveSheet: function () { return lembar(id, S.ss[id].sheets[0].nama); },
        deleteSheet: function (sh) { S.ss[id].sheets = S.ss[id].sheets.filter(function (s) { return s.nama !== sh.getName(); }); },
        setSpreadsheetTimeZone: function () { return api; }, rename: function (n) { S.ss[id].nama = n; }
      };
      return api;
    }
    var SpreadsheetApp = {
      create: function (nama) {
        var id = idBaru('ss'); S.ss[id] = { nama: nama, sheets: [{ id: 0, nama: 'Sheet1', data: [], fmt: {}, maxRows: 1000 }] };
        S.drive.file[id] = { id: id, nama: nama, mime: 'application/vnd.google-apps.spreadsheet', b64: '', parents: ['root'], dibuat: Date.now() };
        return ssObj(id);
      },
      openById: function (id) { if (!S.ss[id]) throw new Error('Spreadsheet tidak ditemukan: ' + id); return ssObj(id); },
      flush: function () { }, getActiveSpreadsheet: function () { return null; }
    };

    /* ---------------- Blob & Drive ---------------- */
    function blob(data, mime, nama) {
      var bytes = bytesDari(data == null ? '' : data);
      var b = {
        getBytes: function () { return keSigned(bytes); },
        getDataAsString: function () { return dariUtf8(bytes); },
        getContentType: function () { return mime || 'application/octet-stream'; },
        setContentType: function (m) { mime = m; return b; },
        getName: function () { return nama || ''; }, setName: function (n) { nama = n; return b; },
        getAs: function (m) {
          if (m === 'application/pdf' && mime !== 'application/pdf') return blob(utf8('%PDF-1.4\n% SIM\n' + dariUtf8(bytes).slice(0, 20000)), 'application/pdf', (nama || 'dok').replace(/\.\w+$/, '') + '.pdf');
          return blob(bytes, m, nama);
        },
        copyBlob: function () { return blob(bytes, mime, nama); },
        _bytes: bytes
      };
      return b;
    }
    function iter(arr) { var i = 0; return { hasNext: function () { return i < arr.length; }, next: function () { return arr[i++]; } }; }
    function fileObj(id) {
      var f = S.drive.file[id];
      var api = {
        getId: function () { return id; }, getName: function () { return f.nama; }, setName: function (n) { f.nama = n; return api; },
        getMimeType: function () { return f.mime; }, getSize: function () { return f.b64 ? Math.floor(f.b64.length * 3 / 4) : 0; },
        getUrl: function () { return 'https://drive.google.com/file/d/' + id + '/view'; },
        getDateCreated: function () { return new Date(f.dibuat); }, getLastUpdated: function () { return new Date(f.dibuat); },
        getBlob: function () { return blob(b64dec(f.b64 || ''), f.mime, f.nama); },
        getAs: function (m) {
          if (f.mime === 'application/vnd.google-apps.document' && S.docs && S.docs[id]) return blob(utf8('%PDF-1.4\n% SIM DOC ' + f.nama + '\n' + teksDok(S.docs[id])), m, f.nama + '.pdf');
          return api.getBlob().getAs(m);
        },
        makeCopy: function (nama, folder) {
          var nid = idBaru('file'); S.drive.file[nid] = JSON.parse(JSON.stringify(f)); S.drive.file[nid].id = nid; S.drive.file[nid].nama = nama || ('Salinan ' + f.nama);
          S.drive.file[nid].parents = [folder ? folder.getId() : 'root']; S.drive.file[nid].dibuat = Date.now();
          if (S.docs && S.docs[id]) S.docs[nid] = JSON.parse(JSON.stringify(S.docs[id]));
          return fileObj(nid);
        },
        moveTo: function (folder) { f.parents = [folder.getId()]; return api; },
        setTrashed: function (t) { f.trashed = !!t; return api; }, isTrashed: function () { return !!f.trashed; },
        setSharing: function () { return api; }, setDescription: function () { return api; },
        getParents: function () { return iter((f.parents || []).filter(function (p) { return S.drive.folder[p]; }).map(folderObj)); }
      };
      return api;
    }
    function folderObj(id) {
      var fo = S.drive.folder[id];
      var api = {
        getId: function () { return id; }, getName: function () { return fo.nama; }, setName: function (n) { fo.nama = n; return api; },
        getUrl: function () { return 'https://drive.google.com/drive/folders/' + id; },
        createFolder: function (n) { var nid = idBaru('fld'); S.drive.folder[nid] = { id: nid, nama: n, parent: id }; return folderObj(nid); },
        createFile: function (b, isi, mime) {
          if (typeof b === 'string') b = blob(isi || '', mime || 'text/plain', b);
          var nid = idBaru('file'); S.drive.file[nid] = { id: nid, nama: b.getName() || 'tanpa-nama', mime: b.getContentType(), b64: b64enc(b._bytes || keUnsigned(b.getBytes())), parents: [id], dibuat: Date.now() };
          return fileObj(nid);
        },
        getFiles: function () { return iter(Object.keys(S.drive.file).filter(function (k) { return (S.drive.file[k].parents || []).indexOf(id) > -1 && !S.drive.file[k].trashed; }).map(fileObj)); },
        getFolders: function () { return iter(Object.keys(S.drive.folder).filter(function (k) { return S.drive.folder[k].parent === id; }).map(folderObj)); },
        getFoldersByName: function (n) { return iter(Object.keys(S.drive.folder).filter(function (k) { return S.drive.folder[k].parent === id && S.drive.folder[k].nama === n; }).map(folderObj)); },
        getFilesByName: function (n) { return iter(Object.keys(S.drive.file).filter(function (k) { return S.drive.file[k].nama === n && (S.drive.file[k].parents || []).indexOf(id) > -1; }).map(fileObj)); },
        addFile: function (f) { S.drive.file[f.getId()].parents = [id]; return api; },
        setSharing: function () { return api; }, setTrashed: function () { return api; }
      };
      return api;
    }
    if (!S.drive.folder.root) S.drive.folder.root = { id: 'root', nama: 'My Drive', parent: null };
    var DriveApp = {
      getRootFolder: function () { return folderObj('root'); },
      createFolder: function (n) { return folderObj('root').createFolder(n); },
      createFile: function (b) { return folderObj('root').createFile(b); },
      getFolderById: function (id) { if (!S.drive.folder[id]) throw new Error('Folder tidak ditemukan: ' + id); return folderObj(id); },
      getFileById: function (id) { if (!S.drive.file[id]) throw new Error('File tidak ditemukan: ' + id); return fileObj(id); },
      getFoldersByName: function (n) { return folderObj('root').getFoldersByName(n); },
      getStorageUsed: function () { var t = 0; Object.keys(S.drive.file).forEach(function (k) { t += (S.drive.file[k].b64 || '').length * 0.75; }); return Math.round(t); },
      getStorageLimit: function () { return 15 * 1024 * 1024 * 1024; },
      Access: { PRIVATE: 'PRIVATE', ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { VIEW: 'VIEW', NONE: 'NONE' }
    };

    /* ---------------- DocumentApp (minimal, untuk mesin dokumen) ---------------- */
    S.docs = S.docs || {};
    function teksDok(doc) {
      function t(el) { if (el.type === 'TEXT') return el.teks; if (el.type === 'INLINE_IMAGE') return '[gambar]'; return (el.anak || []).map(t).join(el.type === 'TABLE_ROW' ? ' | ' : el.type === 'TABLE' || el.type === 'BODY_SECTION' || el.type === 'HEADER_SECTION' || el.type === 'FOOTER_SECTION' ? '\n' : ''); }
      return [doc.header, doc.body, doc.footer].filter(Boolean).map(t).join('\n');
    }
    var DocumentApp = (function () {
      var ET = { PARAGRAPH: 'PARAGRAPH', TEXT: 'TEXT', TABLE: 'TABLE', TABLE_ROW: 'TABLE_ROW', TABLE_CELL: 'TABLE_CELL', INLINE_IMAGE: 'INLINE_IMAGE', BODY_SECTION: 'BODY_SECTION', HEADER_SECTION: 'HEADER_SECTION', FOOTER_SECTION: 'FOOTER_SECTION', LIST_ITEM: 'LIST_ITEM', HORIZONTAL_RULE: 'HORIZONTAL_RULE', PAGE_BREAK: 'PAGE_BREAK' };
      function el(type, anak, teks) { return { type: type, anak: anak || [], teks: teks || '', attr: {} }; }
      function par(teks) { return el('PARAGRAPH', [el('TEXT', [], teks || '')]); }
      var induk = new WeakMap();
      function tautkan(e) { (e.anak || []).forEach(function (a) { induk.set(a, e); tautkan(a); }); }
      function salin(e) { var c = { type: e.type, teks: e.teks, attr: JSON.parse(JSON.stringify(e.attr || {})), anak: (e.anak || []).map(salin) }; return c; }
      function bungkus(e) {
        if (!e) return null;
        var w = { _e: e };
        w.getType = function () { return e.type; };
        w.getParent = function () { var p = induk.get(e); return p ? bungkus(p) : null; };
        w.getText = function () { if (e.type === 'TEXT') return e.teks; return (e.anak || []).map(function (a) { return bungkus(a).getText(); }).join(e.type === 'TABLE_ROW' ? '\t' : (e.type === 'TABLE' || /SECTION|CELL/.test(e.type)) ? '\n' : ''); };
        w.getNumChildren = function () { return e.anak.length; };
        w.getChild = function (i) { return bungkus(e.anak[i]); };
        w.getChildIndex = function (c) { return e.anak.indexOf(c._e); };
        w.removeFromParent = function () { var p = induk.get(e); if (p) p.anak.splice(p.anak.indexOf(e), 1); return w; };
        w.copy = function () { var c = salin(e); tautkan(c); return bungkus(c); };
        w.asText = w.editAsText = function () {
          if (e.type === 'TEXT') return w;
          var tx = e.anak.filter(function (a) { return a.type === 'TEXT'; })[0];
          if (!tx) { tx = el('TEXT', [], ''); e.anak.unshift(tx); induk.set(tx, e); }
          return bungkus(tx);
        };
        w.asParagraph = w.asTable = w.asTableRow = w.asTableCell = w.asListItem = w.asBody = function () { return w; };
        w.setText = function (t) { if (e.type === 'TEXT') e.teks = String(t); else { e.anak = [el('TEXT', [], String(t))]; tautkan(e); } return w; };
        w.insertText = function (off, t) { if (off > e.teks.length) throw new Error('Offset melebihi panjang teks.'); e.teks = e.teks.slice(0, off) + t + e.teks.slice(off); return w; };
        w.deleteText = function (a, b) { if (a < 0 || b >= e.teks.length || a > b) throw new Error('Range hapus tidak valid (' + a + '-' + b + ' dari ' + e.teks.length + ').'); e.teks = e.teks.slice(0, a) + e.teks.slice(b + 1); return w; };
        w.appendText = function (t) { if (e.type === 'TEXT') { e.teks += t; return w; } var tx = el('TEXT', [], t); e.anak.push(tx); induk.set(tx, e); return bungkus(tx); };
        w.appendParagraph = function (t) { var p = typeof t === 'object' && t && t._e ? salin(t._e) : par(t); e.anak.push(p); tautkan(e); return bungkus(p); };
        w.insertParagraph = function (i, t) { var p = par(t); e.anak.splice(i, 0, p); tautkan(e); return bungkus(p); };
        w.appendTable = function (sel) {
          var tb = el('TABLE', (sel || [[]]).map(function (row) { return el('TABLE_ROW', row.map(function (c) { return el('TABLE_CELL', [par(c)]); })); }));
          e.anak.push(tb); tautkan(e); return bungkus(tb);
        };
        w.appendHorizontalRule = function () { var h = el('HORIZONTAL_RULE'); e.anak.push(h); induk.set(h, e); return bungkus(h); };
        w.appendPageBreak = function () { var h = el('PAGE_BREAK'); e.anak.push(h); induk.set(h, e); return bungkus(h); };
        w.appendInlineImage = function (b) { var im = el('INLINE_IMAGE'); im.attr.w = 100; im.attr.h = 100; im.attr.n = (b.getBytes() || []).length; e.anak.push(im); induk.set(im, e); return bungkus(im); };
        w.insertInlineImage = function (i, b) { var im = el('INLINE_IMAGE'); im.attr.w = 100; im.attr.h = 100; e.anak.splice(i, 0, im); induk.set(im, e); return bungkus(im); };
        w.getNumRows = function () { return e.anak.length; };
        w.getRow = function (i) { return bungkus(e.anak[i]); };
        w.getNumCells = function () { return e.anak.length; };
        w.getCell = function (a, b) { return e.type === 'TABLE' ? bungkus(e.anak[a].anak[b]) : bungkus(e.anak[a]); };
        w.insertTableRow = function (i, row) { var r = row ? row._e : el('TABLE_ROW'); if (induk.get(r)) r = salin(r); e.anak.splice(i, 0, r); tautkan(e); return bungkus(r); };
        w.appendTableRow = function (row) { return w.insertTableRow(e.anak.length, row); };
        w.removeRow = function (i) { e.anak.splice(i, 1); return w; };
        w.clear = function () { e.anak = []; return w; };
        w.findText = function (pola, dari) {
          var re = new RegExp(pola), lewat = !!dari, hasil = null;
          (function cari(x) {
            if (hasil) return;
            if (x.type === 'TEXT') {
              if (lewat) { if (dari._el._e === x) lewat = false; return; }
              var m = re.exec(x.teks); if (m) hasil = { el: x, a: m.index, b: m.index + m[0].length - 1 };
              return;
            }
            (x.anak || []).forEach(cari);
          })(e);
          if (!hasil) return null;
          var h = hasil, txt = bungkus(h.el);
          return { getElement: function () { return txt; }, getStartOffset: function () { return h.a; }, getEndOffsetInclusive: function () { return h.b; }, isPartial: function () { return true; }, _el: txt };
        };
        w.replaceText = function (pola, ganti) { (function r(x) { if (x.type === 'TEXT') x.teks = x.teks.replace(new RegExp(pola, 'g'), function () { return ganti; }); (x.anak || []).forEach(r); })(e); return w; };
        w.setWidth = function (v) { e.attr.w = v; return w; }; w.setHeight = function (v) { e.attr.h = v; return w; };
        w.getWidth = function () { return e.attr.w || 100; }; w.getHeight = function () { return e.attr.h || 100; };
        w.setAttributes = function (a) { Object.assign(e.attr, a || {}); return w; };
        w.getAttributes = function () { return e.attr; };
        ['setHeading', 'setAlignment', 'setBold', 'setItalic', 'setUnderline', 'setFontSize', 'setFontFamily', 'setForegroundColor', 'setBackgroundColor', 'setSpacingAfter', 'setSpacingBefore', 'setLineSpacing', 'setIndentStart', 'setIndentFirstLine', 'setBorderWidth', 'setBorderColor', 'setColumnWidth', 'setPaddingTop', 'setPaddingBottom', 'setPaddingLeft', 'setPaddingRight', 'setVerticalAlignment', 'setMarginTop', 'setMarginBottom', 'setMarginLeft', 'setMarginRight', 'setPageWidth', 'setPageHeight', 'setMinimumHeight', 'setLinkUrl', 'merge'].forEach(function (m) {
          w[m] = function () { return w; };
        });
        w.getParagraphs = function () { var out = []; (function c(x) { if (x.type === 'PARAGRAPH' || x.type === 'LIST_ITEM') out.push(bungkus(x)); (x.anak || []).forEach(function (a) { if (a.type !== 'TEXT') c(a); }); })(e); return out; };
        w.getTables = function () { var out = []; (function c(x) { if (x.type === 'TABLE') out.push(bungkus(x)); (x.anak || []).forEach(c); })(e); return out; };
        return w;
      }
      function docObj(id) {
        var d = S.docs[id]; tautkan(d.body); if (d.header) tautkan(d.header); if (d.footer) tautkan(d.footer);
        var api = {
          getId: function () { return id; }, getName: function () { return S.drive.file[id].nama; }, getUrl: function () { return 'https://docs.google.com/document/d/' + id + '/edit'; },
          getBody: function () { return bungkus(d.body); },
          getHeader: function () { return d.header ? bungkus(d.header) : null; }, getFooter: function () { return d.footer ? bungkus(d.footer) : null; },
          addHeader: function () { d.header = el('HEADER_SECTION', [par('')]); tautkan(d.header); return bungkus(d.header); },
          addFooter: function () { d.footer = el('FOOTER_SECTION', [par('')]); tautkan(d.footer); return bungkus(d.footer); },
          saveAndClose: function () { }, setName: function (n) { S.drive.file[id].nama = n; return api; }
        };
        return api;
      }
      return {
        ElementType: ET,
        ParagraphHeading: { NORMAL: 'NORMAL', TITLE: 'TITLE', HEADING1: 'H1', HEADING2: 'H2', HEADING3: 'H3', HEADING4: 'H4' },
        HorizontalAlignment: { LEFT: 'L', CENTER: 'C', RIGHT: 'R', JUSTIFY: 'J' },
        VerticalAlignment: { TOP: 'T', CENTER: 'C', BOTTOM: 'B' },
        Attribute: { BOLD: 'BOLD', FONT_SIZE: 'FONT_SIZE', FONT_FAMILY: 'FONT_FAMILY', FOREGROUND_COLOR: 'FOREGROUND_COLOR', ITALIC: 'ITALIC', BORDER_WIDTH: 'BORDER_WIDTH', BORDER_COLOR: 'BORDER_COLOR', HORIZONTAL_ALIGNMENT: 'HORIZONTAL_ALIGNMENT', SPACING_AFTER: 'SPACING_AFTER', SPACING_BEFORE: 'SPACING_BEFORE', LINE_SPACING: 'LINE_SPACING', UNDERLINE: 'UNDERLINE' },
        create: function (nama) {
          var id = idBaru('doc'); S.docs[id] = { body: el('BODY_SECTION', [par('')]) };
          S.drive.file[id] = { id: id, nama: nama, mime: 'application/vnd.google-apps.document', b64: '', parents: ['root'], dibuat: Date.now() };
          return docObj(id);
        },
        openById: function (id) { if (!S.docs[id]) throw new Error('Dokumen tidak ditemukan: ' + id); return docObj(id); }
      };
    })();

    /* ---------------- Cache, Properties, Lock ---------------- */
    var CacheService = {
      getScriptCache: function () {
        var api = {
          get: function (k) { var e = cache[k]; if (!e) return null; if (e.x < Date.now()) { delete cache[k]; return null; } return e.v; },
          put: function (k, v, ttl) {
            v = String(v); if (k.length > 250) throw new Error('Kunci cache terlalu panjang.');
            if (v.length > 100 * 1024) throw new Error('Argument too large: value');
            cache[k] = { v: v, x: Date.now() + Math.min(ttl || 600, 21600) * 1000 };
          },
          getAll: function (ks) { var o = {}; ks.forEach(function (k) { var v = api.get(k); if (v != null) o[k] = v; }); return o; },
          putAll: function (obj, ttl) { Object.keys(obj).forEach(function (k) { api.put(k, obj[k], ttl); }); },
          remove: function (k) { delete cache[k]; }, removeAll: function (ks) { ks.forEach(function (k) { delete cache[k]; }); }
        };
        return api;
      },
      getUserCache: function () { return CacheService.getScriptCache(); }, getDocumentCache: function () { return null; }
    };
    function ukuranProps() { var t = 0; Object.keys(S.props).forEach(function (k) { t += k.length + String(S.props[k]).length; }); return t; }
    var props = {
      getProperty: function (k) { return S.props.hasOwnProperty(k) ? S.props[k] : null; },
      setProperty: function (k, v) {
        v = String(v); if (v.length > 9 * 1024) throw new Error('Nilai properti melebihi 9 KB: ' + k);
        S.props[k] = v; if (ukuranProps() > 500 * 1024) { delete S.props[k]; throw new Error('Kuota Script Properties penuh (500 KB).'); } return props;
      },
      getProperties: function () { return JSON.parse(JSON.stringify(S.props)); },
      setProperties: function (o, hapusLain) { if (hapusLain) S.props = {}; Object.keys(o).forEach(function (k) { props.setProperty(k, o[k]); }); return props; },
      deleteProperty: function (k) { delete S.props[k]; return props; },
      deleteAllProperties: function () { S.props = {}; return props; },
      getKeys: function () { return Object.keys(S.props); }
    };
    var PropertiesService = { getScriptProperties: function () { return props; }, getUserProperties: function () { return props; }, getDocumentProperties: function () { return null; } };
    var LockService = {
      getScriptLock: function () {
        var punya = false;
        var api = {
          tryLock: function () { if (kunciDipegang && !punya) return false; if (punya) throw new Error('Lock tidak reentrant (sudah dipegang).'); kunciDipegang = true; punya = true; return true; },
          waitLock: function (ms) { if (!api.tryLock(ms)) throw new Error('Tidak bisa mendapatkan lock dalam ' + ms + ' ms.'); },
          releaseLock: function () { if (punya) { punya = false; kunciDipegang = false; } },
          hasLock: function () { return punya; }
        };
        return api;
      },
      getUserLock: function () { return LockService.getScriptLock(); }
    };

    /* ---------------- Utilities ---------------- */
    var Utilities = {
      DigestAlgorithm: { SHA_256: 'SHA_256', MD5: 'MD5', SHA_1: 'SHA_1' }, Charset: { UTF_8: 'UTF_8' },
      computeDigest: function (alg, v) { if (alg !== 'SHA_256') throw new Error('Simulator hanya SHA_256.'); return keSigned(sha256(bytesDari(v))); },
      computeHmacSha256Signature: function (v, k) { return keSigned(hmac(bytesDari(v), bytesDari(k))); },
      base64Encode: function (v) { return b64enc(bytesDari(v)); },
      base64EncodeWebSafe: function (v) { return b64enc(bytesDari(v)).replace(/\+/g, '-').replace(/\//g, '_'); },
      base64Decode: function (s) { return keSigned(b64dec(s)); },
      base64DecodeWebSafe: function (s) { return keSigned(b64dec(s)); },
      newBlob: function (d, m, n) { return blob(d, m, n); },
      getUuid: uuid,
      formatDate: formatDate,
      sleep: function () { },
      zip: function () { throw new Error('zip tidak didukung simulator.'); }
    };

    /* ---------------- lain-lain ---------------- */
    var ContentService = {
      MimeType: { JSON: 'JSON', TEXT: 'TEXT', JAVASCRIPT: 'JAVASCRIPT' },
      createTextOutput: function (s) { var c = s || '', m = 'TEXT'; var o = { getContent: function () { return c; }, setMimeType: function (x) { m = x; return o; }, getMimeType: function () { return m; }, setContent: function (x) { c = x; return o; } }; return o; }
    };
    var MailApp = {
      sendEmail: function (a, b, c, d) { var m = typeof a === 'object' ? a : { to: a, subject: b, body: c, options: d }; surat.push(m); },
      getRemainingDailyQuota: function () { return 100 - surat.length; }
    };
    function respon(code, teks) { return { getResponseCode: function () { return code; }, getContentText: function () { return teks; }, getBlob: function () { return blob(teks, 'application/json'); }, getHeaders: function () { return {}; } }; }
    var UrlFetchApp = {
      fetch: function (url, o) {
        if (handlerFetch) { var r = handlerFetch(url, o || {}); return respon(r.code || 200, typeof r.body === 'string' ? r.body : JSON.stringify(r.body)); }
        throw new Error('Akses jaringan tidak tersedia di Mode Demo (' + url + ').');
      },
      fetchAll: function (reqs) { return reqs.map(function (q) { return UrlFetchApp.fetch(q.url, q); }); }
    };
    function pembuatTrigger(fn) {
      var t = { fn: fn, tipe: 'time' }, api = {};
      ['everyMinutes', 'everyHours', 'everyDays', 'atHour', 'nearMinute', 'inTimezone', 'onWeekDay', 'everyWeeks'].forEach(function (m) { api[m] = function (v) { t[m] = v; return api; }; });
      api.timeBased = function () { return api; };
      api.create = function () { t.id = idBaru('trg'); S.triggers.push(t); return { getHandlerFunction: function () { return fn; }, getUniqueId: function () { return t.id; } }; };
      return api;
    }
    var ScriptApp = {
      getProjectTriggers: function () { return S.triggers.map(function (t) { return { getHandlerFunction: function () { return t.fn; }, getUniqueId: function () { return t.id; }, _t: t }; }); },
      newTrigger: function (fn) { return pembuatTrigger(fn); },
      deleteTrigger: function (tr) { S.triggers = S.triggers.filter(function (t) { return t.id !== tr.getUniqueId(); }); },
      getOAuthToken: function () { return 'sim-token'; },
      getService: function () { return { getUrl: function () { return 'https://script.google.com/macros/s/DEMO/exec'; } }; },
      WeekDay: { MONDAY: 'MONDAY' }
    };
    var Session = {
      getScriptTimeZone: function () { return 'Asia/Jakarta'; },
      getActiveUser: function () { return { getEmail: function () { return opsi.email || 'direktur@contoh.id'; } }; },
      getEffectiveUser: function () { return { getEmail: function () { return opsi.email || 'direktur@contoh.id'; } }; },
      getTemporaryActiveUserKey: function () { return 'sim'; }
    };
    var Logger = { log: function () { var s = Array.prototype.slice.call(arguments).join(' '); log.push(s); if (opsi.logKonsol) console.log(s); }, getLog: function () { return log.join('\n'); }, clear: function () { log = []; } };
    var konsol = {
      log: function () { if (opsi.logKonsol) console.log.apply(console, arguments); },
      info: function () { if (opsi.logKonsol) console.log.apply(console, arguments); },
      warn: function () { if (opsi.logKonsol) console.warn.apply(console, arguments); },
      error: function () { if (opsi.logKonsol !== false && typeof console !== 'undefined') console.error.apply(console, arguments); }
    };
    var HtmlService = { createHtmlOutput: function (h) { return { getContent: function () { return h; }, getAs: function (m) { return blob(h, 'text/html').getAs(m); }, getBlob: function () { return blob(h, 'text/html'); } }; } };

    return {
      globals: {
        SpreadsheetApp: SpreadsheetApp, DriveApp: DriveApp, DocumentApp: DocumentApp, CacheService: CacheService,
        PropertiesService: PropertiesService, LockService: LockService, Utilities: Utilities, ContentService: ContentService,
        MailApp: MailApp, UrlFetchApp: UrlFetchApp, ScriptApp: ScriptApp, Session: Session, Logger: Logger, console: konsol, HtmlService: HtmlService
      },
      state: function () { return S; },
      surat: surat, log: log,
      setFetch: function (fn) { handlerFetch = fn; },
      bersihkanCache: function () { cache = {}; },
      kunciTerpegang: function () { return kunciDipegang; },
      lepasKunci: function () { kunciDipegang = false; },
      teksDok: function (id) { return S.docs[id] ? teksDok(S.docs[id]) : ''; }
    };
  }

  var GasSim = { buat: buatSim, sha256: sha256, hmac: hmac, utf8: utf8, dariUtf8: dariUtf8, b64enc: b64enc, b64dec: b64dec, formatDate: formatDate };
  root.GasSim = GasSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = GasSim;
})(typeof window !== 'undefined' ? window : globalThis);
