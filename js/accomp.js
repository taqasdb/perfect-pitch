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
const beatWeight=(t,song)=>t<.01?1:song.ts==='6/8'?(Math.abs(t-1.5)<.01?.86:.76):Math.abs(t-(song.meter===4?2:-9))<.01?.93:.83;

/* ---------- Chia ô theo phách ---------- */
const timeSig=song=>song.ts||`${song.meter}/4`;
// unit: độ dài một phách (nốt đen = 1). Nhịp 6/8 đếm 2 phách kép, mỗi phách 3 móc đơn
function beatInfo(song){
  if(timeSig(song)==='6/8')return{n:2,unit:1.5,sub:3,accent:i=>i===0};
  const [n,d]=timeSig(song).split('/').map(Number);
  return{n,unit:4/d,sub:1,accent:i=>i===0};
}
const beatsHTML=song=>{const {n,sub}=beatInfo(song);return`<s>${sub>1?'<u></u>'.repeat(sub):''}</s>`.repeat(n)};
// Tên hợp âm đặt đúng vị trí đổi trong ô, kể cả giữa một phách
function fillBeats(cell,bar){
  const box=cell.querySelector('.beats');
  box.querySelectorAll('em').forEach(e=>e.remove());
  let t=0;
  bar.t.forEach(([name,len])=>{
    const e=document.createElement('em');
    e.textContent=name;e.style.left=`${t/sg.song.meter*100}%`;e.style.width=`${len/sg.song.meter*100}%`;
    box.append(e);t+=len;
  });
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
let sg=null,beatTimer=null,songTimer=null,songRaf=null,chordVoices=[];

function voice(midi,instr,at,dur,gain){
  scheduleVoice(midi,instr,at,dur,gain);
  return activeVoices.at(-1);
}
function click(at,accent,soft){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=accent?1500:1000;
  g.gain.setValueAtTime(soft?(accent?.06:.028):(accent?.12:.06),at);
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

/* ---------- Đón nhịp: chọn trước, chốt đúng đầu ô ---------- */
const LOCK=.05;   // chốt trước đầu ô chừng này (giây) để kịp xếp lịch âm thanh
const PICK_MODES=[['listen','Nghe rồi chọn'],['beat','Đón nhịp']];
const BEAT_STYLES=[['harm','Cùng lúc'],['arp','Rải'],['mute','Tắt']];
const modeText=()=>sg.mode==='beat'
  ?`Đón nhịp (${BEAT_STYLES.find(x=>x[0]===sg.style)[1].toLowerCase()})`:'Nghe rồi chọn';
// Thời điểm và độ dài của ô b
const barTime=b=>({at:sg.start+b*sg.barDur,dur:sg.barDur});
function markKey(name){
  document.querySelectorAll('.pad .nb').forEach(k=>k.classList.toggle('picked',k.dataset.chord===name));
}
function playBeatChord(name,at,dur){
  if(sg.style==='mute')return;
  const midis=chordMidis(name),gap=sg.style==='arp'?Math.min(.22,dur/(midis.length+1)):0;
  midis.forEach((m,i)=>voice(m,S.instr,at+i*gap,Math.max(.3,dur*.95-i*gap),.55));
}
function lockBar(){
  if(!sg?.playing||sg.demo||sg.mode!=='beat')return;
  while(sg.lockNext<sg.bars.length){
    const i=sg.lockNext,{at,dur}=barTime(i);
    if(ctx.currentTime<at-LOCK)break;
    const pick=sg.queued;
    sg.answers[i]=pick?{pick,grade:gradeChord(sg.bars[i],pick)}:{pick:null,grade:'no',miss:true};
    if(pick)playBeatChord(pick,Math.max(at,ctx.currentTime),dur);
    sg.queued=null;sg.lockNext++;
    paintBar(i);markKey(null);showHands();
  }
}

// Giao diện đang phát: khối gọn ở giữa màn hình, nút Dừng trên đầu trang
function setPlaying(on){
  $('#song').classList.toggle('playing',on);
  for(const id of['#songPause','#songStop','#songSet'])$(id).hidden=!on;
  if(!on)closeSongSheet();
  $('#songStop').setAttribute('aria-label','Dừng');$('#songBack').setAttribute('aria-label','Danh sách');
}

function stopSong(){
  setPlaying(false);
  clearInterval(songTimer);
  cancelAnimationFrame(songRaf);
  stopCur();orbOff();
  chordVoices=[];
  clearInterval(beatTimer);
  // Dừng hay tạm dừng đều bỏ hợp âm đang chờ
  if(sg){sg.playing=false;sg.queued=null;sg.lastPick=null;sg.pickedBar=null;markKey(null)}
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
  `<button type="button" class="barcell" data-bar="${i}"><i>${i+1}</i><span class="beats${beatInfo(sg.song).sub>1?' compound':''}">${beatsHTML(sg.song)}</span><b></b><small></small></button>`).join('')}</div></div>`;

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

/* ---------- Bảng hợp âm: 7 cột theo bậc ---------- */
// Bài đổi giữa thứ và trưởng cùng chủ âm (Am ↔ A): hai khối
const PARALLEL=new Set(['Lên Đền Thánh 2','Lễ Vật Tình Yêu','Biết Chúa, Biết Con','Bài ca không quên',
  'Bài ca dâng hiến 2','Bước theo Thầy','Chúa đã xức dầu','Chứng nhân Tin Mừng']);
const SCALE={major:{steps:[0,2,4,5,7,9,11],q:['','m','m','','','m','dim']},
  minor:{steps:[0,2,3,5,7,8,10],q:['m','dim','','m','m','','']}};
const suffix=c=>c.replace(/^[A-G][♯♭]?/,'');
function spell(tonicName,step,i){
  const L='CDEFGAB',N=[0,2,4,5,7,9,11],li=(L.indexOf(tonicName[0])+i)%7;
  const d=(pcOf(tonicName)+step-N[li]+18)%12-6;
  return L[li]+(d===1?'♯':d===-1?'♭':d===2?'♯♯':d===-2?'♭♭':'');
}
function chordBlocks(song){
  const tonic=song.key.replace(/m$/,'');
  const modes=PARALLEL.has(song.title)?['minor','major']:[/m$/.test(song.key)?'minor':'major'];
  const blocks=modes.map(m=>({steps:SCALE[m].steps,mode:m,out:[],cols:SCALE[m].steps.map((st,i)=>{
    const q=SCALE[m].q[i],pc=(pcOf(tonic)+st)%12;
    const own=song.chords.find(c=>pcOf(c)===pc&&suffix(c)===q);
    return{pc,q,list:[own||spell(tonic,st,i)+q]};
  })}));
  const colOf=(b,c)=>b.cols.find(x=>x.pc===pcOf(c));
  song.chords.forEach(c=>{
    const exact=blocks.filter(b=>b.cols.some(x=>x.list[0]===c));
    let to=blocks.filter(b=>colOf(b,c));
    const dominant=(pcOf(c)-pcOf(tonic)+12)%12===7&&/^7?$/.test(suffix(c));
    if(!dominant){
      if(exact.length)to=exact;
      else if(to.length>1)to=to.filter(b=>b.mode===(/^m(?!aj)/.test(suffix(c))?'minor':'major'));
    }
    if(!to.length)blocks.at(-1).out.push(c);
    to.forEach(b=>{const x=colOf(b,c);if(!x.list.includes(c))x.list.push(c)});
  });
  blocks.forEach(b=>b.cols.forEach(x=>x.list=[x.list[0],...x.list.slice(1).sort((p,q)=>p.length-q.length||p.localeCompare(q))]));
  return blocks;
}
function padHTML(song){
  const keys=['1234567','QWERTYU'],more=[...'ASDFGHJKLZXCVBNM'];
  const btn=(c,k='',cls='')=>`<button type="button" class="nb ${cls}" data-chord="${c}" data-key="${k}">${c}</button>`;
  return `<div class="pad">${chordBlocks(song).map((b,n)=>`<div class="block"><div class="degrees">${b.cols.map((x,i)=>
    `<div class="degree">${x.list.map((c,j)=>btn(c,j?more.shift():keys[n][i])).join('')}</div>`).join('')}</div>${
    b.out.length?`<div class="padrest">${b.out.map(c=>btn(c,more.shift())).join('')}</div>`:''}</div>`).join('')}</div>`;
}

/* ---------- Thanh điều khiển khi đang phát, thế bấm ---------- */
function zoneHTML(){
  return `<div class="chordzone${S.hand?'':' nohand'}">
    <div class="queue" aria-live="polite"><small>${sg.mode==='beat'?'Hợp âm chờ':'Hợp âm đang chọn'}</small><b id="queued">–</b></div>
    <div id="hands"></div>
  </div>`;
}
// Không lộ đáp án: khi chơi chỉ hiện hợp âm vừa bấm; Nghe mẫu hiện hợp âm đang phát và kế tiếp
function showHands(){
  const box=$('#hands');if(!box)return;
  let list=[],shown=sg.mode==='beat'?sg.queued:sg.lastPick;
  if(sg.demo){
    const all=sg.bars.flatMap((bar,b)=>barChords(bar).map(e=>({c:e.chord,at:b*sg.song.meter+e.t})));
    const pos=sg.playing?(heardTime()-sg.start)/sg.beat:0;
    let i=0;while(i+1<all.length&&all[i+1].at<=pos)i++;
    const next=all.slice(i+1).find(e=>e.c!==all[i].c);
    shown=all[i].c;
    if(S.hand)list=[[all[i].c,'Đang phát'],...(next?[[next.c,'Kế tiếp']]:[])];
  }else if(S.hand&&shown)list=[[shown,'']];
  const q=$('#queued');
  if(q){
    q.textContent=shown||'–';
    if(sg.demo)q.previousElementSibling.textContent='Đang phát';
  }
  const sig=S.hand+list.join();
  if(box.dataset.sig!==sig){
    box.dataset.sig=sig;
    box.innerHTML=list.map(([c,l])=>handHTML(c,l)).join('')
      ||`<p class="note">${S.hand?'Chưa chọn hợp âm':'Thế bấm đang tắt'}</p>`;
  }
}
const infoText=()=>`Giọng ${sg.song.key} · nhịp ${timeSig(sg.song)} · ♩=${S.songBpm} · ${sg.bars.length} ô nhịp`;
// Nút trên đầu trang theo trạng thái đang phát / tạm dừng
function syncHead(){
  const paused=sg.paused!=null,b=$('#songPause');
  b.textContent=(paused?'▶':'⏸')+'\uFE0E';
  b.setAttribute('aria-label',paused?'Tiếp tục':'Tạm dừng');
}
const togglePause=()=>sg.paused==null?pauseSong():startSong(sg.demo,sg.paused);

/* ---------- Bảng Cài đặt trong bài ---------- */
function renderSongSheet(){
  const seg=(label,key,list)=>`<h3 class="qh">${label}</h3><div class="seg wrap">${list.map(([v,text])=>
    `<button type="button" data-opt="${key}" data-v="${v}" class="${String(S[key])===String(v)?'act':''}">${text}</button>`).join('')}</div>`;
  $('#songSheet').innerHTML=`<div class="sheetbox" role="dialog" aria-label="Cài đặt">
    <div class="sheethead"><b>Cài đặt</b><button type="button" class="ghost" data-sheet="close">Đóng</button></div>
    <h3 class="qh">Tốc độ (♩)</h3>
    <div class="durrow bpmrow">
      <button type="button" data-live-step="-1" aria-label="Giảm 1 BPM">−</button>
      <div class="durbox"><input id="liveBpm" class="durinput" type="number" inputmode="numeric" min="${MIN_BPM}" max="${MAX_BPM}" step="1" value="${S.songBpm}" aria-label="Nhập tốc độ BPM"><span>BPM</span></div>
      <button type="button" data-live-step="1" aria-label="Tăng 1 BPM">+</button>
    </div>
    ${seg('','songBpm',SONG_BPMS.map((b,i)=>[b,`${['Chậm','Vừa','Nhanh'][i]} ${b}`])).replace('<h3 class="qh"></h3>','')}
    ${seg('Gõ nhịp','songClick',[[true,'Bật'],[false,'Tắt']])}
    ${seg('Thế bấm','hand',Object.entries(HANDS))}
    ${sg.mode==='beat'&&!sg.demo?seg('Kiểu phát hợp âm','beatStyle',BEAT_STYLES):''}
    <p class="note">Bài đang tạm dừng. Đóng bảng rồi bấm ▶ để chơi tiếp.</p>
  </div>`;
}
function openSongSheet(){
  if(sg.playing)pauseSong();
  renderSongSheet();$('#songSheet').hidden=false;
}
function closeSongSheet(){$('#songSheet').hidden=true}
// Đổi tuỳ chọn khi đang tạm dừng: áp dụng lúc chơi tiếp
function setLive(key,v){
  if(key==='songBpm')S.songBpm=clampBpm(v);
  else S[key]=key==='songClick'?v==='true':v;
  if(key==='beatStyle')sg.style=S.beatStyle;
  saveState();
  $('#songInfo').textContent=infoText();
  document.querySelector('.chordzone')?.classList.toggle('nohand',!S.hand);
  showHands();
}
function pauseSong(){
  if(!sg?.playing)return;
  const at=Math.max(sg.from,sg.cursor);
  stopSong();setPlaying(true);
  sg.paused=at;syncHead();showHands();
  $('#songNow').textContent=`Đã tạm dừng ở ô ${at+1}`;
}
function renderSongReady(){
  const {song}=sg;
  sg.done=false;
  $('#songTitle').textContent=song.title;
  $('#songInfo').textContent=infoText();
  const seg=(label,set,list)=>`<h3 class="qh">${label}</h3><div class="seg wrap" data-songset="${set}">${list.map(([v,text])=>
    `<button type="button" data-v="${v}" class="${String(S[set])===String(v)?'act':''}">${text}</button>`).join('')}</div>`;
  $('#songBody').innerHTML=`<div class="card">
    ${seg('Chế độ chọn hợp âm','songPick',PICK_MODES)}
    ${S.songPick==='beat'?seg('Kiểu phát hợp âm','beatStyle',BEAT_STYLES)+'<p class="note">Chọn trước hợp âm cho ô kế tiếp; đến đầu ô hợp âm được chốt và phát.</p>':''}
    ${seg('Tốc độ','songBpm',SONG_BPMS.map((b,i)=>[b,`${['Chậm','Vừa','Nhanh'][i]} ${b}`]))}
    <div class="durrow bpmrow">
      <button type="button" data-bpm-step="-1" aria-label="Giảm 1 BPM">−</button>
      <div class="durbox"><input id="bpmInput" class="durinput" type="number" inputmode="numeric" min="${MIN_BPM}" max="${MAX_BPM}" step="1" value="${S.songBpm}" aria-label="Nhập tốc độ BPM"><span>BPM</span></div>
      <button type="button" data-bpm-step="1" aria-label="Tăng 1 BPM">+</button>
    </div>
    <p class="note" id="barSecs">${barSecsText()}</p>
    ${seg('Giọng hát giai điệu','melodyInstr',MELODY_INSTR.map(k=>[k,INSTR[k].name]))}
    ${seg('Gõ nhịp','songClick',[[true,'Bật'],[false,'Tắt']])}
    ${seg('Thế bấm','hand',Object.entries(HANDS))}
    </div>
    <p class="note">Hợp âm vang bằng nhạc cụ trong Cài đặt: ${escapeHtml(INSTR[S.instr].name)}.</p>
    <button type="button" class="primary" id="songStart">Bắt đầu</button>
    <button type="button" class="secondary" id="songDemo">Nghe mẫu</button>
    <p class="note">Nghe mẫu phát cả bài kèm hợp âm chuẩn và hiện sẵn đáp án, không tính điểm.</p>`;
  $('#songPad').innerHTML='';
}

function startSong(demo=false,from=0){
  ensureCtx();
  if(ctx.state!=='running'){ctx.resume().then(()=>{if(ctx.state==='running')startSong(demo,from)}).catch(()=>{});return}
  const resume=from>0||sg.paused!=null,old=resume?sg.answers:null,oldMin=resume?sg.minBpm:S.songBpm;
  stopSong();
  const {song,bars,pickup,pickLen}=sg;
  const beat=60/S.songBpm,barDur=song.meter*beat,m=song.meter;
  const t0=ctx.currentTime+.15;
  // Bài mới: hợp âm chủ lấy giọng rồi đếm một ô; vào lại: chỉ đếm một ô
  const countAt=t0+(resume?0:1.6);
  const start=countAt+barDur-from*barDur;
  // Mọi sự kiện ghi theo phách (p) để đổi tốc độ giữa chừng
  const events=[],bi=beatInfo(song);
  const clicks=(p,count)=>{for(let i=0;i<bi.n;i++)events.push({p:p+i*bi.unit,click:true,count,accent:bi.accent(i)})};
  clicks((from-1)*m,true);
  let p=-pickLen;
  if(!from)pickup.forEach(n=>{events.push({p,midi:n.midi,len:n.len});p+=n.len});
  let level=DYN[song.dyn]||DYN.mf;
  bars.forEach((bar,b)=>{
    bar.dyn.forEach(d=>{if(DYN[d])level=DYN[d]});
    if(b<from)return;
    const ramp=bar.dyn.includes('<')?.35:bar.dyn.includes('>')?-.35:0;
    clicks(b*m);
    if(demo)barChords(bar).forEach(e=>events.push({p:b*m+e.t,chord:e.chord,len:e.len,gain:.55*level}));
    let t=0;
    bar.notes.forEach(n=>{
      if(n.midi!=null)events.push({p:b*m+t,midi:n.midi,len:n.len,hold:n.hold,gain:level*(1+ramp*t/m)*beatWeight(t,song)*(n.accent||1)});
      t+=n.len;
    });
  });
  events.sort((a,b)=>a.p-b.p);

  // Chế độ chốt lúc bắt đầu bài, giữ nguyên khi vào lại
  if(!resume){sg.mode=S.songPick;sg.style=S.beatStyle}
  Object.assign(sg,{playing:true,done:false,demo,from,paused:null,queued:null,lockNext:from,minBpm:Math.min(oldMin,S.songBpm),
    beat,barDur,start,countAt,lastPick:null,pickedBar:null,cursor:-1,closed:from,
    answers:bars.map((_,i)=>old&&i<from?old[i]:null)});
  if(!resume)chordMidis(song.key).forEach(x=>voice(x,S.instr,t0,1.3,.55));
  // Xếp lịch cuốn chiếu để không tạo hàng trăm nguồn âm cùng lúc
  let next=0;
  const pump=()=>{
    while(next<events.length){
      const e=events[next],len=sg.beat;
      const at=sg.start+e.p*len;
      if(at>=ctx.currentTime+.6)break;
      next++;
      if(e.click){if(e.count||S.songClick)click(at,e.accent,timeSig(song)==='6/8')}
      else if(e.chord)chordMidis(e.chord).forEach(x=>voice(x,S.instr,at,e.len*len*.95,e.gain));
      else voice(e.midi,S.melodyInstr,at,Math.max(.12,e.len*len*(e.hold||.95)),e.gain??.9);
    }
  };
  pump();
  songTimer=setInterval(pump,100);
  beatTimer=setInterval(lockBar,15);

  $('#songBody').innerHTML=`<p class="songnow" id="songNow" aria-live="polite">${resume?'Vào lại…':`Lấy giọng ${song.key}…`}</p>${barsHTML()}`;
  document.querySelector('.track').classList.add('strip');
  setPlaying(true);syncHead();closeSongSheet();
  $('#songInfo').textContent=infoText();
  if(demo)document.querySelectorAll('.barcell').forEach((el,i)=>fillBeats(el,bars[i]));
  else sg.answers.forEach((a,i)=>{if(a)paintBar(i)});
  $('#songPad').innerHTML=zoneHTML()+(demo?`<div class="actions"><button type="button" class="primary" id="songPlay">Bắt đầu chơi</button></div>`:padHTML(song));
  showHands();
  songRaf=requestAnimationFrame(songTick);
}

// Thời điểm người nghe thực sự đang nghe (bù độ trễ loa / Bluetooth)
const heardTime=()=>ctx.currentTime-(ctx.outputLatency||0);

function songTick(){
  if(!sg?.playing)return;
  const t=heardTime();
  const {start,barDur,bars,beat,countAt,from}=sg,lead=start+from*barDur;
  while(sg.closed<bars.length&&t>start+(sg.closed+1)*barDur+GRACE){
    if(!sg.demo&&sg.mode!=='beat'&&!sg.answers[sg.closed]){sg.answers[sg.closed]={pick:null,grade:'no'};paintBar(sg.closed)}
    sg.closed++;
  }
  const cur=t<lead?-1:Math.min(bars.length-1,Math.floor((t-start)/barDur));
  const now=$('#songNow');
  if(t<lead){
    const text=t<countAt?`Lấy giọng ${sg.song.key}…`:`Vào nhịp: ${Math.min(beatInfo(sg.song).n,Math.floor((t-countAt)/(beatInfo(sg.song).unit*beat))+1)}`;
    if(now.textContent!==text)now.textContent=text;
  }else if(cur!==sg.cursor){
    sg.cursor=cur;
    now.textContent=`Ô nhịp ${cur+1}/${bars.length}`;
    document.querySelectorAll('.barcell').forEach((el,i)=>el.classList.toggle('now',i===cur));
  }
  moveStrip((t-start)/barDur);
  showHands();
  // Ô sẽ nhận cú bấm, nếu khác ô đang phát
  const aim=sg.demo?-1:sg.mode==='beat'?sg.lockNext:tapTarget(t);
  document.querySelectorAll('.barcell').forEach((el,i)=>el.classList.toggle('target',i===aim&&i!==cur&&!sg.answers[i]));
  if(sg.pickedBar!=null&&cur>sg.pickedBar){
    document.querySelector('.pad .nb.picked')?.classList.remove('picked');sg.pickedBar=null;
  }
  // Ô phách đang chạy
  const on=cur<0?null:document.querySelectorAll('.barcell')[cur]?.querySelectorAll('.beats s')
    [Math.floor((t-start-cur*barDur)/(beatInfo(sg.song).unit*beat))]||null;
  const prev=document.querySelector('.beats s.on');
  if(prev!==on){prev?.classList.remove('on');on?.classList.add('on')}
  const bi=beatInfo(sg.song),into=t-start-cur*barDur;
  const tick=on&&bi.sub>1?on.children[Math.floor(into/(bi.unit/bi.sub*beat))%bi.sub]:null;
  const old=document.querySelector('.beats u.on');
  if(old!==tick){old?.classList.remove('on');tick?.classList.add('on')}
  lockBar();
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
  if(pos<sg.from)return (start+sg.from*barDur-t)<=EARLY?sg.from:-1;
  const into=t-start-i*barDur;
  if(i>0&&into<=GRACE&&!answers[i-1])return i-1;
  if(i<n-1&&answers[i]&&barDur-into<=EARLY)return i+1;
  return Math.min(i,n-1);
}

const gradeChord=(bar,pick)=>pick===bar.c?'ok':bar.y.includes(pick)?'alt':'no';

function tapChord(name){
  if(!sg?.playing||sg.demo)return;
  if(sg.mode==='beat'){
    // Chỉ đưa vào khu chờ; đổi bao nhiêu lần cũng được cho đến đầu ô
    lockBar();
    if(sg.lockNext>=sg.bars.length)return;
    sg.queued=name;markKey(name);showHands();return;
  }
  const t=heardTime(),i=tapTarget(t);
  if(i<0||sg.answers[i])return;
  sg.answers[i]={pick:name,grade:gradeChord(sg.bars[i],name)};
  paintBar(i);
  // Phím vừa bấm sáng đến hết ô nhịp
  document.querySelectorAll('.pad .nb').forEach(k=>k.classList.toggle('picked',k.dataset.chord===name));
  sg.pickedBar=i;
  sg.lastPick=name;showHands();
  playChordNow(name,Math.max(.4,sg.start+(i+1)*sg.barDur-t));
}

function paintBar(i){
  const el=document.querySelector(`.barcell[data-bar="${i}"]`),a=sg.answers[i],bar=sg.bars[i];
  if(!el||!a)return;
  el.classList.add(a.grade);
  fillBeats(el,bar);   // đã chấm: hiện hợp âm chuẩn đúng phách
  el.querySelector('b').textContent=a.pick||(a.miss?'Miss':'–');
  // Vàng và đỏ: hiện thêm hợp âm chuẩn
  el.querySelector('small').textContent=a.grade==='ok'?'':`→ ${bar.c}`;
}

function finishSong(){
  sg.playing=false;sg.done=true;
  clearInterval(songTimer);clearInterval(beatTimer);cancelAnimationFrame(songRaf);
  setPlaying(false);
  showGrid();
  const n=sg.bars.length;
  const count=g=>sg.answers.filter(a=>a.grade===g).length;
  const ok=count('ok'),alt=count('alt'),acc=Math.round((ok+alt*ALT_POINT)/n*100);
  const id=MODES.accomp.levels[sg.li].stages[sg.si].id;
  progress[id]=Math.max(progress[id]||0,acc);
  saveState();
  document.querySelectorAll('.barcell,.beats s').forEach(el=>el.classList.remove('now','on'));
  $('#songNow').innerHTML=`<b>${acc}%</b> · ${sg.minBpm} BPM · ${acc>=PASS?'Đạt':'Cần luyện thêm'}<br><small>Chế độ: ${modeText()}<br>Xanh ${ok} · Vàng ${alt} · Đỏ ${n-ok-alt}${sg.mode==='beat'?` (Miss ${sg.answers.filter(a=>a.miss).length})`:''}. Chạm một ô để nghe lại với hợp âm chuẩn.</small>`;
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
  if(e.target.closest('#songPause'))return togglePause();
  if(e.target.closest('#songSet'))return openSongSheet();
  // Đóng bảng: nút Đóng hoặc chạm ra ngoài
  if(e.target.id==='songSheet'||e.target.closest('[data-sheet="close"]'))return closeSongSheet();
  const opt=e.target.closest('[data-opt]');
  if(opt){setLive(opt.dataset.opt,opt.dataset.v);return renderSongSheet()}
  const live=e.target.closest('[data-live-step]');
  if(live){setLive('songBpm',S.songBpm+ +live.dataset.liveStep);$('#liveBpm').value=S.songBpm;return renderSongSheet()}
  const step=e.target.closest('[data-bpm-step]');
  if(step)return setBpm(S.songBpm+ +step.dataset.bpmStep);
  const chord=e.target.closest('[data-chord]');
  if(chord&&e.detail===0){tapChord(chord.dataset.chord);return}   // bàn phím
  const cell=e.target.closest('[data-bar]');
  if(cell)return replayBar(+cell.dataset.bar);
  if(e.target.closest('#songStart')||e.target.closest('#songAgain')||e.target.closest('#songPlay')){sg.paused=null;return startSong()}
  if(e.target.closest('#songDemo')){sg.paused=null;return startSong(true)}
  if(e.target.closest('#songStop')){stopSong();renderSongReady()}
  if(e.target.closest('#songList')||e.target.closest('#songBack'))leaveSong();
});
// Gõ số: nhận ngay khi nằm trong giới hạn, rời ô thì tự đưa về giới hạn
$('#song').addEventListener('input',e=>{
  // Ô BPM trong Cài đặt: nhận ngay khi số nằm trong giới hạn
  const n=Number(e.target.value);
  if(e.target.id==='liveBpm'&&Number.isInteger(n)&&n>=MIN_BPM&&n<=MAX_BPM)return setLive('songBpm',n);
  if(e.target.id!=='bpmInput')return;
  const v=Number(e.target.value);
  if(Number.isInteger(v)&&v>=MIN_BPM&&v<=MAX_BPM){S.songBpm=v;saveState();syncBpm()}
});
$('#song').addEventListener('change',e=>{
  // Rời ô: đưa về giới hạn
  if(e.target.id==='liveBpm'){setLive('songBpm',e.target.value||S.songBpm);return renderSongSheet()}
  if(e.target.id==='bpmInput')setBpm(e.target.value||S.songBpm);
});
// Chấm ngay khi ngón tay chạm xuống, không đợi nhấc lên
$('#song').addEventListener('pointerdown',e=>{
  const chord=e.target.closest('[data-chord]');
  if(chord){ensureCtx();tapChord(chord.dataset.chord)}
});
document.addEventListener('keydown',e=>{
  if(sg&&!$('#song').hidden&&!$('#songPause').hidden){
    if(!$('#songSheet').hidden){if(e.key==='Escape')closeSongSheet();return}
    // Space: tạm dừng / chơi tiếp
    if(e.code==='Space'&&!e.repeat){e.preventDefault();togglePause();return}
  }
  if(!sg?.playing||!$('#sheet').hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  // Mỗi hàng phím ứng với một hàng hợp âm: số · QWE · ASD
  const key=e.code.replace(/^(Digit|Numpad|Key)/,'');
  const b=key.length===1&&document.querySelector(`.pad .nb[data-key="${key}"]`);
  if(b){e.preventDefault();tapChord(b.dataset.chord)}
  else if(e.key==='Escape'){stopSong();renderSongReady()}
});
// Rời tab hay khoá màn hình: huỷ lượt đang chơi
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&sg?.playing)pauseSong();
});
