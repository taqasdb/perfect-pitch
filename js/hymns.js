/* Thánh ca (bản nháp chờ nghe duyệt). Hợp âm lưu theo BẬC để sau này dịch giọng.
   bars: [giai điệu, bậc chuẩn, bậc thay thế] */
(()=>{
const ROOTS={C:['C','Dm','Em','F','G','Am'],G:['G','Am','Bm','C','D','Em']};
const DEG=['I','ii','iii','IV','V','vi'];
const HYMNS=[
 {id:'jesus-loves-me',title:'Jesus Loves Me',level:0,key:'C',meter:4,bars:[
  ['G4:1 E4:1 E4:1 D4:1','I'],['E4:1 G4:1 G4:2','I','iii'],['A4:1 A4:1 C5:1 A4:1','IV','vi'],['A4:1 G4:1 G4:2','I'],
  ['G4:1 E4:1 E4:1 D4:1','I'],['E4:1 G4:1 G4:2','I','iii'],['A4:1 A4:1 G4:1 E4:1','IV','vi I'],['D4:1 C4:3','I','V']]}
];
HYMNS.forEach(h=>{
  const chords=ROOTS[h.key],name=d=>chords[DEG.indexOf(d)];
  SONGS.push({...h,verses:1,chords,bars:h.bars.map(([m,c,y=''])=>
    B(m,name(c),y.split(' ').filter(Boolean).map(name).join(' ')))});
});
})();
