# 🎵 Perfect Pitch Trainer

Ứng dụng web luyện cảm âm nhạc (**Ear Training / Pitch Trainer**) được xây dựng theo kiến trúc **Mobile-First**, tổng hợp âm thanh thời gian thực bằng **Web Audio API** (không phụ thuộc file âm thanh ngoài) và hỗ trợ hiệu chỉnh tần số tham chiếu linh hoạt theo chuẩn **12-TET**.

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
* **Tùy chỉnh bài luyện & phân tích kết quả:**
  * Chọn số câu (`10`, `25`, `50`), thời lượng mỗi nốt (*Ngắn*, *Vừa*, *Dài*), quãng tám (*Cố định (4)* hoặc *Ngẫu nhiên (3–5)*).
  * Hỗ trợ **xáo trộn vị trí nút đáp án** và **Chế độ khó** (ẩn phản hồi tức thì).
  * Thống kê chi tiết điểm số, số câu sai, thời gian làm bài, trung bình số lần nghe lại (`Replay/câu`), độ chính xác từng nốt, các cặp nốt hay nhầm lẫn và nút **Luyện thêm các nốt yếu**.
* **Giao diện thích ứng:**
  * Tự động theo **Light / Dark Mode** (`prefers-color-scheme`), hỗ trợ `100dvh`, `safe-area-inset-bottom` và `prefers-reduced-motion`.

---

## 📁 Cấu trúc thư mục

```text
pitch/
├── server.js          # Web server Node.js thuần phục vụ file tĩnh từ thư mục app/
├── README.md          # Tài liệu hướng dẫn dự án
└── app/
    ├── index.html     # Giao diện chính (Home, Quiz, Result, Pause, Settings)
    ├── style.css      # Bố cục, biến màu light/dark, hiệu ứng sóng âm & responsive
    └── js/
        ├── data.js    # Định nghĩa nốt, thang âm, các chặng luyện tập và thông số nhạc cụ
        ├── audio.js   # Khởi tạo AudioContext, mở khóa âm thanh và tổng hợp nốt nhạc
        └── app.js     # Quản lý trạng thái, luồng Quiz/Result và cài đặt tham chiếu cao độ