/* Đệm hát: dữ liệu bài hát (giai điệu thuộc phạm vi công cộng / dân gian)
   m: giai điệu một ô nhịp, "nốt:số phách" (R = nghỉ) · c: hợp âm chuẩn · y: hợp âm thay thế được tính điểm */
// c có thể ghi theo phách: 'Dm:2 E7:2' (trường độ tính bằng nốt đen); hợp âm đầu là đáp án của ô
const B=(m,c,y='')=>{
  const t=c.includes(':')?c.split(' ').map(x=>{const[n,l]=x.split(':');return[n,+l]}):null;
  return{m,c:t?t[0][0]:c,t,y:y?y.split(' '):[]};
};
const EASY_CHORDS=['C','Dm','Em','F','G','Am'];

const SONGS=[
 {id:'mary',title:'Mary Had a Little Lamb',level:0,key:'C',meter:4,verses:2,chords:EASY_CHORDS,bars:[
  B('E5:1 D5:1 C5:1 D5:1','C','Am'),B('E5:1 E5:1 E5:2','C','Am Em'),B('D5:1 D5:1 D5:2','G','Dm'),B('E5:1 G5:1 G5:2','C','Em'),
  B('E5:1 D5:1 C5:1 D5:1','C','Am'),B('E5:1 E5:1 E5:1 E5:1','C','Am Em'),B('D5:1 D5:1 E5:1 D5:1','G','Dm'),B('C5:4','C')
 ]},
 {id:'london',title:'London Bridge',level:0,key:'C',meter:4,verses:2,chords:EASY_CHORDS,bars:[
  B('G5:1.5 A5:.5 G5:1 F5:1','C'),B('E5:1 F5:1 G5:2','C','Em'),B('D5:1 E5:1 F5:2','G','Dm'),B('E5:1 F5:1 G5:2','C','Em'),
  B('G5:1.5 A5:.5 G5:1 F5:1','C'),B('E5:1 F5:1 G5:2','C','Em'),B('D5:2 G5:2','G'),B('E5:1 C5:3','C')
 ]},
 {id:'wheels',title:'Wheels on the Bus',level:0,key:'C',meter:4,verses:2,pickup:'G4:1',chords:EASY_CHORDS,bars:[
  B('C5:1 C5:.5 C5:.5 C5:1 E5:1','C'),B('G5:1 E5:1 C5:2','C','Am'),B('D5:1 C5:1 B4:2','G','Em'),B('G5:1 E5:1 C5:2','C','Am'),
  B('C5:1 C5:.5 C5:.5 C5:1 E5:1','C'),B('G5:1 E5:1 C5:2','C','Am'),B('D5:2 G4:1 G4:1','G','Dm'),B('C5:4','C')
 ]},
 {id:'twinkle',title:'Twinkle Twinkle Little Star',level:1,key:'C',meter:2,verses:1,chords:EASY_CHORDS,bars:
  (()=>{
   const A=[B('C5:1 C5:1','C'),B('G5:1 G5:1','C','Em'),B('A5:1 A5:1','F','Am'),B('G5:2','C','Em'),
            B('F5:1 F5:1','F','Dm'),B('E5:1 E5:1','C','Am Em'),B('D5:1 D5:1','G','Dm'),B('C5:2','C')];
   const mid=[B('G5:1 G5:1','C','Em G'),B('F5:1 F5:1','F','Dm'),B('E5:1 E5:1','C','Am Em'),B('D5:2','G','Dm')];
   return[...A,...mid,...mid,...A];
  })()
 },
 {id:'birthday',title:'Happy Birthday',level:1,key:'C',meter:3,verses:2,pickup:'G4:.75 G4:.25',chords:EASY_CHORDS,bars:[
  B('A4:1 G4:1 C5:1','C'),B('B4:2 G4:.75 G4:.25','G','Em'),B('A4:1 G4:1 D5:1','G'),B('C5:2 G4:.75 G4:.25','C','Am'),
  B('G5:1 E5:1 C5:1','C','Am'),B('B4:1 A4:1 F5:.75 F5:.25','F','Dm'),B('E5:1 C5:1 D5:1','C','Am'),B('C5:3','C')
 ]},
 {id:'shark',title:'Baby Shark',level:1,key:'C',meter:4,verses:2,pickup:'G4:.5 A4:.5',chords:EASY_CHORDS,bars:[
  ...[0,1,2].map(()=>B('C5:.5 C5:.5 C5:.5 C5:.25 C5:.25 C5:.25 C5:.25 C5:.5 G4:.5 A4:.5','C','F Am')),
  B('C5:1 C5:1 B4:2','G','Em')
 ]},
 {id:'jingle',title:'Jingle Bells',level:2,key:'C',meter:4,verses:1,chords:[...EASY_CHORDS,'D7'],bars:[
  B('E5:1 E5:1 E5:2','C','Am Em'),B('E5:1 E5:1 E5:2','C','Am Em'),B('E5:1 G5:1 C5:1.5 D5:.5','C'),B('E5:4','C','Am Em'),
  B('F5:1 F5:1 F5:1.5 F5:.5','F','Dm'),B('F5:1 E5:1 E5:1 E5:.5 E5:.5','C','Am'),B('E5:1 D5:1 D5:1 E5:1','D7','Dm G'),B('D5:2 G5:2','G','Em'),
  B('E5:1 E5:1 E5:2','C','Am Em'),B('E5:1 E5:1 E5:2','C','Am Em'),B('E5:1 G5:1 C5:1.5 D5:.5','C'),B('E5:4','C','Am Em'),
  B('F5:1 F5:1 F5:1 F5:1','F','Dm'),B('F5:1 E5:1 E5:1 E5:.5 E5:.5','C','Am'),B('G5:1 G5:1 F5:1 D5:1','G','Dm'),B('C5:4','C')
 ]},
 {id:'merry',title:'We Wish You a Merry Christmas',level:2,key:'G',meter:3,verses:2,pickup:'D4:1',chords:['G','Am','B7','C','D','Em','A'],bars:[
  B('G4:1 G4:.5 A4:.5 G4:.5 F♯4:.5','G'),B('E4:1 E4:1 E4:1','C','Am Em'),B('A4:1 A4:.5 B4:.5 A4:.5 G4:.5','A','Am'),B('F♯4:1 D4:1 D4:1','D'),
  B('B4:1 B4:.5 C5:.5 B4:.5 A4:.5','B7','Em G'),B('G4:1 E4:1 D4:.5 D4:.5','C','Em'),B('E4:1 A4:1 F♯4:1','D','A'),B('G4:3','G')
 ]},

 /* ---------- Dễ ---------- */
 {id:'oldmac',title:'Old MacDonald',level:0,key:'C',meter:4,verses:2,chords:EASY_CHORDS,bars:[
  B('C5:1 C5:1 C5:1 G4:1','C'),B('A4:1 A4:1 G4:2','F','C Am'),B('E5:1 E5:1 D5:1 D5:1','C','G Am Em'),B('C5:3 G4:1','C'),
  B('C5:1 C5:1 C5:1 G4:1','C'),B('A4:1 A4:1 G4:2','F','C Am'),B('E5:1 E5:1 D5:1 D5:1','C','G Am Em'),B('C5:4','C')
 ]},
 {id:'oldman',title:'This Old Man',level:0,key:'C',meter:2,verses:2,chords:EASY_CHORDS,bars:[
  B('G5:.5 E5:.5 G5:1','C','Em'),B('G5:.5 E5:.5 G5:1','C','Em'),B('A5:.5 G5:.5 F5:.5 E5:.5','F','Dm C'),B('D5:.5 E5:.5 F5:.5 E5:.25 F5:.25','Dm','G'),
  B('G5:.5 C5:.5 C5:.25 C5:.25 C5:.5','C'),B('C5:.25 D5:.25 E5:.25 F5:.25 G5:1','C'),B('G5:.25 G5:.25 D5:.5 D5:.5 F5:.5','G','Dm'),B('E5:.5 D5:.5 C5:1','C','G')
 ]},
 {id:'skip',title:'Skip to My Lou',level:0,key:'C',meter:2,verses:2,chords:EASY_CHORDS,bars:[
  B('E5:.5 E5:.5 C5:.5 C5:.5','C'),B('E5:.5 E5:.5 G5:1','C','Em'),B('D5:.5 D5:.5 B4:.5 B4:.5','G','Em'),B('D5:.5 D5:.5 F5:1','G','Dm'),
  B('E5:.5 E5:.5 C5:.5 C5:.5','C'),B('E5:.5 E5:.5 G5:1','C','Em'),B('D5:.5 E5:.5 F5:.5 E5:.25 D5:.25','G','Dm'),B('C5:1 C5:1','C')
 ]},
 {id:'buns',title:'Hot Cross Buns',level:0,key:'C',meter:4,verses:3,chords:EASY_CHORDS,bars:[
  B('E5:1 D5:1 C5:2','C','Am'),B('E5:1 D5:1 C5:2','C','Am'),B('C5:.5 C5:.5 C5:.5 C5:.5 D5:.5 D5:.5 D5:.5 D5:.5','G','C Dm'),B('E5:1 D5:1 C5:2','C','Am')
 ]},
 {id:'clementine',title:'Clementine',level:0,key:'C',meter:3,verses:2,pickup:'C5:.5 C5:.5',chords:EASY_CHORDS,bars:[
  B('C5:1 G4:1 E5:.5 E5:.5','C'),B('E5:1 C5:1 C5:.5 E5:.5','C','Am'),B('G5:1 G5:1 F5:.5 E5:.5','C','Em'),B('D5:2 D5:.5 E5:.5','G','Dm'),
  B('F5:1 F5:1 E5:.5 D5:.5','G','F Dm'),B('E5:1 C5:1 C5:.5 E5:.5','C','Am'),B('D5:1 G4:1 B4:.5 D5:.5','G','Em'),B('C5:3','C')
 ]},
 {id:'yankee',title:'Yankee Doodle',level:0,key:'C',meter:2,verses:2,chords:EASY_CHORDS,bars:[
  B('C5:.5 C5:.5 D5:.5 E5:.5','C'),B('C5:.5 E5:.5 D5:.5 G4:.5','G','C'),B('C5:.5 C5:.5 D5:.5 E5:.5','C'),B('C5:1 B4:1','G','C Em'),
  B('C5:.5 C5:.5 D5:.5 E5:.5','C'),B('F5:.5 E5:.5 D5:.5 C5:.5','F','Dm'),B('B4:.5 G4:.5 A4:.5 B4:.5','G','Em'),B('C5:1 C5:1','C')
 ]},
 {id:'susanna',title:'Oh! Susanna',level:0,key:'C',meter:2,verses:1,pickup:'C5:.25 D5:.25',chords:EASY_CHORDS,bars:(()=>{
  const a=[B('E5:.5 G5:.5 G5:.75 A5:.25','C'),B('G5:.5 E5:.5 C5:.75 D5:.25','C')];
  const end=[...a,B('E5:.5 E5:.5 D5:.5 D5:.5','G','Dm'),B('C5:1.5 C5:.25 D5:.25','C')];
  return[...a,B('E5:.5 E5:.5 D5:.5 C5:.5','C','Am'),B('D5:1.5 C5:.25 D5:.25','G','Dm'),...end,
   B('F5:1 F5:1','F','Dm'),B('A5:.5 A5:1 A5:.5','F','Am'),B('G5:.5 G5:.5 E5:.5 C5:.5','C','Em'),B('D5:1.5 C5:.25 D5:.25','G','Dm'),...end];
 })()},
 {id:'happy',title:"If You're Happy and You Know It",level:0,key:'C',meter:4,verses:2,pickup:'G4:.75 G4:.25',chords:EASY_CHORDS,bars:[
  B('C5:.75 C5:.25 C5:.75 C5:.25 C5:.75 C5:.25 B4:.75 C5:.25','C'),B('D5:1 R:2 G4:.75 G4:.25','G'),
  B('D5:.75 D5:.25 D5:.75 D5:.25 D5:.75 D5:.25 C5:.75 D5:.25','G','Dm'),B('E5:1 R:2 E5:.75 E5:.25','C','Am'),
  B('F5:.75 F5:.25 F5:.75 F5:.25 A5:.75 A5:.25 A5:.75 A5:.25','F','Dm'),B('F5:.75 E5:.25 E5:.75 E5:.25 D5:.75 D5:.25 C5:.75 C5:.25','C','Am'),
  B('D5:.75 D5:.25 D5:.75 D5:.25 D5:.75 D5:.25 B4:.75 D5:.25','G','Dm'),B('C5:1 R:3','C')
 ]},

 /* ---------- Vừa ---------- */
 {id:'silent',title:'Silent Night',level:1,key:'G',meter:3,verses:1,chords:['G','Am','Bm','C','D','Em'],bars:(()=>{
  const a=[B('D5:1.5 E5:.5 D5:1','G'),B('B4:3','G','Em')];
  const b=[B('E5:2 E5:1','C','Am'),B('G5:1.5 F♯5:.5 E5:1','C','Am'),B('D5:1.5 E5:.5 D5:1','G'),B('B4:3','G','Em')];
  return[...a,...a,B('A5:2 A5:1','D'),B('F♯5:3','D','Bm'),B('G5:2 G5:1','G'),B('D5:3','G','Bm'),...b,...b,
   B('A5:2 A5:1','D'),B('C6:1.5 A5:.5 F♯5:1','D','Am'),B('G5:3','G','Em'),B('B5:3','G','Em'),B('G5:1 D5:1 B4:1','G'),B('D5:1.5 C5:.5 A4:1','D','Am'),B('G4:3','G')];
 })()},
 {id:'joyode',title:'Ode to Joy',level:1,key:'C',meter:4,verses:1,chords:EASY_CHORDS,bars:(()=>{
  const a=[B('E5:1 E5:1 F5:1 G5:1','C'),B('G5:1 F5:1 E5:1 D5:1','G','Dm'),B('C5:1 C5:1 D5:1 E5:1','C','Am')];
  return[...a,B('E5:1.5 D5:.5 D5:2','G'),...a,B('D5:1.5 C5:.5 C5:2','C','G'),
   B('D5:1 D5:1 E5:1 C5:1','G','Dm'),B('D5:1 E5:.5 F5:.5 E5:1 C5:1','G','C'),B('D5:1 E5:.5 F5:.5 E5:1 D5:1','G'),B('C5:1 D5:1 G4:2','G','C'),
   ...a,B('D5:1.5 C5:.5 C5:2','C','G')];
 })()},
 {id:'auld',title:'Auld Lang Syne',level:1,key:'C',meter:4,verses:1,pickup:'G4:1',chords:EASY_CHORDS,bars:[
  B('C5:1.5 B4:.5 C5:1 E5:1','C'),B('D5:1.5 C5:.5 D5:1 E5:1','G','Dm'),B('C5:1.5 C5:.5 E5:1 G5:1','C'),B('A5:3 A5:1','F','Dm'),
  B('G5:1.5 E5:.5 E5:1 C5:1','C','Am'),B('D5:1.5 C5:.5 D5:1 E5:1','G','Dm'),B('C5:1.5 A4:.5 A4:1 G4:1','F','Dm Am'),B('C5:3 A5:1','C'),
  B('G5:1.5 E5:.5 E5:1 C5:1','C','Am'),B('D5:1.5 C5:.5 D5:1 A5:1','G','Dm'),B('G5:1.5 E5:.5 E5:1 G5:1','C','Em'),B('A5:3 C6:1','F','Dm Am'),
  B('G5:1.5 E5:.5 E5:1 C5:1','C','Am'),B('D5:1.5 C5:.5 D5:1 E5:1','G','Dm'),B('C5:1.5 A4:.5 A4:1 G4:1','F','Dm Am'),B('C5:4','C')
 ]},
 {id:'grace',title:'Amazing Grace',level:1,key:'G',meter:3,verses:1,pickup:'D5:1',chords:['G','Am','Bm','C','D','Em'],bars:[
  B('G5:2 B5:.5 G5:.5','G'),B('B5:2 A5:1','G','Bm Em'),B('G5:2 E5:1','C','Em'),B('D5:2 D5:1','G'),
  B('G5:2 B5:.5 G5:.5','G'),B('B5:2 A5:1','G','Em'),B('D6:3','D','Bm'),B('D6:2 B5:1','D','G Bm'),
  B('D6:2 B5:.5 G5:.5','G','Em'),B('D5:2 E5:1','G','Em'),B('G5:2 E5:1','C','Am'),B('D5:2 D5:1','G'),
  B('G5:2 B5:.5 G5:.5','G','Em'),B('B5:2 A5:1','D','Bm'),B('G5:3','G')
 ]},
 {id:'saints',title:'When the Saints Go Marching In',level:1,key:'C',meter:4,verses:1,pickup:'C5:1 E5:1 F5:1',chords:EASY_CHORDS,bars:[
  B('G5:4','C'),B('R:1 C5:1 E5:1 F5:1','C','Am'),B('G5:4','C'),B('R:1 C5:1 E5:1 F5:1','C','Am'),
  B('G5:2 E5:2','C','Em'),B('C5:2 E5:2','C','Am'),B('D5:4','G','Dm'),B('R:1 E5:1 E5:1 D5:1','G','Em'),
  B('C5:3 C5:1','C'),B('E5:2 G5:1 G5:1','C','Em'),B('F5:4','F','Dm'),B('R:2 E5:1 F5:1','F','C'),
  B('G5:2 E5:2','C','Em'),B('C5:2 D5:2','G'),B('C5:4','C')
 ]},
 {id:'redriver',title:'Red River Valley',level:1,key:'C',meter:4,verses:2,pickup:'G4:.5 C5:.5',chords:EASY_CHORDS,bars:[
  B('E5:1 E5:.5 E5:.5 E5:1 D5:.5 E5:.5','C'),B('D5:1 C5:2 G4:.5 C5:.5','C','G'),B('E5:1 C5:1 E5:1 G5:.5 F5:.5','C'),B('E5:1 D5:2 G5:.5 F5:.5','G','Dm'),
  B('E5:1 E5:.5 D5:.5 C5:1 D5:.5 E5:.5','C','Am'),B('G5:1 F5:2 A4:.5 A4:.5','F','Dm'),B('G4:1 B4:.5 C5:.5 D5:1 E5:.5 D5:.5','G','Dm'),B('C5:4','C')
 ]},
 {id:'deck',title:'Deck the Halls',level:1,key:'C',meter:4,verses:1,chords:[...EASY_CHORDS,'D'],bars:(()=>{
  const a=[B('G5:1.5 F5:.5 E5:1 D5:1','C'),B('C5:1 D5:1 E5:1 C5:1','C','Am')];
  const line=[...a,B('D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5','G','Dm C'),B('C5:1 B4:1 C5:2','C','G')];
  return[...line,...line,
   B('D5:1.5 E5:.5 F5:1 D5:1','G','Dm'),B('E5:1.5 F5:.5 G5:1 D5:1','C','G'),B('E5:.5 F♯5:.5 G5:1 A5:.5 B5:.5 C6:1','D','Am G'),B('B5:1 A5:1 G5:2','G','Em'),
   ...a,B('A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5','F','C'),B('E5:1 D5:1 C5:2','C','G')];
 })()},
 {id:'lullaby',title:"Brahms' Lullaby",level:1,key:'C',meter:3,verses:1,pickup:'E5:.5 E5:.5',chords:EASY_CHORDS,bars:[
  B('G5:2 E5:.5 E5:.5','C'),B('G5:2 E5:.5 G5:.5','C','Em'),B('C6:1 B5:1.5 A5:.5','F','C Am'),B('A5:1 G5:1 D5:.5 E5:.5','C','G'),
  B('F5:1 D5:1 D5:.5 E5:.5','G','Dm'),B('F5:2 D5:.5 F5:.5','Dm','G'),B('B5:.5 A5:.5 G5:1 B5:1','G','Em'),B('C6:2 C5:.5 C5:.5','C'),
  B('C6:2 A5:.5 F5:.5','F','Dm'),B('G5:2 E5:.5 C5:.5','C','Am'),B('F5:1 G5:1 A5:1','F','Dm'),B('G5:2 C5:.5 C5:.5','C','Em'),
  B('C6:2 A5:.5 F5:.5','F','Dm'),B('G5:2 E5:.5 C5:.5','C','Am'),B('F5:1 E5:1 D5:1','G','Dm'),B('C5:3','C')
 ]},

 /* ---------- Khó ---------- */
 {id:'joyworld',title:'Joy to the World',level:2,key:'C',meter:2,verses:1,chords:EASY_CHORDS,bars:[
  B('C6:1 B5:.75 A5:.25','C'),B('G5:1.5 F5:.5','C','Em G'),B('E5:1 D5:1','G','C'),B('C5:1.5 G5:.5','C'),
  B('A5:1.5 A5:.5','F','Dm Am'),B('B5:1.5 B5:.5','G','Em'),B('C6:1.5 C6:.5','C','Am'),B('C6:.5 B5:.5 A5:.5 G5:.5','C','Am'),
  B('G5:.75 F5:.25 E5:.5 C6:.5','C'),B('C6:.5 B5:.5 A5:.5 G5:.5','C','Am'),B('G5:.75 F5:.25 E5:.5 E5:.5','C'),B('E5:.5 E5:.5 E5:.5 E5:.25 F5:.25','C','Em'),
  B('G5:1.5 F5:.25 E5:.25','C','Em'),B('D5:.5 D5:.5 D5:.5 D5:.25 E5:.25','G','Dm'),B('F5:1.5 E5:.25 D5:.25','G','Dm'),B('C5:.5 C6:1 A5:.5','C','F Am'),
  B('G5:.75 F5:.25 E5:.5 F5:.5','C'),B('E5:1 D5:1','G'),B('C5:2','C')
 ]},
 {id:'noel',title:'The First Noel',level:2,key:'C',meter:3,verses:1,pickup:'E5:.5 D5:.5',chords:EASY_CHORDS,bars:[
  B('C5:1.5 D5:.5 E5:.5 F5:.5','C'),B('G5:2 A5:.5 B5:.5','C','Em'),B('C6:1 B5:1 A5:1','F','Am'),B('G5:2 A5:.5 B5:.5','C','Em'),
  B('C6:1 B5:1 A5:1','F','Am'),B('G5:1 A5:1 B5:1','G','Em'),B('C6:1 G5:1 F5:1','C','F'),B('E5:2 E5:.5 D5:.5','C','Am'),
  B('E5:1.5 D5:.5 C5:1','C','Am'),B('C6:2 B5:1','C','Am Em'),B('A5:2 A5:1','F','Am Dm'),B('G5:2 C6:.5 B5:.5','C','Em'),
  B('A5:1 G5:1 A5:.5 B5:.5','F','Dm Am'),B('C6:1 G5:1 F5:1','C','G'),B('E5:3','C')
 ]},
 {id:'tannenbaum',title:'O Christmas Tree',level:2,key:'C',meter:3,verses:2,pickup:'G4:1',chords:EASY_CHORDS,bars:(()=>{
  const a=[B('C5:.75 C5:.25 C5:1 D5:1','C','F'),B('E5:.75 E5:.25 E5:1.5 E5:.5','C','Am Em'),B('D5:.5 E5:.5 F5:1 B4:1','G','Dm')];
  return[...a,B('D5:1 C5:1 G5:.5 G5:.5','C'),
   B('E5:1 A5:1.5 G5:.5','F','C Am'),B('G5:1 F5:1 F5:.5 F5:.5','Dm','G F'),B('D5:1 G5:1.5 F5:.5','G','Dm'),B('F5:1 E5:1 G4:1','C'),
   ...a,B('D5:1 C5:2','C')];
 })()},
 {id:'greensleeves',title:'Greensleeves',level:2,key:'Dm',meter:3,verses:1,pickup:'D5:1',chords:['Dm','F','C','Am','A','B♭'],bars:(()=>{
  const b=[B('F5:2 G5:1','Dm','B♭'),B('A5:1.5 B♭5:.5 A5:1','Dm','F'),B('G5:2 E5:1','C','Am'),B('C5:1.5 D5:.5 E5:1','C','Am')];
  const c=[B('C6:3','F','C'),B('C6:1.5 B5:.5 A5:1','F','Am'),B('G5:2 E5:1','C','Am'),B('C5:1.5 D5:.5 E5:1','C','Am')];
  const end=[B('F5:1.5 E5:.5 D5:1','Dm','B♭'),B('C♯5:1.5 B4:.5 C♯5:1','A'),B('D5:3','Dm'),B('D5:3','Dm')];
  return[...b,B('F5:2 D5:1','Dm','B♭'),B('D5:1.5 C♯5:.5 D5:1','Dm'),B('E5:2 C♯5:1','A'),B('A4:2 D5:1','A','Dm'),
   ...b,...end,
   ...c,B('F5:2 D5:1','Dm','B♭'),B('D5:1.5 C♯5:.5 D5:1','Dm'),B('E5:2 C♯5:1','A'),B('A4:3','A'),
   ...c,...end];
 })()},
 {id:'scarborough',title:'Scarborough Fair',level:2,key:'Dm',meter:3,verses:1,chords:['Dm','Em','F','G','Am','C'],bars:[
  B('D5:2 D5:1','Dm'),B('A5:2 A5:1','Dm','Am F'),B('E5:1.5 F5:.5 E5:1','C','Am Em'),B('D5:2 A5:1','Dm'),
  B('C6:2 D6:1','F','C Am'),B('C6:1 A5:1 B5:1','Am','G F'),B('G5:1 A5:2','Dm','Am F'),B('A5:2 D6:1','Dm','F'),
  B('D6:2 D6:1','Dm','G'),B('C6:1 A5:1 A5:1','Am','F'),B('G5:1 F5:1 E5:1','C','Em'),B('C5:2 D5:1','C','Am'),
  B('A5:2 G5:1','Dm','Am'),B('F5:1 E5:1 D5:1','Dm','F'),B('C5:3','C','Am'),B('D5:3','Dm')
 ]},
 {id:'bella',title:'Bella Ciao',level:2,key:'Dm',meter:4,verses:2,pickup:'A4:.5 D5:.5 E5:.5',chords:['Dm','F','Gm','A','B♭','C'],bars:[
  B('F5:.5 D5:2 A4:.5 D5:.5 E5:.5','Dm'),B('F5:.5 D5:2 A4:.5 D5:.5 E5:.5','Dm'),B('F5:1 E5:.5 D5:.5 F5:1 E5:.5 D5:.5','Dm','B♭'),B('A5:1 A5:1 A5:.5 G5:.5 A5:.5 B♭5:.5','A','Dm'),
  B('B♭5:2 B♭5:.5 A5:.5 G5:.5 B♭5:.5','Gm','B♭'),B('A5:2 A5:.5 G5:.5 F5:1','Dm','F'),B('E5:1 A5:1 F5:1 E5:1','A'),B('D5:4','Dm')
 ]},

 /* ---------- Dân ca Việt Nam (nốt theo bản cảm âm trên mạng, trường độ và hợp âm là bản phối đơn giản) ---------- */
 {id:'backimthang',title:'Bắc kim thang',level:3,key:'C',meter:2,verses:2,chords:EASY_CHORDS,bars:[
  B('E5:.5 D5:.5 C5:1','C','Am'),B('G4:.5 C5:.5 D5:.5 A4:.5','F','Dm C Am'),B('A4:.5 C5:.5 G4:1','C','F Am'),B('G4:.5 A4:.5 C5:.5 G4:.5','C','Am'),
  B('E5:.5 E5:.5 G5:1','C','Em'),B('A5:.5 G5:.5 G5:.5 E5:.5','C','Am Em'),B('E5:.5 E5:.5 E5:1','C','Am Em'),B('A4:.5 A4:.5 A4:.25 C5:.25 D5:.5','F','Dm Am'),
  B('D5:.5 D5:.5 D5:1','G','Dm'),B('E5:.5 E5:.5 A4:.25 C5:.25 G4:.5','C','Am'),B('C5:.5 G4:.5 A4:1','F','Am C'),B('C5:.5 G4:.5 E4:.5 C5:.5','C','Am'),B('G4:.5 C5:1.5','C')
 ]},
 {id:'lycaybong',title:'Lý cây bông',level:3,key:'G',meter:2,verses:1,chords:['C','Dm','Em','F','G','Am'],bars:(()=>{
  const q=[B('A5:.5 G5:.5 E5:.5 G5:.5','Am','C Em'),B('A5:2','Am','F Dm')];
  const t=[B('D5:.5 E5:.5 G5:.5 E5:.5','C','Em G'),B('D5:.5 C5:.5 A4:.5 C5:.5','Am','F Dm'),B('G4:.5 A4:.5 C5:.5 D5:.5','G','C Dm'),B('E5:.5 D5:1.5','G')];
  return[B('A5:.5 G5:.5 A5:1','Am','F Dm'),B('A5:.5 G5:.5 A5:1','Am','F Dm'),B('C6:.5 E5:.5 E5:.5 G5:.5','C','Am Em'),B('E5:.5 G5:1.5','C','Em'),
   ...q,B('A5:.5 A5:.5 G5:.5 C5:.5','C','Am F'),B('G5:.5 E5:.5 G5:1','C','Em'),...q,...t,...t];
 })()},
 {id:'trongcom',title:'Trống cơm',level:3,key:'G',meter:2,verses:1,pickup:'D5:.5 D5:.5',chords:['G','Am','Bm','C','D','Em'],bars:[
  B('G5:.5 G5:.5 G5:.5 D5:.5','G','Em'),B('D5:.5 D5:.5 G5:.5 G5:.5','G'),B('G5:.5 G5:.5 D5:.5 C5:.5','C','G'),B('D5:.5 D5:1.5','G','D'),
  B('G5:.5 G5:.5 D5:.5 C5:.5','C','G'),B('D5:.5 D5:1.5','G','D'),B('G5:.5 G5:.5 A5:.5 G5:.5','G','C Em'),B('A5:.5 B5:1.5','G','Em'),
  B('G5:.5 G5:.5 A5:.5 G5:.5','G','C Em'),B('A5:.5 B5:1.5','G','Em'),B('B5:.5 B5:.5 D5:.5 E5:.5','G','Em Bm'),B('E5:.5 E5:.5 G5:1','C','Em'),
  B('G5:.5 G5:.5 E5:.5 D5:.5','C','Em G'),B('E5:.25 D5:.25 E5:.5 G5:.25 E5:.25 D5:.5','C','Em G'),B('D5:.5 D5:.5 G5:.5 G5:.5','G'),B('G5:.5 D5:.5 E5:.5 G5:.5','C','Em G'),
  B('D5:.5 D5:.5 G5:.5 G5:.5','G'),B('G5:.5 D5:.25 E5:.25 G5:1','G','Em C')
 ]},
 {id:'xoehoa',title:'Xòe hoa',level:3,key:'F',meter:2,verses:2,chords:['F','Gm','Am','B♭','C','Dm'],bars:[
  B('C5:.5 F5:.5 A5:.5 G5:.5','F','Dm'),B('G5:.5 G5:.5 A5:.5 D5:.5','Gm','C Dm'),B('F5:.5 F5:1.5','F','Dm B♭'),
  B('G5:.5 A5:.5 G5:.5 F5:.5','F','Dm C'),B('D5:.5 C5:.5 C5:1','C','F Am'),B('G5:.5 A5:.5 D5:.5 F5:.5','Dm','B♭ Gm'),
  B('G5:.5 F5:.5 D5:1','Dm','B♭ Gm'),B('G5:.5 A5:.5 G5:.5 F5:.5','F','Dm C'),B('D5:.5 C5:.5 F5:1','F','Dm')
 ]},
 {id:'inhlaoi',title:'Inh lả ơi',level:3,key:'Am',meter:2,verses:2,chords:EASY_CHORDS,bars:[
  B('A5:.5 E5:.25 G5:.25 A5:1','Am'),B('G5:.5 G5:.25 E5:.25 D5:1','Dm','G'),B('A5:.5 E5:.5 D5:.5 E5:.5','Am','C'),B('A5:.5 A5:.25 G5:.25 E5:.25 G5:.75','Am','C Em'),
  B('D5:.5 E5:.5 A5:.5 E5:.5','Am','C'),B('G5:.5 G5:.25 E5:.25 D5:1','Dm','G'),B('A5:.5 E5:.25 G5:.25 A5:1','Am'),B('G5:.5 G5:.25 E5:.25 G5:1','C','Em G')
 ]}
];
