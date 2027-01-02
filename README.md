# 🎵 Perfect Pitch Trainer

**Phiên bản: v4.2.0rc6** (bản ứng viên, cần dùng thử trước khi phát hành chính thức)

Ứng dụng web luyện cảm âm nhạc (**Ear Training / Pitch Trainer**) được xây dựng theo kiến trúc **Mobile-First**, tổng hợp âm thanh thời gian thực bằng **Web Audio API** (không phụ thuộc file âm thanh ngoài) và hỗ trợ hiệu chỉnh tần số tham chiếu linh hoạt theo chuẩn **12-TET**.

---

## Page: https://taqasdb.github.io/perfect-pitch/
## 🗺️ Tiến độ phát triển phần Hợp âm

| Đợt | Nội dung | Trạng thái |
|---|---|---|
| 1 | Sửa lỗi lộ nốt gốc, khung tab con, **Màu hợp âm** | ✅ Xong (v4.1.0rc0) |
| 2 | **Tên hợp âm** (trả lời nốt gốc + loại) | ✅ Xong (v4.1.0rc0) |
| 3 | **Đệm hát theo bài hát**: nghe giai điệu, chọn hợp âm theo ô nhịp (thay cho 13 bài của rc1) | ✅ Xong (v4.1.0rc2) |
| 3b | Thêm bài (8 → 35, có dân ca Việt Nam) và nút **Nghe mẫu** | ✅ Xong (v4.1.0rc3) |

Cần làm trước khi phát hành v4.1.0:

- [ ] Nghe thử âm thanh trên điện thoại thật (iOS, Android) với vài nhạc cụ.
- [ ] Dùng thử để chỉnh độ khó các chặng và tốc độ giảm “Cặp hay nhầm”.
- [ ] Nghe duyệt **giai điệu và hợp âm của 36 bài** bằng nút Nghe mẫu (nhập tay, chưa được người nghe kiểm tra; riêng trường độ 5 bài dân ca là bản dựng lại), nhất là hợp âm màu vàng.
- [ ] Thử độ trễ chạm trên tai nghe Bluetooth.

### Thay đổi trong v4.2.0rc6

* PC, tablet: bảng Cài đặt nằm giữa màn hình; dịch nút Đóng sang tiếng Anh.

### Thay đổi trong v4.2.0rc5

* Điện thoại dọc: các nút khi phát nằm ở góc trên phải.
* Điện thoại xoay ngang: chừa lề hai bên tránh tai thỏ.

### Thay đổi trong v4.2.0rc4

* Đầu trang khi đang phát: **Tạm dừng/Tiếp tục**, **Dừng**, **Cài đặt**; bỏ hàng điều khiển cũ. Phím Space tạm dừng hoặc chơi tiếp.
* Cài đặt trong bài (mở thì bài tự tạm dừng): nhập số BPM 40–200, nút ±1, mức 60/80/100, gõ nhịp, thế bấm, kiểu phát hợp âm.
* Tốc độ hiện cạnh tên giọng (♩).

### Thay đổi trong v4.2.0rc3

* Sửa lỗi tên hợp âm trong ô nhịp đè lên nút ở cuối màn hình; màn ngang xếp hai nút cùng hàng.

### Thay đổi trong v4.2.0rc2

**Hai chế độ chọn hợp âm** (chọn trước khi bắt đầu bài)

* **Nghe rồi chọn:** chạm hợp âm nào, nghe ngay hợp âm đó (như trước).
* **Đón nhịp:** chọn trước hợp âm cho ô kế tiếp, đổi được nhiều lần. Đầu ô, hợp âm được chốt và phát ở phách 1 theo kiểu **Cùng lúc**, **Rải** hoặc **Tắt**. Không có hợp âm chờ thì tính **Miss**. Tạm dừng sẽ xoá hợp âm chờ. Một ô nhận một hợp âm.
* Hai chế độ chấm cùng tiêu chí (đúng 1 điểm, thay thế 0,8, đạt từ 80%). Kết quả ghi rõ chế độ đã chơi.

**Khung chờ và thế bấm**

* Nằm giữa thanh điều khiển và bảng hợp âm: bên trái là hợp âm chờ, bên phải là sơ đồ.
* Guitar và Ukulele có số ngăn bên trái và tên dây bên dưới.

**Nhịp 6/8**

* Đếm 2 phách kép, mỗi phách 3 móc đơn; phách 1 mạnh, phách 2 nhẹ hơn.
* Gõ nhịp 2 tiếng mỗi ô, âm lượng nhỏ hơn.
* Mỗi ô hiện 2 khối, mỗi khối 3 vạch; tên hợp âm đặt đúng chỗ đổi.
* BPM tính theo nốt đen (♩).

Chưa làm: số ngón tay trên sơ đồ, lặp đoạn, dịch giọng.

### Thay đổi trong v4.2.0rc1

* Bảng hợp âm 7 cột theo bậc; hợp âm màu xếp dưới bậc gốc, chỉ hiện khi bài có. Bài đổi thứ ↔ trưởng có hai khối.
* Giao diện: chữ phụ đậm hơn, nền phẳng khi phát, viền nút rõ, PC thấy khoảng 8 ô; dấu `✓`, `≈`, `×` có màu.
* Khi đang phát: tạm dừng (vào lại có đếm nhịp), đổi tốc độ từ ô kế tiếp, bật/tắt gõ nhịp. Kết quả ghi BPM thấp nhất đã dùng.
* Thế bấm Piano, Guitar, Ukulele (`js/hand.js`), mặc định tắt. Thế Guitar, Ukulele tự sinh, cần thử trên đàn.

### Thay đổi trong v4.1.0rc13

* Đệm hát: bảng hợp âm cố định theo cột Chủ · Hạ át · Át, hợp âm 7 đứng cùng cột với hợp âm gốc.
* Bài đổi giữa thứ và trưởng cùng chủ âm tách hàng riêng (danh sách `PARALLEL` trong `js/accomp.js`).
* PC: phím theo hàng (số, QWE, ASD).

### Thay đổi trong v4.1.0rc12

* Bố cục PC: giảm khoảng trống ở trang chính, màn làm bài, kết quả và đệm hát.
* Đệm hát: nhập tốc độ tùy ý từ 40 đến 200 BPM.
* Sửa nhãn quãng tám tham chiếu bị dịch sai sang tiếng Anh.

### Thay đổi trong v4.1.0rc11

* Làm lại màn phát bài: ô nhịp lớn hơn, trạng thái rõ hơn, vạch phát nổi bật, nút Dừng tách riêng, hợp màn dọc, ngang và PC.

### Thay đổi trong v4.1.0rc10

* Khi phát, ô nhịp chạy ngang qua vạch phách; chấm xong trở về dạng lưới.
* Sửa lỗi bảng hợp âm bị đẩy khỏi màn hình.

### Thay đổi trong v4.1.0rc9

* Mỗi ô nhịp chia theo phách, có phách chạy; hợp âm hiện và phát đúng phách. Cách chấm điểm giữ nguyên.

### Thay đổi trong v4.1.0rc8

* Giai điệu có phách mạnh nhẹ; hỗ trợ ký hiệu `>` `'` `~` và `@p @mp @mf @f @< @>`.
* Chấp nhận thêm hợp âm thay thế cùng chức năng (0,8 điểm).

### Thay đổi trong v4.1.0rc7

* Tạm ẩn dân ca Việt Nam để kiểm duyệt trường độ, cường độ, sắc thái. Xem ở `/dev/` hoặc thêm `?duyet`.

### Thay đổi trong v4.1.0rc6

* Thánh ca có 57 bài, chia mục Đức Mẹ, Nhập Lễ, Dâng Lễ, Kết Lễ, Tận Hiến.
* Thêm hợp âm thay thế suy luận từ nốt phách mạnh.

### Thay đổi trong v4.1.0rc5

* Thêm nhóm **Thánh ca** với 22 bài trong `js/mysongs.js` (chờ nghe duyệt).
* Thêm hợp âm 6.

### Thay đổi trong v4.1.0rc4

* Thêm bài Jesus Loves Me (chờ nghe duyệt).
* Nhập bài riêng từ MusicXML (`.mxl`, `.musicxml`, `.xml`), chỉ lưu trên máy.
* Thêm hợp âm m7, maj7, m6, dim, sus4; hợp âm thay thế được 0,8 điểm.
* Deploy thêm bản thử từ nhánh `dev` tại `/dev/`.

### Thay đổi trong v4.1.0rc3

* Thêm 27 bài: 22 bài quốc tế và 5 bài dân ca Việt Nam (nhóm mới).
* Thêm nút **Nghe mẫu**: phát cả bài kèm hợp âm chuẩn, hiện sẵn đáp án, không tính điểm.
* Santa Lucia trong danh sách dự kiến được thay bằng O Christmas Tree (chưa có bản nốt tin cậy).

### Thay đổi trong v4.1.0rc2

* **Đệm hát** làm lại: chọn bài hát, giai điệu một bè phát một lượt, mỗi ô nhịp chọn một hợp âm, chấm ngay.
* Bỏ 13 bài định giọng / đoán bậc của rc1 (tiến độ của chúng không còn dùng).

### Thay đổi trong v4.1.0rc0

* **Sửa lỗi:** nốt gốc của một số hợp âm bị cố định (Dim luôn là E, át 7 ở chặng cơ bản luôn là C), có thể đoán bằng cao độ. Nay mọi loại hợp âm dùng đủ 12 nốt.
* Hợp âm mặc định **vang cùng lúc**; nút **Nghe rải** để gợi ý. Người dùng cũ cũng được chuyển sang mặc định mới (đổi lại trong Cài đặt).
* Các chặng hợp âm **mở khoá dần** (đạt 80%). Tiến độ cũ được giữ nguyên.
* Trả lời sai: nghe **so sánh** đáp án đúng và đáp án đã chọn.
* Thêm thể đảo, tab Tên hợp âm, thẻ **Cặp hay nhầm**.

---

## 🎹 Luyện hợp âm

### Màu hợp âm

Nghe một hợp âm trên nốt gốc ngẫu nhiên rồi chọn loại. 6 level: Trưởng & Thứ → Sus2, Sus4, add9 → Dim, Aug → hợp âm 7 → Thể đảo (loại hợp âm khi đảo, vị trí bass) → tổng hợp 12 loại.

### Tên hợp âm

Chọn **nốt gốc** và **loại**, đúng cả hai mới tính điểm; kết quả tách độ chính xác của từng phần. 4 level: C–F–G–Am → hợp âm giọng C → trưởng/thứ trên 12 nốt → hợp âm 7. Thời gian trả lời gấp đôi cài đặt. Phím số không dùng ở tab này.

### Đệm hát

| Mức | Bài |
|---|---|
| Dễ (12) | Mary Had a Little Lamb · London Bridge · Wheels on the Bus · Old MacDonald · This Old Man · Skip to My Lou · Hot Cross Buns · Clementine · Yankee Doodle · Oh! Susanna · If You're Happy and You Know It · Jesus Loves Me |
| Vừa (11) | Twinkle Twinkle Little Star · Happy Birthday · Baby Shark · Silent Night · Ode to Joy · Auld Lang Syne · Amazing Grace · When the Saints Go Marching In · Red River Valley · Deck the Halls · Brahms' Lullaby |
| Khó (8) | Jingle Bells · We Wish You a Merry Christmas · Joy to the World · The First Noel · O Christmas Tree · Greensleeves · Scarborough Fair · Bella Ciao |
| Dân ca Việt Nam (5) | Bắc kim thang · Lý cây bông · Trống cơm · Xòe hoa · Inh lả ơi |

Nốt của 5 bài dân ca dựa trên bản cảm âm công khai ([Bắc kim thang](https://www.camamviet.com/cam-am-bac-kim-thang/), [Lý cây bông](https://www.camamviet.com/cam-am-ly-cay-bong-dan-ca-nam-bo/), [Trống cơm](https://saotrucviet.com/cam-am-sao-truc-trong-com), [Xòe hoa](https://www.camamviet.com/cam-am-bai-hat-xoe-hoa/), [Inh lả ơi](https://www.tumblr.com/saotruchoalong)); trường độ, quãng tám và hợp âm là bản dựng lại. Một số bài được đổi giọng cho vừa âm vực.

* Chọn tốc độ 60 / 80 / 100 BPM, âm sắc giai điệu, bật tắt gõ nhịp. Hợp âm vang bằng nhạc cụ trong Cài đặt.
* Nghe hợp âm chủ, đếm một ô nhịp, rồi bài phát một lượt. Chạm hợp âm thì hợp âm vang ngay dưới giai điệu, không sửa được.
* Chạm trễ tới 0,25 giây vẫn tính cho ô trước nếu ô đó trống; ô đã chọn thì chạm sớm 0,15 giây tính cho ô sau.
* **Xanh**: hợp âm chuẩn · **Vàng**: hợp âm thay thế (vẫn tính điểm) · **Đỏ**: sai hoặc bỏ trống. Đạt từ 80%. Mọi bài mở sẵn.
* Phím `1`–`7` chọn hợp âm, `Esc` dừng.

Thêm bài mới trong `js/songs.js`: mỗi ô nhịp gồm giai điệu (`nốt:số phách`), hợp âm chuẩn và hợp âm thay thế. Chỉ dùng giai điệu thuộc phạm vi công cộng hoặc đã được cấp phép.

### Cặp hay nhầm

Mỗi lần nhầm, cặp đó được ghi lại (lưu trong trình duyệt, tối đa 3 mức) và hiện thành nút luyện riêng. Làm xong một bài có hỏi cả hai mà không nhầm thì giảm 1 mức. Lượt luyện cặp không tính vào tiến độ chặng.

---

## ✨ Tính năng nổi bật

* **Tổng hợp âm thanh đa nhạc cụ bằng Web Audio API:**
  * Hỗ trợ 10 âm sắc tổng hợp: **Piano**, **Guitar**, **Guitar mộc**, **Guitar điện**, **Violin**, **Sáo**, **Cello**, **Organ**, **Trumpet** và **Giọng người**.
  * Tích hợp bộ nén động (`DynamicsCompressorNode`), bộ lọc thông thấp (`BiquadFilterNode`), rung âm (`vibrato` LFO), formant và xử lý chuyển tiếp mượt mà chống tiếng nổ/rè.
  * Tối ưu mở khóa âm thanh trên thiết bị di động (bao gồm cơ chế hỗ trợ iOS khi bật chế độ im lặng).
* **Tùy biến nốt & tần số tham chiếu linh hoạt:**
  * Không giới hạn ở `A4 = 440 Hz`: cho phép chọn nốt tham chiếu bất kỳ (`C`–`B`, hỗ trợ thăng/giáng) và quãng tám (`Quãng 2`–`Quãng 6`).
  * Nhập tần số `Hz` trực tiếp (từ `20 Hz` đến `4000 Hz`), tăng/giảm nhanh `±1 Hz`, chọn preset (`440 Hz`, `432 Hz`, hoặc chuẩn 12-TET của nốt đang chọn) và nghe thử trực tiếp.
* **Lộ trình luyện tập theo Level & Chặng:**
  * Gồm **10 Level**: *C Major*, *A Minor*, *G Major*, *E Minor*, *D Major*, *B Minor*, *F Major*, *D Minor*, *G Minor* và *Chromatic* (12 nốt).
  * Chia nhỏ từng chặng từ **3 nốt** tăng dần đến **cả âm giai** (hoặc toàn bộ 12 nốt), đạt từ **80%** trở lên để hoàn thành chặng.
* **Nhận diện quãng:** 8 level cộng dồn (P1/P8 → đủ 13 quãng). Quãng 3, 6, 2, 7 có 8 chặng: 4 chặng luyện riêng rồi 4 chặng gộp; level khác có 4 chặng. Đi từ nốt tự nhiên đến 12 nốt. Phím tắt trên PC: `1`–`0`, `Space`, `Enter`, `Esc`. Đạt 80% để mở chặng sau (có tuỳ chọn mở khoá tất cả trong Cài đặt). Tên nốt được viết đúng theo bậc quãng.
* **Tùy chỉnh bài luyện & phân tích kết quả:**
  * Chọn số câu (`10`, `15`, `20`, `25`), độ ngân (1–20 giây), quãng tám (*Cố định (4)* hoặc *Ngẫu nhiên trong phạm vi*).
  * Hỗ trợ **xáo trộn vị trí nút đáp án** và **Chế độ khó** (ẩn phản hồi tức thì).
  * Thống kê chi tiết điểm số, số câu sai, thời gian làm bài, trung bình số lần nghe lại (`Replay/câu`), độ chính xác từng nốt, các cặp nốt hay nhầm lẫn và nút **Luyện thêm các nốt yếu**.
* **Giao diện thích ứng:**
  * Tự động theo **Light / Dark Mode** (`prefers-color-scheme`), hỗ trợ `100dvh`, `safe-area-inset-bottom` và `prefers-reduced-motion`.

---

## 📁 Cấu trúc thư mục

```text
├── index.html           # Giao diện chính
├── style.css
├── sw.js                # Service worker (chạy offline)
├── manifest.webmanifest
├── icons/
└── js/                  # Nạp theo đúng thứ tự khai báo trong index.html
    ├── data.js          # Nốt, quãng, hợp âm, âm giai, level
    ├── audio.js         # Tổng hợp âm thanh
    ├── state.js         # Trạng thái, lưu tiến độ, tiện ích
    ├── timer.js         # Đồng hồ trả lời
    ├── home.js          # Màn hình chính
    ├── question.js      # Tạo câu hỏi
    ├── quiz.js          # Luồng làm bài
    ├── result.js        # Kết quả
    ├── chords.js       # Tab hợp âm, trả lời hai bước, so sánh, cặp hay nhầm
    ├── songs.js        # Đệm hát: dữ liệu bài hát
    ├── accomp.js       # Đệm hát: phát bài, chấm theo ô nhịp
    ├── settings.js      # Cài đặt
    ├── main.js         # Khởi tạo
    └── i18n.js         # Song ngữ Việt / Anh
```

## 🚀 Chạy và deploy

Web tĩnh thuần, không cần build và không cần Node.

* **GitHub Pages (tự động):** chọn *Settings → Pages → Source: GitHub Actions* một lần. Sau đó mỗi lần push lên `main`, `.github/workflows/deploy.yml` sẽ tự deploy.
* **Chạy thử trên máy:** `python3 -m http.server 3000` rồi mở `http://localhost:3000`.
