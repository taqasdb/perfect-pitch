# 🎵 Perfect Pitch Trainer

Ứng dụng web luyện cảm âm nhạc (**Ear Training / Pitch Trainer**) được xây dựng theo kiến trúc **Mobile-First**, tổng hợp âm thanh thời gian thực bằng **Web Audio API** (không phụ thuộc file âm thanh ngoài) và hỗ trợ hiệu chỉnh tần số tham chiếu linh hoạt theo chuẩn **12-TET**.

---

## Page: https://taqasdb.github.io/perfect-pitch/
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
  * Chọn số câu (`10`, `15`, `20`, `25`), thời lượng mỗi nốt (*Ngắn*, *Vừa*, *Dài*), quãng tám (*Cố định (4)* hoặc *Ngẫu nhiên (3–5)*).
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
    ├── settings.js      # Cài đặt
    └── main.js          # Khởi tạo
```

## 🚀 Chạy và deploy

Web tĩnh thuần, không cần build và không cần Node.

* **GitHub Pages (tự động):** chọn *Settings → Pages → Source: GitHub Actions* một lần. Sau đó mỗi lần push lên `main`, `.github/workflows/deploy.yml` sẽ tự deploy.
* **Chạy thử trên máy:** `python3 -m http.server 3000` rồi mở `http://localhost:3000`.
