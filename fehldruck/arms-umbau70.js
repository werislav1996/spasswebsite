// Ergänzungen am Serienanschluss. Die Koordinaten der Schalen liegen am
// Griff, diejenigen der Wechselmäntel lokal am Ende des Serienrohrs.
import {PI,K,coal,iron,steel,nickel,wood,leather,box,barrel,bevel,rod,ring,screw,group,bake} from './arms-mesh.js'
import {lauf70,laufText70} from './werkstatt-70.js'

const seiten=[-1,1]
const graphit=0x35444b
// Aussenradius, Anzahl der Felder und freier Innenradius.
const form={
 vss:[31,6,24],lewis:[43,9,22],dp27:[34,7,18],
 m1919:[39,8,20],bren:[30,6,19],chauchat:[29,7,17],striker:[32,5,18]
}
export function laufBauen70(a,k){
 const {id,front,height}=a
 const [d,tief]=lauf70[id][k],[r,n,kern]=form[id]
 const p=group(a.body,0,height,-front)
 p.name=laufText70[k][0]
 const l=tief+d,mitte=(tief-d)*.5
 // Die stirnseitige Bohrung bleibt frei, auch mit separatem Aufsatz.
 barrel(p,coal,0,mitte,kern,l-2)
 barrel(p,iron,0,tief-8,r,17)
 barrel(p,steel,0,tief-16,r+1,4)
 if(k==='rippe70'){
  // Auf der Lewis liegen die Kühlelemente längs, bei der DP und der
  // Striker staffeln sich die Scheiben gegen die Mündung.
  if(id==='lewis'){
   for(let i=0;i<14;i++){
    const t=i*PI/7
    box(p,iron,33*Math.cos(t),33*Math.sin(t),mitte,25,5,l-26,0,0,t)
   }
   barrel(p,graphit,0,mitte,46,19)
  }else{
   const stufen=id==='m1919'||id==='vss'?2:1
   for(let i=0;i<n;i++){
    const z=-d+23+(l-44)*(i+.5)/n,radius=r-(i%stufen)*4-3*(1-i/n)
    barrel(p,i%2?iron:graphit,0,z,radius,(l-44)/n*.53)
    barrel(p,steel,0,z-2,radius+1,2)
   }
  }
 }else{
  // Freie Fenster zwischen den Längsgurten. Das Innenrohr bleibt
  // durch die Durchbrüche sichtbar. Klemmbänder greifen bis zum Kern.
  const stege=id==='m1919'?8:id==='bren'||id==='striker'?4:6
  for(let j=0;j<stege;j++){
   const t=(j+.5)*PI*2/stege
   box(p,graphit,(r-3)*Math.cos(t),(r-3)*Math.sin(t),mitte,7,r*.47,l-19,0,0,t)
  }
  const felder=id==='m1919'?5:id==='vss'||id==='lewis'?4:3
  for(let i=1;i<felder;i++){
   const z=tief-l*i/felder
   barrel(p,iron,0,z,r+1,14)
   for(const s of seiten)screw(p,s*(r+1),0,z,3)
  }
 }
 barrel(p,iron,0,17-d,r+1,17)
 barrel(p,steel,0,12-d,r+1.4,3)
 barrel(p,coal,0,6-d,kern+3,11)
 barrel(p,K,0,1-d,kern*.71,2)
 ring(p,nickel,0,0,1-d,kern*.79,1.3)
 return bake(p)
}

// Alle Profile sitzen an den zwei Endkappen des gemeinsamen Vorderschafts.
// Auf der Unterseite sind die tiefe Mulde und die Leiter auch zwischen
// den Fingern der Stützhand sichtbar.
export function griff70(p,k,w,h,l){
 const offen=k==='leiter70'
 const n=Math.max(4,Math.round((l-19)/24))
 for(const s of seiten){
  const x=(w+2)*s
  if(offen){
   for(const y of [-h+3,h-5])bevel(p,iron,x,y,0,12,12,l-7,3)
   for(let i=0;i<n;i++){
    const z=(l-22)*((i+.5)/n-.5)
    rod(p,graphit,[x,h-6,z-4],[x,-h+5,z+4],5)
    if(s===1)bevel(p,coal,0,-h+3,z+4,w*2+9,14,11,4)
    if(i%2===0)screw(p,x+s*4,h-6,z-4)
   }
   // Die lichte Mitte bleibt offen, die Wangen haben einen eigenen Sitz.
   // Die Rippen der breiten Kühlmäntel reichen bis über die Auflage.
   // Das Profil bleibt vor beiden Kit-Schalen und hinter der Lichtachse.
   bevel(p,steel,(w-2)*s,-1,0,22,14,l-15,3)
  }else{
   bevel(p,wood,x-s*6,-4,0,19,h*2-8,l-17,7)
   const form=[[-.45,-3],[-.38,4],[-.22,11],[.2,9],[.39,1],[.45,-6]]
   for(let i=1;i<form.length;i++){
    const [z,y]=form[i-1],[v,u]=form[i]
    rod(p,leather,[x,y,z*l],[x,u,v*l],6)
    rod(p,wood,[x,y-10,z*l],[x,u-10,v*l],7)
   }
   for(const z of [-l*.37,l*.37])screw(p,x+s*4,-h*.53,z,3.4)
  }
 }
 if(!offen){
  bevel(p,wood,0,2-h,0,w*2+1,21,l-13,7)
  bevel(p,coal,0,2-h,21-l*.5,w*2+4,36,19,7)
  bevel(p,leather,0,-h-8,5,w*1.65,6,l*.55,2)
 }
}

// Das hintere Lager bleibt bei den Gewehren vom jeweiligen Kurzrahmen
// erhalten. Zusätzliche Aufnahmen liegen vor dem Magazin- und Deckelweg.
export function gehaeuse70(p,a){
 const {id,height:y}=a
 if(id==='vss'){
  bevel(p,coal,0,-24,-213,59,39,112,7)
  for(const s of seiten){
   const x=27*s
   rod(p,wood,[x,-33,-164],[x,-61,-201],11)
   rod(p,wood,[x,-61,-201],[x,-57,-253],11)
   rod(p,wood,[x,-57,-253],[x,-9,-297],11)
   for(const z of [-174,-245])screw(p,x+s*10,-32,z,4)
  }
  barrel(p,iron,y,-299,29,25)
  for(const z of [-321,-335,-349])barrel(p,graphit,y,z,28,8)
  return
 }
 if(id==='striker'){
  // Der geschlossene obere Steg läuft über der drehenden Trommel.
  bevel(p,iron,0,39,-216,60,55,48,10)
  bevel(p,graphit,0,76,-129,53,15,149,5)
  bevel(p,iron,0,57,-58,46,46,23,7)
  bevel(p,coal,0,31,-274,46,49,81,9)
  for(const z of [-239,-267,-309])barrel(p,iron,34,z,32,14)
  for(const s of seiten){
   rod(p,graphit,[s*22,75,-196],[s*22,48,-227],10)
   rod(p,coal,[s*19,23,-233],[s*19,-18,-267],9)
   for(const z of [-215,-59])screw(p,s*27,54,z,5)
  }
  return
 }
 if(id==='lewis'){
  const vorn=683
  for(const z of [366,528,vorn]){
   barrel(p,coal,y,-z,43,21)
   barrel(p,steel,y,-z,44,5)
  }
  for(let i=0;i<8;i++){
   const t=(i+.5)*PI/4
   box(p,graphit,33*Math.cos(t),y+33*Math.sin(t),-521,18,7,327,0,0,t)
  }
  for(const s of seiten){
   const x=31*s
   rod(p,iron,[x,-18,-317],[x,-62,-367],9)
   rod(p,iron,[x,-62,-367],[x,-20,-530],9)
   screw(p,39*s,-60,-369,4)
  }
  return
 }
 if(id==='dp27'){
  // Ein tiefer Schlitten mit zwei auslaufenden Dreiecken.
  bevel(p,coal,0,-56,-437,52,17,241,5)
  for(const z of [309,467,629])barrel(p,graphit,y,-z,32,27)
  for(const s of seiten){
   const x=24*s
   for(const [u,v] of [[306,344],[462,344],[462,535],[632,535]])
    rod(p,iron,[x,9,-u],[x,-55,-v],8)
   for(const z of [-344,-535])screw(p,32*s,-55,z,5)
  }
  return
 }
 if(id==='m1919'){
  bevel(p,graphit,0,-39,-476,51,18,391,4)
  for(const z of [-284,-474,-662])barrel(p,iron,y,z,37,24)
  for(const s of seiten){
   const x=s*31
   bevel(p,iron,x,29,-474,14,16,386,5)
   for(let i=0;i<6;i++){
    const u=-281-i*64
    rod(p,graphit,[x,i%2?-37:29,u],[x,i%2?29:-37,u-64],8)
    screw(p,x+7*s,i%2?-37:29,u,4)
   }
   bevel(p,coal,x,-37,-474,14,13,393,4)
  }
  return
 }
 if(id==='bren'){
  // Der hohe seitliche Originalbügel bleibt gegenüber der Visierlinie.
  bevel(p,leather,0,-38,-314,57,25,178,8)
  for(const s of seiten){
   const x=29*s
   bevel(p,wood,x,-5,-311,15,57,165,6)
   rod(p,wood,[x,-44,-248],[x,-68,-305],11)
   rod(p,wood,[x,-68,-305],[x,-29,-394],11)
   for(const z of [-243,-374])screw(p,37*s,-13,z,4)
  }
  barrel(p,graphit,y,-406,32,24)
  barrel(p,steel,y,-414,33,5)
  return
 }
 if(id==='chauchat'){
  for(const z of [-255,-405]){
   barrel(p,coal,y,z,31,26)
   bevel(p,iron,0,-11,z,61,63,23,7)
   bevel(p,wood,0,-42,z,59,66,33,10)
   for(const s of seiten)screw(p,31*s,-53,z,5)
  }
  bevel(p,wood,0,-64,-330,56,24,152,8)
  for(const s of seiten)rod(p,leather,[s*25,-68,-276],[s*25,-68,-384],6)
 }
}
