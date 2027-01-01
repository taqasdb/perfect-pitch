/* Màn hình chính: chế độ, level, chặng */
/* ---------- Home & Mode Switcher ---------- */
function renderModes(){
  document.querySelectorAll('#modeTabs .mbtn').forEach(b=>{
    const active=b.dataset.mode===(isChordMode(S.mode)?'chords':S.mode);
    b.classList.toggle('act',active);
    b.setAttribute('aria-selected',String(active));
  });
  $('#modeTip').textContent=MODES[S.mode].tip;
}

$('#modeTabs').addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');
  if(!b)return;
  S.mode=b.dataset.mode==='chords'?S.chordTab:b.dataset.mode;
  openLevel=0;
  saveState();
  renderModes();
  renderHome();
});

function stagesHTML(li){
  const levels=MODES[S.mode].levels;
  const l=levels[li];
  let html='<div class="stages">',lastGroup=null;
  l.stages.forEach((st,si)=>{
    const group=st.group||st.size;
    if(group!==lastGroup){
      if(lastGroup!==null)html+='</div></div>';
      const grpLabel=st.group?st.group:S.mode==='notes'
        ?(st.full?(l.chromatic?'Toàn bộ 12 nốt':'Cả âm giai'):st.size+' nốt')
        :(st.full?'Thử thách tổng hợp':`${st.size} lựa chọn`);
      html+=`<div class="grp"><div class="gl">${grpLabel}</div><div class="chips ${S.mode==='accomp'?'songs':st.group?'iv':''}">`;
      lastGroup=group;
    }
    const best=progress[st.id];
    const locked=!isUnlocked(S.mode,li,si);
    const done=best>=80;
    html+=`<button type="button" class="chip ${done?'done':''}" data-lv="${li}" data-st="${si}" ${locked?'disabled':''}>${locked?'🔒 ':''}${escapeHtml(st.chip)}${st.note?`<em>${st.note}</em>`:''}${best!=null?`<i>${best}%</i>`:''}</button>`;
  });
  return html+'</div></div></div>';
}

function renderHome(){
  renderModes();
  const levels=MODES[S.mode].levels;
  const head=isChordMode(S.mode)?chordTabsHTML()+(S.mode==='accomp'?'':weakPairsHTML(S.mode)):'';
  $('#levels').innerHTML=head+levels.map((l,li)=>{
    const done=l.stages.filter(s=>progress[s.id]>=80).length;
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
  const t=e.target.closest('[data-chordtab]');
  if(t){S.mode=S.chordTab=t.dataset.chordtab;openLevel=0;saveState();renderModes();renderHome();return}
  const d=e.target.closest('[data-drill]');
  if(d){const drill=drillStage(S.mode,d.dataset.drill);if(drill)startQuiz(-1,0,null,drill);return}
  const o=e.target.closest('[data-open]');
  if(o){const i=+o.dataset.open;openLevel=openLevel===i?-1:i;renderHome();return}
  const c=e.target.closest('.chip');
  if(c)startQuiz(+c.dataset.lv,+c.dataset.st);
});

/* ---------- Trang chính: 3 lựa chọn ---------- */
function renderStart(){
  document.querySelectorAll('[data-prog]').forEach(el=>{
    const modes=el.dataset.prog==='chords'?['chords','chordname','accomp']:[el.dataset.prog];
    const all=modes.flatMap(m=>MODES[m].levels).flatMap(l=>l.stages);
    el.textContent=`${all.filter(s=>progress[s.id]>=80).length}/${all.length}`;
  });
  const last=S.last,level=last&&MODES[last.mode]?.levels[last.li];
  const st=level?.stages[last.si];
  const btn=$('#resumeLast');
  btn.hidden=!st;
  if(st)btn.innerHTML=`<span class="pick-ico" aria-hidden="true">▶</span><span class="pick-txt"><b>Tiếp tục</b><small>${escapeHtml(`${MODES[last.mode].name} · ${level.name} · ${st.title}`)}</small></span>`;
}
function openMode(mode){
  S.mode=mode==='chords'?S.chordTab:mode;openLevel=0;saveState();renderHome();show('home');
}
function enterLibrary(){
  if(!history.state)history.pushState({lib:true},'');
}
function goStart(){
  q=null;renderStart();show('start');
}
$('#start').addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');
  if(go){enterLibrary();openMode(go.dataset.go);return}
  if(e.target.closest('#resumeLast')&&S.last){
    const {mode,li,si}=S.last;
    enterLibrary();S.mode=mode;openLevel=li;renderHome();startQuiz(li,si);
  }
});
$('#backStart').addEventListener('click',()=>{
  if(history.state)history.back();else goStart();
});
// Nút Back của điện thoại: đang làm bài thì tạm dừng, ở ngoài thì về trang chính
window.addEventListener('popstate',()=>{
  if(!$('#song').hidden){enterLibrary();leaveSong();return}
  if(!$('#quiz').hidden){
    enterLibrary();
    if($('#pause').hidden)$('#pauseBtn').click();
    return;
  }
  goStart();
});
