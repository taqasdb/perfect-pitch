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

const LEVELS=[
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
      l.stages.push({size,full:size===n,notes:l.notes.slice(s,s+size)});
    }
  });
  return l;
});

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