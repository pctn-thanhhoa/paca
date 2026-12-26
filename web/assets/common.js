/* PACA 2026 - mã dùng chung cho trang nhập liệu sở ngành và xã, phường.
 * Một trang nhap-lieu.html cho mọi đơn vị (sở, ngành và xã, phường); tiêu chí lấy theo đơn vị đăng nhập.
 * Địa chỉ Web App lấy từ assets/config.js (window.PACA_CONFIG.WEB_APP_URL).
 * Chế độ thử nghiệm không cần máy chủ: thêm ?demo=1 vào địa chỉ trang.
 */
(function () {
  'use strict';
  var LOAI = window.PACA_LOAI || 'TAT_CA';
  /** Chế độ xem (mã 000000): xem nội dung đơn vị đã gửi trên máy chủ, chỉ xem, không nhập, không gửi. */
  var XEM = /[?&]xem=1/.test(location.search);
  /** Chế độ mẫu (?mau=XA): xem đơn vị mẫu đã nhập đầy đủ để tham khảo. Dữ liệu tĩnh ở mau/mau-du-lieu.js, không đọc, không ghi dữ liệu trên máy chủ. */
  var MAU = (location.search.match(/[?&]mau=([A-Z]{1,8})(?![A-Za-z0-9])/) || [])[1] || '';
  var DEMO = /[?&]demo=1/.test(location.search) || (XEM && !(window.PACA_CONFIG || {}).WEB_APP_URL);
  window.PACA_XEM = XEM;
  var MA_XEM = '000000';
  var URL_API = (window.PACA_CONFIG || {}).WEB_APP_URL || '';
  var KEY = XEM ? 'paca2026_xem' : 'paca2026_tk';
  var st = { token: '', hs: null, dirty: false, saving: false, vv: [], sua: {}, suaVv: 0, suaTt: 0, nhapCho: null };
  // sua: {mã tiêu chí: số lần sửa} từ lần lưu gần nhất. Chỉ gửi các tiêu chí này, để hai người cùng nhập một đơn vị không đè ô trống lên phần của nhau.
  var MAT_MANG = 'mất kết nối mạng, dữ liệu CHƯA được lưu lên hệ thống. Số liệu vẫn còn trên màn hình và đã lưu nháp trên máy này; khi có mạng, bấm "Lưu dữ liệu" lại.';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtNum(v) {
    if (v === '' || v == null) return '';
    var n = Number(v);
    if (!isFinite(n)) return String(v);
    return n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  }

  // ---------------- API ----------------
  function api(action, payload) {
    var body = Object.assign({ action: action }, payload || {});
    if (st.token && !body.token) body.token = st.token;
    var p = DEMO ? window.PACA_DEMO_API(body) :
      fetch(URL_API, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
        .catch(function () { throw new Error(MAT_MANG); })
        .then(function (r) { if (!r.ok) throw new Error('Lỗi kết nối máy chủ (' + r.status + ').'); return r.json(); });
    return p.then(function (res) {
      if (!res || !res.success) {
        var e = new Error((res && res.message) || 'Có lỗi xảy ra.');
        if (res && res.files) e.files = res.files;
        if (res && res.hetPhien) { logout(true); }
        throw e;
      }
      return res;
    });
  }

  function msg(text, kind) {
    var el = $('#msg');
    el.className = 'msg ' + (kind ? 'alert ' + kind : '');
    el.textContent = text || '';
  }

  // ---------------- Đăng nhập ----------------
  function initLogin() {
    if (!URL_API && !DEMO) {
      $('#loginBox').innerHTML = '<div class="alert err">Chưa cấu hình địa chỉ máy chủ (assets/config.js).</div>';
      return;
    }
    api('danhMuc', { loai: LOAI }).then(function (res) {
      $('#kySoLieu').textContent = res.kySoLieu || '';
      $('#hanNop').textContent = res.hanNop || '';
      st.dsDonVi = res.donVi || [];
      renderChonDonVi();
      if (!res.moNhap) $('#loginNote').innerHTML = '<div class="alert warn">Hệ thống đang tạm khóa nhập liệu.</div>';
    }).catch(function (e) {
      $('#loginNote').innerHTML = '<div class="alert err">' + esc(e.message) + '</div>';
    });
    if ($('#txtTim')) $('#txtTim').addEventListener('input', renderChonDonVi);
    $('#btnLogin').addEventListener('click', doLogin);
    $('#txtMa').addEventListener('keydown', function (e) { if (e.key === 'Enter') doLogin(); });
  }

  /** Bỏ dấu tiếng Việt để tìm kiếm ("hoang" khớp "Hoằng"). */
  function khongDau(t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  }
  /** Danh sách chọn đơn vị: sở, ngành theo nhóm trước; rồi Phường, Xã, Đặc khu (xếp theo tên). */
  function renderChonDonVi() {
    var q = $('#txtTim') ? khongDau($('#txtTim').value.trim()) : '';
    var cu = $('#selDonVi').value;
    var XA = ['Phường', 'Xã', 'Đặc khu'];
    var bo = function (t) { return String(t).replace(/^(Phường|Xã|Đặc khu)\s+/i, ''); };
    var list = (st.dsDonVi || []).filter(function (u) { return !q || khongDau(u.ten).indexOf(q) >= 0; });
    var groups = {}, order = [];
    list.forEach(function (u) {
      var g = u.loai !== 'XA' ? (u.nhom || 'Sở, ban, ngành') : /^Phường/i.test(u.ten) ? 'Phường' : /^Đặc khu/i.test(u.ten) ? 'Đặc khu' : 'Xã';
      if (!groups[g]) { groups[g] = []; order.push(g); }
      groups[g].push(u);
    });
    XA.forEach(function (g) {
      if (groups[g]) groups[g].sort(function (a, b) { return bo(a.ten).localeCompare(bo(b.ten), 'vi', { sensitivity: 'base' }); });
    });
    order.sort(function (a, b) { var ia = XA.indexOf(a), ib = XA.indexOf(b); return (ia < 0 ? -1 : ia) - (ib < 0 ? -1 : ib); });
    var html = '<option value="">' + (list.length ? '-- Chọn đơn vị (' + list.length + ') --' : '-- Không tìm thấy đơn vị --') + '</option>';
    order.forEach(function (g) {
      html += '<optgroup label="' + esc(g) + '">' + groups[g].map(function (u) {
        return '<option value="' + esc(u.ma) + '">' + esc(u.ten) + '</option>';
      }).join('') + '</optgroup>';
    });
    $('#selDonVi').innerHTML = html;
    if (list.length === 1) $('#selDonVi').value = list[0].ma;
    else if (cu && list.some(function (u) { return u.ma === cu; })) $('#selDonVi').value = cu;
  }

  function doLogin() {
    var ma = $('#selDonVi').value, code = $('#txtMa').value.trim();
    if (!ma || !code) { $('#loginNote').innerHTML = '<div class="alert warn">Chọn đơn vị và nhập mã truy cập.</div>'; return; }
    if (code === MA_XEM) { location.href = 'nhap-lieu.html?xem=1&dv=' + encodeURIComponent(ma); return; }
    if (XEM) { location.href = 'nhap-lieu.html'; return; }
    $('#btnLogin').disabled = true;
    $('#loginNote').innerHTML = '<div class="alert info">Đang đăng nhập...</div>';
    api('dangNhap', { maDonVi: ma, maTruyCap: code }).then(function (res) {
      st.token = res.token;
      sessionStorage.setItem(KEY, res.token);
      $('#txtMa').value = '';
      showForm(res);
    }).catch(function (e) {
      $('#loginNote').innerHTML = '<div class="alert err">' + esc(e.message) + '</div>';
    }).then(function () { $('#btnLogin').disabled = false; });
  }

  function logout(expired) {
    if (XEM || MAU) { location.href = 'nhap-lieu.html'; return; }
    if (!expired && ghepTep.dsCho().length && !st.xacNhanThoat) {
      st.xacNhanThoat = true; setTimeout(function () { st.xacNhanThoat = false; }, 6000);
      msg('Còn tệp đã chọn nhưng CHƯA tải lên ở tiêu chí: ' + ghepTep.dsCho().join(', ') + '. Bấm "Đăng xuất" lần nữa nếu vẫn muốn thoát.', 'warn');
      return;
    }
    if (!expired && st.dirty && !st.xacNhanThoat) {
      st.xacNhanThoat = true; setTimeout(function () { st.xacNhanThoat = false; }, 6000);
      msg('Nội dung vừa nhập CHƯA được lưu. Bấm "Lưu dữ liệu" trước khi thoát, hoặc bấm "Đăng xuất" lần nữa nếu vẫn muốn thoát.', 'warn');
      return;
    }
    if (!expired) ghepTep.xoaHet();
    if (st.token && !expired) api('dangXuat', {}).catch(function () {});
    luuNhap(); clearTimeout(henNhap); // còn phần chưa lưu thì giữ nháp, đăng nhập lại sẽ hỏi khôi phục
    st.token = ''; st.hs = null; st.dirty = false;
    sessionStorage.removeItem(KEY);
    $('#formArea').classList.add('hidden');
    $('#footer').classList.add('hidden');
    $('#loginCard').classList.remove('hidden');
    if (expired) $('#loginNote').innerHTML = '<div class="alert warn">Phiên làm việc đã hết hạn, vui lòng đăng nhập lại. Phần nhập dở chưa gửi (nếu có) đã lưu nháp trên máy này, đăng nhập lại để khôi phục.</div>';
  }

  // ---------------- Biểu mẫu ----------------
  function showForm(hs) {
    if (st.dvTruoc !== hs.donVi.ma) ghepTep.xoaHet(); // đăng nhập đơn vị khác: bỏ tệp đang chờ
    st.dvTruoc = hs.donVi.ma;
    st.hs = hs; st.dirty = false; st.sua = {}; st.suaVv = 0; st.suaTt = 0; st.nhapCho = null;
    $('#dirty').classList.add('hidden');
    st.vv = (hs.vuViec || []).map(function (r) { var o = Object.assign({}, r); delete o.stt; return o; });
    $('#loginCard').classList.add('hidden');
    $('#formArea').classList.remove('hidden');
    $('#footer').classList.remove('hidden');
    renderHeader();
    renderCriteria();
    renderVuViec();
    updateProgress();
    hoiKhoiPhuc();
    msg(hs.duocSua ? 'Nhập số liệu rồi bấm "Lưu dữ liệu" (Ctrl+S). Đơn vị được cập nhật, sửa chữa, thay thế tài liệu và được gửi lại nhiều lần.' :
      hs.mau ? 'Đơn vị mẫu để tham khảo: chỉ xem, không nhập, không gửi được dữ liệu.' : hs.lyDoKhoa, hs.duocSua ? 'nhac' : 'warn');
  }

  function statusBadge(tt) {
    var cls = tt === 'Đã gửi' ? 'ok' : tt === 'Đang nhập' ? 'blue' : '';
    return '<span class="badge ' + cls + '">' + esc(tt || 'Chưa gửi') + '</span>';
  }

  function renderTrangThai() {
    var dv = st.hs.donVi;
    $('#dvTrangThai').innerHTML = statusBadge(dv.trangThai) + (dv.nopLuc ? ' <span class="muted">lần gần nhất lúc ' + esc(dv.nopLuc) + '</span>' : '');
  }

  function renderHeader() {
    var hs = st.hs, dv = hs.donVi;
    $('#dvTen').textContent = dv.ten;
    var nhom = dv.loai === 'XA' ? 'UBND xã, phường' : 'Sở, ban, ngành, đơn vị cấp tỉnh';
    if ($('#h1DonVi')) $('#h1DonVi').textContent = ' — ' + nhom;
    document.title = 'Nhập số liệu đánh giá PCTNLPTC năm 2026 - ' + dv.ten;
    renderTrangThai();
    $('#hanNop2').textContent = hs.hanNop || '';
    $('#kySoLieu2').textContent = hs.kySoLieu || '';
    $('#nguoiNhap').value = dv.nguoiNhap || '';
    $('#dienThoai').value = dv.dienThoai || '';
    $('#email').value = dv.email || '';
    ['#nguoiNhap', '#dienThoai', '#email'].forEach(function (s) { $(s).disabled = !hs.duocSua; });
    $('#lockNote').innerHTML = hs.duocSua ? '' : '<div class="alert warn">' + esc(hs.lyDoKhoa) + '</div>';
    $('#btnSave').disabled = !hs.duocSua;
    $('#scopeNote').innerHTML = scopeHtml(hs.tieuChi);
  }

  var NHOM_TEN = { XA: 'Riêng của xã, phường', CQCM: 'Riêng của cơ quan chuyên môn', DAU_MOI: 'Đầu mối số liệu toàn tỉnh' };
  function nhomBadge(tc) {
    var n = tc.nhom === 'CA_HAI' ? '' : NHOM_TEN[tc.nhom];
    if (!n) return '';
    return ' <span class="badge ' + (tc.nhom === 'DAU_MOI' ? 'daumoi' : 'blue') + '">' + n + '</span>';
  }
  /** "Đơn vị phải nhập N tiêu chí: 31 tiêu chí chung + ..." */
  function scopeHtml(list) {
    var by = {};
    list.forEach(function (t) { (by[t.nhom] = by[t.nhom] || []).push(t.ma); });
    var p = [];
    if (by.CA_HAI) p.push(esc(by.CA_HAI.length + ' tiêu chí chung'));
    if (by.XA) p.push(esc(by.XA.length + ' tiêu chí riêng của xã, phường (' + by.XA.join(', ') + ')'));
    if (by.CQCM) p.push(esc(by.CQCM.length + ' tiêu chí riêng của cơ quan chuyên môn (' + by.CQCM.join(', ') + ')'));
    if (by.DAU_MOI) p.push('<span class="do">' + esc(by.DAU_MOI.length + ' tiêu chí đầu mối số liệu toàn tỉnh (' + by.DAU_MOI.join(', ') + ')') + '</span>');
    return '<div class="scope">Đơn vị phải nhập <b class="do">' + list.length + ' tiêu chí</b>' +
      (p.length ? ': ' + p.join(' + ') : '') + '.</div>';
  }

  function inputHtml(tc, f, disabled) {
    var id = 'f_' + tc.ma.replace(/\W/g, '_') + '_' + f.k;
    var v = tc.values[f.k];
    v = v == null ? '' : v;
    var dis = disabled ? ' disabled' : '';
    var attrs = ' id="' + id + '" data-ma="' + esc(tc.ma) + '" data-k="' + esc(f.k) + '" data-type="' + f.type + '"' + dis;
    var ctl;
    if (f.type === 'check') {
      return '<div class="field chk"><label><input type="checkbox"' + attrs + (v === 'Có' ? ' checked' : '') + '> ' + esc(f.t) + '</label></div>';
    } else if (f.type === 'yesno') {
      ctl = '<select' + attrs + '><option value="">-- Chọn --</option>' +
        '<option value="Có"' + (v === 'Có' ? ' selected' : '') + '>' + esc(f.yesLabel || 'Có') + '</option>' +
        '<option value="Không"' + (v === 'Không' ? ' selected' : '') + '>' + esc(f.noLabel || 'Không') + '</option></select>';
    } else if (f.type === 'select') {
      ctl = '<select' + attrs + '><option value="">-- Chọn --</option>' + (f.options || []).map(function (o) {
        return '<option value="' + esc(o.v) + '"' + (String(o.v) === String(v) && v !== '' ? ' selected' : '') + '>' + esc(o.t) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'number' || f.type === 'money') {
      ctl = '<input type="text" inputmode="decimal" autocomplete="off"' + attrs + ' value="' + esc(fmtNum(v)) + '" placeholder="' + (f.type === 'money' ? 'Số tiền (đồng)' : 'Số') + '">';
    } else if (f.long) {
      ctl = '<textarea' + attrs + ' maxlength="3000">' + esc(v) + '</textarea>';
    } else {
      ctl = '<input type="text"' + attrs + ' maxlength="3000" value="' + esc(v) + '">';
    }
    return '<div class="field"><label for="' + id + '">' + esc(f.t) + '</label>' + ctl + '</div>';
  }

  function hdHtml(tc) {
    var h = tc.hdDv || {}, parts = [];
    if (h.qd) parts.push('<p><b>Quyết định 47 yêu cầu:</b> ' + esc(h.qd) + '</p>');
    if (tc.kieu === 'dv') parts.push('<p><b>Cách nhập:</b> ghi số, ký hiệu, ngày, trích yếu các văn bản dưới đây vào ô "Văn bản, tài liệu minh chứng", chọn tệp PDF của <b>tất cả</b> các văn bản đó (xếp theo thứ tự đã ghi), bấm Tải lên, rồi bấm Lưu dữ liệu. Đã tải tệp minh chứng là đơn vị <b>đã thực hiện</b>. Không thuộc diện thì đánh dấu ô "không thuộc diện" và ghi lý do.</p>');
    else if (h.lam) parts.push('<p><b>Cách nhập:</b> ' + esc(h.lam) + '</p>');
    if ((h.tl || []).length) parts.push('<p><b>Văn bản, tài liệu cần tải lên</b> (ban hành trong kỳ 15/12/2025 – 14/12/2026; chọn được nhiều tệp PDF, bổ sung được nhiều lần):</p><ul>' + h.tl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
    if (h.loi) parts.push('<p class="loi"><b>Tránh lỗi:</b> ' + esc(h.loi) + '</p>');
    if (h.luuY) parts.push('<p><b>Lưu ý:</b> ' + esc(h.luuY) + '</p>');
    if (h.canCu) parts.push('<p class="muted"><b>Căn cứ:</b> ' + esc(h.canCu) + '</p>');
    return '<div class="hd">' + parts.join('') + '</div>';
  }

  function filesHtml(tc) {
    var can = st.hs.duocSua, co = (tc.files || []).length, h = can ? '<p class="muted" style="margin:4px 0">Chọn <b>một hoặc nhiều tệp PDF</b> rồi bấm <b>Tải lên</b>. Muốn bổ sung, chỉ cần chọn thêm tệp mới, <b>không phải tải lại</b> các tệp đã có. Muốn thay tệp, xóa tệp cũ rồi tải tệp mới. Hệ thống tự gộp các tệp thành 01 tệp PDF để lưu trữ.</p>' + ghepTep.html(tc.ma) : window.PACA_GHEP.danhSach(tc.files);
    if (co && st.hs.xem) h += '<p class="muted">Chế độ xem chỉ hiện tên tệp; tệp minh chứng không mở được từ đây.</p>';
    if (co && st.hs.mau) h += '<p class="muted">Bấm vào tên tệp để mở tài liệu mẫu. Khi nộp thật, tải lên tệp PDF của tất cả văn bản thuộc tiêu chí.</p>';
    return '<div class="files" id="files_' + tc.ma.replace(/\W/g, '_') + '"><b>' + PACA_NHAN_TEP + '</b>' + h + '</div>';
  }

  /** Bộ chọn, tải lên, bổ sung, xóa tệp minh chứng (ghep-tep.js). */
  var ghepTep = window.PACA_GHEP.tao({
    vung: $('#criteria'), msg: msg,
    tep: function (ma) { return st.hs && tcByMa(ma).files || []; },
    lay: function (ma, id) { return api('layTep', { ma: ma, fileId: id }); },
    gui: function (ma, goi) {
      return api('taiLen', Object.assign({ ma: ma }, goi)).then(function (res) { setTimeout(luuSauTaiTep, 0); return res; });
    },
    xoa: function (ma, id) { return api('xoaFile', { fileId: id }); },
    xong: function (ma, files) { if (!st.hs) return; var tc = tcByMa(ma); tc.files = files; refreshFiles(tc); }
  });

  /** Tải tệp xong thì lưu luôn phần chữ đã nhập (đơn vị hay tưởng tải tệp là đã lưu tất cả). */
  function luuSauTaiTep() {
    if (!st.hs || !st.dirty || st.saving) return;
    save(true).catch(function () {});
  }

  /** Nút "Lưu dữ liệu": gửi số liệu, sau đó tải lên các tệp đã chọn mà chưa tải. */
  function guiHet() {
    if (st.saving) return;
    save(false).then(function () {
      if (!ghepTep.dsCho().length) return;
      return ghepTep.guiTatCa().then(function (kq) {
        if (kq.loi.length) { if (kq.loi.length + kq.xong.length > 1) msg('Đã lưu số liệu. Chưa tải lên được tệp của tiêu chí: ' + kq.loi.join(', ') + '. Mở tiêu chí, bấm nút tải lên để xem lỗi cụ thể.', 'err'); }
        else if (kq.xong.length) msg('Đã lưu dữ liệu và tải lên tệp minh chứng của tiêu chí: ' + kq.xong.join(', ') + '.', 'ok');
      });
    }).catch(function () {});
  }

  function isFilled(tc) {
    return Object.keys(tc.values || {}).some(function (k) { return k !== 'ghiChu' && tc.values[k] !== '' && tc.values[k] != null; });
  }

  function chips(tc) {
    if (tc.kieu === 'dv') return dvChips(tc);
    var c = isFilled(tc) ? '<span class="badge ok">Đã nhập</span>' : (tc.tuyChon ? '<span class="badge">Nếu có</span>' : '<span class="badge err">Chưa nhập</span>');
    c += nhomBadge(tc);
    if ((tc.files || []).length) c += ' <span class="badge">' + pacaSoTep(tc.files) + ' tệp</span>';
    if (tc.thamDinh) c += ' <span class="badge ' + (tc.thamDinh === 'Đạt' ? 'ok' : 'warn') + '">TĐ: ' + esc(tc.thamDinh) + '</span>';
    return c;
  }

  /** Tiêu chí kiểu dv: trạng thái tính từ văn bản + tệp (giống cách máy chủ chấm). */
  function dvChips(tc) {
    var tt = pacaDvTrangThai(tc.values, (tc.files || []).length);
    var c = tt === 'DA' ? '<span class="badge ok">Đã thực hiện</span>' :
      tt === 'KTD' ? '<span class="badge">Không thuộc diện</span>' :
      tt === 'THIEU_TEP' ? '<span class="badge warn">Có văn bản, chưa tải tệp</span>' :
      (tc.tuyChon ? '<span class="badge">Nếu có</span>' : '<span class="badge err">Chưa nhập</span>');
    c += nhomBadge(tc);
    if ((tc.files || []).length) c += ' <span class="badge">' + pacaSoTep(tc.files) + ' tệp</span>';
    if (tc.thamDinh) c += ' <span class="badge ' + (tc.thamDinh === 'Đạt' ? 'ok' : 'warn') + '">TĐ: ' + esc(tc.thamDinh) + '</span>';
    return c;
  }

  function renderCriteria() {
    var hs = st.hs, html = '', lastTop = '', lastSub = '';
    hs.tieuChi.forEach(function (tc) {
      var parts = tc.ma.split('.');
      var top = parts[0];
      if (top !== lastTop) {
        html += '<div class="nhom1">' + esc(top) + '. ' + esc(hs.nhom[top] || '') + '</div>';
        lastTop = top; lastSub = '';
      }
      var sub = parts.length > 2 ? parts.slice(0, parts.length - 1).join('.') : '';
      if (sub && sub !== lastSub && hs.nhom[sub]) {
        html += '<div class="nhom2">' + esc(sub) + '. ' + esc(hs.nhom[sub]) + '</div>';
        lastSub = sub;
      }
      var dis = !hs.duocSua;
      html += '<details class="tc" data-tc="' + esc(tc.ma) + '"><summary><span class="ma">' + esc(tc.ma) + '</span>' +
        '<span class="ten">' + esc(tc.ten) + '<br><span class="chips">' + chips(tc) + '</span></span>' +
        '<span class="diem">' + fmtNum(tc.max) + ' điểm</span></summary><div class="tc-body"><div>' +
        (tc.yKien ? '<div class="yk"><b>Ý kiến rà soát của Tổ công tác đánh giá:</b> ' + esc(tc.yKien) + '</div>' : '') +
        tc.fields.map(function (f) { return inputHtml(tc, f, dis); }).join('') +
        filesHtml(tc) + '</div><div>' + hdHtml(tc) + '</div></div></details>';
    });
    if (!hs.tieuChi.length) html = '<div class="alert info">Đơn vị chưa được giao tiêu chí nào trên hệ thống. Nếu Thanh tra tỉnh đề nghị cung cấp số liệu, vui lòng liên hệ nhóm Zalo "Nhóm nhập liệu TD, GQKNTC, TT, Thanh tra CQ 2 cấp" (https://zalo.me/g/ypzuxoni9udlf0rzyspe).</div>';
    $('#criteria').innerHTML = html;
    $$('#criteria [data-ma][data-k]').forEach(function (el) {
      el.addEventListener('input', onEdit);
      el.addEventListener('change', onEdit);
    });
  }

  function tcByMa(ma) {
    return st.hs.tieuChi.filter(function (t) { return t.ma === ma; })[0];
  }

  function onEdit(e) {
    var el = e.target, tc = tcByMa(el.dataset.ma);
    var v = el.type === 'checkbox' ? (el.checked ? 'Có' : '') : el.value.trim();
    if (String(tc.values[el.dataset.k] == null ? '' : tc.values[el.dataset.k]) !== v) st.sua[tc.ma] = (st.sua[tc.ma] || 0) + 1;
    tc.values[el.dataset.k] = v;
    if (el.dataset.type === 'number' || el.dataset.type === 'money') {
      el.style.borderColor = v && !/^[\d\s.,]+$/.test(v) ? '#dc2626' : '';
    }
    markDirty(true);
    var sum = $('details[data-tc="' + tc.ma + '"] .chips');
    if (sum) sum.innerHTML = chips(tc);
    updateProgress();
  }

  function markDirty(d) {
    st.dirty = d;
    $('#dirty').classList.toggle('hidden', !d);
    if (d) henLuuNhap(); else xoaNhap();
  }

  // ---------------- Bản nháp trên máy (phòng mất mạng, mất điện, đóng nhầm trang) ----------------
  var henNhap = null;
  function khoaNhap() { return st.hs ? 'paca2026_nhap_' + st.hs.donVi.ma : ''; }
  function henLuuNhap() {
    clearTimeout(henNhap);
    henNhap = setTimeout(luuNhap, 600);
  }
  function luuNhap() {
    if (!st.hs || !st.dirty || !st.hs.duocSua) return;
    var p = collect(), cu = st.nhapCho;
    if (cu) { // còn bản nháp cũ chưa khôi phục: gộp, không ghi đè
      p.duLieu = Object.assign({}, nhapHopLe(cu), p.duLieu);
      if (!p.vuViec) p.vuViec = cu.vuViec;
    }
    try { localStorage.setItem(khoaNhap(), JSON.stringify(Object.assign(p, { luc: new Date().toLocaleString('vi-VN') }))); } catch (e) { /* bộ nhớ đầy: bỏ qua */ }
  }
  function xoaNhap() {
    clearTimeout(henNhap);
    if (st.hs) try {
      if (st.nhapCho) localStorage.setItem(khoaNhap(), JSON.stringify(st.nhapCho)); // chưa chọn khôi phục hay bỏ: giữ lại
      else localStorage.removeItem(khoaNhap());
    } catch (e) {}
  }
  function docNhap() {
    try { return JSON.parse(localStorage.getItem(khoaNhap()) || 'null'); } catch (e) { return null; }
  }
  /** Phần dùng được của bản nháp. Nháp kiểu cũ chứa cả biểu: bỏ tiêu chí trống để không xóa nội dung đã có trên hệ thống. */
  function nhapHopLe(n) {
    var o = {};
    Object.keys(n.duLieu || {}).forEach(function (ma) { if (n.phan || Object.keys(n.duLieu[ma]).length) o[ma] = n.duLieu[ma]; });
    return o;
  }
  /** Sau khi đăng nhập: còn bản nháp chưa gửi thì hỏi khôi phục. */
  function hoiKhoiPhuc() {
    var box = $('#draftNote'), n = docNhap();
    box.innerHTML = '';
    if (!n || !st.hs.duocSua) return;
    st.nhapCho = n;
    box.innerHTML = '<div class="alert warn"><b>Máy này còn phần nhập dở chưa gửi</b> (lưu nháp lúc ' + esc(n.luc) + '). ' +
      'Khôi phục để tiếp tục, kiểm tra lại rồi bấm "Lưu dữ liệu".' +
      '<div class="tools" style="margin-top:8px"><button class="btn nho" id="btnKhoiPhuc" type="button">Khôi phục phần nhập dở</button>' +
      '<button class="btn phu nho" id="btnBoNhap" type="button">Bỏ bản nháp</button></div></div>';
    $('#btnKhoiPhuc').onclick = function () {
      var d = nhapHopLe(n);
      st.hs.tieuChi.forEach(function (tc) {
        if (!d[tc.ma] || st.sua[tc.ma]) return; // tiêu chí vừa sửa trên màn hình thì giữ bản trên màn hình
        tc.values = Object.assign({}, d[tc.ma]); st.sua[tc.ma] = 1;
      });
      if (n.vuViec && st.hs.coSoVuViec && !st.suaVv && (n.phan || n.vuViec.length)) { st.vv = n.vuViec; st.suaVv = 1; }
      st.nhapCho = null;
      var t = n.thongTin || {};
      if (t.nguoiNhap) $('#nguoiNhap').value = t.nguoiNhap;
      if (t.dienThoai) $('#dienThoai').value = t.dienThoai;
      if (t.email) $('#email').value = t.email;
      renderCriteria(); renderVuViec(); updateProgress();
      markDirty(true);
      box.innerHTML = '';
      msg('Đã khôi phục phần nhập dở. Kiểm tra lại rồi bấm "Lưu dữ liệu".', 'warn');
    };
    $('#btnBoNhap').onclick = function () { st.nhapCho = null; xoaNhap(); if (st.dirty) luuNhap(); box.innerHTML = ''; };
  }

  function updateProgress() {
    var list = st.hs.tieuChi.filter(function (t) { return !t.tuyChon; });
    var n = list.filter(isFilled).length;
    var nTuyChon = st.hs.tieuChi.length - list.length;
    $('#progTxt').textContent = n + '/' + list.length + ' tiêu chí bắt buộc đã nhập' + (nTuyChon ? ' (chưa tính ' + nTuyChon + ' tiêu chí điểm cộng, nếu có)' : '');
    $('#progBar').style.width = (list.length ? Math.round(n / list.length * 100) : 0) + '%';
  }

  /** Chỉ gồm các tiêu chí đã sửa từ lần lưu gần nhất (phan: 1 để máy chủ phân biệt với trang bản cũ gửi cả biểu). */
  function collect() {
    var data = {};
    st.hs.tieuChi.forEach(function (tc) {
      if (!st.sua[tc.ma]) return;
      var out = {};
      tc.fields.forEach(function (f) {
        var v = tc.values[f.k];
        if (v !== '' && v != null) out[f.k] = v;
      });
      data[tc.ma] = out;
    });
    return {
      phan: 1,
      thongTin: { nguoiNhap: $('#nguoiNhap').value.trim(), dienThoai: $('#dienThoai').value.trim(), email: $('#email').value.trim() },
      duLieu: data,
      vuViec: st.hs.coSoVuViec && st.suaVv ? st.vv : undefined
    };
  }

  /** Máy chủ không trả lời thì thôi chờ, báo lỗi để đơn vị bấm lưu lại (lưu lại cùng nội dung không làm sai dữ liệu). */
  var CHO_LUU = 120000;
  function quaHan(p) {
    var hen;
    var het = new Promise(function (_, loi) {
      hen = setTimeout(function () { loi(new Error('máy chủ chưa trả lời sau 2 phút. Nội dung vẫn còn trên màn hình, bấm "Lưu dữ liệu" lại.')); }, CHO_LUU);
    });
    return Promise.race([p, het]).then(function (v) { clearTimeout(hen); return v; }, function (e) { clearTimeout(hen); throw e; });
  }

  /** tuDong: lưu sau khi tải tệp, không chuyển con trỏ về đầu trang. */
  function save(tuDong) {
    if (st.saving) return Promise.resolve();
    var p = collect();
    if (!p.thongTin.nguoiNhap || !p.thongTin.dienThoai) {
      msg((tuDong ? 'Đã tải tệp lên nhưng phần chữ đã nhập CHƯA được lưu. ' : 'CHƯA lưu được. ') + 'Nhập họ tên và số điện thoại người nhập liệu ở đầu trang, rồi bấm "Lưu dữ liệu".', 'warn');
      if (!tuDong) $('#nguoiNhap').focus();
      return Promise.reject(new Error('thiếu thông tin'));
    }
    var guiSua = Object.assign({}, st.sua), guiVv = st.suaVv, guiTt = st.suaTt;
    st.saving = true;
    $('#btnSave').disabled = true;
    msg('Đang lưu dữ liệu...', 'info');
    return quaHan(api('luu', p)).then(function (res) {
      // Ô sửa trong lúc đang lưu thì chưa có trong lần gửi này: giữ trạng thái chưa lưu
      Object.keys(guiSua).forEach(function (ma) { if (st.sua[ma] === guiSua[ma]) delete st.sua[ma]; });
      if (st.suaVv === guiVv) st.suaVv = 0;
      if (st.suaTt === guiTt) st.suaTt = 0;
      var con = !!(Object.keys(st.sua).length || st.suaVv || st.suaTt);
      markDirty(con);
      Object.assign(st.hs.donVi, p.thongTin, { trangThai: 'Đã gửi', nopLuc: res.capNhatLuc });
      renderTrangThai();
      var thieu = st.hs.tieuChi.filter(function (tc) { return (tc.files || []).length && !isFilled(tc); }).map(function (tc) { return tc.ma; });
      msg((tuDong ? 'Đã tải tệp lên và lưu luôn phần chữ đã nhập.' : res.message.replace(/^Đã gửi dữ liệu/, 'Đã lưu dữ liệu')) + ' Lúc ' + res.capNhatLuc + '.' +
        (con ? ' Có nội dung vừa sửa trong lúc lưu, bấm "Lưu dữ liệu" lần nữa.' : '') +
        (!tuDong && thieu.length ? ' Lưu ý: ' + thieu.length + ' tiêu chí đã có tệp nhưng các ô nội dung còn TRỐNG: ' + thieu.join(', ') + '.' : ''),
        con || (!tuDong && thieu.length) ? 'warn' : 'ok');
    }).then(moNutLuu, function (e) { moNutLuu(); msg('Chưa lưu được: ' + e.message, 'err'); throw e; });
  }

  /** Lưu xong hay lưu lỗi đều phải mở lại nút, để đơn vị bấm lưu lại được. */
  function moNutLuu() {
    st.saving = false;
    $('#btnSave').disabled = !(st.hs && st.hs.duocSua);
  }


  function refreshFiles(tc) {
    var box = $('#files_' + tc.ma.replace(/\W/g, '_'));
    var tmp = document.createElement('div');
    tmp.innerHTML = filesHtml(tc);
    box.replaceWith(tmp.firstChild);
    var sum = $('details[data-tc="' + tc.ma + '"] .chips');
    if (sum) sum.innerHTML = chips(tc);
  }

  // ---------------- Sổ vụ việc ----------------
  function vvInput(f, v, i, dis) {
    var a = ' data-vv="' + i + '" data-k="' + f.k + '" data-type="' + f.type + '"' + (dis ? ' disabled' : '');
    v = v == null ? '' : v;
    if (f.type === 'select') {
      return '<select' + a + '><option value="">-- Chọn --</option>' + f.options.map(function (o) {
        return '<option value="' + esc(o.v) + '"' + (o.v === v ? ' selected' : '') + '>' + esc(o.t) + '</option>';
      }).join('') + '</select>';
    }
    if (f.type === 'number' || f.type === 'money') return '<input type="text" inputmode="decimal" autocomplete="off"' + a + ' value="' + esc(fmtNum(v)) + '">';
    if (f.w === 'rong') return '<textarea' + a + ' maxlength="1000" style="min-height:44px">' + esc(v) + '</textarea>';
    return '<input type="text" maxlength="1000"' + a + ' value="' + esc(v) + '">';
  }

  function renderVuViec() {
    var box = $('#vuViecBox');
    if (!box) return;
    var hs = st.hs;
    if (!hs.coSoVuViec) { box.innerHTML = ''; return; }
    var F = hs.vuViecFields, dis = !hs.duocSua;
    var items = st.vv.map(function (r, i) {
      return '<div class="vv"><div class="tools" style="justify-content:space-between"><b>Vụ việc ' + (i + 1) + '</b>' +
        (dis ? '' : '<button type="button" class="btn nho vien" data-vvdel="' + i + '">Xóa dòng</button>') + '</div><div class="vv-grid">' +
        F.map(function (f) { return '<div class="' + (f.w === 'rong' ? 'rong' : '') + '"><label>' + esc(f.t) + '</label>' + vvInput(f, r[f.k], i, dis) + '</div>'; }).join('') +
        '</div></div>';
    }).join('');
    box.innerHTML = '<div class="nhom1">SỔ VỤ VIỆC THAM NHŨNG, LÃNG PHÍ, TIÊU CỰC PHÁT HIỆN TRONG KỲ (phục vụ C.1, C.2, D.1, D.2, D.4)</div>' +
      '<div class="card"><div class="alert warn" style="margin-top:0">Mỗi vụ việc phát hiện trong kỳ ghi <b>một dòng</b>. <b>Không ghi họ tên, chức vụ cụ thể, ' +
      'số giấy tờ hay thông tin nhận dạng cá nhân</b>; chỉ tóm tắt nội dung (ví dụ: "Sai phạm trong quản lý, sử dụng đất tại thôn X"). ' +
      'Vụ việc đang xác minh có yêu cầu giữ bí mật hoặc có nội dung mật thì không kê khai tại đây. Nếu không có vụ việc, để trống.</div>' +
      (items || '<p class="muted">Chưa kê khai vụ việc nào.</p>') +
      (dis ? '' : '<button type="button" class="btn nho" id="btnVvAdd">+ Thêm vụ việc</button>') +
      '<div id="vvDoiChieu" style="margin-top:12px"></div></div>';
    $$('#vuViecBox [data-vv]').forEach(function (el) { el.addEventListener('input', onVvEdit); el.addEventListener('change', onVvEdit); });
    $$('#vuViecBox [data-vvdel]').forEach(function (b) {
      b.addEventListener('click', function () { st.vv.splice(Number(b.dataset.vvdel), 1); st.suaVv++; markDirty(true); renderVuViec(); });
    });
    var add = $('#btnVvAdd');
    if (add) add.addEventListener('click', function () {
      if (st.vv.length >= 200) { msg('Sổ vụ việc tối đa 200 dòng.', 'warn'); return; }
      st.vv.push({}); st.suaVv++; markDirty(true); renderVuViec();
      var last = $$('#vuViecBox .vv').pop(); if (last) last.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    renderDoiChieu();
  }

  function onVvEdit(e) {
    var el = e.target, r = st.vv[Number(el.dataset.vv)], v = el.value.trim();
    if (v === '') delete r[el.dataset.k]; else r[el.dataset.k] = v;
    st.suaVv++;
    if (el.dataset.type === 'number' || el.dataset.type === 'money') el.style.borderColor = v && !/^[\d\s.,]+$/.test(v) ? '#dc2626' : '';
    markDirty(true);
    renderDoiChieu();
  }

  function vnNum(v) {
    if (typeof v === 'number') return v;
    var s = String(v == null ? '' : v).replace(/\s/g, '');
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : 0;
  }

  function renderDoiChieu() {
    var box = $('#vvDoiChieu');
    if (!box || typeof pacaDoiChieuVuViec !== 'function') return;
    var vals = {};
    st.hs.tieuChi.forEach(function (tc) { vals[tc.ma] = tc.values; });
    var rows = pacaDoiChieuVuViec(st.vv, vals, vnNum);
    var lech = rows.filter(function (r) { return r.lech; }).length;
    box.innerHTML = '<details' + (lech ? ' open' : '') + '><summary class="muted" style="cursor:pointer">Đối chiếu sổ vụ việc với số liệu tổng hợp đã khai' +
      (lech ? ' — <b style="color:#b45309">' + lech + ' nội dung chênh lệch, đề nghị kiểm tra</b>' : ' — khớp') + '</summary>' +
      '<table class="dc"><tr><th>Nội dung</th><th>Theo sổ vụ việc</th><th>Số đã khai</th><th>Tiêu chí</th></tr>' +
      rows.map(function (r) {
        return '<tr' + (r.lech ? ' class="lech"' : '') + '><td>' + esc(r.noiDung) + '</td><td>' + fmtNum(r.soVuViec) + '</td><td>' + fmtNum(r.soKhai) + '</td><td>' + esc(r.tieuChi) + '</td></tr>';
      }).join('') + '</table><p class="muted">Chênh lệch có thể hợp lý (một cuộc thanh tra phát hiện nhiều vụ việc...). Khi đó ghi giải trình ở tiêu chí tương ứng.</p></details>';
  }

  // ---------------- Xuất phiếu ----------------
  function exportPhieu(kind) {
    if (!window.PACA_PHIEU) { msg('Chưa nạp được mô-đun xuất biểu.', 'err'); return; }
    var hs = Object.assign({}, st.hs, { vuViec: st.vv });
    hs.donVi = Object.assign({}, st.hs.donVi, { nguoiNhap: $('#nguoiNhap').value.trim(), dienThoai: $('#dienThoai').value.trim(), email: $('#email').value.trim() });
    if (kind === 'word') { window.PACA_PHIEU.word(hs); msg('Đã tạo tệp Word' + (st.dirty ? ' (gồm cả nội dung chưa lưu - nhớ bấm Lưu dữ liệu)' : '') + '.', 'ok'); }
    else if (!window.PACA_PHIEU.pdf(hs)) msg('Trình duyệt chặn cửa sổ mới. Cho phép cửa sổ bật lên (pop-up) cho trang này rồi bấm lại.', 'warn');
  }

  function bindGlobal() {
    $('#btnWord').addEventListener('click', function () { exportPhieu('word'); });
    $('#btnSave').addEventListener('click', guiHet);
    $('#btnLogout').addEventListener('click', function () { logout(false); });
    $('#btnExpand').addEventListener('click', function () {
      var open = $$('details.tc').some(function (d) { return !d.open; });
      $$('details.tc').forEach(function (d) { d.open = open; });
    });
    $('#btnMissing').addEventListener('click', function () {
      var first = null;
      $$('details.tc').forEach(function (d) {
        var tc = tcByMa(d.dataset.tc);
        d.open = !isFilled(tc) && !tc.tuyChon;
        if (d.open && !first) first = d;
      });
      if (first) first.scrollIntoView({ behavior: 'smooth' }); else msg('Đã nhập đủ các tiêu chí.', 'ok');
    });
    ['#nguoiNhap', '#dienThoai', '#email'].forEach(function (s) { $(s).addEventListener('input', function () { st.suaTt++; markDirty(true); }); });
    window.addEventListener('beforeunload', function (e) { if (st.dirty) luuNhap(); if (st.dirty || ghepTep.dsCho().length) { e.preventDefault(); e.returnValue = ''; } });
    var bao = function () {
      var off = navigator.onLine === false;
      $('#netNote').classList.toggle('hidden', !off);
      if (!off && st.hs && st.dirty) msg('Đã có mạng trở lại. Bấm "Lưu dữ liệu" để lưu phần chưa lưu.', 'warn');
    };
    window.addEventListener('offline', bao);
    window.addEventListener('online', bao);
    if (navigator.onLine === false) $('#netNote').classList.remove('hidden');
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 's' && st.hs && st.hs.duocSua) { e.preventDefault(); guiHet(); }
    });
  }

  /** Đơn vị mẫu: dựng biểu từ dữ liệu tĩnh PACA_MAU (tệp mau/mau-du-lieu.js) bằng chính bảng tiêu chí của hệ thống. */
  function startMau() {
    document.body.insertAdjacentHTML('afterbegin', '<div class="mau-flag">ĐƠN VỊ MẪU THAM KHẢO - chỉ xem, không nhập, không gửi được dữ liệu; bấm vào tên tệp để mở tài liệu mẫu. ' +
      'Để nhập thật: <a href="nhap-lieu.html">đăng nhập bằng mã truy cập của đơn vị</a>.</div>');
    bindGlobal();
    var m = (window.PACA_MAU || {})[MAU];
    if (!m) { initLogin(); $('#loginNote').innerHTML = '<div class="alert err">Không tìm thấy đơn vị mẫu.</div>'; return; }
    var u = Object.assign({ hoatDong: true }, m.donVi), data = {}, files = {};
    Object.keys(m.duLieu || {}).forEach(function (k) { data[k] = { values: Object.assign({}, m.duLieu[k]) }; });
    Object.keys(m.tep || {}).forEach(function (k) {
      files[k] = m.tep[k].map(function (f, i) {
        return { fileId: 'mau', ten: pacaTenTep(u, i + 1, f.tenGoc), tenGoc: f.tenGoc, kb: f.kb, thoiGian: 'tài liệu mẫu',
          url: 'https://drive.google.com/file/d/' + encodeURIComponent(f.id) + '/view' };
      });
    });
    var t = m.thongTin || {};
    showForm({ success: true, mau: true,
      donVi: { ma: u.ma, ten: u.ten, loai: u.loai, nhom: u.nhom || '', trangThai: 'Ví dụ mẫu', nopLuc: '', nguoiNhap: t.nguoiNhap || '', dienThoai: t.dienThoai || '', email: t.email || '' },
      duocSua: false, lyDoKhoa: m.luuY || 'Đơn vị mẫu để tham khảo: chỉ xem, không nhập, không gửi được dữ liệu.',
      hanNop: 'theo thông báo của Thanh tra tỉnh', kySoLieu: '15/12/2025 - 14/12/2026', nam: '2026',
      nhom: pacaGroupNames(), tieuChi: pacaFormList(u, data, files),
      coSoVuViec: pacaCoSoVuViec(u), vuViecFields: PACA_VU_VIEC_FIELDS, vuViec: m.vuViec || [] });
    $('#btnLogout').textContent = 'Về trang đăng nhập';
    // Ô chữ giãn hết nội dung để đọc trọn ví dụ (toggle không nổi bọt nên bắt ở pha capture)
    var gian = function (d) { d.querySelectorAll('textarea').forEach(function (x) { x.style.height = 'auto'; x.style.height = (x.scrollHeight + 4) + 'px'; }); };
    document.addEventListener('toggle', function (e) { if (e.target.open && e.target.querySelectorAll) gian(e.target); }, true);
    var dau = $('details.tc'); if (dau) dau.open = true;
    // Kỳ số liệu, hạn gửi lấy theo cấu hình hiện hành của máy chủ (không được thì giữ câu mặc định)
    if (URL_API) api('danhMuc', { loai: 'XA' }).then(function (res) {
      if (res.hanNop) { st.hs.hanNop = res.hanNop; $('#hanNop2').textContent = res.hanNop; }
      if (res.kySoLieu) { st.hs.kySoLieu = res.kySoLieu; $('#kySoLieu2').textContent = res.kySoLieu; }
    }).catch(function () {});
  }

  function start() {
    if (MAU) { startMau(); return; }
    if (XEM) document.body.insertAdjacentHTML('afterbegin', '<div class="demo-flag">CHẾ ĐỘ XEM - nội dung đơn vị đã gửi, để tham khảo; không nhập, không gửi được dữ liệu. ' +
      'Để nhập thật: <a href="index.html" style="color:#fff;text-decoration:underline">đăng nhập bằng mã truy cập của đơn vị</a>.</div>');
    else if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="demo-flag">CHẾ ĐỘ THỬ NGHIỆM - dữ liệu chỉ lưu trên trình duyệt này, không gửi về máy chủ. Mã truy cập thử: DEMO</div>');
    bindGlobal();
    initLogin();
    var dvXem = (location.search.match(/[?&]dv=([^&]+)/) || [])[1];
    if (XEM && dvXem) {
      var dvMa = decodeURIComponent(dvXem);
      (DEMO ? api('dangNhap', { maDonVi: dvMa, maTruyCap: 'DEMO' }) : api('xemDonVi', { maDonVi: dvMa })).then(function (res) {
        if (DEMO) { st.token = res.token; sessionStorage.setItem(KEY, res.token); res.duocSua = false; }
        showForm(res);
      }).catch(function (e) { $('#loginNote').innerHTML = '<div class="alert err">' + esc(e.message) + '</div>'; });
      return;
    }
    var tk = sessionStorage.getItem(KEY);
    if (tk) {
      st.token = tk;
      api('hoSo', {}).then(showForm).catch(function () { st.token = ''; sessionStorage.removeItem(KEY); });
    }
  }

  function napTep(src) {
    return new Promise(function (res, rej) {
      var x = document.createElement('script');
      x.src = src; x.onload = res; x.onerror = function () { rej(new Error('Không nạp được ' + src)); };
      document.head.appendChild(x);
    });
  }
  if (MAU) {
    // bảng tiêu chí, hướng dẫn (các tệp gas/ do demo-loader nạp) rồi tới dữ liệu mẫu
    napTep('demo/demo-loader.js').then(function () { return window.PACA_DEMO_READY; })
      .then(function () { return napTep('mau/mau-du-lieu.js?v=luu2'); })
      .then(start, function (e) { $('#loginNote').innerHTML = '<div class="alert err">' + esc(e.message) + '</div>'; });
  } else if (DEMO && !window.PACA_DEMO_API) {
    var s = document.createElement('script');
    s.src = 'demo/demo-loader.js';
    s.onload = function () { window.PACA_DEMO_READY.then(start); };
    document.head.appendChild(s);
  } else {
    document.addEventListener('DOMContentLoaded', start);
  }
})();
