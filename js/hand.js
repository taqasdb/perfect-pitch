/* Thế bấm Guitar · Piano · Ukulele (tự sinh từ nốt hợp âm, nên thử lại trên đàn) */
const HANDS={'':'Tắt',piano:'Piano',guitar:'Guitar',uke:'Ukulele'};
const STRINGS={guitar:[40,45,50,55,59,64],uke:[67,60,64,69]};
const STRING_NAMES={guitar:'EADGBE',uke:'GCEA'};
// Thế chặn quen tay, ưu tiên hơn thế tự sinh
const SHAPES={F:'133211',Fm:'133111',Bm:'x24432','B♭':'x13331','F♯m':'244222',B7:'x21202',Adim:'x0121x'};
const shapeCache={};
function findShape(name,inst){
  if(inst==='guitar'&&SHAPES[name])return[...SHAPES[name]].map(f=>f==='x'?-1:+f);
  const key=inst+name;if(shapeCache[key])return shapeCache[key];
  const midis=chordMidis(name),root=midis[0]%12,pcs=[...new Set(midis.map(m=>m%12))];
  const need=pcs.length>3?pcs.filter(p=>p!==(root+7)%12):pcs;
  const open=STRINGS[inst],gtr=inst==='guitar';
  let best=null,score=1e9;
  const walk=(i,f)=>{
    if(i===open.length){
      const on=f.map((x,j)=>x<0?null:open[j]+x).filter(x=>x!=null);
      if(!need.every(p=>on.some(m=>m%12===p)))return;
      if(gtr&&(on.length<4||on[0]%12!==root))return;
      const held=f.filter(x=>x>0),min=Math.min(...held),max=Math.max(...held);
      if(held.length&&max-min>3)return;
      const barre=held.length>4;
      const fingers=barre?1+held.filter(x=>x>min).length:held.length;
      if(fingers>4||(barre&&f.slice(f.indexOf(min)).some(x=>x<min)))return;
      const s=(open.length-on.length)*3+held.reduce((a,b)=>a+b,0)+fingers+(barre?3:0)+(pcs.length-new Set(on.map(m=>m%12)).size)*4;
      if(s<score){score=s;best=f.slice()}
      return;
    }
    // Guitar: chỉ được bỏ các dây trầm ở đầu
    if(gtr&&f.every(x=>x<0))walk(i+1,[...f,-1]);
    for(let x=0;x<=5;x++)if(pcs.includes((open[i]+x)%12))walk(i+1,[...f,x]);
  };
  walk(0,[]);
  return shapeCache[key]=best;
}
function pianoSVG(name){
  const m=chordMidis(name).slice(1),pc=m[0]%12,on=new Set(m.map(x=>pc+x-m[0]));
  const WHITE=[0,2,4,5,7,9,11];let w=0,white='',black='';
  for(let n=0;n<24;n++){
    const hit=on.has(n)?' class="hit"':'';
    if(WHITE.includes(n%12)){white+=`<rect x="${w*10}" y="0" width="10" height="44"${hit||' class="wk"'}/>`;w++}
    else black+=`<rect x="${w*10-3}" y="0" width="6" height="27"${hit||' class="bk"'}/>`;
  }
  return `<svg viewBox="-1 -1 142 46" width="190">${white}${black}</svg>`;
}
function fretSVG(name,inst){
  const f=findShape(name,inst);
  if(!f)return'<p class="note">–</p>';
  const W=(f.length-1)*12,base=Math.max(...f)>4?Math.min(...f.filter(x=>x>0)):1;
  let s='';
  f.forEach((x,i)=>{
    const cx=i*12;
    s+=`<path d="M${cx} 12V72"/>`;
    s+=x>0?`<circle cx="${cx}" cy="${12+(x-base+.5)*12}" r="4"/>`:`<text x="${cx}" y="9">${x<0?'×':'○'}</text>`;
  });
  for(let i=0;i<=5;i++)s+=`<path d="M0 ${12+i*12}H${W}"${i===0&&base===1?' class="nut"':''}/>`;
  // Số ngăn bên trái, tên dây bên dưới
  for(let i=0;i<5;i++)s+=`<text class="fret" x="-12" y="${21+i*12}">${base+i}</text>`;
  [...STRING_NAMES[inst]].forEach((n,i)=>s+=`<text class="str" x="${i*12}" y="83">${n}</text>`);
  return `<svg viewBox="-20 0 ${W+28} 86" height="112">${s}</svg>`;
}
const handHTML=(name,label)=>`<figure class="hand"><figcaption>${label?`<small>${label}</small> `:''}${name}</figcaption>${S.hand==='piano'?pianoSVG(name):fretSVG(name,S.hand)}</figure>`;
