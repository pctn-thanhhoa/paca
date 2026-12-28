/* PACA 2026 - Gọi máy chủ (Apps Script), dùng chung cho trang chính, trang nhập liệu và trang rà soát.
 * Có giới hạn thời gian chờ; máy chủ bận hoặc trả trang báo lỗi của Google thì tự gửi lại (tối đa 2 lần) với thao tác gửi lại không sinh
 * dữ liệu trùng. Lỗi trả về là Error có thêm: hetPhien, files (máy chủ gửi kèm), ban (hệ thống bận), mang (không kết nối được), quaHan,
 * dung (nơi gọi đã hủy lượt này).
 */
(function (goc) {
  'use strict';
  var PHUT = 60000;
  /** Đọc dữ liệu, hoặc ghi mà lặp lại cũng ra cùng kết quả. Tải lên, xóa tệp không nằm trong số này. */
  var LAP_DUOC = /^(danhMuc|dangNhap|hoSo|xemDonVi|layTep|luu|tdDangNhap|tdTongQuan|tdDonVi|tdTinh|tdLayTepTinh|tdLuu|tdLuuTinh)$/;

  /** Thời gian chờ tối đa (ms). Tải lên: thêm theo dung lượng (tính mạng chậm 40 KB/giây), không quá 10 phút. */
  function hanCho(body) {
    if (body.base64) return Math.min(10 * PHUT, 2 * PHUT + Math.round(body.base64.length / 40));
    if (body.action === 'tdXuatPhuBieu') return 7 * PHUT;
    return /LayTep|layTep/.test(body.action) ? 5 * PHUT : 2 * PHUT;
  }
  function loi(chu, them) { return Object.assign(new Error(chu), them); }

  function quaMang(url, body, dung) {
    return fetch(url, { method: 'POST', body: JSON.stringify(body), redirect: 'follow', signal: dung ? dung.signal : undefined })
      .then(function (r) { return r.text().then(function (t) { return { r: r, t: t }; }); })
      .catch(function () { throw loi('không kết nối được máy chủ. Kiểm tra kết nối mạng rồi thử lại.', { mang: true }); })
      .then(function (x) {
        var res = null;
        try { res = JSON.parse(x.t); } catch (e) { /* trang HTML báo lỗi của Google */ }
        if (!x.r.ok || !res || typeof res !== 'object') throw loi('máy chủ đang quá tải hoặc tạm gián đoạn' + (x.r.ok ? '' : ' (' + x.r.status + ')') + ', vui lòng thử lại sau ít phút.', { tam: true });
        return res;
      });
  }

  function loiDung() { return loi('đã thay bằng lượt gửi mới.', { dung: true }); }

  function motLan(url, body, gia, huy) {
    var hen, dung = typeof AbortController === 'function' ? new AbortController() : null, ms = hanCho(body);
    var het = new Promise(function (_, ko) {
      hen = setTimeout(function () {
        ko(loi('máy chủ chưa trả lời sau ' + Math.round(ms / PHUT) + ' phút, đã ngừng chờ. Đề nghị thử lại.', { quaHan: true }));
        if (dung) dung.abort();
      }, ms);
      if (huy) huy.dung = function () { huy.da = true; ko(loiDung()); if (dung) dung.abort(); };
    });
    return Promise.race([gia ? gia(body) : quaMang(url, body, dung), het]).then(function (res) {
      clearTimeout(hen);
      if (!res || !res.success) throw loi((res && res.message) || 'Có lỗi xảy ra.', { files: res && res.files, hetPhien: !!(res && res.hetPhien), ban: !!(res && res.ban) });
      return res;
    }, function (e) { clearTimeout(hen); throw e; });
  }

  /**
   * gia: hàm giả lập API ở chế độ thử nghiệm (không có thì gọi máy chủ thật).
   * huy (không bắt buộc): đối tượng rỗng; gọi huy.dung() để bỏ lượt này, kể cả các lần tự gửi lại.
   */
  function goi(url, body, gia, huy) {
    function thu(lan) {
      if (huy && huy.da) return Promise.reject(loiDung());
      return motLan(url, body, gia, huy).catch(function (e) {
        var coMang = typeof navigator === 'undefined' || navigator.onLine !== false;
        var lap = e.ban || (LAP_DUOC.test(body.action) && (e.tam || (e.mang && coMang)));
        if (!lap || lan >= 2) throw e;
        return new Promise(function (ok) { setTimeout(ok, (lan ? 4000 : 1500) + Math.random() * 2500); }).then(function () { return thu(lan + 1); });
      });
    }
    return thu(0);
  }

  goc.PACA_GOI = goi;
})(typeof window !== 'undefined' ? window : globalThis);
