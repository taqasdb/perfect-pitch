/* Thánh ca (bản nháp chờ nghe duyệt). Hợp âm lưu theo BẬC để sau này dịch giọng.
   bars: [giai điệu, bậc chuẩn, bậc thay thế] */
(()=>{
const ROOTS={C:['C','Dm','Em','F','G','Am'],G:['G','Am','Bm','C','D','Em']};
const DEG=['I','ii','iii','IV','V','vi'];
const HYMNS=[
 {id:'ode',title:'Ode to Joy',level:0,key:'C',meter:4,bars:[
  ['E4:1 E4:1 F4:1 G4:1','I','iii'],['G4:1 F4:1 E4:1 D4:1','V'],['C4:1 C4:1 D4:1 E4:1','I','vi'],['E4:1.5 D4:.5 D4:2','V'],
  ['E4:1 E4:1 F4:1 G4:1','I','iii'],['G4:1 F4:1 E4:1 D4:1','V'],['C4:1 C4:1 D4:1 E4:1','I','vi'],['D4:1.5 C4:.5 C4:2','I','V']]},
 {id:'jesus-loves-me',title:'Jesus Loves Me',level:0,key:'C',meter:4,bars:[
  ['G4:1 E4:1 E4:1 D4:1','I'],['E4:1 G4:1 G4:2','I','iii'],['A4:1 A4:1 C5:1 A4:1','IV','vi'],['A4:1 G4:1 G4:2','I'],
  ['G4:1 E4:1 E4:1 D4:1','I'],['E4:1 G4:1 G4:2','I','iii'],['A4:1 A4:1 G4:1 E4:1','IV','vi I'],['D4:1 C4:3','I','V']]},
 {id:'joy',title:'Joy to the World',level:1,key:'C',meter:4,bars:[
  ['C5:2 B4:1.5 A4:.5','I'],['G4:3 F4:1','I','V'],['E4:2 D4:2','I','V'],['C4:3 G4:1','I'],
  ['A4:3 A4:1','IV','ii'],['B4:3 B4:1','V','iii'],['C5:4','I']]},
 {id:'amazing-grace',title:'Amazing Grace',level:1,key:'G',meter:3,pickup:'D4:1',bars:[
  ['G4:2 B4:.5 G4:.5','I'],['B4:2 A4:1','I','iii'],['G4:2 E4:1','IV','ii'],['D4:2 D4:1','I'],
  ['G4:2 B4:.5 G4:.5','I'],['B4:2 A4:1','I','iii'],['D5:3','V'],['D5:2 B4:1','V','I'],
  ['D5:2 D5:.5 B4:.5','I','iii'],['G4:2 D4:1','I'],['E4:2 G4:.5 E4:.5','IV','vi'],['D4:2 D4:1','I'],
  ['G4:2 B4:.5 G4:.5','I','vi'],['B4:2 A4:1','V','iii I'],['G4:3','I']]},
 {id:'silent-night',title:'Silent Night',level:2,key:'C',meter:3,bars:(()=>{
  const a=[['G4:1.5 A4:.5 G4:1','I'],['E4:3','I','vi']];
  const b=[['A4:2 A4:1','IV','ii'],['C5:1.5 B4:.5 A4:1','IV','vi'],...a];
  return[...a,...a,['D5:2 D5:1','V'],['B4:3','V','iii'],['C5:2 C5:1','I'],['G4:3','I'],...b,...b,
   ['D5:2 D5:1','V'],['F5:1.5 D5:.5 B4:1','V'],['C5:3','I'],['E5:3','I'],
   ['C5:1.5 G4:.5 E4:1','I'],['G4:1.5 F4:.5 D4:1','V'],['C4:3','I']];
 })()}
];
HYMNS.forEach(h=>{
  const chords=ROOTS[h.key],name=d=>chords[DEG.indexOf(d)];
  SONGS.push({...h,verses:1,chords,bars:h.bars.map(([m,c,y=''])=>
    B(m,name(c),y.split(' ').filter(Boolean).map(name).join(' ')))});
});
})();
