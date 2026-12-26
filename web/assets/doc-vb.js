/* PACA 2026 - Đọc số, ký hiệu, ngày, cơ quan ban hành, trích yếu ở trang đầu tệp PDF và hiện dưới danh sách tệp
 * minh chứng để đơn vị tự chép, tự sửa (không tự điền vào ô nào).
 * Chạy hoàn toàn trên trình duyệt, không gửi tệp tới dịch vụ khác. Phần nào không đọc được thì để "…", không đoán.
 * Bản quét (ảnh) không có lớp chữ: không đọc được, đơn vị tự ghi.
 * Thư viện: vendor/pdfjs/ (pdf.js 6.5.438 bản legacy, giấy phép Apache-2.0), chỉ nạp khi có tệp cần đọc.
 */
(function () {
  'use strict';
  var goc = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src || '').replace(/doc-vb\.js.*$/, '');

  /** Bỏ dấu, viết hoa: "Ủy ban", "UỶ BAN" -> "UY BAN". */
  function bo(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase(); }
  function hoa(s) { return s === s.toLocaleUpperCase('vi') && /\p{L}{2}/u.test(s); }
  function gon(s) { return s.replace(/\s+/g, ' ').trim(); }

  // ---------------- Xếp chữ trên trang thành dòng, từ ----------------
  function rong(c) { return c === ' ' ? 0.25 : /[ijlt.,;:'\/!|\-()]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.8 : c !== c.toLowerCase() ? 0.68 : 0.47; }
  /** Tách một mẩu chữ thành các từ, vị trí ước lượng theo bề rộng ký tự. dinh: dính liền từ trước, không có dấu cách. */
  function tach(it, dinh) {
    var ky = Array.from(it.s), tong = ky.reduce(function (t, c) { return t + rong(c); }, 0) || 1, k = it.w / tong, vt = 0, ra = [], cur = null;
    ky.forEach(function (c) {
      if (/\s/.test(c)) cur = null;
      else {
        if (!cur) ra.push(cur = { x: it.x + vt * k, s: '', font: it.font, dinh: dinh && !ra.length && vt === 0 });
        cur.s += c; cur.x2 = it.x + (vt + rong(c)) * k;
      }
      vt += rong(c);
    });
    return ra;
  }
  /** items: [{s, x, y, w, h, font}] -> các dòng từ trên xuống: [{y, h, tu: [{x, x2, s, dinh, font}]}]. */
  function xepDong(items) {
    var dong = [], trong = items.filter(function (it) { return !it.s.trim() && it.w > it.h * 0.1; }); // trong: dấu cách nằm riêng
    items.forEach(function (it) {
      if (!it.s.trim()) return;
      var r = null;
      dong.forEach(function (d) { var k = Math.abs(d.y - it.y); if (k < Math.max(d.h, it.h) * 0.45 && (!r || k < Math.abs(r.y - it.y))) r = d; });
      if (!r) dong.push(r = { y: it.y, h: it.h, it: [] });
      r.it.push(it); r.h = Math.max(r.h, it.h);
    });
    // Số, ngày do văn thư chèn thường lệch lên xuống so với dòng "Số: .../...", "ngày ... tháng ...": đưa về đúng dòng
    dong.filter(function (r) { return r.it.every(function (i) { return /^[\d\s]{1,8}$/.test(i.s); }); }).forEach(function (r) {
      var g = null;
      dong.forEach(function (d) {
        var k = Math.abs(d.y - r.y);
        if (d !== r && k < Math.max(d.h, r.h) * 0.95 && d.it.some(function (i) { return /Số|ngày|tháng/i.test(i.s.normalize('NFC')); }) && (!g || k < Math.abs(g.y - r.y))) g = d;
      });
      if (g) { g.it = g.it.concat(r.it); r.it = []; }
    });
    dong = dong.filter(function (r) { return r.it.length; });
    dong.forEach(function (r) {
      r.it.sort(function (a, b) { return a.x - b.x; });
      var cuoi = null, de = false, cach = false;
      r.tu = [];
      r.it.forEach(function (it) {
        var ho = cuoi === null ? 99 : it.x - cuoi;
        if (ho < -it.h * 0.5) de = true; // chữ chèn đè lên khoảng trống của mẩu trước (số, ngày do văn thư chèn)
        cach = cach || trong.some(function (t) { return Math.abs(t.y - it.y) < it.h * 0.3 && Math.abs(t.x + t.w - it.x) < it.h * 0.16 && t.x > it.x - it.h * 2; });
        r.tu = r.tu.concat(tach(it, !cach && Math.abs(ho) < it.h * 0.16));
        cach = /\s$/.test(it.s);
        cuoi = Math.max(cuoi === null ? -1e9 : cuoi, it.x + it.w);
      });
      if (de) r.tu.sort(function (a, b) { return a.x + a.x2 - b.x - b.x2; });
    });
    return dong.sort(function (a, b) { return b.y - a.y; });
  }
  function chu(tu) { return gon(tu.reduce(function (s, t) { return s + (t.dinh ? '' : ' ') + t.s; }, '').normalize('NFC')); }

  // ---------------- Tên cơ quan ----------------
  var DAU_CQ = /^(UBND|UY BAN|HDND|HOI DONG|SO|BAN|PHONG|VAN PHONG|THANH TRA|TRUNG TAM|CHI CUC|CUC|TRUONG|BENH VIEN|DANG UY|DANG BO|TINH UY|CHI BO|CONG AN|TO|HOI|LIEN DOAN|VIEN|TOA AN|TRAM|BO|KHO BAC|BAO HIEM|CONG TY|QUY|CONG DOAN|MAT TRAN)(?=\s|$)/;
  var VIET_TAT = /^(UBND|HĐND|MTTQ|BQL|ĐTXD|KKTNS|KCN|BCĐ|QLDA)$/;
  /** Các dòng tên cơ quan ở góc trái -> tên cơ quan ban hành (dòng cuối; dòng trên là cơ quan chủ quản). */
  function coQuan(dong) {
    var nhom = [];
    dong.forEach(function (s) {
      var t = bo(s), truoc = nhom.length ? bo(nhom[nhom.length - 1]) : '';
      if (!nhom.length || (DAU_CQ.test(t) && !/^(VAN PHONG|THUONG TRUC|BAN|BAN CHI DAO|DOAN|TO)$/.test(truoc) && !/( VA|,|-)$/.test(truoc))) nhom.push(s);
      else nhom[nhom.length - 1] += ' ' + s;
    });
    if (!nhom.length) return '';
    var ten = tenCoQuan(nhom[nhom.length - 1]);
    return ten === 'Văn phòng' && nhom.length > 1 ? ten + ' ' + tenCoQuan(nhom[nhom.length - 2]) : ten;
  }
  /** "ỦY BAN NHÂN DÂN XÃ HOẰNG HÓA" -> "UBND xã Hoằng Hóa"; "SỞ KHOA HỌC VÀ CÔNG NGHỆ" -> "Sở Khoa học và Công nghệ". */
  function tenCoQuan(s) {
    s = gon(s.replace(/[*_]+/g, ' ')).replace(/[ỦUÙÚỤŨ][YỶ] BAN NH[ÂA]N D[ÂA]N/gi, 'UBND').replace(/H[ỘO]I Đ[ỒO]NG NH[ÂA]N D[ÂA]N/gi, 'HĐND');
    if (!hoa(s)) return s;
    var tu = s.split(' '), dau = (DAU_CQ.exec(bo(s)) || [''])[0].split(' ').length, diaDanh = false, viet = true;
    var ra = tu.map(function (w, i) {
      var t = bo(w), sau = bo(tu[i + 1] || ''), l = w.toLocaleLowerCase('vi'), H = l.charAt(0).toLocaleUpperCase('vi') + l.slice(1);
      if (VIET_TAT.test(w)) { viet = true; return w; }
      if (/^(TINH|XA|PHUONG|HUYEN)$/.test(t) && !(t === 'XA' && sau === 'HOI') && !(t === 'TINH' && sau === 'UY')) { diaDanh = true; return i ? l : H; }
      if (diaDanh) return H;
      if (i === 0) { viet = dau === 1; return H; }
      if (i < dau) { viet = i === dau - 1; return l; }
      if (t === 'VA' || t === '-' || t === ',') { viet = true; return l; }
      if (viet) { viet = /,$/.test(w); return H; }
      viet = /[,-]$/.test(w);
      return l;
    }).join(' ');
    return ra.replace(/thanh hóa|thanh hoá/gi, 'Thanh Hóa').replace(/nghi sơn/gi, 'Nghi Sơn').replace(/việt nam/gi, 'Việt Nam');
  }

  // ---------------- Tách thông tin văn bản ----------------
  var LOAI = [['QUYET DINH', 'Quyết định'], ['KE HOACH', 'Kế hoạch'], ['BAO CAO', 'Báo cáo'], ['THONG BAO', 'Thông báo'], ['TO TRINH', 'Tờ trình'], ['CHUONG TRINH', 'Chương trình'],
    ['KET LUAN', 'Kết luận'], ['BIEN BAN', 'Biên bản'], ['NGHI QUYET', 'Nghị quyết'], ['CHI THI', 'Chỉ thị'], ['HUONG DAN', 'Hướng dẫn'], ['PHUONG AN', 'Phương án'], ['DE AN', 'Đề án'],
    ['QUY CHE', 'Quy chế'], ['QUY DINH', 'Quy định'], ['CONG DIEN', 'Công điện'], ['GIAY MOI', 'Giấy mời'], ['PHIEU CHUYEN', 'Phiếu chuyển'], ['LICH', 'Lịch']];
  var THEO_KY_HIEU = { QD: 'Quyết định', KH: 'Kế hoạch', BC: 'Báo cáo', TB: 'Thông báo', TTR: 'Tờ trình', CTR: 'Chương trình', KL: 'Kết luận', NQ: 'Nghị quyết', CT: 'Chỉ thị', HD: 'Hướng dẫn', BB: 'Biên bản' };
  var HET_TRICH_YEU = /^(KINH GUI|CAN CU|THEO DE NGHI|XET DE NGHI|I\.|I\/|1\.|PHAN |DIEU 1|CHUONG I|\(?KEM THEO|\((BAO CAO|THEO|TAI|DU THAO|BAN HANH)|-{2,}|_{2,}|\*)/;

  /**
   * items: chữ của trang đầu; W: bề rộng trang. Trả null nếu không nhận ra thông tin văn bản;
   * không thì {loai, so, ngay, cq, trichYeu, thieu: [tên phần không đọc được], dong: 'câu gợi ý'}.
   */
  function docThongTin(items, W) {
    var ds = xepDong(items), colX = W * 0.45, i, j, m;
    ds.slice(0, 12).some(function (r) {
      return r.tu.some(function (t, k) {
        var s = bo(r.tu.slice(k, k + 3).map(function (x) { return x.s; }).join(' '));
        if (!/^(CONG HOA XA|DANG CONG SAN)/.test(s)) return false;
        colX = Math.min(t.x - 2, W * 0.56);
        return true;
      });
    });
    ds.forEach(function (r) {
      r.chu = chu(r.tu); r.b = bo(r.chu);
      r.trai = chu(r.tu.filter(function (t) { return (t.x + t.x2) / 2 < colX; })); r.bt = bo(r.trai);
    });

    // Hết phần đầu văn bản: dòng "Kính gửi", "Căn cứ" đầu tiên
    var het = ds.length;
    for (i = 0; i < ds.length; i++) if (/^(KINH GUI|CAN CU )/.test(ds[i].b)) { het = i; break; }
    var dau = Math.min(het, 25);

    // Số, ký hiệu
    var so = '', kyHieu = '', dongSo = -1;
    for (i = 0; i < dau && dongSo < 0; i++) {
      m = /^[^\p{L}\d]*Số(?![\p{L}])\s*[:.]?\s*(.*)$/iu.exec(ds[i].trai);
      if (!m) continue;
      dongSo = i;
      m = /^(\d{1,6}[a-zA-Z]?)?((?:\/\d{4})?[\/-][\p{L}\d&\/-]*\p{L}[\p{L}\d&\/-]*)?/u.exec(m[1].replace(/[._…]+/g, ' ').replace(/\s*([\/-])\s*/g, '$1').replace(/(\d)\s+(?=\d)/g, '$1').trim());
      so = m[1] || ''; kyHieu = m[2] || '';
    }

    // Ngày: chỉ tìm ở phần đầu, không lấy ngày trong căn cứ
    var ngay = '', coDongNgay = false;
    for (i = 0; i < Math.min(dau, dongSo >= 0 ? dongSo + 5 : 14) && !coDongNgay; i++) {
      m = /ng[àa]y\s*([\d\s._…]*?)\s*th[áa]ng\s*([\d\s._…]*?)\s*n[ăa]m\s*([\d\s]*)/i.exec(ds[i].chu);
      if (!m) continue;
      coDongNgay = true;
      var d = m[1].replace(/\D/g, ''), t = m[2].replace(/\D/g, ''), n = m[3].replace(/\D/g, '');
      if (d >= 1 && d <= 31 && t >= 1 && t <= 12 && /^20\d\d$/.test(n)) ngay = ('0' + Number(d)).slice(-2) + '/' + (t < 3 ? '0' + Number(t) : Number(t)) + '/' + n;
    }

    // Loại văn bản, trích yếu
    var loai = '', ty = [], bat = dongSo >= 0 ? dongSo + 1 : 2;
    for (i = bat; i < Math.min(ds.length, bat + 5); i++) if (/^(V ?\/? ?V[ .:]|VE VIEC)/.test(ds[i].bt)) break; else if (/^KINH GUI/.test(ds[i].b)) { i = ds.length; break; }
    var laCongVan = i < Math.min(ds.length, bat + 5) && !ds.slice(bat, i).some(function (r) { return tenLoai(r); });
    if (laCongVan) {
      loai = 'Công văn';
      for (j = i; j < ds.length && ty.length < 9; j++) {
        if (/^KINH GUI/.test(ds[j].b)) break;
        if (!ds[j].trai) continue;
        if (ty.length && ds[i].y - ds[j].y > ds[j].h * 2.3) break;
        ty.push(ds[j].trai); i = j;
      }
    } else {
      for (i = bat; i < Math.min(ds.length, bat + 9); i++) {
        var l = tenLoai(ds[i]);
        if (!l) continue;
        loai = l.ten;
        for (j = i + 1; j < ds.length && ty.length < 8; j++) {
          var r = ds[j], tr = ds[j - 1];
          if (HET_TRICH_YEU.test(r.b) || !/\p{L}/u.test(r.chu)) break;
          if (j > i + 1) { // hết trích yếu: khoảng cách dòng giãn ra, hoặc đổi phông (đậm sang thường) kèm giãn dòng hay mở đầu phần căn cứ
            var ho = tr.y - r.y, khac = !r.tu.some(function (a) { return tr.tu.some(function (b) { return a.font === b.font; }); });
            if (ho > Math.max(r.h, tr.h) * 1.95 || khac && (ho > (ds[j - 2].y - tr.y) * 1.2 || /^(THUC HIEN|THEO|NGAY|DE |TREN CO SO)/.test(r.b))) break;
          }
          if (hoa(r.chu) && ty.length && !hoa(ty[0])) break;
          if (hoa(r.chu) && DAU_CQ.test(r.b.replace(/^(CHU TICH|GIAM DOC|CHANH|TRUONG) ?/, '')) && /^(CHU TICH|GIAM DOC|CHANH|TRUONG|UY BAN|HOI DONG)/.test(r.b)) break;
          ty.push(r.chu);
        }
        if (l.con) { // "KẾT LUẬN THANH TRA", "BÁO CÁO KẾT QUẢ" rồi mới tới trích yếu chữ thường
          var thuong = ty.length && !hoa(ty[0]) ? l.con.toLocaleLowerCase('vi') : '';
          if (thuong && /^(THANH TRA|KIEM TRA|GIAM SAT|XAC MINH|NOI DUNG TO CAO)$/.test(bo(l.con))) loai += ' ' + thuong; else ty.unshift(thuong || l.con);
        }
        break;
      }
    }
    if (!loai && kyHieu) {
      bo(kyHieu).split(/[\/-]/).some(function (x) { return (loai = THEO_KY_HIEU[x] || ''); });
    }
    var trich = gon(ty.reduce(function (s, x) { return s + (/\S-$/.test(s) ? '' : ' ') + x; }, '')).replace(/^V\s*\/?\s*v(?=[\s:.])\s*[:.]?\s*/i, 'về việc ').replace(/[\s.;:_*-]+$/, '').replace(/ ([,.;:])/g, '$1');

    // Cơ quan ban hành: các dòng chữ hoa góc trái, trên dòng "Số"
    var cq = dongSo > 0 ? coQuan(ds.slice(0, dongSo).map(function (x) { return gon(x.trai.replace(/[_*]+/g, ' ')); }).filter(function (s) { return hoa(s); })) : '';

    if (!(so || ngay ? kyHieu || so || loai : kyHieu && loai && trich)) return null;
    var soDu = so && (kyHieu || !laCongVan) ? so + kyHieu : (so || '…') + kyHieu;
    var thieu = [];
    if (!so) thieu.push('số');
    if (!kyHieu) thieu.push('ký hiệu');
    if (!ngay) thieu.push('ngày');
    if (!cq) thieu.push('cơ quan ban hành');
    if (!trich) thieu.push('trích yếu');
    if (/^\p{Lu}[\p{Ll}\s]/u.test(trich)) trich = trich.charAt(0).toLocaleLowerCase('vi') + trich.slice(1);
    return { loai: loai, so: soDu, ngay: ngay, cq: cq, trichYeu: trich, thieu: thieu,
      dong: (loai || 'Văn bản') + ' số ' + soDu + ' ngày ' + (ngay || '…') + ' của ' + (cq || '…') + ' ' + (!trich ? 'về …' : /^về /i.test(trich) ? trich : 'về ' + trich) };
  }
  /** Dòng chữ hoa là tên loại văn bản ("KẾ HOẠCH"; "BÁO CÁO KẾT QUẢ..." thì con là phần còn lại). */
  function tenLoai(r) {
    if (!hoa(r.chu)) return null;
    for (var i = 0; i < LOAI.length; i++) {
      if (r.b === LOAI[i][0]) return { ten: LOAI[i][1], con: '' };
      if (r.b.indexOf(LOAI[i][0] + ' ') === 0) return { ten: LOAI[i][1], con: r.chu.split(' ').slice(LOAI[i][0].split(' ').length).join(' ') };
    }
    return null;
  }

  // ---------------- Lấy chữ từ PDF ----------------
  var nap = null;
  function thuVien() {
    if (!nap) {
      nap = import(goc + 'vendor/pdfjs/pdf.min.js?v=6.5.438').then(function (P) {
        P.GlobalWorkerOptions.workerSrc = goc + 'vendor/pdfjs/pdf.worker.min.js?v=6.5.438';
        return P;
      });
      nap.catch(function () { nap = null; });
    }
    return nap;
  }
  var TRANG_TOI_DA = 400;
  function chuTrang(p) {
    return p.getTextContent().then(function (tc) {
      var v = p.view;
      return { W: v[2] - v[0], items: tc.items.filter(function (i) { return typeof i.str === 'string' && i.str; }).map(function (i) {
        return { s: i.str, x: i.transform[4] - v[0], y: i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || i.height || 10, font: i.fontName };
      }) };
    });
  }
  /** Trang giữa tệp có phải trang đầu của một văn bản khác không: có quốc hiệu (tiêu đề Đảng) ở đầu trang và có số, ký hiệu. */
  function laTrangDau(t, v) {
    return !!v && (/^\d/.test(v.so) || !!v.ngay && v.so !== '…') && xepDong(t.items).slice(0, 6).some(function (r) { return /(CONG HOA XA HOI|DANG CONG SAN VIET)/.test(bo(chu(r.tu))); });
  }
  /**
   * Đọc mọi văn bản trong tệp. phan: [{tu, n}] các tệp thành phần (trang bắt đầu, số trang; n = 0: tới hết tệp).
   * Trang đầu mỗi phần luôn được đọc; các trang sau chỉ lấy khi là trang đầu của văn bản khác (tệp do đơn vị tự gộp).
   * P: pdf.js; L: pdf-lib; ghep: hàm của ghep-tep.js, đưa số, ngày trong lớp chữ ký số vào nội dung trang. Trả Promise([[thông tin]...]) theo phan.
   */
  function docPhan(P, L, ghep, bytes, phan) {
    return ghep(L, [{ ten: '', bytes: bytes }]).then(function (r) { return r.bytes; }, function () { return bytes.slice(); }).then(function (b) { // tệp hạn chế chỉnh sửa: đọc thẳng
      var viec = P.getDocument({ data: b, verbosity: 0, isEvalSupported: false });
      return viec.promise.then(function (d) {
        return phan.reduce(function (p, x) {
          return p.then(function (ra) {
            var kq = [], den = Math.min(x.n ? x.tu + x.n : d.numPages, d.numPages, x.tu + TRANG_TOI_DA);
            var trang = function (i) {
              if (i >= den) return ra.concat([kq]);
              return d.getPage(i + 1).then(function (pg) { return chuTrang(pg).then(function (t) { pg.cleanup(); return t; }); }).then(function (t) {
                var v = docThongTin(t.items, t.W);
                if (v && (i === x.tu || laTrangDau(t, v))) kq.push(v);
                return trang(i + 1);
              });
            };
            return trang(x.tu);
          });
        }, Promise.resolve([]));
      }).finally(function () { return viec.destroy(); });
    });
  }
  function doc(bytes, phan) {
    return Promise.all([thuVien(), window.PACA_GHEP.thuVien()]).then(function (k) { return docPhan(k[0], k[1], window.PACA_GHEP.ghep, bytes, phan); });
  }

  // ---------------- Thông tin văn bản hiện dưới tên từng tệp ----------------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sangChep(chu) {
    var cu = function () {
      var t = document.createElement('textarea'); t.value = chu; t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select();
      var ok = document.execCommand('copy'); t.remove();
      if (!ok) throw new Error('không chép được');
    };
    return navigator.clipboard ? navigator.clipboard.writeText(chu).catch(cu) : Promise.resolve().then(cu);
  }
  /**
   * o.vung: phần tử chứa các tiêu chí; o.dv(): mã đơn vị; o.tep(ma): tệp trên hệ thống; o.lay(ma, fileId): Promise({base64}); o.ve(ma): vẽ lại khối tệp;
   * o.canDoc(ma): tiêu chí đã có tệp mà chưa ghi văn bản, khi mở ra thì tự đọc.
   * Kết quả giữ theo tên và dung lượng tệp trên máy đang dùng, để không phải lấy tệp về đọc lại sau khi tải lên, ghép tệp.
   */
  function tao(o) {
    var tin = {}, cho = {}, hang = Promise.resolve(), KHO = 'paca_doc_vb2'; // tin: {khóa: 'dang' | {dong: mỗi văn bản một dòng} | {}}; cho: tệp vừa chọn, chưa tải lên
    try { tin = JSON.parse(localStorage.getItem(KHO) || '{}') || {}; } catch (e) { tin = {}; }
    function khoa(ma, ten, kb) { return o.dv() + '|' + ma + '|' + ten + '|' + kb; }
    function luu() {
      var x = {};
      Object.keys(tin).slice(-600).forEach(function (k) { if (tin[k] !== 'dang' && !tin[k].loi) x[k] = tin[k]; });
      try { localStorage.setItem(KHO, JSON.stringify(x)); } catch (e) { /* bộ nhớ đầy: bỏ qua */ }
    }
    function ghi(k, p, ma) {
      return p.then(function (v) { tin[k] = v.length ? { dong: v.map(function (x) { return x.dong; }).join('\n') } : {}; luu(); }, function () { tin[k] = { loi: 1 }; }).then(function () { o.ve(ma); });
    }
    function ds(ma) {
      var co = [];
      o.tep(ma).forEach(function (f) { window.PACA_GHEP.phan(f).forEach(function (x) { co.push({ ten: x.ten, k: khoa(ma, x.ten, x.kb), da: 1 }); }); });
      return co.concat((cho[o.dv() + ma] || []).filter(function (x) { return !co.some(function (y) { return y.k === x.k; }); }));
    }
    /** Dòng thông tin ngay dưới tên một tệp. */
    function dong(ma, ten, kb) {
      var t = tin[khoa(ma, ten, kb)];
      if (!t) return '';
      if (t === 'dang') return '<div class="tt-tep muted">Đang đọc thông tin văn bản...</div>';
      if (t.loi) return '<div class="tt-tep muted">Chưa đọc được thông tin văn bản do lỗi kết nối hoặc lỗi tệp.</div>';
      if (!t.dong) return '<div class="tt-tep muted">Không đọc được thông tin văn bản (thường do bản quét dạng ảnh), đề nghị mở tệp để ghi.</div>';
      return '<div class="tt-tep">' + t.dong.split('\n').map(function (x) { return '<div class="nd">' + esc(x) + '</div>'; }).join('') + '</div>';
    }
    /** Phần chung dưới danh sách tệp: nút đọc các tệp đã tải lên từ trước, lời nhắc đối chiếu. */
    function chan(ma) {
      var l = ds(ma), chua = l.some(function (x) { return x.da && (!tin[x.k] || tin[x.k].loi); }), dang = l.some(function (x) { return tin[x.k] === 'dang'; });
      var n = l.reduce(function (s, x) { return s + ((tin[x.k] || {}).dong || '').split('\n').filter(Boolean).length; }, 0);
      if (!chua && !n) return '';
      return '<div class="tt-chan" data-dma="' + esc(ma) + '">' + (n ? '<p><b>Thông tin dưới tên tệp do máy tự trích xuất: đơn vị đối chiếu với văn bản, tự sao chép vào ô cần ghi và sửa lại cho đúng.</b></p>' : '') +
        (chua ? '<button type="button" class="btn nho vien" data-dviec="doc"' + (dang ? ' disabled' : '') + '>' + (dang ? 'Đang đọc...' : 'Đọc số, ngày, trích yếu từ tệp đã tải lên') + '</button> ' : '') +
        (n ? '<button type="button" class="btn nho vien" data-dviec="chephet">Sao chép tất cả tiêu đề file tải lên (' + n + ')</button>' : '') + '</div>';
    }
    /** Các tệp đang chờ tải lên của một tiêu chí thay đổi: đọc tệp mới từ máy người dùng. */
    function chon(ma, files) {
      cho[o.dv() + ma] = files.map(function (f) {
        var ten = f.name.trim().slice(0, 150), k = khoa(ma, ten, Math.max(1, Math.round(f.size / 1024)));
        if (!tin[k] || tin[k].loi) {
          tin[k] = 'dang';
          hang = hang.then(function () { return ghi(k, f.arrayBuffer().then(function (b) { return doc(new Uint8Array(b), [{ tu: 0, n: 0 }]); }).then(function (r) { return r[0]; }), ma); });
        }
        return { ten: ten, k: k };
      });
    }
    /** Đọc các tệp đã có trên hệ thống (lấy tệp về trình duyệt, lần lượt từng tệp). */
    function docCu(ma) {
      o.tep(ma).forEach(function (f) {
        var tu = 0, can = [];
        window.PACA_GHEP.phan(f).forEach(function (x) {
          var k = khoa(ma, x.ten, x.kb);
          if (!tin[k] || tin[k].loi) { tin[k] = 'dang'; can.push({ k: k, tu: tu, n: x.trang }); }
          tu += x.trang;
        });
        if (!can.length) return;
        hang = hang.then(function () { return o.lay(ma, f.fileId); }).then(function (r) { return window.PACA_GHEP.giaiB64(r.base64); }).then(function (b) {
          return doc(b, can);
        }).then(function (r) {
          return Promise.all(can.map(function (c, i) { return ghi(c.k, Promise.resolve(r[i]), ma); }));
        }).catch(function () { can.forEach(function (c) { if (tin[c.k] === 'dang') tin[c.k] = { loi: 1 }; }); o.ve(ma); });
      });
      o.ve(ma);
    }
    // Mở tiêu chí đã có tệp mà chưa ghi văn bản: tự đọc. Mở hàng loạt (nút mở tất cả) thì không, để không dồn tải lên máy chủ.
    var vuaMo = [], hen = null;
    o.vung.addEventListener('toggle', function (e) {
      if (!e.target.open || !e.target.dataset.tc) return;
      vuaMo.push(e.target.dataset.tc); clearTimeout(hen);
      hen = setTimeout(function () {
        var l = vuaMo; vuaMo = [];
        if (l.length > 3) return;
        l.forEach(function (ma) { if (o.canDoc(ma) && ds(ma).some(function (x) { return x.da && !tin[x.k]; })) docCu(ma); });
      }, 300);
    }, true);
    o.vung.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dviec]');
      if (!b) return;
      var ma = b.closest('[data-dma]').dataset.dma, cu = b.textContent;
      if (b.dataset.dviec === 'doc') { docCu(ma); return; }
      var chu = ds(ma).map(function (x) { return (tin[x.k] || {}).dong; }).filter(Boolean).join('\n');
      sangChep(chu).then(function () { b.textContent = 'Đã chép'; }, function () { b.textContent = 'Không chép được, hãy bôi đen để chép'; })
        .then(function () { setTimeout(function () { b.textContent = cu; }, 2500); });
    });
    return { dong: dong, chan: chan, chon: chon };
  }

  if (typeof window !== 'undefined') window.PACA_DOC_VB = { doc: doc, tao: tao };
  if (typeof module !== 'undefined') module.exports = { docThongTin: docThongTin, laTrangDau: laTrangDau, docPhan: docPhan, tenCoQuan: tenCoQuan, coQuan: coQuan };
})();
