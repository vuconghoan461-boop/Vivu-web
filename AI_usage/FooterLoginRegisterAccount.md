# AI Usage Log - Module Footer+ Đăng nhập/Đăng ký+ Trang cá nhân

## Entry 01

* Công cụ: Gemini Pro
* Ngày: 17/09/2026
* Mục đích: Lên ý tưởng tổng thể ban đầu cho module Tài khoản và Footer của website bán vé du lịch VivuGo.
* Tóm tắt prompt: Gửi ảnh phác thảo out-site của nhóm về chủ đề bán vé du lịch và yêu cầu AI đề xuất toàn bộ ý tưởng thiết kế cho phần Tài khoản và Footer.
* Đầu ra đã dùng: Khung ý tưởng sơ bộ về các chức năng tài khoản (Đăng nhập, Đăng ký, Trang cá nhân) và bố cục khu vực Footer.
* Cách kiểm chứng: Đọc rà soát ý tưởng và đối chiếu với phạm vi phân công công việc trong nhóm.
* File/commit liên quan: Tài liệu lên ý tưởng ban đầu.

## Entry 02

* Công cụ: Gemini Pro
* Ngày: 20/09/2026
* Mục đích: Chi tiết hóa tài liệu thiết kế thị giác cho phần Tài khoản, Modal và Footer đồng bộ với tài liệu của nhóm.
* Tóm tắt prompt: Yêu cầu trình bày cụ thể ý tưởng thiết kế thị giác (chưa cần code), đồng bộ bố cục theo tài liệu của bạn Linh (`KLinh\_TKWeb.pdf`, `TKWeb\_Module1.pdf`), nghiên cứu tham khảo các nền tảng du lịch lớn, xin ảnh minh họa bố cục Modal và diễn giải Footer 3 cột kèm cột "Truy cập trên App".
* Đầu ra đã dùng: Bản mô tả chi tiết cấu trúc UI/UX cho Modal tài khoản và Footer 4 cột dùng để hoàn thiện tài liệu thiết kế nhóm.
* Cách kiểm chứng: Đối chiếu trực tiếp với tài liệu `KLinh\_TKWeb.pdf`, `TKWeb\_Module1.pdf` và kiểm tra nguồn trang tham khảo.
* File/commit liên quan: `TKWeb\_tài khoản+footer.pdf`.

## Entry 03

* Công cụ: Gemini Pro
* Ngày: 21/09/2026
* Mục đích: Phát triển ý tưởng tích hợp mục "Lịch của tôi" vào Trang cá nhân sau khi đăng nhập.
* Tóm tắt prompt: Gửi tài liệu `TKWeb\_tài khoản+footer.pdf`, `KLinh\_TKWeb.pdf` cùng ảnh minh họa, yêu cầu phát triển ý tưởng tích hợp phần "Lịch của tôi" của bạn Linh vào khu vực trang cá nhân / avatar khi khách hàng đăng nhập.
* Đầu ra đã dùng: Phương án tổ chức menu thả xuống từ avatar và cách nhúng khu vực quản lý lịch trình vào trang cá nhân.
* Cách kiểm chứng: Đối chiếu với yêu cầu tích hợp của nhóm trưởng.
* File/commit liên quan: Tài liệu thiết kế tích hợp.

## Entry 04

* Công cụ: Google AI Studio (Gemini 4 Neon)
* Ngày: 21/09/2026
* Mục đích: Dựng bản web demo giao diện đầu tiên cho trang Tài khoản tích hợp Lịch của tôi, Footer và trang Liên hệ.
* Tóm tắt prompt: Yêu cầu dựa trên 2 tài liệu thiết kế (`TKWeb\_tài-chân trang.pdf`, `KLinh\_TKWeb.pdf`) để tạo mã giao diện trang Tài khoản (`account.html`) tích hợp Dashboard "Lịch của tôi", Modal Đăng nhập/Đăng ký chia đôi màn hình và Footer; sau đó tạo tiếp trang Liên hệ (`contact.html`) theo Mô-đun 4.
* Đầu ra đã dùng: Bản mẫu ứng dụng "TripGo - Tài khoản \& Lịch Của Tôi" và "Bảng điều khiển tài khoản VivuGo" (gồm `account.html`, `contact.html` và các thành phần giao diện mẫu) để làm cơ sở trực quan hóa bố cục cho dự án HTML/CSS/JS thuần.
* Cách kiểm chứng: Chạy xem trước trực tiếp trên khung Preview của Google AI Studio và kiểm tra các thành phần hiển thị (Header, Modal, Dashboard Lịch, Footer).
* File/commit liên quan: Bản demo tham khảo ban đầu (`account.html`, `contact.html`).

## Entry 05

* Công cụ: Gemini Pro
* Ngày: 30/09/2026
* Mục đích: Lập trình bản demo tích hợp đầy đủ Tài khoản, Trang cá nhân (kèm Lịch của tôi) và Footer theo yêu cầu nhóm trưởng.
* Tóm tắt prompt: Gửi ảnh tham khảo trang cá nhân Traveloka, 4 file tài liệu thiết kế (`KLinh\_TKWeb`, `TKWeb\_tài khoản+footer`) và ảnh yêu cầu của nhóm trưởng để nhờ AI viết code web demo cho cả 3 phần.
* Đầu ra đã dùng: Bộ mã nguồn demo ban đầu (`TKFooterTCN.html`, `TKFooterTCN.css`, `TKFooterTCN.js`) gồm Navbar, Dropdown tài khoản, Lịch của tôi, Footer và Modal Đăng nhập/Đăng ký.
* Cách kiểm chứng: Mở file HTML trên trình duyệt cục bộ để kiểm tra bố cục và các tương tác cơ bản.
* File/commit liên quan: `TKFooterTCN.html`, `TKFooterTCN.css`, `TKFooterTCN.js`.

## Entry 06

* Công cụ: Gemini Pro
* Ngày: 05/10/2026
* Mục đích: Cập nhật nền Footer sang dạng hình ảnh mờ theo Bộ nhận diện thương hiệu và nắm vững kiến thức kỹ thuật phục vụ vấn đáp.
* Tóm tắt prompt: Đính kèm file `Bộ nhận diện.pdf` và ảnh mẫu, yêu cầu chuyển nền Footer từ màu xanh sang hình ảnh mờ để chữ rõ nét, hỏi tác động lên HTML/CSS/JS và nhờ giải thích dễ hiểu để chuẩn bị trả lời giảng viên cuối kỳ.
* Đầu ra đã dùng: Đoạn mã CSS sử dụng `linear-gradient` phủ lớp tối kết hợp `background-image` cho `.footer` và phần giải thích cơ chế hoạt động.
* Cách kiểm chứng: Áp dụng CSS vào bản demo, kiểm tra độ tương phản chữ trắng trên nền ảnh.
* File/commit liên quan: `TKFooterTCN.css` (sau này tách thành `css/footer.css`).

## Entry 07

* Công cụ: Gemini Pro
* Ngày: 19/10/2026
* Mục đích: Điều chỉnh lại giao diện và màu sắc nền Footer theo đề xuất mới của nhóm.
* Tóm tắt prompt: Gửi 2 ảnh style mẫu từ nhóm và yêu cầu chỉnh sửa lại mã HTML, CSS, JS của phần Footer sang tông nền ảnh mờ mới.
* Đầu ra đã dùng: Đoạn mã cập nhật thuộc tính nền, font chữ (`Be Vietnam Pro`, `Inter`) và màu hover (`#FF9D16`) cho Footer.
* Cách kiểm chứng: Kiểm tra hiển thị trực tiếp trên trình duyệt và gửi ảnh chụp cho nhóm duyệt.
* File/commit liên quan: `TKFooterTCN.html`, `TKFooterTCN.css`.

## Entry 08

* Công cụ: Gemini Pro
* Ngày: 24/10/2026 - 25/10/2026
* Mục đích: Sửa lỗi liên kết CSS, hoàn thiện hiển thị Footer và tích hợp logo thương hiệu VivuGo theo feedback của nhóm.
* Tóm tắt prompt: Hỏi cách liên kết `TKFooterTCN.css`, kiểm tra phần CSS còn lại của Footer, gửi toàn bộ code HTML/CSS khi chạy thử bị lỗi hiển thị, cập nhật logo thật (`assets/LogoVivugo.png`) và áp dụng góp ý từ các thành viên nhóm (Lan, Linh), hỏi cách viết đường dẫn ảnh cục bộ.
* Đầu ra đã dùng: Mã HTML/CSS đã sửa lỗi liên kết, thay logo chữ bằng thẻ `<img>` trỏ tới `assets/LogoVivugo.png` và tinh chỉnh lưới Footer.
* Cách kiểm chứng: Mở file HTML trên trình duyệt để xác nhận Footer hiển thị đúng lưới 3 cột và logo tải được.
* File/commit liên quan: `TKFooterTCN.html`, `TKFooterTCN.css`, `assets/LogoVivugo.png`.

## Entry 09

* Công cụ: Gemini Pro
* Ngày: 26/10/2026
* Mục đích: Xử lý logo trong suốt, sửa lỗi lệch thanh Newsletter khi cuộn và tinh chỉnh thẩm mỹ hoàn thiện Footer.
* Tóm tắt prompt: Yêu cầu xử lý xóa nền trắng logo, sửa lỗi hiển thị trên Integrated Browser, sửa lỗi lệch dòng "Săn vé rẻ \& Deal độc quyền hàng tuần" khi cuộn, thay ảnh nền Footer (`assets/AnhnenFooter.png`), đồng bộ màu xanh thanh Newsletter (`#017DE5`) theo logo VivuGo, phóng to và căn thẳng hàng logo với các cột thông tin.
* Đầu ra đã dùng: Bộ mã CSS hoàn chỉnh cho `.newsletter-bar`, `.footer`, `.footer-logo` (căn chỉnh `margin-top`, `margin-left`, `max-width: 220px`) và ảnh nền phù hợp.
* Cách kiểm chứng: Chạy thử trên trình duyệt, cuộn trang kiểm tra thanh Newsletter không bị lệch và chụp ảnh xác nhận cùng nhóm.
* File/commit liên quan: `TKFooterTCN.html`, `TKFooterTCN.css`, `assets/AnhnenFooter.png`, `assets/LogoVivugo.png`.

## Entry 10

* Công cụ: Gemini Pro
* Ngày: 27/10/2026
* Mục đích: Tách riêng mã nguồn Footer chuẩn hóa đường dẫn ảnh để gửi nhóm trưởng merge vào nhánh `main` và hiểu rõ từng thuộc tính CSS.
* Tóm tắt prompt: Hỏi cách xử lý đường dẫn ảnh khi gửi code cho nhóm trưởng, yêu cầu tách riêng file HTML/CSS chỉ chứa Footer, hỏi xem có cần file JS không, và yêu cầu giải thích chi tiết các thuộc tính CSS (`font-family`, `transition`, `.footer-col:first-child`, `letter-spacing`, `display: flex`, `.footer-icon`, `.social-icons a`).
* Đầu ra đã dùng: Cặp file Footer độc lập (`footer.html`, `css/footer.css`) sẵn sàng bàn giao cho nhóm trưởng tích hợp vào `index.html`, cùng phần giải thích kỹ thuật chi tiết.
* Cách kiểm chứng: Kiểm tra lại mã HTML/CSS đã tách, xác nhận các đường dẫn tương đối (`../assets/AnhnenFooter.png`) và hiệu ứng hover hoạt động đúng.
* File/commit liên quan: `footer.html`, `css/footer.css`, `assets/AnhnenFooter.png`, `index.html`.

## Entry 11

* Công cụ: Claude
* Ngày: 01/11/2026
* Mục đích: Viết lại gọn gàng và sửa lỗi toàn bộ module Tài khoản (Đăng nhập, Đăng ký, Trang cá nhân tích hợp Lịch của tôi), bỏ phần Footer đã hoàn thiện.
* Tóm tắt prompt: Tải lên 3 file `TKFooterTCN.html`, `TKFooterTCN.css`, `TKFooterTCN.js` và tài liệu thiết kế, yêu cầu đơn giản hóa cho dự án chỉ làm frontend và hoàn thiện phần Tài khoản + Trang cá nhân tích hợp Lịch của tôi.
* Đầu ra đã dùng: Bộ 3 file mới `TaiKhoanTCN.html`, `TaiKhoanTCN.css`, `TaiKhoanTCN.js` đã sửa lỗi nút ẩn/hiện mật khẩu, đổi `alert()` sang báo lỗi inline, thêm thanh độ mạnh mật khẩu, lọc trạng thái chuyến đi và lưu phiên bằng `localStorage`.
* Cách kiểm chứng: Kiểm tra cú pháp JS và chạy thử đăng nhập (`demo@vivugo.vn` / `12345678`), đăng ký và lọc chuyến đi trên trình duyệt.
* File/commit liên quan: `TaiKhoanTCN.html`, `TaiKhoanTCN.css`, `TaiKhoanTCN.js`.

## Entry 12

* Công cụ: Gemini Pro
* Ngày: 01/11/2026
* Mục đích: Tham khảo thêm phương án chỉnh sửa 3 file HTML/CSS/JS cho module Tài khoản và Trang cá nhân tích hợp Lịch của tôi.
* Tóm tắt prompt: Gửi toàn bộ mã HTML, CSS, JS hiện có kèm 2 file tài liệu thiết kế (`TKWeb\_tài khoản+footer (3).pdf`, `KLinh\_TKWeb (3).pdf`), yêu cầu lược bỏ Footer và sửa lại phần Tài khoản + Trang cá nhân.
* Đầu ra đã dùng: Đối chiếu ý tưởng cấu trúc giao diện và logic JS với bản đã làm ở Claude để chọn phương án gọn nhất.
* Cách kiểm chứng: So sánh cấu trúc mã nguồn giữa hai phương án.
* File/commit liên quan: Tài liệu tham khảo đối chiếu.

## Entry 13

* Công cụ: Claude
* Ngày: 02/11/2026
* Mục đích: Tách mã nguồn thành các module độc lập để tương thích với kiến trúc `iframe` của `index.html` chung.
* Tóm tắt prompt: Gửi lại đoạn mã JS gốc để đối chiếu, sau đó gửi ảnh cấu trúc thư mục của nhóm trưởng để nhờ tách thành các module riêng biệt (`modules/account` và `modules/calendar`).
* Đầu ra đã dùng: Cấu trúc tách `modules/account/` (kèm `header-account.js`, `header-account.css` giao tiếp qua `postMessage`) và `modules/calendar/`.
* Cách kiểm chứng: Kiểm tra cú pháp JS, đối chiếu các `id` HTML và thử luồng mở popup qua `index.html`.
* File/commit liên quan: `modules/account/\*`, `modules/calendar/\*`.

## Entry 14

* Công cụ: Claude
* Ngày: 03/11/2026
* Mục đích: Tái cấu trúc thư mục và tách riêng trang `login.html`, `register.html` theo quy ước đặt tên mới của nhóm.
* Tóm tắt prompt: Gửi file `index.html` mới và `mycalendar.js` của bạn Linh, yêu cầu tách và đặt lại tên file cho chuẩn quy ước chung của nhóm.
* Đầu ra đã dùng: Cấu trúc thư mục `pages/account/` gồm `login.html`, `register.html` kèm CSS/JS tương ứng và `auth.js` (gom hàm dùng chung); bỏ `modules/calendar` cũ để tránh trùng với `mycalendar/` của Linh.
* Cách kiểm chứng: Kiểm tra đường dẫn tương đối trong `index.html` và test luồng đăng nhập/đăng ký bằng Live Server.
* File/commit liên quan: `pages/account/login.html`, `pages/account/register.html`, `pages/account/auth.js`.

## Entry 15

* Công cụ: Gemini Pro
* Ngày: 03/11/2026
* Mục đích: Kiểm tra quy trình tải `index.html` chung của nhóm về máy để ghép thử phần Tài khoản trước khi đẩy lên Git.
* Tóm tắt prompt: Gửi nội dung `index.html` của nhóm và hỏi xác nhận cách ghép thử phần tài khoản tại máy cá nhân rồi mới đẩy code lên lại.
* Đầu ra đã dùng: Hướng dẫn kiểm tra đường dẫn tương đối và quy trình ghép thử an toàn trước khi push.
* Cách kiểm chứng: Đối chiếu các thẻ `<button data-page="...">` trong `index.html`.
* File/commit liên quan: `index.html`.

## Entry 16

* Công cụ: Claude
* Ngày: 06/11/2026
* Mục đích: Làm rõ các rủi ro tích hợp giữa `auth.js` với `app.js` và hướng dẫn kiểm thử chuẩn trên Live Server.
* Tóm tắt prompt: Yêu cầu giải thích chi tiết các lưu ý đã nêu ở phiên trước (việc thiếu `app.js`, nút "Tài khoản" trỏ sai thư mục `service/account`, cách chạy Live Server).
* Đầu ra đã dùng: Checklist 5 bước kiểm thử trên Live Server và cách kiểm tra lỗi 404 trong Console (F12).
* Cách kiểm chứng: Thực hiện kiểm thử từng bước trên Live Server theo hướng dẫn.
* File/commit liên quan: `pages/account/auth.js`, `index.html`.

## Entry 17

* Công cụ: Claude
* Ngày: 07/11/2026
* Mục đích: Bổ sung nút đăng nhập mạng xã hội (Google, Facebook, Apple dạng hiển thị), tích hợp chặn khách vào `mycalendar.js` và thảo luận phương án bỏ `auth.js`.
* Tóm tắt prompt: Yêu cầu chỉ tập trung làm trang Đăng nhập/Đăng ký có thêm hàng nút Gmail/Facebook/Apple (chỉ hiển thị, chưa cần backend), tích hợp `mycalendar.js`; sau đó hỏi lý do tồn tại `auth.js` và yêu cầu bỏ `auth.js`, đưa Lịch của tôi vào Trang cá nhân kiểu Facebook mà không sửa file của Linh.
* Đầu ra đã dùng: Bản cập nhật `pages/account/login.html`, `pages/account/register.html`, `auth.js` có hàng nút social và đoạn kiểm tra `VG\_USER`; thống nhất phương án bỏ `auth.js` cho đợt sửa kế tiếp.
* Cách kiểm chứng: Chạy kiểm thử giả lập 4 bước (đăng ký, đăng nhập, đăng xuất, chặn khách) và kiểm tra lại trên Live Server.
* File/commit liên quan: `pages/account/login.html`, `pages/account/register.html`, `pages/account/auth.js`; commit: `a499b78`, `e5fa7ed`, `89db51d`.

## Entry 18

* Công cụ: Gemini Pro
* Ngày: 07/11/2026
* Mục đích: Xử lý bỏ `auth.js`, nhúng `mycalendar` vào Trang cá nhân sau khi đăng nhập (không sửa file của Linh), dọn dẹp file CSS/JS cũ trong `pages/account/` và chuẩn hóa đặt tên.
* Tóm tắt prompt: Đính kèm 8 file (`My\_calendar.html/css`, `mycalendar (2).js`, `login.\*`, `register.html`, `auth.js`), yêu cầu bỏ `auth.js` bằng cách đưa hàm chung vào `login.js` và `register.js`, đưa `mycalendar` vào trang cá nhân sau khi đăng nhập và hướng dẫn đặt tên chuẩn theo ảnh.
* Đầu ra đã dùng: Mã nguồn đã tách bỏ `auth.js`, bổ sung trang `pages/account/account.html` nhúng `mycalendar`, giải thích chi tiết các phần chỉnh sửa và dọn dẹp các file CSS/JS cũ nằm trong `pages/account/` để tách sang thư mục `css/` và `js/`.
* Cách kiểm chứng: Mở thử trên trình duyệt để kiểm tra luồng chuyển từ Đăng nhập sang Trang cá nhân.
* File/commit liên quan: `pages/account/login.html`, `pages/account/register.html`, `pages/account/account.html`, `css/login.css`, `css/register.css`, `css/account.css`, `js/login.js`, `js/register.js`, `js/account.js`; commit: `173e043`, `29f59be`, `e1b8bd7`, `2d176d8`, `fd55cfc`, `c09b9f5`.

## Entry 19

* Công cụ: Gemini Pro
* Ngày: 08/11/2026 - 09/11/2026
* Mục đích: Hiểu rõ mã nguồn các trang tài khoản, sửa lỗi mất CSS (màn hình đen trắng) khi merge và nắm quy trình `git pull` / merge.
* Tóm tắt prompt: Yêu cầu giải thích các thẻ `<link>` ở đầu file và toàn bộ mã nguồn; hỏi lý do khi nhóm trưởng merge thì bị màn hình đen trắng; nhờ hướng dẫn chi tiết lệnh `git pull` và cách tự merge để kiểm thử trên VS Code cá nhân.
* Đầu ra đã dùng: Quy trình kéo code từ nhánh `main` (`git pull`), sửa đường dẫn tương đối (`../../css/...`, `../../js/...`) bị lệch khi merge và tải lại bộ file chuẩn lên GitHub.
* Cách kiểm chứng: Thực hiện `git pull`, mở lại trang bằng Live Server xác nhận giao diện không còn bị mất CSS.
* File/commit liên quan: `index.html`, `pages/account/login.html`, `pages/account/register.html`, `pages/account/account.html`; commit: `ce46ce2`, `7f9ecc7`, `61dfeaa`.

## Entry 20

* Công cụ: Claude
* Ngày: 23/11/2026
* Mục đích: Hoàn thiện bộ file tài khoản với icon SVG nhúng trực tiếp, trang cá nhân nhúng `mycalendar` bằng `iframe` và tách trang Đăng nhập/Đăng ký độc lập.
* Tóm tắt prompt: Gửi ảnh yêu cầu chỉnh sửa mới (sửa biểu tượng Google/Facebook/Apple, bỏ header/footer ở trang đăng nhập, sửa nút Đăng ký không bấm được, bỏ `auth.js` và đưa Lịch của tôi vào trang cá nhân).
* Đầu ra đã dùng: Bộ 10 file mới (gồm các trang đăng nhập, đăng ký, trang cá nhân và script điều khiển header) dùng SVG trực tiếp thay Font Awesome, nhúng `mycalendar/mycalendar.html` qua `iframe` mà không đụng file của Linh.
* Cách kiểm chứng: Chạy thử luồng đăng nhập, đăng ký, đổi avatar trên header, đăng xuất và mở tab Lịch của tôi trên Live Server.
* File/commit liên quan: `pages/account/login.html`, `pages/account/register.html`, `pages/account/account.html`, `css/login.css`, `css/register.css`, `css/account.css`, `js/login.js`, `js/register.js`, `js/account.js`, `js/headeraccount.js`.

## Entry 21

* Công cụ: Gemini Pro
* Ngày: 23/11/2026
* Mục đích: Cập nhật 9 file `account`, `login`, `register` và `css/footer.css` theo yêu cầu mới mà không ảnh hưởng đến code của các thành viên khác.
* Tóm tắt prompt: Đính kèm 9 file (`account.\*`, `login.\*`, `register.\*`), ảnh yêu cầu và file `css/footer.css`, yêu cầu sửa và giải thích kỹ từng vị trí chỉnh sửa.
* Đầu ra đã dùng: Các đoạn mã chỉnh sửa cục bộ cho `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `css/account.css`, `css/login.css`, `css/register.css`, `js/account.js`, `js/login.js`, `js/register.js` và `css/footer.css`.
* Cách kiểm chứng: Kiểm tra hiển thị trên trình duyệt để đảm bảo không xung đột CSS với phần của thành viên khác.
* File/commit liên quan: `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `css/account.css`, `css/login.css`, `css/register.css`, `css/footer.css`, `js/account.js`, `js/login.js`, `js/register.js`.

## Entry 22

* Công cụ: Claude
* Ngày: 26/11/2026
* Mục đích: Kiểm tra chi tiết các dòng đã sửa (icon SVG) và xây dựng hộp thoại mô phỏng đăng nhập nhanh bằng Google, Facebook, Apple.
* Tóm tắt prompt: Yêu cầu liệt kê rõ vị trí các dòng đã sửa, hỏi việc đăng nhập qua Google/Facebook/Apple có bắt buộc cần backend không, và yêu cầu lập trình tính năng mô phỏng chọn tài khoản cho cả 3 nút.
* Đầu ra đã dùng: Các bản cập nhật trên `pages/account/login.html`, `pages/account/register.html`, `css/login.css`, `js/login.js`, `js/register.js`, `js/account.js` bổ sung `data-provider`, hàm `bindSocial()` và hộp thoại "Chọn tài khoản" mô phỏng kết nối vào luồng đăng nhập.
* Cách kiểm chứng: Kiểm thử đầy đủ các bước mở hộp thoại chọn tài khoản, bấm Hủy, chọn tài khoản demo và xác nhận quay về trang chủ kèm avatar trên header.
* File/commit liên quan: `pages/account/login.html`, `pages/account/register.html`, `css/login.css`, `js/login.js`, `js/register.js`, `js/account.js`; commit: `64d65c6`, `cfe6676`, `7fefb67`, `d03119c`.

## Entry 23

* Công cụ: Gemini Pro
* Ngày: 26/11/2026
* Mục đích: Thay ảnh bìa trang cá nhân, tích hợp `js/headeraccount.js` vào `index.html`, nâng cấp giao diện Trang cá nhân và xây dựng `js/userlogic.js` quản lý dữ liệu 2 loại tài khoản.
* Tóm tắt prompt: Hỏi cách thay ảnh bìa `assets/Anhbiatcn.jpg` trong `css/account.css`, sửa lỗi nhúng `js/headeraccount.js` vào `index.html`, yêu cầu sửa luồng nút Đăng nhập/Đăng ký + nút avatar tròn kiểu Facebook + cho phép tải ảnh đại diện + bỏ hạng/điểm thành viên, và tạo file `js/userlogic.js` phân biệt tài khoản demo (có sẵn chuyến đi) với tài khoản mới đăng ký (trắng thông tin, có mục Bài viết của tôi).
* Đầu ra đã dùng: File mới `js/userlogic.js` (chứa đối tượng `VivuUser`), bản cập nhật `js/headeraccount.js`, `js/login.js`, `js/register.js`, `js/account.js`, `css/account.css` và đường dẫn ảnh bìa `../assets/Anhbiatcn.jpg`.
* Cách kiểm chứng: Kiểm tra kết nối giữa `js/userlogic.js` với các trang HTML/JS và chạy thử trên trình duyệt.
* File/commit liên quan: `js/userlogic.js`, `js/headeraccount.js`, `js/account.js`, `js/login.js`, `js/register.js`, `css/account.css`, `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `assets/Anhbiatcn.jpg`; commit: `64d65c6`, `cfe6676`, `7fefb67`, `d03119c`.

## Entry 24

* Công cụ: Claude
* Ngày: 27/11/2026
* Mục đích: Rà soát chéo toàn bộ bộ 10 file mới nhất của module Tài khoản để kiểm tra lỗi tiềm ẩn.
* Tóm tắt prompt: Gửi 10 file (`css/account.css`, `css/login.css`, `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `js/account.js`, `js/login.js`, `js/register.js`, `js/headeraccount.js`, `js/userlogic.js`) yêu cầu đọc và kiểm tra xem khi chạy toàn bộ luồng có ổn định không.
* Đầu ra đã dùng: Phiên tạm dừng do hết hạn mức miễn phí, chuyển sang kiểm tra và sửa lỗi trực tiếp trên Gemini Pro.
* Cách kiểm chứng: Chuyển tiếp sang phiên debug kế tiếp trên Gemini Pro.
* File/commit liên quan: `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `css/account.css`, `css/login.css`, `js/account.js`, `js/login.js`, `js/register.js`, `js/headeraccount.js`, `js/userlogic.js`.

## Entry 25

* Công cụ: Gemini Pro
* Ngày: 27/11/2026 - 28/11/2026
* Mục đích: Khắc phục lỗi trắng trang khi đăng nhập, đồng bộ `index.html` với nhánh `main` và hiểu rõ cơ chế lưu trữ `localStorage`.
* Tóm tắt prompt: Báo lỗi đăng nhập cả tài khoản demo lẫn tài khoản mới đều bị trắng trang (kèm 10 file code và ảnh chụp), gửi 3 file CSS (`css/account.css`, `css/login.css`, `css/register.css`) để rà soát, gửi `index.html` vừa pull từ `main` để gộp code mới (`js/headeraccount.js`, `js/userlogic.js`), và nhờ giải thích chi tiết dữ liệu đăng ký đi về đâu (`localStorage` nằm ở đâu trong `js/userlogic.js`).
* Đầu ra đã dùng: Bản sửa lỗi render cho `js/account.js`, `css/account.css`, `index.html` đã đồng bộ với nhánh `main` và phần giải thích cơ chế `localStorage`.
* Cách kiểm chứng: Chạy thử đăng nhập tài khoản demo và tạo tài khoản mới trên trình duyệt, kiểm tra dữ liệu hiển thị đầy đủ không còn bị trắng trang và kiểm tra mục Application -> Local Storage trong DevTools.
* File/commit liên quan: `index.html`, `js/userlogic.js`, `js/headeraccount.js`, `js/account.js`, `js/login.js`, `js/register.js`, `css/account.css`, `css/login.css`, `css/register.css`, `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`; commit: `69e9f6c` (`fix index`), `0f0ae4e`, `6a5a534`, `6a30f56`.

## Entry 26

* Công cụ: Gemini Pro
* Ngày: 29/11/2026
* Mục đích: Hoàn thiện chi tiết UI/UX cho Đăng nhập/Đăng ký, Trang cá nhân (kèm responsive mobile) và nâng cấp tính năng trang Bài viết của tôi.
* Tóm tắt prompt: Yêu cầu chỉnh trang Đăng nhập/Đăng ký (bỏ Apple, chỉ giữ Google \& Facebook, phóng to logo `assets/LogoVivugo.png`, xóa dòng gợi ý tài khoản mẫu); chỉnh Trang cá nhân (gộp Đăng xuất vào menu avatar tròn, xóa chuông thông báo và thông số thừa, khóa sửa Email, hiện full CCCD, thay Sở thích bằng Đổi mật khẩu, xóa dòng thừa dưới tên để không dính ảnh bìa trên điện thoại); nâng cấp Bài viết của tôi (thay nút thùng rác bằng menu 3 chấm Sửa/Xóa, cho chọn nhiều ảnh và cho phép đăng ảnh không bắt buộc nhập tiêu đề/nội dung); tổng hợp bảng các file đã sửa.
* Đầu ra đã dùng: Mã nguồn hoàn thiện cho `js/headeraccount.js`, `js/userlogic.js`, `js/account.js`, `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `css/login.css`, `css/account.css` và bảng tổng hợp danh sách file thay đổi.
* Cách kiểm chứng: Chạy thử trên desktop và chế độ giả lập điện thoại (DevTools Responsive) để xác nhận hết lỗi đè ảnh bìa, test đăng nhiều ảnh không cần caption và menu 3 chấm Sửa/Xóa bài viết.
* File/commit liên quan: `js/headeraccount.js`, `js/userlogic.js`, `js/account.js`, `pages/account/account.html`, `pages/account/login.html`, `pages/account/register.html`, `css/login.css`, `css/account.css`, `assets/LogoVivugo.png`; commit: `d1f0318`, `65f0885`, `1b58ec6`.

## Entry 27

* Công cụ: Gemini Pro
* Ngày: 30/11/2026 - 05/12/2026
* Mục đích: Giải thích vai trò kiến trúc của `js/headeraccount.js` phục vụ bảo vệ đồ án và tổng hợp tài liệu `AI Usage Log`.
* Tóm tắt prompt: Yêu cầu giải thích toàn bộ nội dung, tác dụng và giá trị của `js/headeraccount.js` (đối chiếu với câu hỏi của nhóm trưởng về đảm bảo logic đăng nhập/đăng ký); nhờ hỗ trợ tổng hợp lịch sử sử dụng AI từ 3 nền tảng (Gemini Pro, Claude, Google AI Studio) theo mẫu `AI Usage Log`.
* Đầu ra đã dùng: Tài liệu giải thích vai trò `js/headeraccount.js` và phương án trích xuất, tổng hợp nhật ký sử dụng AI chính xác theo mốc thời gian.
* Cách kiểm chứng: Đối chiếu giải thích với mã nguồn `js/headeraccount.js` thực tế và rà soát mốc thời gian từ các tệp log xuất ra.
* File/commit liên quan: `js/headeraccount.js`, `AI\_Usage\_Log.md`.

