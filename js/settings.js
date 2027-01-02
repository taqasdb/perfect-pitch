/* Cài đặt và tần số tham chiếu */
/* ---------- Cài đặt & Tần số tham chiếu ---------- */
function clampFreq(v){
  const n=Number(v);
  if(!Number.isFinite(n))return S.refFreq;
  return Math.min(4000,Math.max(20,Math.round(n*100)/100));
}

function quickHTML(){
  const refName=midiToName(S.refMidi);
  const refPc=((S.refMidi%12)+12)%12;
  const refOct=Math.floor(S.refMidi/12)-1;

  const inst=Object.entries(INSTR).map(([k,v])=>`<button type="button" data-inst="${k}" class="${S.instr===k?'act':''}">${escapeHtml(v.name)}</button>`).join('');
  const pcOpts=SHARP.map((s,i)=>`<option value="${i}" ${i===refPc?'selected':''}>${s}</option>`).join('');
  const octOpts=[2,3,4,5,6].map(o=>`<option value="${o}" ${o===refOct?'selected':''}>Quãng tám ${o}</option>`).join('');

  return `<h3 class="qh">Nhạc cụ</h3><div class="seg wrap">${inst}</div>
    <h3 class="qh">Nốt & tần số tham chiếu (${refName})</h3>
    <div class="ref-sel">
      <select data-ref-pc aria-label="Chọn nốt tham chiếu">${pcOpts}</select>
      <select data-ref-oct aria-label="Chọn quãng tám tham chiếu">${octOpts}</select>
    </div>
    <div class="hzrow">
      <button type="button" data-hz-step="-1" aria-label="Giảm 1 Hz">−</button>
      <div class="hzbox">
        <input class="hzinput" type="number" step="0.01" min="20" max="4000" value="${S.refFreq}" data-hz-input aria-label="Nhập tần số Hz">
        <span>Hz</span>
      </div>
      <button type="button" data-hz-step="1" aria-label="Tăng 1 Hz">+</button>
    </div>
    <div class="seg wrap" style="margin-top:8px">
      ${[440,432].map(a4=>{const hz=Number((a4*Math.pow(2,(S.refMidi-69)/12)).toFixed(2));return `<button type="button" data-hz-preset="${hz}" class="${Math.abs(S.refFreq-hz)<0.01?'act':''}">A4 = ${a4} Hz</button>`}).join('')}
    </div>
    <button type="button" class="ghost" data-preview>Nghe thử ${refName} (${S.refFreq} Hz)</button>`;
}

function syncPitchNote(){
  const refName=midiToName(S.refMidi);
  const a4Equiv=(S.refFreq*Math.pow(2,(69-S.refMidi)/12)).toFixed(2);
  $('#pitchNote').textContent=`Đang neo theo ${refName} = ${S.refFreq} Hz (tương đương A4 = ${a4Equiv} Hz, hệ 12-TET). Đổi nhạc cụ chỉ đổi âm sắc, cao độ giữ nguyên.`;
}

function renderQuick(){
  const activeEl=document.activeElement;
  const keepHz=activeEl&&activeEl.matches('[data-hz-input]');
  const caretPos=keepHz?activeEl.selectionStart:null;
  const rawVal=keepHz?activeEl.value:null;

  const h=quickHTML();
  $('#quick').innerHTML=h;
  $('#sheetQuick').innerHTML=h;
  syncPitchNote();

  if(keepHz){
    const container=activeEl.closest('#sheetQuick')?$('#sheetQuick'):$('#quick');
    const nextInput=container.querySelector('[data-hz-input]');
    if(nextInput){
      nextInput.focus();
      nextInput.value=rawVal;
      if(caretPos!==null){
        try{nextInput.setSelectionRange(caretPos,caretPos)}catch(e){}
      }
    }
  }
}

document.addEventListener('click',e=>{
  const ib=e.target.closest('[data-inst]');
  if(ib){S.instr=ib.dataset.inst;saveState();renderQuick();playNote(S.refMidi,S.instr,1.5);return}

  const st=e.target.closest('[data-hz-step]');
  if(st){
    S.refFreq=clampFreq(S.refFreq+Number(st.dataset.hzStep));
    saveState();renderQuick();
    return;
  }
  const pv=e.target.closest('[data-hz-preset]');
  if(pv){
    S.refFreq=clampFreq(pv.dataset.hzPreset);
    saveState();renderQuick();
    return;
  }
  if(e.target.closest('[data-preview]')){
    playNote(S.refMidi,S.instr,1.8);
    return;
  }

  const nds=e.target.closest('[data-note-dur-step]');
  if(nds){
    S.noteDur=clampNoteDur(S.noteDur+Number(nds.dataset.noteDurStep),3);
    saveState();renderDurUI();
    return;
  }

  const ds=e.target.closest('[data-dur-step]');
  if(ds){
    S.dur=clampDur(S.dur+Number(ds.dataset.durStep),10);
    saveState();renderDurUI();
    return;
  }

  const sb=e.target.closest('[data-set] button');
  if(sb){
    const g=sb.closest('[data-set]');
    const key=g.dataset.set;
    const raw=sb.dataset.v;
    S[key]=key==='N'?Number(raw):raw;
    saveState();renderSettings();
    return;
  }

  const tb=e.target.closest('[data-tog]');
  if(tb){
    const key=tb.dataset.tog;
    S[key]=!S[key];
    saveState();renderSettings();
  }
});

document.addEventListener('change',e=>{
  const pcSel=e.target.closest('[data-ref-pc]');
  const octSel=e.target.closest('[data-ref-oct]');
  if(pcSel||octSel){
    const wrap=e.target.closest('.ref-sel');
    const pc=Number(wrap.querySelector('[data-ref-pc]').value);
    const oct=Number(wrap.querySelector('[data-ref-oct]').value);
    S.refMidi=(oct+1)*12+pc;
    S.refFreq=clampFreq(standard12TET(S.refMidi));
    saveState();renderQuick();
    return;
  }
  const hzInp=e.target.closest('[data-hz-input]');
  if(hzInp){
    S.refFreq=clampFreq(hzInp.value);
    saveState();renderQuick();
  }
});

document.addEventListener('input',e=>{
  const hzInp=e.target.closest('[data-hz-input]');
  if(hzInp){
    const parsed=Number(hzInp.value);
    if(Number.isFinite(parsed)&&parsed>=20&&parsed<=4000){
      S.refFreq=Math.round(parsed*100)/100;
      syncPitchNote();
      const otherContainer=hzInp.closest('#sheetQuick')?$('#quick'):$('#sheetQuick');
      const otherInput=otherContainer.querySelector('[data-hz-input]');
      if(otherInput&&document.activeElement!==otherInput)otherInput.value=hzInp.value;
    }
  }
});

function initDurControl(){
  const noteInp=$('#noteDurInput');
  if(noteInp){
    const commitNote=()=>{
      const raw=Number(noteInp.value);
      if(!Number.isFinite(raw)){
        noteInp.value=String(S.noteDur);
        return;
      }
      S.noteDur=clampNoteDur(raw,S.noteDur);
      saveState();
      renderDurUI();
    };
    noteInp.addEventListener('change',commitNote);
    noteInp.addEventListener('blur',commitNote);
  }

  const inp=$('#durInput');
  if(inp){
    const commit=()=>{
      const raw=Number(inp.value);
      if(!Number.isFinite(raw)){
        inp.value=String(S.dur);
        return;
      }
      S.dur=clampDur(raw,S.dur);
      saveState();
      renderDurUI();
    };
    inp.addEventListener('change',commit);
    inp.addEventListener('blur',commit);
  }
}

function renderDurUI(){
  normalizeState();
  const noteInp=$('#noteDurInput');
  if(noteInp&&document.activeElement!==noteInp)noteInp.value=String(S.noteDur);
  const inp=$('#durInput');
  if(inp&&document.activeElement!==inp)inp.value=String(S.dur);
}

function initRangeControls(){
  const minSel=$('#minNoteSel');
  const maxSel=$('#maxNoteSel');
  if(!minSel||!maxSel)return;

  let opts='';
  for(let m=MIN_ALLOWED_MIDI;m<=MAX_ALLOWED_MIDI;m++){
    opts+=`<option value="${m}">${midiToName(m)}</option>`;
  }
  minSel.innerHTML=opts;
  maxSel.innerHTML=opts;

  minSel.addEventListener('change',()=>{
    S.minMidi=Number(minSel.value);
    if(S.minMidi>S.maxMidi)S.maxMidi=S.minMidi;
    saveState();
    renderRangeUI();
  });

  maxSel.addEventListener('change',()=>{
    S.maxMidi=Number(maxSel.value);
    if(S.maxMidi<S.minMidi)S.minMidi=S.maxMidi;
    saveState();
    renderRangeUI();
  });

  const presets=$('#rangePresets');
  if(presets){
    presets.addEventListener('click',e=>{
      const btn=e.target.closest('[data-range]');
      if(!btn)return;
      const pair=RANGE_PRESETS[btn.dataset.range];
      if(!pair)return;
      S.minMidi=pair[0];
      S.maxMidi=pair[1];
      saveState();
      renderRangeUI();
    });
  }
}

function renderRangeUI(){
  normalizeState();
  const minSel=$('#minNoteSel');
  const maxSel=$('#maxNoteSel');
  const info=$('#rangeInfo');
  if(!minSel||!maxSel)return;

  minSel.value=String(S.minMidi);
  maxSel.value=String(S.maxMidi);

  if(info){
    const count=S.maxMidi-S.minMidi+1;
    info.textContent=`Đang dùng ${midiToName(S.minMidi)} → ${midiToName(S.maxMidi)} (${count} nốt nửa cung).`;
  }

  document.querySelectorAll('#rangePresets .range-preset').forEach(b=>{
    const pair=RANGE_PRESETS[b.dataset.range];
    b.classList.toggle('act',!!pair&&S.minMidi===pair[0]&&S.maxMidi===pair[1]);
  });
}

function renderSettings(){
  renderQuick();
  renderDurUI();
  renderRangeUI();
  document.querySelectorAll('[data-set]').forEach(g=>{
    const key=g.dataset.set;
    g.querySelectorAll('button').forEach(b=>b.classList.toggle('act',String(S[key])===b.dataset.v));
  });
  document.querySelectorAll('[data-tog]').forEach(b=>{
    const key=b.dataset.tog;
    b.setAttribute('aria-checked',String(Boolean(S[key])));
  });
}

function openSheet(){
  renderSettings();
  $('#sheet').hidden=false;
}
function closeSheet(){
  const noteInp=$('#noteDurInput');
  if(noteInp&&Number.isFinite(Number(noteInp.value))){
    S.noteDur=clampNoteDur(noteInp.value,S.noteDur);
  }
  const inp=$('#durInput');
  if(inp&&Number.isFinite(Number(inp.value))){
    S.dur=clampDur(inp.value,S.dur);
  }
  saveState();
  $('#sheet').hidden=true;
  renderHome();
  renderQuick();
}
$('#openSettings').addEventListener('click',openSheet);
$('#closeSheet').addEventListener('click',closeSheet);
$('#sheet').addEventListener('click',e=>{
  if(e.target===$('#sheet'))closeSheet();
});
$('#pause').addEventListener('click',e=>{
  if(e.target===$('#pause'))resumeQuiz();
});
