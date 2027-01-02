/* Hằng số, trạng thái, lưu tiến độ, tiện ích chung */
const STORAGE_KEY='ppt_v2_state';
const MIN_ALLOWED_MIDI=21;  // A0
const MAX_ALLOWED_MIDI=108; // C8
const MIN_NOTE_DUR=1;
const MAX_NOTE_DUR=20;
const MIN_DUR=1;
const MAX_DUR=60;
const CONF_SEP='\u0000';
const RANGE_PRESETS={
  'E2:E6':[40,88],
  'C3:C6':[48,84],
  'A0:C8':[21,108]
};

const S={
  mode:'notes',
  instr:'piano',
  refMidi:69,
  refFreq:440,
  N:25,
  noteDur:3,
  dur:10,
  octave:'fixed',
  minMidi:48,
  maxMidi:84,
  chordPlay:'harm',
  chordTab:'chords',
  songBpm:80,
  melodyInstr:'voice',
  songClick:true,
  hand:'',
  songPick:'listen',   // listen: Nghe rồi chọn · beat: Đón nhịp
  beatStyle:'harm',    // Đón nhịp: harm (cùng lúc) · arp (rải) · mute (tắt)
  pitchReset:false,
  shuffle:false,
  randomInstr:false,
  hard:false,
  unlockAll:false,
  last:null
};
const progress={};
const conf={};
let openLevel=0;
let q=null;
let challengeTimer=null;
let qRaf=null;
const $=s=>document.querySelector(s);

function clampMidi(v,fallback){
  const n=Number(v);
  if(!Number.isFinite(n))return fallback;
  return Math.min(MAX_ALLOWED_MIDI,Math.max(MIN_ALLOWED_MIDI,Math.round(n)));
}

function clampNoteDur(v,fallback=3){
  const n=Number(v);
  if(!Number.isFinite(n))return fallback;
  return Math.min(MAX_NOTE_DUR,Math.max(MIN_NOTE_DUR,Math.round(n)));
}

function clampDur(v,fallback=10){
  const n=Number(v);
  if(!Number.isFinite(n))return fallback;
  return Math.min(MAX_DUR,Math.max(MIN_DUR,Math.round(n)));
}

function normalizeState(){
  S.minMidi=clampMidi(S.minMidi,48);
  S.maxMidi=clampMidi(S.maxMidi,84);
  if(S.minMidi>S.maxMidi)S.maxMidi=S.minMidi;
  S.noteDur=clampNoteDur(S.noteDur,3);
  S.dur=clampDur(S.dur,10);
  if(![10,15,20,25].includes(S.N))S.N=25;
}

function loadState(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(!raw)return;
    const saved=JSON.parse(raw);
    if(saved.S)Object.assign(S,saved.S);
    if(saved.progress)Object.assign(progress,saved.progress);
    if(saved.conf)Object.assign(conf,saved.conf);
    delete conf.accomp;   // dữ liệu của 13 bài đệm hát cũ
  }catch(e){}
  normalizeState();
}
function saveState(){
  normalizeState();
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify({S,progress,conf}))}catch(e){}
}
loadState();

// Chuyển khóa tiến độ cũ (theo số thứ tự) sang ID cố định.
// Tiến độ quãng cũ được giữ nguyên trong bộ nhớ vì bộ level đã đổi.
function migrateProgress(){
  let changed=false;
  const legacyChordStages={
    '0-0':'chords:triads:Maj,Min','0-1':'chords:triads:Maj,Min,Dim,Aug',
    '1-0':'chords:sus:Maj,Sus2,Sus4','1-1':'chords:sus:Maj,Min,Sus2,Sus4,Add9',
    '2-0':'chords:sevenths:Maj7,Dom7,Min7','2-1':'chords:sevenths:Maj7,Dom7,Min7,m7b5,Dim7',
    '3-0':'chords:all:Maj,Min,Dim,Aug,Sus2,Sus4,Maj7,Dom7,Min7,m7b5,Dim7,Add9'
  };
  Object.keys(progress).forEach(key=>{
    const m=/^(notes|chords|scales|challenge)-(\d+)-(\d+)$/.exec(key);
    if(!m)return;
    const st=m[1]==='chords'
      ?{id:legacyChordStages[`${m[2]}-${m[3]}`]}
      :MODES[m[1]].levels[+m[2]]?.stages[+m[3]];
    if(!st?.id)return;
    progress[st.id]=Math.max(progress[st.id]||0,progress[key]);
    delete progress[key];
    changed=true;
  });
  if(changed)saveState();
}
migrateProgress();

// Level có khóa: chặng mở khi chặng liền trước đã đạt
function isUnlocked(mode,li,si){
  const levels=MODES[mode].levels,l=levels[li];
  if(S.unlockAll||!l.locked||progress[l.stages[si].id]!=null||(li===0&&si===0))return true;
  const prev=si>0?l.stages[si-1]:levels[li-1].stages[levels[li-1].stages.length-1];
  return progress[prev.id]>=80;
}

function show(id){
  ['start','home','song','quiz','result'].forEach(s=>$('#'+s).hidden=s!==id);
  window.scrollTo(0,0);
}

function escapeHtml(str){
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
