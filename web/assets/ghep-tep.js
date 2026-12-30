/* PACA 2026 - Chọn, tải lên, bổ sung, xóa từng tệp PDF minh chứng. Trên hệ thống mỗi tiêu chí chỉ lưu 01 tệp PDF:
 * trình duyệt lấy tệp đang có, nối tệp mới vào cuối (hoặc bỏ các trang của tệp bị xóa) rồi gửi lại.
 * Dùng chung cho trang nhập liệu (common.js) và trang rà soát (tham-dinh.js).
 * Thư viện ghép: vendor/pdf-lib.min.js (1.17.1, giấy phép MIT), nạp khi bắt đầu tải lên. Không gửi tệp tới dịch vụ khác.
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
        s.onerror = function () { napLib = null; s.remove(); ko(new Error('Không nạp được công cụ xử lý tệp PDF, kiểm tra kết nối mạng rồi bấm lại.')); };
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

  /**
   * Ghép theo đúng thứ tự. ds: [{ten, bytes, bo, giu}]; bo (nếu có) = [từ, đến) là các trang bỏ đi; giu (nếu có) = các trang giữ lại. Trả {bytes, soTrang, trang: [số trang lấy từ mỗi tệp]}.
   * Tệp nào lỗi thì dừng và nêu tên tệp, không tự bỏ qua.
   */
  function ghep(L, ds) {
    return L.PDFDocument.create().then(function (ra) {
      var tong = 0, moi = [];
      return ds.reduce(function (p, d) {
        return p.then(function () {
          return L.PDFDocument.load(d.bytes, { updateMetadata: false }).then(function (doc) {
            var n = doc.getPageCount();
            if (!n) throw new Error('không có trang');
            giuHinhChuKy(L, doc);
            var lay = doc.getPageIndices().filter(function (i) { return d.giu ? d.giu.indexOf(i) >= 0 : !d.bo || i < d.bo[0] || i >= d.bo[1]; });
            return ra.copyPages(doc, lay).then(function (trang) {
              trang.forEach(function (t) { ra.addPage(t); });
              tong += lay.length; moi.push(lay.length);
            });
          }).catch(function (e) {
            throw new Error(/encrypted/i.test(e && e.message || '')
              ? 'Tệp "' + d.ten + '" có đặt mật khẩu hoặc hạn chế chỉnh sửa nên không ghép được. Mở tệp, in lại thành PDF (Microsoft Print to PDF) rồi chọn lại.'
              : 'Tệp "' + d.ten + '" bị lỗi, không ghép được. Mở tệp, in lại thành PDF rồi chọn lại.');
          });
        });
      }, Promise.resolve()).then(function () { return ra.save(); }).then(function (bytes) { return { bytes: bytes, soTrang: tong, trang: moi }; });
    });
  }
  /** Số trang của một tệp PDF; không đọc được (có mật khẩu...) thì trả 0. */
  function demTrang(L, bytes) {
    return L.PDFDocument.load(bytes, { updateMetadata: false }).then(function (d) { return d.getPageCount(); }).catch(function () { return 0; });
  }
  function giaiB64(b64) {
    var s = atob(b64), n = s.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = s.charCodeAt(i);
    return u;
  }

  /** Tệp thành phần của một tệp trên hệ thống. Tệp tải lên trước khi có danh sách này: coi là một phần, đánh dấu cu. */
  function phan(f) {
    return (f.thanhPhan || []).length ? f.thanhPhan : [{ ten: f.tenGoc || f.ten, trang: 0, kb: Number(f.kb) || 0, cu: 1 }];
  }
  /** Danh sách tệp đã tải lên (HTML). nut(i, j, x): HTML nút xóa của phần j thuộc tệp i; bỏ trống khi chỉ xem. duoi(x): HTML dưới tên tệp. */
  function danhSach(files, nut, duoi) {
    files = files || [];
    if (!files.length) return '<ul><li class="muted">Chưa có tệp.</li></ul>';
    var stt = 0, trang = 0, du = true;
    var li = files.map(function (f, i) {
      return phan(f).map(function (x, j) {
        stt++; trang += x.trang; if (!x.trang) du = false;
        var ten = stt + '. ' + esc(x.ten);
        return '<li><span><b class="da">✓</b> ' + (f.url && f.url !== '#' ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener" title="Mở tệp trên Google Drive">' + ten + '</a>' : ten) +
          ' <span class="muted">(' + (x.trang ? x.trang + ' trang, ' : '') + dungLuong(x.kb * 1024) + ')</span>' + (nut ? ' <span class="badge ok">Đã tải lên</span>' : '') +
          (nut && x.cu ? '<br><span class="muted">Tệp tải lên trước đây, có thể gồm nhiều tài liệu đã ghép; chỉ xóa được cả tệp.</span>' : '') + (duoi ? duoi(x) : '') + '</span>' + (nut ? nut(i, j, x) : '') + '</li>';
      }).join('');
    }).join('');
    return '<ul>' + li + '</ul><p class="muted luu">Đã tải lên <b>' + stt + ' tệp</b>' + (du ? ', ' + trang + ' trang' : '') + '. Lưu trên hệ thống: ' +
      files.map(function (f) { return esc(f.ten) + (f.thoiGian ? ' (' + esc(f.thoiGian) + ')' : ''); }).join('; ') + '</p>';
  }

  /** Chuỗi ký tự (latin1) của một đoạn byte. */
  function chuoi(b, tu, den) {
    var s = '';
    for (var i = Math.max(0, tu), n = Math.min(b.length, den); i < n; i++) s += String.fromCharCode(b[i]);
    return s;
  }
  /** Tệp mang đuôi .pdf nhưng không phải PDF: nhận loại thật để hướng dẫn cách sửa. */
  function loiKhongPdf(b, ten) {
    var d = chuoi(b, 0, 1024), t = 'Tệp "' + ten + '" ', loai = '', cach = '';
    if (/^PK\x03\x04/.test(d)) {
      var z = chuoi(b, 0, 65536) + chuoi(b, b.length - 65536, b.length);
      if (/word\//.test(z)) { loai = 'tệp Word'; cach = 'Mở bằng Word'; }
      else if (/xl\//.test(z)) { loai = 'tệp Excel'; cach = 'Mở bằng Excel'; }
      else if (/ppt\//.test(z)) { loai = 'tệp PowerPoint'; cach = 'Mở bằng PowerPoint'; }
      else return t + 'thực chất là tệp nén (zip), không phải PDF. Giải nén rồi chọn tệp PDF bên trong.';
    } else if (/^\xD0\xCF\x11\xE0/.test(d)) { loai = 'tệp Word hoặc Excel đời cũ'; cach = 'Mở bằng Word hoặc Excel'; }
    else if (/^\{\\rtf/.test(d)) { loai = 'tệp Word (RTF)'; cach = 'Mở bằng Word'; }
    else if (/^(\xFF\xD8\xFF|\x89PNG|GIF8|BM|II\*\x00|MM\x00\*)/.test(d) || /^.{4}ftyp(heic|heix|mif1)/.test(d) || /^RIFF[\s\S]{4}WEBP/.test(d)) { loai = 'tệp ảnh'; cach = 'Mở ảnh, bấm Ctrl+P, chọn máy in "Microsoft Print to PDF"'; }
    else if (/^Rar!|^7z\xBC\xAF/.test(d)) return t + 'thực chất là tệp nén, không phải PDF. Giải nén rồi chọn tệp PDF bên trong.';
    else if (/^(\xEF\xBB\xBF)?\s*<(!doctype|html|\?xml)/i.test(d)) return t + 'thực chất là trang web, không phải PDF (thường do tải về chưa đúng). Tải lại văn bản từ nguồn rồi chọn lại.';
    if (loai) return t + 'thực chất là ' + loai + ' được đổi đuôi thành .pdf. ' + cach + ', lưu thành PDF rồi chọn lại.';
    if (/^\x00*$/.test(d)) return t + 'bị hỏng (không có nội dung), có thể do sao chép hoặc tải về chưa xong. Lấy lại tệp gốc rồi chọn lại.';
    return t + 'không đúng định dạng PDF hoặc đã bị hỏng. Nếu vẫn mở được bằng Chrome, Edge: bấm Ctrl+P, chọn "Lưu dưới dạng PDF" rồi chọn tệp vừa lưu; nếu không mở được, quét lại văn bản.';
  }
  /**
   * Chuẩn hóa tệp vừa chọn: PDF có ký tự thừa trước "%PDF-" thì bỏ phần thừa; tệp không phải PDF thì ném lỗi nêu rõ loại tệp.
   * Bỏ phần thừa mà bảng vị trí trong tệp không còn đúng thì ghi lại tệp để mọi phần mềm mở được. Trả Promise(bytes).
   */
  function chuanPdf(L, b, ten) {
    if (chuoi(b, 0, 4) === '%PDF') return Promise.resolve(b);
    var i = chuoi(b, 0, 8192).indexOf('%PDF-');
    if (i < 0) return Promise.reject(new Error(loiKhongPdf(b, ten)));
    b = b.slice(i);
    var m = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(chuoi(b, b.length - 2048, b.length)), v = m ? Number(m[1]) : -1;
    if (v > 0 && /^\s*(xref|\d+\s+\d+\s+obj)/.test(chuoi(b, v, v + 40))) return Promise.resolve(b);
    return ghep(L, [{ ten: ten, bytes: b }]).then(function (r) { return r.bytes; });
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
   * o.vung: phần tử chứa các tiêu chí; o.msg(chữ, loại); o.tep(ma): các tệp đang có trên hệ thống;
   * o.lay(ma, fileId): lấy nội dung tệp, trả Promise({base64}); o.gui(ma, goiTin): tải lên, trả Promise({files});
   * không bắt buộc: o.chon(ma, files): danh sách tệp chờ vừa thay đổi; o.dong(ma, tên, kb): HTML dưới tên một tệp; o.duoi(ma): HTML dưới danh sách tệp;
   * o.xoa(ma, fileId): xóa cả tệp, trả Promise({files}); o.xong(ma, files): cập nhật danh sách tệp và vẽ lại.
   */
  function tao(o) {
    var cho = {}, dang = {}, doi = {}, loiGan = {}, hang = Promise.resolve(); // loiGan: {mã: câu báo lỗi của lần tải gần nhất}
    var dot = 0; // tăng khi đăng xuất, đổi đơn vị: việc đang chạy của đợt trước dừng lại, không gửi tiếp, không cập nhật màn hình
    function conDot(d) { if (d !== dot) throw Object.assign(new Error('đã dừng'), { dung: true }); }
    var maxB = PACA_FILE_MB_CHAN * 1048576;
    function ds(ma) { return cho[ma] || []; }
    function tong(ma) { return ds(ma).reduce(function (s, f) { return s + f.size; }, 0); }
    function tongCo(ma) { return o.tep(ma).reduce(function (s, f) { return s + (Number(f.kb) || 0) * 1024; }, 0); }
    /** Tệp vừa chọn đã có trên hệ thống (cùng tên, cùng dung lượng)? */
    function daTai(ma, f) {
      return o.tep(ma).some(function (t) { return phan(t).some(function (x) { return x.ten === f.name.trim().slice(0, 150) && x.kb === Math.max(1, Math.round(f.size / 1024)); }); });
    }

    function html(ma) {
      var l = ds(ma), n = l.length, t = tong(ma), co = tongCo(ma), ban = !!(dang[ma] || doi[ma]), qua = n > 0 && t + co > maxB, dis = ban ? ' disabled' : '';
      var nut = function (viec, i, chu, nhan, tat) {
        return '<button type="button" class="btn nho vien" data-gviec="' + viec + '" data-i="' + i + '" title="' + nhan + '" aria-label="' + nhan + '"' + (ban || tat ? ' disabled' : '') + '>' + chu + '</button>';
      };
      var h = '<div class="ghep" data-ghep="' + esc(ma) + '">' + danhSach(o.tep(ma), function (i, j, x) {
        return '<button type="button" class="btn nho vien" data-gviec="xoa" data-i="' + i + '" data-j="' + j + '" aria-label="Xóa tệp ' + esc(x.ten) + '"' + dis + '>Xóa</button>';
      }, function (x) { return o.dong ? o.dong(ma, x.ten, x.kb) : ''; }) + (o.duoi ? o.duoi(ma) : '');
      if (n) {
        h += '<ol>' + l.map(function (f, i) {
          return '<li><span>' + (i + 1) + '. ' + esc(f.name) + ' <span class="muted">(' + dungLuong(f.size) + ')</span>' + (o.dong ? o.dong(ma, f.name.trim().slice(0, 150), Math.max(1, Math.round(f.size / 1024))) : '') + '</span>' +
            (n > 1 ? nut('len', i, '▲', 'Đưa lên trước', i === 0) + nut('xuong', i, '▼', 'Đưa xuống sau', i === n - 1) : '') + nut('bo', i, 'Bỏ', 'Bỏ tệp này', false) + '</li>';
        }).join('') + '</ol><p class="cho">' + (doi[ma] ? 'ĐANG CHỜ tải xong tệp của tiêu chí khác, sẽ tự tải lên ' + n + ' tệp này...' :
          ban ? 'ĐANG TẢI LÊN ' + n + ' tệp, vui lòng chờ...' :
          qua ? 'VƯỢT QUÁ ' + PACA_FILE_MB + ' MB (tính cả tệp đã tải lên): bỏ bớt tệp hoặc quét lại với độ phân giải thấp hơn.' :
          n + ' tệp mới CHƯA TẢI LÊN. Bấm "Tải lên".') + ' <span class="muted">Tổng ' + dungLuong(t + co) + ' / ' + PACA_FILE_MB + ' MB</span></p>';
      } else if (ban) h += '<p class="cho">ĐANG XỬ LÝ, vui lòng chờ...</p>';
      return h + '<div class="tools"><button type="button" class="btn nho vien" data-gviec="chon"' + dis + '>' + (n || o.tep(ma).length ? '+ Chọn thêm tệp' : 'Chọn tệp PDF') + '</button>' +
        '<button type="button" class="btn nho" data-gviec="gui"' + (ban || !n || qua ? ' disabled' : '') + (n ? '' : ' title="Chọn tệp mới để tải lên"') + '>' + (doi[ma] ? 'Đang chờ...' : ban && n ? 'Đang tải lên...' : 'Tải lên') + '</button>' +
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
        else if (daTai(ma, f)) loi.push('"' + f.name + '" đã tải lên trước đó, không cần chọn lại');
        else l.push(f);
      });
      if (!l.length) delete cho[ma];
      if (o.chon) o.chon(ma, l);
      ve(ma);
      if (loi.length) o.msg('Không nhận: ' + loi.join('; ') + '.' + (l.length ? ' Còn ' + l.length + ' tệp mới chưa tải lên.' : ''), 'warn');
      else if (tong(ma) + tongCo(ma) > maxB) o.msg(ma + ': tổng dung lượng (tính cả tệp đã tải lên) vượt quá ' + PACA_FILE_MB + ' MB. Bỏ bớt tệp hoặc quét lại với độ phân giải thấp hơn.', 'err');
      else o.msg(ma + ': đã chọn ' + l.length + ' tệp mới, chưa tải lên. Bấm "Tải lên".', 'info');
    }

    /**
     * Lấy các tệp đang có về làm nguồn ghép. boI, boJ: phần cần bỏ (xóa riêng một tệp).
     * Tổng số trang phải khớp danh sách đã ghi; không khớp thì dừng, không sửa tệp.
     */
    function nguonCo(L, ma, files, boI, boJ) {
      var kq = { nguon: [], phan: [] };
      return files.reduce(function (p, f, i) {
        return p.then(function () { return o.lay(ma, f.fileId); }).then(function (res) {
          var bytes = giaiB64(res.base64), ph = phan(f).map(function (x) { return Object.assign({}, x); });
          return demTrang(L, bytes).then(function (n) {
            if (!n) throw new Error('Tệp đang có "' + ph[0].ten + '" có đặt mật khẩu hoặc bị lỗi nên không ghép được với tệp khác. Xóa tệp này, in lại thành PDF (Microsoft Print to PDF) rồi tải lên lại.');
            if (ph.length === 1) ph[0].trang = n;
            var tu = 0, bo = null, cong = ph.reduce(function (s, x) { return s + x.trang; }, 0);
            if (cong !== n) throw new Error('Số trang của tệp trên hệ thống (' + n + ') không khớp danh sách đã ghi (' + cong + '). Đã dừng để tránh mất tài liệu, tệp cũ còn nguyên. Liên hệ Thanh tra tỉnh.');
            ph.forEach(function (x, j) {
              if (i === boI && j === boJ) bo = [tu, tu + x.trang]; else kq.phan.push(x);
              tu += x.trang;
            });
            kq.nguon.push({ ten: ph[0].ten, bytes: bytes, bo: bo });
          });
        });
      }, Promise.resolve()).then(function () { return kq; });
    }
    function guiGoi(ma, files, bytes, ph, d) {
      if (bytes.length > maxB) throw new Error('Tổng dung lượng sau khi thêm tệp vượt quá ' + PACA_FILE_MB + ' MB. Bỏ bớt tệp hoặc quét lại với độ phân giải thấp hơn.');
      var ten = ph[0].ten;
      return sangB64(bytes).then(function (b64) {
        conDot(d);
        return o.gui(ma, { tenFile: /\.pdf$/i.test(ten) ? ten : ten + '.pdf', base64: b64, thanhPhan: ph, goc: files.map(function (f) { return f.fileId; }).join(',') });
      });
    }
    /** Lỗi: nếu máy chủ trả danh sách tệp mới nhất thì cập nhật, bỏ khỏi danh sách chờ các tệp thực ra đã lên hệ thống. */
    function loiTep(ma, e, dau, d) {
      if (d !== dot) return false;
      delete dang[ma];
      if (e && e.files) {
        o.xong(ma, e.files);
        cho[ma] = ds(ma).filter(function (f) { return !daTai(ma, f); });
        if (!cho[ma].length) delete cho[ma];
      }
      ve(ma);
      loiGan[ma] = e && e.message || 'Có lỗi xảy ra.';
      o.msg(ma + ': ' + dau + loiGan[ma], 'err');
      return false;
    }

    /** Tải lên các tệp mới, nối vào sau tệp đang có. Trả true nếu xong, false nếu lỗi (danh sách chờ được giữ lại). */
    function lam(ma) {
      var l = ds(ma).slice(), files = o.tep(ma).slice(), d = dot;
      if (!l.length) { ve(ma); return Promise.resolve(true); }
      if (tong(ma) + tongCo(ma) > maxB) { ve(ma); loiGan[ma] = 'Tổng dung lượng (tính cả tệp đã tải lên) vượt quá ' + PACA_FILE_MB + ' MB.'; o.msg(ma + ': tổng dung lượng (tính cả tệp đã tải lên) vượt quá ' + PACA_FILE_MB + ' MB, chưa tải lên.', 'err'); return Promise.resolve(false); }
      dang[ma] = true; ve(ma);
      o.msg(ma + ': đang tải lên ' + l.length + ' tệp...', 'info');
      return Promise.all([thuVien()].concat(l.map(docTep))).then(function (b) {
        var L = b.shift();
        return Promise.all(b.map(function (x, i) { return chuanPdf(L, x, l[i].name); })).then(function (y) { return { L: L, b: y }; });
      }).then(function (kq) {
        conDot(d);
        var L = kq.L, b = kq.b;
        var moi = l.map(function (f) { return { ten: f.name, trang: 0, kb: Math.max(1, Math.round(f.size / 1024)) }; });
        if (b.length === 1 && !files.length) { // một tệp: gửi nguyên bản, giữ nguyên chữ ký số
          return demTrang(L, b[0]).then(function (n) { moi[0].trang = n; return guiGoi(ma, files, b[0], moi, d); });
        }
        return nguonCo(L, ma, files).then(function (co) {
          return ghep(L, co.nguon.concat(b.map(function (x, i) { return { ten: l[i].name, bytes: x }; }))).then(function (r) {
            moi.forEach(function (x, i) { x.trang = r.trang[co.nguon.length + i]; });
            return guiGoi(ma, files, r.bytes, co.phan.concat(moi), d);
          });
        });
      }).then(function (res) {
        conDot(d);
        delete dang[ma]; delete cho[ma];
        o.xong(ma, res.files);
        o.msg(ma + ': đã tải lên và lưu thành công trên hệ thống ' + l.length + ' tệp. Tiêu chí hiện có ' + pacaSoTep(res.files) + ' tệp.', 'ok');
        return true;
      }).catch(function (e) { return loiTep(ma, e, 'chưa tải lên được. ', d); });
    }

    /** Xóa riêng tệp thành phần j của tệp i. Phần duy nhất của tệp thì xóa cả tệp. id: mã tệp lúc bấm nút. */
    function lamXoa(ma, id, j) {
      var files = o.tep(ma).slice(), i = files.map(function (f) { return f.fileId; }).indexOf(id), x = i >= 0 && phan(files[i])[j], d = dot;
      if (!x) { ve(ma); o.msg(ma + ': danh sách tệp vừa thay đổi, chưa xóa. Đề nghị kiểm tra rồi bấm lại.', 'warn'); return Promise.resolve(false); }
      dang[ma] = true; ve(ma);
      o.msg(ma + ': đang xóa "' + x.ten + '"...', 'info');
      return (phan(files[i]).length === 1 ? o.xoa(ma, id) : thuVien().then(function (L) {
        return nguonCo(L, ma, files, i, j).then(function (co) {
          return ghep(L, co.nguon).then(function (r) { return guiGoi(ma, files, r.bytes, co.phan, d); });
        });
      })).then(function (res) {
        conDot(d);
        delete dang[ma];
        o.xong(ma, res.files);
        o.msg(ma + ': đã xóa "' + x.ten + '". Tiêu chí còn ' + pacaSoTep(res.files) + ' tệp.', 'ok');
        return true;
      }).catch(function (e) { return loiTep(ma, e, 'chưa xóa được. ', d); });
    }
    /** Xếp hàng để không tải lên đồng thời nhiều tiêu chí. */
    function xep(ma, fn) {
      var d = dot;
      if (Object.keys(dang).length || Object.keys(doi).length) { doi[ma] = true; ve(ma); }
      var p = hang.then(function () { if (d !== dot) return false; delete doi[ma]; return fn(); });
      hang = p.catch(function () {});
      return p;
    }
    function gui(ma) { return xep(ma, function () { return lam(ma); }); }

    o.vung.addEventListener('change', function (e) {
      if (!e.target.matches('[data-gtep]')) return;
      var fs = Array.prototype.slice.call(e.target.files || []);
      if (fs.length) them(e.target.closest('[data-ghep]').dataset.ghep, fs);
    });
    o.vung.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gviec]');
      if (!b) return;
      var k = b.closest('[data-ghep]'), ma = k.dataset.ghep, viec = b.dataset.gviec, i = Number(b.dataset.i), l = ds(ma);
      if (dang[ma] || doi[ma]) return;
      if (viec === 'chon') { k.querySelector('[data-gtep]').click(); return; }
      if (viec === 'gui') { b.disabled = true; gui(ma); return; }
      if (viec === 'xoa') { // bấm 2 lần để xác nhận (không dùng hộp thoại trình duyệt)
        if (!b.dataset.confirm) {
          b.dataset.confirm = '1'; b.textContent = 'Bấm lần nữa để xóa'; b.classList.add('do');
          setTimeout(function () { if (b.isConnected && !b.disabled) { delete b.dataset.confirm; b.textContent = 'Xóa'; b.classList.remove('do'); } }, 4000);
          return;
        }
        var f = o.tep(ma)[i], j = Number(b.dataset.j);
        b.disabled = true;
        if (f) xep(ma, function () { return lamXoa(ma, f.fileId, j); });
        return;
      }
      if (viec === 'bo') l.splice(i, 1);
      else { var j = viec === 'len' ? i - 1 : i + 1; if (j < 0 || j >= l.length) return; l.splice(j, 0, l.splice(i, 1)[0]); }
      if (!l.length) delete cho[ma];
      if (o.chon) o.chon(ma, l);
      ve(ma);
    });

    function dsMa() { return Object.keys(cho).filter(function (ma) { return cho[ma].length; }); }
    return {
      html: html, ve: ve, gui: gui, dsCho: dsMa,
      xoaHet: function () { dot++; cho = {}; dang = {}; doi = {}; hang = Promise.resolve(); },
      /** Tải lên mọi tiêu chí còn tệp chờ; trả {xong: [mã], loi: [mã], chu: {mã: câu báo lỗi}}. con() trả false (đã đăng xuất, đổi đơn vị) thì không tải tiếp. */
      guiTatCa: function (con) {
        var kq = { xong: [], loi: [], chu: {} };
        return dsMa().reduce(function (p, ma) {
          return p.then(function () {
            if (con && !con()) return;
            delete loiGan[ma];
            return gui(ma).catch(function () { return false; }).then(function (ok) { if (ok) kq.xong.push(ma); else { kq.loi.push(ma); kq.chu[ma] = loiGan[ma] || ''; } });
          });
        }, Promise.resolve()).then(function () { return kq; });
      }
    };
  }

  if (typeof window !== 'undefined') window.PACA_GHEP = { tao: tao, danhSach: danhSach, thuVien: thuVien, ghep: ghep, phan: phan, giaiB64: giaiB64 };
  if (typeof module !== 'undefined') module.exports = { ghep: ghep, tao: tao, danhSach: danhSach };
})();
