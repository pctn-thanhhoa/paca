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
  var st = { token: '', hs: null, dirty: false, saving: false, vv: [], sua: {}, goc: {}, bao: {}, dem: 0, suaVv: 0, suaTt: 0, nhapXong: {} };
  // sua: {mã tiêu chí: {ô: số thứ tự lần sửa}} từ lần lưu gần nhất; chỉ gửi các ô này, để hai người cùng nhập một đơn vị không đè lên phần của nhau.
  // goc: {mã: {ô: [giá trị trên hệ thống mà trang này đã biết trước khi sửa]}}; máy chủ so để nhận ra ô vừa được máy khác ghi.
  // tc.values: giá trị trên màn hình; tc.luu: giá trị đã lưu trên hệ thống theo lần đọc gần nhất. bao: thông báo hiện dưới từng ô.
  var MAT_MANG = 'mất kết nối mạng, dữ liệu CHƯA được lưu lên hệ thống. Số liệu vẫn còn trên màn hình và đã lưu nháp trên máy này; khi có mạng, bấm "Lưu & Gửi dữ liệu" lại.';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtNum(v) {
    if (v === '' || v == null) return '';
    var n = pacaDocSo(v, true);
    if (isNaN(n)) return String(v);
    return n.toLocaleString('vi-VN', { maximumFractionDigits: 6 });
  }
  function laSo(f) { return f.type === 'number' || f.type === 'money'; }
  /** Giá trị ô số để lưu: đọc được thì thành số, không thì giữ nguyên chữ đã gõ (để người nhập sửa). */
  function docO(f, v) {
    if (!laSo(f) || pacaIsBlank(v)) return v == null ? '' : v;
    try { return pacaDocO(f, v); } catch (e) { return v; }
  }
  function loiO(f, v) {
    if (!laSo(f) || pacaIsBlank(v)) return '';
    try { pacaDocO(f, v); return ''; } catch (e) { return e.message; }
  }
  function rutGon(v) { v = String(v); return v.length > 600 ? v.slice(0, 600) + '…' : v; }

  // ---------------- API ----------------
  function api(action, payload, huy) {
    var body = Object.assign({ action: action }, payload || {});
    if (st.token && !body.token) body.token = st.token;
    return window.PACA_GOI(URL_API, body, DEMO ? window.PACA_DEMO_API : null, huy).catch(function (e) {
      if (e.hetPhien && body.token && body.token === st.token) logout(true);
      throw e;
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
    if (st.dangVao) return; // bấm Enter nhiều lần
    st.dangVao = true;
    $('#btnLogin').disabled = true;
    $('#loginNote').innerHTML = '<div class="alert info">Đang đăng nhập...</div>';
    api('dangNhap', { maDonVi: ma, maTruyCap: code }).then(function (res) {
      st.token = res.token;
      sessionStorage.setItem(KEY, res.token);
      $('#txtMa').value = '';
      showForm(res);
    }).catch(function (e) {
      $('#loginNote').innerHTML = '<div class="alert err">' + esc(e.message) + '</div>';
    }).then(function () { st.dangVao = false; $('#btnLogin').disabled = false; });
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
      msg('Nội dung vừa nhập CHƯA được lưu. Bấm "Lưu & Gửi dữ liệu" trước khi thoát, hoặc bấm "Đăng xuất" lần nữa nếu vẫn muốn thoát.', 'warn');
      return;
    }
    if (!expired) ghepTep.xoaHet();
    if (st.token && !expired) api('dangXuat', {}).catch(function () {});
    if (st.dirty) ghiNhap(); // còn phần chưa lưu thì giữ nháp, đăng nhập lại sẽ hỏi khôi phục
    st.token = ''; st.hs = null; st.dirty = false; st.saving = false; st.luotGui = null; st.luotLuu = null;
    sessionStorage.removeItem(KEY);
    $('#formArea').classList.add('hidden');
    $('#footer').classList.add('hidden');
    $('#dangTai').classList.add('hidden');
    $('#loginCard').classList.remove('hidden');
    if (expired) $('#loginNote').innerHTML = '<div class="alert warn">Phiên làm việc đã hết hạn, vui lòng đăng nhập lại. Phần nhập dở chưa gửi (nếu có) đã lưu nháp trên máy này, đăng nhập lại để khôi phục.</div>';
  }

  // ---------------- Biểu mẫu ----------------
  function showForm(hs) {
    if (st.dvTruoc !== hs.donVi.ma) ghepTep.xoaHet(); // đăng nhập đơn vị khác: bỏ tệp đang chờ
    st.dvTruoc = hs.donVi.ma;
    TAB = maTab(); // bản nháp của lần vào trước (hết phiên, đăng nhập lại) là bản nháp riêng, giữ tới khi người nhập khôi phục hoặc bỏ
    st.hs = hs; st.dirty = false; st.saving = false; st.luotGui = null; st.luotLuu = null; st.sua = {}; st.goc = {}; st.bao = {}; st.suaVv = 0; st.suaTt = 0; st.nhapXong = {};
    hs.tieuChi.forEach(function (tc) { tc.values = tc.values || {}; tc.luu = Object.assign({}, tc.values); });
    $('#dirty').classList.add('hidden');
    datSoHeThong((hs.vuViec || []).map(function (r) { var o = Object.assign({}, r); delete o.stt; return o; }));
    st.vv = chepSo(st.vvLuu); st.vvXung = null; st.vvNhap = null; st.baoVv = {};
    $('#dangTai').classList.add('hidden');
    $('#loginCard').classList.add('hidden');
    $('#formArea').classList.remove('hidden');
    $('#footer').classList.remove('hidden');
    renderHeader();
    renderCriteria();
    renderVuViec();
    updateProgress();
    hoiKhoiPhuc();
    msg(hs.duocSua ? 'Nhập số liệu rồi bấm "Lưu & Gửi dữ liệu" (Ctrl+S). Đơn vị được cập nhật, sửa chữa, thay thế tài liệu và được gửi lại nhiều lần.' :
      hs.mau ? 'Đơn vị mẫu để tham khảo: chỉ xem, không nhập, không gửi được dữ liệu.' : hs.lyDoKhoa, hs.duocSua ? 'nhac' : 'warn');
  }

  function statusBadge(tt) {
    var cls = tt === 'Đã gửi' ? 'ok' : tt === 'Đang nhập' ? 'blue' : '';
    return '<span class="badge ' + cls + '">' + esc(tt || 'Chưa gửi') + '</span>';
  }

  /** "28/12/2026 10:40:46" (giờ máy chủ ghi) -> "10:40:46 ngày 28/12/2026". */
  function lucChu(luc) {
    var m = /^(\d{1,2}\/\d{1,2}\/\d{4})\s+(\d{1,2}:\d{2}(?::\d{2})?)$/.exec(String(luc || '').trim());
    return m ? m[2] + ' ngày ' + m[1] : String(luc || '');
  }
  /** Câu báo khi máy chủ đã xác nhận ghi xong. */
  function cauDaLuu(luc) { return 'Đã gửi và lưu dữ liệu thành công trên hệ thống lúc ' + lucChu(luc); }

  function renderTrangThai() {
    var dv = st.hs.donVi;
    $('#dvTrangThai').innerHTML = statusBadge(dv.trangThai) + (dv.nopLuc ? ' <span class="muted">đã lưu trên hệ thống, lần gần nhất lúc ' + esc(lucChu(dv.nopLuc)) + '</span>' : '');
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
      return '<div class="field chk" data-o><label><input type="checkbox"' + attrs + (v === 'Có' ? ' checked' : '') + '> ' + esc(f.t) + '</label></div>';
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
    return '<div class="field" data-o><label for="' + id + '">' + esc(f.t) + '</label>' + ctl + '</div>';
  }

  function hdHtml(tc) {
    var h = tc.hdDv || {}, parts = [];
    if (h.qd) parts.push('<p><b>Quyết định 47 yêu cầu:</b> ' + esc(h.qd) + '</p>');
    if (tc.kieu === 'dv') parts.push('<p><b>Cách nhập:</b> ghi số, ký hiệu, ngày, trích yếu các văn bản dưới đây vào ô "Văn bản, tài liệu minh chứng", chọn tệp PDF của <b>tất cả</b> các văn bản đó (xếp theo thứ tự đã ghi), bấm Tải lên, rồi bấm Lưu & Gửi dữ liệu. Đã tải tệp minh chứng là đơn vị <b>đã thực hiện</b>. Không thuộc diện thì đánh dấu ô "không thuộc diện" và ghi lý do.</p>');
    else if (h.lam) parts.push('<p><b>Cách nhập:</b> ' + esc(h.lam) + '</p>');
    if ((h.tl || []).length) parts.push('<p><b>Văn bản, tài liệu cần tải lên</b> (ban hành trong kỳ 15/12/2025 – 14/12/2026; chọn được nhiều tệp PDF, bổ sung được nhiều lần):</p><ul>' + h.tl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
    if (h.loi) parts.push('<p class="loi"><b>Tránh lỗi:</b> ' + esc(h.loi) + '</p>');
    if (h.luuYDo) parts.push('<p class="luuy-do"><b>Lưu ý:</b> ' + esc(h.luuYDo) + '</p>');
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
    chon: function (ma, l) { if (docVb) docVb.chon(ma, l); }, duoi: function (ma) { return docVb ? docVb.chan(ma) : ''; }, dong: function (ma, ten, kb) { return docVb ? docVb.dong(ma, ten, kb) : ''; },
    tep: function (ma) { return st.hs && tcByMa(ma).files || []; },
    lay: function (ma, id) { return api('layTep', { ma: ma, fileId: id }); },
    gui: function (ma, goi) {
      return api('taiLen', Object.assign({ ma: ma }, goi)).then(function (res) { if (!st.luotGui) setTimeout(luuSauTaiTep, 0); return res; });
    },
    xoa: function (ma, id) { return api('xoaFile', { fileId: id }); },
    xong: function (ma, files) { if (!st.hs) return; var tc = tcByMa(ma); tc.files = files; refreshFiles(tc); }
  });

  /** Thông tin văn bản dưới tên từng tệp: máy đọc trang đầu của tệp (tệp đã tải lên thì bấm nút mới đọc), đơn vị tự chép, tự sửa (doc-vb.js). */
  var docVb = window.PACA_DOC_VB && window.PACA_DOC_VB.tao({
    vung: $('#criteria'), dv: function () { return st.hs ? st.hs.donVi.ma : ''; },
    tep: function (ma) { return st.hs && tcByMa(ma).files || []; },
    lay: function (ma, id) { return api('layTep', { ma: ma, fileId: id }); },
    ve: function (ma) { if (st.hs) ghepTep.ve(ma); }
  });

  /** Tải tệp xong thì lưu luôn phần chữ đã nhập (đơn vị hay tưởng tải tệp là đã lưu tất cả). */
  function luuSauTaiTep() {
    if (!st.hs || !st.dirty || st.luotLuu) return;
    save(true).catch(function () {});
  }

  /**
   * Nút "Lưu & Gửi dữ liệu": lưu số liệu, rồi tải lên các tệp đã chọn mà chưa tải, cuối cùng lưu nốt phần nhập thêm trong lúc tải tệp.
   * st.luotGui: lượt đang chạy. Tải tệp có thể lâu nhiều phút nên lượt đang chạy KHÔNG được chặn nút lưu: bấm thì vẫn lưu ngay phần chữ.
   * Đăng xuất, vào lại biểu thì bỏ lượt cũ (st.luotGui = null).
   */
  function guiHet() {
    if (st.saving || !st.hs) return;
    var luot = st.luotGui, con = function () { return st.luotGui === luot; };
    if (luot && luot.tep) { // đang ở bước tải tệp
      luot.them = true;
      save(false).then(function (kq) {
        if (con() && !kq.chu && !st.dirty) msg(cauDaLuu(st.hs.donVi.nopLuc) + '. Tệp minh chứng vẫn đang tải lên, vui lòng chưa đóng trang.', 'ok');
      }).catch(function () {});
      return;
    }
    luot = st.luotGui = { them: false };
    save(false).then(function () {
      if (!con() || !ghepTep.dsCho().length) return;
      luot.tep = true;
      return taiTepCho(luot, con).then(function (t) {
        return con() ? luuNot(con).then(function (chu) { if (con()) baoGuiHet(t, chu); }) : null;
      });
    }).catch(function () {}).then(function () { if (con()) st.luotGui = null; });
  }
  /** Tải lên các tệp đang chờ. Trong lúc tải mà đơn vị bấm lưu lần nữa thì tải tiếp tệp mới chọn, thử lại tệp lỗi. */
  function taiTepCho(luot, con) {
    var xong = [];
    var vong = function () {
      luot.them = false;
      return ghepTep.guiTatCa(con).then(function (t) {
        t.xong.forEach(function (ma) { if (xong.indexOf(ma) < 0) xong.push(ma); });
        if (con() && luot.them && ghepTep.dsCho().length) return vong();
        return { xong: xong, loi: t.loi, chu: t.chu };
      });
    };
    return vong();
  }
  /** Lưu nốt phần chữ còn chưa lưu; trả Promise(câu báo nếu vẫn còn chỗ chưa lưu được, '' nếu đã lưu hết). */
  function luuNot(con) {
    return (st.luotLuu ? st.viecLuu : Promise.resolve()).catch(function () {}).then(function () {
      if (!con() || !st.dirty) return '';
      return save('cuoi').then(function (kq) {
        return kq.chu || (st.dirty ? 'Còn nội dung vừa sửa CHƯA được lưu, bấm "Lưu & Gửi dữ liệu" lần nữa.' : '');
      }, function (e) {
        if (e.dung) return luuNot(con); // người nhập vừa bấm lưu lại: chờ lượt mới
        return 'Phần chữ vừa nhập CHƯA được lưu: ' + e.message + ' Nội dung vẫn còn trên màn hình, bấm "Lưu & Gửi dữ liệu" lại.';
      });
    });
  }
  /** Câu báo cuối lượt. chu: phần chữ chưa lưu được ('' nếu đã lưu hết) - luôn nêu trước, không để phần tệp che mất. */
  function baoGuiHet(t, chu) {
    var c = [chu || cauDaLuu(st.hs.donVi.nopLuc) + '.'], cho = ghepTep.dsCho().filter(function (ma) { return t.loi.indexOf(ma) < 0; });
    if (t.xong.length) c.push('Đã tải lên tệp minh chứng của tiêu chí: ' + t.xong.join(', ') + '.');
    if (t.loi.length === 1) c.push(t.loi[0] + ': chưa tải lên được tệp. ' + (t.chu[t.loi[0]] || 'Đề nghị thử lại.'));
    else if (t.loi.length) c.push('Chưa tải lên được tệp của tiêu chí: ' + t.loi.join(', ') + '. Mở tiêu chí, bấm nút tải lên để xem lỗi cụ thể.');
    if (cho.length) c.push('Còn tệp đã chọn nhưng CHƯA tải lên ở tiêu chí: ' + cho.join(', ') + '. Bấm "Lưu & Gửi dữ liệu" để tải tiếp.');
    msg(c.join(' '), chu || t.loi.length ? 'err' : cho.length ? 'warn' : 'ok');
  }

  function isFilled(tc) {
    return Object.keys(tc.values || {}).some(function (k) { return k !== 'ghiChu' && tc.values[k] !== '' && tc.values[k] != null; });
  }

  /** B.1.2.3 khai 0 vụ xung đột lợi ích: không cần tệp minh chứng (báo cáo rà soát đã nộp ở B.1.2.2). */
  function khongCanTep(tc) {
    return tc.ma === 'B.1.2.3' && /^0+$/.test(String(tc.values.vuPhatHien == null ? '' : tc.values.vuPhatHien).trim());
  }

  /** Tiêu chí đã có tệp mà mọi ô ghi văn bản đều trống: trả về ô cần ghi đầu tiên; không thiếu thì ''. */
  function thieuVanBan(tc) {
    if (!st.hs.duocSua || !(tc.files || []).length || pacaYes(tc.values.khongThuocDien)) return '';
    var o = (tc.fields || []).filter(function (f) { return f.k === 'vanBan' || f.vbCo; });
    return o.length && o.every(function (f) { return !String(tc.values[f.k] == null ? '' : tc.values[f.k]).trim(); }) ? o[0].k : '';
  }

  function chips(tc) {
    if (tc.kieu === 'dv') return dvChips(tc);
    var c = isFilled(tc) ? '<span class="badge ok">Đã nhập</span>' : (tc.files || []).length ? '<span class="badge warn">Đã có tệp, chưa nhập nội dung</span>' : (tc.tuyChon ? '<span class="badge">Nếu có</span>' : '<span class="badge err">Chưa nhập</span>');
    if (isFilled(tc) && thieuVanBan(tc)) c += ' <span class="badge warn">Đã có tệp, chưa ghi văn bản</span>';
    c += nhomBadge(tc);
    if ((tc.files || []).length) c += ' <span class="badge">' + pacaSoTep(tc.files) + ' tệp</span>';
    else if (khongCanTep(tc)) c += ' <span class="badge">Không phát sinh, không cần tệp</span>';
    if (tc.thamDinh) c += ' <span class="badge ' + (tc.thamDinh === 'Đạt' ? 'ok' : 'warn') + '">TĐ: ' + esc(tc.thamDinh) + '</span>';
    return c;
  }

  /** Tiêu chí kiểu dv: trạng thái tính từ văn bản + tệp (giống cách máy chủ chấm). */
  function dvChips(tc) {
    var tt = pacaDvTrangThai(tc.values, (tc.files || []).length);
    var c = tt === 'DA' && !String(tc.values.vanBan || '').trim() ? '<span class="badge warn">Đã có tệp, chưa ghi văn bản</span>' :
      tt === 'DA' ? '<span class="badge ok">Đã thực hiện</span>' :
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

  // ---------------- Sửa ô, thông báo dưới ô ----------------
  function oNhap(ma, k) { return $$('#criteria [data-k="' + k + '"]').filter(function (el) { return el.dataset.ma === ma; })[0]; }
  function truong(tc, k) { return tc.fields.filter(function (f) { return f.k === k; })[0]; }
  function dangSua(ma, k) { return st.sua[ma] && st.sua[ma][k]; }

  /** Ghi giá trị mới của một ô trên màn hình; trở về đúng giá trị đã lưu thì không còn là thay đổi chưa gửi. */
  function ghiO(tc, k, v) {
    var ma = tc.ma, g = (st.goc[ma] = st.goc[ma] || {});
    tc.values[k] = v;
    if (!g[k]) g[k] = [tc.luu[k] == null ? '' : tc.luu[k]];
    if (g[k].length === 1 && pacaBangNhau(v, tc.luu[k])) boSua(ma, k);
    else (st.sua[ma] = st.sua[ma] || {})[k] = ++st.dem;
  }
  function boSua(ma, k) {
    [st.sua, st.goc].forEach(function (o) { if (o[ma]) { delete o[ma][k]; if (!Object.keys(o[ma]).length) delete o[ma]; } });
  }
  /** Đưa giá trị vào ô nhập trên màn hình (bỏ qua ô đang có con trỏ mà nội dung như nhau). */
  function hienO(tc, k, v) {
    var el = oNhap(tc.ma, k), f = truong(tc, k), cu = tc.values[k];
    tc.values[k] = v;
    if (!el || (el === document.activeElement && pacaBangNhau(cu, v))) return;
    if (el.type === 'checkbox') el.checked = v === 'Có'; else el.value = laSo(f) ? fmtNum(v) : v;
  }

  /** Khung chữ ngay dưới một ô. html rỗng thì bỏ. */
  function veBao(el, html, sai) {
    var o = el && el.closest('[data-o]'), b = o && $('.o-bao', o);
    if (!o) return;
    el.classList.toggle('sai', !!sai);
    if (!html) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.className = 'o-bao'; o.appendChild(b); }
    if (b.noiDung !== html) { b.noiDung = html; b.innerHTML = html; } // không vẽ lại khi không đổi, tránh mất lượt bấm nút
  }
  /** loai: loi (chữ), xung (nội dung đang có trên hệ thống), nhap ({v, luc} của bản nháp), dai (đủ số ký tự). Giá trị null: bỏ thông báo loại đó. */
  function datBao(ma, k, loai, v) {
    var o = (st.bao[ma] = st.bao[ma] || {}), b = (o[k] = o[k] || {});
    if (v == null || v === false) delete b[loai]; else b[loai] = v;
    if (!Object.keys(b).length) delete o[k];
    hienBao(ma, k);
  }
  function hienBao(ma, k) {
    var b = (st.bao[ma] || {})[k] || {}, tc = tcByMa(ma), f = truong(tc, k), h = '';
    var hien = function (v) { return pacaIsBlank(v) ? '<i>(để trống)</i>' : esc(rutGon(laSo(f) ? fmtNum(v) : v)); };
    var nut = function (viec, chu, phu) { return '<button type="button" class="btn nho' + (phu ? ' vien' : '') + '" data-bviec="' + viec + '" data-bma="' + esc(ma) + '" data-bk="' + esc(k) + '">' + chu + '</button>'; };
    if (b.loi) h += '<div class="do">' + esc(b.loi) + '</div>';
    if (thieuVanBan(tc) === k) h += '<div class="vang"><b>Đã tải ' + pacaSoTep(tc.files) + ' tệp minh chứng nhưng chưa ghi thông tin văn bản.</b> Đề nghị ghi vào ô này số, ký hiệu, ngày, cơ quan ban hành, trích yếu của từng văn bản đã tải lên (mỗi văn bản một dòng), rồi bấm "Lưu & Gửi dữ liệu".</div>';
    if (b.dai) h += '<div class="vang">Ô này đã đủ ' + b.dai.toLocaleString('vi-VN') + ' ký tự, là mức tối đa. Nếu vừa dán nội dung dài, phần cuối có thể đã bị cắt: kiểm tra lại, rút gọn trích yếu.</div>';
    if (b.xung !== undefined) h += '<div class="do"><b>Chưa lưu ô này:</b> người khác vừa nhập nội dung ở ô này, trên hệ thống đang là:<div class="nd">' + hien(b.xung) + '</div>' +
      '<div class="tools">' + (f.long && !pacaIsBlank(b.xung) && !pacaIsBlank(tc.values[k]) ? nut('gop', 'Gộp cả hai') : '') + nut('lay', 'Lấy nội dung trên hệ thống', f.long) + nut('giu', 'Giữ nội dung tôi đang nhập', true) + '</div></div>';
    if (b.nhap) h += '<div class="vang"><b>Bản nháp trên máy này</b>' + (b.nhap.luc ? ' (lúc ' + esc(b.nhap.luc) + ')' : '') + ' ghi khác nội dung hiện tại:<div class="nd">' + hien(b.nhap.v) + '</div>' +
      '<div class="tools">' + nut('thay', 'Thay bằng nội dung này') + nut('bonhap', 'Bỏ bản nháp của ô này', true) + '</div></div>';
    veBao(oNhap(ma, k), h, b.loi || b.xung !== undefined);
  }
  function hienBaoHet() { Object.keys(st.bao).forEach(function (ma) { Object.keys(st.bao[ma]).forEach(function (k) { hienBao(ma, k); }); }); }

  function bamBao(e) {
    var n = e.target.closest('[data-bviec]');
    if (!n || !st.hs) return;
    var ma = n.dataset.bma, k = n.dataset.bk, viec = n.dataset.bviec, tc = tcByMa(ma), b = (st.bao[ma] || {})[k] || {};
    if (viec === 'lay') { tc.luu[k] = b.xung; boSua(ma, k); hienO(tc, k, b.xung); datBao(ma, k, 'xung', null); datBao(ma, k, 'loi', null); }
    else if (viec === 'giu' || viec === 'gop') {
      var toi = String(tc.values[k]).split('\n'), he = String(b.xung).split('\n');
      tc.luu[k] = b.xung; st.goc[ma][k].push(b.xung);
      if (viec === 'gop') { // các dòng trên hệ thống, rồi tới dòng của mình mà hệ thống chưa có
        var g = he.concat(toi.filter(function (x) { return x.trim() && !he.some(function (y) { return y.trim() === x.trim(); }); })).join('\n');
        hienO(tc, k, g); ghiO(tc, k, g);
      }
      datBao(ma, k, 'xung', null);
      msg(ma + (viec === 'gop' ? ': đã gộp hai nội dung, đề nghị xem lại rồi bấm "Lưu & Gửi dữ liệu".' : ': bấm "Lưu & Gửi dữ liệu" để ghi nội dung đang nhập thay cho nội dung trên hệ thống.'), 'info');
    }
    else { if (viec === 'thay') { ghiO(tc, k, b.nhap.v); hienO(tc, k, b.nhap.v); } datBao(ma, k, 'nhap', null); }
    markDirty(); veTieuDe(tc);
  }
  function veTieuDe(tc) {
    var sum = $('details[data-tc="' + tc.ma + '"] .chips');
    if (sum) sum.innerHTML = chips(tc);
    updateProgress();
  }

  function onEdit(e) {
    var el = e.target, tc = tcByMa(el.dataset.ma), k = el.dataset.k, f = truong(tc, k);
    var v = el.type === 'checkbox' ? (el.checked ? 'Có' : '') : docO(f, el.value.trim());
    if (el.maxLength > 0 && el.value.length >= el.maxLength) datBao(tc.ma, k, 'dai', el.maxLength);
    else if (((st.bao[tc.ma] || {})[k] || {}).dai) datBao(tc.ma, k, 'dai', null);
    if (!pacaBangNhau(v, tc.values[k])) { // rời ô mà không sửa gì thì không tính là thay đổi
      ghiO(tc, k, v);
      datBao(tc.ma, k, 'loi', null);
      markDirty(); veTieuDe(tc);
    }
    if (laSo(f) && e.type === 'change') {
      datBao(tc.ma, k, 'loi', loiO(f, v) || null);
      if (!loiO(f, v)) el.value = fmtNum(v); // hiện lại số vừa đọc được để người nhập kiểm tra
    }
  }

  /** Cập nhật dấu "Có thay đổi chưa gửi" theo các ô còn khác bản đã lưu, và bản nháp trên máy. */
  function markDirty() {
    st.dirty = !!(Object.keys(st.sua).length || st.suaVv || st.suaTt);
    $('#dirty').classList.toggle('hidden', !st.dirty);
    if (st.dirty) { clearTimeout(henNhap); henNhap = setTimeout(ghiNhap, 600); } else ghiNhap();
  }

  // ---------------- Bản nháp trên máy (phòng mất mạng, mất điện, đóng nhầm trang) ----------------
  // { kieu: 2, tab, luc, o: {mã: {ô: giá trị}}, goc, vuViec, vuViecGoc, thongTin, cho: [các bản nháp khác] }
  // tab: mã của lần mở trang, lần đăng nhập. Hai tab cùng máy nhập một đơn vị dùng chung chỗ lưu: mỗi tab chỉ thay, xóa bản nháp của mình,
  // giữ nguyên bản nháp của tab khác cho tới khi người nhập đã khôi phục hoặc bỏ (st.nhapXong).
  var henNhap = null, TAB = maTab();
  function maTab() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function khoaNhap() { return 'paca2026_nhap_' + st.hs.donVi.ma; }
  function ghiNhap() {
    clearTimeout(henNhap);
    if (!st.hs || !st.hs.duocSua) return;
    var ds = nhapDuoiO().concat(docNhap().filter(function (x) { return x.tab !== TAB && !st.nhapXong[x.tab || 'cu']; }));
    if (st.dirty) {
      var p = collect();
      ds.unshift({ kieu: 2, tab: TAB, luc: new Date().toLocaleString('vi-VN'), o: p.duLieu, goc: p.goc, vuViec: p.vuViec, vuViecGoc: p.vuViecGoc, thongTin: st.suaTt ? p.thongTin : undefined });
    }
    try {
      if (ds.length) localStorage.setItem(khoaNhap(), JSON.stringify(Object.assign({}, ds[0], { cho: ds.slice(1) }))); else localStorage.removeItem(khoaNhap());
    } catch (e) { /* bộ nhớ đầy hoặc bị chặn: bỏ qua */ }
  }
  /** Phần nháp đang hiện dưới ô (hoặc trên sổ vụ việc) mà chưa chọn thay hay bỏ. */
  function nhapDuoiO() {
    var theo = {}, ds = [];
    var ban = function (luc) { if (!theo[luc]) ds.push(theo[luc] = { kieu: 2, tab: TAB, luc: luc, o: {} }); return theo[luc]; };
    Object.keys(st.bao).forEach(function (ma) {
      Object.keys(st.bao[ma]).forEach(function (k) { var x = st.bao[ma][k].nhap, o; if (x) { o = ban(x.luc).o; (o[ma] = o[ma] || {})[k] = x.v; } });
    });
    if (st.vvNhap) ban(st.vvNhap.luc).vuViec = st.vvNhap.so;
    return ds;
  }
  /** Các bản nháp đang có, mới nhất trước. */
  function docNhap() {
    var n = null;
    try { n = JSON.parse(localStorage.getItem(khoaNhap()) || 'null'); } catch (e) { n = null; }
    if (!n || typeof n !== 'object') return [];
    var cho = Array.isArray(n.cho) ? n.cho : [];
    delete n.cho;
    return [n].concat(cho).slice(0, 10);
  }
  /**
   * So bản nháp với màn hình, trả các việc cần làm. duoc: điền thẳng vào ô được (hệ thống chưa ai ghi khác từ lúc nháp và ô chưa sửa trên màn hình);
   * không thì chỉ hiện dưới ô để người nhập chọn. Bản nháp kiểu cũ không ghi giá trị gốc: chỉ điền vào ô đang trống.
   */
  function xetNhap(ds) {
    var viec = [], thay = {};
    ds.forEach(function (n) {
      var o = (n.kieu === 2 ? n.o : n.duLieu) || {};
      Object.keys(o).forEach(function (ma) {
        var tc = tcByMa(ma);
        if (tc) tc.fields.forEach(function (f) {
          var k = f.k;
          if (!Object.prototype.hasOwnProperty.call(o[ma], k)) return;
          var v = docO(f, o[ma][k]), g = ((n.goc || {})[ma] || {})[k];
          if (pacaBangNhau(v, tc.values[k])) return;
          var duoc = !thay[ma + k] && !dangSua(ma, k) && (Array.isArray(g) ? g.some(function (x) { return pacaBangNhau(x, tc.luu[k]); }) : pacaIsBlank(tc.luu[k]));
          if (duoc) thay[ma + k] = 1; else if (pacaIsBlank(v)) return;
          viec.push({ tc: tc, k: k, v: v, goc: g, luc: n.luc, duoc: duoc });
        });
      });
      if (Array.isArray(n.vuViec) && st.hs.coSoVuViec && (n.kieu || n.phan || n.vuViec.length)) {
        var so = n.vuViec.map(docDong);
        if (khoaSo(so) !== khoaSo(st.vv)) {
          var d = !thay.VV && !st.suaVv && (Array.isArray(n.vuViecGoc) ? n.vuViecGoc.indexOf(JSON.stringify(st.vvLuu)) >= 0 : !st.vvLuu.length);
          if (d || so.length) { if (d) thay.VV = 1; viec.push({ vv: so, goc: n.vuViecGoc, luc: n.luc, duoc: d }); }
        }
      }
      var t = n.thongTin || {};
      ['nguoiNhap', 'dienThoai', 'email'].forEach(function (k) {
        if (t[k] && !thay[k] && !st.suaTt && t[k] !== $('#' + k).value.trim()) { thay[k] = 1; viec.push({ tt: k, v: t[k], duoc: true }); }
      });
    });
    return viec;
  }
  /** Sau khi đăng nhập: còn bản nháp chưa gửi thì hỏi khôi phục. */
  function hoiKhoiPhuc() {
    var box = $('#draftNote'), ds = st.hs.duocSua ? docNhap() : [];
    box.innerHTML = '';
    if (!ds.length) return;
    var xong = function () { ds.forEach(function (n) { st.nhapXong[n.tab || 'cu'] = 1; }); };
    if (!xetNhap(ds).some(function (x) { return !x.tt; })) { xong(); ghiNhap(); return; } // nội dung nháp đã có đủ trên hệ thống
    box.innerHTML = '<div class="alert warn"><b>Máy này còn phần nhập dở chưa gửi</b> (lưu nháp lúc ' + esc(ds[0].luc) + '). ' +
      'Khôi phục để tiếp tục, kiểm tra lại rồi bấm "Lưu & Gửi dữ liệu". Ô nào trên hệ thống đã có nội dung khác thì được giữ nguyên, bản nháp hiện ngay dưới ô để đối chiếu.' +
      '<div class="tools" style="margin-top:8px"><button class="btn nho" id="btnKhoiPhuc" type="button">Khôi phục phần nhập dở</button>' +
      '<button class="btn phu nho" id="btnBoNhap" type="button">Bỏ bản nháp</button></div></div>';
    $('#btnKhoiPhuc').onclick = function () { box.innerHTML = ''; xong(); khoiPhuc(ds); };
    $('#btnBoNhap').onclick = function () { box.innerHTML = ''; xong(); ghiNhap(); };
  }
  function khoiPhuc(ds) {
    var viec = xetNhap(ds), dien = 0, mo = {};
    viec.forEach(function (x) {
      if (x.tt) { $('#' + x.tt).value = x.v; st.suaTt++; return; }
      if (x.duoc) dien++;
      if (x.vv) {
        if (!x.duoc) { st.vvNhap = st.vvNhap || { so: x.vv, luc: x.luc }; return; }
        st.vv = chepSo(x.vv); st.suaVv++;
        (x.goc || []).forEach(function (g) { if (st.vvGoc.indexOf(g) < 0) st.vvGoc.push(g); });
        return;
      }
      if (x.duoc) { ghiO(x.tc, x.k, x.v); if (x.goc && dangSua(x.tc.ma, x.k)) st.goc[x.tc.ma][x.k] = x.goc.slice(); }
      else if (!((st.bao[x.tc.ma] || {})[x.k] || {}).nhap) { datBao(x.tc.ma, x.k, 'nhap', { v: x.v, luc: x.luc }); mo[x.tc.ma] = 1; }
      if (loiO(truong(x.tc, x.k), x.v) && x.duoc) datBao(x.tc.ma, x.k, 'loi', loiO(truong(x.tc, x.k), x.v));
    });
    var dangMo = $$('details.tc[open]').map(function (d) { return d.dataset.tc; }), n = Object.keys(mo).length + (st.vvNhap ? 1 : 0);
    renderCriteria(); renderVuViec(); updateProgress(); hienBaoHet(); markDirty();
    $$('details.tc').forEach(function (d) { d.open = dangMo.indexOf(d.dataset.tc) >= 0 || !!mo[d.dataset.tc]; });
    msg((dien ? 'Đã khôi phục phần nhập dở. ' : '') + (n ? 'Có nội dung nháp khác với nội dung hiện tại ở: ' + Object.keys(mo).concat(st.vvNhap ? ['sổ vụ việc'] : []).join(', ') + ' (xem khung vàng dưới ô để chọn). ' : '') +
      'Kiểm tra lại rồi bấm "Lưu & Gửi dữ liệu".', 'warn');
  }

  function updateProgress() {
    var list = st.hs.tieuChi.filter(function (t) { return !t.tuyChon; });
    var n = list.filter(isFilled).length;
    var canTep = list.filter(function (t) { return (t.files || []).length || !khongCanTep(t); });
    var coTep = canTep.filter(function (t) { return (t.files || []).length; }).length;
    $('#progTxt').textContent = n + '/' + list.length + ' tiêu chí bắt buộc đã nhập; ' + coTep + '/' + canTep.length + ' tiêu chí có file minh chứng';
    nhacVanBan();
    $('#progBar').style.width = (list.length ? Math.round(n / list.length * 100) : 0) + '%';
  }

  /** Nhắc các tiêu chí đã tải tệp mà chưa ghi văn bản: dưới từng ô và khung đầu trang (bấm mã để tới tiêu chí). */
  function nhacVanBan() {
    var thieu = [];
    st.hs.tieuChi.forEach(function (tc) {
      if (thieuVanBan(tc)) thieu.push(tc.ma);
      (tc.fields || []).forEach(function (f) { if (f.k === 'vanBan' || f.vbCo) hienBao(tc.ma, f.k); });
    });
    var h = thieu.length ? '<div class="alert nhac">' + thieu.length + ' tiêu chí đã tải tệp minh chứng nhưng chưa ghi thông tin văn bản (số, ký hiệu, ngày, cơ quan ban hành, trích yếu). Đề nghị bấm vào từng mã dưới đây để ghi bổ sung, rồi bấm "Lưu & Gửi dữ liệu":<div class="tools" style="margin-top:6px">' +
      thieu.map(function (ma) { return '<button class="btn nho vien" type="button" data-toivb="' + esc(ma) + '">' + esc(ma) + '</button>'; }).join('') + '</div></div>' : '';
    if (nhacVanBan.cu !== h) { nhacVanBan.cu = h; $('#vbNote').innerHTML = h; }
  }
  $('#vbNote').onclick = function (e) {
    var n = e.target.closest('[data-toivb]'), tc = n && st.hs && tcByMa(n.dataset.toivb), k = tc && thieuVanBan(tc);
    if (!k) return;
    var el = oNhap(tc.ma, k); el.closest('details').open = true;
    el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
  };

  /** Chỉ gồm các ô đã sửa từ lần lưu gần nhất, kèm giá trị gốc đã biết (phan: 2, xem apiLuu_ ở máy chủ). */
  function collect() {
    var data = {}, goc = {}, vv = st.hs.coSoVuViec && st.suaVv;
    Object.keys(st.sua).forEach(function (ma) {
      var tc = tcByMa(ma);
      data[ma] = {}; goc[ma] = {};
      Object.keys(st.sua[ma]).forEach(function (k) { data[ma][k] = tc.values[k] == null ? '' : tc.values[k]; goc[ma][k] = st.goc[ma][k].slice(); });
    });
    return {
      phan: 2,
      thongTin: { nguoiNhap: $('#nguoiNhap').value.trim(), dienThoai: $('#dienThoai').value.trim(), email: $('#email').value.trim() },
      duLieu: data, goc: goc,
      vuViec: vv ? chepSo(st.vv) : undefined, vuViecGoc: vv ? st.vvGoc.slice() : undefined
    };
  }

  /** Ghi nhớ nội dung vừa gửi: nếu máy chủ đã ghi mà trả lời không về tới (rớt mạng), lần gửi sau không bị coi là máy khác ghi. */
  function nhoDaGui(p) {
    Object.keys(p.duLieu).forEach(function (ma) { Object.keys(p.duLieu[ma]).forEach(function (k) { if (dangSua(ma, k)) st.goc[ma][k].push(p.duLieu[ma][k]); }); });
    if (p.vuViec) try { st.vvGoc.push(JSON.stringify(pacaCleanVuViec(p.vuViec))); } catch (e) { /* sổ còn ô sai: máy chủ không ghi */ }
  }

  /** Cập nhật màn hình theo kết quả lưu của từng ô; trả về các chỗ chưa lưu được [{ten, el}]. dem: số thứ tự lần sửa của từng ô lúc gửi. */
  function nhanKetQua(res, p, dem, guiVv) {
    var hong = [];
    Object.keys(p.duLieu).forEach(function (ma) {
      var tc = tcByMa(ma), gt = (res.giaTri || {})[ma], da = (res.daLuu || {})[ma] || [];
      if (!gt) return;
      tc.fields.forEach(function (f) {
        var k = f.k, sv = gt[k] == null ? '' : gt[k], lan = dangSua(ma, k);
        if (lan && da.indexOf(k) < 0) return; // chưa lưu, giữ nguyên trên màn hình
        tc.luu[k] = sv;
        if (lan) { datBao(ma, k, 'loi', null); datBao(ma, k, 'xung', null); }
        if (lan && lan !== (dem[ma] || {})[k]) { st.goc[ma][k] = [sv]; return; } // vừa sửa tiếp trong lúc đang lưu
        boSua(ma, k); hienO(tc, k, sv);
      });
      veTieuDe(tc);
    });
    if (res.vuViec) {
      var veLai = !!st.vvXung || Object.keys(st.baoVv).length > 0;
      datSoHeThong(res.vuViec); st.baoVv = {}; st.vvXung = null;
      if (st.suaVv === guiVv) {
        st.suaVv = 0;
        if (khoaSo(st.vv) !== khoaSo(res.vuViec) || st.vv.length !== res.vuViec.length) { st.vv = chepSo(res.vuViec); veLai = true; }
      }
      if (veLai) renderVuViec(); // không vẽ lại khi không cần, để không mất con trỏ đang gõ
    }
    (res.loi || []).forEach(function (x) {
      if (x.ma === 'VV') {
        if (x.xungDot) st.vvXung = x.dangCo || [];
        else if (x.dong !== undefined) st.baoVv = Object.assign({}, st.baoVv, taoCap(x.dong + '|' + x.k, x.loi));
        renderVuViec();
        hong.push({ ten: 'sổ vụ việc' + (x.dong !== undefined ? ' (dòng ' + (x.dong + 1) + ')' : ''), loi: x.loi, el: $(x.dong !== undefined ? '#vuViecBox [data-vv="' + x.dong + '"][data-k="' + x.k + '"]' : x.xungDot ? '#vuViecBox .alert.err' : '#vuViecBox') });
        return;
      }
      datBao(x.ma, x.k, x.xungDot ? 'xung' : 'loi', x.xungDot ? x.dangCo : x.loi);
      hong.push({ ten: x.ma, loi: x.loi, el: oNhap(x.ma, x.k) });
    });
    return hong;
  }
  function taoCap(k, v) { var o = {}; o[k] = v; return o; }

  /**
   * Lưu & Gửi dữ liệu. tuDong: tự lưu, không chuyển con trỏ, không cuộn trang (true: sau khi tải tệp; 'cuoi': cuối lượt guiHet, nơi gọi tự báo kết quả).
   * Trả Promise({ chu: câu báo nếu còn ô chưa lưu được }).
   * st.luotLuu: lượt lưu đang chờ kết quả. Quá CHO_LUU hoặc máy báo mất mạng thì mở lại nút để bấm lại được, vẫn chờ kết quả lượt đó
   * (máy chủ bận có thể trả lời muộn). Bấm lại thì hủy lượt cũ; máy chủ ghi trùng nội dung cũng không sinh dữ liệu thừa.
   */
  var CHO_LUU = 30000;
  function save(tuDong) {
    if (st.saving) return Promise.resolve({});
    var p = collect(), hs = st.hs;
    if (!p.thongTin.nguoiNhap || !p.thongTin.dienThoai) {
      msg((tuDong ? 'Đã tải tệp lên nhưng phần chữ đã nhập CHƯA được lưu. ' : 'CHƯA lưu được. ') + 'Nhập họ tên và số điện thoại người nhập liệu ở đầu trang, rồi bấm "Lưu & Gửi dữ liệu".', 'warn');
      if (!tuDong) $('#nguoiNhap').focus();
      return Promise.reject(new Error('cần ghi họ tên và số điện thoại người nhập liệu ở đầu trang.'));
    }
    var dem = JSON.parse(JSON.stringify(st.sua)), guiVv = st.suaVv, guiTt = st.suaTt;
    nhoDaGui(p);
    var cu = st.luotLuu, luot = { huy: {} };
    var conLuot = function () { return st.luotLuu === luot; }; // không còn: đã bấm lưu lại, đăng xuất hoặc chuyển đơn vị trong lúc chờ
    st.luotLuu = luot;
    if (cu && cu.huy.dung) cu.huy.dung();
    st.saving = true;
    $('#btnSave').disabled = true;
    msg('Đang lưu dữ liệu...', 'info');
    luot.moSom = function () {
      if (!conLuot() || !st.saving) return;
      moNutLuu();
      msg(navigator.onLine === false ? 'Chưa lưu được: ' + MAT_MANG : 'Chưa nhận được trả lời của máy chủ (mạng chậm, mất mạng hoặc hệ thống đang bận), CHƯA xác nhận đã lưu. ' +
        'Nội dung vẫn còn trên màn hình và đã lưu nháp trên máy này. Kiểm tra mạng rồi bấm "Lưu & Gửi dữ liệu" để gửi lại.', 'warn');
    };
    var hen = setTimeout(luot.moSom, CHO_LUU);
    return st.viecLuu = api('luu', p, luot.huy).then(function (res) {
      if (!conLuot()) throw Object.assign(new Error('đã thay bằng lượt gửi mới.'), { dung: true });
      var hong = nhanKetQua(res, p, dem, guiVv), luc = res.capNhatLuc;
      if (res.coLuu) {
        if (st.suaTt === guiTt) st.suaTt = 0;
        Object.assign(hs.donVi, p.thongTin, { trangThai: 'Đã gửi', nopLuc: luc });
        renderTrangThai();
      }
      markDirty();
      if (hong.length) {
        var ten = hong.map(function (x) { return x.ten; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
        var chu = (tuDong === true ? 'Đã tải tệp lên. ' : '') + (res.coLuu ? 'Đã lưu các phần hợp lệ lúc ' + luc + '. ' : '') + 'CHƯA lưu ' + hong.length + ' chỗ ở: ' + ten.join(', ') +
          (hong.length === 1 ? ' - ' + hong[0].loi : '') + ' Xem chữ đỏ dưới ô, xử lý rồi bấm "Lưu & Gửi dữ liệu" lại.';
        msg(chu, 'err');
        if (!tuDong && hong[0].el) {
          var d = hong[0].el.closest('details.tc'); if (d) d.open = true;
          hong[0].el.scrollIntoView({ block: 'center' });
          if (hong[0].el.matches('input,textarea,select')) hong[0].el.focus({ preventScroll: true });
        }
        return { chu: chu };
      }
      var thieu = hs.tieuChi.filter(function (tc) { return (tc.files || []).length && !isFilled(tc); }).map(function (tc) { return tc.ma; });
      var ct = (/\((.*)\)/.exec(res.message || '') || [])[1] || ''; // "3 tiêu chí có thay đổi; sổ vụ việc 2 dòng"
      if (/^0 tiêu chí có thay đổi$/.test(ct)) ct = 'không có thay đổi so với lần lưu trước';
      msg((tuDong ? 'Đã tải tệp lên. ' : '') + cauDaLuu(luc) + (ct ? ' (' + ct + ')' : '') + '.' +
        (st.dirty ? ' Có nội dung vừa sửa trong lúc lưu, bấm "Lưu & Gửi dữ liệu" lần nữa.' : '') +
        (!tuDong && thieu.length ? ' Lưu ý: ' + thieu.length + ' tiêu chí đã có tệp nhưng các ô nội dung còn TRỐNG: ' + thieu.join(', ') + '.' : ''),
        st.dirty || (!tuDong && thieu.length) ? 'warn' : 'ok');
      return {};
    }).then(function (kq) { clearTimeout(hen); st.luotLuu = null; moNutLuu(); return kq; }, function (e) {
      clearTimeout(hen);
      if (!conLuot()) throw e;
      st.luotLuu = null; moNutLuu();
      msg('Chưa lưu được: ' + (e.mang ? MAT_MANG : e.message + (e.quaHan ? ' Nội dung vẫn còn trên màn hình.' : '')), 'err');
      throw e;
    });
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
    veTieuDe(tc);
  }

  // ---------------- Sổ vụ việc ----------------
  // st.vv: sổ trên màn hình; st.vvLuu: sổ trên hệ thống theo lần đọc gần nhất; st.vvGoc: các bản sổ trang này đã biết (JSON), gửi kèm khi lưu
  function chepSo(so) { return so.map(function (r) { return Object.assign({}, r); }); }
  function datSoHeThong(so) { st.vvLuu = chepSo(so); st.vvGoc = [JSON.stringify(so)]; }
  /** Chuỗi so sánh một dòng: không phụ thuộc thứ tự ô, bỏ ô trống, số đã đọc. */
  function khoaDong(r) { return JSON.stringify(PACA_VU_VIEC_FIELDS.map(function (f) { return String(docO(f, r[f.k])).trim(); })); }
  function khoaSo(so) { var trong = khoaDong({}); return so.map(khoaDong).filter(function (x) { return x !== trong; }).join('\n'); }
  function docDong(r) {
    var o = {};
    PACA_VU_VIEC_FIELDS.forEach(function (f) { var v = r ? docO(f, r[f.k]) : ''; if (!pacaIsBlank(v)) o[f.k] = v; });
    return o;
  }
  function coDong(so, r) { var k = khoaDong(r); return so.some(function (x) { return khoaDong(x) === k; }); }

  /** Nút trên khung "sổ khác nhau". */
  function chonSo(viec) {
    var he = st.vvXung;
    if (viec === 'gop') { // giữ dòng của mình; thêm dòng máy khác mới ghi; bỏ dòng máy khác đã xóa, sửa mà mình không động tới
      var cu = st.vvLuu;
      st.vv = st.vv.filter(function (r) { return !coDong(cu, r) || coDong(he, r); })
        .concat(chepSo(he.filter(function (r) { return !coDong(cu, r) && !coDong(st.vv, r); })));
      var goc = st.vvGoc.concat([JSON.stringify(he)]);
      datSoHeThong(he); st.vvGoc = goc; st.vvXung = null; st.suaVv++;
      msg('Đã gộp hai sổ vụ việc. Kiểm tra lại các dòng rồi bấm "Lưu & Gửi dữ liệu".', 'warn');
    } else if (viec === 'lay') { datSoHeThong(he); st.vv = chepSo(he); st.vvXung = null; st.suaVv = 0; }
    else {
      if (viec === 'gopnhap') { st.vv = st.vv.concat(chepSo(st.vvNhap.so.filter(function (r) { return !coDong(st.vv, r); }))); st.suaVv++; }
      st.vvNhap = null;
    }
    st.baoVv = {};
    renderVuViec(); markDirty();
  }
  function soKhacHtml() {
    var h = '';
    if (st.vvXung) h += '<div class="alert err"><b>Sổ vụ việc trên màn hình CHƯA được lưu:</b> người khác vừa cập nhật sổ. Trên hệ thống đang có ' + st.vvXung.length + ' vụ việc: ' +
      (st.vvXung.map(function (r) { return '"' + esc(rutGon(r.moTa || '').slice(0, 80)) + '"'; }).join('; ') || '(trống)') + '.' +
      '<div class="tools" style="margin-top:8px"><button type="button" class="btn nho" data-sviec="gop">Gộp hai sổ</button><button type="button" class="btn nho vien" data-sviec="lay">Bỏ sổ trên màn hình, lấy sổ trên hệ thống</button></div></div>';
    if (st.vvNhap) h += '<div class="alert warn"><b>Bản nháp trên máy này</b>' + (st.vvNhap.luc ? ' (lúc ' + esc(st.vvNhap.luc) + ')' : '') + ' có sổ vụ việc khác với sổ hiện tại: ' +
      st.vvNhap.so.map(function (r) { return '"' + esc(rutGon(r.moTa || '').slice(0, 80)) + '"'; }).join('; ') + '.' +
      '<div class="tools" style="margin-top:8px"><button type="button" class="btn nho" data-sviec="gopnhap">Thêm các dòng còn thiếu từ bản nháp</button><button type="button" class="btn nho vien" data-sviec="bonhap">Bỏ bản nháp này</button></div></div>';
    return h;
  }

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
        F.map(function (f) { return '<div data-o class="' + (f.w === 'rong' ? 'rong' : '') + '"><label>' + esc(f.t) + '</label>' + vvInput(f, r[f.k], i, dis) + '</div>'; }).join('') +
        '</div></div>';
    }).join('');
    box.innerHTML = '<div class="nhom1">SỔ VỤ VIỆC THAM NHŨNG, LÃNG PHÍ, TIÊU CỰC PHÁT HIỆN TRONG KỲ (phục vụ C.1, C.2, D.1, D.2, D.4)</div>' +
      '<div class="card"><div class="alert warn" style="margin-top:0">Mỗi vụ việc phát hiện trong kỳ ghi <b>một dòng</b>. <b>Không ghi họ tên, chức vụ cụ thể, ' +
      'số giấy tờ hay thông tin nhận dạng cá nhân</b>; chỉ tóm tắt nội dung (ví dụ: "Sai phạm trong quản lý, sử dụng đất tại thôn X"). ' +
      'Vụ việc đang xác minh có yêu cầu giữ bí mật hoặc có nội dung mật thì không kê khai tại đây. Nếu không có vụ việc, để trống.</div>' +
      soKhacHtml() + (items || '<p class="muted">Chưa kê khai vụ việc nào.</p>') +
      (dis ? '' : '<button type="button" class="btn nho" id="btnVvAdd">+ Thêm vụ việc</button>') +
      '<div id="vvDoiChieu" style="margin-top:12px"></div></div>';
    $$('#vuViecBox [data-vv]').forEach(function (el) { el.addEventListener('input', onVvEdit); el.addEventListener('change', onVvEdit); });
    Object.keys(st.baoVv).forEach(function (x) {
      var p = x.split('|');
      veBao($('#vuViecBox [data-vv="' + p[0] + '"][data-k="' + p[1] + '"]'), '<div class="do">' + esc(st.baoVv[x]) + '</div>', true);
    });
    $$('#vuViecBox [data-sviec]').forEach(function (b) { b.addEventListener('click', function () { chonSo(b.dataset.sviec); }); });
    $$('#vuViecBox [data-vvdel]').forEach(function (b) {
      b.addEventListener('click', function () { st.vv.splice(Number(b.dataset.vvdel), 1); st.suaVv++; st.baoVv = {}; markDirty(); renderVuViec(); });
    });
    var add = $('#btnVvAdd');
    if (add) add.addEventListener('click', function () {
      if (st.vv.length >= 200) { msg('Sổ vụ việc tối đa 200 dòng.', 'warn'); return; }
      st.vv.push({}); renderVuViec();
      var last = $$('#vuViecBox .vv').pop(); if (last) last.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    renderDoiChieu();
  }

  function onVvEdit(e) {
    var el = e.target, i = el.dataset.vv, k = el.dataset.k, r = st.vv[Number(i)], f = PACA_VU_VIEC_FIELDS.filter(function (x) { return x.k === k; })[0], v = docO(f, el.value.trim());
    if (!pacaBangNhau(v, r[k])) {
      if (v === '') delete r[k]; else r[k] = v;
      st.suaVv++;
      delete st.baoVv[i + '|' + k]; veBao(el, '');
      markDirty(); renderDoiChieu();
    }
    if (el.maxLength > 0 && el.value.length >= el.maxLength) veBao(el, '<div class="vang">Ô này đã đủ ' + el.maxLength.toLocaleString('vi-VN') + ' ký tự, là mức tối đa. Nếu vừa dán nội dung dài, phần cuối có thể đã bị cắt.</div>');
    if (laSo(f) && e.type === 'change') {
      var loi = loiO(f, v);
      if (loi) { st.baoVv[i + '|' + k] = loi; veBao(el, '<div class="do">' + esc(loi) + '</div>', true); } else el.value = fmtNum(v);
    }
  }

  function renderDoiChieu() {
    var box = $('#vvDoiChieu');
    if (!box || typeof pacaDoiChieuVuViec !== 'function') return;
    var vals = {};
    st.hs.tieuChi.forEach(function (tc) { vals[tc.ma] = tc.values; });
    var rows = pacaDoiChieuVuViec(st.vv, vals, function (v) { var n = pacaDocSo(v, true); return isNaN(n) ? 0 : n; });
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
    if (kind === 'word') { window.PACA_PHIEU.word(hs); msg('Đã tạo tệp Word' + (st.dirty ? ' (gồm cả nội dung chưa lưu - nhớ bấm Lưu & Gửi dữ liệu)' : '') + '.', 'ok'); }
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
    ['#nguoiNhap', '#dienThoai', '#email'].forEach(function (s) { $(s).addEventListener('input', function () { st.suaTt++; markDirty(); }); });
    $('#criteria').addEventListener('click', bamBao);
    window.addEventListener('beforeunload', function (e) { if (st.dirty) ghiNhap(); if (st.dirty || ghepTep.dsCho().length) { e.preventDefault(); e.returnValue = ''; } });
    var bao = function () {
      var off = navigator.onLine === false;
      $('#netNote').classList.toggle('hidden', !off);
      if (off && st.luotLuu) st.luotLuu.moSom(); // đang lưu mà mất mạng: mở lại nút ngay
      if (!off && st.hs && st.dirty) msg('Đã có mạng trở lại. Bấm "Lưu & Gửi dữ liệu" để lưu phần chưa lưu.', 'warn');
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
      vaoLai();
    }
  }

  /** Tải lại trang khi đang trong phiên: máy chủ chậm hay lỗi thì giữ phiên, cho thử lại, không bắt đăng nhập lại. */
  function vaoLai() {
    var o = $('#dangTai');
    $('#loginCard').classList.add('hidden'); o.classList.remove('hidden');
    o.innerHTML = '<div class="alert info">Đang tải dữ liệu của đơn vị, vui lòng chờ...</div>';
    api('hoSo', {}).then(showForm).catch(function (e) {
      if (e.hetPhien) return; // logout(true) đã đưa về khung đăng nhập
      o.innerHTML = '<div class="alert err">Chưa tải được dữ liệu của đơn vị: ' + esc(e.message) + ' Phiên đăng nhập và phần nhập dở vẫn còn.</div>' +
        '<div class="tools"><button type="button" class="btn" id="btnThuLai">Thử lại</button><button type="button" class="btn vien" id="btnVaoKhac">Đăng nhập lại</button></div>';
      $('#btnThuLai').onclick = vaoLai;
      $('#btnVaoKhac').onclick = function () { st.token = ''; sessionStorage.removeItem(KEY); o.classList.add('hidden'); $('#loginCard').classList.remove('hidden'); };
    });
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
    napTep('demo/demo-loader.js?v=luu12').then(function () { return window.PACA_DEMO_READY; })
      .then(function () { return napTep('mau/mau-du-lieu.js?v=luu6'); })
      .then(start, function (e) { $('#loginNote').innerHTML = '<div class="alert err">' + esc(e.message) + '</div>'; });
  } else if (DEMO && !window.PACA_DEMO_API) {
    var s = document.createElement('script');
    s.src = 'demo/demo-loader.js?v=luu12';
    s.onload = function () { window.PACA_DEMO_READY.then(start); };
    document.head.appendChild(s);
  } else {
    document.addEventListener('DOMContentLoaded', start);
  }
})();
