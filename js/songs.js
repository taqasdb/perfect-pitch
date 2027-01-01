/* Đệm hát: dữ liệu bài hát (giai điệu thuộc phạm vi công cộng / dân gian)
   m: giai điệu một ô nhịp, "nốt:số phách" (R = nghỉ) · c: hợp âm chuẩn · y: hợp âm thay thế được tính điểm */
const B=(m,c,y='')=>({m,c,y:y?y.split(' '):[]});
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
 ]}
];
