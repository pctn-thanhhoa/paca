/* Khung hướng dẫn bên cạnh mỗi tiêu chí, dùng chung cho trang nhập liệu và trang thẩm định để người rà soát thấy đúng nội dung
 * đơn vị được hướng dẫn. Nội dung lấy từ tc.hdDv do máy chủ trả (gas/02b_HuongDanDonVi.js, gas/02_HuongDan.js). */
(function (g) {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function hdHtml(tc) {
    var h = tc.hdDv || {}, parts = [];
    if (h.qd) parts.push('<p><b>Quyết định 47 yêu cầu:</b> ' + esc(h.qd) + '</p>');
    if (tc.kieu === 'dv') parts.push('<p><b>Cách nhập:</b> ghi số, ký hiệu, ngày, trích yếu các văn bản dưới đây vào ô "Văn bản, tài liệu minh chứng", chọn tệp PDF của <b>tất cả</b> các văn bản đó (xếp theo thứ tự đã ghi), bấm Tải lên, rồi bấm Lưu &amp; Gửi dữ liệu. Đã tải tệp minh chứng là đơn vị <b>đã thực hiện</b>. Không thuộc diện thì đánh dấu ô "không thuộc diện" và ghi lý do.</p>');
    else if (h.lam) parts.push('<p><b>Cách nhập:</b> ' + esc(h.lam) + '</p>');
    if ((h.tl || []).length) parts.push('<p><b>Văn bản, tài liệu cần tải lên</b> (ban hành trong kỳ 15/12/2025 – 14/12/2026; chọn được nhiều tệp PDF, bổ sung được nhiều lần):</p><ul>' + h.tl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
    if (h.loi) parts.push('<p class="loi"><b>Tránh lỗi:</b> ' + esc(h.loi) + '</p>');
    if (h.luuYDo) parts.push('<p class="luuy-do"><b>Lưu ý:</b> ' + esc(h.luuYDo) + '</p>');
    if (h.luuY) parts.push('<p><b>Lưu ý:</b> ' + esc(h.luuY) + '</p>');
    if (h.canCu) parts.push('<p class="muted"><b>Căn cứ:</b> ' + esc(h.canCu) + '</p>');
    return '<div class="hd">' + parts.join('') + '</div>';
  }

  g.PACA_HD_HTML = hdHtml;
  if (typeof module !== 'undefined' && module.exports) module.exports = hdHtml;
})(typeof window !== 'undefined' ? window : globalThis);
