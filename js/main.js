/* Khởi tạo ứng dụng; nạp sau cùng */
/* Khởi tạo */
$('#pauseSettings').addEventListener('click',openSheet);
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
initDurControl();
initRangeControls();
renderHome();
renderQuick();
renderDurUI();
renderRangeUI();
