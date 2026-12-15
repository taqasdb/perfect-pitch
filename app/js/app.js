const S={instr:'piano',refMidi:69,refFreq:440,N:25,dur:2.5,octave:'fixed',shuffle:false,hard:false};
const progress={};
let openLevel=0;
let q=null;
const $=s=>document.querySelector(s);

function show(id){
  ['home','quiz','result'].forEach(s=>$('#'+s).hidden=s!==id);
  window.scrollTo(0,0);
}

/* ---------- Home ---------- */
function stagesHTML(li){
  const l=LEVELS[li];
  let html='<div class="stages">',lastSize=null;
  l.stages.forEach((st,si)=>{
    if(st.size!==lastSize){
      if(lastSize!==null)html+='</div></div>';
      html+=`<div class="grp"><div class="gl">${st.full?(l.chromatic?'Toàn bộ 12 nốt':'Cả âm giai'):st.size+' nốt'}</div><div class="chips">`;
      lastSize=st.size;
    }
    const best=progress[li+'-'+si];
    const done=best>=80;
    const lab=st.full?(l.chromatic?'12 nốt':'Cả âm giai'):st.notes.map(n=>n.label).join(' ');
    html+=`<button class="chip ${done?'done':''}" data-lv="${li}" data-st="${si}">${lab}${best!=null?`<i>${best}%</i>`:''}</button>`;
  });
  return html+'</div></div></div>';
}

function renderHome(){
  $('#levels').innerHTML=LEVELS.map((l,li)=>{
    const done=l.stages.filter((s,si)=>progress[li+'-'+si]>=80).length;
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

/* ---------- Quiz ---------- */
function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function buildDeck(notes,total,weak){
  let pool=[];
  while(pool.length<total){
    let round=notes.slice();
    if(weak&&weak.length)notes.forEach(n=>{if(weak.includes(n.pc))round.push(n)});
    pool=pool.concat(shuffle(round));
  }
  pool=pool.slice(0,total);
  for(let i=1;i<pool.length;i++){
    if(pool[i].pc===pool[i-1].pc){
      for(let j=i+1;j<pool.length;j++){
        if(pool[j].pc!==pool[i-1].pc&&(i+1>=pool.length||pool[j].pc!==pool[i+1].pc)){
          [pool[i],pool[j]]=[pool[j],pool[i]];break;
        }
      }
    }
  }
  return pool;
}

function startQuiz(li,si,weak){
  ensureCtx();
  const l=LEVELS[li],st=l.stages[si];
  q={li,si,notes:st.notes,deck:buildDeck(st.notes,S.N,weak),N:S.N,idx:0,log:[],
     locked:false,replays:0,t0:performance.now(),pausedAt:0,pausedTotal:0,timer:null,hard:S.hard,weak};
  $('#qLevel').textContent=`Level ${li+1} · ${l.name}`;
  $('#qStage').textContent=st.full?(l.chromatic?'Toàn bộ 12 nốt':'Cả âm giai'):`${st.size} nốt: ${st.notes.map(n=>n.label).join(' ')}`;
  const n=st.notes.length;
  $('#grid').style.gridTemplateColumns=`repeat(${n<=3?n:n===4?2:n<=6?3:4},1fr)`;
  show('quiz');
  nextQuestion();
}

function noteName(n){return n.alt?`${n.label}/${n.alt}`:n.label}

function updateProgress(){
  const done=q.idx+(q.locked?1:0);
  $('#barFill').style.width=(done/q.N*100)+'%';
  $('#cnt').textContent=`${Math.min(q.idx+1,q.N)}/${q.N}`;
}

function nextQuestion(){
  if(q.idx>=q.N)return finish();
  q.note=q.deck[q.idx];
  const base=S.octave==='random'?[48,60,72][Math.floor(Math.random()*3)]:60;
  q.midi=base+q.note.pc;
  q.replays=0;q.locked=false;q.t1=performance.now();
  q.options=S.shuffle?shuffle(q.notes.slice()):q.notes.slice();
  $('#grid').innerHTML=q.options.map((n,i)=>`<button class="nb" data-i="${i}">${n.label}${n.alt?`<small>${n.alt}</small>`:''}</button>`).join('');
  $('#fb').className='fb';$('#fb').innerHTML='';
  $('#hint').hidden=false;
  updateProgress();
  clearTimeout(q.timer);
  q.timer=setTimeout(()=>playCurrent(false),350);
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
  const pick=q.options[i],ok=pick.pc===q.note.pc;
  q.log.push({pc:q.note.pc,label:q.note.label,chosen:pick.label,ok,replays:q.replays});
  const btns=[...$('#grid').children];
  if(q.hard){
    btns[i].classList.add('picked');
    btns.forEach((b,k)=>{if(k!==i)b.classList.add('dim')});
    updateProgress();
    q.timer=setTimeout(()=>{q.idx++;nextQuestion()},450);
    return;
  }
  const correctIdx=q.options.findIndex(n=>n.pc===q.note.pc);
  btns[correctIdx].classList.add('ok');
  if(!ok)btns[i].classList.add('no');
  btns.forEach((b,k)=>{if(k!==i&&k!==correctIdx)b.classList.add('dim')});
  $('#hint').hidden=true;
  const fb=$('#fb');
  const info=`${q.note.label}${octName(q.midi)} · ${freqOf(q.midi).toFixed(2)} Hz`;
  updateProgress();
  if(ok){
    fb.className='fb ok';
    fb.innerHTML=`<div class="m">Chính xác!</div><div class="s">${info}</div>`;
    q.timer=setTimeout(()=>{q.idx++;nextQuestion()},1100);
  }else{
    fb.className='fb no';
    fb.innerHTML=`<div class="m">Nốt đúng là ${noteName(q.note)}</div><div class="s">Nghe lại để ghi nhớ · ${info}</div><button class="primary" id="nextBtn">Câu tiếp</button>`;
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
  $('#pause').hidden=true;clearTimeout(q.timer);stopCur();orbOff();q=null;
  renderHome();show('home');
});
$('#pauseSettings').addEventListener('click',openSheet);

/* ---------- Kết quả ---------- */
function fmtTime(ms){const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}

function finish(){
  stopCur();orbOff();
  const total=q.log.length,right=q.log.filter(x=>x.ok).length;
  const acc=Math.round(right/total*100);
  const ms=performance.now()-q.t0-q.pausedTotal;
  const avgRep=(q.log.reduce((a,x)=>a+x.replays,0)/total).toFixed(1);
  const key=q.li+'-'+q.si;
  progress[key]=Math.max(progress[key]||0,acc);
  const pass=acc>=80;

  $('#rScore').innerHTML=`${right}<small>/${total}</small>`;
  $('#rVerdict').textContent=acc>=95?`${acc}% · Tai nghe rất tốt`:pass?`${acc}% · Hoàn thành chặng này`:`${acc}% · Cần luyện thêm trước khi sang chặng sau`;
  $('#rKpis').innerHTML=`<div class="kpi"><b>${total-right}</b><span>Câu sai</span></div><div class="kpi"><b>${fmtTime(ms)}</b><span>Thời gian</span></div><div class="kpi"><b>${avgRep}</b><span>Replay/câu</span></div>`;

  const weak=[];
  $('#rNotes').innerHTML=q.notes.map(n=>{
    const h=q.log.filter(x=>x.pc===n.pc),r=h.filter(x=>x.ok).length;
    const p=h.length?Math.round(r/h.length*100):0;
    if(h.length&&p<80)weak.push(n.pc);
    return `<div class="row"><span class="n">${n.label}</span><span class="c">${r}/${h.length}</span><span class="meter"><span class="${p<80?'lo':''}" style="width:${p}%"></span></span><span class="p">${h.length?p+'%':'–'}</span></div>`;
  }).join('');

  const conf={};
  q.log.filter(x=>!x.ok).forEach(x=>{const k=x.label+'>'+x.chosen;conf[k]=(conf[k]||0)+1});
  const top=Object.entries(conf).sort((a,b)=>b[1]-a[1]).slice(0,4);
  $('#rConfCard').hidden=!top.length;
  $('#rConf').innerHTML=top.map(([k,c])=>{const [a,b]=k.split('>');return `<div class="row">Nghe <b>${a}</b>, chọn <b>${b}</b><span style="margin-left:auto;color:var(--muted)">${c} lần</span></div>`}).join('');

  const l=LEVELS[q.li];
  let nextLi=q.li,nextSi=q.si+1;
  if(nextSi>=l.stages.length){nextLi++;nextSi=0}
  const hasNext=nextLi<LEVELS.length;
  const acts=[];
  const A=(id,cls,txt)=>`<button class="${cls}" id="${id}">${txt}</button>`;
  if(pass&&hasNext)acts.push(A('aNext','primary','Chặng tiếp theo'));
  acts.push(A('aAgain',pass&&hasNext?'secondary':'primary','Làm lại chặng này'));
  if(weak.length)acts.push(A('aWeak','secondary','Luyện thêm các nốt yếu: '+q.notes.filter(n=>weak.includes(n.pc)).map(n=>n.label).join(' ')));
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
  if(ib){S.instr=ib.dataset.inst;renderQuick();playNote(S.refMidi,S.instr,1.5);return}

  const st=e.target.closest('[data-hz-step]');
  if(st){
    S.refFreq=clampFreq(S.refFreq+Number(st.dataset.hzStep));
    renderQuick();
    return;
  }
  const pv=e.target.closest('[data-hz-preset]');
  if(pv){
    S.refFreq=clampFreq(pv.dataset.hzPreset);
    renderQuick();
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
    renderSettings();
    return;
  }

  const tb=e.target.closest('[data-tog]');
  if(tb){
    const key=tb.dataset.tog;
    S[key]=!S[key];
    renderSettings();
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
    renderQuick();
    return;
  }
  const hzInp=e.target.closest('[data-hz-input]');
  if(hzInp){
    S.refFreq=clampFreq(hzInp.value);
    renderQuick();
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