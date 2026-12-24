/* PACA 2026 - Chọn nhiều tệp PDF, xếp thứ tự, ghép thành 01 tệp ngay trên trình duyệt rồi mới tải lên.
 * Dùng chung cho trang nhập liệu (common.js) và trang rà soát (tham-dinh.js).
 * Thư viện ghép: vendor/pdf-lib.min.js (1.17.1, giấy phép MIT), chỉ nạp khi có từ 2 tệp trở lên. Không gửi tệp tới dịch vụ khác.
 */
(function () {
  'use strict';
  var goc = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src || '').replace(/ghep-tep\.js.*$/, '');
  var napLib = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function dungLuong(b) {
    return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' MB';
  }

  function thuVien() {
    if (typeof window !== 'undefined' && window.PDFLib) return Promise.resolve(window.PDFLib);
    if (!napLib) {
      napLib = new Promise(function (ok, ko) {
        var s = document.createElement('script');
        s.src = goc + 'vendor/pdf-lib.min.js?v=1.17.1';
        s.onload = function () { ok(window.PDFLib); };
        s.onerror = function () { napLib = null; s.remove(); ko(new Error('Không nạp được công cụ ghép tệp, kiểm tra kết nối mạng rồi bấm lại.')); };
        document.head.appendChild(s);
      });
    }
    return napLib;
  }

  /** Đưa hình chữ ký số, con dấu và ô biểu mẫu (Widget) vào nội dung trang; nếu không, tệp ghép sẽ mất các hình này. */
  function giuHinhChuKy(L, doc) {
    var N = L.PDFName.of, ctx = doc.context;
    function so(arr) { return arr.asArray().map(function (x) { return ctx.lookup(x, L.PDFNumber).asNumber(); }); }
    doc.getPages().forEach(function (page) {
      var annots = page.node.lookupMaybe(N('Annots'), L.PDFArray);
      if (!annots) return;
      var giu = [];
      annots.asArray().forEach(function (ref) {
        var a = ctx.lookup(ref);
        if (!(a instanceof L.PDFDict) || a.lookup(N('Subtype')) !== N('Widget')) { giu.push(ref); return; }
        var co = a.lookup(N('F')), an = co instanceof L.PDFNumber && (co.asNumber() & 34); // ẩn hoặc không hiển thị
        var ap = a.lookup(N('AP')), rect = a.lookup(N('Rect'));
        if (an || !(ap instanceof L.PDFDict) || !(rect instanceof L.PDFArray)) return;
        var khoa = N('N'), n = ap.lookup(khoa), nRef = ap.get(khoa);
        if (n instanceof L.PDFDict) { // ô đánh dấu: chọn hình theo trạng thái
          var tt = a.lookup(N('AS'));
          if (!(tt instanceof L.PDFName)) return;
          nRef = n.get(tt); n = n.lookup(tt);
        }
        if (!(n instanceof L.PDFStream)) return;
        var bb = n.dict.lookup(N('BBox')), mt = n.dict.lookup(N('Matrix'));
        if (!(bb instanceof L.PDFArray)) return;
        var b = so(bb), r = so(rect), m = mt instanceof L.PDFArray ? so(mt) : [1, 0, 0, 1, 0, 0];
        var xs = [], ys = [];
        [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].forEach(function (p) {
          xs.push(m[0] * p[0] + m[2] * p[1] + m[4]); ys.push(m[1] * p[0] + m[3] * p[1] + m[5]);
        });
        var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - x0, h = Math.max.apply(null, ys) - y0;
        var rx = Math.min(r[0], r[2]), ry = Math.min(r[1], r[3]), rw = Math.abs(r[2] - r[0]), rh = Math.abs(r[3] - r[1]);
        if (!w || !h || !rw || !rh) return; // chữ ký số không có hình
        if (!(nRef instanceof L.PDFRef)) nRef = ctx.register(n);
        n.dict.set(N('Type'), N('XObject')); n.dict.set(N('Subtype'), N('Form'));
        var ten = page.node.newXObject('ChuKy', nRef), sx = rw / w, sy = rh / h;
        page.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(sx, 0, 0, sy, rx - x0 * sx, ry - y0 * sy), L.drawObject(ten), L.popGraphicsState());
      });
      page.node.set(N('Annots'), ctx.obj(giu));
    });
  }

  /** Ghép theo đúng thứ tự. ds: [{ten, bytes}]. Tệp nào lỗi thì dừng và nêu tên tệp, không tự bỏ qua. */
  function ghep(L, ds) {
    return L.PDFDocument.create().then(function (ra) {
      var tong = 0;
      return ds.reduce(function (p, d) {
        return p.then(function () {
          return L.PDFDocument.load(d.bytes, { updateMetadata: false }).then(function (doc) {
            var n = doc.getPageCount();
            if (!n) throw new Error('không có trang');
            giuHinhChuKy(L, doc);
            return ra.copyPages(doc, doc.getPageIndices()).then(function (trang) {
              trang.forEach(function (t) { ra.addPage(t); });
              tong += n;
            });
          }).catch(function (e) {
            throw new Error(/encrypted/i.test(e && e.message || '')
              ? 'Tệp "' + d.ten + '" có đặt mật khẩu hoặc hạn chế chỉnh sửa nên không ghép được. Mở tệp, in lại thành PDF (Microsoft Print to PDF) rồi chọn lại.'
              : 'Tệp "' + d.ten + '" bị lỗi, không ghép được. Mở tệp, in lại thành PDF rồi chọn lại.');
          });
        });
      }, Promise.resolve()).then(function () { return ra.save(); }).then(function (bytes) { return { bytes: bytes, soTrang: tong }; });
    });
  }

  function docTep(file) {
    return new Promise(function (ok, ko) {
      var r = new FileReader();
      r.onload = function () { ok(new Uint8Array(r.result)); };
      r.onerror = function () { ko(new Error('Không đọc được tệp "' + file.name + '" (tệp đã bị sửa, đổi tên hoặc di chuyển). Bỏ tệp này rồi chọn lại.')); };
      r.readAsArrayBuffer(file);
    });
  }
  function sangB64(bytes) {
    return new Promise(function (ok, ko) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1]); };
      r.onerror = function () { ko(new Error('Không đọc được tệp.')); };
      r.readAsDataURL(new Blob([bytes], { type: 'application/pdf' }));
    });
  }

  /**
   * Tạo bộ chọn tệp cho một vùng của trang.
   * o.vung: phần tử chứa các tiêu chí; o.msg(chữ, loại); o.coTep(ma): tiêu chí đã có tệp trên hệ thống;
   * o.gui(ma, tenTep, base64): tải lên, trả Promise(res); o.xong(ma, res): vẽ lại sau khi tải lên.
   */
  function tao(o) {
    var cho = {}, dang = {}, hang = Promise.resolve();
    var maxB = PACA_FILE_MB * 1048576;
    function ds(ma) { return cho[ma] || []; }
    function tong(ma) { return ds(ma).reduce(function (s, f) { return s + f.size; }, 0); }

    function html(ma) {
      var l = ds(ma), n = l.length, t = tong(ma), ban = !!dang[ma], dis = ban ? ' disabled' : '';
      var nut = function (viec, i, chu, nhan, tat) {
        return '<button type="button" class="btn nho vien" data-gviec="' + viec + '" data-i="' + i + '" title="' + nhan + '" aria-label="' + nhan + '"' + (ban || tat ? ' disabled' : '') + '>' + chu + '</button>';
      };
      var h = '<div class="ghep" data-ghep="' + esc(ma) + '">';
      if (n) {
        h += '<ol>' + l.map(function (f, i) {
          return '<li><span>' + (i + 1) + '. ' + esc(f.name) + ' <span class="muted">(' + dungLuong(f.size) + ')</span></span>' +
            (n > 1 ? nut('len', i, '▲', 'Đưa lên trước', i === 0) + nut('xuong', i, '▼', 'Đưa xuống sau', i === n - 1) : '') + nut('bo', i, 'Bỏ', 'Bỏ tệp này', false) + '</li>';
        }).join('') + '</ol><p class="cho">' + n + ' tệp, ' + dungLuong(t) + ' / ' + PACA_FILE_MB + ' MB. ' +
          (ban ? 'ĐANG TẢI LÊN...' : t > maxB ? 'VƯỢT QUÁ ' + PACA_FILE_MB + ' MB: bỏ bớt tệp hoặc quét lại với độ phân giải thấp hơn.' : 'CHƯA TẢI LÊN.') +
          (!ban && o.coTep(ma) ? ' Khi tải lên sẽ thay thế tệp đang có.' : '') + '</p>';
      }
      return h + '<div class="tools"><button type="button" class="btn nho vien" data-gviec="chon"' + dis + '>' + (n ? '+ Chọn thêm tệp' : 'Chọn tệp PDF') + '</button>' +
        (n ? '<button type="button" class="btn nho" data-gviec="gui"' + (ban || t > maxB ? ' disabled' : '') + '>' + (n > 1 ? 'Ghép ' + n + ' tệp và tải lên' : 'Tải lên') + '</button>' : '') +
        '<input type="file" accept="application/pdf,.pdf" multiple hidden data-gtep></div></div>';
    }
    function khung(ma) {
      return Array.prototype.filter.call(o.vung.querySelectorAll('[data-ghep]'), function (x) { return x.dataset.ghep === ma; })[0];
    }
    function ve(ma) {
      var k = khung(ma);
      if (!k) return;
      var tmp = document.createElement('div'); tmp.innerHTML = html(ma); k.replaceWith(tmp.firstChild);
    }

    function them(ma, files) {
      var l = cho[ma] = ds(ma).slice(), loi = [];
      files.forEach(function (f) {
        if (!/\.pdf$/i.test(f.name)) loi.push('"' + f.name + '" không phải PDF');
        else if (!f.size) loi.push('"' + f.name + '" là tệp rỗng');
        else if (f.size > maxB) loi.push('"' + f.name + '" vượt quá ' + PACA_FILE_MB + ' MB');
        else if (l.some(function (x) { return x.name === f.name && x.size === f.size && x.lastModified === f.lastModified; })) loi.push('"' + f.name + '" đã có trong danh sách');
        else l.push(f);
      });
      ve(ma);
      if (loi.length) o.msg('Không nhận: ' + loi.join('; ') + '.', 'warn');
      else o.msg(ma + ': đã chọn ' + l.length + ' tệp, chưa tải lên. Chọn thêm tệp hoặc bấm "' + (l.length > 1 ? 'Ghép ' + l.length + ' tệp và tải lên' : 'Tải lên') + '".', 'info');
    }

    /** Ghép (nếu từ 2 tệp) và tải lên. Trả true nếu xong, false nếu lỗi (danh sách chờ được giữ lại). */
    function lam(ma) {
      var l = ds(ma).slice(), trang = 0;
      if (!l.length) return Promise.resolve(true);
      if (tong(ma) > maxB) { o.msg(ma + ': tổng dung lượng vượt quá ' + PACA_FILE_MB + ' MB, chưa tải lên.', 'err'); return Promise.resolve(false); }
      dang[ma] = true; ve(ma);
      o.msg(ma + ': ' + (l.length > 1 ? 'đang ghép ' + l.length + ' tệp...' : 'đang tải lên "' + l[0].name + '"...'), 'info');
      return Promise.all(l.map(docTep)).then(function (b) {
        b.forEach(function (x, i) {
          if (String.fromCharCode(x[0], x[1], x[2], x[3]) !== '%PDF') throw new Error('Tệp "' + l[i].name + '" không phải PDF hợp lệ. Bỏ tệp này rồi chọn lại.');
        });
        if (b.length === 1) return b[0]; // một tệp: gửi nguyên bản, giữ nguyên chữ ký số
        return thuVien().then(function (L) { return ghep(L, b.map(function (x, i) { return { ten: l[i].name, bytes: x }; })); }).then(function (r) {
          trang = r.soTrang;
          if (r.bytes.length > maxB) throw new Error('Tệp sau khi ghép vượt quá ' + PACA_FILE_MB + ' MB. Bỏ bớt tệp hoặc quét lại với độ phân giải thấp hơn.');
          o.msg(ma + ': đã ghép ' + l.length + ' tệp (' + trang + ' trang, ' + dungLuong(r.bytes.length) + '), đang tải lên...', 'info');
          return r.bytes;
        });
      }).then(sangB64).then(function (b64) { return o.gui(ma, l[0].name, b64); }).then(function (res) {
        delete dang[ma]; delete cho[ma];
        o.xong(ma, res);
        o.msg(ma + ': ' + (trang ? 'đã ghép ' + l.length + ' tệp (' + trang + ' trang). ' : '') + res.message, 'ok');
        return true;
      }).catch(function (e) {
        delete dang[ma]; ve(ma);
        o.msg(ma + ': chưa tải lên được. ' + (e && e.message || 'Có lỗi xảy ra.'), 'err');
        return false;
      });
    }
    /** Xếp hàng để không tải lên đồng thời nhiều tiêu chí. */
    function gui(ma) {
      var p = hang.then(function () { return lam(ma); });
      hang = p.catch(function () {});
      return p;
    }

    o.vung.addEventListener('change', function (e) {
      if (!e.target.matches('[data-gtep]')) return;
      var fs = Array.prototype.slice.call(e.target.files || []);
      if (fs.length) them(e.target.closest('[data-ghep]').dataset.ghep, fs);
    });
    o.vung.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gviec]');
      if (!b) return;
      var k = b.closest('[data-ghep]'), ma = k.dataset.ghep, viec = b.dataset.gviec, i = Number(b.dataset.i), l = ds(ma);
      if (dang[ma]) return;
      if (viec === 'chon') { k.querySelector('[data-gtep]').click(); return; }
      if (viec === 'gui') { b.disabled = true; gui(ma); return; }
      if (viec === 'bo') l.splice(i, 1);
      else { var j = viec === 'len' ? i - 1 : i + 1; if (j < 0 || j >= l.length) return; l.splice(j, 0, l.splice(i, 1)[0]); }
      if (!l.length) delete cho[ma];
      ve(ma);
    });

    function dsMa() { return Object.keys(cho).filter(function (ma) { return cho[ma].length; }); }
    return {
      html: html, gui: gui, dsCho: dsMa,
      xoaHet: function () { cho = {}; },
      /** Tải lên mọi tiêu chí còn tệp chờ; trả {xong: [mã], loi: [mã]}. */
      guiTatCa: function () {
        var kq = { xong: [], loi: [] };
        return dsMa().reduce(function (p, ma) {
          return p.then(function () { return gui(ma); }).then(function (ok) { (ok ? kq.xong : kq.loi).push(ma); });
        }, Promise.resolve()).then(function () { return kq; });
      }
    };
  }

  if (typeof window !== 'undefined') window.PACA_GHEP = { tao: tao };
  if (typeof module !== 'undefined') module.exports = { ghep: ghep };
})();
