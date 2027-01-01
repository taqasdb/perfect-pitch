/* Nhập MusicXML: bài chỉ lưu trên máy người dùng (localStorage), không nằm trong repo */
(()=>{
const KEY='ppt_my_songs';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const KINDS={major:'',minor:'m',dominant:'7','minor-seventh':'m7','major-seventh':'maj7',diminished:'dim','suspended-fourth':'sus4','minor-sixth':'m6'};
const STEPS={'-1':'♭',0:'',1:'♯'};

function parseXML(text,fileName){
  const doc=new DOMParser().parseFromString(text,'application/xml');
  const part=doc.querySelector('score-partwise > part');
  if(!part)throw new Error('Cần file MusicXML không nén (.musicxml hoặc .xml)');
  const val=(el,q)=>el.querySelector(q)?.textContent.trim();
  let div=1,meter=0,fifths=0,mode='major',chord=null,pickup='';
  const bars=[];
  [...part.querySelectorAll(':scope > measure')].forEach((m,index)=>{
    const notes=[];let first=null,onBeat=true;
    for(const el of m.children){
      if(el.tagName==='attributes'){
        div=+val(el,'divisions')||div;
        if(el.querySelector('key')){fifths=+val(el,'fifths')||0;mode=val(el,'mode')||mode}
        if(el.querySelector('time')){
          const n=+val(el,'beats')*4/+val(el,'beat-type');
          if(!Number.isInteger(n)||(meter&&n!==meter))throw new Error('Chưa hỗ trợ loại nhịp hoặc đổi nhịp trong bài này');
          meter=n;
        }
      }else if(el.tagName==='harmony'){
        const kind=KINDS[val(el,'kind')],step=val(el,'root-step'),alter=STEPS[val(el,'root-alter')||0];
        if(kind===undefined||!step||alter===undefined)throw new Error('Hợp âm chưa hỗ trợ ở ô '+(index+1));
        chord=step+alter+kind;
        if(onBeat)first=chord;
      }else if(el.tagName==='note'){
        if(el.querySelector('grace,chord')||(val(el,'voice')||'1')!=='1')continue;
        if(onBeat&&!first)first=chord;
        onBeat=false;
        const len=+val(el,'duration')/div;
        const step=val(el,'step');
        const name=step?step+(STEPS[val(el,'alter')||0]??'')+val(el,'octave'):'R';
        const tied=el.querySelector('tie[type="stop"]'),last=notes.at(-1);
        if(tied&&last&&last[0]===name)last[1]+=len;else notes.push([name,len]);
      }
    }
    if(!notes.length)return;
    const str=notes.map(([n,l])=>n+':'+l).join(' ');
    const total=notes.reduce((a,n)=>a+n[1],0);
    if(index===0&&total<meter-.01){pickup=str;return}
    if(!first)throw new Error('Ô '+(index+1)+' chưa có hợp âm');
    bars.push({m:str,c:first,y:[]});
  });
  if(!meter||!bars.length)throw new Error('Không đọc được nhịp hoặc ô nhịp');
  const MAJ=['C♭','G♭','D♭','A♭','E♭','B♭','F','C','G','D','A','E','B','F♯','C♯'];
  const MIN=['A♭','E♭','B♭','F','C','G','D','A','E','B','F♯','C♯','G♯','D♯','A♯'];
  const key=mode==='minor'?MIN[fifths+7]+'m':MAJ[fifths+7];
  const title=(val(doc,'work-title')||val(doc,'movement-title')||fileName.replace(/\.[^.]+$/,'')).replace(/[<>&"']/g,'').slice(0,60);
  const chords=[...new Set(bars.map(b=>b.c))];
  suggest(bars,chords,meter);
  return{id:'my-'+Date.now(),title,level:3,key,meter,verses:1,pickup,chords,bars};
}

// Hợp âm thay thế: chứa nốt đầu ô, phủ ≥60% giai điệu, chung ≥2 nốt với chuẩn; ô kết không thay
function suggest(bars,chords,meter){
  const pcs=c=>[...new Set(chordMidis(c).map(x=>x%12))];
  bars.slice(0,-1).forEach(b=>{
    let t=0;
    const notes=parseNotes(b.m).map(n=>{const w=n.len*(t===0?2:meter===4&&t===2?1.5:1);t+=n.len;return{midi:n.midi,w}}).filter(n=>n.midi!=null);
    const total=notes.reduce((a,n)=>a+n.w,0);
    b.y=chords.filter(c=>{
      if(c===b.c||!notes.length)return false;
      const p=pcs(c);
      return p.includes(notes[0].midi%12)&&notes.reduce((a,n)=>a+(p.includes(n.midi%12)?n.w:0),0)/total>=.6
        &&p.filter(x=>pcs(b.c).includes(x)).length>=2;
    });
  });
}

const mine=load();
if(mine.length)MODES.accomp.levels.push({id:'mine',name:'Của tôi',locked:false,scaleText:mine.map(s=>s.title).join(' · '),
  stages:mine.map(s=>({id:`accomp:song:${s.id}`,song:s,size:1,group:'Bài hát',chip:s.title,title:s.title}))});

const box=$('#importBox');
const original=renderHome;
renderHome=function(...a){original(...a);box.hidden=S.mode!=='accomp'};
$('#importFile').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    const song=parseXML(await f.text(),f.name);
    localStorage.setItem(KEY,JSON.stringify([...load(),song]));
    location.reload();
  }catch(err){$('#importMsg').textContent=err.message;e.target.value=''}
});
window.parseMusicXML=parseXML;
})();
