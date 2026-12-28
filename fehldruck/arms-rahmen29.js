// Die Schale wird beim ersten Einbau erzeugt. Ihr beweglicher Beschlag
// bleibt am Originalgelenk und teilt dessen Hub in Spiel und Werkbank.
import {K,coal,iron,steel,wood,leather,brass,box,barrel,bevel,rod,ring,screw,group,bake} from './arms-mesh.js'
import {huelse,rippen,bogen,keil,schiene,rumpf,rohr} from './arms-rahmen.js'

const seiten=[-1,1],blau=0x354657,oliv=0x62704a
function sattel(g,p){
 huelse(g,blau,-156,37,0,51,51,9)
 huelse(g,brass,-149,26,-20,56,14)
 huelse(g,leather,-394,-153,-13,45,34)
 for(const z of [-389,-277,-165]){
  huelse(g,coal,z-7,z+7,-2,55,62,12)
  huelse(g,brass,z-2,z+2,-2,56,63,12)
 }
 for(const s of seiten){
  for(const z of [-333,-221]){
   bevel(g,wood,17*s,-10,z,17,39,98,8)
   for(let j=0;j<3;j++)box(g,leather,25*s,-17+6*j,z,2,2,74)
  }
  bevel(g,brass,s*26,16,-60,5,11,164,2)
  bevel(g,brass,s*26,-1,-23,5,29,81,2)
  for(const z of [-136,-54,8])screw(g,s*29,-1,z,4)
  rod(p,brass,[s*6,-1,0],[s*6,-37,14],4)
  rod(p,iron,[s*6,-37,14],[s*6,-38,46],4)
  screw(p,10*s,-37,14)
 }
 barrel(p,leather,-101,90,10,49)
 for(const z of [69,110])barrel(p,brass,-101,z,11,4)
}

function bull(g,p,aug){
 const c=aug?oliv:blau,h=aug?278:337,v=aug?-187:-239
 huelse(g,c,v,191,0,62,59,11)
 huelse(g,coal,71,182,-33,62,20)
 huelse(g,K,h-8,h+10,-23,68,114,10)
 huelse(g,c,183,h,23,62,23)
 keil(g,c,162,196,60,-2,-6,54,81)
 rohr(g,8,aug?-264:-286,v+12,15)
 for(const s of seiten){
  const x=30*s
  // Oberer Steg und unterer Holm lassen den Rückraum offen.
  rod(g,c,[x,-34,186],[x,-64,h],8)
  rod(g,iron,[x,20,h-12],[x,-47,h-41],6)
  bevel(g,K,x,10,132,4,22,163,2)
  const z=aug?98:133
  bevel(p,steel,36*s,6,z,4,5,67,1.8)
  for(let j=0;j<4;j++)box(p,iron,37*s,11,z+13+j*6,3,10,3,.22)
  for(const k of [47,189,h-6])screw(g,33*s,-16,k,4)
 }
 if(aug){
  huelse(g,oliv,-251,-175,-3,56,55,10)
  rippen(g,-244,-189,56,1,25,5,coal,-.29)
  huelse(g,oliv,-126,33,72,41,15)
  for(const s of seiten){
   for(const z of [-109,14])rod(g,oliv,[16*s,24,-45],[16*s,71,z],10)
   screw(g,s*26,36,-45,4)
  }
  bogen(g,oliv,-158,3,-21,76,49,36)
 }else{
  huelse(g,coal,-258,72,72,43,13)
  huelse(g,blau,-270,-218,1,53,54,9)
  for(const s of seiten){
   // Die Mittelstützen laufen aussen am Spannhebel vorbei.
   const x=s*21
   for(const z of [-242,-92,58]){
    for(const dz of [-48,48])if(z+dz>-260&&z+dz<78)
     rod(g,blau,[x,24,z],[x,71,z+dz],8)
    screw(g,s*29,32,z,4)
   }
  }
  bogen(g,coal,-202,1,-21,63,51)
  rippen(g,-218,-110,62,-8,23,7)
 }
}

function flinte(g,p,spas){
 const c=spas?iron:blau
 huelse(g,c,-190,48,1,spas?66:53,62,10)
 barrel(g,coal,-28,-318,16,373)
 barrel(g,iron,-28,-492,19,26)
 for(const s of seiten){
  const x=s*(spas?34:28)
  bevel(g,coal,x,-14,-75,5,10,190,2)
  for(const z of [-161,9])screw(g,x+s*3,-14,z,3.5)
  // Die Seitenwangen des Schuhs gleiten mit der Holz- bzw. Polymerhülse.
  const b=s*(spas?36:32),z=spas?-347:-311,y=spas?-37:-22
  bevel(p,iron,b,y,z,6,20,172,3)
  bevel(p,K,b+s*3,y,z,3,8,142,1)
  for(const k of [-77,77])screw(p,b+s*3,y,z+k,3)
  for(let i=-3;i<=3;i++)box(p,spas?steel:wood,b+s*5,y,z+17*i,3,16,8,-.25)
 }
 if(spas){
  rohr(g,9,-441,-151,18)
  for(const z of [-478,-201])huelse(g,coal,z-12,z+12,16,68,48,10)
  huelse(g,iron,-480,-176,36,36,7)
  for(const s of seiten){
   bevel(g,coal,30*s,0,-340,7,9,276,3)
   for(let j=0;j<10;j++){
    const z=-460+26*j
    rod(g,iron,[30*s,0,z],[16*s,36,z+14],5)
   }
   for(const z of [-478,-201])screw(g,s*34,13,z,4)
  }
 }else{
  huelse(g,blau,-446,-141,34,13,5)
  for(let j=0;j<7;j++)huelse(g,iron,-446+41*j,-434+41*j,27,10,13)
  for(const z of [-177,-193])barrel(g,blau,9,z,20,8)
  barrel(g,steel,9,-446,19,10)
 }
}

function kran(g,p){
 rumpf(g,oliv,-91,51,65,39,-31,true)
 barrel(g,iron,8,-366,32,237)
 barrel(g,K,8,-484,29,8)
 ring(g,steel,0,8,-484,33,3)
 for(const z of [-469,-446,-377,-292,-260])barrel(g,coal,8,z,39,13)
 huelse(g,oliv,-376,-277,0,75,97,12)
 huelse(g,coal,-377,-303,-53,54,48)
 rippen(g,-370,-309,54,-55,32,5,iron)
 huelse(g,coal,-317,-58,42,53,9)
 schiene(g,-334,-20,64,39)
 for(const s of seiten){
  for(let j=0;j<8;j++){
   const z=-313+j*31
   rod(g,oliv,[s*23,j%2?62:42,z],[s*23,j%2?42:62,z+31],5)
  }
  for(const z of [-341,-294,-65])screw(g,38*s,9,z,6)
  rod(p,oliv,[s*10,0,0],[28+s*10,33,0],6)
 }
 rod(g,coal,[-28,-80,-260],[-28,-23,-304],11)
 barrel(p,iron,0,0,16,32)
 barrel(p,steel,0,17,11,5)
 barrel(p,K,0,20,6,3)
}

function gelenk(g,p){
 huelse(g,blau,-201,52,17,57,38,8)
 huelse(g,coal,-154,48,-15,55,27,7)
 keil(g,coal,-202,-154,50,-6,-15,12,27)
 huelse(g,K,-201,52,-1,59,6,2)
 rippen(g,-196,-111,57,18,19,6,K,-.39)
 for(const s of seiten){
  bevel(g,iron,s*29,-14,-63,5,7,143,2)
  for(const z of [-150,-44,32])screw(g,30*s,-2,z,5)
  for(const z of [0,-106]){
   rod(p,blau,[s*12,0,z],[s*12,20,z+(z?25:-25)],5)
   screw(p,s*17,2,z,3)
  }
 }
}

export function bau29(g,a){
 const {id}=a
 const p=group(a.loop||a.pump||a.swingArm||a.neu?.buegel||a.slide)
 p.name='Gehäusebeschlag · '+id
 if(id==='lever')sattel(g,p)
 else if(id==='aug'||id==='famas')bull(g,p,id==='aug')
 else if(id==='pump'||id==='spas')flinte(g,p,id==='spas')
 else if(id==='sechser')kran(g,p)
 else gelenk(g,p)
 a.beschlag29=bake(p)
}
