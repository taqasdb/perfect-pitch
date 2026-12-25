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

/* =================== TẦNG KHÓA BIỂU (QUÃNG & HỢP ÂM) =================== */
const KEY_TIERS=[
  {id:'nat',   label:'Tự nhiên (0 dấu)', pcs:[0,2,4,5,7,9,11],       preferFlat:false},
  {id:'bb',    label:'Thêm B♭ (1 giáng)',  pcs:[0,2,4,5,7,9,10,11],    preferFlat:true},
  {id:'fsharp',label:'Thêm F♯ (1 thăng)',  pcs:[0,1,2,4,5,6,7,9,11],   preferFlat:false},
  {id:'eb_gs', label:'Mở rộng E♭ / G♯',   pcs:[0,1,2,3,4,5,6,7,8,9,10,11],preferFlat:true}
];

/* =================== CHẾ ĐỘ 2: QUÃNG (INTERVALS) =================== */
const ALL_INTERVALS=[
  {id:'P1',label:'P1',alt:'Đồng âm (0)',intervals:[0,0]},
  {id:'m2',label:'m2',alt:'Thứ 2 (1)',intervals:[0,1]},
  {id:'M2',label:'M2',alt:'Trưởng 2 (2)',intervals:[0,2]},
  {id:'m3',label:'m3',alt:'Thứ 3 (3)',intervals:[0,3]},
  {id:'M3',label:'M3',alt:'Trưởng 3 (4)',intervals:[0,4]},
  {id:'P4',label:'P4',alt:'Đúng 4 (5)',intervals:[0,5]},
  {id:'TT',label:'TT',alt:'Tam cung (6)',intervals:[0,6]},
  {id:'P5',label:'P5',alt:'Đúng 5 (7)',intervals:[0,7]},
  {id:'m6',label:'m6',alt:'Thứ 6 (8)',intervals:[0,8]},
  {id:'M6',label:'M6',alt:'Trưởng 6 (9)',intervals:[0,9]},
  {id:'m7',label:'m7',alt:'Thứ 7 (10)',intervals:[0,10]},
  {id:'M7',label:'M7',alt:'Trưởng 7 (11)',intervals:[0,11]},
  {id:'P8',label:'P8',alt:'Quãng 8 (12)',intervals:[0,12]}
];
const ivPick=ids=>ids.map(id=>ALL_INTERVALS.find(x=>x.id===id));

const INTERVAL_LEVELS=[
  {
    name:'Quãng Thuận Cơ Bản',
    scaleText:'P4 · P5 · P8 · M3 · m3 (Tầng khóa biểu)',
    stages:[
      {size:3,title:'Quãng đúng: P4 · P5 · P8',chip:'P4 P5 P8',keyTier:'nat',items:ivPick(['P4','P5','P8'])},
      {size:2,title:'Quãng ba: m3 · M3 (Tự nhiên)',chip:'m3 M3',keyTier:'nat',items:ivPick(['m3','M3'])},
      {size:5,full:true,title:'Tổng hợp thuận cơ bản',chip:'5 quãng',keyTier:'bb',items:ivPick(['m3','M3','P4','P5','P8'])}
    ]
  },
  {
    name:'Quãng Liền Bậc & Quãng Sáu',
    scaleText:'m2 · M2 · m6 · M6',
    stages:[
      {size:2,title:'Quãng hai: m2 · M2',chip:'m2 M2',keyTier:'nat',items:ivPick(['m2','M2'])},
      {size:2,title:'Quãng sáu: m6 · M6',chip:'m6 M6',keyTier:'bb',items:ivPick(['m6','M6'])},
      {size:4,full:true,title:'Tổng hợp quãng 2 & 6',chip:'4 quãng',keyTier:'fsharp',items:ivPick(['m2','M2','m6','M6'])}
    ]
  },
  {
    name:'Quãng Nghịch & Tam Cung',
    scaleText:'TT (Tritone) · m7 · M7',
    stages:[
      {size:3,full:true,title:'TT · m7 · M7',chip:'TT m7 M7',keyTier:'fsharp',items:ivPick(['TT','m7','M7'])}
    ]
  },
  {
    name:'Toàn Bộ 13 Quãng (1 Quãng Tám)',
    scaleText:'Từ Đồng âm (P1) đến Quãng 8 (P8)',
    stages:[
      {size:7,title:'Nửa quãng tám đầu (P1 → TT)',chip:'P1 → TT',keyTier:'bb',items:ivPick(['P1','m2','M2','m3','M3','P4','TT'])},
      {size:6,title:'Nửa quãng tám sau (P5 → P8)',chip:'P5 → P8',keyTier:'fsharp',items:ivPick(['P5','m6','M6','m7','M7','P8'])},
      {size:13,full:true,title:'Thử thách toàn bộ 13 quãng',chip:'13 quãng',keyTier:'eb_gs',items:ALL_INTERVALS}
    ]
  }
];

/* =================== CHẾ ĐỘ 3: HỢP ÂM (CHORDS) =================== */
const ALL_CHORDS=[
  {id:'Maj',label:'Major',alt:'Trưởng (1-3-5)',intervals:[0,4,7]},
  {id:'Min',label:'Minor',alt:'Thứ (1-♭3-5)',intervals:[0,3,7]},
  {id:'Dim',label:'Dim',alt:'Giảm (1-♭3-♭5)',intervals:[0,3,6]},
  {id:'Aug',label:'Aug',alt:'Tăng (1-3-♯5)',intervals:[0,4,8]},
  {id:'Sus2',label:'Sus2',alt:'Treo bậc 2 (1-2-5)',intervals:[0,2,7]},
  {id:'Sus4',label:'Sus4',alt:'Treo bậc 4 (1-4-5)',intervals:[0,5,7]},
  {id:'Maj7',label:'Maj7',alt:'Trưởng 7 (1-3-5-7)',intervals:[0,4,7,11]},
  {id:'Dom7',label:'7',alt:'Át 7 (1-3-5-♭7)',intervals:[0,4,7,10]},
  {id:'Min7',label:'m7',alt:'Thứ 7 (1-♭3-5-♭7)',intervals:[0,3,7,10]},
  {id:'m7b5',label:'m7♭5',alt:'Nửa giảm (1-♭3-♭5-♭7)',intervals:[0,3,6,10]},
  {id:'Dim7',label:'dim7',alt:'Giảm 7 (1-♭3-♭5-𝄫7)',intervals:[0,3,6,9]},
  {id:'Add9',label:'add9',alt:'Thêm bậc 9 (1-3-5-9)',intervals:[0,4,7,14]}
];
const chPick=ids=>ids.map(id=>ALL_CHORDS.find(x=>x.id===id));

const CHORD_LEVELS=[
  {
    name:'Hợp Âm Ba (Triads)',
    scaleText:'Major · Minor · Dim · Aug',
    stages:[
      {size:2,title:'Trưởng & Thứ: Major · Minor',chip:'Maj / Min',keyTier:'nat',items:chPick(['Maj','Min'])},
      {size:4,full:true,title:'4 loại hợp âm ba cơ bản',chip:'Maj Min Dim Aug',keyTier:'bb',items:chPick(['Maj','Min','Dim','Aug'])}
    ]
  },
  {
    name:'Hợp Âm Treo & Màu Sắc',
    scaleText:'Major · Minor · Sus2 · Sus4 · add9',
    stages:[
      {size:3,title:'Major · Sus2 · Sus4',chip:'Maj Sus2 Sus4',keyTier:'nat',items:chPick(['Maj','Sus2','Sus4'])},
      {size:5,full:true,title:'Tổng hợp Triads & Sus/Add9',chip:'5 hợp âm',keyTier:'fsharp',items:chPick(['Maj','Min','Sus2','Sus4','Add9'])}
    ]
  },
  {
    name:'Hợp Âm Bảy (7th Chords)',
    scaleText:'Maj7 · 7 · m7 · m7♭5 · dim7',
    stages:[
      {size:3,title:'Cơ bản: Maj7 · 7 · m7',chip:'Maj7 / 7 / m7',keyTier:'bb',items:chPick(['Maj7','Dom7','Min7'])},
      {size:5,full:true,title:'Toàn bộ 5 hợp âm bảy',chip:'5 hợp âm 7',keyTier:'eb_gs',items:chPick(['Maj7','Dom7','Min7','m7b5','Dim7'])}
    ]
  },
  {
    name:'Tổng Hợp 12 Hợp Âm',
    scaleText:'Tất cả Triads, Sus & 7th Chords',
    stages:[
      {size:12,full:true,title:'Toàn bộ 12 loại hợp âm',chip:'12 hợp âm',keyTier:'eb_gs',items:ALL_CHORDS}
    ]
  }
];

/* =================== CHẾ ĐỘ 4: ÂM GIAI (SCALES) =================== */
const ALL_SCALES=[
  {id:'Major',label:'Major',alt:'Ionian (1 2 3 4 5 6 7)',intervals:[0,2,4,5,7,9,11,12]},
  {id:'NatMin',label:'Nat. Minor',alt:'Thứ tự nhiên (Aeolian)',intervals:[0,2,3,5,7,8,10,12]},
  {id:'HarmMin',label:'Harm. Minor',alt:'Thứ hòa âm (♯7)',intervals:[0,2,3,5,7,8,11,12]},
  {id:'MelMin',label:'Mel. Minor',alt:'Thứ giai điệu (♯6 ♯7)',intervals:[0,2,3,5,7,9,11,12]},
  {id:'Dorian',label:'Dorian',alt:'Điệu thức Dorian (♮6)',intervals:[0,2,3,5,7,9,10,12]},
  {id:'Phrygian',label:'Phrygian',alt:'Điệu thức Phrygian (♭2)',intervals:[0,1,3,5,7,8,10,12]},
  {id:'Lydian',label:'Lydian',alt:'Điệu thức Lydian (♯4)',intervals:[0,2,4,6,7,9,11,12]},
  {id:'Mixolydian',label:'Mixolydian',alt:'Điệu thức Mixolydian (♭7)',intervals:[0,2,4,5,7,9,10,12]},
  {id:'MajPent',label:'Maj Pentatonic',alt:'Ngũ cung trưởng',intervals:[0,2,4,7,9,12]},
  {id:'MinPent',label:'Min Pentatonic',alt:'Ngũ cung thứ',intervals:[0,3,5,7,10,12]},
  {id:'Blues',label:'Blues',alt:'Âm giai Blues (♭5)',intervals:[0,3,5,6,7,10,12]}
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
      {size:7,full:true,title:'Sinh tồn 25 câu (3 mạng)',chip:'Bắt đầu thử thách',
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
    tip:'Luyện nhận diện khoảng cách cao độ giữa 2 nốt theo tầng khóa biểu. Bạn có thể chọn phát rải từng nốt hoặc vang cùng lúc trong phần Cài đặt.',
    hint:'Nghe và chọn tên quãng',
    levels:INTERVAL_LEVELS
  },
  chords:{
    name:'Hợp âm',
    tip:'Nghe màu sắc hòa âm theo tầng khóa biểu để phân biệt cấu trúc hợp âm bất kể nốt gốc.',
    hint:'Nghe và chọn loại hợp âm',
    levels:CHORD_LEVELS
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