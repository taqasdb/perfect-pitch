/* Luồng làm bài: câu hỏi, trả lời, tạm dừng */
function startQuiz(li,si,weak,drill){
  ensureCtx();
  clearInterval(challengeTimer);
  stopQuestionTimer();
  syncDrainVisual(0,false);
  const mode=S.mode;
  const l=drill?{name:'Cặp hay nhầm',stages:[drill]}:MODES[mode].levels[li],st=drill||l.stages[si];
  const ch=st.challenge||null;
  if(!drill){S.last={mode,li,si};saveState()}
  // Mỗi vòng có 4 hợp âm nên một bài tối đa 10 vòng
  const totalQ=(ch&&ch.timeLimit&&!ch.lives)?60:st.progressions?Math.min(10,S.N):S.N;
  const pool=st.progressions||st.items;
  const weakPool=weak&&st.progressions?pool.filter(p=>p.degs.some(d=>weak.includes(d))).map(p=>p.id):weak;

  q={
    mode,li,si,items:st.items,
    stage:st,drill:drill||null,asked:{},missed:new Set(),
    dir:st.dir||null,
    natural:Boolean(st.natural),
    deck:buildDeck(pool,totalQ,weakPool),
    N:totalQ,idx:0,log:[],
    locked:false,replays:0,
    t0:performance.now(),pausedAt:0,pausedTotal:0,
    timer:null,hard:ch?false:S.hard,weak,
    challenge:ch,
    lives:ch&&ch.lives?ch.lives:0,
    maxLives:ch&&ch.lives?ch.lives:0,
    timeLeft:ch&&ch.timeLimit?ch.timeLimit:0,
    qElapsedMs:0,
    qLastTick:0,
    streak:0,bestStreak:0
  };

  $('#qLevel').textContent=`${MODES[mode].name} · ${l.name}`;
  $('#qStage').textContent=st.title;
  $('#orbIcon').textContent=isChordMode(mode)?'♫':mode==='scales'?'🎼':mode==='challenge'?'🔥':'♪';

  const n=st.items.length;
  const cols=mode==='notes'||mode==='challenge'?(n<=3?n:n===4?2:n<=6?3:4):(n<=3?n:n<=6?2:3);
  $('#grid').style.gridTemplateColumns=`repeat(${cols},1fr)`;
  $('#quiz').classList.toggle('twostep',mode==='chordname'||mode==='accomp');
  $('#cadBtn').hidden=mode!=='accomp';
  $('#arpBtn').hidden=!isChordMode(mode);

  $('#hud').hidden=!ch;
  if(ch){
    updateHud();
    if(ch.timeLimit){
      challengeTimer=setInterval(()=>{
        if(!q||!$('#pause').hidden)return;
        q.timeLeft--;
        updateHud();
        if(q.timeLeft<=0){
          clearInterval(challengeTimer);
          stopQuestionTimer();
          finish('Hết thời gian thử thách!');
        }
      },1000);
    }
  }

  show('quiz');
  nextQuestion();
}

function updateHud(){
  if(!q||!q.challenge)return;
  const ch=q.challenge;
  $('#hudLives').textContent=ch.lives?('❤️'.repeat(q.lives)+'🖤'.repeat(Math.max(0,q.maxLives-q.lives))):'♾️ Vô hạn mạng';
  $('#hudStreak').textContent=`Chuỗi: ${q.streak}`;
  $('#hudTimer').textContent=ch.timeLimit?`⏱ ${q.timeLeft}s`:'⏱ Tự do';
}

function itemFullName(it){return it.alt?`${it.label} (${it.alt})`:it.label}

function updateProgress(){
  if(q.challenge&&q.challenge.timeLimit&&!q.challenge.lives){
    const pct=Math.max(0,(q.timeLeft/q.challenge.timeLimit)*100);
    $('#barFill').style.width=pct+'%';
    $('#cnt').textContent=`Đã trả lời: ${q.log.length} câu`;
    return;
  }
  const done=q.idx+(q.locked?1:0);
  $('#barFill').style.width=(done/q.N*100)+'%';
  $('#cnt').textContent=`${Math.min(q.idx+1,q.N)}/${q.N}`;
}

function nextQuestion(){
  if(q.idx>=q.N)return finish();
  q.item=q.deck[q.idx];
  const useRandomOct=(q.challenge&&q.challenge.randomOct)||q.dir==='mix'||S.octave==='random';
  const built=buildQuestionAudio(q.mode,q.item,useRandomOct,q.stage,q.dir,q.natural);
  q.chord=built.chord||null;
  q.accomp=built.accomp||null;
  q.intro=built.intro||null;
  // Giọng đổi thì luôn phải định giọng lại
  q.useIntro=Boolean(q.accomp)&&(!S.cadenceOnce||q.lastKey!==q.accomp.key.id);
  q.lastKey=q.accomp?q.accomp.key.id:null;
  q.rootMidi=built.rootMidi;
  q.events=built.events;
  q.info=built.info;
  q.replays=0;q.locked=false;q.t1=performance.now();

  const shouldShuffle=S.shuffle;
  q.options=shouldShuffle&&q.mode!=='chordname'?shuffle(q.items.slice()):q.items.slice();
  const isTextBtn=q.mode!=='notes'&&q.mode!=='challenge';
  $('#grid').innerHTML=q.options.map((it,i)=>
    `<button type="button" class="nb ${isTextBtn?'txt-sm':''}" data-i="${i}">${escapeHtml(it.label)}${it.alt?`<small>${escapeHtml(it.alt)}</small>`:''}</button>`
  ).join('');
  if(q.mode==='chordname')renderNameGrid();
  if(q.mode==='accomp')renderAccompGrid();

  $('#fb').className='fb';$('#fb').innerHTML='';
  $('#hint').hidden=false;
  updateProgress();
  startQuestionTimer(true);
  q.armAt=Infinity; // đồng hồ chờ tới khi âm phát xong lượt nốt
  const keys=Object.keys(INSTR);
  q.instr=S.randomInstr?keys[Math.floor(Math.random()*keys.length)]:null;

  clearTimeout(q.timer);
  const needReset=q.mode!=='accomp'&&(q.idx>0)&&((q.challenge&&q.challenge.forceReset)||S.pitchReset);
  if(needReset){
    const resetMs=playPitchReset();
    q.timer=setTimeout(()=>playCurrent(false,true),resetMs+180);
  }else{
    q.timer=setTimeout(()=>playCurrent(false,true),320);
  }
}

$('#orb').addEventListener('click',()=>{if(q)playCurrent(true)});
$('#grid').addEventListener('click',e=>{
  const b=e.target.closest('.nb');
  if(!q||q.locked)return;
  if(q.accomp?.prog)return clickAccompGrid(e.target);
  if(!b)return;
  if(q.mode==='chordname')pickNamePart(b);else answer(+b.dataset.i);
});

function octName(m){return Math.floor(m/12)-1}

function handleTimeout(){
  if(!q||q.locked)return;
  if(q.accomp?.prog)return submitProgression(true);
  q.locked=true;
  clearTimeout(q.timer);
  syncDrainVisual(0,false);
  stopCur();orbOff();

  q.log.push({id:q.item.id,label:q.item.label,chosen:'Hết giờ',ok:false,replays:q.replays});
  if(q.mode==='chordname')markNameGrid(null);
  else{
    const btns=[...$('#grid').children];
    const correctIdx=q.options.findIndex(it=>it.id===q.item.id);
    if(correctIdx>=0)btns[correctIdx].classList.add('ok');
    btns.forEach((b,k)=>{if(k!==correctIdx)b.classList.add('dim')});
  }
  $('#hint').hidden=true;
  const fb=$('#fb');
  updateProgress();

  if(q.challenge){
    q.streak=0;
    if(q.challenge.lives)q.lives=Math.max(0,q.lives-1);
    updateHud();
    if(q.challenge.lives&&q.lives<=0){
      fb.className='fb no';
      fb.innerHTML=`<div class="m">Hết giờ &amp; hết mạng! Đáp án là ${escapeHtml(itemFullName(q.item))}</div><div class="s">${escapeHtml(q.info)}</div>`;
      q.timer=setTimeout(()=>finish('Bạn đã dùng hết 3 mạng!'),1400);
      return;
    }
  }

  fb.className='fb no';
  fb.innerHTML=`<div class="m">Hết giờ! Đáp án đúng: ${escapeHtml(itemFullName(q.item))}</div><div class="s">${escapeHtml(q.info)}</div><button type="button" class="primary" id="nextBtn">Câu tiếp</button>`;
  $('#nextBtn').addEventListener('click',()=>{clearTimeout(q.timer);q.idx++;nextQuestion()});
}

function answer(i){
  if(q&&q.options[i])submitAnswer(q.options[i]);
}

function submitAnswer(pick){
  if(!q||q.locked)return;
  q.locked=true;
  stopQuestionTimer();
  syncDrainVisual(0,false);
  const ok=pick.id===q.item.id,named=q.mode==='chordname';
  q.log.push({id:q.item.id,label:q.item.label,chosen:pick.label,ok,replays:q.replays,
    rootOk:named?pick.pc===q.item.pc:null,qualOk:named?pick.quality===q.item.quality:null});
  recordConfusion(pick);
  const btns=named?[]:[...$('#grid').children];
  const i=named?-1:q.options.findIndex(it=>it.id===pick.id);

  if(q.hard){
    if(!named){
      btns[i].classList.add('picked');
      btns.forEach((b,k)=>{if(k!==i)b.classList.add('dim')});
    }
    updateProgress();
    q.timer=setTimeout(()=>{q.idx++;nextQuestion()},420);
    return;
  }

  if(named)markNameGrid(pick);
  else{
    const correctIdx=q.options.findIndex(it=>it.id===q.item.id);
    btns[correctIdx].classList.add('ok');
    if(!ok)btns[i].classList.add('no');
    btns.forEach((b,k)=>{if(k!==i&&k!==correctIdx)b.classList.add('dim')});
  }
  $('#hint').hidden=true;
  const fb=$('#fb');
  updateProgress();

  if(q.challenge){
    if(ok){
      q.streak++;
      q.bestStreak=Math.max(q.bestStreak,q.streak);
    }else{
      q.streak=0;
      if(q.challenge.lives)q.lives=Math.max(0,q.lives-1);
    }
    updateHud();
    if(q.challenge.lives&&q.lives<=0){
      fb.className='fb no';
      fb.innerHTML=`<div class="m">Hết mạng! Đáp án là ${escapeHtml(itemFullName(q.item))}</div><div class="s">${escapeHtml(q.info)}</div>`;
      q.timer=setTimeout(()=>finish('Bạn đã dùng hết 3 mạng!'),1400);
      return;
    }
  }

  if(ok){
    fb.className='fb ok';
    fb.innerHTML=`<div class="m">Chính xác!${q.streak>=3?` 🔥 Chuỗi ${q.streak}`:''}</div><div class="s">${escapeHtml(q.info)}</div>`;
    const delay=q.challenge&&q.challenge.timeLimit?650:1100;
    q.timer=setTimeout(()=>{q.idx++;nextQuestion()},delay);
  }else{
    fb.className='fb no';
    fb.innerHTML=`<div class="m">Đáp án đúng: ${escapeHtml(itemFullName(q.item))}</div><div class="s">Nghe lại để ghi nhớ · ${escapeHtml(q.info)}</div><button type="button" class="primary" id="nextBtn">Câu tiếp</button>`;
    $('#nextBtn').addEventListener('click',()=>{clearTimeout(q.timer);q.idx++;nextQuestion()});
    if(q.chord)addCompare(fb,pick);
    if(q.accomp)compareDegree(fb,pick);
    playCurrent(false);
  }
}

/* Tạm dừng */
function resumeQuiz(){
  if(!q||$('#pause').hidden)return;
  q.pausedTotal+=performance.now()-q.pausedAt;
  $('#pause').hidden=true;
  if(q.locked){
    // Đã trả lời: nếu không có nút "Câu tiếp" thì tự chuyển như bình thường
    if(q.challenge&&q.challenge.lives&&q.lives<=0)return finish('Bạn đã dùng hết 3 mạng!');
    if(!$('#nextBtn')){q.idx++;nextQuestion()}
    return;
  }
  if(!q.qElapsedMs)q.armAt=Infinity;
  startQuestionTimer(false);
  playCurrent(false,true);
}

$('#pauseBtn').addEventListener('click',()=>{
  if(!q)return;
  clearTimeout(q.timer);stopQuestionTimer();stopCur();orbOff();
  q.pausedAt=performance.now();
  $('#pause').hidden=false;
});
$('#resumeBtn').addEventListener('click',resumeQuiz);
// Tự tạm dừng khi chuyển tab hoặc khóa màn hình
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&q&&!$('#quiz').hidden&&$('#pause').hidden)$('#pauseBtn').click();
});
$('#quitBtn').addEventListener('click',()=>{
  $('#pause').hidden=true;clearTimeout(q.timer);clearInterval(challengeTimer);stopQuestionTimer();syncDrainVisual(0,false);stopCur();orbOff();q=null;
  renderHome();show('home');
});
