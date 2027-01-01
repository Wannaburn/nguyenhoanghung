# Bàn giao dự án: Sổ Kế Hoạch Nhà Hàng (PPX)

Cập nhật: 24/11/2026. Người dùng: anh Hưng, Area Manager 3 (AM3) Papaxốt, zone DD, HH, NKKN, SVH, PCAC, NAT. Giao tiếp bằng tiếng Việt.

## Vị trí

- Nhánh git: `claude/restaurant-management-app-4ga6e3`. PR #1 vào `main` (chưa merge).
- App: `quan-ly-nha-hang/index.html`, một file HTML duy nhất, JS thuần, dữ liệu lưu `localStorage` (key `so-ke-hoach-nha-hang.v1`).
- Bản xem thử (Artifact): https://claude.ai/artifact/44F3LHSucyp564n3eS4K8a
  - Trước khi cập nhật Artifact, phải đọc nó bằng `action: "read"` rồi mới publish với `url`.
  - Nội dung publish lên Artifact = `index.html` bỏ 6 dòng đầu (doctype, html, head, meta) và dòng `</html>` cuối. Artifact tự bọc skeleton.
- Sau khi merge, app chạy tại `https://wannaburn.github.io/nguyenhoanghung/quan-ly-nha-hang/`.
- `tai-lieu/`: script và file Excel nguồn (xem cuối file).

## Các màn hình đã có

1. **Chọn chức vụ** khi vào app lần đầu: OM, AM (chọn zone AM1–3), RGM, ARGM (chọn cửa hàng), NV (chọn tên mình). Phân quyền theo ma trận trong `PERM` (D Duyệt / S Sửa / X Xem / — Không). `can(key,min)`, `guard()`, `applyLocks()` ẩn nút và form không có quyền. Chưa có đăng nhập, phân quyền chỉ để mỗi người thấy đúng phần việc, chưa phải bảo mật.
2. **Bản đồ nhà hàng** (màn hình mặc định, `#nha-hang`): bản đồ pixel kiểu nông trại, 4 khu đất cho 5 cửa hàng (NKKN + PCAC chung sân vườn, HH, DD, SVH). Cửa sổ sáng khi tầng có người, ống khói khi bếp có người, bong bóng đếm người và cảnh báo chưa vào ca. Bấm vào thì mở **mặt cắt theo tầng**. Cấu hình trong `SITES`:
   - NKKN + PCAC: bếp chung | sân vườn | bar chung.
   - HH: Lầu 3, 2, 1 khu khách; Trệt quầy + bếp (*giả định*); Hầm quán cà phê.
   - DD: Lầu 2, Lửng khu khách; Trệt khu khách + bếp (bếp *giả định*).
   - SVH: Lầu 1, Trệt (*giả định hoàn toàn*).
   - Chờ anh Hưng xác nhận các phần giả định và việc có thêm NAT hay không.
   Thanh thời gian, tua cả ngày, chấm công vào/ra ca, lịch ca dạng Gantt, nhân viên có `store` và `zone` (floorId:partIndex).
3. **Hôm nay** (`#tong-quan`), viết lại 24/11/2026 theo **17 hạng mục vận hành PPX** (10 ngày, 4 tuần, 3 tháng):
   - Nguồn: Drive "Đào tạo AM Hưng": `HM công việc.xlsx` (giờ, công cụ), `QĐ KHỐI NHÀ HÀNG/Bộ mở - đóng ca các vị trí & 6 note.xlsx`, `QĐ KHỐI NHÀ HÀNG/BỘ QUY ĐỊNH FULL 5S.xlsx`.
   - Dữ liệu trong app: `HM_DAY`, `HM_WEEK`, `HM_MONTH`, `OC` (bộ mở/đóng ca QL, PV, O2C, PC, KSM, BEP), `NOTE6` (47 chú ý), `SAFE` (note an toàn đỏ), `S5_STD`/`S5_AREA` (5 tiêu chuẩn sạch × 9 khu vực).
   - Lưu ở `S.ops['D<ngày>|<mã CH>']`, `W<năm>-<tuần>|CH`, `M<yyyy-mm>|CH`; khóa `hm<n>.<lượt>`, `oc.<nhóm>.<o|c>.<i>.<ca>`, `n6.<mục>.<i>.<ca>`, `sf.<nhóm>.<i>.<ca>`, `s5.<khu>.<chuẩn>` = ok/ng, `note.<n>`, `w<n>`, `m<n>`. Đã tách theo cửa hàng, dùng được cho trang Điều hành zone.
   - Bố cục: Cần chú ý (thêm: HM ngày quá giờ, note an toàn đỏ chưa xong trước 13h / 20h) → tổng 17 HM (chọn CH) → Note an toàn đỏ → 10 HM ngày theo giờ (mở rộng: HM1 bộ mở/đóng ca, HM9 6 note, HM10 5S, HM2 DSR) | cột phải: HM tuần/tháng, doanh thu, việc riêng, sắp tới → sổ giao ca.
   - NV chỉ thấy và tick bộ mở/đóng ca của bộ phận mình.
   - Checklist khung giờ cũ (`SHIFT_CL`, tổng hợp nhiều thương hiệu) đã bỏ khỏi app; file `tai-lieu/daily/` giữ làm tham khảo.
   - **Chờ anh Hưng xác nhận**: 3 mục note an toàn đỏ đánh dấu "chờ xác nhận" (sống–chín/sát sàn, bình chữa cháy/lối thoát hiểm, sàn bếp/dao chảo); giờ của HM 8–10 lấy theo khung "Tập trung vận hành" 10h30–14h & 17h–21h; HM tuần/tháng chưa có thứ/ngày hạn trong file nên chỉ tick trong tuần/tháng.
   - Script: `tai-lieu/hm17/patch_homnay.py` (đã chạy, chỉ để lưu vết).
4. **Cẩm nang** (cập nhật 25/11/2026): 4 tab mới ở đầu, vẽ theo skill `ve-hinh-15-mau`, mã nguồn ở `tai-lieu/camnang/hb_ppx.js` (đã chèn vào app bằng `patch_camnang.py`):
   - **Deadline công việc** (mẫu 15 timeline): dữ liệu `DL`, nhóm Quý → Tháng → Tuần → Ngày → Giờ, lọc theo nhóm, nút "Chỉ việc của AM", tô sáng mốc trùng hôm nay. Nguồn chính: `Deadline báo cáo công việc hệ thống.xlsx`.
   - **Kiến thức vận hành PPX** (mẫu 10 giải phẫu): mặt cắt nhà hàng 9 vị trí + thẻ A–E: 17 HM, 6 NOTE, Full 5S (9 tiêu chuẩn set up, bộ màu FOH/BOH), 5 tiêu chuẩn sạch, note an toàn đỏ.
   - **Quy định công ty** (mẫu 10 giải phẫu): nhân viên PPX với 6 bộ phận = 6 nhóm `QD` (thăng tiến – đào tạo; lương thưởng phúc lợi; nội quy tác phong; tiền & chi phí; hàng hóa; vận hành & sự vụ).
   - **Kiến thức ngành** (mẫu 02 lộ trình): Module 7–16 bộ Leading A Shift (`MOD`), đánh dấu đã học lưu `S.mod`. File Module 11 trên Drive trùng nội dung Module 7.
   - Đã xóa hẳn code 3 tab cũ (Bản đồ công việc, Lộ trình 90 ngày, Kiến thức & công thức; `HB`, `PATH`, `KB`, bài học, máy tính nhanh) bằng `patch_xoa_tab_cu.py`. Dữ liệu cũ `S.learn`, `S.path` trong trình duyệt không còn dùng.
   - Đã thử giao diện kiểu code (commit 2ee4ab8) nhưng anh Hưng không thích, đã quay về kiểu poster bo góc.
5. **Kế hoạch** Năm → Quý → Tháng → Tuần → Ngày, mục tiêu doanh thu tự chia xuống.
6. **Doanh thu** (chung một quán, chưa tách theo cửa hàng), **Lịch** (âm lịch Hồ Ngọc Đức, ngày lễ VN, nhắc việc lặp), **Lưu ý tháng**, **Cài đặt** (bảng quyền, đổi chức vụ, sao lưu).

## Việc tiếp theo đã đề xuất (chờ anh Hưng duyệt)

- **Bước 3**: tách doanh thu theo cửa hàng (`S.revenue` hiện là theo ngày, chung), rồi làm trang **"Điều hành zone"** cho OM/AM: bảng so sánh các cửa hàng (DSR trước 10h, % checklist, chưa vào ca, DT hôm qua) với đèn xanh/vàng/đỏ.
- Viết lại Cẩm nang theo chuẩn PPX.
- Xác nhận cấu hình tầng HH, DD, SVH, NAT.
- Về lâu dài: đăng nhập + máy chủ dữ liệu chung để nhân viên tự chấm công trên điện thoại.

## Cách làm việc đã dùng

- Sửa app bằng script Python thay chuỗi có `assert count==1`. Kiểm tra `node --check` phần `<script>`. Chạy thử bằng Playwright ở 1300px và 400px (dùng `page.clock.install` để cố định giờ), xem lỗi JS và tràn ngang.
- Mỗi thay đổi: commit (tiếng Việt) → push nhánh → publish lại Artifact.
- Ma trận phân quyền có một nguồn duy nhất `tai-lieu/pq/perm.py`. Sửa xong chạy `python3 mkxlsx.py` (trong `pq/`) để tạo Excel, và `python3 pq/mkjs.py` (trong `tai-lieu/`) để tạo `pq/perm.js`, rồi thay các dòng `const PERM=`, `PERM_ROWS`, `ROLE_INFO`, `STORE_LIST` trong app.
- Checklist khung giờ có nguồn `tai-lieu/daily/mk.py` (tạo Excel; dữ liệu QL/PV/TN/BEP/BAR cũng là `SHIFT_CL` trong app). Tổng hợp từ Drive của anh Hưng: PPX "Checklist bộ phận theo khung giờ", Ăn Được Phúc "Checklist Management" + "Chi tiết công việc", Phúc Lộc Thọ "TnD-SOP-FOH" + "Handover-Sealing book", Highlands "Shift Leader Skills", Phúc Long "Sổ tay vận hành" + "Lobby".
- Thông tin nội bộ PPX (cơ cấu, mã cửa hàng, deadline, câu thoại) nằm trong skill `anthropic-skills:viet-quy-trinh-ppx`.

## Nguồn dữ liệu bán hàng (cập nhật 24/11/2026)

- Từ 24/11/2026 công ty dùng Odoo (https://papaxot.hyperdata.vn) thay KAS/SMAC.
- Anh Hưng tải dữ liệu từ Odoo về máy tại `C:\Users\Dell\Downloads\Hưng\ClaudeCode\Dữ liệu`. **Mỗi khi cần dữ liệu, báo anh Hưng** để anh đưa file lên (Google Drive thư mục "Đào tạo AM Hưng", hoặc nối máy qua Remote Control). Phiên cloud không đọc trực tiếp được ổ C của anh.
- Môi trường cloud "nguyenhoanghung" đã mở host papaxot.hyperdata.vn để thử lấy dữ liệu bằng API key Odoo (phiên "Sổ Kế Hoạch PPX – lấy sales T11 từ Odoo").

## Doanh thu theo cửa hàng từ Odoo (24/11/2026)

- Trang Doanh thu có khối "Doanh thu theo cửa hàng": thanh tiến độ so target, bảng DT thuần · % zone · bill · AOV · % CK · TB/ngày · dự báo tháng · target (nhập được, đơn vị triệu) · đạt · dự báo/target, cơ cấu kênh (tại chỗ / mang về / app), biểu đồ ngày lọc theo cửa hàng.
- Dữ liệu nằm trong hằng `ODOO_SALES` (doanh thu từng ngày từng CH + tổng kênh). `applyOdoo()` thay doanh thu mẫu bằng tổng zone theo ngày, xóa target mẫu; target từng CH lưu `S.storeT` (mặc định theo bảng KPI tham khảo: DD 1,3 tỷ, SVH 1 tỷ, NKKN 650tr, PCAC 650tr; HH chưa có).
- **Repo GitHub đang công khai**: trong repo `ODOO_SALES=null`. Số thật chỉ ghi vào bản sao để publish Artifact riêng tư: `python3 -I tai-lieu/odoo/import_sales.py <Sales-...xlsx> <Pivot_Doanh_thu_...xlsx> <bản sao index.html>`.
- File nguồn kỳ 01–24/11: "Sales-T11-theo-cua-hang-ngay.xlsx" và "Pivot_Doanh_thu_papaxot.revenue.report.xlsx" (anh Hưng gửi qua upload). Chưa có số lượng bán theo món.
- Tab "Kiến thức vận hành PPX" (25/11): chỉ còn 2 hình — mổ xẻ nhà hàng theo 6 NOTE (6 thẻ chi tiết) và "An toàn đỏ" (mặt cắt bếp – kho 8 điểm + thẻ ATVSTP, PCCC – ATLĐ, khi có sự cố). Mã nguồn `tai-lieu/camnang/hb_ops_v2.js` (thay `svgRestaurant`, `hbOps` trong hb_ppx.js).

### Cẩm nang bản 3 (24/11)
- Deadline công việc: đổi sang bảng giống file `Deadline báo cáo công việc hệ thống.xlsx` (Thời gian | Nội dung | Người nhận | Hình thức | x theo CH, AMs, Ms. Dung, Ms. Mai, Ms. Ly·Ngọc, Ms. Nhi, Ms. Thơm, MKT, Mr. Đoan, OM). Dữ liệu chỉ lấy từ file đó. Nhóm: Hằng ngày / tuần / tháng / Đào tạo / Nửa năm. Dòng hôm nay tô vàng.
- Kiến thức vận hành: bỏ hình mặt cắt có đường chỉ dẫn, thay bằng sơ đồ mặt bằng 6 khu (bấm khu để lọc note) và mặt bằng bếp – kho 8 điểm An toàn đỏ. Nguồn: `tai-lieu/camnang/hb_v3.js`, patch `patch_v3.py`.

### Basic Skill / Management Skill (30/11)
- Cẩm nang có 5 tab: Deadline · Vận hành PPX · Quy định · **Basic Skill** · **Management Skill** (= Kiến thức ngành Module 7–16).
- Basic Skill: 8 quy trình (đón khách, order quầy 10 bước, giao món, dọn – lau bàn, ca Cashier, kết ca doanh thu, B.L.A.S.T, đào tạo FOH). Dữ liệu `tai-lieu/camnang/basic_skill.js`, nguồn: FULL QT O2C ORDER QUẦY – PV 12.26.xlsx và 10 BẢNG CASHIER QUẦY T12.26.docx (anh Hưng gửi). Thêm quy trình mới: thêm phần tử vào BASIC.

### Mục Di chuyển (27/12)
- Bản đồ TP.HCM với 9 điểm (10 cửa hàng, NKKN và Phượng Các chung một điểm). Chọn từ 2 cửa hàng để ra quãng đường, thời gian từng chặng và tổng; tự xếp thứ tự ngắn nhất, quay về điểm đầu, mở Google Maps.
- `di-chuyen.js` là tệp tạo tự động: `python3 tai-lieu/di-chuyen/build.py <thư mục json>`; sửa ở `ui.js`, `ui.css`, `stores.py`. Quãng đường lấy sẵn từ OSRM (OpenStreetMap, hồ sơ ô tô), không gọi mạng khi chạy. Đổi tọa độ cửa hàng thì phải lấy lại dữ liệu bằng `fetch.py`.
- Thời gian = quãng đường / tốc độ giả định (thường 24, cao điểm 16, vắng 32 km/h).
- Tọa độ lấy từ danh sách ghim Google Maps của anh Hưng (27/12). NTR và NTT không có trong danh sách ghim nên đã bỏ khỏi bản đồ. Anh Hưng xác nhận 2 cửa hàng đã đóng (27/12), đã xóa khỏi STORE_LIST.
- App giờ có 2 tệp: `index.html` + `di-chuyen.js`, phải để cùng thư mục và publish cả hai.
- Bản 2 (27/12): bản đồ vẽ trên canvas, kéo – phóng to – chụm hai ngón, tìm cửa hàng / tên đường, nhãn phút – km trên tuyến, chỉ dẫn từng ngã rẽ, mở rộng toàn màn hình. Lưới đường lấy bằng `luoi_duong.py` và `noi_duong.py` (chạy trong thư mục dữ liệu, sau `fetch.py luoi`), nên có thể thiếu hẻm nhỏ. Artifact không nhúng được Google Maps và không lấy được vị trí người dùng; hai việc này mở sang Google Maps.

### Cẩm nang: tab Set up 5S (01/01/2027)
- Tệp `cam-nang-5s.js` (publish cùng `index.html`, `di-chuyen.js`). 5 phần: Tiêu chuẩn (9 set up + 5 vệ sinh), Nhãn màu FOH/BOH, Khu vực, Nghiệm thu, Xe clear. Nguồn: BỘ QUY ĐỊNH FULL 5S.xlsx, 2. 5S XE CLEAR.xlsx.
- Phiếu nghiệm thu lưu ở `S.s5n['<cửa hàng>|<khu>']` (có trong bản sao lưu). OM, AM, RGM, ARGM được chấm; NV chỉ xem.
- Chờ anh Hưng xác nhận: màu nhãn nhóm phụ BOH (nâu CF hay xanh dương). Chưa đưa vào: tab treo từng kệ của từng cửa hàng (`Tap treo 5S.xlsx`, chưa có HH và NAT).
