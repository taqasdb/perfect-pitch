/* Màn hình kết quả */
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
  if(isChordMode(q.mode))decayConfusions();
  const drill=q.drill;
  const level=drill?{stages:[drill]}:MODES[q.mode].levels[q.li];
  const survived=!q.challenge||!q.challenge.lives||q.lives>0;
  const enough=q.challenge?total>=Math.min(10,q.N)
    :(!level.locked||total>=(q.mode==='chordname'||q.mode==='accomp'?Math.min(q.items.length,q.N):q.items.length));
  const pass=survived&&enough&&acc>=80;

  if(!drill&&survived&&enough){
    const key=level.stages[q.si].id;
    progress[key]=Math.max(progress[key]||0,acc);
    saveState();
  }

  $('#rScore').innerHTML=`${right}<small>/${total}</small>`;
  $('#rVerdict').textContent=customReason
    ?`${customReason} (${acc}%)`
    :!q.challenge&&!enough?`${acc}% · Chặng này có ${q.items.length} mục, chọn nhiều câu hơn để tính đạt`
    :(acc>=95?`${acc}% · Tai nghe xuất sắc!`:drill?`${acc}% · Xong lượt luyện cặp`:pass?`${acc}% · Hoàn thành chặng này`:`${acc}% · Cần luyện thêm trước khi sang chặng sau`);

  const thirdKpi=q.challenge
    ?`<div class="kpi"><b>${q.bestStreak}</b><span>Chuỗi cao nhất</span></div>`
    :`<div class="kpi"><b>${avgRep}</b><span>Replay/câu</span></div>`;
  $('#rKpis').innerHTML=`<div class="kpi"><b>${total-right}</b><span>${q.accomp?.prog?'Hợp âm sai':'Câu sai'}</span></div><div class="kpi"><b>${fmtTime(ms)}</b><span>Thời gian</span></div>${thirdKpi}`;

  const titleMap={notes:'Độ chính xác theo từng nốt',intervals:'Độ chính xác theo từng quãng',chords:'Độ chính xác theo hợp âm',chordname:'Độ chính xác theo hợp âm',accomp:'Độ chính xác theo bậc',scales:'Độ chính xác theo âm giai',challenge:'Độ chính xác từng nốt'};
  $('#rBreakdownTitle').textContent=titleMap[q.mode];

  const weak=[];
  $('#rNotes').innerHTML=q.items.map(it=>{
    const h=q.log.filter(x=>x.id===it.id),r=h.filter(x=>x.ok).length;
    const p=h.length?Math.round(r/h.length*100):0;
    if(h.length&&p<80)weak.push(it.id);
    return `<div class="row"><span class="n" title="${escapeHtml(it.label)}">${escapeHtml(it.label)}</span><span class="c">${r}/${h.length}</span><span class="meter"><span class="${p<80?'lo':''}" style="width:${p}%"></span></span><span class="p">${h.length?p+'%':'–'}</span></div>`;
  }).join('');

  if(q.mode==='chordname'){
    const part=(key,text)=>{
      const answered=q.log.filter(x=>x[key]!=null),r=answered.filter(x=>x[key]).length;
      const p=answered.length?Math.round(r/answered.length*100):0;
      return `<div class="row"><span class="n">${text}</span><span class="c">${r}/${answered.length}</span><span class="meter"><span class="${p<80?'lo':''}" style="width:${p}%"></span></span><span class="p">${p}%</span></div>`;
    };
    const asked=[...$('#rNotes').children].filter(row=>!row.querySelector('.c').textContent.endsWith('/0'));
    $('#rNotes').innerHTML=part('rootOk','Nốt gốc')+part('qualOk','Loại')+'<hr>'+asked.map(row=>row.outerHTML).join('');
  }

  // Bài tổng hợp có bậc chưa được hỏi tới thì không liệt kê
  if(q.mode==='accomp')[...$('#rNotes').children].forEach(row=>{if(row.querySelector('.c').textContent.endsWith('/0'))row.remove()});

  const mistakes={};
  q.log.filter(x=>!x.ok).forEach(x=>{const k=x.label+CONF_SEP+x.chosen;mistakes[k]=(mistakes[k]||0)+1});
  const top=Object.entries(mistakes).sort((a,b)=>b[1]-a[1]).slice(0,4);
  $('#rConfCard').hidden=!top.length;
  $('#rConf').innerHTML=top.map(([k,c])=>{const [a,b]=k.split(CONF_SEP);return `<div class="row">Nghe <b>${escapeHtml(a)}</b>, chọn <b>${escapeHtml(b)}</b><span style="margin-left:auto;color:var(--muted)">${c} lần</span></div>`}).join('');

  const levels=MODES[q.mode].levels;
  let nextLi=q.li,nextSi=q.si+1;
  if(nextSi>=level.stages.length){nextLi++;nextSi=0}
  const hasNext=!drill&&nextLi<levels.length;
  const acts=[];
  const A=(id,cls,txt)=>`<button type="button" class="${cls}" id="${id}">${escapeHtml(txt)}</button>`;
  if(pass&&hasNext)acts.push(A('aNext','primary','Chặng tiếp theo'));
  acts.push(A('aAgain',pass&&hasNext?'secondary':'primary','Làm lại chặng này'));
  const weakNames=q.items.filter(it=>weak.includes(it.id)).map(it=>it.label);
  if(weak.length)acts.push(A('aWeak','secondary','Luyện thêm mục yếu: '+weakNames.slice(0,6).join(', ')+(weakNames.length>6?' …':'')));
  acts.push(A('aHome','secondary','Về danh sách'));
  $('#rActions').innerHTML=acts.join('');
  const li=q.li,si=q.si;
  const on=(id,fn)=>{const e=$('#'+id);if(e)e.addEventListener('click',fn)};
  on('aNext',()=>{openLevel=nextLi;startQuiz(nextLi,nextSi)});
  on('aAgain',()=>startQuiz(li,si,null,drill));
  on('aWeak',()=>startQuiz(li,si,weak,drill));
  on('aHome',()=>{openLevel=drill?0:li;q=null;renderHome();show('home')});
  show('result');
}
