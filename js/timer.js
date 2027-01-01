/* Đồng hồ trả lời (vạch chạy từ trên xuống) */
/* ---------- Answer Timer Drain (Top -> Bottom) ---------- */
function stopQuestionTimer(){
  if(qRaf){
    cancelAnimationFrame(qRaf);
    qRaf=null;
  }
}

function syncDrainVisual(ratio, isTimeout = false) {
  const el = $('#ansDrain');
  if (!el) return;

  const r = Math.max(0, Math.min(1, ratio));
  const remaining = 1 - r;

  el.style.setProperty('--drain', `${(r * 100).toFixed(2)}%`);
  el.classList.remove('zone-1', 'zone-2', 'zone-3', 'zone-4', 'done');

  if (isTimeout || r >= 1) {
    el.classList.add('done');
    return;
  }

  if (remaining > 0.75) {
    el.classList.add('zone-1');
  } else if (remaining > 0.5) {
    el.classList.add('zone-2');
  } else if (remaining > 0.25) {
    el.classList.add('zone-3');
  } else {
    el.classList.add('zone-4');
  }
}

function renderQuestionHint(){
  if(!q||q.locked)return;
  $('#hint').textContent=MODES[q.mode].hint;
}

function startQuestionTimer(resetElapsed=true){
  stopQuestionTimer();
  if(!q)return;
  const totalMs=Math.max(1000,S.dur*1000)*(q.accomp?.prog?3:q.mode==='chordname'?2:1);
  if(resetElapsed){
    q.qElapsedMs=0;
    syncDrainVisual(0,false);
  }
  q.qLastTick=performance.now();
  renderQuestionHint();

  const tick=now=>{
    if(!q||q.locked)return;
    if($('#pause').hidden){
      q.qElapsedMs+=Math.max(0,now-Math.max(q.qLastTick,q.armAt||0));
    }
    q.qLastTick=now;

    const ratio=q.qElapsedMs/totalMs;
    syncDrainVisual(ratio,false);

    if(q.qElapsedMs>=totalMs){
      stopQuestionTimer();
      syncDrainVisual(1,true);
      handleTimeout();
      return;
    }
    qRaf=requestAnimationFrame(tick);
  };

  qRaf=requestAnimationFrame(tick);
}
