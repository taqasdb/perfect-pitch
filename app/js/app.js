const STORAGE_KEY='ppt_v2_state';
const S={
  mode:'notes',
  instr:'piano',
  refMidi:69,
  refFreq:440,
  N:25,
  dur:2.5,
  octave:'fixed',
  playStyle:'both',
  pitchReset:false,
  shuffle:false,
  hard:false
};
const progress={};
let openLevel=0;
let q=null;
let challengeTimer=null;
const $=s=>document.querySelector(s);

function loadState(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(!raw)return;
    const saved=JSON.parse(raw);
    if(saved.S)Object.assign(S,saved.S);
    if(saved.progress)Object.assign(progress,saved.progress);
  }catch(e){}
}
function saveState(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify({S,progress}))}catch(e){}
}
loadState();

function show(id){
  ['home','quiz','result'].forEach(s=>$('#'+s).hidden=s!==id);
  window.scrollTo(0,0);
}

/* ---------- Home & Mode Switcher ---------- */
function renderModes(){
  document.querySelectorAll('#modeTabs .mbtn').forEach(b=>{
    b.classList.toggle('act',b.dataset.mode===S.mode);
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
    html+=`<button class="chip ${done?'done':''}" data-lv="${li}" data-st="${si}">${st.chip}${best!=null?`<i>${best}%</i>`:''}</button>`;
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
      <button class="lvhead" data-open="${li}" aria-expanded="${open}">
        <span class="lvno">${li+1}</span>
        <span class="lvtxt"><b>${l.name}</b><small>${l.scaleText}</small></span>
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
  pool=pool.slice(0,total);
  for(let i=1;i<pool.length;i++){
    if(pool[i].id===pool[i-1].id){
      for(let j=i+1;j<pool.length;j++){
        if(pool[j].id!==pool[i-1].id&&(i+1>=pool.length||pool[j].id!==pool[i+1].id)){
          [pool[i],pool[j]]=[pool[j],pool[i]];break;
        }
      }
    }
  }
  return pool;
}

function buildQuestionAudio(mode,item,useRandomOct){
  const octBase=useRandomOct?[48,60,72][Math.floor(Math.random()*3)]:60;
  if(mode==='notes'||mode==='challenge'){
    const midi=octBase+item.pc;
    return{
      rootMidi:midi,
      events:[{midi,offset:0,dur:S.dur,gain:1}],
      info:`${item.label}${octName(midi)} · ${freqOf(midi).toFixed(2)} Hz`
    };
  }

  // Nốt gốc ngẫu nhiên từ C4 đến B4 (hoặc C3-B4 nếu random)
  const rootPc=Math.floor(Math.random()*12);
  const rootMidi=(useRandomOct?[48,60][Math.floor(Math.random()*2)]:60)+rootPc;
  const midis=item.intervals.map(iv=>rootMidi+iv);
  const noteNames=midis.map(midiToName).join(' – ');
  const info=`Gốc ${midiToName(rootMidi)} (${freqOf(rootMidi).toFixed(1)} Hz) · [${noteNames}]`;

  if(mode==='scales'){
    const step=Math.min(0.32,Math.max(0.18,S.dur/8));
    const events=midis.map((m,idx)=>({
      midi:m,
      offset:idx*step,
      dur:idx===midis.length-1?step*2.4:step*1.15,
      gain:0.95
    }));
    return{rootMidi,events,info};
  }

  // Quãng & Hợp âm
  const gainScale=midis.length>1?Math.min(0.95,1.6/Math.sqrt(midis.length)):1;
  const events=[];
  if(S.playStyle==='harm'){
    midis.forEach(m=>events.push({midi:m,offset:0,dur:S.dur,gain:gainScale}));
  }else if(S.playStyle==='arp'){
    const gap=mode==='intervals'?0.42:0.24;
    midis.forEach((m,idx)=>events.push({midi:m,offset:idx*gap,dur:Math.max(0.9,S.dur*0.65),gain:0.95}));
  }else{
    // Cả rải nốt lẫn vang cùng lúc
    const gap=mode==='intervals'?0.34:0.18;
    const arpEnd=midis.length*gap+0.15;
    midis.forEach((m,idx)=>events.push({midi:m,offset:idx*gap,dur:0.55,gain:0.9}));
    midis.forEach(m=>events.push({midi:m,offset:arpEnd,dur:Math.max(1.2,S.dur*0.75),gain:gainScale}));
  }
  return{rootMidi,events,info};
}

function startQuiz(li,si,weak){
  ensureCtx();
  clearInterval(challengeTimer);
  const mode=S.mode;
  const l=MODES[mode].levels[li],st=l.stages[si];
  const ch=st.challenge||null;
  const totalQ=(ch&&ch.timeLimit&&!ch.lives)?60:S.N;

  q={
    mode,li,si,items:st.items,
    deck:buildDeck(st.items,totalQ,weak),
    N:totalQ,idx:0,log:[],
    locked:false,replays:0,
    t0:performance.now(),pausedAt:0,pausedTotal:0,
    timer:null,hard:ch?false:S.hard,weak,
    challenge:ch,
    lives:ch&&ch.lives?ch.lives:0,
    maxLives:ch&&ch.lives?ch.lives:0,
    timeLeft:ch&&ch.timeLimit?ch.timeLimit:0,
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
  const built=buildQuestionAudio(q.mode,q.item,useRandomOct);
  q.rootMidi=built.rootMidi;
  q.events=built.events;
  q.info=built.info;
  q.replays=0;q.locked=false;q.t1=performance.now();

  const shouldShuffle=q.mode==='notes'||q.mode==='challenge'?S.shuffle:S.shuffle;
  q.options=shouldShuffle?shuffle(q.items.slice()):q.items.slice();
  const isTextBtn=q.mode!=='notes'&&q.mode!=='challenge';
  $('#grid').innerHTML=q.options.map((it,i)=>
    `<button class="nb ${isTextBtn?'txt-sm':''}" data-i="${i}">${it.label}${it.alt?`<small>${it.alt}</small>`:''}</button>`
  ).join('');

  $('#fb').className='fb';$('#fb').innerHTML='';
  $('#hint').textContent=MODES[q.mode].hint;
  $('#hint').hidden=false;
  updateProgress();

  clearTimeout(q.timer);
  const needReset=(q.idx>0)&&((q.challenge&&q.challenge.forceReset)||S.pitchReset);
  if(needReset){
    const resetMs=playPitchReset();
    q.timer=setTimeout(()=>playCurrent(false),resetMs+180);
  }else{
    q.timer=setTimeout(()=>playCurrent(false),320);
  }
}

$('#orb').addEventListener('click',()=>playCurrent(true));
$('#grid').addEventListener('click',e=>{
  const b=e.target.closest('.nb');
  if(b)answer(+b.dataset.i);
});

function octName(m){return Math.floor(m/12)-1}

function answer(i){
  if(!q||q.locked)return;
  q.locked=true;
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
      fb.innerHTML=`<div class="m">Hết mạng! Đáp án là ${itemFullName(q.item)}</div><div class="s">${q.info}</div>`;
      q.timer=setTimeout(()=>finish('Bạn đã dùng hết 3 mạng!'),1400);
      return;
    }
  }

  if(ok){
    fb.className='fb ok';
    fb.innerHTML=`<div class="m">Chính xác!${q.streak>=3?` 🔥 Chuỗi ${q.streak}`:''}</div><div class="s">${q.info}</div>`;
    const delay=q.challenge&&q.challenge.timeLimit?650:1100;
    q.timer=setTimeout(()=>{q.idx++;nextQuestion()},delay);
  }else{
    fb.className='fb no';
    fb.innerHTML=`<div class="m">Đáp án đúng: ${itemFullName(q.item)}</div><div class="s">Nghe lại để ghi nhớ · ${q.info}</div><button class="primary" id="nextBtn">Câu tiếp</button>`;
    $('#nextBtn').addEventListener('click',()=>{clearTimeout(q.timer);q.idx++;nextQuestion()});
    playCurrent(false);
  }
}

/* Tạm dừng */
$('#pauseBtn').addEventListener('click',()=>{
  if(!q||q.locked)return;
  clearTimeout(q.timer);stopCur();orbOff();
  q.pausedAt=performance.now();
  $('#pause').hidden=false;
});
$('#resumeBtn').addEventListener('click',()=>{
  q.pausedTotal+=performance.now()-q.pausedAt;
  $('#pause').hidden=true;
  playCurrent(false);
});
$('#quitBtn').addEventListener('click',()=>{
  $('#pause').hidden=true;clearTimeout(q.timer);clearInterval(challengeTimer);stopCur();orbOff();q=null;
  renderHome();show('home');
});
$('#pauseSettings').addEventListener('click',openSheet);

/* ---------- Kết quả ---------- */
function fmtTime(ms){const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

function finish(customReason){
  clearInterval(challengeTimer);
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
  const pass=survived&&acc>=80;

  if(survived){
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
    return `<div class="row"><span class="n" title="${it.label}">${it.label}</span><span class="c">${r}/${h.length}</span><span class="meter"><span class="${p<80?'lo':''}" style="width:${p}%"></span></span><span class="p">${h.length?p+'%':'–'}</span></div>`;
  }).join('');

  const conf={};
  q.log.filter(x=>!x.ok).forEach(x=>{const k=x.label+'>'+x.chosen;conf[k]=(conf[k]||0)+1});
  const top=Object.entries(conf).sort((a,b)=>b[1]-a[1]).slice(0,4);
  $('#rConfCard').hidden=!top.length;
  $('#rConf').innerHTML=top.map(([k,c])=>{const [a,b]=k.split('>');return `<div class="row">Nghe <b>${a}</b>, chọn <b>${b}</b><span style="margin-left:auto;color:var(--muted)">${c} lần</span></div>`}).join('');

  const levels=MODES[q.mode].levels;
  const l=levels[q.li];
  let nextLi=q.li,nextSi=q.si+1;
  if(nextSi>=l.stages.length){nextLi++;nextSi=0}
  const hasNext=nextLi<levels.length;
  const acts=[];
  const A=(id,cls,txt)=>`<button class="${cls}" id="${id}">${txt}</button>`;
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
  const stdHz=Number(standard12TET(S.refMidi).toFixed(2));
  const refPc=((S.refMidi%12)+12)%12;
  const refOct=Math.floor(S.refMidi/12)-1;

  const inst=Object.entries(INSTR).map(([k,v])=>`<button data-inst="${k}" class="${S.instr===k?'act':''}">${v.name}</button>`).join('');
  const pcOpts=SHARP.map((s,i)=>`<option value="${i}" ${i===refPc?'selected':''}>${s}</option>`).join('');
  const octOpts=[2,3,4,5,6].map(o=>`<option value="${o}" ${o===refOct?'selected':''}>Quãng ${o}</option>`).join('');

  return `<h3 class="qh">Nhạc cụ</h3><div class="seg wrap">${inst}</div>
    <h3 class="qh">Nốt & tần số tham chiếu (${refName})</h3>
    <div class="ref-sel">
      <select data-ref-pc aria-label="Chọn nốt tham chiếu">${pcOpts}</select>
      <select data-ref-oct aria-label="Chọn quãng tám tham chiếu">${octOpts}</select>
    </div>
    <div class="hzrow">
      <button data-hz-step="-1" aria-label="Giảm 1 Hz">−</button>
      <div class="hzbox">
        <input class="hzinput" type="number" step="0.01" min="20" max="4000" value="${S.refFreq}" data-hz-input aria-label="Nhập tần số Hz">
        <span>Hz</span>
      </div>
      <button data-hz-step="1" aria-label="Tăng 1 Hz">+</button>
    </div>
    <div class="seg wrap" style="margin-top:8px">
      <button data-hz-preset="440" class="${S.refFreq===440?'act':''}">440 Hz</button>
      <button data-hz-preset="432" class="${S.refFreq===432?'act':''}">432 Hz</button>
      <button data-hz-preset="${stdHz}" class="${Math.abs(S.refFreq-stdHz)<0.01?'act':''}">Chuẩn ${refName} (${stdHz})</button>
    </div>
    <button class="ghost" data-preview>Nghe thử ${refName} (${S.refFreq} Hz)</button>`;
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

  const sb=e.target.closest('[data-set] button');
  if(sb){
    const g=sb.closest('[data-set]');
    const key=g.dataset.set;
    const raw=sb.dataset.v;
    S[key]=(key==='N'||key==='dur')?Number(raw):raw;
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
      saveState();syncPitchNote();
      const otherContainer=hzInp.closest('#sheetQuick')?$('#quick'):$('#sheetQuick');
      const otherInput=otherContainer.querySelector('[data-hz-input]');
      if(otherInput&&document.activeElement!==otherInput)otherInput.value=hzInp.value;
    }
  }
});

function renderSettings(){
  renderQuick();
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
  $('#sheet').hidden=true;
  renderQuick();
}
$('#openSettings').addEventListener('click',openSheet);
$('#closeSheet').addEventListener('click',closeSheet);
$('#sheet').addEventListener('click',e=>{
  if(e.target===$('#sheet'))closeSheet();
});
$('#pause').addEventListener('click',e=>{
  if(e.target===$('#pause'))$('#pause').hidden=true;
});

/* Khởi tạo */
renderHome();
renderQuick();