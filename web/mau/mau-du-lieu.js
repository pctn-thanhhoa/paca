/* Đơn vị mẫu để các xã, phường tham khảo cách nhập (mở bằng nhap-lieu.html?mau=XA). Dữ liệu tĩnh, không đọc, không ghi máy chủ.
 *
 * - Tài liệu mẫu (T): văn bản của sở, ngành trong thư mục hồ sơ đánh giá năm 2025; id là mã tệp Google Drive,
 *   mở được bằng đường dẫn; tenGoc đặt lại cho dễ hiểu. Số, ngày, trích yếu ghi ở ô "Văn bản" phải đúng với chính tệp được gắn.
 * - Chỉ gắn tệp đúng loại theo hướng dẫn của tiêu chí; không tìm thấy thì để mẫu cách ghi, không gắn tệp thay thế.
 * - Không gắn tệp có thông tin cá nhân (quyết định kỷ luật, danh sách kê khai, hồ sơ vụ việc). Nhóm C, D chỉ minh họa cách ghi.
 * - Số liệu là ví dụ; số liệu C.1, C.2, D.2, D.4.2 phải khớp sổ vụ việc (tests/mau.test.js kiểm tra).
 * - Văn bản chưa có thật ghi dấu "…" ở số, ngày và chú "(ví dụ cách ghi)"; không đặt số, ngày giả.
 */
(function () {
  var T = {
    cv6012: { id: '1CSudXPX7YUapCjkShsI9R40aw5g4EoeY', tenGoc: 'CV 6012-SYT-VP bao cao ket qua ra soat van ban QPPL.pdf', kb: 735 },
    cv5635: { id: '1IXl7vtYXQqsfN-9Nn-hlR1sHxGTSHaxG', tenGoc: 'CV 5635-SYT-VP trien khai ra soat van ban QPPL.pdf', kb: 491 },
    qd410: { id: '1xH0cEm-Ve2gBIkeYh1Nn2P_upUEnRnUP', tenGoc: 'QD 410-QD-SYT ban hanh Chuong trinh THTK CLP 2025.pdf', kb: 600 },
    bc958: { id: '1XiStmqr-I87RhLFKbAqaf6NnNisX4f22', tenGoc: 'BC 958-SYT-KHTC ket qua THTK CLP 2025.pdf', kb: 983 },
    kh922: { id: '1p7ZpvxrXW2dp_ySIffGr4llJ5KD2BQrw', tenGoc: 'KH 922-KH-SYT pho bien giao duc phap luat 2025.pdf', kb: 419 },
    kh987: { id: '1ddmMSL1GWkuF6UeMf8nZGc-sZIFAfFfz', tenGoc: 'KH 987-KH-SYT cong tac PCTNTC 2025.pdf', kb: 581 },
    bc123: { id: '1KTwG0kUzpBEvvr8FXaGrb21is36Sr74E', tenGoc: 'BC 123-BC-SYT ket qua PBGDPL 2025.pdf', kb: 454 },
    bc9013: { id: '1rAffR2DstpI8LJ5ykmNHtSMaHtEtu8Po', tenGoc: 'BC 9013-BC-SYT ket qua PCTN 2025.pdf', kb: 750 },
    kh599: { id: '1LfwhFkLNYLsDI2YP0XRhr_xN5G8ZyfHI', tenGoc: 'KH 599-KH-SYT theo doi thi hanh phap luat 2025.pdf', kb: 668 },
    bc9023: { id: '1AHLJEmi9tl5FY5uXGCfbZBRRbcozl_zz', tenGoc: 'BC 9023-BC-SYT ket qua theo doi thi hanh phap luat 2025.pdf', kb: 950 },
    tb08: { id: '1iLEoC9hrv2eMAk5jowjkbe4n7KYhT5AJ', tenGoc: 'TB 08-TB-SNgV niem yet thu tuc hanh chinh.pdf', kb: 779 },
    bc185: { id: '1fZVlXI5tWx5kyYh2hHuvmEKGb4jzpUte', tenGoc: 'BC 185-BC-SNgV ket qua kiem soat TTHC 2025.pdf', kb: 758 },
    tb3609: { id: '1ywV07GF3dRYVw6NR5OvK24t4W_Jwpa8y', tenGoc: 'TB 3609-TB-SGDDT tiep nhan vao lam cong chuc.pdf', kb: 500 },
    qd21: { id: '1BmPkZBo8OWTiMp1eQIUdTcXU1gQxcmVQ', tenGoc: 'QD 21-QD-SYT cong khai du toan ngan sach 2025.pdf', kb: 375 },
    qd699: { id: '1vLq11p0gMcJMGELmXNUnvYpWEoeOywp0', tenGoc: 'QD 699-QD-SYT cong khai dieu chinh du toan 2025.pdf', kb: 374 },
    qd8116: { id: '147x0EB67MaO8EhkXDyt-8Or00NS8NjDJ', tenGoc: 'QD 8116-QD-STC cong khai quy che tai san cong 2025.pdf', kb: 3218 },
    kh18: { id: '1M4E2xY1Wvn-s2suGdq7OnuxheL5KMa5N', tenGoc: 'KH 18-KH-SKHCN cong tac PCTNTC 2025.pdf', kb: 949 },
    kh105: { id: '1FK0vPfMs7PSARzWpJc9-KyX2HLtoEJaX', tenGoc: 'KH 105-KH-BQLKKTNS cong tac PCTN 2025.pdf', kb: 806 },
    cv2486: { id: '17cFijZOc9Z4tzH3zp3FqymQouVu59pY4', tenGoc: 'CV 2486-BQLKKTNS bao cao ket qua chuyen doi vi tri cong tac.pdf', kb: 545 },
    kh967: { id: '1SlLK3TUuvXcaeE29D8H48hAwyHDyCJ0f', tenGoc: 'KH 967-KH-SYT chuyen doi vi tri cong tac 2025.pdf', kb: 383 },
    kh9264: { id: '1QPTo_0JXyLrUKuQj9rzfJ3UtSUkOQur1', tenGoc: 'KH 9264-KH-SYT ke khai cong khai tai san thu nhap 2025.pdf', kb: 869 },
    bc2088: { id: '1JGpUxZrYGLlI0cPoD4vyhRn1i2k6JAyp', tenGoc: 'BC 2088-BC-SYT ket qua ke khai cong khai tai san thu nhap 2025.pdf', kb: 863 },
    tb7228: { id: '15MSm7EBqQLn2Db5uOgn45B3zdmf27eB_', tenGoc: 'TB 7228-TB-SYT lich tiep cong dan 2025.pdf', kb: 452 },
    tb5009: { id: '1daGGV3y9Htw99ssHGgflqDfxwOGk_Soy', tenGoc: 'TB 5009-TB-SYT lich tiep cong dan tu thang 8-2025.pdf', kb: 695 }
  };
  var BC9013 = 'Báo cáo số 9013/BC-SYT ngày 25/11/2025 của Sở Y tế về kết quả thực hiện công tác phòng, chống tham nhũng năm 2025 và phương hướng, nhiệm vụ trọng tâm năm 2026';
  var CHUA_CO_TEP = 'Ví dụ cách ghi, chưa có tệp mẫu (chưa tìm được tài liệu đúng loại trong hồ sơ năm 2025). Khi nhập thật, ghi đúng số, ngày, trích yếu văn bản của xã và chọn đủ các tệp PDF để tải lên. ';

  var LINK = 'https://… (đường dẫn bài đăng trên trang thông tin điện tử của xã)';

  window.PACA_MAU = { XA: {
    donVi: { ma: 'XA000', ten: 'Xã Mẫu', loai: 'XA', nhom: '' },
    thongTin: { nguoiNhap: 'Nguyễn Văn A (ví dụ)', dienThoai: '09xx xxx xxx', email: '' },
    luuY: 'Đơn vị mẫu để tham khảo cách nhập, chỉ xem. Tệp gắn ở các tiêu chí là văn bản của một số sở, ngành trong hồ sơ đánh giá năm 2025, ' +
      'dùng để minh họa loại tài liệu và cách ghi; số liệu là ví dụ. Khi nhập thật, xã ghi và tải văn bản của chính xã trong kỳ đánh giá; mỗi tiêu chí chọn được nhiều tệp PDF, hệ thống tự ghép thành 01 tệp khi tải lên.',
    duLieu: {
      'A.2.1': {
        vanBan: 'Tờ trình số …/TTr-UBND ngày …/…/2026 của UBND xã về việc … (văn bản do xã chủ trì xây dựng, tham mưu ban hành hoặc kiến nghị sửa đổi, bổ sung)\n' +
          'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả công tác PCTNLPTC năm 2026 (mục …: kết quả xây dựng, hoàn thiện chính sách, pháp luật)',
        ghiChu: CHUA_CO_TEP + 'Không dùng kế hoạch PCTNLPTC chung thay cho văn bản xây dựng, hoàn thiện chính sách, pháp luật.'
      },
      'A.2.2': {
        vanBan: 'Công văn số 6012/SYT-VP ngày 15/9/2025 của Sở Y tế về việc báo cáo kết quả rà soát văn bản QPPL theo Kế hoạch số 172/KH-UBND ngày 20/8/2025 của Chủ tịch UBND tỉnh\n' +
          'Công văn số 5635/SYT-VP ngày 03/9/2025 của Sở Y tế về việc rà soát các văn bản QPPL do HĐND, UBND tỉnh ban hành còn hiệu lực',
        ghiChu: 'Văn bản thứ nhất là báo cáo kết quả rà soát, văn bản thứ hai là văn bản triển khai. Xã nộp báo cáo kết quả kiểm tra, rà soát, hệ thống hóa VBQPPL của xã ' +
          '(kèm danh mục văn bản đã rà soát); kế hoạch PCTN không thay được báo cáo này.'
      },
      'A.2.3.1': {
        vanBan: 'Quyết định số 410/QĐ-SYT ngày 24/3/2025 của Sở Y tế về việc ban hành Chương trình thực hành tiết kiệm, chống lãng phí năm 2025',
        ghiChu: 'Xã nộp quyết định ban hành Chương trình THTK, CLP năm 2026 của UBND xã; không dùng công văn đôn đốc hoặc chương trình của năm trước.'
      },
      'A.2.3.2': {
        vanBan: 'Báo cáo số 958/SYT-KHTC ngày 30/01/2026 của Sở Y tế về kết quả thực hành tiết kiệm, chống lãng phí năm 2025',
        ghiChu: 'Xã nộp báo cáo kết quả thực hiện Chương trình THTK, CLP năm 2026 (số liệu trong kỳ đánh giá), nêu rõ nhiệm vụ đã hoàn thành đúng hạn; ' +
          'không dùng báo cáo 6 tháng, 9 tháng thay cho báo cáo năm.'
      },
      'A.2.4.1': {
        vanBan: 'Kế hoạch số 922/KH-SYT ngày 25/02/2025 của Sở Y tế về công tác phổ biến, giáo dục pháp luật về y tế năm 2025\n' +
          'Kế hoạch số 987/KH-SYT ngày 03/3/2025 của Sở Y tế thực hiện công tác phòng, chống tham nhũng, tiêu cực năm 2025 của ngành Y tế Thanh Hóa',
        ghiChu: 'Nội dung tuyên truyền, phổ biến pháp luật về PCTN: mục II.2.e Kế hoạch số 922/KH-SYT; mục II.2 Kế hoạch số 987/KH-SYT. ' +
          'Xã dùng kế hoạch PCTN chung thì kế hoạch phải có mục tuyên truyền, PBGDPL và ghi rõ mục đó tại ô này.'
      },
      'A.2.4.2': {
        vanBan: 'Báo cáo số 123/BC-SYT ngày 06/01/2026 của Sở Y tế về kết quả công tác phổ biến giáo dục pháp luật năm 2025 (lần 2)\n' + BC9013,
        ghiChu: 'Kết quả tuyên truyền pháp luật về PCTN: mục II.2 Báo cáo số 123/BC-SYT; mục I.1.đ Báo cáo số 9013/BC-SYT. ' +
          'Hai báo cáo mẫu mới nêu hình thức tuyên truyền; báo cáo của xã cần có số liệu cụ thể: số buổi, hình thức, số người tham dự.'
      },
      'A.2.5': {
        vanBan: 'Kế hoạch số 599/KH-SYT ngày 07/02/2025 của Sở Y tế về theo dõi tình hình thi hành pháp luật về y tế năm 2025\n' +
          'Báo cáo số 9023/BC-SYT ngày 25/11/2025 của Sở Y tế về kết quả thực hiện công tác theo dõi tình hình thi hành pháp luật lĩnh vực y tế năm 2025',
        ghiChu: 'Xã nộp kế hoạch và báo cáo kết quả theo dõi tình hình thi hành pháp luật (hoặc kiểm tra văn bản) năm 2026; không dùng báo cáo PBGDPL hoặc kế hoạch PCTN chung.'
      },
      'B.1.1.1': {
        vanBan: 'Thông báo số 08/TB-SNgV ngày 18/9/2025 của Sở Ngoại vụ về việc niêm yết thủ tục hành chính thuộc thẩm quyền giải quyết của Sở Ngoại vụ tỉnh Thanh Hóa\n' +
          'Báo cáo số 185/BC-SNgV ngày 16/12/2025 của Sở Ngoại vụ về tình hình, kết quả thực hiện kiểm soát thủ tục hành chính năm 2025',
        link: 'http://www.songoaivu.thanhhoa.gov.vn/',
        ghiChu: 'Văn bản thứ nhất chứng minh đã niêm yết (nơi niêm yết, danh sách TTHC); văn bản thứ hai là báo cáo kết quả, nội dung công khai TTHC ở mục I.3. ' +
          'Xã nộp thông báo, ảnh niêm yết tại Bộ phận một cửa hoặc đường dẫn nơi đăng tải và báo cáo kết quả trong năm; chỉ nộp kế hoạch kiểm soát TTHC, cải cách hành chính là chưa đủ.'
      },
      'B.1.1.2': {
        ndPhai: 3, ndDa: 3,
        vanBan: '1. Chương trình THTK, CLP năm 2026 của xã: niêm yết tại trụ sở UBND xã từ ngày …/…/2026; đường dẫn đăng tải: …\n' +
          '2. Kết quả THTK, CLP năm 2026: công khai tại … ngày …/…/2026; đường dẫn: …\n' +
          '3. Kinh phí tiết kiệm chi thường xuyên: Thông báo số …/TB-UBND ngày …/…/2026; đường dẫn: …',
        ghiChu: 'Ví dụ cách ghi (số liệu, nội dung minh họa). Xã liệt kê đủ các nội dung phải công khai theo pháp luật về THTK, CLP và hình thức, thời điểm, đường dẫn công khai từng nội dung.'
      },
      'B.1.1.3': {
        vanBan: 'Quyết định số …/QĐ-UBND ngày …/…/2026 của UBND xã ban hành (hoặc văn bản triển khai) quy tắc ứng xử của cán bộ, công chức, viên chức (ví dụ cách ghi)\n' +
          'Biên bản niêm yết công khai quy tắc ứng xử tại trụ sở UBND xã ngày …/…/2026 (hoặc đường dẫn đăng tải)',
        link: LINK,
        ghiChu: CHUA_CO_TEP + 'Báo cáo PCTN chung không thay được văn bản, hình thức công khai quy tắc ứng xử.'
      },
      'B.1.1.4': {
        vanBan: 'Thông báo số 3609/TB-SGDĐT ngày 26/9/2025 của Sở Giáo dục và Đào tạo về tiếp nhận vào làm công chức Sở Giáo dục và Đào tạo Thanh Hóa',
        link: LINK,
        ghiChu: 'Xã có tuyển dụng, bổ nhiệm trong kỳ: nộp thông báo tuyển dụng, quyết định phê duyệt kết quả tuyển dụng, văn bản công khai quy trình bổ nhiệm và ghi đường dẫn đăng tải; ' +
          'giấy mời hội nghị, thông báo kết luận của tập thể lãnh đạo không thay được. Trong kỳ không tuyển dụng, bổ nhiệm: đánh dấu "Không thuộc diện" và ghi "không phát sinh" tại ô này.'
      },
      'B.1.1.5': {
        vanBan: 'Quyết định số 21/QĐ-SYT ngày 10/01/2025 của Sở Y tế về việc công bố công khai dự toán ngân sách năm 2025 của Sở Y tế\n' +
          'Quyết định số 699/QĐ-SYT ngày 07/5/2025 của Sở Y tế về việc công bố công khai điều chỉnh dự toán chi ngân sách nhà nước năm 2025 của Sở Y tế',
        link: LINK,
        ghiChu: 'Xã nộp quyết định công bố công khai dự toán ngân sách năm 2026 (và dự toán điều chỉnh, bổ sung nếu có), quyết định công khai quyết toán; ' +
          'ghi đường dẫn nơi đăng tải ở ô "Đường dẫn công khai". Không dùng dự toán của năm sau.'
      },
      'B.1.1.6': {
        vanBan: 'Quyết định số 8116/QĐ-STC ngày 31/12/2024 của Sở Tài chính về việc công bố công khai quy chế quản lý và sử dụng tài sản công năm 2025 của Sở Tài chính tỉnh Thanh Hóa',
        link: LINK,
        ghiChu: 'Tệp mẫu minh họa hình thức quyết định công bố công khai. Xã cần nộp văn bản, báo cáo công khai tình hình quản lý, sử dụng tài sản công trong kỳ, kèm biên bản niêm yết hoặc đường dẫn đăng tải; ' +
          'chỉ nộp quy chế quản lý, sử dụng tài sản công là chưa đủ.'
      },
      'B.1.1.7': {
        vanBan: 'Thông báo số …/TB-UBND ngày …/…/2026 của UBND xã về việc công khai quy hoạch, kế hoạch sử dụng đất … (ví dụ cách ghi)\n' +
          'Biên bản niêm yết công khai tại trụ sở UBND xã ngày …/…/2026, kèm ảnh niêm yết',
        link: LINK,
        ghiChu: 'Ví dụ cách ghi, chưa có tệp mẫu vì đây là tiêu chí riêng của xã, phường, hồ sơ năm 2025 không có. Khi nhập thật, tải văn bản triển khai công khai, biên bản và ảnh niêm yết; ' +
          'ghi đường dẫn đăng tải (nếu có) ở ô "Đường dẫn công khai".'
      },
      'B.1.1.8': {
        ndPhai: 1, ndDa: 1,
        vanBan: 'Dự thảo Quyết định của UBND xã về … (văn bản quy phạm pháp luật): đăng tải lấy ý kiến từ ngày …/…/2026 đến ngày …/…/2026; đường dẫn: … (ví dụ cách ghi)',
        ghiChu: 'Ví dụ cách ghi (số liệu minh họa). Trong kỳ xã không chủ trì soạn thảo VBQPPL thì ghi 0 ở cả hai ô số và nêu rõ tại ô này.'
      },
      'B.1.2.1': {
        vanBan: 'Kế hoạch số 18/KH-SKHCN ngày 20/02/2025 của Sở Khoa học và Công nghệ về công tác phòng, chống tham nhũng, tiêu cực năm 2025\n' +
          'Kế hoạch số 105/KH-BQLKKTNS&KCN ngày 10/01/2025 của Ban Quản lý Khu kinh tế Nghi Sơn và các Khu công nghiệp về công tác phòng, chống tham nhũng năm 2025',
        ghiChu: 'Nội dung xung đột lợi ích: mục II.3.c Kế hoạch số 18/KH-SKHCN; mục II.3.2 Kế hoạch số 105/KH-BQLKKTNS&KCN. ' +
          'Tốt nhất xã ban hành kế hoạch riêng về rà soát, kiểm soát xung đột lợi ích năm 2026; dùng kế hoạch PCTN chung thì phải có mục này và ghi rõ mục tại đây.'
      },
      'B.1.2.2': {
        vanBan: 'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả rà soát xung đột lợi ích năm 2026 (ví dụ cách ghi)',
        ghiChu: CHUA_CO_TEP + 'Dùng báo cáo công tác PCTN năm thì báo cáo phải có mục riêng về kết quả rà soát xung đột lợi ích và ghi rõ mục đó tại ô này.'
      },
      'B.1.2.3': {
        vuPhatHien: 0, vuDaXuLy: 0,
        vanBan: 'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả rà soát xung đột lợi ích năm 2026 (ví dụ cách ghi)',
        ghiChu: 'Ví dụ: qua rà soát trong kỳ không phát hiện vụ việc xung đột lợi ích nên ghi 0 ở cả hai ô. Có vụ việc thì ghi số vụ phát hiện, số vụ đã xử lý xong và tóm tắt từng vụ (không ghi họ tên).'
      },
      'B.1.3.1': {
        vanBan: 'Kế hoạch số …/KH-UBND ngày …/…/2026 của UBND xã về tự kiểm tra việc thực hiện định mức, chế độ, tiêu chuẩn năm 2026 (ví dụ cách ghi)',
        ghiChu: CHUA_CO_TEP + 'Quy chế chi tiêu nội bộ, chương trình THTK, CLP không thay được kế hoạch, quyết định kiểm tra.'
      },
      'B.1.3.2': {
        vanBan: 'Thông báo kết luận kiểm tra số …/TB-UBND ngày …/…/2026 của UBND xã (ví dụ cách ghi)\n' +
          'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả kiểm tra việc thực hiện định mức, chế độ, tiêu chuẩn năm 2026',
        ghiChu: CHUA_CO_TEP.trim()
      },
      'B.1.4': {
        vanBan: BC9013,
        ghiChu: 'Kết quả thực hiện quy tắc ứng xử: mục I.2.c của báo cáo (quán triệt, giám sát việc thực hiện, ký cam kết; việc xử lý vi phạm). ' +
          'Xã dùng báo cáo PCTN năm thì báo cáo phải có mục riêng về nội dung này và ghi rõ mục tại đây.'
      },
      'B.1.5.1': {
        vanBan: 'Kế hoạch số 967/KH-SYT ngày 02/3/2025 của Sở Y tế về luân chuyển, điều động công chức, viên chức lãnh đạo, quản lý; định kỳ chuyển đổi vị trí công tác đối với công chức, viên chức ngành Y tế năm 2025',
        ghiChu: 'Nội dung định kỳ chuyển đổi vị trí công tác: mục III của kế hoạch. Xã nộp kế hoạch chuyển đổi vị trí công tác năm 2026 của UBND xã; ' +
          'không dùng đề án sắp xếp bộ máy, rà soát biên chế thay cho kế hoạch chuyển đổi.'
      },
      'B.1.5.2': {
        vanBan: 'Công văn số 2486/BQLKKTNS&KCN-VP ngày 08/8/2025 của Ban Quản lý Khu kinh tế Nghi Sơn và các Khu công nghiệp về việc báo cáo kết quả điều động, chuyển đổi vị trí công tác\n' + BC9013,
        ghiChu: 'Văn bản thứ nhất là báo cáo riêng; văn bản thứ hai có kết quả chuyển đổi vị trí công tác ở mục I.2.d. Xã nộp báo cáo kết quả cả năm 2026, kèm quyết định chuyển đổi; ' +
          'chưa đến thời hạn chuyển đổi thì nêu rõ trong báo cáo việc đã rà soát.'
      },
      'B.1.5.3': {
        daRaSoat: 'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả rà soát, xác định danh mục vị trí công tác phải định kỳ chuyển đổi năm 2026 (ví dụ cách ghi)',
        nguoiPhai: 2, nguoiDa: 2,
        ghiChu: 'Số liệu ví dụ. Không gắn tệp mẫu vì tài liệu loại này có danh sách cá nhân. Xã ghi số người thuộc diện phải chuyển đổi trong kỳ và số đã chuyển đổi.'
      },
      'B.1.9.1': {
        vanBan: 'Kế hoạch số 9264/KH-SYT ngày 01/12/2025 của Sở Y tế thực hiện việc kê khai và công khai bản kê khai tài sản, thu nhập của Sở Y tế năm 2025',
        ghiChu: 'Tệp mẫu mới có kế hoạch triển khai kê khai. Xã nộp đủ: kế hoạch hoặc công văn triển khai kê khai và quyết định (văn bản) phê duyệt danh sách người có nghĩa vụ kê khai năm 2026.'
      },
      'B.1.9.2': {
        vanBan: 'Báo cáo số 2088/BC-SYT ngày 18/3/2026 của Sở Y tế về kết quả thực hiện việc kê khai, công khai bản kê khai tài sản, thu nhập năm 2025 của Sở Y tế',
        ghiChu: 'Xã nộp báo cáo kết quả kê khai, công khai và biên bản niêm yết hoặc biên bản cuộc họp công khai bản kê khai. Không tải bản kê khai tài sản, thu nhập của cá nhân lên hệ thống.'
      },
      'B.1.10.4': {
        soThang: 12, soNgay: 40,
        vanBan: 'Thông báo số 7228/TB-SYT ngày 17/12/2024 của Sở Y tế về lịch tiếp công dân năm 2025 của Sở Y tế Thanh Hóa\n' +
          'Thông báo số 5009/TB-SYT ngày 09/8/2025 của Sở Y tế về lịch tiếp công dân năm 2025 của Sở Y tế tỉnh Thanh Hóa (lịch thực hiện từ tháng 8/2025)',
        ghiChu: 'Số liệu ví dụ. Tệp mẫu mới có thông báo lịch tiếp công dân; xã phải nộp kèm sổ hoặc biên bản các buổi tiếp của Chủ tịch UBND xã (kể cả buổi không có công dân đến) ' +
          'thì mới chứng minh được số tháng, số ngày tiếp thực tế.'
      },
      'C.1': {
        ktTong: 4, ktPhatHien: 1, gsTong: 2, gsPhatHien: 0,
        vanBan: 'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả công tác kiểm tra, giám sát năm 2026, kèm danh sách 04 cuộc kiểm tra, 02 cuộc giám sát ' +
          '(tên cuộc, đối tượng, quyết định, kết luận hoặc thông báo kết quả) (ví dụ cách ghi)\n' +
          'Kết luận kiểm tra số …/KL-UBND ngày …/…/2026 của UBND xã (cuộc có phát hiện vi phạm, đã ghi ở Sổ vụ việc)',
        ghiChu: 'Số liệu ví dụ, khớp với Sổ vụ việc ở cuối trang. Không gắn tệp mẫu vì tài liệu loại này có thông tin cá nhân. ' +
          'Chỉ tính cuộc đã kết thúc trong kỳ; không tính cuộc chỉ có kiến nghị chung, không xác định hành vi tham nhũng, lãng phí, tiêu cực. Không có cuộc nào thì ghi 0 và giải trình.'
      },
      'C.2': {
        tinTong: 1, tinPhatHien: 0, donTong: 2, donPhatHien: 0, bcTong: 1, bcPhatHien: 0,
        vanBan: 'Báo cáo số …/BC-UBND ngày …/…/2026 của UBND xã về kết quả tiếp nhận, xử lý phản ánh, giải quyết tố cáo liên quan tham nhũng, lãng phí, tiêu cực năm 2026 (ví dụ cách ghi)',
        ghiChu: 'Số liệu ví dụ. Không tiếp nhận tin, đơn, báo cáo nào thì ghi 0. Không ghi họ tên người tố cáo, người phản ánh ở bất kỳ ô nào.'
      },
      'D.1': {
        deXayRa: 1, daXuLy: 1,
        vanBan: 'Quyết định số …/QĐ-UBND ngày …/…/2026 về việc xử lý trách nhiệm người đứng đầu đơn vị để xảy ra vi phạm (ví dụ cách ghi; chỉ ghi số, ngày, không ghi họ tên)',
        ghiChu: 'Số liệu ví dụ theo vụ việc ở Sổ vụ việc. Đếm theo số cơ quan, đơn vị, không đếm theo số người. Không phát sinh thì ghi 0.'
      },
      'D.2': {
        viPham: 2, daXuLy: 2,
        vanBan: 'Quyết định số …/QĐ-UBND và số …/QĐ-UBND ngày …/…/2026 về việc xử lý kỷ luật 02 cá nhân vi phạm (ví dụ cách ghi; chỉ ghi số, ngày, không ghi họ tên)',
        ghiChu: 'Số liệu ví dụ, khớp với Sổ vụ việc. Không gắn tệp mẫu vì quyết định kỷ luật có thông tin cá nhân; khi nhập thật, tải văn bản đã che họ tên hoặc chỉ ghi số, ngày quyết định.'
      },
      'D.4.2': {
        phai: 45000000, da: 45000000,
        vanBan: 'Kết luận kiểm tra số …/KL-UBND ngày …/…/2026 của UBND xã (kiến nghị thu hồi 45.000.000 đồng) (ví dụ cách ghi)\n' +
          'Giấy nộp tiền vào ngân sách nhà nước ngày …/…/2026',
        ghiChu: 'Số liệu ví dụ, khớp với Sổ vụ việc. Chỉ ghi số tiền thu hồi bằng biện pháp hành chính; chi tiết từng vụ ghi ở Sổ vụ việc.'
      },
      'Đ.2': {
        ghiChu: 'Tiêu chí điểm cộng. Trong kỳ xã không có văn bản kiến nghị cơ quan có thẩm quyền xử lý hành vi tham nhũng, lãng phí, tiêu cực nên để trống ô trên; ' +
          'có thì ghi số, ký hiệu, ngày, trích yếu văn bản kiến nghị và tải tệp PDF.'
      }
    },
    tep: {
      'A.2.2': [T.cv6012, T.cv5635],
      'A.2.3.1': [T.qd410],
      'A.2.3.2': [T.bc958],
      'A.2.4.1': [T.kh922, T.kh987],
      'A.2.4.2': [T.bc123, T.bc9013],
      'A.2.5': [T.kh599, T.bc9023],
      'B.1.1.1': [T.tb08, T.bc185],
      'B.1.1.4': [T.tb3609],
      'B.1.1.5': [T.qd21, T.qd699],
      'B.1.1.6': [T.qd8116],
      'B.1.2.1': [T.kh18, T.kh105],
      'B.1.4': [T.bc9013],
      'B.1.5.1': [T.kh967],
      'B.1.5.2': [T.cv2486, T.bc9013],
      'B.1.9.1': [T.kh9264],
      'B.1.9.2': [T.bc2088],
      'B.1.10.4': [T.tb7228, T.tb5009]
    },
    vuViec: [{
      moTa: 'Qua kiểm tra việc quản lý, sử dụng kinh phí năm 2026 tại một đơn vị thuộc phạm vi quản lý, phát hiện chi sai chế độ, phải thu hồi 45.000.000 đồng (ví dụ)',
      nguon: 'KT', vanBan: 'Kết luận kiểm tra số …/KL-UBND ngày …/…/2026',
      soViPham: 2, soDaXuLy: 2, xuLyNguoiDungDau: 'CO', chuyenDieuTra: 'KHONG',
      tienPhaiThu: 45000000, tienDaThu: 45000000, tinhTrang: 'XONG'
    }]
  } };
})();
