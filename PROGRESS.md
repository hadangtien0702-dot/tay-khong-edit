# Tay Không Edit: nhật ký

## 03/12/2026 14:15 · Đưa lên GitHub, có link công khai bấm là chạy

**Bối cảnh.** Anh: "up lên git a gửi link đi được ko e". Em đẩy lên ở chế độ riêng tư trước, rồi hỏi anh; anh chọn
"Công khai, bấm là chạy" (giữ cả `PROGRESS.md` và `kiem.js` trong bản công khai).

**Đã làm gì.**
- Thư mục này thành một repo git riêng (trước đó chưa nằm trong repo nào). Repo: `github.com/hadangtien0702-dot/tay-khong-edit`,
  CÔNG KHAI. Trang chạy được: `https://hadangtien0702-dot.github.io/tay-khong-edit/` (GitHub Pages, lấy từ nhánh `main`).
- Commit ghi bằng địa chỉ thư ẩn của GitHub (`...@users.noreply.github.com`, đặt riêng cho repo này) để email thật của anh
  không hiện trong lịch sử công khai.
- Thêm `README.md` cho người nhận link (link chạy, bảng 7 động tác, cách chạy trên máy) và `.gitignore`.

**☠️ Từ nay đẩy lên `main` = đổi luôn trang công khai** sau khoảng 40 giây. Thử xong trên máy rồi mới đẩy.

**Kiểm chứng (đo trên link công khai, không đo trên máy).**
- 4 file `index.html`, `app.js`, `kiem.js`, `mau.mp4`: md5 trên web khớp bản trong git 4/4.
- Xin một khúc video giữa file: trả 206, `content-range: bytes 1000000-1000099/20834899` → tua được (trang báo tua tới 60,00 / 60,00).
- Mở repo khi không đăng nhập: 200.
- `kiem.js` chạy ngay trên trang công khai: 49/49 mục đạt; bộ nhận diện tải được, kiểu GPU; khung không có tay trung vị 26,7 ms.

**CHƯA kiểm được.** Camera trên link công khai (khung trình duyệt của app Claude chặn camera): anh mở link bằng Chrome,
bấm "Bật camera" một lần là biết. Chưa thử trên điện thoại và trên Safari.

## 03/12/2026 13:26 · Thêm động tác một ngón ☝️ rê timeline

**Bối cảnh.** Anh: "a mún thêm thao tác 1 ngón rê timeline". Em hiểu: giơ một ngón trỏ, đưa tay trái phải thì đầu phát
chạy theo ngón, như rê chuột trên thước của Premiere. Sau đó anh nhắn "ok r á e".

**Đã sửa gì.**
- ☝️ Một ngón (ngón trỏ duỗi, ba ngón kia co) = rê TUYỆT ĐỐI: ngón ở 15% → 85% bề ngang hình camera ứng với đầu →
  cuối dòng thời gian; chỉ đâu đầu phát tới đó, kẹp ở cuối sequence. 👌 chụm ngón vẫn là tua TƯƠNG ĐỐI (20 giây cho hết
  bề ngang) để chỉnh tinh. Hai cái bổ sung nhau: rê nhanh rồi tua tinh.
- Phải giữ một ngón 200 ms mới vào rê, để lúc làm ✌️ (ngón trỏ lên trước ngón giữa) không bị tính nhầm. Đang rê thì các
  động tác khác không ăn; thả ra nghỉ 300 ms.
- Trên hình camera: chấm cam ở đầu ngón trỏ + vạch dọc, và hai vạch mờ đánh dấu vùng tay ứng với đầu / cuối timeline.
- Bảng động tác 7 ô xếp 2 hàng (xếp 1 hàng thì chữ gãy 5 dòng, ô cao 149 px; nay ô cao nhất 73 px, 0 ô tràn chữ).

**Bẫy gặp khi đo (thước sai, không phải trang sai).** Bài đo treo quá 45 giây. Gốc: anh đang ở cửa sổ Chrome nên app
Claude không ở phía trước, khung trình duyệt của nó hãm `setTimeout` còn 1 nhịp mỗi giây (đo: 10 lần chờ 40 ms mất
9.540 ms). `kiem.js` đổi cách chờ sang MessageChannel (không bị hãm): cả bài chạy 7 giây. Gọi bài đo thì cho chạy nền
rồi hỏi kết quả sau, đừng `await` thẳng trong một lệnh.

**Kiểm chứng.** `kiem.js` 49/49 mục đạt. Mục mới: ngón ở giữa hình → đầu phát 30,000 giây và video thật dừng ở 30,000;
ngón ở 1/4 vùng tay → 15,002; vượt vạch phải → kẹp 60,000; sequence còn 50 giây thì kẹp 50,000; nhấp nháy 66 ms vẫn
giữ rê; suốt lúc rê không thao tác nào bị kích. Hai đối chứng: ✌️ giữ 1 giây không vào rê và cắt ăn đúng 1 lần; ngón
trỏ lên trước 132 ms rồi mới thành hai ngón không bị tính là rê.

**CHƯA kiểm được.** Vẫn là bàn tay thật: bộ nhận diện có thấy "ngón trỏ duỗi, ba ngón co" ổn định không, và rê tuyệt
đối trên video dài có rung quá không (60 giây trên một tầm tay thì rung tay 0,5% = 0,3 giây).

## 03/12/2026 13:17 · Ô camera to + dòng thời gian kiểu Premiere (track, clip, ripple)

**Bối cảnh.** Anh thử trong khung trình duyệt của app Claude, báo "bật camera không được" (khung đó chặn camera, em mở
trang bằng Chrome cho anh). Rồi anh nhắn hai việc: "cho anh cái mà hình camera của anh to to ra" và "dựng thử time-line
thực tế pr vào luôn". Em hiểu việc sau là dựng timeline GIỐNG Premiere ngay trong trang thử, chưa nối Premiere (vì anh
vừa dặn làm riêng trước).

**Đã sửa gì.**
- Ô camera: mặc định to bằng khung video (chia đôi màn), nút "Thu nhỏ camera" / "Phóng to camera", nhớ lựa chọn. Xin
  camera 1280×720. Đã cấp quyền từ lần trước thì tải lại trang là camera tự bật.
- Đổi mô hình dữ liệu: trước là "danh sách nhát cắt + khúc bị gạch" trên file gốc; nay là SEQUENCE = dãy clip xếp sát
  nhau, mỗi clip là một khúc [a, b] của file gốc. Cắt = tách clip làm hai. Bỏ clip = clip sau dồn lên (ripple delete),
  sequence ngắn lại, bên phải để trống như Premiere. Lấy lại = trả cả dãy clip lẫn vị trí đầu phát.
- Timeline: mã giờ `giờ:phút:giây:khung`, thước, track V2 / V1 / A1 / A2, clip hình có ảnh đầu clip, clip tiếng có sóng
  âm thật (giải mã tiếng của file), clip dưới đầu phát được viền sáng (để biết 👎 sẽ bỏ clip nào).
- `mau.mp4` tạo lại có tiếng nhịp mỗi giây (để có sóng âm). Bảng động tác chuyển thành một dải ngang dưới timeline.
- `kiem.js` viết lại theo mô hình clip, thêm mục quy mô lớn và mục phát qua chỗ nối.

**Giới hạn đã đặt, có lý do.**
- Mã giờ hiển thị theo 30 khung/giây cố định; CHƯA đọc fps thật của file anh thả vào.
- Sóng âm chỉ vẽ cho video dưới 10 phút và dưới 250 MB (giải mã tiếng cả file vào RAM; video 1 giờ sẽ ngốn hơn 1 GB).
- Khi phát qua chỗ đã bỏ clip, hình có thể lọt 1 khung của khúc bị bỏ (nhịp kiểm ~16 ms). Bài đo: 0 mẫu rơi vào khúc bỏ
  với nhịp lấy mẫu 40 ms, tức chưa đo ở mức từng khung.

**Kiểm chứng (đo trên trang đang chạy, 1440×900, khung trình duyệt của app Claude).**
- `kiem.js`: 36/36 mục đạt. Mục mới đáng kể: bỏ clip 10–20 thì đầu phát ở giây 10 của sequence và hình là giây 20 của
  file gốc; clip thứ hai vẽ đúng ở 221,0 px (kỳ vọng 221,0); phát qua nhát cắt giữa hai clip liền nhau = 0 lần nhảy;
  240 clip vẽ lại trong 19,6 ms; sóng âm 6.000 đỉnh, 25.443 điểm đã vẽ; ảnh đầu clip có thật (5 ảnh).
- Ô camera: 330×186 → 692×389 px. Trang không cuộn ngang, cao vừa 900 px, bảng động tác không tràn chữ.
- Đối chứng giữ nguyên: lấy lại clip thì thước phải thấy 29 mẫu trong khúc 2–4 giây.

**CHƯA kiểm được.** Vẫn như mục dưới: chưa có bàn tay thật qua camera; ngưỡng chưa chỉnh theo tay anh.

**Việc chờ.** Anh tải lại trang trong Chrome rồi thử. Anh chưa chọn hướng A / B / C.

## 03/12/2026 13:08 · Bản thử đầu tiên (trang web đứng riêng)

**Bối cảnh.** Anh gửi ảnh bài đăng "Bàn DJ Tay Không" (điều khiển bàn DJ bằng tay qua webcam) và hỏi làm kiểu đó để
dựng video thì sao. Anh bảo "thử đi em". Giữa chừng anh chốt: **làm riêng ở ngoài cho xong trước, rồi mới đưa vào bộ
Adobe** (chưa đụng Premiere / AiO Studio). Anh CHƯA chọn hướng A (công cụ dựng thật) / B (nội dung quảng cáo) / C (bàn
hiệu ứng kiểu DJ).

**Đã làm gì.**
- `index.html` + `app.js`: webcam → MediaPipe GestureRecognizer (bản 0.10.14, nạp từ CDN lúc chạy, cần Internet lần
  đầu) → 5 thao tác trên một video: ✊ phát/dừng · 👌 chụm ngón rồi kéo ngang để tua · ✌️ cắt tại đầu phát · 👎 bỏ đoạn
  đang đứng · 👍 lấy lại một bước. ✋ xoè tay = nghỉ. Bàn phím làm được y hệt (Space, ← →, C, X, Z).
- Luật chống bấm nhầm: giữ động tác 350 ms mới ăn, ăn đúng 1 lần cho tới khi đổi động tác; nhấp nháy dưới 140 ms bỏ qua;
  vừa thả tay tua thì nghỉ 300 ms; chụm ngón chỉ tính khi 3 ngón còn lại xoè (để nắm tay không bị nhận thành tua).
- `mau.mp4`: 60 giây, 1280×720, có bộ đếm khung, khung khoá mỗi 15 khung cho dễ tua (tạo bằng ffmpeg của AiO Studio).
- `may-chu.py`: máy chủ thử cổng 5188. `Mo ban thu.command`: bấm đúp là mở.
- `kiem.js`: bài đo 30 mục (đưa bàn tay giả vào hàm đọc động tác).

**Nguyên nhân thật của lỗi gặp trong lúc làm.** Lần đo đầu, mọi lần tua đều về giây 0. Gốc: `python3 -m http.server`
không trả từng khúc file (xin Range thì trả 200 cả file) nên trình duyệt báo `seekable.end = 0`. Thay bằng `may-chu.py`
trả 206 → tua được hết 60 giây. Đừng quay lại lệnh có sẵn của Python cho trang có video.

**Kiểm chứng (đo trên trang đang chạy, khung trình duyệt của app Claude).**
- `kiem.js`: 30/30 mục đạt, gồm 5 mục đối chứng (điểm thấp không ăn, lỡ tay 200 ms không ăn, xoè tay 3 giây không ăn,
  nắm tay không vào tua, gỡ đoạn bỏ thì thước phải thấy đầu phát đi qua 2–4 giây).
- Kéo tay 10% bề ngang khung = tua đúng 2,00 giây (video thật dừng ở 12,000).
- Phát qua đoạn đã bỏ: 0 mẫu rơi trong đoạn bỏ.
- Bộ nhận diện tải được, chạy kiểu GPU; khung hình KHÔNG có bàn tay: trung vị 18,5 đến 23,7 ms mỗi lần.

**CHƯA kiểm được (cần anh thử bằng tay thật trong Chrome).**
- Camera: khung trình duyệt của app Claude chặn camera, nên chưa có khung hình nào có bàn tay thật đi qua bộ nhận diện.
- Các ngưỡng (350 ms, chụm 0,30 / thả 0,45, 20 giây cho hết bề ngang) là số khởi điểm, chưa chỉnh theo tay anh.
- Tốc độ khi CÓ bàn tay trong hình (sẽ chậm hơn số 18,5 ms ở trên): đọc ở góc trên bên phải trang.
- Video thật của anh thường thưa khung khoá hơn file mẫu nên tua có thể ì hơn.

**Việc chờ.** Anh thử 10 phút rồi nói động tác nào nhầm / ì. Sau đó anh chọn hướng A / B / C. Chưa xuất được danh sách
nhát cắt ra file (chưa cần cho bản thử).
