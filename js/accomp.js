/* Đệm hát: nghe giai điệu một bè, chọn hợp âm theo từng ô nhịp, phát một lượt và chấm ngay */
const SONG_BPMS=[60,80,100];
const MIN_BPM=40,MAX_BPM=200;
const clampBpm=v=>Number.isFinite(v=Number(v))&&v>0?Math.min(MAX_BPM,Math.max(MIN_BPM,Math.round(v))):80;
const barSecsText=()=>`Mỗi ô nhịp: ${+(sg.song.meter*60/S.songBpm).toFixed(2)} giây`;
// Cập nhật tại chỗ (không vẽ lại) để không làm mất cú bấm "Bắt đầu" ngay sau khi gõ số
function setBpm(v){
  S.songBpm=clampBpm(v);saveState();
  $('#bpmInput').value=S.songBpm;
  syncBpm();
}
function syncBpm(){
  document.querySelectorAll('[data-songset="songBpm"] button').forEach(b=>b.classList.toggle('act',+b.dataset.v===S.songBpm));
  $('#barSecs').textContent=barSecsText();
}
const MELODY_INSTR=['voice','flute','violin','piano'];
const GRACE=0.25;   // chạm trễ chừng này vẫn tính cho ô trước nếu ô đó còn trống
const EARLY=0.15;   // ô hiện tại đã chọn: chạm sớm chừng này tính cho ô sau
const PASS=80;
const ALT_POINT=0.8;  // hợp âm thay thế được 0,8 điểm, đúng bản chuẩn được 1

const CATS=['Đức Mẹ','Nhập Lễ','Dâng Lễ','Kết Lễ','Tận Hiến'];  // thứ tự mục trong Thánh ca
// Dân ca đang chờ kiểm duyệt trường độ, cường độ, sắc thái: chỉ hiện ở /dev/ hoặc khi thêm ?duyet
const REVIEW=/\/dev\//.test(location.pathname)||/[?&]duyet\b/.test(location.search);
const FOLK=3;
MODES.accomp={
  name:'Đệm hát',
  tip:'Chọn bài và tốc độ. Nghe giai điệu rồi chạm hợp âm cho từng ô nhịp. Bài chỉ phát một lượt, chấm ngay.',
  hint:'',
  levels:['Dễ','Vừa','Khó','Dân ca Việt Nam','Thánh ca'].map((name,level)=>{
    const hidden=level===FOLK&&!REVIEW;
    const songs=(hidden?[]:SONGS.filter(s=>s.level===level)).sort((a,b)=>CATS.indexOf(a.cat)-CATS.indexOf(b.cat));
    return{id:['easy','medium','hard','folk','hymn'][level],name,locked:false,scaleText:hidden?'Đang chờ kiểm duyệt':songs.map(s=>s.title).join(' · '),
      stages:songs.map(s=>({id:`accomp:song:${s.id}`,song:s,size:1,group:s.cat||'Bài hát',chip:s.title,title:s.title}))};
  })
};

/* ---------- Dựng bài thành dòng thời gian tính bằng phách ---------- */
/* Ký hiệu sắc thái:
   sau trường độ: > nhấn, ' ngắt (staccato), ~ luyến (legato). Ví dụ 'D4:1.5> E4:.5~'
   cường độ, đặt trong ô nhịp: @p @mp @mf @f (giữ đến khi đổi); @< @> (trong ô đó) */
const DYN={p:.55,mp:.72,mf:.9,f:1.1};
const ART={'>':{accent:1.3},"'":{hold:.5},'~':{hold:1.05}};
function parseNotes(str){
  return str.trim().split(/\s+/).filter(t=>t&&t[0]!=='@').map(tok=>{
    const mark=ART[tok.at(-1)]?tok.at(-1):'';
    const [name,len]=(mark?tok.slice(0,-1):tok).split(':');
    if(name==='R')return{midi:null,len:+len};
    const m=/^([A-G])(♯|♭)?(\d)$/.exec(name);
    const midi=(+m[3]+1)*12+LET[m[1]]+(m[2]==='♯'?1:m[2]==='♭'?-1:0);
    return{midi,len:+len,...ART[mark]};
  });
}
// Phách mạnh, mạnh vừa, nhẹ
const beatWeight=(t,song)=>t<.01?1:Math.abs(t-(song.meter===4?2:song.ts==='6/8'?1.5:-9))<.01?.93:.83;

/* ---------- Chia ô theo phách ---------- */
const timeSig=song=>song.ts||`${song.meter}/4`;
function beatInfo(song){
  const [n,d]=timeSig(song).split('/').map(Number);
  return{n,unit:4/d,accent:i=>i===0||(timeSig(song)==='6/8'&&i===3)};
}
// Tên hợp âm ở phách bắt đầu, các phách còn lại để trống
function fillBeats(cell,bar){
  const {unit}=beatInfo(sg.song),spans=cell.querySelectorAll('.beats s');
  let t=0;
  bar.t.forEach(([name,len])=>{const s=spans[Math.round(t/unit)];if(s)s.textContent=name;t+=len});
}
// Phát hợp âm đệm của một ô, đổi đúng phách
const barChords=bar=>{let t=0;return bar.t.map(([chord,len])=>{const e={chord,t,len};t+=len;return e})};

/* ---------- Hợp âm thay thế theo chức năng (chủ, hạ át, át) ---------- */
// Quãng của nốt gốc so với chủ âm
const SUBS={major:[[0,9],[0,4],[5,2],[7,11]],minor:[[0,3],[0,8],[5,2],[5,8],[7,11]]};
const pcOf=name=>chordMidis(name)[0]%12;
const tones=name=>new Set(chordMidis(name).slice(1).map(m=>m%12));
function theoryAlts(song,bar){
  const minor=/m$/.test(song.key),tonic=pcOf(song.key);
  const strong=[];let t=0;
  const pos=song.meter===4?[0,2]:song.meter===2?[0,1]:[0,1.5];
  parseNotes(bar.m).forEach(n=>{
    if(n.midi!=null&&pos.some(p=>p>=t-.01&&p<t+n.len-.01))strong.push(n.midi%12);
    t+=n.len;
  });
  if(!strong.length)return[];
  const deg=c=>(pcOf(c)-tonic+12)%12,a=deg(bar.c),base=tones(bar.c);
  return song.chords.filter(c=>{
    if(c===bar.c)return false;
    const b=deg(c),set=tones(c);
    return SUBS[minor?'minor':'major'].some(([x,y])=>(a===x&&b===y)||(a===y&&b===x))
      &&[...set].filter(p=>base.has(p)).length>=2
      &&strong.every(p=>set.has(p));
  });
}
const noteLen=list=>list.reduce((a,n)=>a+n.len,0);

function buildSong(song){
  const pickup=song.pickup?parseNotes(song.pickup):[];
  const pickLen=noteLen(pickup);
  const bars=[];
  for(let v=0;v<song.verses;v++){
    song.bars.forEach((bar,i)=>{
      let notes=parseNotes(bar.m);
      // Lặp lời: nhường cuối ô cho các nốt lấy đà của lượt sau
      if(pickLen&&v<song.verses-1&&i===song.bars.length-1){
        const last=notes.at(-1);
        notes=[...notes.slice(0,-1),{...last,len:last.len-pickLen},...pickup];
      }
      // Ô đầu và ô kết giữ nguyên để không mất cảm giác giọng
      const extra=i&&i<song.bars.length-1?theoryAlts(song,bar):[];
      const dyn=bar.m.split(/\s+/).filter(x=>x[0]==='@').map(x=>x.slice(1));
      bars.push({notes,dyn,t:bar.t||[[bar.c,song.meter]],c:bar.c,y:[...new Set([...bar.y,...extra])]});
    });
  }
  return{bars,pickup,pickLen};
}

/* ---------- Hợp âm ---------- */
function chordMidis(name){
  const m=/^([A-G])(♯|♭)?(m7|maj7|m6|m|7|6|dim|sus4)?$/.exec(name);
  const pc=(LET[m[1]]+(m[2]==='♯'?1:m[2]==='♭'?-1:0)+12)%12;
  const intervals={m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],m6:[0,3,7,9],6:[0,4,7,9],dim:[0,3,6],sus4:[0,5,7]}[m[3]]||[0,4,7];
  // Các bè trên nằm quanh C4–B4, dưới giai điệu; bass ở nốt gốc
  const upper=intervals.map(i=>60+(pc+i)%12).sort((a,b)=>a-b);
  return[45+(((pc-45)%12)+12)%12,...upper];
}

/* ---------- Trạng thái một lượt chơi ---------- */
let sg=null,songTimer=null,songRaf=null,chordVoices=[];

function voice(midi,instr,at,dur,gain){
  scheduleVoice(midi,instr,at,dur,gain);
  return activeVoices.at(-1);
}
function click(at,accent){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=accent?1500:1000;
  g.gain.setValueAtTime(accent?.12:.06,at);
  g.gain.exponentialRampToValueAtTime(.001,at+.05);
  o.connect(g);g.connect(master);
  o.start(at);o.stop(at+.06);
  const v={srcs:[o],fade:g};
  activeVoices.push(v);
  o.onended=()=>{activeVoices=activeVoices.filter(x=>x!==v)};
}
function playChordNow(name,dur){
  const t=ctx.currentTime;
  chordVoices.forEach(v=>{v.fade.gain.setTargetAtTime(0,t,.02)});
  chordVoices=chordMidis(name).map(m=>voice(m,S.instr,t+.01,dur,.55));
}

// Giao diện đang phát: khối gọn ở giữa màn hình, nút Dừng trên đầu trang
function setPlaying(on){
  $('#song').classList.toggle('playing',on);
  $('#songStop').hidden=!on;
  $('#songStop').setAttribute('aria-label','Dừng');$('#songBack').setAttribute('aria-label','Danh sách');
}

function stopSong(){
  setPlaying(false);
  clearInterval(songTimer);
  cancelAnimationFrame(songRaf);
  stopCur();orbOff();
  chordVoices=[];
  if(sg)sg.playing=false;
}

function openSong(li,si){
  stopSong();
  const song=MODES.accomp.levels[li].stages[si].song;
  S.mode='accomp';S.last={mode:'accomp',li,si};saveState();
  sg={li,si,song,playing:false,done:false,...buildSong(song)};
  renderSongReady();
  show('song');
}

const barsHTML=()=>`<div class="track"><div class="bars">${sg.bars.map((_,i)=>
  `<button type="button" class="barcell" data-bar="${i}"><i>${i+1}</i><span class="beats">${'<s></s>'.repeat(beatInfo(sg.song).n)}</span><b></b><small></small></button>`).join('')}</div></div>`;

// Khi phát: ô nhịp chạy ngang, vạch phách đứng yên. pos = số ô đã trôi qua vạch
const PLAYHEAD=.3;
function moveStrip(pos){
  const track=document.querySelector('.track.strip'),cell=track?.querySelector('.barcell');
  if(!cell)return;
  const bars=cell.parentElement,step=cell.offsetWidth+(parseFloat(getComputedStyle(bars).columnGap)||0);
  // Máy bật "giảm chuyển động": nhảy từng ô thay vì trôi
  const p=matchMedia('(prefers-reduced-motion: reduce)').matches?Math.floor(Math.max(0,pos)):Math.max(-1.5,pos);
  bars.style.transform=`translate3d(${track.clientWidth*PLAYHEAD-p*step}px,0,0)`;
}
// Chấm xong: trở về dạng lưới để xem lại
function showGrid(){
  const track=document.querySelector('.track');
  if(!track)return;
  track.classList.remove('strip');
  track.firstElementChild.style.transform='';
}

/* ---------- Bảng hợp âm cố định: cột Chủ · Hạ át · Át ---------- */
// Bài đổi giữa thứ và trưởng cùng chủ âm (Am ↔ A): tách hàng trưởng, hàng thứ
const PARALLEL=new Set(['Lên Đền Thánh 2','Lễ Vật Tình Yêu','Biết Chúa, Biết Con','Bài ca không quên',
  'Bài ca dâng hiến 2','Bước theo Thầy','Chúa đã xức dầu','Chứng nhân Tin Mừng']);
const PAD_KEYS=['1234567890','QWERTYUIOP','ASDFGHJKL'];
function chordRows(song){
  const tonic=pcOf(song.key.replace(/m$/,'')),isMinor=c=>/^[A-G][♯♭]?m(?!aj)/.test(c);
  const par=PARALLEL.has(song.title);
  const base=par?tonic:(tonic+(/m$/.test(song.key)?3:0))%12;   // giọng thứ: lấy giọng trưởng song song
  const col=(c,shift)=>[0,5,7].indexOf((pcOf(c)-base-shift+24)%12);
  const rows=[[[],[],[]],[[],[],[]]],rest=[];
  song.chords.forEach(c=>{
    let r,i;
    if(par){r=isMinor(c)?1:0;i=col(c,0)}
    else{r=0;i=col(c,0);if(i<0){r=1;i=col(c,9)}}
    i<0?rest.push(c):rows[r][i].push(c);
  });
  // Trong mỗi ô: hàng trưởng để hợp âm trưởng trước, hàng thứ để hợp âm thứ trước
  rows.forEach((row,r)=>row.forEach(cell=>cell.sort((a,b)=>
    (isMinor(a)!==!!r)-(isMinor(b)!==!!r)||a.length-b.length||a.localeCompare(b))));
  rest.sort((a,b)=>(pcOf(a)-base+12)%12-(pcOf(b)-base+12)%12||a.length-b.length);
  return{rows:rows.filter(r=>r.some(cell=>cell.length)),rest};
}
function padHTML(song){
  const {rows,rest}=chordRows(song);
  let line=0,n=0;
  const btn=c=>{const k=PAD_KEYS[line]?.[n++]||'';return `<button type="button" class="nb" data-chord="${c}" data-key="${k}">${c}</button>`};
  const next=html=>{line++;n=0;return html};
  return `<div class="pad">${rows.map(r=>next(`<div class="padrow">${r.map(cell=>`<div class="padcell">${cell.map(btn).join('')}</div>`).join('')}</div>`)).join('')
    }${rest.length?`<div class="padrest">${rest.map(btn).join('')}</div>`:''}</div>`;
}

function renderSongReady(){
  const {song}=sg;
  sg.done=false;
  $('#songTitle').textContent=song.title;
  $('#songInfo').textContent=`Giọng ${song.key} · nhịp ${timeSig(song)} · ${sg.bars.length} ô nhịp`;
  const seg=(label,set,list)=>`<h3 class="qh">${label}</h3><div class="seg wrap" data-songset="${set}">${list.map(([v,text])=>
    `<button type="button" data-v="${v}" class="${String(S[set])===String(v)?'act':''}">${text}</button>`).join('')}</div>`;
  $('#songBody').innerHTML=`<div class="card">
    ${seg('Tốc độ','songBpm',SONG_BPMS.map((b,i)=>[b,`${['Chậm','Vừa','Nhanh'][i]} ${b}`]))}
    <div class="durrow bpmrow">
      <button type="button" data-bpm-step="-1" aria-label="Giảm 1 BPM">−</button>
      <div class="durbox"><input id="bpmInput" class="durinput" type="number" inputmode="numeric" min="${MIN_BPM}" max="${MAX_BPM}" step="1" value="${S.songBpm}" aria-label="Nhập tốc độ BPM"><span>BPM</span></div>
      <button type="button" data-bpm-step="1" aria-label="Tăng 1 BPM">+</button>
    </div>
    <p class="note" id="barSecs">${barSecsText()}</p>
    ${seg('Giọng hát giai điệu','melodyInstr',MELODY_INSTR.map(k=>[k,INSTR[k].name]))}
    ${seg('Gõ nhịp','songClick',[[true,'Bật'],[false,'Tắt']])}
    </div>
    <p class="note">Hợp âm vang bằng nhạc cụ trong Cài đặt: ${escapeHtml(INSTR[S.instr].name)}.</p>
    <button type="button" class="primary" id="songStart">Bắt đầu</button>
    <button type="button" class="secondary" id="songDemo">Nghe mẫu</button>
    <p class="note">Nghe mẫu phát cả bài kèm hợp âm chuẩn và hiện sẵn đáp án, không tính điểm.</p>`;
  $('#songPad').innerHTML='';
}

function startSong(demo=false){
  ensureCtx();
  if(ctx.state!=='running'){ctx.resume().then(()=>{if(ctx.state==='running')startSong(demo)}).catch(()=>{});return}
  stopSong();
  const {song,bars,pickup,pickLen}=sg;
  const beat=60/S.songBpm,barDur=song.meter*beat;
  const t0=ctx.currentTime+.15;
  // Hợp âm chủ lấy giọng, rồi đếm một ô nhịp
  const countAt=t0+1.6;
  const start=countAt+barDur;
  const events=[],bi=beatInfo(song);
  const clicks=from=>{for(let i=0;i<bi.n;i++)events.push({at:from+i*bi.unit*beat,click:true,accent:bi.accent(i)})};
  clicks(countAt);
  let at=start-pickLen*beat;
  pickup.forEach(n=>{events.push({at,midi:n.midi,dur:n.len*beat});at+=n.len*beat});
  let level=DYN[song.dyn]||DYN.mf;
  bars.forEach((bar,b)=>{
    at=start+b*barDur;
    bar.dyn.forEach(d=>{if(DYN[d])level=DYN[d]});
    const ramp=bar.dyn.includes('<')?.35:bar.dyn.includes('>')?-.35:0;
    const gainAt=t=>level*(1+ramp*t/song.meter);
    if(S.songClick)clicks(at);
    if(demo)barChords(bar).forEach(e=>events.push({at:at+e.t*beat,chord:e.chord,dur:e.len*beat,gain:.55*level}));
    let t=0;
    bar.notes.forEach(n=>{
      if(n.midi!=null)events.push({at,midi:n.midi,dur:n.len*beat,hold:n.hold,gain:gainAt(t)*beatWeight(t,song)*(n.accent||1)});
      at+=n.len*beat;t+=n.len;
    });
  });
  events.sort((a,b)=>a.at-b.at);

  Object.assign(sg,{playing:true,done:false,demo,beat,barDur,start,countAt,answers:bars.map(()=>null),closed:0,cursor:-1,pickedBar:null});
  chordMidis(song.key).forEach(m=>voice(m,S.instr,t0,1.3,.55));
  // Xếp lịch cuốn chiếu để không tạo hàng trăm nguồn âm cùng lúc
  let next=0;
  const pump=()=>{
    while(next<events.length&&events[next].at<ctx.currentTime+.6){
      const e=events[next++];
      if(e.click)click(e.at,e.accent);
      else if(e.chord)chordMidis(e.chord).forEach(m=>voice(m,S.instr,e.at,e.dur*.95,e.gain));
      else voice(e.midi,S.melodyInstr,e.at,Math.max(.12,e.dur*(e.hold||.95)),e.gain??.9);
    }
  };
  pump();
  songTimer=setInterval(pump,100);

  $('#songBody').innerHTML=`<p class="songnow" id="songNow" aria-live="polite">Lấy giọng ${song.key}…</p>${barsHTML()}`;
  document.querySelector('.track').classList.add('strip');
  setPlaying(true);
  if(demo){
    document.querySelectorAll('.barcell').forEach((el,i)=>fillBeats(el,bars[i]));
    $('#songPad').innerHTML=`<div class="actions"><button type="button" class="primary" id="songPlay">Bắt đầu chơi</button></div>`;
  }else $('#songPad').innerHTML=padHTML(song);
  songRaf=requestAnimationFrame(songTick);
}

// Thời điểm người nghe thực sự đang nghe (bù độ trễ loa / Bluetooth)
const heardTime=()=>ctx.currentTime-(ctx.outputLatency||0);

function songTick(){
  if(!sg?.playing)return;
  const t=heardTime(),{start,barDur,bars,beat,countAt}=sg;
  while(sg.closed<bars.length&&t>start+(sg.closed+1)*barDur+GRACE){
    if(!sg.demo&&!sg.answers[sg.closed]){sg.answers[sg.closed]={pick:null,grade:'no'};paintBar(sg.closed)}
    sg.closed++;
  }
  const cur=t<start?-1:Math.min(bars.length-1,Math.floor((t-start)/barDur));
  const now=$('#songNow');
  if(t<start){
    const text=t<countAt?`Lấy giọng ${sg.song.key}…`:`Vào nhịp: ${Math.min(beatInfo(sg.song).n,Math.floor((t-countAt)/(beatInfo(sg.song).unit*beat))+1)}`;
    if(now.textContent!==text)now.textContent=text;
  }else if(cur!==sg.cursor){
    sg.cursor=cur;
    now.textContent=`Ô nhịp ${cur+1}/${bars.length}`;
    document.querySelectorAll('.barcell').forEach((el,i)=>el.classList.toggle('now',i===cur));
  }
  moveStrip((t-start)/barDur);
  // Ô sẽ nhận cú bấm, nếu khác ô đang phát
  const aim=sg.demo?-1:tapTarget(t);
  document.querySelectorAll('.barcell').forEach((el,i)=>el.classList.toggle('target',i===aim&&i!==cur&&!sg.answers[i]));
  if(sg.pickedBar!=null&&cur>sg.pickedBar){
    document.querySelector('.pad .nb.picked')?.classList.remove('picked');sg.pickedBar=null;
  }
  // Ô phách đang chạy
  const on=cur<0?null:document.querySelectorAll('.barcell')[cur]?.querySelectorAll('.beats s')
    [Math.floor((t-start-cur*barDur)/(beatInfo(sg.song).unit*beat))]||null;
  const prev=document.querySelector('.beats s.on');
  if(prev!==on){prev?.classList.remove('on');on?.classList.add('on')}
  if(sg.closed>=bars.length){
    if(sg.demo){stopSong();renderSongReady()}else finishSong();
    return;
  }
  songRaf=requestAnimationFrame(songTick);
}

// Ô nhịp mà cú chạm lúc t được tính cho; -1 nếu chưa tới bài
function tapTarget(t){
  const {start,barDur,answers}=sg,n=answers.length;
  const pos=(t-start)/barDur;
  let i=Math.floor(pos);
  if(i<0)return (start-t)<=EARLY?0:-1;
  const into=t-start-i*barDur;
  if(i>0&&into<=GRACE&&!answers[i-1])return i-1;
  if(i<n-1&&answers[i]&&barDur-into<=EARLY)return i+1;
  return Math.min(i,n-1);
}

const gradeChord=(bar,pick)=>pick===bar.c?'ok':bar.y.includes(pick)?'alt':'no';

function tapChord(name){
  if(!sg?.playing||sg.demo)return;
  const t=heardTime(),i=tapTarget(t);
  if(i<0||sg.answers[i])return;
  sg.answers[i]={pick:name,grade:gradeChord(sg.bars[i],name)};
  paintBar(i);
  // Phím vừa bấm sáng đến hết ô nhịp
  document.querySelectorAll('.pad .nb').forEach(k=>k.classList.toggle('picked',k.dataset.chord===name));
  sg.pickedBar=i;
  playChordNow(name,Math.max(.4,sg.start+(i+1)*sg.barDur-t));
}

function paintBar(i){
  const el=document.querySelector(`.barcell[data-bar="${i}"]`),a=sg.answers[i],bar=sg.bars[i];
  if(!el||!a)return;
  el.classList.add(a.grade);
  fillBeats(el,bar);   // đã chấm: hiện hợp âm chuẩn đúng phách
  el.querySelector('b').textContent=a.pick||'–';
  // Vàng và đỏ: hiện thêm hợp âm chuẩn
  el.querySelector('small').textContent=a.grade==='ok'?'':`→ ${bar.c}`;
}

function finishSong(){
  sg.playing=false;sg.done=true;
  clearInterval(songTimer);cancelAnimationFrame(songRaf);
  setPlaying(false);
  showGrid();
  const n=sg.bars.length;
  const count=g=>sg.answers.filter(a=>a.grade===g).length;
  const ok=count('ok'),alt=count('alt'),acc=Math.round((ok+alt*ALT_POINT)/n*100);
  const id=MODES.accomp.levels[sg.li].stages[sg.si].id;
  progress[id]=Math.max(progress[id]||0,acc);
  saveState();
  document.querySelectorAll('.barcell,.beats s').forEach(el=>el.classList.remove('now','on'));
  $('#songNow').innerHTML=`<b>${acc}%</b> · ${acc>=PASS?'Đạt':'Cần luyện thêm'}<br><small>Xanh ${ok} · Vàng ${alt} · Đỏ ${n-ok-alt}. Chạm một ô để nghe lại với hợp âm chuẩn.</small>`;
  $('#songNow').scrollIntoView({block:'nearest'});
  $('#songPad').innerHTML=`<div class="actions"><button type="button" class="primary" id="songAgain">Chơi lại</button>
    <button type="button" class="secondary" id="songList">Về danh sách</button></div>`;
}

function replayBar(i){
  if(!sg?.done)return;
  ensureCtx();stopCur();chordVoices=[];
  const bar=sg.bars[i],beat=sg.beat,t=ctx.currentTime+.05;
  barChords(bar).forEach(e=>chordMidis(e.chord).forEach(m=>voice(m,S.instr,t+e.t*beat,e.len*beat,.55)));
  let at=t;
  bar.notes.forEach(n=>{if(n.midi!=null)voice(n.midi,S.melodyInstr,at,n.len*beat*.95,1);at+=n.len*beat});
}

function leaveSong(){
  stopSong();
  openLevel=sg?sg.li:0;sg=null;
  renderHome();show('home');
}

$('#song').addEventListener('click',e=>{
  if(!sg)return;
  const set=e.target.closest('[data-songset] button');
  if(set){
    const key=set.parentElement.dataset.songset,v=set.dataset.v;
    S[key]=key==='songBpm'?+v:key==='songClick'?v==='true':v;
    saveState();renderSongReady();
    return;
  }
  const step=e.target.closest('[data-bpm-step]');
  if(step)return setBpm(S.songBpm+ +step.dataset.bpmStep);
  const chord=e.target.closest('[data-chord]');
  if(chord&&e.detail===0){tapChord(chord.dataset.chord);return}   // bàn phím
  const cell=e.target.closest('[data-bar]');
  if(cell)return replayBar(+cell.dataset.bar);
  if(e.target.closest('#songStart')||e.target.closest('#songAgain')||e.target.closest('#songPlay'))return startSong();
  if(e.target.closest('#songDemo'))return startSong(true);
  if(e.target.closest('#songStop')){stopSong();renderSongReady()}
  if(e.target.closest('#songList')||e.target.closest('#songBack'))leaveSong();
});
// Gõ số: nhận ngay khi nằm trong giới hạn, rời ô thì tự đưa về giới hạn
$('#song').addEventListener('input',e=>{
  if(e.target.id!=='bpmInput')return;
  const v=Number(e.target.value);
  if(Number.isInteger(v)&&v>=MIN_BPM&&v<=MAX_BPM){S.songBpm=v;saveState();syncBpm()}
});
$('#song').addEventListener('change',e=>{
  if(e.target.id==='bpmInput')setBpm(e.target.value||S.songBpm);
});
// Chấm ngay khi ngón tay chạm xuống, không đợi nhấc lên
$('#song').addEventListener('pointerdown',e=>{
  const chord=e.target.closest('[data-chord]');
  if(chord){ensureCtx();tapChord(chord.dataset.chord)}
});
document.addEventListener('keydown',e=>{
  if(!sg?.playing||!$('#sheet').hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  // Mỗi hàng phím ứng với một hàng hợp âm: số · QWE · ASD
  const key=e.code.replace(/^(Digit|Numpad|Key)/,'');
  const b=key.length===1&&document.querySelector(`.pad .nb[data-key="${key}"]`);
  if(b){e.preventDefault();tapChord(b.dataset.chord)}
  else if(e.key==='Escape'){stopSong();renderSongReady()}
});
// Rời tab hay khoá màn hình: huỷ lượt đang chơi
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&sg?.playing){stopSong();renderSongReady()}
});
