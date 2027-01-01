/* Đệm hát: định giọng, đoán bậc, vòng 4 hợp âm */
const NOTE_PC={C:0,G:7,D:2,A:9,E:4,F:5};
const majorKey=name=>({id:name,pc:NOTE_PC[name],minor:false});
const minorKey=name=>({id:name+'m',pc:NOTE_PC[name],minor:true});

// Bậc: [nửa cung tính từ chủ âm, loại]. "M." giọng trưởng, "m." giọng thứ
const DEGREES={
  'M.I':[0,'Maj'],'M.ii':[2,'Min'],'M.iii':[4,'Min'],'M.IV':[5,'Maj'],'M.V':[7,'Maj'],'M.vi':[9,'Min'],
  'm.i':[0,'Min'],'m.III':[3,'Maj'],'m.iv':[5,'Min'],'m.V':[7,'Maj'],'m.VI':[8,'Maj'],'m.VII':[10,'Maj']
};
const degName=id=>id.slice(2);
const degPc=(id,key)=>(key.pc+DEGREES[id][0])%12;
function degChord(id,key){
  const pc=degPc(id,key),quality=DEGREES[id][1];
  const flat=['F','Dm'].includes(key.id);
  return (flat?FLAT:SHARP)[pc]+QUALITY_NAMES[quality].suffix;
}
const degItem=(id,key,label=degName(id))=>({id,label,alt:key?degChord(id,key):'',intervals:[0]});
const degList=(mode,text)=>text.split(' ').map(d=>`${mode}.${d}`);
const progList=(mode,text)=>text.split(',').map(s=>{
  const degs=degList(mode,s.trim().replace(/-/g,' '));
  return{id:degs.join('>'),degs,mode};
});

/* ---------- 13 bài ---------- */
function singleLesson(n,key,degrees,chip){
  const ids=degList(key.minor?'m':'M',degrees),names=ids.map(id=>degChord(id,key));
  return{id:`accomp:${n}`,size:ids.length,keys:[key],items:ids.map(id=>degItem(id,key)),
    group:`Giọng ${key.id}`,chip:`Bài ${n}`,note:chip||names.join(' · '),
    title:`Bài ${n} · Giọng ${key.id}: ${names.join(', ')}`};
}
function progLesson(n,title,keys,progressions){
  const ids=[...new Set(progressions.flatMap(p=>p.degs))];
  const both=new Set(keys.map(k=>k.minor)).size>1;
  const order=Object.keys(DEGREES);
  ids.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  return{id:`accomp:${n}`,size:ids.length,keys,progressions,
    items:ids.map(id=>degItem(id,null,both&&id[0]==='m'?`${degName(id)} (m)`:degName(id))),
    group:'Nghe 4 hợp âm',chip:`Bài ${n}`,note:title,title:`Bài ${n} · ${title}`};
}

const PROG_PRIMARY=progList('M','I-IV-V-I, I-V-IV-I, I-IV-I-V, I-V-I-IV, I-I-IV-V, I-IV-V-IV, IV-V-I-I, I-V-IV-V');
const PROG_POP=progList('M','I-V-vi-IV, I-vi-IV-V, vi-IV-I-V, I-IV-vi-V, I-vi-ii-V, I-iii-IV-V, vi-ii-V-I, IV-V-iii-vi');
const PROG_MINOR=progList('m','i-iv-V-i, i-VI-III-VII, i-VII-VI-V, i-iv-VII-III, i-VI-VII-i, i-III-VII-iv, VI-VII-i-i, i-iv-i-V');

const ACCOMP_LEVELS=[
  {name:'Ba hợp âm chính',scaleText:'I · IV · V',stages:[
    singleLesson(1,majorKey('C'),'I V'),
    singleLesson(2,majorKey('C'),'I IV V'),
    singleLesson(3,majorKey('G'),'I IV V')
  ]},
  {name:'Thêm bậc vi',scaleText:'I · IV · V · vi',stages:[
    singleLesson(4,majorKey('C'),'I IV V vi'),
    singleLesson(5,majorKey('G'),'I IV V vi')
  ]},
  {name:'Thêm bậc ii, iii',scaleText:'I · ii · iii · IV · V · vi',stages:[
    singleLesson(6,majorKey('C'),'I ii IV V vi'),
    singleLesson(7,majorKey('C'),'I ii iii IV V vi','Đủ 6 bậc')
  ]},
  {name:'Giọng thứ',scaleText:'i · III · iv · V · VI · VII',stages:[
    singleLesson(8,minorKey('A'),'i iv V'),
    singleLesson(9,minorKey('A'),'i III iv V VI VII','Đủ 6 bậc')
  ]},
  {name:'Vòng 4 hợp âm',scaleText:'Nghe cả vòng, điền 4 ô',stages:[
    progLesson(10,'Vòng I · IV · V',[majorKey('C')],PROG_PRIMARY),
    progLesson(11,'Vòng pop có vi',[majorKey('C')],PROG_POP),
    progLesson(12,'Vòng giọng thứ',[minorKey('A')],PROG_MINOR),
    progLesson(13,'Tổng hợp, đổi giọng',
      [...['C','G','D','A','E','F'].map(majorKey),...['A','E','D'].map(minorKey)],
      [...PROG_PRIMARY,...PROG_POP,...PROG_MINOR])
  ]}
];
ACCOMP_LEVELS.forEach((l,i)=>{l.locked=true;l.id=['primary','add-vi','add-ii-iii','minor','progressions'][i]});

MODES.accomp={
  name:'Đệm hát',
  tip:'Nghe câu định giọng, rồi đoán bậc của hợp âm. Bài 10–13 nghe cả vòng và điền 4 ô. Đạt 80% để mở bài sau.',
  hint:'Nghe và chọn bậc hợp âm',
  levels:ACCOMP_LEVELS
};

/* ---------- Xếp bè: bass ở nốt gốc, 3 bè trên đi gần nhau ---------- */
function voiceDegree(id,key,prevCentre){
  const [,quality]=DEGREES[id],pc=degPc(id,key);
  const triad=ALL_CHORDS.find(x=>x.id===quality).intervals;
  let upper=null,best=Infinity;
  for(let inv=0;inv<3;inv++){
    const v=voiceChord(triad,inv);
    for(const octave of [48,60,72]){
      const midis=v.offsets.map(o=>octave+(pc+v.bass)%12+o);
      const dist=Math.abs((midis[0]+midis[1]+midis[2])/3-prevCentre);
      if(dist<best){best=dist;upper=midis}
    }
  }
  const bass=45+(((pc-45)%12)+12)%12;
  return{bass,midis:[bass,...upper],centre:(upper[0]+upper[1]+upper[2])/3};
}
function voiceSequence(ids,key){
  let centre=64;
  return ids.map(id=>{
    if(!id)return null;
    const v=voiceDegree(id,key,centre);
    // Kéo nhẹ về âm khu giữa để vòng dài không trôi lên hoặc xuống
    centre=(v.centre+64)/2;
    return v.midis;
  });
}

function sequenceEvents(chords,style,step,lastDur){
  const events=[];
  let at=0;
  chords.forEach((midis,i)=>{
    const dur=i===chords.length-1?lastDur:step;
    if(midis){
      const gap=style==='arp'?Math.min(.22,dur/5):0;
      midis.forEach((midi,k)=>events.push({midi,offset:at+k*gap,dur:Math.max(.4,dur-k*gap-.05),gain:.75}));
    }
    at+=style==='arp'?Math.max(step,1.1):step;
  });
  return events;
}

const cadenceDegrees=key=>degList(key.minor?'m':'M',key.minor?'i iv V i':'I IV V I');
const cadenceEvents=key=>sequenceEvents(voiceSequence(cadenceDegrees(key),key),'harm',.6,1.1);

function buildAccompQuestion(item,stage){
  const prog=item.degs||null;
  // Giọng phải cùng loại trưởng/thứ với câu hỏi
  const chosenKey=pickKey(stage,prog?item.mode:item.id[0]);
  const ids=prog||[item.id];
  const chords=voiceSequence(ids,chosenKey);
  const dur=Math.min(S.noteDur,3);
  return{
    events:prog?sequenceEvents(chords,'harm',1.2,Math.max(1.6,dur)):sequenceEvents(chords,'harm',dur,dur),
    intro:cadenceEvents(chosenKey),
    info:`Giọng ${chosenKey.id} · ${ids.map(id=>degChord(id,chosenKey)).join(' – ')}`,
    accomp:{key:chosenKey,ids,chords,prog:Boolean(prog)}
  };
}
function pickKey(stage,mode){
  const keys=stage.keys.filter(k=>k.minor===(mode==='m'));
  return keys[Math.floor(Math.random()*keys.length)];
}

/* ---------- Lưới đáp án ---------- */
function renderAccompGrid(){
  const {key,prog}=q.accomp;
  const minor=key.minor?'m':'M';
  q.options=q.items.filter(it=>it.id[0]===minor).map(it=>degItem(it.id,key));
  const buttons=q.options.map((it,i)=>
    `<button type="button" class="nb txt-sm" data-i="${i}">${it.label}<small>${it.alt}</small></button>`).join('');
  const cols=q.options.length<=3?q.options.length:q.options.length===4?2:3;
  if(!prog){
    $('#grid').style.gridTemplateColumns=`repeat(${cols},1fr)`;
    $('#grid').innerHTML=buttons;
    return;
  }
  q.slots=[null,null,null,null];
  $('#grid').style.gridTemplateColumns='1fr';
  $('#grid').innerHTML=
    `<div class="slots">${q.slots.map((_,i)=>`<button type="button" class="slot" data-slot="${i}">${i+1}</button>`).join('')}</div>`+
    `<div class="sub-grid" style="grid-template-columns:repeat(${cols},1fr)">${buttons}</div>`+
    `<button type="button" class="primary" id="checkBtn" disabled>Kiểm tra</button>`;
}

function paintSlots(){
  document.querySelectorAll('#grid .slot').forEach((el,i)=>{
    const id=q.slots[i];
    el.textContent=id?degName(id):i+1;
    el.classList.toggle('filled',Boolean(id));
  });
  $('#checkBtn').disabled=q.slots.includes(null);
}

function clickAccompGrid(target){
  if(target.closest('#checkBtn'))return submitProgression(false);
  const slot=target.closest('.slot');
  if(slot){q.slots[+slot.dataset.slot]=null;return paintSlots()}
  const b=target.closest('.nb');
  if(!b)return;
  const empty=q.slots.indexOf(null);
  if(empty<0)return;
  q.slots[empty]=q.options[+b.dataset.i].id;
  paintSlots();
}

function eraseSlot(){
  if(!q||q.locked||!q.accomp?.prog)return;
  for(let i=3;i>=0;i--)if(q.slots[i]){q.slots[i]=null;return paintSlots()}
}

function submitProgression(timeout){
  if(!q||q.locked)return;
  q.locked=true;
  stopQuestionTimer();
  syncDrainVisual(0,false);
  stopCur();orbOff();
  const {key,ids}=q.accomp;
  const right=ids.filter((id,i)=>q.slots[i]===id).length;
  ids.forEach((id,i)=>{
    const pick=q.slots[i];
    const label=q.items.find(x=>x.id===id).label;
    q.log.push({id,label,chosen:pick?degName(pick):(timeout?'Hết giờ':'–'),ok:pick===id,replays:q.replays});
    if(pick)noteConfusion('d',id,pick);
  });
  saveState();
  updateProgress();
  const next=()=>{q.idx++;nextQuestion()};
  if(q.hard){q.timer=setTimeout(next,420);return}

  document.querySelectorAll('#grid .slot').forEach((el,i)=>{
    el.textContent=degName(ids[i]);
    el.classList.add(q.slots[i]===ids[i]?'ok':'no');
  });
  $('#checkBtn').hidden=true;
  $('#grid .sub-grid').hidden=true;
  $('#hint').hidden=true;
  const fb=$('#fb'),all=right===ids.length;
  fb.className=all?'fb ok':'fb no';
  fb.innerHTML=`<div class="m">${all?'Chính xác!':`Đúng ${right}/4 hợp âm`}</div><div class="s">${escapeHtml(q.info)}</div>`+
    (all?'':`<button type="button" class="primary" id="nextBtn">Câu tiếp</button>`);
  if(all){q.timer=setTimeout(next,1600);return}
  $('#nextBtn').addEventListener('click',()=>{clearTimeout(q.timer);next()});
  const picked=q.slots.slice();
  compareButtons(fb,[
    ['▶ Đúng',()=>playAccomp(q.accomp.chords)],
    ...(picked.some(Boolean)?[['▶ Bạn chọn',()=>playAccomp(voiceSequence(picked,key))]]:[])
  ]);
}

/* ---------- Phát lại ---------- */
function playAccomp(chords,style='harm'){
  const ms=playSequence(sequenceEvents(chords,style,1.2,1.8),q.instr||S.instr);
  orbOn(ms);
}
function compareButtons(fb,list){
  const box=document.createElement('div');
  box.className='compare';
  list.forEach(([text,fn])=>{
    const b=document.createElement('button');
    b.type='button';b.className='ghost';b.textContent=text;
    b.addEventListener('click',fn);
    box.appendChild(b);
  });
  fb.insertBefore(box,fb.querySelector('#nextBtn'));
}
function compareDegree(fb,pick){
  const {key,chords}=q.accomp;
  compareButtons(fb,[
    [`▶ Đúng: ${q.item.label}`,()=>playAccomp(chords)],
    [`▶ Bạn chọn: ${pick.label}`,()=>playAccomp(voiceSequence([pick.id],key))]
  ]);
}

$('#cadBtn').addEventListener('click',()=>{
  if(!q||!q.accomp)return;
  orbOn(playSequence(cadenceEvents(q.accomp.key),q.instr||S.instr));
});
