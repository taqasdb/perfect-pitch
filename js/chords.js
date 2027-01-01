/* Hợp âm: tab con, trả lời hai bước, nghe so sánh, cặp hay nhầm */
const isChordMode=mode=>mode==='chords'||mode==='chordname'||mode==='accomp';

function chordTabsHTML(){
  const tab=(id,text)=>`<button type="button" role="tab" data-chordtab="${id}" aria-selected="${S.mode===id}" class="${S.mode===id?'act':''}">${text}</button>`;
  return `<div class="seg subtabs" role="tablist">${tab('chords','Màu hợp âm')}${tab('chordname','Tên hợp âm')}${tab('accomp','Đệm hát')}</div>`;
}

const pairKey=(type,a,b)=>`${type}:${[String(a),String(b)].sort().join('|')}`;
function noteConfusion(type,truth,pick){
  (q.asked[type]||(q.asked[type]=new Set())).add(String(truth));
  if(truth===pick)return;
  const store=conf[q.mode]||(conf[q.mode]={});
  const k=pairKey(type,truth,pick);
  store[k]=Math.min(3,(store[k]||0)+1);
  q.missed.add(k);
}
function recordConfusion(pick){
  if(q.mode==='chords'){
    noteConfusion(q.item.inv!=null?'p':'q',q.item.id,pick.id);
  }else if(q.mode==='chordname'){
    noteConfusion('r',q.item.pc,pick.pc);
    noteConfusion('q',q.item.quality,pick.quality);
  }else if(q.mode==='accomp'){
    noteConfusion('d',q.item.id,pick.id);
  }else return;
  saveState();
}
function decayConfusions(){
  const store=conf[q.mode];
  if(!store)return;
  Object.keys(store).forEach(k=>{
    const [type,pair]=k.split(':'),asked=q.asked[type];
    if(q.missed.has(k)||!asked||!pair.split('|').every(x=>asked.has(x)))return;
    if(--store[k]<=0)delete store[k];
  });
  saveState();
}
const uniq=list=>[...new Set(list)];
function drillStage(mode,key){
  const [type,pair]=key.split(':'),[a,b]=pair.split('|');
  let items,extra={};
  if(mode==='accomp'){
    if(a[0]!==b[0])return null;
    const k=a[0]==='m'?minorKey('A'):majorKey('C');
    items=[a,b].map(id=>degItem(id,k));extra.keys=[k];
  }else if(mode==='chords'){
    if(type==='p'){items=POSITIONS.filter(x=>x.id===a||x.id===b);extra.qualities=['Maj','Min']}
    else items=chPick([a,b]);
  }else if(type==='r'){
    items=chordGrid([+a,+b],['Maj','Min']);
  }else{
    items=chordGrid([0,5,7],[a,b]);
  }
  if(items.length<2||items.some(x=>!x))return null;
  const names=type==='d'?items.map(x=>x.alt)
    :type==='r'?[SHARP[a],SHARP[b]]
    :type==='p'?items.map(x=>x.label)
    :[a,b].map(id=>ALL_CHORDS.find(x=>x.id===id).label);
  return{id:null,key,title:`Luyện cặp: ${names.join(' · ')}`,chip:names.join(' / '),items,...extra};
}
function weakPairsHTML(mode){
  const top=Object.entries(conf[mode]||{}).sort((a,b)=>b[1]-a[1])
    .map(([k])=>drillStage(mode,k)).filter(Boolean).slice(0,3);
  if(!top.length)return '';
  return `<div class="card weakpairs"><h2>Cặp hay nhầm</h2><div class="chips">${top.map(st=>
    `<button type="button" class="chip" data-drill="${st.key}">${escapeHtml(st.chip)}</button>`).join('')}</div></div>`;
}

function renderNameGrid(){
  const roots=uniq(q.items.map(x=>x.pc)).sort((a,b)=>a-b);
  const quals=uniq(q.items.map(x=>x.quality));
  if(S.shuffle){shuffle(roots);shuffle(quals)}
  q.sel={pc:null,quality:quals.length===1?quals[0]:null};
  const cols=n=>n>6&&n<=8?4:Math.min(n,6);
  const rootBtn=pc=>{
    const names=uniq(q.items.filter(x=>x.pc===pc).map(x=>rootName(pc,x.quality)));
    const other=SHARP[pc]!==FLAT[pc]?`<small>${names[0]===SHARP[pc]?FLAT[pc]:SHARP[pc]}</small>`:'';
    return `<button type="button" class="nb" data-pc="${pc}">${names[0]}${other}</button>`;
  };
  const qualBtn=id=>`<button type="button" class="nb txt-sm ${q.sel.quality===id?'picked':''}" data-q="${id}">${QUALITY_NAMES[id].label}<small>${QUALITY_NAMES[id].alt}</small></button>`;
  $('#grid').style.gridTemplateColumns='1fr';
  $('#grid').innerHTML=
    `<div class="gl">Nốt gốc</div><div class="sub-grid" style="grid-template-columns:repeat(${cols(roots.length)},1fr)">${roots.map(rootBtn).join('')}</div>`+
    `<div class="gl">Loại hợp âm</div><div class="sub-grid" style="grid-template-columns:repeat(${Math.min(quals.length,3)},1fr)">${quals.map(qualBtn).join('')}</div>`;
}
function pickNamePart(btn){
  const isRoot=btn.dataset.pc!=null;
  if(isRoot)q.sel.pc=+btn.dataset.pc;else q.sel.quality=btn.dataset.q;
  btn.parentElement.querySelectorAll('.nb').forEach(b=>b.classList.toggle('picked',b===btn));
  if(q.sel.pc!=null&&q.sel.quality!=null)submitAnswer(namedChord(q.sel.pc,q.sel.quality));
}
function markNameGrid(pick){
  document.querySelectorAll('#grid .nb').forEach(b=>{
    const isRoot=b.dataset.pc!=null;
    const val=isRoot?+b.dataset.pc:b.dataset.q;
    const right=isRoot?q.item.pc:q.item.quality;
    const chosen=pick&&(isRoot?pick.pc:pick.quality);
    b.classList.remove('picked');
    if(val===right)b.classList.add('ok');
    else if(val===chosen)b.classList.add('no');
    else b.classList.add('dim');
  });
}

function playChord(midis,style){
  const ms=playSequence(chordEvents(midis,style,S.noteDur),q.instr||S.instr);
  orbOn(ms);
}
function pickedMidis(pick){
  const c=q.chord;
  const quality=pick.inv!=null?c.quality:pick.quality||pick.id;
  const inv=pick.inv!=null?pick.inv:c.inv;
  const chord=ALL_CHORDS.find(x=>x.id===quality);
  const v=voiceChord(chord.intervals,inv);
  const rootPc=q.mode==='chordname'?pick.pc:c.rootPc;
  const bass=nearestMidi((rootPc+v.bass)%12,c.bass);
  return v.offsets.map(o=>bass+o);
}
function addCompare(fb,pick){
  const box=document.createElement('div');
  box.className='compare';
  [['Đúng',q.item,q.chord.midis],['Bạn chọn',pick,pickedMidis(pick)]].forEach(([who,it,midis])=>{
    const b=document.createElement('button');
    b.type='button';b.className='ghost';
    b.textContent=`▶ ${who}: ${it.label}`;
    b.addEventListener('click',()=>playChord(midis,S.chordPlay));
    box.appendChild(b);
  });
  fb.insertBefore(box,fb.querySelector('#nextBtn'));
}
$('#arpBtn').addEventListener('click',()=>{
  if(!q||!(q.chord||q.accomp))return;
  if(!q.locked)q.replays++;
  if(q.accomp)playAccomp(q.accomp.chords,'arp');
  else playChord(q.chord.midis,'arp');
});
