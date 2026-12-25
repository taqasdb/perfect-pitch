const STORAGE_KEY='ppt_v2_state';
const MIN_ALLOWED_MIDI=21;  // A0
const MAX_ALLOWED_MIDI=108; // C8
const MIN_NOTE_DUR=1;
const MAX_NOTE_DUR=20;
const MIN_DUR=1;
const MAX_DUR=60;
const CONF_SEP='\u0000';
const RANGE_PRESETS={
  'E2:E6':[40,88],
  'C3:C6':[48,84],
  'A0:C8':[21,108]
};

const S={
  mode:'notes',
  instr:'piano',
  refMidi:69,
  refFreq:440,
  N:25,
  noteDur:3,
  dur:10,
  octave:'fixed',
  minMidi:48,
  maxMidi:84,
  playStyle:'both',
  pitchReset:false,
  shuffle:false,
  hard:false
};
const progress={};
let openLevel=0;
let q=null;
let challengeTimer=null;
let qRaf=null;
const $=s=>document.querySelector(s);

function clampMidi(v,fallback){
  const n=Number(v);
  if(!Number.isFinite(n))return fallback;
  return Math.min(MAX_ALLOWED_MIDI,Math.max(MIN_ALLOWED_MIDI,Math.round(n)));
}

function clampNoteDur(v,fallback=3){
  const n=Number(v);
  if(!Number.isFinite(n))return fallback;
  return Math.min(MAX_NOTE_DUR,Math.max(MIN_NOTE_DUR,Math.round(n)));
}

function clampDur(v,fallback=10){
  const n=Number(v);
  if(!Number.isFinite(n))return fallback;
  return Math.min(MAX_DUR,Math.max(MIN_DUR,Math.round(n)));
}

function normalizeState(){
  S.minMidi=clampMidi(S.minMidi,48);
  S.maxMidi=clampMidi(S.maxMidi,84);
  if(S.minMidi>S.maxMidi)S.maxMidi=S.minMidi;
  S.noteDur=clampNoteDur(S.noteDur,3);
  S.dur=clampDur(S.dur,10);
}

function loadState(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(!raw)return;
    const saved=JSON.parse(raw);
    if(saved.S)Object.assign(S,saved.S);
    if(saved.progress)Object.assign(progress,saved.progress);
  }catch(e){}
  normalizeState();
}
function saveState(){
  normalizeState();
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify({S,progress}))}catch(e){}
}
loadState();

function show(id){
  ['home','quiz','result'].forEach(s=>$('#'+s).hidden=s!==id);
  window.scrollTo(0,0);
}

function escapeHtml(str){
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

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
  const totalMs=Math.max(1000,S.dur*1000);
  if(resetElapsed){
    q.qElapsedMs=0;
    syncDrainVisual(0,false);
  }
  q.qLastTick=performance.now();
  renderQuestionHint();

  const tick=now=>{
    if(!q||q.locked)return;
    if($('#pause').hidden){
      q.qElapsedMs+=now-q.qLastTick;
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

/* ---------- Home & Mode Switcher ---------- */
function renderModes(){
  document.querySelectorAll('#modeTabs .mbtn').forEach(b=>{
    const active=b.dataset.mode===S.mode;
    b.classList.toggle('act',active);
    b.setAttribute('aria-selected',String(active));
  });
  $('#modeTip').textContent=MODES[S.mode].tip;
}

$('#modeTabs').addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');
  if(!b)return;
  S.mode=b.dataset.mode;
  openLevel=0;
  saveState();
  renderModes();
  renderHome();
});

function stagesHTML(li){
  const levels=MODES[S.mode].levels;
  const l=levels[li];
  let html='<div class="stages">',lastSize=null;
  l.stages.forEach((st,si)=>{
    if(st.size!==lastSize){
      if(lastSize!==null)html+='</div></div>';
      const grpLabel=S.mode==='notes'
        ?(st.full?(l.chromatic?'Toàn bộ 12 nốt':'Cả âm giai'):st.size+' nốt')
        :(st.full?'Thử thách tổng hợp':`${st.size} lựa chọn`);
      html+=`<div class="grp"><div class="gl">${grpLabel}</div><div class="chips">`;
      lastSize=st.size;
    }
    const best=progress[`${S.mode}-${li}-${si}`];
    const done=best>=80;
    html+=`<button type="button" class="chip ${done?'done':''}" data-lv="${li}" data-st="${si}">${escapeHtml(st.chip)}${best!=null?`<i>${best}%</i>`:''}</button>`;
  });
  return html+'</div></div></div>';
}

function renderHome(){
  renderModes();
  const levels=MODES[S.mode].levels;
  $('#levels').innerHTML=levels.map((l,li)=>{
    const done=l.stages.filter((s,si)=>progress[`${S.mode}-${li}-${si}`]>=80).length;
    const open=openLevel===li;
    return `<article class="lv">
      <button type="button" class="lvhead" data-open="${li}" aria-expanded="${open}">
        <span class="lvno">${li+1}</span>
        <span class="lvtxt"><b>${escapeHtml(l.name)}</b><small>${escapeHtml(l.scaleText)}</small></span>
        <span class="lvprog">${done}/${l.stages.length}</span>
      </button>${open?stagesHTML(li):''}</article>`;
  }).join('');
}

$('#levels').addEventListener('click',e=>{
  const o=e.target.closest('[data-open]');
  if(o){const i=+o.dataset.open;openLevel=openLevel===i?-1:i;renderHome();return}
  const c=e.target.closest('.chip');
  if(c)startQuiz(+c.dataset.lv,+c.dataset.st);
});

/* ---------- Quiz & Audio Events Builder ---------- */
function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function buildDeck(items,total,weak){
  let pool=[];
  while(pool.length<total){
    let round=items.slice();
    if(weak&&weak.length)items.forEach(n=>{if(weak.includes(n.id))round.push(n)});
    pool=pool.concat(shuffle(round));
  }
  // Xáo cả bộ để không đoán được câu kế; chỉ tránh 4 câu giống nhau liên tiếp
  pool=shuffle(pool.slice(0,total));
  for(let i=3;i<pool.length;i++){
    if(pool[i].id===pool[i-1].id&&pool[i].id===pool[i-2].id&&pool[i].id===pool[i-3].id){
      const j=pool.findIndex((x,k)=>k>i&&x.id!==pool[i].id);
      if(j>0)[pool[i],pool[j]]=[pool[j],pool[i]];
    }
  }
  return pool;
}

function getValidMidisForPc(pc,lo,hi){
  const list=[];
  const normPc=((pc%12)+12)%12;
  for(let m=lo;m<=hi;m++){
    if(((m%12)+12)%12===normPc)list.push(m);
  }
  return list;
}

function getValidRootsForSpan(span,lo,hi){
  const list=[];
  for(let r=lo;r<=hi-span;r++){
    list.push(r);
  }
  return list;
}

function getValidRootsForItem(item,span,lo,hi,keyTierId){
  const baseRoots=getValidRootsForSpan(span,lo,hi);
  if(!keyTierId||typeof KEY_TIERS==='undefined'){
    return{roots:baseRoots,tierLabel:'',preferFlat:false};
  }
  const tier=KEY_TIERS.find(t=>t.id===keyTierId);
  if(!tier)return{roots:baseRoots,tierLabel:'',preferFlat:false};

  const allowed=new Set(tier.pcs);
  const filtered=baseRoots.filter(r=>
    item.intervals.every(iv=>allowed.has((((r+iv)%12)+12)%12))
  );
  if(filtered.length){
    return{roots:filtered,tierLabel:tier.label,preferFlat:Boolean(tier.preferFlat)};
  }
  return{roots:baseRoots,tierLabel:`${tier.label} (fallback)`,preferFlat:Boolean(tier.preferFlat)};
}

function formatMidiForTier(midi,preferFlat){
  const pc=((midi%12)+12)%12;
  const oct=Math.floor(midi/12)-1;
  return (preferFlat?FLAT[pc]:SHARP[pc])+oct;
}

function buildQuestionAudio(mode,item,useRandomOct,keyTierId=null){
  normalizeState();
  const lo=S.minMidi;
  const hi=S.maxMidi;
  const noteDur=S.noteDur;

  if(mode==='notes'||mode==='challenge'){
    const candidates=getValidMidisForPc(item.pc,lo,hi);
    let midi;
    // Nốt thấp nhất >= lo đúng cao độ; phạm vi quá hẹp thì vẫn phát đúng tên nốt
    const nearest=lo+(((item.pc-lo)%12)+12)%12;
    if(useRandomOct){
      midi=candidates.length
        ?candidates[Math.floor(Math.random()*candidates.length)]
        :nearest;
    }else if(candidates.includes(60+item.pc)){
      midi=60+item.pc;
    }else if(candidates.length){
      midi=candidates[Math.floor(candidates.length/2)];
    }else{
      midi=nearest;
    }
    return{
      rootMidi:midi,
      events:[{midi,offset:0,dur:noteDur,gain:1}],
      info:`${item.label}${octName(midi)} · ${freqOf(midi).toFixed(2)} Hz · ngân ${noteDur}s`
    };
  }

  const maxIv=Math.max(...item.intervals);
  const {roots:validRoots,tierLabel,preferFlat}=(mode==='intervals'||mode==='chords')
    ?getValidRootsForItem(item,maxIv,lo,hi,keyTierId)
    :{roots:getValidRootsForSpan(maxIv,lo,hi),tierLabel:'',preferFlat:false};

  let rootMidi;
  if(validRoots.length){
    if(useRandomOct){
      rootMidi=validRoots[Math.floor(Math.random()*validRoots.length)];
    }else{
      const pref=validRoots.filter(r=>r>=60&&r<=71);
      const pool=pref.length?pref:validRoots;
      rootMidi=pool[Math.floor(Math.random()*pool.length)];
    }
  }else{
    rootMidi=lo;
  }

  const midis=item.intervals.map(iv=>rootMidi+iv);
  const noteNames=midis.map(m=>formatMidiForTier(m,preferFlat)).join(' – ');
  const tierNote=tierLabel?` · ${tierLabel}`:'';
  const info=`Gốc ${formatMidiForTier(rootMidi,preferFlat)} (${freqOf(rootMidi).toFixed(1)} Hz) · [${noteNames}] · ngân ${noteDur}s${tierNote}`;

  if(mode==='scales'){
    const step=Math.min(0.45,Math.max(0.18,noteDur/(midis.length+1)));
    const events=midis.map((m,idx)=>({
      midi:m,
      offset:idx*step,
      dur:idx===midis.length-1?Math.max(step*2.4,noteDur-idx*step):step*1.15,
      gain:0.95
    }));
    return{rootMidi,events,info};
  }

  const gainScale=midis.length>1?Math.min(0.95,1.6/Math.sqrt(midis.length)):1;
  const events=[];
  if(S.playStyle==='harm'){
    midis.forEach(m=>events.push({midi:m,offset:0,dur:noteDur,gain:gainScale}));
  }else if(S.playStyle==='arp'){
    const gap=mode==='intervals'?0.42:0.24;
    midis.forEach((m,idx)=>events.push({
      midi:m,
      offset:idx*gap,
      dur:Math.max(0.6,noteDur-idx*gap),
      gain:0.95
    }));
  }else{
    const gap=mode==='intervals'?0.34:0.18;
    const arpEnd=midis.length*gap+0.15;
    midis.forEach((m,idx)=>events.push({midi:m,offset:idx*gap,dur:0.55,gain:0.9}));
    midis.forEach(m=>events.push({
      midi:m,
      offset:arpEnd,
      dur:Math.max(0.8,noteDur-arpEnd),
      gain:gainScale
    }));
  }
  return{rootMidi,events,info};
}

function startQuiz(li,si,weak){
  ensureCtx();
  clearInterval(challengeTimer);
  stopQuestionTimer();
  syncDrainVisual(0,false);
  const mode=S.mode;
  const l=MODES[mode].levels[li],st=l.stages[si];
  const ch=st.challenge||null;
  const totalQ=(ch&&ch.timeLimit&&!ch.lives)?60:S.N;

  q={
    mode,li,si,items:st.items,
    keyTier:st.keyTier||null,
    deck:buildDeck(st.items,totalQ,weak),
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
  $('#orbIcon').textContent=mode==='chords'?'♫':mode==='scales'?'🎼':mode==='challenge'?'🔥':'♪';

  const n=st.items.length;
  const cols=mode==='notes'||mode==='challenge'?(n<=3?n:n===4?2:n<=6?3:4):(n<=3?n:n<=6?2:3);
  $('#grid').style.gridTemplateColumns=`repeat(${cols},1fr)`;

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
  const useRandomOct=(q.challenge&&q.challenge.randomOct)||S.octave==='random';
  const built=buildQuestionAudio(q.mode,q.item,useRandomOct,q.keyTier);
  q.rootMidi=built.rootMidi;
  q.events=built.events;
  q.info=built.info;
  q.replays=0;q.locked=false;q.t1=performance.now();

  const shouldShuffle=S.shuffle;
  q.options=shouldShuffle?shuffle(q.items.slice()):q.items.slice();
  const isTextBtn=q.mode!=='notes'&&q.mode!=='challenge';
  $('#grid').innerHTML=q.options.map((it,i)=>
    `<button type="button" class="nb ${isTextBtn?'txt-sm':''}" data-i="${i}">${escapeHtml(it.label)}${it.alt?`<small>${escapeHtml(it.alt)}</small>`:''}</button>`
  ).join('');

  $('#fb').className='fb';$('#fb').innerHTML='';
  $('#hint').hidden=false;
  updateProgress();
  startQuestionTimer(true);

  clearTimeout(q.timer);
  const needReset=(q.idx>0)&&((q.challenge&&q.challenge.forceReset)||S.pitchReset);
  if(needReset){
    const resetMs=playPitchReset();
    q.timer=setTimeout(()=>playCurrent(false),resetMs+180);
  }else{
    q.timer=setTimeout(()=>playCurrent(false),320);
  }
}

$('#orb').addEventListener('click',()=>{if(q)playCurrent(true)});
$('#grid').addEventListener('click',e=>{
  const b=e.target.closest('.nb');
  if(b)answer(+b.dataset.i);
});

function octName(m){return Math.floor(m/12)-1}

function handleTimeout(){
  if(!q||q.locked)return;
  q.locked=true;
  clearTimeout(q.timer);
  stopCur();orbOff();

  q.log.push({id:q.item.id,label:q.item.label,chosen:'Hết giờ',ok:false,replays:q.replays});
  const btns=[...$('#grid').children];
  const correctIdx=q.options.findIndex(it=>it.id===q.item.id);
  if(correctIdx>=0)btns[correctIdx].classList.add('ok');
  btns.forEach((b,k)=>{if(k!==correctIdx)b.classList.add('dim')});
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
  if(!q||q.locked)return;
  q.locked=true;
  stopQuestionTimer();
  const pick=q.options[i],ok=pick.id===q.item.id;
  q.log.push({id:q.item.id,label:q.item.label,chosen:pick.label,ok,replays:q.replays});
  const btns=[...$('#grid').children];

  if(q.hard){
    btns[i].classList.add('picked');
    btns.forEach((b,k)=>{if(k!==i)b.classList.add('dim')});
    updateProgress();
    q.timer=setTimeout(()=>{q.idx++;nextQuestion()},420);
    return;
  }

  const correctIdx=q.options.findIndex(it=>it.id===q.item.id);
  btns[correctIdx].classList.add('ok');
  if(!ok)btns[i].classList.add('no');
  btns.forEach((b,k)=>{if(k!==i&&k!==correctIdx)b.classList.add('dim')});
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
    playCurrent(false);
  }
}

/* Tạm dừng */
function resumeQuiz(){
  if(!q||$('#pause').hidden)return;
  q.pausedTotal+=performance.now()-q.pausedAt;
  $('#pause').hidden=true;
  q.qLastTick=performance.now();
  startQuestionTimer(false);
  playCurrent(false);
}

$('#pauseBtn').addEventListener('click',()=>{
  if(!q||q.locked)return;
  clearTimeout(q.timer);stopQuestionTimer();stopCur();orbOff();
  q.pausedAt=performance.now();
  $('#pause').hidden=false;
});
$('#resumeBtn').addEventListener('click',resumeQuiz);
$('#quitBtn').addEventListener('click',()=>{
  $('#pause').hidden=true;clearTimeout(q.timer);clearInterval(challengeTimer);stopQuestionTimer();syncDrainVisual(0,false);stopCur();orbOff();q=null;
  renderHome();show('home');
});
$('#pauseSettings').addEventListener('click',openSheet);

/* ---------- Kết quả ---------- */
function fmtTime(ms){const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

function finish(customReason){
  clearInterval(challengeTimer);
  clearTimeout(q.timer);
  q.locked=true;
  stopQuestionTimer();
  syncDrainVisual(0,false);
  stopCur();orbOff();
  const total=q.log.length;
  if(!total){
    q=null;renderHome();show('home');return;
  }
  const right=q.log.filter(x=>x.ok).length;
  const acc=Math.round(right/total*100);
  const ms=performance.now()-q.t0-q.pausedTotal;
  const avgRep=(q.log.reduce((a,x)=>a+x.replays,0)/total).toFixed(1);
  const key=`${q.mode}-${q.li}-${q.si}`;
  const survived=!q.challenge||!q.challenge.lives||q.lives>0;
  const enough=!q.challenge||total>=Math.min(10,q.N);
  const pass=survived&&enough&&acc>=80;

  if(survived&&enough){
    progress[key]=Math.max(progress[key]||0,acc);
    saveState();
  }

  $('#rScore').innerHTML=`${right}<small>/${total}</small>`;
  $('#rVerdict').textContent=customReason
    ?`${customReason} (${acc}%)`
    :(acc>=95?`${acc}% · Tai nghe xuất sắc!`:pass?`${acc}% · Hoàn thành chặng này`:`${acc}% · Cần luyện thêm trước khi sang chặng sau`);

  const thirdKpi=q.challenge
    ?`<div class="kpi"><b>${q.bestStreak}</b><span>Chuỗi cao nhất</span></div>`
    :`<div class="kpi"><b>${avgRep}</b><span>Replay/câu</span></div>`;
  $('#rKpis').innerHTML=`<div class="kpi"><b>${total-right}</b><span>Câu sai</span></div><div class="kpi"><b>${fmtTime(ms)}</b><span>Thời gian</span></div>${thirdKpi}`;

  const titleMap={notes:'Độ chính xác theo từng nốt',intervals:'Độ chính xác theo từng quãng',chords:'Độ chính xác theo hợp âm',scales:'Độ chính xác theo âm giai',challenge:'Độ chính xác từng nốt'};
  $('#rBreakdownTitle').textContent=titleMap[q.mode];

  const weak=[];
  $('#rNotes').innerHTML=q.items.map(it=>{
    const h=q.log.filter(x=>x.id===it.id),r=h.filter(x=>x.ok).length;
    const p=h.length?Math.round(r/h.length*100):0;
    if(h.length&&p<80)weak.push(it.id);
    return `<div class="row"><span class="n" title="${escapeHtml(it.label)}">${escapeHtml(it.label)}</span><span class="c">${r}/${h.length}</span><span class="meter"><span class="${p<80?'lo':''}" style="width:${p}%"></span></span><span class="p">${h.length?p+'%':'–'}</span></div>`;
  }).join('');

  const conf={};
  q.log.filter(x=>!x.ok).forEach(x=>{const k=x.label+CONF_SEP+x.chosen;conf[k]=(conf[k]||0)+1});
  const top=Object.entries(conf).sort((a,b)=>b[1]-a[1]).slice(0,4);
  $('#rConfCard').hidden=!top.length;
  $('#rConf').innerHTML=top.map(([k,c])=>{const [a,b]=k.split(CONF_SEP);return `<div class="row">Nghe <b>${escapeHtml(a)}</b>, chọn <b>${escapeHtml(b)}</b><span style="margin-left:auto;color:var(--muted)">${c} lần</span></div>`}).join('');

  const levels=MODES[q.mode].levels;
  const l=levels[q.li];
  let nextLi=q.li,nextSi=q.si+1;
  if(nextSi>=l.stages.length){nextLi++;nextSi=0}
  const hasNext=nextLi<levels.length;
  const acts=[];
  const A=(id,cls,txt)=>`<button type="button" class="${cls}" id="${id}">${escapeHtml(txt)}</button>`;
  if(pass&&hasNext)acts.push(A('aNext','primary','Chặng tiếp theo'));
  acts.push(A('aAgain',pass&&hasNext?'secondary':'primary','Làm lại chặng này'));
  if(weak.length)acts.push(A('aWeak','secondary','Luyện thêm mục yếu: '+q.items.filter(it=>weak.includes(it.id)).map(it=>it.label).join(', ')));
  acts.push(A('aHome','secondary','Về danh sách'));
  $('#rActions').innerHTML=acts.join('');
  const li=q.li,si=q.si;
  const on=(id,fn)=>{const e=$('#'+id);if(e)e.addEventListener('click',fn)};
  on('aNext',()=>{openLevel=nextLi;startQuiz(nextLi,nextSi)});
  on('aAgain',()=>startQuiz(li,si));
  on('aWeak',()=>startQuiz(li,si,weak));
  on('aHome',()=>{openLevel=li;q=null;renderHome();show('home')});
  show('result');
}

/* ---------- Cài đặt & Tần số tham chiếu ---------- */
function clampFreq(v){
  const n=Number(v);
  if(!Number.isFinite(n))return S.refFreq;
  return Math.min(4000,Math.max(20,Math.round(n*100)/100));
}

function quickHTML(){
  const refName=midiToName(S.refMidi);
  const refPc=((S.refMidi%12)+12)%12;
  const refOct=Math.floor(S.refMidi/12)-1;

  const inst=Object.entries(INSTR).map(([k,v])=>`<button type="button" data-inst="${k}" class="${S.instr===k?'act':''}">${escapeHtml(v.name)}</button>`).join('');
  const pcOpts=SHARP.map((s,i)=>`<option value="${i}" ${i===refPc?'selected':''}>${s}</option>`).join('');
  const octOpts=[2,3,4,5,6].map(o=>`<option value="${o}" ${o===refOct?'selected':''}>Quãng ${o}</option>`).join('');

  return `<h3 class="qh">Nhạc cụ</h3><div class="seg wrap">${inst}</div>
    <h3 class="qh">Nốt & tần số tham chiếu (${refName})</h3>
    <div class="ref-sel">
      <select data-ref-pc aria-label="Chọn nốt tham chiếu">${pcOpts}</select>
      <select data-ref-oct aria-label="Chọn quãng tám tham chiếu">${octOpts}</select>
    </div>
    <div class="hzrow">
      <button type="button" data-hz-step="-1" aria-label="Giảm 1 Hz">−</button>
      <div class="hzbox">
        <input class="hzinput" type="number" step="0.01" min="20" max="4000" value="${S.refFreq}" data-hz-input aria-label="Nhập tần số Hz">
        <span>Hz</span>
      </div>
      <button type="button" data-hz-step="1" aria-label="Tăng 1 Hz">+</button>
    </div>
    <div class="seg wrap" style="margin-top:8px">
      ${[440,432].map(a4=>{const hz=Number((a4*Math.pow(2,(S.refMidi-69)/12)).toFixed(2));return `<button type="button" data-hz-preset="${hz}" class="${Math.abs(S.refFreq-hz)<0.01?'act':''}">A4 = ${a4} Hz</button>`}).join('')}
    </div>
    <button type="button" class="ghost" data-preview>Nghe thử ${refName} (${S.refFreq} Hz)</button>`;
}

function syncPitchNote(){
  const refName=midiToName(S.refMidi);
  const a4Equiv=(S.refFreq*Math.pow(2,(69-S.refMidi)/12)).toFixed(2);
  $('#pitchNote').textContent=`Đang neo theo ${refName} = ${S.refFreq} Hz (tương đương A4 = ${a4Equiv} Hz, hệ 12-TET). Đổi nhạc cụ chỉ đổi âm sắc, cao độ giữ nguyên.`;
}

function renderQuick(){
  const activeEl=document.activeElement;
  const keepHz=activeEl&&activeEl.matches('[data-hz-input]');
  const caretPos=keepHz?activeEl.selectionStart:null;
  const rawVal=keepHz?activeEl.value:null;

  const h=quickHTML();
  $('#quick').innerHTML=h;
  $('#sheetQuick').innerHTML=h;
  syncPitchNote();

  if(keepHz){
    const container=activeEl.closest('#sheetQuick')?$('#sheetQuick'):$('#quick');
    const nextInput=container.querySelector('[data-hz-input]');
    if(nextInput){
      nextInput.focus();
      nextInput.value=rawVal;
      if(caretPos!==null){
        try{nextInput.setSelectionRange(caretPos,caretPos)}catch(e){}
      }
    }
  }
}

document.addEventListener('click',e=>{
  const ib=e.target.closest('[data-inst]');
  if(ib){S.instr=ib.dataset.inst;saveState();renderQuick();playNote(S.refMidi,S.instr,1.5);return}

  const st=e.target.closest('[data-hz-step]');
  if(st){
    S.refFreq=clampFreq(S.refFreq+Number(st.dataset.hzStep));
    saveState();renderQuick();
    return;
  }
  const pv=e.target.closest('[data-hz-preset]');
  if(pv){
    S.refFreq=clampFreq(pv.dataset.hzPreset);
    saveState();renderQuick();
    return;
  }
  if(e.target.closest('[data-preview]')){
    playNote(S.refMidi,S.instr,1.8);
    return;
  }

  const nds=e.target.closest('[data-note-dur-step]');
  if(nds){
    S.noteDur=clampNoteDur(S.noteDur+Number(nds.dataset.noteDurStep),3);
    saveState();renderDurUI();
    return;
  }

  const ds=e.target.closest('[data-dur-step]');
  if(ds){
    S.dur=clampDur(S.dur+Number(ds.dataset.durStep),10);
    saveState();renderDurUI();
    return;
  }

  const sb=e.target.closest('[data-set] button');
  if(sb){
    const g=sb.closest('[data-set]');
    const key=g.dataset.set;
    const raw=sb.dataset.v;
    S[key]=key==='N'?Number(raw):raw;
    saveState();renderSettings();
    return;
  }

  const tb=e.target.closest('[data-tog]');
  if(tb){
    const key=tb.dataset.tog;
    S[key]=!S[key];
    saveState();renderSettings();
  }
});

document.addEventListener('change',e=>{
  const pcSel=e.target.closest('[data-ref-pc]');
  const octSel=e.target.closest('[data-ref-oct]');
  if(pcSel||octSel){
    const wrap=e.target.closest('.ref-sel');
    const pc=Number(wrap.querySelector('[data-ref-pc]').value);
    const oct=Number(wrap.querySelector('[data-ref-oct]').value);
    S.refMidi=(oct+1)*12+pc;
    S.refFreq=clampFreq(standard12TET(S.refMidi));
    saveState();renderQuick();
    return;
  }
  const hzInp=e.target.closest('[data-hz-input]');
  if(hzInp){
    S.refFreq=clampFreq(hzInp.value);
    saveState();renderQuick();
  }
});

document.addEventListener('input',e=>{
  const hzInp=e.target.closest('[data-hz-input]');
  if(hzInp){
    const parsed=Number(hzInp.value);
    if(Number.isFinite(parsed)&&parsed>=20&&parsed<=4000){
      S.refFreq=Math.round(parsed*100)/100;
      syncPitchNote();
      const otherContainer=hzInp.closest('#sheetQuick')?$('#quick'):$('#sheetQuick');
      const otherInput=otherContainer.querySelector('[data-hz-input]');
      if(otherInput&&document.activeElement!==otherInput)otherInput.value=hzInp.value;
    }
  }
});

function initDurControl(){
  const noteInp=$('#noteDurInput');
  if(noteInp){
    const commitNote=()=>{
      const raw=Number(noteInp.value);
      if(!Number.isFinite(raw)){
        noteInp.value=String(S.noteDur);
        return;
      }
      S.noteDur=clampNoteDur(raw,S.noteDur);
      saveState();
      renderDurUI();
    };
    noteInp.addEventListener('change',commitNote);
    noteInp.addEventListener('blur',commitNote);
  }

  const inp=$('#durInput');
  if(inp){
    const commit=()=>{
      const raw=Number(inp.value);
      if(!Number.isFinite(raw)){
        inp.value=String(S.dur);
        return;
      }
      S.dur=clampDur(raw,S.dur);
      saveState();
      renderDurUI();
    };
    inp.addEventListener('change',commit);
    inp.addEventListener('blur',commit);
  }
}

function renderDurUI(){
  normalizeState();
  const noteInp=$('#noteDurInput');
  if(noteInp&&document.activeElement!==noteInp)noteInp.value=String(S.noteDur);
  const inp=$('#durInput');
  if(inp&&document.activeElement!==inp)inp.value=String(S.dur);
}

function initRangeControls(){
  const minSel=$('#minNoteSel');
  const maxSel=$('#maxNoteSel');
  if(!minSel||!maxSel)return;

  let opts='';
  for(let m=MIN_ALLOWED_MIDI;m<=MAX_ALLOWED_MIDI;m++){
    opts+=`<option value="${m}">${midiToName(m)}</option>`;
  }
  minSel.innerHTML=opts;
  maxSel.innerHTML=opts;

  minSel.addEventListener('change',()=>{
    S.minMidi=Number(minSel.value);
    if(S.minMidi>S.maxMidi)S.maxMidi=S.minMidi;
    saveState();
    renderRangeUI();
  });

  maxSel.addEventListener('change',()=>{
    S.maxMidi=Number(maxSel.value);
    if(S.maxMidi<S.minMidi)S.minMidi=S.maxMidi;
    saveState();
    renderRangeUI();
  });

  const presets=$('#rangePresets');
  if(presets){
    presets.addEventListener('click',e=>{
      const btn=e.target.closest('[data-range]');
      if(!btn)return;
      const pair=RANGE_PRESETS[btn.dataset.range];
      if(!pair)return;
      S.minMidi=pair[0];
      S.maxMidi=pair[1];
      saveState();
      renderRangeUI();
    });
  }
}

function renderRangeUI(){
  normalizeState();
  const minSel=$('#minNoteSel');
  const maxSel=$('#maxNoteSel');
  const info=$('#rangeInfo');
  if(!minSel||!maxSel)return;

  minSel.value=String(S.minMidi);
  maxSel.value=String(S.maxMidi);

  if(info){
    const count=S.maxMidi-S.minMidi+1;
    info.textContent=`Đang dùng ${midiToName(S.minMidi)} → ${midiToName(S.maxMidi)} (${count} nốt nửa cung).`;
  }

  document.querySelectorAll('#rangePresets .range-preset').forEach(b=>{
    const pair=RANGE_PRESETS[b.dataset.range];
    b.classList.toggle('act',!!pair&&S.minMidi===pair[0]&&S.maxMidi===pair[1]);
  });
}

function renderSettings(){
  renderQuick();
  renderDurUI();
  renderRangeUI();
  document.querySelectorAll('[data-set]').forEach(g=>{
    const key=g.dataset.set;
    g.querySelectorAll('button').forEach(b=>b.classList.toggle('act',String(S[key])===b.dataset.v));
  });
  document.querySelectorAll('[data-tog]').forEach(b=>{
    const key=b.dataset.tog;
    b.setAttribute('aria-checked',String(Boolean(S[key])));
  });
}

function openSheet(){
  renderSettings();
  $('#sheet').hidden=false;
}
function closeSheet(){
  const noteInp=$('#noteDurInput');
  if(noteInp&&Number.isFinite(Number(noteInp.value))){
    S.noteDur=clampNoteDur(noteInp.value,S.noteDur);
  }
  const inp=$('#durInput');
  if(inp&&Number.isFinite(Number(inp.value))){
    S.dur=clampDur(inp.value,S.dur);
  }
  saveState();
  $('#sheet').hidden=true;
  renderQuick();
}
$('#openSettings').addEventListener('click',openSheet);
$('#closeSheet').addEventListener('click',closeSheet);
$('#sheet').addEventListener('click',e=>{
  if(e.target===$('#sheet'))closeSheet();
});
$('#pause').addEventListener('click',e=>{
  if(e.target===$('#pause'))resumeQuiz();
});

/* Khởi tạo */
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
initDurControl();
initRangeControls();
renderHome();
renderQuick();
renderDurUI();
renderRangeUI();