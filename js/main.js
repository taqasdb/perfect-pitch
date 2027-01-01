/* Khởi tạo ứng dụng; nạp sau cùng */
/* Khởi tạo */
$('#pauseSettings').addEventListener('click',openSheet);
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
initDurControl();
initRangeControls();
renderHome();
renderStart();
renderQuick();
$('#startSettings').addEventListener('click',openSheet);
renderDurUI();
renderRangeUI();

// Phím tắt trên PC: 1–9, 0 chọn đáp án · Space nghe lại · Enter câu tiếp · Esc tạm dừng
document.addEventListener('keydown',e=>{
  if(!q||$('#quiz').hidden||!$('#sheet').hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){
    if($('#pause').hidden)$('#pauseBtn').click();else resumeQuiz();
    return;
  }
  if(!$('#pause').hidden)return;
  if(/^[0-9]$/.test(e.key)&&q.mode!=='chordname'){
    document.querySelectorAll('#grid .nb')[(Number(e.key)+9)%10]?.click();
    return;
  }
  if(e.key==='Backspace'){eraseSlot();return}
  // Nút đang được chọn bằng Tab thì để trình duyệt tự xử lý
  if(e.target.closest('button'))return;
  if(e.key===' '){e.preventDefault();$('#orb').click()}
  else if(e.key==='Enter'){($('#nextBtn')||$('#checkBtn'))?.click()}
});
