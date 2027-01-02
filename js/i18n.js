/* Song ngữ: chữ gốc là tiếng Việt, khi chọn EN thì dịch ngay trên DOM; nạp sau cùng */
(()=>{
let lang;
try{lang=localStorage.getItem('ppt_lang')}catch(e){}
if(lang!=='vi'&&lang!=='en')lang=(navigator.language||'vi').toLowerCase().startsWith('vi')?'vi':'en';
const btn=document.querySelector('#langBtn');
btn.textContent=lang==='vi'?'EN':'VI';
btn.setAttribute('aria-label',lang==='vi'?'Switch to English':'Chuyển sang tiếng Việt');
btn.setAttribute('lang',lang==='vi'?'en':'vi');
btn.addEventListener('click',()=>{
  try{localStorage.setItem('ppt_lang',lang==='vi'?'en':'vi')}catch(e){return}
  location.reload();
});
document.documentElement.lang=lang;
if(lang!=='en')return;

const D=`Chọn bài và tốc độ. Nghe giai điệu rồi chạm hợp âm cho từng ô nhịp. Bài chỉ phát một lượt, chấm ngay.|Pick a song and tempo. Listen to the melody and tap a chord for every bar. The song plays once and is graded live.
Chạm một ô để nghe lại với hợp âm chuẩn.|Tap a bar to hear it with the standard chord.
Hợp âm vang bằng nhạc cụ trong Cài đặt|Chords use the instrument chosen in Settings
Giọng hát giai điệu|Melody voice
Bài hát|Songs
Cần luyện thêm|Keep practising
Mỗi ô nhịp|Each bar
Ô nhịp|Bar
ô nhịp|bars
Lấy giọng|Setting the key
Vào nhịp|Count-in
Gõ nhịp|Metronome
nhịp|time
Bật|On
Tắt|Off
Tốc độ|Tempo
Chậm|Slow
Nhanh|Fast
Vừa|Medium
Khó|Hard
Dễ|Easy
Nghe mẫu phát cả bài kèm hợp âm chuẩn và hiện sẵn đáp án, không tính điểm.|Preview plays the whole song with the standard chords and shows the answers; it is not scored.
Nghe mẫu|Preview
Bắt đầu chơi|Start playing
Dân ca Việt Nam|Vietnamese folk songs
Bắt đầu|Start
Dừng|Stop
← Danh sách|← List
Chơi lại|Play again
Đạt|Passed
Xanh|Green
Vàng|Yellow
Đỏ|Red
giây|s
Giọng|Key
Đệm hát|Accompaniment
Nghe màu của hợp âm, nốt gốc đổi ngẫu nhiên. Đạt 80% để mở chặng sau. Bí thì bấm “Nghe rải”.|Hear the chord colour on a random root. Score 80% to unlock the next stage. Stuck? Tap “Arpeggio”.
Nghe rồi chọn nốt gốc và loại hợp âm, đúng cả hai mới tính điểm. Bật Pitch Reset để tránh đoán tương đối. Thời gian trả lời được gấp đôi.|Pick both the root and the chord type; both must be right. Turn on Pitch reset to block relative guessing. You get double the answer time.
Màu hợp âm|Chord colour
Hợp âm bảy|7th chords
Tên hợp âm|Chord name
Nghe rải|Arpeggio
Cặp hay nhầm|Confusing pairs
Luyện cặp|Pair drill
Xong lượt luyện cặp|Pair drill done
Bạn chọn|You chose
Đúng|Correct
Hợp âm treo & thêm nốt|Suspended & added notes
Giảm & Tăng|Diminished & augmented
Nhóm tối|Dark group
Thêm add9|Adding add9
Thể đảo|Inversions
Thể gốc|Root position
Đảo 1|1st inversion
Đảo 2|2nd inversion
Bass là bậc 1|Root in bass
Bass là bậc 3|3rd in bass
Bass là bậc 5|5th in bass
Trưởng hay thứ khi đảo thể|Major or minor, inverted
Maj / Min đảo|Inverted Maj / Min
Vị trí bass: hợp âm trưởng|Bass position: major chords
Vị trí bass: hợp âm thứ|Bass position: minor chords
Vị trí bass: trưởng và thứ|Bass position: major and minor
Bass · trộn|Bass · mixed
Ba hợp âm chính|Three primary chords
Hợp âm giọng C|Chords in C major
6 hợp âm giọng C|6 chords in C major
Đủ 7 bậc giọng C|All 7 degrees of C major
7 bậc|7 degrees
12 nốt gốc|12 roots
Trưởng và thứ trên mọi nốt|Major and minor on every root
7 hợp âm trưởng tự nhiên|Major chords on 7 natural roots
Maj tự nhiên|Natural Maj
12 hợp âm trưởng|12 major chords
12 hợp âm thứ|12 minor chords
Trưởng và thứ trên 12 nốt|Major and minor on all 12 roots
Trưởng và át 7, gốc tự nhiên|Major and dominant 7th, natural roots
Ba loại hợp âm 7, gốc tự nhiên|Three 7th types, natural roots
Ba loại hợp âm 7, 12 nốt gốc|Three 7th types, all 12 roots
7 gốc|7 roots
12 gốc|12 roots
Chọn nốt gốc và loại hợp âm|Choose the root and chord type
Nốt gốc|Root
Loại hợp âm|Chord type
Loại|Type
mục|items
Hôm nay bạn muốn luyện gì?|What would you like to practise today?
Cài đặt|Settings
Nốt nhạc|Notes
Nghe và gọi tên nốt|Hear a note and name it
Khoảng cách giữa hai nốt|The distance between two notes
Nhận ra màu sắc hợp âm|Recognise chord colours
Trang chính|Home
Luyện tai nghe nhạc & cảm âm nâng cao|Advanced ear training
Nốt đơn|Single notes
Chọn nhạc cụ và nốt tham chiếu, rồi chọn level và chặng: bắt đầu từ 3 nốt, tăng dần đến cả âm giai. Đạt từ 80% là hoàn thành chặng.|Pick an instrument and reference note, then a level and stage: start with 3 notes and build up to the full scale. Score 80% to complete a stage.
Luyện riêng từng cặp quãng rồi mới gộp, từ nốt tự nhiên đến 12 nốt. Đạt 80% để mở chặng sau, hoặc bật “Mở khoá tất cả level” trong Cài đặt.|Practise interval pairs before combining them, from natural notes to all 12. Score 80% to unlock the next stage, or turn on “Unlock all levels” in Settings.
Âm giai sẽ được rải lần lượt từ nốt chủ âm lên quãng tám. Chú ý các bậc đặc trưng như ♭2, ♯4, ♮6 hay ♭7.|Each scale is played upward from the tonic to the octave. Listen for ♭2, ♯4, ♮6 or ♭7.
Kiểm tra bản lĩnh Perfect Pitch thực thụ với giới hạn mạng sống, đồng hồ đếm ngược, đổi quãng tám và xóa trí nhớ âm thanh.|Test your ear with limited lives, a countdown, changing octaves and pitch reset.
Tạm dừng|Pause
Đã tạm dừng|Paused
Chuỗi cao nhất|Best streak
Chuỗi|Streak
Nghe lại để ghi nhớ|Replay it to memorise
Nghe lại|Replay
Nghe và chọn đáp án đúng|Listen and choose the answer
Độ chính xác theo từng mục|Accuracy by item
Độ chính xác theo từng nốt|Accuracy by note
Độ chính xác theo từng quãng|Accuracy by interval
Độ chính xác theo hợp âm|Accuracy by chord
Độ chính xác theo âm giai|Accuracy by scale
Độ chính xác từng nốt|Accuracy by note
Các mục hay bị nhầm|Most confused
Tiếp tục|Continue
Thoát bài luyện tập|Quit session
Số câu mỗi bài|Questions per session
Độ ngân âm thanh|Note length
Thời gian trả lời|Answer time
Phạm vi nốt (Thấp nhất – Cao nhất)|Note range (lowest – highest)
Thấp nhất|Lowest
Cao nhất|Highest
3 quãng 8|3 octaves
Quãng tám|Octave
Nhập tốc độ BPM|Tempo in BPM
Giảm 1 BPM|Down 1 BPM
Giảm 5 BPM|Down 5 BPM
Tăng 5 BPM|Up 5 BPM
Thế bấm|Chord shape
Đã tạm dừng ở ô|Paused at bar
Vào lại|Resuming
Đang phát|Playing
Kế tiếp|Next
Tăng 1 BPM|Up 1 BPM
Cố định (4)|Fixed (4)
Ngẫu nhiên trong phạm vi|Random within range
Kiểu phát Hợp âm|Chord playback
Rải + Hòa âm|Arpeggio + block
Chỉ rải nốt|Arpeggio only
Vang cùng lúc|Block chord
Mở khoá tất cả level|Unlock all levels
Chọn chặng bất kỳ, ví dụ khi đổi trình duyệt hoặc thiết bị|Choose any stage, e.g. on a new browser or device
Xóa trí nhớ âm thanh (Pitch Reset)|Pitch reset
Phát tạp âm nhẹ trước câu mới để chống đoán tương đối|Play soft noise before each question to block relative guessing
Xáo trộn vị trí đáp án|Shuffle answer positions
Nghe bằng tai, không nhớ vị trí nút|Rely on your ear, not button positions
Đổi âm sắc ngẫu nhiên|Random instrument
Mỗi câu một nhạc cụ khác nhau|A different sound each question
Chế độ khó: ẩn phản hồi|Hard mode: hide feedback
Chế độ khó|Hard mode
Chỉ xem kết quả sau khi hoàn thành|See results only at the end
Mặc định A4 = 440 Hz, hệ 12-TET. Đổi nhạc cụ chỉ đổi âm sắc, cao độ giữ nguyên.|Default A4 = 440 Hz, 12-TET. Changing instrument changes timbre, not pitch.
Đổi nhạc cụ chỉ đổi âm sắc, cao độ giữ nguyên.|Changing instrument changes timbre, not pitch.
Chế độ luyện tập|Practice mode
Giảm 1 giây ngân nốt|Shorten note by 1 second
Nhập thời gian ngân nốt nhạc|Note length
Tăng 1 giây ngân nốt|Lengthen note by 1 second
Giảm 1 giây trả lời|1 second less to answer
Nhập thời gian trả lời|Answer time
Tăng 1 giây trả lời|1 second more to answer
Xóa trí nhớ âm thanh|Pitch reset
Toàn bộ 12 nốt|All 12 notes
Cả âm giai|Full scale
Đồng âm & Quãng 8|Unison & octave
Đồng âm|Unison
2 thứ|Minor 2nd
2 trưởng|Major 2nd
3 thứ|Minor 3rd
3 trưởng|Major 3rd
4 đúng|Perfect 4th
5 đúng|Perfect 5th
6 thứ|Minor 6th
6 trưởng|Major 6th
7 thứ|Minor 7th
7 trưởng|Major 7th
8 đúng|Octave
Đi lên|Ascending
Đi xuống|Descending
Cùng lúc|Harmonic
Trộn 3 kiểu|All 3 mixed
Trộn|Mixed
Tự nhiên|Natural
Thêm 5 đúng|Add P5
Thêm 4 đúng|Add P4
Quãng 7 & tam cung|7ths & tritone
tam cung|tritone
Tam cung|Tritone
Tổng hợp 13 quãng|All 13 intervals
Gộp|Combined
Nhập bài của bạn (MusicXML). Bài chỉ lưu trên máy này.|Import your own song (MusicXML). It is stored only on this device.
Của tôi|My songs
Thánh ca|Hymns
Đóng|Close
Bài đang tạm dừng. Đóng bảng rồi bấm ▶ để chơi tiếp.|Paused. Close this panel, then press ▶ to continue.
Chế độ chọn hợp âm|Chord input mode
Nghe rồi chọn|Listen, then pick
Đón nhịp|Anticipate the beat
Kiểu phát hợp âm|Chord sound
Cùng lúc|Block
Rải|Arpeggio
Hợp âm chờ|Queued chord
Hợp âm đang chọn|Selected chord
Chưa chọn hợp âm|No chord selected
Thế bấm đang tắt|Diagrams off
Đang phát|Now playing
Đang chờ kiểm duyệt|Under review
Đức Mẹ|Marian
Nhập Lễ|Entrance
Dâng Lễ|Offertory
Kết Lễ|Recessional
Tận Hiến|Consecration
Riêng|Only
Trưởng & Thứ Cơ Bản|Basic major & minor
Trưởng & Thứ|Major & minor
Thứ tự nhiên (Aeolian)|Natural minor (Aeolian)
Thứ hòa âm|Harmonic minor
Thứ giai điệu|Melodic minor
Trưởng 7|Major 7th
Át 7|Dominant 7th
Thứ 7|Minor 7th
Nửa giảm|Half-diminished
Giảm 7|Diminished 7th
Trưởng|Major
Thứ|Minor
Giảm|Diminished
Tăng|Augmented
Treo bậc 2|Sus2
Treo bậc 4|Sus4
Thêm bậc 9|Add9
4 loại hợp âm ba cơ bản|4 basic triads
Hợp Âm Bảy (7th Chords)|7th chords
Cơ bản|Basics
Toàn bộ 5 hợp âm bảy|All five 7th chords
Tổng Hợp 12 Hợp Âm|12-chord mix
Tất cả Triads, Sus & 7th Chords|All triads, sus & 7th chords
Toàn bộ 12 loại hợp âm|All 12 chord types
Điệu thức Dorian|Dorian mode
Điệu thức Phrygian|Phrygian mode
Điệu thức Lydian|Lydian mode
Điệu thức Mixolydian|Mixolydian mode
Ngũ cung trưởng|Major pentatonic
Ngũ cung thứ|Minor pentatonic
Âm giai Blues|Blues scale
4 âm giai Trưởng & Thứ|4 major & minor scales
Điệu Thức (Church Modes)|Church modes
Điệu thức sáng|Bright modes
Điệu thức tối|Dark modes
Tổng hợp 5 điệu thức chính|5 main modes mixed
Ngũ Cung & Blues|Pentatonic & blues
Ngũ cung & Blues|Pentatonic & blues
Sinh Tồn Diatonic (3 Mạng)|Diatonic survival (3 lives)
7 nốt C Major · Sai tối đa 3 lần · Bật xóa trí nhớ|7 notes of C major · 3 mistakes max · pitch reset on
Sinh tồn (3 mạng)|Survival (3 lives)
Bắt đầu thử thách|Start challenge
Chạy Đua 60 Giây|60-second sprint
Trả lời càng nhiều nốt càng tốt trong 60 giây|Name as many notes as you can in 60 seconds
Tốc độ 60s|60s sprint
Đại Kiện Tướng Perfect Pitch|Perfect Pitch Grandmaster
Toàn bộ 12 nốt · 3 quãng tám · 3 mạng · Xóa trí nhớ|All 12 notes · 3 octaves · 3 lives · pitch reset
Thử thách cực hạn 12 nốt|Ultimate 12-note challenge
Chinh phục|Conquer
Nghe và chọn tên nốt|Hear and name the note
Nghe và chọn tên quãng|Hear and name the interval
Nghe và chọn loại hợp âm|Hear and name the chord
Nghe chuỗi nốt và chọn tên âm giai|Hear and name the scale
Phản xạ nhanh — chọn chính xác nốt!|Quick — pick the right note!
Thử thách tổng hợp|Mixed challenge
Thử thách|Challenges
Âm giai|Scales
âm giai|scales
Hợp âm|Chords
hợp âm 7|7th chords
hợp âm|chords
Quãng|Intervals
quãng|intervals
Guitar mộc|Acoustic guitar
Guitar điện|Electric guitar
Sáo|Flute
Giọng người|Voice
Hết thời gian thử thách!|Challenge time is up!
Vô hạn mạng|Unlimited lives
Tự do|Untimed
Đã trả lời|Answered
Hết giờ & hết mạng! Đáp án là|Time up, no lives left! The answer is
Bạn đã dùng hết 3 mạng!|You used all 3 lives!
Hết giờ! Đáp án đúng|Time up! Correct answer
Hết mạng! Đáp án là|No lives left! The answer is
Hết giờ|Time up
Câu tiếp|Next
Chính xác!|Correct!
Đáp án đúng|Correct answer
chọn nhiều câu hơn để tính đạt|choose more questions to pass
Chặng này có|This stage has
Tai nghe xuất sắc!|Excellent ear!
Hoàn thành chặng này|Stage complete
Cần luyện thêm trước khi sang chặng sau|Practise more before the next stage
Replay/câu|Replays/question
Câu sai|Mistakes
Thời gian|Time
Nghe thử|Preview
Nghe|Heard
chọn|chose
lần|times
Chặng tiếp theo|Next stage
Làm lại chặng này|Retry this stage
Luyện thêm mục yếu|Drill weak items
Về danh sách|Back to list
Nhạc cụ|Instrument
Nốt & tần số tham chiếu|Reference note & frequency
Chọn nốt tham chiếu|Reference note
Chọn quãng tám tham chiếu|Reference octave
Nhập tần số Hz|Frequency in Hz
Giảm 1 Hz|Down 1 Hz
Tăng 1 Hz|Up 1 Hz
Đang neo theo|Anchored to
tương đương|equivalent to
hệ|system
Đang dùng|Using
nốt nửa cung|semitones
ngân|length
Gốc|Root
lựa chọn|choices
câu|questions
nốt|notes
Nốt|Note`;
const map=new Map(D.split('\n').map(l=>l.split('|')));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// Cụm dài được so trước để không bị dịch chắp vá
const re=new RegExp('(?<!\\p{L})(?:'+[...map.keys()].sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?!\\p{L})','gu');
const tr=s=>s.normalize('NFC').replace(re,m=>map.get(m));
const ATTR=['aria-label','placeholder','title'];
function walk(n){
  if(n.nodeType===3){const t=tr(n.data);if(t!==n.data)n.data=t;return}
  if(n.nodeType!==1||n.id==='langBtn'||/^(SCRIPT|STYLE)$/.test(n.tagName))return;
  ATTR.forEach(a=>{const v=n.getAttribute(a);if(v){const t=tr(v);if(t!==v)n.setAttribute(a,t)}});
  n.childNodes.forEach(walk);
}
walk(document.body);
new MutationObserver(list=>list.forEach(m=>{
  if(m.type==='childList')m.addedNodes.forEach(walk);
  else walk(m.target);
})).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
})();
