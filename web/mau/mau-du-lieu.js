/* Đơn vị mẫu để các xã, phường tham khảo cách nhập (mở bằng nhap-lieu.html?mau=XA). Dữ liệu tĩnh, không đọc, không ghi máy chủ.
 *
 * - Tài liệu mẫu (T): văn bản năm 2026 do các xã, phường đã gửi trên hệ thống, đọc nội dung từng tệp rồi mới chọn (29/12/2026).
 *   id là mã BẢN SAO trong thư mục tài liệu mẫu riêng, ai có đường dẫn đều xem được. Không gắn thẳng tệp minh chứng gốc của xã:
 *   tệp gốc đổi mã mỗi khi xã bổ sung, xóa tệp.
 * - Số, ký hiệu, ngày, trích yếu, mục dẫn chiếu ghi ở các ô phải đúng với chính tệp được gắn.
 * - Chỉ gắn tệp đúng loại theo hướng dẫn của tiêu chí; không gắn tệp có số điện thoại, danh sách cá nhân, tên công dân, hồ sơ kỷ luật, tố cáo.
 * - Số liệu lấy đúng theo tệp được gắn. Nhóm C, D: các tệp mẫu đều không phát sinh vụ việc nên ghi 0, Sổ vụ việc để trống;
 *   cách ghi khi có vụ việc nêu ở ô giải trình. Có đưa vụ việc ví dụ vào sổ thì số ở C.1, C.2, D.2, D.4.2 phải khớp (tests/mau.test.js kiểm tra).
 * - B.1.2.3 khai 0 vụ thì không cần tệp minh chứng (ý kiến của người dùng, 30/12/2026).
 * - Đ.2 để trống: chưa xã nào có văn bản kiến nghị đúng loại; báo cáo chung không thay thế được.
 */
(function () {
  var T = {
    cvGopY: { id: '1-TQCNwt1ncPG3GVYmYaamIZ42qSfwuU_', tenGoc: 'CV 2463 va CV 3544 tham gia y kien du thao Thong tu (P Hai Linh).pdf', kb: 1523 },
    raSoatVb: { id: '139co-HvvJQ590BIepOU5p4fv4NgCSFXs', tenGoc: 'KH 88 va BC 273 tong ra soat van ban QPPL (xa Tan Thanh).pdf', kb: 1397 },
    ctTklp: { id: '1FWRiUs01Shc3tHQSuL-rq8JsM18Q6tf4', tenGoc: 'QD 174 Chuong trinh tiet kiem chong lang phi 2026 (xa Luu Ve).pdf', kb: 554 },
    bcTklp: { id: '1l95vh3_acvseLBxwY8LbCx9W0Fn2ht1F', tenGoc: 'BC 582 ket qua tiet kiem chong lang phi 2026 (xa Luu Ve).pdf', kb: 540 },
    khTuyenTruyen: { id: '1yp6fsWdLbY4WkfwQeJ9KUsROowIkbl1N', tenGoc: 'KH 71 tuyen truyen phap luat PCTN 2026 (xa Nga Son).pdf', kb: 865 },
    bcTuyenTruyen: { id: '1-P7WdSvQdvflg7fC11Q373FkM5DWVVfU', tenGoc: 'BC 595 ket qua tuyen truyen PCTNLPTC 2026 (xa Dong Tien).pdf', kb: 418 },
    theoDoiThpl: { id: '1azxeiVPEwJhllWVwniGR8zUbJCE6_1xQ', tenGoc: 'BC 557 va KH 36 theo doi thi hanh phap luat 2026 (xa Hoang Chau).pdf', kb: 1032 },
    tthc: { id: '10I4ucvdbGEjFzB0RnFtQQQeKq9v89MgQ', tenGoc: 'BC 551 kiem soat thu tuc hanh chinh 2026 (xa Luu Ve).pdf', kb: 639 },
    ckTklp: { id: '1i7p62QYhtQesv92OQrbMQwT3TSy-7KME', tenGoc: 'TB 114 cong khai ket qua tiet kiem chong lang phi 2026 (xa Van Nho).pdf', kb: 454 },
    ckUngXu: { id: '1HWqfhGge6CM2m7c6gyVmLE03uWOK6lqg', tenGoc: 'QD 152 va BC 383 cong khai quy tac ung xu 2026 (xa Muong Chanh).pdf', kb: 1497 },
    tuyenDung: { id: '1JKP0AIW8FEHj9gZ3k4S2kKLNbYFK_VhM', tenGoc: 'KH 222 va TB 567 xet tuyen lao dong hop dong 2026 (xa Quang Binh).pdf', kb: 1516 },
    nganSach: { id: '1IyhAAHyIEWd0MNDb0nXgm-fDJayw8e91', tenGoc: 'QD 102 va QD 652 cong khai du toan quyet toan (xa Vinh Loc).pdf', kb: 1619 },
    taiSanCong: { id: '1yEdlEYq4VIc_idDEsdTq80ZnNg7wJjGQ', tenGoc: 'BC 1407 va KH 18 cong khai tai san cong 2026 (xa Nga An).pdf', kb: 1642 },
    quyHoach: { id: '1Vklz6o79Q7Ipp2wqwn1zzywXz0wFNUiU', tenGoc: 'TB 66 va BC 662 cong khai quy hoach 2026 (xa Van Nho).pdf', kb: 672 },
    duThaoVb: { id: '1C7plVDw8eIEg17BxmGD-O5-zHXuzi8Cb', tenGoc: 'QD 01-2026 va BC 32 lay y kien du thao VBQPPL (xa Quang Binh).pdf', kb: 2250 },
    khXdli: { id: '1Q-dbEe1z9sTQ1g6AKYBOdUb0gZGxfuCy', tenGoc: 'KH 84 ra soat xung dot loi ich 2026 (P Hai Binh).pdf', kb: 594 },
    bcXdli: { id: '1tDAnxzDKy5h4o0igtopwghjWiDsa5NPZ', tenGoc: 'BC 977 ket qua ra soat xung dot loi ich 2026 (xa Ho Vuong).pdf', kb: 561 },
    khTuKiemTra: { id: '192uj15gkJk8C01Hh0s00H5iR_i3yWcXe', tenGoc: 'KH 113 tu kiem tra noi bo 2026 (xa Dong Tien).pdf', kb: 491 },
    bcTuKiemTra: { id: '1OgaeAiZyyOWwLDDb6I1vQP5c1aWZsYDd', tenGoc: 'BC 590 ket qua tu kiem tra noi bo 2026 (xa Dong Tien).pdf', kb: 681 },
    ungXu: { id: '168FKKK_eAxxXtRFR0Ujaf6_5vfJ6Dyk6', tenGoc: 'QD 1753 va BC 519 thuc hien Quy che ung xu 2026 (xa Luu Ve).pdf', kb: 875 },
    khChuyenDoi: { id: '1QP2W6uGCh4Gob7fb7B6yYJeqit58RkMs', tenGoc: 'KH 86 chuyen doi vi tri cong tac 2026 (xa Ha Trung).pdf', kb: 644 },
    bcChuyenDoi: { id: '10rkwMxmvAisfvOSDy-nNNDyXjVmaYIWl', tenGoc: 'BC 613 ket qua chuyen doi vi tri cong tac 2026 (xa Hoang Chau).pdf', kb: 1036 },
    raSoatViTri: { id: '1S_1lfaN8H0tUh1yMNNq3A2Ok-jJAvEON', tenGoc: 'BC 749 ra soat vi tri phai chuyen doi 2026 (xa Trung Thanh).pdf', kb: 1423 },
    khKeKhai: { id: '1_8TwMaowjWPCL7HifuCSVPVwHHxIgUOw', tenGoc: 'KH 145 va QD 37 phe duyet danh sach ke khai tai san thu nhap 2025 (xa Hau Loc).pdf', kb: 4828 },
    bcKeKhai: { id: '1K5nWD44AGx4ocOEhBZce3PGjeTTIp_Pr', tenGoc: 'BC 03 ket qua ke khai tai san thu nhap 2025 (xa Hoang Son).pdf', kb: 954 },
    tiepDan: { id: '1VZsQRvjPfj0YKRM3vRW3BTVKPLB-6_pl', tenGoc: 'Bien ban, lich va BC 472 tiep cong dan 2026 (P Quang Trung).pdf', kb: 11718 },
    kiemTra: { id: '1SQBJsF6g6alWWcNxgPQrHPjDQPI6o5cF', tenGoc: 'BC 1368 kiem tra noi bo ve PCTN 2026 (P Hai Linh).pdf', kb: 857 },
    khieuTo: { id: '1YmZFWyTmKOxYi3c6NQ1pKUVSBMaJ1yUM', tenGoc: 'BC 571 tiep dan giai quyet khieu nai to cao 2026 (xa Luu Ve).pdf', kb: 663 },
    bcPctn: { id: '1U0uFzuPbFp5wQpcX1K6-4u44BhNLN-CI', tenGoc: 'BC 665 cong tac PCTNLPTC 2026 (xa Van Nho).pdf', kb: 627 }
  };
  var BC665 = 'Báo cáo số 665/BC-UBND ngày 15/12/2026 của UBND xã Văn Nho về công tác phòng, chống tham nhũng, lãng phí, tiêu cực năm 2026; phương hướng, nhiệm vụ năm 2027';

  window.PACA_MAU = { XA: {
    donVi: { ma: 'XA000', ten: 'Xã Mẫu', loai: 'XA', nhom: '' },
    thongTin: { nguoiNhap: 'Nguyễn Văn A (ví dụ)', dienThoai: '09xx xxx xxx', email: '' },
    luuY: 'Đơn vị mẫu để tham khảo cách nhập, chỉ xem. Tệp gắn ở các tiêu chí là văn bản năm 2026 của một số xã, phường, dùng để minh họa loại tài liệu và cách ghi; ' +
      'không phải kết quả rà soát, chấm điểm đối với các xã, phường đó. Khi nhập thật, xã ghi và tải văn bản của chính xã trong kỳ đánh giá; ' +
      'mỗi tiêu chí chọn được nhiều tệp PDF, hệ thống tự ghép thành 01 tệp khi tải lên.',
    duLieu: {
      'A.2.1': {
        vanBan: 'Công văn số 2463/UBND-KTHTĐT ngày 10/9/2026 của UBND phường Hải Lĩnh về việc tham gia ý kiến vào hồ sơ dự thảo Thông tư của Bộ trưởng Bộ Tài chính ban hành Quy chế quản lý, vận hành, khai thác, sử dụng Cơ sở dữ liệu quốc gia về tiết kiệm, chống lãng phí\n' +
          'Công văn số 3544/UBND-KTHTĐT ngày 25/11/2026 của UBND phường Hải Lĩnh về việc tham gia ý kiến hồ sơ dự thảo Thông tư hướng dẫn đề cương, biểu mẫu báo cáo công tác tiết kiệm, chống lãng phí định kỳ hằng năm',
        ghiChu: 'Hai công văn góp ý dự thảo văn bản quy phạm pháp luật có nội dung tiết kiệm, chống lãng phí. Xã ghi các tờ trình, dự thảo, văn bản góp ý, kiến nghị sửa đổi chính sách, pháp luật do xã ban hành trong kỳ, ' +
          'kèm báo cáo kết quả (nếu có). Không dùng kế hoạch PCTNLPTC chung thay cho các văn bản này.'
      },
      'A.2.2': {
        vanBan: 'Báo cáo số 273/BC-UBND ngày 25/10/2026 của UBND xã Tân Thành về kết quả tổng rà soát hệ thống văn bản quy phạm pháp luật của UBND xã Tân Thành\n' +
          'Kế hoạch số 88/KH-UBND ngày 12/5/2026 của UBND xã Tân Thành triển khai tổng rà soát văn bản quy phạm pháp luật trên địa bàn xã Tân Thành',
        ghiChu: 'Kết quả rà soát nêu tại mục II Báo cáo số 273/BC-UBND. Báo cáo kết quả là văn bản chính, kế hoạch là văn bản triển khai kèm theo. ' +
          'Xã có văn bản quy phạm pháp luật thuộc đối tượng rà soát thì kèm danh mục văn bản đã rà soát; qua rà soát không có văn bản phải xử lý thì nêu rõ trong báo cáo như ví dụ. Kế hoạch PCTN không thay được báo cáo này.'
      },
      'A.2.3.1': {
        vanBan: 'Quyết định số 174/QĐ-UBND ngày 03/02/2026 của Chủ tịch UBND xã Lưu Vệ về việc ban hành Chương trình tiết kiệm, chống lãng phí năm 2026 của xã Lưu Vệ',
        ghiChu: 'Tệp gồm quyết định và Chương trình ban hành kèm theo. Không dùng công văn đôn đốc hoặc chương trình của năm trước.'
      },
      'A.2.3.2': {
        vanBan: 'Báo cáo số 582/BC-UBND ngày 14/12/2026 của UBND xã Lưu Vệ về kết quả thực hiện Chương trình tiết kiệm, chống lãng phí năm 2026 của xã Lưu Vệ',
        ghiChu: 'Kết quả theo từng lĩnh vực nêu tại mục II của báo cáo. Báo cáo của xã cần có số liệu trong kỳ đánh giá và nêu rõ nhiệm vụ đã hoàn thành đúng hạn; ' +
          'không dùng báo cáo 6 tháng, 9 tháng thay cho báo cáo năm.'
      },
      'A.2.4.1': {
        vanBan: 'Kế hoạch số 71/KH-UBND ngày 23/3/2026 của UBND xã Nga Sơn về tuyên truyền, phổ biến pháp luật về phòng, chống tham nhũng, tiêu cực năm 2026 trên địa bàn xã',
        ghiChu: 'Đây là kế hoạch riêng về tuyên truyền; đối tượng, nội dung, hình thức, thời gian nêu tại mục II. Xã dùng kế hoạch công tác PCTNLPTC chung thì kế hoạch phải có mục tuyên truyền, phổ biến, giáo dục pháp luật và ghi rõ mục đó tại ô này.'
      },
      'A.2.4.2': {
        vanBan: 'Báo cáo số 595/BC-UBND ngày 13/12/2026 của UBND xã Đồng Tiến về kết quả công tác tuyên truyền, phổ biến, giáo dục pháp luật về phòng, chống tham nhũng, lãng phí, tiêu cực năm 2026',
        ghiChu: 'Số liệu tại mục II.2 của báo cáo: 03 tin, bài trên Trang thông tin điện tử xã; 04 lượt phát thanh; 02 hội nghị, buổi sinh hoạt chuyên đề, khoảng 68 lượt người. ' +
          'Báo cáo phải có số liệu cụ thể như vậy (số buổi, hình thức, số người); có giấy mời, thông báo hội nghị, đường dẫn tin, bài thì tải kèm.'
      },
      'A.2.5': {
        vanBan: 'Báo cáo số 557/BC-UBND ngày 27/11/2026 của UBND xã Hoằng Châu về việc tổ chức thi hành pháp luật năm 2026 và theo dõi thi hành văn bản quy phạm pháp luật trong lĩnh vực trọng tâm, liên ngành năm 2026\n' +
          'Kế hoạch số 36/KH-UBND ngày 06/02/2026 của UBND xã Hoằng Châu theo dõi việc thi hành văn bản quy phạm pháp luật năm 2026 trên địa bàn xã Hoằng Châu',
        ghiChu: 'Nộp đủ kế hoạch và báo cáo kết quả; kết quả theo dõi, tự kiểm tra văn bản nêu tại mục II Báo cáo số 557/BC-UBND. Không dùng báo cáo phổ biến, giáo dục pháp luật hoặc kế hoạch PCTN chung.'
      },
      'B.1.1.1': {
        vanBan: 'Báo cáo số 551/BC-UBND ngày 09/12/2026 của UBND xã Lưu Vệ về công tác kiểm soát thủ tục hành chính năm 2026\n' +
          'Danh mục thủ tục hành chính cấp xã đăng tải trên Trang thông tin điện tử xã Lưu Vệ (đường dẫn ghi ở ô dưới)',
        link: 'https://luuve.thanhhoa.gov.vn/danh-muc-thu-tuc-hanh-chinh-cap-xa-137760',
        ghiChu: 'Báo cáo nêu việc công khai 362 thủ tục hành chính, phí, lệ phí, đường dây nóng tại Trung tâm Phục vụ hành chính công và trên Trang thông tin điện tử xã. ' +
          'Xã tải thêm thông báo, ảnh niêm yết tại Trung tâm (nếu có); chỉ nộp kế hoạch kiểm soát thủ tục hành chính, cải cách hành chính là chưa đủ.'
      },
      'B.1.1.2': {
        ndPhai: 2, ndDa: 2,
        vanBan: 'Thông báo số 114/TB-UBND ngày 07/12/2026 của UBND xã Văn Nho về việc công khai kết quả thực hiện công tác thực hành tiết kiệm, chống lãng phí năm 2026 trên địa bàn xã Văn Nho; niêm yết tại trụ sở UBND xã, đăng trên Trang thông tin điện tử xã. Nội dung công khai:\n' +
          '1. Kết quả thực hành tiết kiệm, chống lãng phí năm 2026 trên các lĩnh vực: mục II của Thông báo\n' +
          '2. Kinh phí tiết kiệm, cắt giảm chi ngân sách năm 2026 (62.000.000 đồng): mục II.1 của Thông báo',
        ghiChu: 'Số nội dung ghi theo Thông báo mẫu. Xã liệt kê đủ các nội dung phải công khai của mình, gồm cả Chương trình tiết kiệm, chống lãng phí năm 2026; ' +
          'mỗi nội dung một dòng: số, ngày văn bản, hình thức, thời điểm công khai, đường dẫn. Số ghi ở hai ô trên phải bằng số nội dung đã liệt kê.'
      },
      'B.1.1.3': {
        vanBan: 'Quyết định số 152/QĐ-UBND ngày 04/5/2026 của Chủ tịch UBND xã Mường Chanh ban hành Quy tắc ứng xử, đạo đức nghề nghiệp của cán bộ, công chức, viên chức và người lao động làm việc trong các cơ quan hành chính nhà nước xã Mường Chanh\n' +
          'Báo cáo số 383/BC-UBND ngày 09/12/2026 của UBND xã Mường Chanh về kết quả thực hiện công khai, minh bạch quy tắc ứng xử của người có chức vụ, quyền hạn năm 2026',
        link: 'https://muongchanh.thanhhoa.gov.vn/niem-yet-cong-khai',
        ghiChu: 'Đường dẫn ở ô trên là chuyên mục niêm yết công khai của xã; khi nhập thật, ghi đường dẫn đến đúng bài đăng. Hình thức công khai nêu tại mục II.2 Báo cáo số 383/BC-UBND. Xã tải thêm biên bản, ảnh niêm yết quy tắc ứng xử tại trụ sở hoặc ghi đường dẫn bài đăng. Báo cáo PCTN chung không thay được các tài liệu này.'
      },
      'B.1.1.4': {
        vanBan: 'Thông báo số 567/TB-UBND ngày 08/9/2026 của UBND xã Quảng Bình về xét tuyển lao động hợp đồng làm giáo viên, nhân viên hành chính theo Nghị định số 235/2026/NĐ-CP ngành Giáo dục và Đào tạo xã Quảng Bình năm 2026\n' +
          'Kế hoạch số 222/KH-UBND ngày 08/9/2026 của UBND xã Quảng Bình xét tuyển lao động hợp đồng làm giáo viên, nhân viên hành chính theo Nghị định số 235/2026/NĐ-CP tại các cơ sở giáo dục công lập thuộc UBND xã Quảng Bình năm học 2026-2027',
        link: 'https://quangbinh.thanhhoa.gov.vn/thong-tin-tuyen-dung/thong-bao-xet-tuyen-lao-dong-hop-dong-lam-giao-vien-nhan-vien-hanh-chinh-theo-nghi-dinh-so-235-2026-nd-cp-nganh-giao-duc-va-dao-tao-xa-quang-binh-nam-2026-794758',
        ghiChu: 'Ví dụ về công khai tuyển dụng: có thông báo và đường dẫn đến đúng bài đăng. Xã có tuyển dụng, bổ nhiệm công chức, viên chức trong kỳ thì nộp thông báo tuyển dụng, quyết định phê duyệt kết quả, văn bản công khai quy trình bổ nhiệm; ' +
          'quyết định có thông tin cá nhân thì che trước khi tải. Giấy mời hội nghị, thông báo kết luận của tập thể lãnh đạo không thay được. Trong kỳ không tuyển dụng, bổ nhiệm: đánh dấu "Không thuộc diện" và ghi "không phát sinh" tại ô này.'
      },
      'B.1.1.5': {
        vanBan: 'Quyết định số 102/QĐ-UBND ngày 12/01/2026 của UBND xã Vĩnh Lộc về việc công bố công khai dự toán ngân sách xã Vĩnh Lộc năm 2026\n' +
          'Quyết định số 652/QĐ-UBND ngày 10/4/2026 của UBND xã Vĩnh Lộc về việc công bố công khai quyết toán thu ngân sách nhà nước trên địa bàn; thu, chi ngân sách địa phương năm 2025, xã Vĩnh Lộc',
        link: 'https://luuve.thanhhoa.gov.vn/cong-khai-ngan-sach/cong-bo-cong-khai-so-lieu-du-toan-ngan-sach-xa-luu-ve-nam-2026-799132',
        ghiChu: 'Đường dẫn ở ô trên là ví dụ bài đăng công khai dự toán năm 2026 của xã Lưu Vệ. Tệp gồm quyết định và các biểu số liệu kèm theo. Xã nộp thêm văn bản công khai dự toán điều chỉnh, bổ sung, tình hình thực hiện dự toán trong kỳ (nếu có) và ghi đường dẫn nơi đăng tải. Không dùng dự toán của năm sau.'
      },
      'B.1.1.6': {
        vanBan: 'Báo cáo số 1407/BC-UBND ngày 11/12/2026 của UBND xã Nga An về kết quả công khai tài sản công trên địa bàn xã Nga An năm 2026\n' +
          'Kế hoạch số 18/KH-UBND ngày 17/01/2026 của UBND xã Nga An triển khai thực hiện công khai tài sản công trên địa bàn xã Nga An năm 2026\n' +
          'Quyết định số 307/QĐ-UBND ngày 18/9/2026 của UBND xã Nga An về việc ban hành Quy chế chi tiêu nội bộ và quản lý tài sản công của UBND xã Nga An năm 2026 (văn bản kèm theo)',
        link: 'https://ngaan.thanhhoa.gov.vn',
        ghiChu: 'Đường dẫn ở ô trên là trang thông tin điện tử của xã; khi nhập thật, ghi đường dẫn đến đúng bài đăng. Nội dung, danh mục, hình thức công khai nêu tại mục II Báo cáo số 1407/BC-UBND: niêm yết tại trụ sở, 06 lượt truyền thanh, công bố tại 03 cuộc họp. ' +
          'Xã tải thêm biên bản niêm yết hoặc ghi đường dẫn đăng tải; chỉ nộp quy chế quản lý, sử dụng tài sản công là chưa đủ.'
      },
      'B.1.1.7': {
        vanBan: 'Thông báo số 66/TB-UBND ngày 04/8/2026 của UBND xã Văn Nho về việc công bố, công khai điều chỉnh cục bộ quy hoạch chung các xã Kỳ Tân, Văn Nho, huyện Bá Thước đến năm 2030 (nay là xã Văn Nho, tỉnh Thanh Hóa)\n' +
          'Báo cáo số 662/BC-UBND ngày 14/12/2026 của UBND xã Văn Nho về kết quả công khai, minh bạch về quy hoạch đô thị và nông thôn',
        link: 'https://vannho.thanhhoa.gov.vn/cong-khai-quy-hoach',
        ghiChu: 'Đường dẫn ở ô trên là chuyên mục công khai quy hoạch của xã; khi nhập thật, ghi đường dẫn đến đúng bài đăng. Hình thức, hồ sơ, thời gian công khai nêu tại các mục 1, 2, 3 của Thông báo; kết quả nêu tại mục 2.b của Báo cáo. Xã tải thêm biên bản, ảnh niêm yết tại trụ sở; ' +
          'có kế hoạch sử dụng đất phải công khai trong kỳ thì ghi thêm văn bản công khai kế hoạch đó.'
      },
      'B.1.1.8': {
        ndPhai: 1, ndDa: 1,
        vanBan: 'Dự thảo Quyết định của UBND xã Quảng Bình ban hành Quy chế thực hiện dân chủ ở xã:\n' +
          '- Công văn số 30/VP-VB ngày 29/9/2026 của Văn phòng HĐND và UBND xã Quảng Bình về việc lấy ý kiến về dự thảo Quyết định; dự thảo đăng trên Trang thông tin điện tử xã (https://quangbinh.thanhhoa.gov.vn)\n' +
          '- Báo cáo số 32/BC-VP ngày 14/10/2026 của Văn phòng HĐND và UBND xã Quảng Bình tổng hợp, tiếp thu, giải trình ý kiến tham gia, góp ý dự thảo Quyết định\n' +
          '- Quyết định số 01/2026/QĐ-UBND ngày 10/11/2026 của UBND xã Quảng Bình ban hành Quy chế thực hiện dân chủ ở xã Quảng Bình; đăng tải tại https://quangbinh.thanhhoa.gov.vn/thong-tin-cong-khai/quy-che-thuc-hien-dan-chu-co-so-833428',
        ghiChu: 'Trong kỳ có 01 dự thảo văn bản quy phạm pháp luật, đã đăng tải, lấy ý kiến nên ghi 1 và 1. Mỗi dự thảo ghi đủ: văn bản lấy ý kiến, nơi đăng tải, báo cáo tiếp thu, văn bản đã ban hành. ' +
          'Trong kỳ xã không chủ trì soạn thảo văn bản quy phạm pháp luật thì ghi 0 ở cả hai ô số và nêu rõ tại ô này.'
      },
      'B.1.2.1': {
        vanBan: 'Kế hoạch số 84/KH-UBND ngày 18/3/2026 của UBND phường Hải Bình triển khai rà soát xung đột lợi ích năm 2026',
        ghiChu: 'Đây là kế hoạch riêng về xung đột lợi ích. Xã dùng kế hoạch công tác PCTN chung thì kế hoạch phải có mục rà soát xung đột lợi ích và ghi rõ mục đó tại ô này.'
      },
      'B.1.2.2': {
        vanBan: 'Báo cáo số 977/BC-UBND ngày 07/12/2026 của UBND xã Hồ Vương về kết quả rà soát, nhận diện và xử lý xung đột lợi ích trên địa bàn xã Hồ Vương năm 2026',
        ghiChu: 'Kết quả tại mục II.3 của báo cáo: rà soát 39 cán bộ, công chức, không phát hiện trường hợp có xung đột lợi ích. Báo cáo phải nêu được số người được rà soát và kết quả. ' +
          'Dùng báo cáo công tác PCTN năm thì báo cáo phải có mục riêng về nội dung này và ghi rõ mục đó tại ô này.'
      },
      'B.1.2.3': {
        vuPhatHien: 0, vuDaXuLy: 0,
        ghiChu: 'Qua rà soát không phát hiện vụ việc xung đột lợi ích (kết quả rà soát nêu tại báo cáo ở tiêu chí B.1.2.2) nên ghi 0 ở cả hai ô, không phải tải tệp minh chứng. ' +
          'Có vụ việc thì ghi số vụ phát hiện, số vụ đã xử lý xong, tóm tắt từng vụ (không ghi họ tên) và tải văn bản xử lý. Ví dụ giả định khi có vụ việc: phát hiện 1, đã xử lý 1; Quyết định số 123/QĐ-UBND ngày 10/5/2026 của UBND xã ABC về việc thay đổi công chức được giao thẩm định hồ sơ do có xung đột lợi ích.'
      },
      'B.1.3.1': {
        vanBan: 'Kế hoạch số 113/KH-UBND ngày 10/4/2026 của UBND xã Đồng Tiến tự kiểm tra nội bộ việc chấp hành các quy định của pháp luật về phòng, chống tham nhũng, lãng phí, tiêu cực năm 2026',
        ghiChu: 'Nội dung kiểm tra việc thực hiện quy chế chi tiêu nội bộ, chế độ, định mức, tiêu chuẩn: mục II.2 của kế hoạch. Kế hoạch kiểm tra chung phải có mục này và ghi rõ mục đó tại đây. ' +
          'Quy chế chi tiêu nội bộ, chương trình tiết kiệm, chống lãng phí không thay được kế hoạch, quyết định kiểm tra.'
      },
      'B.1.3.2': {
        vanBan: 'Báo cáo số 590/BC-UBND ngày 11/12/2026 của UBND xã Đồng Tiến về kết quả tự kiểm tra nội bộ việc chấp hành các quy định của pháp luật về phòng, chống tham nhũng, lãng phí, tiêu cực năm 2026',
        ghiChu: 'Kết quả kiểm tra định mức, tiêu chuẩn, chế độ tại 05 phòng, đơn vị trực thuộc: mục II.1 của báo cáo (không phát hiện vi phạm). Báo cáo phải tương ứng với kế hoạch đã ghi ở B.1.3.1. ' +
          'Có kết luận hoặc thông báo kết quả của từng cuộc kiểm tra thì tải kèm.'
      },
      'B.1.4': {
        vanBan: 'Báo cáo số 519/BC-UBND ngày 04/12/2026 của UBND xã Lưu Vệ về kết quả thực hiện Quy chế ứng xử của cán bộ, công chức UBND xã Lưu Vệ năm 2026\n' +
          'Quyết định số 1753/QĐ-UBND ngày 20/8/2026 của UBND xã Lưu Vệ ban hành Quy chế ứng xử của cán bộ, công chức UBND xã Lưu Vệ, tỉnh Thanh Hóa',
        ghiChu: 'Kết quả thực hiện, việc kiểm tra và xử lý vi phạm nêu tại mục II Báo cáo số 519/BC-UBND. Xã dùng báo cáo công tác PCTN năm thì báo cáo phải có mục riêng về nội dung này và ghi rõ mục đó tại đây.'
      },
      'B.1.5.1': {
        vanBan: 'Kế hoạch số 86/KH-UBND ngày 15/4/2026 của UBND xã Hà Trung về chuyển đổi vị trí công tác đối với công chức, viên chức năm 2026',
        ghiChu: 'Đối tượng, thời hạn, hình thức chuyển đổi nêu tại mục II; quy trình, thời gian thực hiện nêu tại mục III. Không dùng đề án sắp xếp bộ máy, rà soát biên chế thay cho kế hoạch chuyển đổi.'
      },
      'B.1.5.2': {
        vanBan: 'Báo cáo số 613/BC-UBND ngày 09/12/2026 của UBND xã Hoằng Châu về kết quả thực hiện chuyển đổi vị trí công tác năm 2026 theo Luật Phòng, chống tham nhũng và Nghị định số 59/2019/NĐ-CP ngày 01/7/2019 của Chính phủ',
        ghiChu: 'Ví dụ trường hợp chưa đến thời hạn chuyển đổi: mục II.3 của báo cáo nêu số vị trí thuộc danh mục, số người đảm nhiệm và lý do chưa phải chuyển đổi. ' +
          'Xã có người phải chuyển đổi trong kỳ thì nêu số phải chuyển đổi, số đã chuyển đổi và tải kèm quyết định chuyển đổi.'
      },
      'B.1.5.3': {
        daRaSoat: 'Báo cáo số 749/BC-UBND ngày 03/12/2026 của UBND xã Trung Thành về kết quả rà soát, thực hiện chuyển đổi vị trí công tác năm 2026 theo Luật Phòng, chống tham nhũng năm 2018 và Nghị định số 59/2019/NĐ-CP ngày 01/7/2019 của Chính phủ (kèm Phụ lục 01: danh mục vị trí việc làm và kết quả rà soát)',
        nguoiPhai: 0, nguoiDa: 0,
        ghiChu: 'Theo mục II.3 của báo cáo: rà soát 33 vị trí, có 24 vị trí thuộc danh mục phải định kỳ chuyển đổi, trong đó 13 vị trí có nguy cơ tham nhũng cao; 16 người đang đảm nhiệm, chưa người nào đủ thời hạn phải chuyển đổi nên ghi 0 và 0. ' +
          'Xã có người đến hạn thì ghi số người phải chuyển đổi, số đã chuyển đổi trong kỳ; danh sách có thông tin cá nhân thì che trước khi tải.'
      },
      'B.1.9.1': {
        vanBan: 'Quyết định số 37/QĐ-UBND ngày 12/01/2026 của Chủ tịch UBND xã Hậu Lộc phê duyệt danh sách người có nghĩa vụ kê khai tài sản, thu nhập năm 2025\n' +
          'Kế hoạch số 145/KH-UBND ngày 22/12/2025 của UBND xã Hậu Lộc triển khai thực hiện công tác kê khai và công khai các bản kê khai tài sản, thu nhập năm 2025\n' +
          'Công văn số 1473/UBND-VP ngày 22/12/2025 của UBND xã Hậu Lộc về việc hướng dẫn, thu và nộp bản kê khai tài sản, thu nhập năm 2025',
        ghiChu: 'Ví dụ sử dụng văn bản của kỳ kê khai năm 2025. Nộp đủ bộ: kế hoạch kê khai, quyết định phê duyệt danh sách, thông báo, biên bản niêm yết. ' +
          'Trong tệp mẫu: Công văn số 1473 ở trang 5, Kế hoạch số 145 ở trang 10, Quyết định số 37 ở trang 14; bốn trang đầu là công văn hướng dẫn kê khai năm 2026 xã nộp kèm. ' +
          'Tệp mẫu chưa có danh sách kèm theo Quyết định, thông báo, biên bản niêm yết; xã phải tải đủ các tài liệu này.'
      },
      'B.1.9.2': {
        vanBan: 'Báo cáo số 03/BC-UBND ngày 06/01/2026 của UBND xã Hoằng Sơn về kết quả triển khai thực hiện công tác kê khai tài sản, thu nhập năm 2025',
        ghiChu: 'Báo cáo mẫu lập trong kỳ đánh giá, nêu kế hoạch, quyết định phê duyệt danh sách và số người đã kê khai (49 người). Báo cáo của xã cần nêu thêm hình thức, địa điểm, thời gian công khai bản kê khai ' +
          'và phải tải kèm biên bản niêm yết hoặc biên bản cuộc họp công khai (tệp mẫu chưa có biên bản này; danh sách họ tên thì che trước khi tải). Không tải bản kê khai tài sản, thu nhập của cá nhân lên hệ thống.'
      },
      'B.1.10.4': {
        soThang: 12, soNgay: 40,
        vanBan: 'Thông báo số 2771/TB-UBND ngày 24/12/2025 của UBND phường Quang Trung về lịch tiếp công dân định kỳ của Chủ tịch UBND phường năm 2026\n' +
          'Thông báo số 2725/TB-UBND ngày 23/6/2026 của UBND phường Quang Trung về lịch tiếp công dân định kỳ của Chủ tịch UBND phường từ tháng 7 đến tháng 12 năm 2026\n' +
          '19 biên bản ghi nhận kết quả tiếp công dân định kỳ của Chủ tịch UBND phường Quang Trung tại các buổi không có công dân đến (từ ngày 02/01/2026 đến ngày 19/11/2026)\n' +
          'Báo cáo số 472/BC-UBND ngày 15/12/2026 của UBND phường Quang Trung về kết quả công tác tiếp công dân, giải quyết khiếu nại, tố cáo năm 2026\n' +
          'Quyết định số 1528/QĐ-UBND ngày 21/9/2026 của UBND phường Quang Trung ban hành Nội quy tiếp công dân',
        ghiChu: 'Tổng số 40 ngày gồm 21 ngày có công dân đăng ký (mục II.1 Báo cáo số 472/BC-UBND) và 19 ngày không có công dân đến (có biên bản từng buổi). ' +
          'Số tháng ghi theo số tháng Chủ tịch tiếp đủ số ngày quy định, phải có lịch và biên bản hoặc sổ tiếp chứng minh; chỉ có thông báo lịch là chưa đủ. ' +
          'Buổi có công dân đến thì tải trang sổ hoặc biên bản đã che họ tên, địa chỉ công dân.'
      },
      'C.1': {
        ktTong: 2, ktPhatHien: 0, gsTong: 0, gsPhatHien: 0,
        vanBan: 'Báo cáo số 1368/BC-UBND ngày 09/12/2026 của UBND phường Hải Lĩnh về kiểm tra nội bộ về triển khai các biện pháp phòng, chống tham nhũng năm 2026',
        ghiChu: 'Theo mục III.1 của báo cáo: 02 cuộc kiểm tra nội bộ, chưa phát hiện hành vi tham nhũng; báo cáo không nêu cuộc giám sát nên ghi 0. Xã ghi thêm từng cuộc ở ô văn bản, mỗi cuộc một dòng (tên cuộc, đối tượng, số, ngày quyết định và kết luận hoặc thông báo kết quả), và tải các văn bản đó. ' +
          'Chỉ tính cuộc đã kết thúc trong kỳ. Cuộc có phát hiện thì ghi số cuộc ở ô phát hiện và ghi mỗi vụ việc một dòng ở Sổ vụ việc cuối trang. Không có cuộc nào thì ghi 0 và giải trình. Ví dụ giả định cách ghi một cuộc: Kiểm tra việc thực hiện quy chế chi tiêu nội bộ tại Trường Tiểu học ABC; Quyết định số 123/QĐ-UBND ngày 10/5/2026; Thông báo kết quả số 145/TB-UBND ngày 05/6/2026; không phát hiện tham nhũng, lãng phí, tiêu cực.'
      },
      'C.2': {
        tinTong: 0, tinPhatHien: 0, donTong: 0, donPhatHien: 0, bcTong: 0, bcPhatHien: 0,
        vanBan: 'Báo cáo số 571/BC-UBND ngày 11/12/2026 của UBND xã Lưu Vệ về kết quả công tác tiếp dân, giải quyết khiếu nại, tố cáo năm 2026 trên địa bàn xã Lưu Vệ\n' + BC665,
        ghiChu: 'Hai báo cáo là ví dụ của hai xã, đều không phát sinh nên ghi 0: Báo cáo số 571/BC-UBND (mục II.2) có 123 đơn khiếu nại, kiến nghị, phản ánh, không có đơn tố cáo; Báo cáo số 665/BC-UBND (mục I.3.c) không phát hiện vụ việc qua phản ánh, báo cáo, tố cáo. ' +
          'Chỉ đếm tin, đơn tố cáo, báo cáo liên quan tham nhũng, lãng phí, tiêu cực; không cộng đơn khiếu nại, kiến nghị thông thường. Có phát sinh thì ghi số tiếp nhận, số vụ phát hiện và ghi Sổ vụ việc; không ghi họ tên người tố cáo, người phản ánh ở bất kỳ ô nào. Ví dụ giả định khi có phát sinh: tiếp nhận 02 đơn tố cáo liên quan tham nhũng, qua xác minh phát hiện 01 vụ việc thì ghi 2 và 1.'
      },
      'D.1': {
        deXayRa: 0, daXuLy: 0,
        vanBan: BC665,
        ghiChu: 'Không phát sinh trường hợp người đứng đầu, cấp phó bị xử lý trách nhiệm (mục I.3.f của báo cáo) nên ghi 0. ' +
          'Có phát sinh thì đếm theo số cơ quan, đơn vị, không đếm theo số người; ghi số, ngày văn bản xử lý trách nhiệm, không ghi họ tên. Ví dụ giả định khi có phát sinh: 01 đơn vị để xảy ra vụ việc, đã xử lý trách nhiệm người đứng đầu theo Quyết định số 123/QĐ-UBND ngày 10/5/2026 của UBND xã ABC thì ghi 1 và 1.'
      },
      'D.2': {
        viPham: 0, daXuLy: 0,
        vanBan: BC665,
        ghiChu: 'Không phát hiện vụ việc, đối tượng vi phạm (mục I.3 của báo cáo: 0 vụ, 0 đối tượng) nên ghi 0. ' +
          'Có phát sinh thì ghi số tổ chức, cá nhân vi phạm và số đã xử lý, khớp với Sổ vụ việc; tải quyết định kỷ luật, xử phạt đã che họ tên hoặc chỉ ghi số, ngày quyết định. Ví dụ giả định khi có phát sinh: 02 cá nhân vi phạm, đã xử lý kỷ luật 02 cá nhân theo các Quyết định số 123/QĐ-UBND, 124/QĐ-UBND ngày 10/5/2026 của UBND xã ABC thì ghi 2 và 2.'
      },
      'D.4.2': {
        phai: 0, da: 0,
        vanBan: BC665,
        ghiChu: 'Không phát sinh tiền, tài sản phải thu hồi (mục I.3 và I.3.e của báo cáo) nên ghi 0. ' +
          'Có phát sinh thì ghi số tiền phải thu hồi, đã thu hồi bằng biện pháp hành chính, khớp với Sổ vụ việc; tải kết luận hoặc quyết định thu hồi và chứng từ nộp tiền. Ví dụ giả định khi có phát sinh: phải thu hồi 45.000.000 đồng theo Quyết định số 123/QĐ-UBND ngày 10/5/2026 của UBND xã ABC, đã nộp ngân sách 45.000.000 đồng.'
      },
      'Đ.2': {
        ghiChu: 'Tiêu chí điểm cộng. Trong kỳ xã không có văn bản kiến nghị cơ quan có thẩm quyền xử lý hành vi tham nhũng, lãng phí, tiêu cực thì để trống ô trên, không tải tệp; báo cáo tình hình chung không thay được. ' +
          'Có thì ghi số, ký hiệu, ngày, trích yếu văn bản kiến nghị và tải tệp PDF. Ví dụ giả định cách ghi: Công văn số 123/UBND-VP ngày 10/5/2026 của UBND xã ABC về việc kiến nghị cơ quan có thẩm quyền xem xét, xử lý hành vi có dấu hiệu tham nhũng trong quản lý, sử dụng đất đai.'
      }
    },
    tep: {
      'A.2.1': [T.cvGopY],
      'A.2.2': [T.raSoatVb],
      'A.2.3.1': [T.ctTklp],
      'A.2.3.2': [T.bcTklp],
      'A.2.4.1': [T.khTuyenTruyen],
      'A.2.4.2': [T.bcTuyenTruyen],
      'A.2.5': [T.theoDoiThpl],
      'B.1.1.1': [T.tthc],
      'B.1.1.2': [T.ckTklp],
      'B.1.1.3': [T.ckUngXu],
      'B.1.1.4': [T.tuyenDung],
      'B.1.1.5': [T.nganSach],
      'B.1.1.6': [T.taiSanCong],
      'B.1.1.7': [T.quyHoach],
      'B.1.1.8': [T.duThaoVb],
      'B.1.2.1': [T.khXdli],
      'B.1.2.2': [T.bcXdli],
      'B.1.3.1': [T.khTuKiemTra],
      'B.1.3.2': [T.bcTuKiemTra],
      'B.1.4': [T.ungXu],
      'B.1.5.1': [T.khChuyenDoi],
      'B.1.5.2': [T.bcChuyenDoi],
      'B.1.5.3': [T.raSoatViTri],
      'B.1.9.1': [T.khKeKhai],
      'B.1.9.2': [T.bcKeKhai],
      'B.1.10.4': [T.tiepDan],
      'C.1': [T.kiemTra],
      'C.2': [T.khieuTo, T.bcPctn],
      'D.1': [T.bcPctn],
      'D.2': [T.bcPctn],
      'D.4.2': [T.bcPctn]
    },
    vuViec: []
  } };
})();
