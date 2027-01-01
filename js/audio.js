let ctx=null,master=null,activeVoices=[],orbTimer=null;
const waves={};

function ensureCtx(){
  if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.gain.value=.9;
    const comp=ctx.createDynamicsCompressor();
    master.connect(comp);comp.connect(ctx.destination);
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
}

let sil=null,unlocked=false;
function silentWavURL(){
  const n=800,buf=new ArrayBuffer(44+n),v=new DataView(buf);
  const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);
  w(36,'data');v.setUint32(40,n,true);
  for(let i=0;i<n;i++)v.setUint8(44+i,128);
  return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
}

function unlockAudio(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  ensureCtx();
  if(unlocked)return;
  unlocked=true;
  try{
    const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();
    s.buffer=b;s.connect(ctx.destination);s.start(0);
  }catch(e){}
  try{
    sil=new Audio(silentWavURL());sil.loop=true;sil.setAttribute('playsinline','');
    const p=sil.play();if(p&&p.catch)p.catch(()=>{});
  }catch(e){}
}

['pointerdown','touchend','click'].forEach(ev=>document.addEventListener(ev,unlockAudio,{passive:true}));

function getWave(k){
  if(!waves[k]){
    const h=INSTR[k].h,re=new Float32Array(h.length+1),im=new Float32Array(h.length+1);
    h.forEach((a,i)=>im[i+1]=a);
    waves[k]=ctx.createPeriodicWave(re,im);
  }
  return waves[k];
}

function distCurve(){
  const n=1024,c=new Float32Array(n);
  for(let i=0;i<n;i++){const x=i/(n/2)-1;c[i]=Math.tanh(3*x)}
  return c;
}

function stopCur(){
  if(!ctx||!activeVoices.length)return;
  const t=ctx.currentTime;
  const voices=activeVoices;
  activeVoices=[];
  voices.forEach(v=>{
    try{
      v.fade.gain.setTargetAtTime(0,t,.02);
      v.srcs.forEach(s=>{try{s.stop(t+.2)}catch(e){}});
    }catch(e){}
  });
}

function freqOf(midi){
  return S.refFreq*Math.pow(2,(midi-S.refMidi)/12);
}

function scheduleVoice(midi,key,startTime,dur,gainScale=1){
  const I=INSTR[key],t=startTime,f=Math.max(20,Math.min(16000,freqOf(midi))),srcs=[];
  const fade=ctx.createGain();fade.connect(master);
  const env=ctx.createGain();env.connect(fade);
  let head=env;
  if(I.shaper){const ws=ctx.createWaveShaper();ws.curve=distCurve();ws.oversample='2x';ws.connect(env);head=ws}
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.Q.value=.7;lp.connect(head);
  const cap=v=>Math.max(80,Math.min(f*v,18000));
  lp.frequency.setValueAtTime(cap(I.lp[0]),t);
  if(I.kind==='pluck')lp.frequency.setTargetAtTime(cap(I.lp[1]),t,.35);
  else if(I.lp[1]!==I.lp[0])lp.frequency.linearRampToValueAtTime(cap(I.lp[1]),t+.25);

  const osc=ctx.createOscillator();
  osc.setPeriodicWave(getWave(key));
  osc.frequency.value=f;
  srcs.push(osc);
  if(I.formants){
    const pre=ctx.createGain();osc.connect(pre);
    const d=ctx.createGain();d.gain.value=I.direct;pre.connect(d);d.connect(lp);
    I.formants.forEach(([fc,qq,gn])=>{
      const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fc;bp.Q.value=qq;
      const g=ctx.createGain();g.gain.value=gn;
      pre.connect(bp);bp.connect(g);g.connect(lp);
    });
  }else osc.connect(lp);

  if(I.vib){
    const lfo=ctx.createOscillator();lfo.frequency.value=I.vib.rate;
    const lg=ctx.createGain();
    lg.gain.setValueAtTime(0,t);
    lg.gain.setValueAtTime(0,t+I.vib.delay);
    lg.gain.linearRampToValueAtTime(I.vib.cents,t+I.vib.delay+.6);
    lfo.connect(lg);lg.connect(osc.detune);srcs.push(lfo);
  }
  if(I.noise){
    const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ns=ctx.createBufferSource();ns.buffer=b;ns.loop=true;
    const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.max(120,Math.min(f*2,12000));bp.Q.value=1.2;
    const ng=ctx.createGain();ng.gain.value=I.noise;
    ns.connect(bp);bp.connect(ng);ng.connect(env);srcs.push(ns);
  }
  const pk=(I.peak||1)*.5*gainScale;
  env.gain.setValueAtTime(0,t);
  env.gain.linearRampToValueAtTime(pk,t+I.a);
  let tail;
  if(I.kind==='pluck'){
    const tau=Math.max(.4,I.tau*(1.1-.012*(midi-60)));
    env.gain.setTargetAtTime(0,t+I.a,tau);
    env.gain.setTargetAtTime(0,t+dur,.08);
    tail=.6;
  }else{
    env.gain.setValueAtTime(pk,t+dur);
    env.gain.linearRampToValueAtTime(0,t+dur+I.rel);
    tail=I.rel+.2;
  }
  const stopAt=t+dur+tail+.3;
  srcs.forEach(s=>s.start(t));
  srcs.forEach(s=>s.stop(stopAt));
  const voice={srcs,fade};
  activeVoices.push(voice);
  osc.onended=()=>{
    activeVoices=activeVoices.filter(v=>v!==voice);
  };
}

function playNote(midi,key,dur){
  return playSequence([{midi,offset:0,dur,gain:1}],key);
}

function playSequence(events,key){
  ensureCtx();
  if(ctx.state!=='running'){
    ctx.resume().then(()=>{if(ctx.state==='running')playSequence(events,key)}).catch(()=>{});
    return 1200;
  }
  stopCur();
  const baseTime=ctx.currentTime+.04;
  let maxEnd=0;
  events.forEach(ev=>{
    scheduleVoice(ev.midi,key,baseTime+(ev.offset||0),ev.dur,ev.gain||1);
    maxEnd=Math.max(maxEnd,(ev.offset||0)+ev.dur);
  });
  return maxEnd*1000+150;
}

/* Xóa trí nhớ âm thanh ngắn hạn bằng tạp âm lọc mềm */
function playPitchReset(){
  ensureCtx();
  if(!ctx||ctx.state!=='running')return 0;
  const dur=0.28,t=ctx.currentTime+.02;
  const len=Math.floor(ctx.sampleRate*dur);
  const buf=ctx.createBuffer(1,len,ctx.sampleRate);
  const data=buf.getChannelData(0);
  let last=0;
  for(let i=0;i<len;i++){
    const white=Math.random()*2-1;
    last=(last+0.08*white)/1.08;
    data[i]=last*2.5;
  }
  const src=ctx.createBufferSource();src.buffer=buf;
  const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=0.6;
  const g=ctx.createGain();
  g.gain.setValueAtTime(0.001,t);
  g.gain.linearRampToValueAtTime(0.14,t+0.05);
  g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  src.connect(bp);bp.connect(g);g.connect(master);
  src.start(t);src.stop(t+dur+0.02);
  return 340;
}

function orbOn(ms){
  const o=$('#orb');if(!o)return;
  o.classList.add('on');
  clearTimeout(orbTimer);orbTimer=setTimeout(()=>o.classList.remove('on'),ms);
}

function orbOff(){
  clearTimeout(orbTimer);
  const o=$('#orb');if(o)o.classList.remove('on');
}

// withIntro: phát câu định giọng trước câu hỏi (đệm hát)
function playCurrent(manual,withIntro){
  if(!q)return;
  if(manual)q.replays++;
  let events=q.events;
  if(withIntro&&q.useIntro&&q.intro){
    const gap=Math.max(...q.intro.map(e=>e.offset+e.dur))+.5;
    events=[...q.intro,...q.events.map(e=>({...e,offset:e.offset+gap}))];
  }
  const ms=playSequence(events,q.instr||S.instr);
  if(q.armAt===Infinity){
    // Bắt đầu tính giờ khoảng 1 giây sau khi nốt cuối cùng cất lên
    const lastOnset=Math.max(...events.map(e=>e.offset||0));
    q.armAt=performance.now()+((lastOnset+1)*1000);
  }
  orbOn(ms);
}