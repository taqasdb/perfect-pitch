/* Tạo bộ câu hỏi và chuỗi âm thanh cho từng câu */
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

function voiceChord(intervals,inv){
  const v=intervals.map((x,i)=>i<inv?x+12:x).sort((a,b)=>a-b);
  return{bass:v[0]%12,offsets:v.map(x=>x-v[0])};
}

function pickBass(span,pc,useRandomOct,lo,hi){
  const any=a=>a[Math.floor(Math.random()*a.length)];
  const all=getValidRootsForSpan(span,lo,hi);
  if(pc==null)pc=all.length?any([...new Set(all.map(m=>m%12))]):lo%12;
  const list=all.filter(m=>m%12===pc);
  if(!list.length)return lo+(((pc-lo)%12)+12)%12;
  if(useRandomOct)return any(list);
  return list.reduce((best,m)=>Math.abs(m-65.5)<Math.abs(best-65.5)?m:best);
}

function nearestMidi(pc,anchor){
  return anchor+((((pc-anchor)%12)+18)%12)-6;
}

function chordEvents(midis,style,noteDur){
  const gainScale=Math.min(0.95,1.6/Math.sqrt(midis.length));
  if(style==='harm')return midis.map(midi=>({midi,offset:0,dur:noteDur,gain:gainScale}));
  if(style==='arp'){
    const gap=0.24;
    return midis.map((midi,i)=>({midi,offset:i*gap,dur:Math.max(0.6,noteDur-i*gap),gain:0.95}));
  }
  const gap=0.18,arpEnd=midis.length*gap+0.15;
  return [
    ...midis.map((midi,i)=>({midi,offset:i*gap,dur:0.55,gain:0.9})),
    ...midis.map(midi=>({midi,offset:arpEnd,dur:Math.max(0.8,noteDur-arpEnd),gain:gainScale}))
  ];
}

function buildChordQuestion(item,useRandomOct,stage){
  const isPos=item.inv!=null;
  const qualityId=isPos?stage.qualities[Math.floor(Math.random()*stage.qualities.length)]:item.quality||item.id;
  const chord=ALL_CHORDS.find(x=>x.id===qualityId);
  const inv=isPos?item.inv:stage&&stage.randomInv?Math.floor(Math.random()*3):0;
  const v=voiceChord(chord.intervals,inv);
  const wanted=item.pc==null?null:(item.pc+v.bass)%12;
  const bass=pickBass(Math.max(...v.offsets),wanted,useRandomOct,S.minMidi,S.maxMidi);
  const rootPc=(((bass-v.bass)%12)+12)%12;
  const midis=v.offsets.map(o=>bass+o);
  const rootMidi=bass-v.bass;
  const spelled=spellNotes(rootMidi,chord.intervals,chord.steps,rootName(rootPc,qualityId).includes('♭'),true);
  const names=[...spelled.slice(inv),...spelled.slice(0,inv)];
  const invNote=inv?` · Đảo ${inv}`:'';
  const info=`Gốc ${spelled[0].replace(/-?\d+$/,'')} · [${names.join(' – ')}]${invNote}`;
  return{
    rootMidi:bass,
    events:chordEvents(midis,S.chordPlay,S.noteDur),
    info,
    chord:{rootPc,quality:qualityId,inv,bass,midis}
  };
}

function buildQuestionAudio(mode,item,useRandomOct,stage=null,dir=null,natural=false){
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

  if(mode==='accomp')return buildAccompQuestion(item,stage);
  if(mode==='chords'||mode==='chordname')return buildChordQuestion(item,useRandomOct,stage);

  const maxIv=Math.max(...item.intervals);
  let validRoots=getValidRootsForSpan(maxIv,lo,hi);

  if(natural){
    const white=[0,2,4,5,7,9,11];
    const only=validRoots.filter(r=>item.intervals.every(iv=>white.includes((r+iv)%12)));
    if(only.length)validRoots=only;
  }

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
  const spell=steps=>spellNotes(rootMidi,item.intervals,steps,false);
  let names=spell(item.steps);
  // Tam cung: chọn cách viết ít dấu hóa hơn (4 tăng hoặc 5 giảm)
  if(item.id==='TT'){
    const alt=spell([0,4]);
    const marks=a=>(a.join('').match(/[♯♭]|𝄫|𝄪/gu)||[]).length;
    if(marks(alt)<marks(names))names=alt;
  }
  const way=mode!=='intervals'?null:dir==='mix'?['asc','desc','harm'][Math.floor(Math.random()*3)]:dir||'asc';
  const noteNames=item.id==='P1'?names.join(' – '):way==='desc'?[...names].reverse().join(' ↓ '):names.join(way==='asc'?' ↑ ':' – ');
  const info=`Gốc ${names[0]} (${freqOf(rootMidi).toFixed(1)} Hz) · [${noteNames}] · ngân ${noteDur}s`;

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
  if(way){
    const order=way==='desc'?[...midis].reverse():midis;
    const gap=way==='harm'?0:0.75;
    order.forEach((m,idx)=>events.push({
      midi:m,
      offset:idx*gap,
      // Nốt đầu tắt trước khi nốt sau vang để nghe rõ hướng đi
      dur:gap&&idx===0?gap-0.05:noteDur,
      gain:way==='harm'?gainScale:0.95
    }));
  }
  return{rootMidi,events,info};
}
