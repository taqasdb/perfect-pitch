const SHARP=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const FLAT =['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const LET={C:0,D:2,E:4,F:5,G:7,A:9,B:11};

function N(s){
  let pc=LET[s[0]];
  if(s[1]==='♯')pc++;
  if(s[1]==='♭')pc--;
  return{label:s,alt:'',pc:(pc+12)%12};
}

function midiToName(midi){
  const pc=((midi%12)+12)%12;
  const oct=Math.floor(midi/12)-1;
  return SHARP[pc]+oct;
}

function standard12TET(midi){
  return 440*Math.pow(2,(midi-69)/12);
}

function notesInRange(minMidi,maxMidi){
  const lo=Math.min(minMidi,maxMidi);
  const hi=Math.max(minMidi,maxMidi);
  const out=[];
  for(let m=lo;m<=hi;m++){
    const pc=((m%12)+12)%12;
    out.push({midi:m,name:midiToName(m),label:SHARP[pc],pc});
  }
  return out;
}

/* =================== CHẾ ĐỘ 1: NỐT ĐƠN =================== */
const NOTE_LEVELS=[
 {name:'C Major',n:'C D E F G A B'},
 {name:'A Minor',n:'A B C D E F G'},
 {name:'G Major',n:'G A B C D E F♯'},
 {name:'E Minor',n:'E F♯ G A B C D'},
 {name:'D Major',n:'D E F♯ G A B C♯'},
 {name:'B Minor',n:'B C♯ D E F♯ G A'},
 {name:'F Major',n:'F G A B♭ C D E'},
 {name:'D Minor',n:'D E F G A B♭ C'},
 {name:'G Minor',n:'G A B♭ C D E♭ F'},
 {name:'Chromatic',chromatic:true}
].map(l=>{
  if(l.chromatic){
    l.notes=SHARP.map((s,i)=>({label:s,alt:s.includes('♯')?FLAT[i]:'',pc:i}));
    l.scaleText='Toàn bộ 12 nốt';
  }else{
    l.notes=l.n.split(' ').map(N);
    l.scaleText=l.n.split(' ').join(' – ');
  }
  const n=l.notes.length;
  const sizes=l.chromatic?[3,4,6,8,10,12]:Array.from({length:n-2},(_,i)=>i+3);
  const step=l.chromatic?2:1;
  l.stages=[];
  sizes.forEach(size=>{
    for(let s=0;s+size<=n;s+=step){
      l.stages.push({
        size,full:size===n,
        title:size===n?(l.chromatic?'Toàn bộ 12 nốt':'Cả âm giai'):`${size} nốt: ${l.notes.slice(s,s+size).map(x=>x.label).join(' ')}`,
        chip:size===n?(l.chromatic?'12 nốt':'Cả âm giai'):l.notes.slice(s,s+size).map(x=>x.label).join(' '),
        items:l.notes.slice(s,s+size).map(x=>({...x,id:x.label,intervals:[0]}))
      });
    }
  });
  return l;
});

/* =================== KÝ ÂM THEO BẬC =================== */
const LETTERS='CDEFGAB';
const ACC={'-2':'𝄫','-1':'♭','0':'','1':'♯','2':'𝄪'};

// Đặt tên chuỗi nốt: số nửa cung quyết định cao độ, số bậc (steps) quyết định chữ cái.
function spellNotes(rootMidi,semis,steps,preferFlat,strict){
  const pc=((rootMidi%12)+12)%12;
  const both=preferFlat?[FLAT[pc],SHARP[pc]]:[SHARP[pc],FLAT[pc]];
  const roots=strict?both.slice(0,1):both;
  let best=null;
  for(const name of roots){
    let cost=0;
    const out=semis.map((semi,i)=>{
      const letter=LETTERS[(LETTERS.indexOf(name[0])+steps[i])%7];
      const midi=rootMidi+semi;
      let acc=((((midi%12)+12)%12)-LET[letter]+12)%12;
      if(acc>6)acc-=12;
      cost+=acc*acc;
      return letter+(ACC[acc]??'?')+(Math.floor((midi-acc)/12)-1);
    });
    if(!best||cost<best.cost)best={cost,out};
  }
  return best.out;
}

/* =================== CHẾ ĐỘ 2: QUÃNG (INTERVALS) =================== */
// steps = khoảng cách chữ cái; tam cung được viết là 4 tăng hoặc 5 giảm
const ALL_INTERVALS=[
  ['P1','Đồng âm',0,0],['m2','2 thứ',1,1],['M2','2 trưởng',2,1],['m3','3 thứ',3,2],
  ['M3','3 trưởng',4,2],['P4','4 đúng',5,3],['TT','Tam cung',6,3],['P5','5 đúng',7,4],
  ['m6','6 thứ',8,5],['M6','6 trưởng',9,5],['m7','7 thứ',10,6],['M7','7 trưởng',11,6],
  ['P8','8 đúng',12,7]
].map(([id,alt,semi,step])=>({id,label:id,alt,intervals:[0,semi],steps:[0,step]}));
const ivPick=ids=>ids.map(id=>ALL_INTERVALS.find(x=>x.id===id));

const IV_DIRS={
  asc:{chip:'↑ Đi lên',title:'Đi lên'},
  desc:{chip:'↓ Đi xuống',title:'Đi xuống'},
  harm:{chip:'Cùng lúc',title:'Vang cùng lúc'},
  mix:{chip:'Trộn',title:'Trộn 3 kiểu'}
};

// Một chặng: hướng phát + nốt tự nhiên (phím trắng) hay đủ 12 nốt
function ivStage(levelId,prefix,dir,natural,items,group){
  const notes=natural?'Tự nhiên':'12 nốt';
  return{
    id:`intervals:${levelId}:${prefix}${dir}`,dir,natural,items,group,size:items.length,
    chip:IV_DIRS[dir].chip,note:notes,
    title:`${group} · ${IV_DIRS[dir].title} · ${notes}`
  };
}

// Mỗi level cộng dồn thêm quãng, theo độ phức tạp của tỉ số bồi âm.
// pair: luyện riêng các quãng mới trước khi gộp. pairNatural: 3 chặng riêng có dùng nốt tự nhiên không.
let ivPool=[];
const INTERVAL_LEVELS=[
  {id:'octave', name:'Đồng âm & Quãng 8', add:['P1','P8']},
  {id:'fifth',  name:'Thêm 5 đúng',       add:['P5']},
  {id:'fourth', name:'Thêm 4 đúng',       add:['P4']},
  {id:'thirds', name:'Quãng 3',           add:['m3','M3'], pair:'3 thứ · 3 trưởng'},
  {id:'sixths', name:'Quãng 6',           add:['m6','M6'], pair:'6 thứ · 6 trưởng'},
  // m2 chỉ có E–F và B–C trên nốt tự nhiên nên chuyển sang 12 nốt sớm
  {id:'seconds',name:'Quãng 2',           add:['m2','M2'], pair:'2 thứ · 2 trưởng', pairNatural:[true,false,false]},
  {id:'seventh',name:'Quãng 7 & tam cung',add:['m7','M7','TT'], pair:'7 thứ · 7 trưởng · tam cung'},
  {id:'all',    name:'Tổng hợp 13 quãng', add:[]}
].map(l=>{
  ivPool=ivPool.concat(l.add);
  const items=ALL_INTERVALS.filter(x=>ivPool.includes(x.id));
  const merged=`Gộp ${items.length} quãng`;
  const dirs=['asc','desc','harm'];
  let stages;
  if(l.pair){
    const own=ALL_INTERVALS.filter(x=>l.add.includes(x.id));
    const group=`Riêng: ${l.pair}`;
    const nat=l.pairNatural||[true,true,true];
    stages=[
      ...dirs.map((d,i)=>ivStage(l.id,'pair-',d,nat[i],own,group)),
      ivStage(l.id,'pair-','mix',false,own,group),
      ...dirs.map(d=>ivStage(l.id,'',d,true,items,merged)),
      ivStage(l.id,'','mix',false,items,merged)
    ];
  }else{
    const nat=l.id!=='all';
    stages=[...dirs.map(d=>ivStage(l.id,'',d,nat,items,merged)),ivStage(l.id,'','mix',false,items,merged)];
  }
  return{
    id:l.id,name:l.name,locked:true,
    scaleText:items.map(x=>x.label).join(' · '),
    stages
  };
});

/* =================== CHẾ ĐỘ 3: HỢP ÂM (CHORDS) =================== */
const ALL_CHORDS=[
  {id:'Maj',label:'Major',alt:'Trưởng (1-3-5)',intervals:[0,4,7],steps:[0,2,4]},
  {id:'Min',label:'Minor',alt:'Thứ (1-♭3-5)',intervals:[0,3,7],steps:[0,2,4]},
  {id:'Dim',label:'Dim',alt:'Giảm (1-♭3-♭5)',intervals:[0,3,6],steps:[0,2,4]},
  {id:'Aug',label:'Aug',alt:'Tăng (1-3-♯5)',intervals:[0,4,8],steps:[0,2,4]},
  {id:'Sus2',label:'Sus2',alt:'Treo bậc 2 (1-2-5)',intervals:[0,2,7],steps:[0,1,4]},
  {id:'Sus4',label:'Sus4',alt:'Treo bậc 4 (1-4-5)',intervals:[0,5,7],steps:[0,3,4]},
  {id:'Maj7',label:'Maj7',alt:'Trưởng 7 (1-3-5-7)',intervals:[0,4,7,11],steps:[0,2,4,6]},
  {id:'Dom7',label:'7',alt:'Át 7 (1-3-5-♭7)',intervals:[0,4,7,10],steps:[0,2,4,6]},
  {id:'Min7',label:'m7',alt:'Thứ 7 (1-♭3-5-♭7)',intervals:[0,3,7,10],steps:[0,2,4,6]},
  {id:'m7b5',label:'m7♭5',alt:'Nửa giảm (1-♭3-♭5-♭7)',intervals:[0,3,6,10],steps:[0,2,4,6]},
  {id:'Dim7',label:'dim7',alt:'Giảm 7 (1-♭3-♭5-𝄫7)',intervals:[0,3,6,9],steps:[0,2,4,6]},
  {id:'Add9',label:'add9',alt:'Thêm bậc 9 (1-3-5-9)',intervals:[0,4,7,14],steps:[0,2,4,8]}
];
const chPick=ids=>ids.map(id=>ALL_CHORDS.find(x=>x.id===id));

/* Hợp âm · tab "Màu hợp âm": gốc luôn ngẫu nhiên, đủ 12 nốt */
const chStage=(ids,title,chip,extra)=>({size:ids.length,title,chip,items:chPick(ids),...extra});
const POSITIONS=[
  {id:'pos0',label:'Thể gốc',alt:'Bass là bậc 1',inv:0,intervals:[0]},
  {id:'pos1',label:'Đảo 1',alt:'Bass là bậc 3',inv:1,intervals:[0]},
  {id:'pos2',label:'Đảo 2',alt:'Bass là bậc 5',inv:2,intervals:[0]}
];
const posStage=(key,qualities,title,chip)=>({
  id:`chords:inversions:pos-${key}`,size:3,title,chip,qualities,items:POSITIONS
});
const CHORD_LEVELS=[
  {
    name:'Trưởng & Thứ',scaleText:'Major · Minor',
    stages:[chStage(['Maj','Min'],'Trưởng & Thứ: Major · Minor','Maj / Min')]
  },
  {
    name:'Hợp âm treo & thêm nốt',scaleText:'Sus2 · Sus4 · add9',
    stages:[
      chStage(['Maj','Sus2','Sus4'],'Major · Sus2 · Sus4','Maj Sus2 Sus4'),
      chStage(['Maj','Min','Sus2','Sus4'],'Major · Minor · Sus2 · Sus4','4 hợp âm'),
      chStage(['Maj','Min','Sus2','Sus4','Add9'],'Thêm add9','5 hợp âm')
    ]
  },
  {
    name:'Giảm & Tăng',scaleText:'Dim · Aug',
    stages:[
      chStage(['Maj','Min','Dim'],'Major · Minor · Dim','Maj Min Dim'),
      chStage(['Maj','Min','Aug'],'Major · Minor · Aug','Maj Min Aug'),
      chStage(['Maj','Min','Dim','Aug'],'4 loại hợp âm ba cơ bản','Maj Min Dim Aug',{id:'chords:triads:Maj,Min,Dim,Aug'})
    ]
  },
  {
    name:'Hợp Âm Bảy (7th Chords)',
    scaleText:'Maj7 · 7 · m7 · m7♭5 · dim7',
    stages:[
      chStage(['Maj7','Dom7','Min7'],'Cơ bản: Maj7 · 7 · m7','Maj7 / 7 / m7'),
      chStage(['Min7','m7b5','Dim7'],'Nhóm tối: m7 · m7♭5 · dim7','m7 m7♭5 dim7'),
      chStage(['Maj7','Dom7','Min7','m7b5','Dim7'],'Toàn bộ 5 hợp âm bảy','5 hợp âm 7')
    ]
  },
  {
    name:'Thể đảo',scaleText:'Thể gốc · Đảo 1 · Đảo 2',
    stages:[
      chStage(['Maj','Min'],'Trưởng hay thứ khi đảo thể','Maj / Min đảo',{randomInv:true}),
      posStage('maj',['Maj'],'Vị trí bass: hợp âm trưởng','Bass · Maj'),
      posStage('min',['Min'],'Vị trí bass: hợp âm thứ','Bass · Min'),
      posStage('mix',['Maj','Min'],'Vị trí bass: trưởng và thứ','Bass · trộn')
    ]
  },
  {
    name:'Tổng Hợp 12 Hợp Âm',scaleText:'Tất cả Triads, Sus & 7th Chords',
    stages:[{size:12,full:true,title:'Toàn bộ 12 loại hợp âm',chip:'12 hợp âm',items:ALL_CHORDS}]
  }
];
CHORD_LEVELS.forEach(l=>{l.locked=true});

const QUALITY_NAMES={
  Maj:{suffix:'',label:'Major',alt:'Trưởng'},Min:{suffix:'m',label:'Minor',alt:'Thứ'},
  Dim:{suffix:'dim',label:'Dim',alt:'Giảm'},Dom7:{suffix:'7',label:'7',alt:'Át 7'},
  Maj7:{suffix:'maj7',label:'Maj7',alt:'Trưởng 7'},Min7:{suffix:'m7',label:'m7',alt:'Thứ 7'}
};
const MINOR_FAMILY=['Min','Min7','m7b5','Dim','Dim7'];
function rootName(pc,quality){
  const minor=MINOR_FAMILY.includes(quality);
  return (minor?[3,10]:[1,3,8,10]).includes(pc)?FLAT[pc]:SHARP[pc];
}
function namedChord(pc,quality){
  return{id:`${pc}:${quality}`,pc,quality,label:rootName(pc,quality)+QUALITY_NAMES[quality].suffix,alt:'',
    intervals:ALL_CHORDS.find(x=>x.id===quality).intervals};
}
const chordGrid=(pcs,qualities)=>qualities.flatMap(q=>pcs.map(pc=>namedChord(pc,q)));
const chordList=text=>text.split(' ').map(s=>{
  const m=/^([A-G])(m|dim)?$/.exec(s);
  return namedChord(LET[m[1]],m[2]==='m'?'Min':m[2]==='dim'?'Dim':'Maj');
});
const ALL_PCS=[0,1,2,3,4,5,6,7,8,9,10,11],NATURAL_PCS=[0,2,4,5,7,9,11];
const nameStage=(key,items,title,chip)=>({id:`chordname:${key}`,size:items.length,title,chip,items});
const CHORDNAME_LEVELS=[
  {name:'Ba hợp âm chính',scaleText:'C · F · G · Am',stages:[
    nameStage('cfg',chordList('C F G'),'C · F · G','C F G'),
    nameStage('cfg-am',chordList('C F G Am'),'C · F · G · Am','C F G Am')
  ]},
  {name:'Hợp âm giọng C',scaleText:'C · Dm · Em · F · G · Am · Bdim',stages:[
    nameStage('key-c-6',chordList('C Dm Em F G Am'),'6 hợp âm giọng C','6 hợp âm'),
    nameStage('key-c-7',chordList('C Dm Em F G Am Bdim'),'Đủ 7 bậc giọng C','7 bậc')
  ]},
  {name:'12 nốt gốc',scaleText:'Trưởng và thứ trên mọi nốt',stages:[
    nameStage('maj-natural',chordGrid(NATURAL_PCS,['Maj']),'7 hợp âm trưởng tự nhiên','Maj tự nhiên'),
    nameStage('maj-12',chordGrid(ALL_PCS,['Maj']),'12 hợp âm trưởng','12 Maj'),
    nameStage('min-12',chordGrid(ALL_PCS,['Min']),'12 hợp âm thứ','12 Min'),
    nameStage('majmin-12',chordGrid(ALL_PCS,['Maj','Min']),'Trưởng và thứ trên 12 nốt','24 hợp âm')
  ]},
  {name:'Hợp âm bảy',scaleText:'7 · maj7 · m7',stages:[
    nameStage('dom-natural',chordGrid(NATURAL_PCS,['Maj','Dom7']),'Trưởng và át 7, gốc tự nhiên','X / X7'),
    nameStage('sevenths-natural',chordGrid(NATURAL_PCS,['Maj7','Dom7','Min7']),'Ba loại hợp âm 7, gốc tự nhiên','7 gốc'),
    nameStage('sevenths-12',chordGrid(ALL_PCS,['Maj7','Dom7','Min7']),'Ba loại hợp âm 7, 12 nốt gốc','12 gốc')
  ]}
];
CHORDNAME_LEVELS.forEach(l=>{l.locked=true});

/* =================== CHẾ ĐỘ 4: ÂM GIAI (SCALES) =================== */
const ALL_SCALES=[
  {id:'Major',label:'Major',alt:'Ionian (1 2 3 4 5 6 7)',intervals:[0,2,4,5,7,9,11,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'NatMin',label:'Nat. Minor',alt:'Thứ tự nhiên (Aeolian)',intervals:[0,2,3,5,7,8,10,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'HarmMin',label:'Harm. Minor',alt:'Thứ hòa âm (♯7)',intervals:[0,2,3,5,7,8,11,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'MelMin',label:'Mel. Minor',alt:'Thứ giai điệu (♯6 ♯7)',intervals:[0,2,3,5,7,9,11,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'Dorian',label:'Dorian',alt:'Điệu thức Dorian (♮6)',intervals:[0,2,3,5,7,9,10,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'Phrygian',label:'Phrygian',alt:'Điệu thức Phrygian (♭2)',intervals:[0,1,3,5,7,8,10,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'Lydian',label:'Lydian',alt:'Điệu thức Lydian (♯4)',intervals:[0,2,4,6,7,9,11,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'Mixolydian',label:'Mixolydian',alt:'Điệu thức Mixolydian (♭7)',intervals:[0,2,4,5,7,9,10,12],steps:[0,1,2,3,4,5,6,7]},
  {id:'MajPent',label:'Maj Pentatonic',alt:'Ngũ cung trưởng',intervals:[0,2,4,7,9,12],steps:[0,1,2,4,5,7]},
  {id:'MinPent',label:'Min Pentatonic',alt:'Ngũ cung thứ',intervals:[0,3,5,7,10,12],steps:[0,2,3,4,6,7]},
  {id:'Blues',label:'Blues',alt:'Âm giai Blues (♭5)',intervals:[0,3,5,6,7,10,12],steps:[0,2,3,4,4,6,7]}
];
const scPick=ids=>ids.map(id=>ALL_SCALES.find(x=>x.id===id));

const SCALE_LEVELS=[
  {
    name:'Trưởng & Thứ Cơ Bản',
    scaleText:'Major · Natural / Harmonic / Melodic Minor',
    stages:[
      {size:2,title:'Major vs Natural Minor',chip:'Major / Nat.Min',items:scPick(['Major','NatMin'])},
      {size:4,full:true,title:'4 âm giai Trưởng & Thứ',chip:'4 âm giai',items:scPick(['Major','NatMin','HarmMin','MelMin'])}
    ]
  },
  {
    name:'Điệu Thức (Church Modes)',
    scaleText:'Ionian · Dorian · Phrygian · Lydian · Mixolydian',
    stages:[
      {size:3,title:'Điệu thức sáng: Major · Lydian · Mixolydian',chip:'Maj Lyd Mix',items:scPick(['Major','Lydian','Mixolydian'])},
      {size:3,title:'Điệu thức tối: Nat.Minor · Dorian · Phrygian',chip:'Min Dor Phr',items:scPick(['NatMin','Dorian','Phrygian'])},
      {size:5,full:true,title:'Tổng hợp 5 điệu thức chính',chip:'5 Modes',items:scPick(['Major','Dorian','Phrygian','Lydian','Mixolydian'])}
    ]
  },
  {
    name:'Ngũ Cung & Blues',
    scaleText:'Major Pentatonic · Minor Pentatonic · Blues',
    stages:[
      {size:3,full:true,title:'Ngũ cung & Blues',chip:'Pent / Blues',items:scPick(['MajPent','MinPent','Blues'])}
    ]
  }
];

/* =================== CHẾ ĐỘ 5: THỬ THÁCH PERFECT PITCH =================== */
const CHALLENGE_LEVELS=[
  {
    name:'Sinh Tồn Diatonic (3 Mạng)',
    scaleText:'7 nốt C Major · Sai tối đa 3 lần · Bật xóa trí nhớ',
    stages:[
      {size:7,full:true,title:'Sinh tồn (3 mạng)',chip:'Bắt đầu thử thách',
       challenge:{lives:3,timeLimit:0,forceReset:true,randomOct:true},
       items:'C D E F G A B'.split(' ').map(N).map(x=>({...x,id:x.label,intervals:[0]}))}
    ]
  },
  {
    name:'Chạy Đua 60 Giây',
    scaleText:'Trả lời càng nhiều nốt càng tốt trong 60 giây',
    stages:[
      {size:7,full:true,title:'Tốc độ 60s (Diatonic)',chip:'60s Diatonic',
       challenge:{lives:0,timeLimit:60,forceReset:false,randomOct:false},
       items:'C D E F G A B'.split(' ').map(N).map(x=>({...x,id:x.label,intervals:[0]}))},
      {size:12,full:true,title:'Tốc độ 60s (Chromatic 12 nốt)',chip:'60s Chromatic',
       challenge:{lives:0,timeLimit:60,forceReset:false,randomOct:true},
       items:SHARP.map((s,i)=>({id:s,label:s,alt:s.includes('♯')?FLAT[i]:'',pc:i,intervals:[0]}))}
    ]
  },
  {
    name:'Đại Kiện Tướng Perfect Pitch',
    scaleText:'Toàn bộ 12 nốt · 3 quãng tám · 3 mạng · Xóa trí nhớ',
    stages:[
      {size:12,full:true,title:'Thử thách cực hạn 12 nốt',chip:'Chinh phục',
       challenge:{lives:3,timeLimit:90,forceReset:true,randomOct:true},
       items:SHARP.map((s,i)=>({id:s,label:s,alt:s.includes('♯')?FLAT[i]:'',pc:i,intervals:[0]}))}
    ]
  }
];

const MODES={
  notes:{
    name:'Nốt đơn',
    tip:'Chọn nhạc cụ và nốt tham chiếu, rồi chọn level và chặng: bắt đầu từ 3 nốt, tăng dần đến cả âm giai. Đạt từ 80% là hoàn thành chặng.',
    hint:'Nghe và chọn tên nốt',
    levels:NOTE_LEVELS
  },
  intervals:{
    name:'Quãng',
    tip:'Luyện riêng từng cặp quãng rồi mới gộp, từ nốt tự nhiên đến 12 nốt. Đạt 80% để mở chặng sau, hoặc bật “Mở khoá tất cả level” trong Cài đặt.',
    hint:'Nghe và chọn tên quãng',
    levels:INTERVAL_LEVELS
  },
  chords:{
    name:'Hợp âm',
    tip:'Nghe màu của hợp âm, nốt gốc đổi ngẫu nhiên. Đạt 80% để mở chặng sau. Bí thì bấm “Nghe rải”.',
    hint:'Nghe và chọn loại hợp âm',
    levels:CHORD_LEVELS
  },
  chordname:{
    name:'Tên hợp âm',
    tip:'Nghe rồi chọn nốt gốc và loại hợp âm, đúng cả hai mới tính điểm. Bật Pitch Reset để tránh đoán tương đối. Thời gian trả lời được gấp đôi.',
    hint:'Chọn nốt gốc và loại hợp âm',
    levels:CHORDNAME_LEVELS
  },
  scales:{
    name:'Âm giai',
    tip:'Âm giai sẽ được rải lần lượt từ nốt chủ âm lên quãng tám. Chú ý các bậc đặc trưng như ♭2, ♯4, ♮6 hay ♭7.',
    hint:'Nghe chuỗi nốt và chọn tên âm giai',
    levels:SCALE_LEVELS
  },
  challenge:{
    name:'Thử thách',
    tip:'Kiểm tra bản lĩnh Perfect Pitch thực thụ với giới hạn mạng sống, đồng hồ đếm ngược, đổi quãng tám và xóa trí nhớ âm thanh.',
    hint:'Phản xạ nhanh — chọn chính xác nốt!',
    levels:CHALLENGE_LEVELS
  }
};

/* =================== NHẠC CỤ =================== */
const INSTR={
 piano:   {name:'Piano',kind:'pluck',h:[1,.55,.35,.22,.15,.1,.07,.05,.035,.02],a:.004,tau:1.4,lp:[12,3],peak:.9},
 nylon:   {name:'Guitar',kind:'pluck',h:[1,.45,.25,.1,.07,.04,.02],a:.004,tau:1.0,lp:[8,2.5],peak:1},
 acoustic:{name:'Guitar mộc',kind:'pluck',h:[1,.75,.55,.4,.3,.22,.16,.12,.08,.05],a:.003,tau:1.2,lp:[14,4],peak:.9},
 electric:{name:'Guitar điện',kind:'pluck',h:[1,.6,.45,.35,.28,.22,.18,.14,.1,.08],a:.004,tau:2.2,lp:[10,5],shaper:true,peak:.7},
 violin:  {name:'Violin',kind:'sus',h:[1,.8,.6,.5,.4,.32,.25,.2,.15,.12,.09,.06],a:.12,rel:.25,vib:{rate:5.4,cents:12,delay:.25},lp:[8,8],peak:.8},
 flute:   {name:'Sáo',kind:'sus',h:[1,.2,.1,.04,.02],a:.09,rel:.2,vib:{rate:4.8,cents:7,delay:.4},noise:.02,lp:[6,6],peak:1},
 cello:   {name:'Cello',kind:'sus',h:[1,.85,.65,.5,.4,.3,.22,.16,.1,.07],a:.16,rel:.3,vib:{rate:5,cents:10,delay:.3},lp:[6,6],peak:.9},
 organ:   {name:'Organ',kind:'sus',h:[1,.9,.1,.6,0,.35,0,.2,0,.1],a:.02,rel:.08,lp:[20,20],peak:.8},
 trumpet: {name:'Trumpet',kind:'sus',h:[1,.95,.8,.65,.5,.38,.28,.2,.14,.1,.07],a:.05,rel:.15,vib:{rate:5.2,cents:5,delay:.4},lp:[3,9],peak:.7},
 voice:   {name:'Giọng người',kind:'sus',h:[1,.7,.55,.35,.22,.15,.1,.07,.05],a:.1,rel:.25,vib:{rate:5.6,cents:9,delay:.3},
           formants:[[700,6,1.6],[1150,8,1.3],[2600,10,.5]],direct:.3,lp:[14,14],peak:1}
};
/* =================== ID CỐ ĐỊNH CHO TIẾN ĐỘ =================== */
// Không đổi các ID đã phát hành; level mới phải có ID mới
const LEVEL_IDS={
  notes:['c-major','a-minor','g-major','e-minor','d-major','b-minor','f-major','d-minor','g-minor','chromatic'],
  chords:['triads','sus','dimaug','sevenths','inversions','all'],
  chordname:['basic','key-c','roots12','sevenths'],
  scales:['major-minor','modes','pentatonic'],
  challenge:['survival','sprint','master']
};
Object.entries(LEVEL_IDS).forEach(([mode,ids])=>MODES[mode].levels.forEach((l,li)=>{
  l.id=ids[li];
  l.stages.forEach(st=>{st.id=st.id||`${mode}:${l.id}:${st.items.map(x=>x.id).join(',')}`});
}));
