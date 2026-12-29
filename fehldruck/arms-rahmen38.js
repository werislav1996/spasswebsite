// Wechselrahmen für «Doppelspiel». Die feste Schale sitzt auf der Griffachse.
// Bewegliche Einsätze hängen direkt am ursprünglichen Gelenk. Dadurch nutzen
// Werkbank, Nachladen und Rücklauf denselben Drehpunkt.
import {PI,coal,iron,steel,brass,leather,bevel,box,rod,cyl,barrel,screw,streak,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'
import {heckschacht} from './arms-rahmen.js'

const seiten=[-1,1],blau=0x384655,nuss=0x884323
function linie(q,c,x,y,z,w,h,l){
 bevel(q,c,x,y,z,w,h,l,Math.min(5,w*.3,h*.3,l*.3))
}
function steg(q,c,x,y,z,y2,z2,r){
 rod(q,c,[x,y,z],[x,y2,z2],r)
}
function rillen(q,x,y,z,n,h,abstand,neigung=.25){
 for(const s of seiten)for(let j=0;j<n;j++)box(q,coal,s*x,y,z-j*abstand,4,h,4,neigung)
}
function holz(q,x,y,z,l){
 for(const s of seiten)for(let i=-2;i<=2;i++)
  streak(q,i%2?leather:0xde9a58,s*x,y+i*4,z+i*2,l-Math.abs(i)*7,1,.015*i)
}
// Die Gehäusewahl schaltet auch diesen separaten Mesh-Zweig um.
function einsatz(p,lager,name){
 const q=p.gelenkTeil=teil(lager,name)
 q.visible=false
 return q
}
function luchs(p,a,klassik,frei){
 form(p,klassik?nuss:blau,[[-116,1,28,18],[-89,0,34,25],[21,-5,31,29],[49,-7,26,23]])
 // Fenster um die Bolzenkassette. Der Spannschlitten läuft darüber.
 for(const s of seiten){
  const x=s*25
  linie(p,iron,x,7,-199,10,12,218)
  linie(p,klassik?nuss:coal,x,-17,-199,9,9,218)
  for(const z of [-107,-284])linie(p,steel,x,-5,z,12,32,15)
  if(frei)for(let j=0;j<4;j++)steg(p,blau,x,-16,-111-44*j,7,-141-44*j,5)
  else if(!klassik)for(const z of [-147,-241])linie(p,iron,x,-4,z,11,29,40)
  // Hohe Schiene mit freiem Durchgang für Sehne und Nocke.
  steg(p,klassik?nuss:iron,x,8,26,68,4,7)
  steg(p,klassik?nuss:iron,x,10,-100,68,-81,7)
  if(!klassik)linie(p,blau,x,56,-39,12,17,90)
  for(const z of [-90,10])screw(p,x+s*6,47,z,4)
 }
 linie(p,coal,0,69,-41,61,12,135)
 if(klassik){
  form(p,nuss,[[-472,-3,16,10],[-413,-8,24,20],[-316,-12,27,24],[-277,-6,26,16]])
  holz(p,26,-12,-338,75)
  for(const z of [-409,-301])linie(p,leather,0,-8,z,55,48,10)
 }else if(frei){
  // Durchbrochener Unterzug bis zur verstärkten Wurfarmwurzel.
  linie(p,coal,0,-25,-380,52,14,192)
  for(const z of [-465,-293])linie(p,blau,0,-6,z,64,52,23)
  for(const s of seiten)for(let j=0;j<4;j++)steg(p,iron,s*23,-24,-308-40*j,12,-335-40*j,6)
  for(const s of seiten)steg(p,blau,s*18,-24,-466,9,-530,7)
 }else{
  form(p,blau,[[-483,6,21,11],[-434,-2,32,20],[-311,-10,31,29],[-276,-7,28,20]])
  rillen(p,31,-7,-307,13,28,10)
 }
}
function nitro(p,a,klassik,frei){
 const q=einsatz(p,a.neu.rohre,'Vorderschaft am Laufpaar')
 // Die feste Basküle endet am Scharnier. Die Schäftung vor dem
 // Drehpunkt öffnet sich zusammen mit den Rohren.
 form(p,klassik?nuss:blau,[[-12,5,32,28],[21,3,35,31],[67,-4,30,29],[92,-9,24,22]])
 linie(p,iron,0,-16,-54,70,27,103)
 linie(p,iron,0,34,1,34,13,49)
 for(const s of seiten){
  const x=s*36
  cyl(p,iron,x,-16,-98,15,10,0,0,PI/2)
  screw(p,s*42,-16,-98,7)
  if(klassik){
   linie(p,steel,x,-3,-29,8,45,112)
   for(let j=0;j<10;j++){
    const y=Math.sin(PI*j/5)*8
    streak(p,leather,s*41,y,-75+10*j,14,1.8,.31*j)
   }
   for(const z of [-74,17])screw(p,s*41,-10,z,4)
  }else if(frei){
   steg(p,iron,x,-15,-96,9,-16,7)
   steg(p,iron,x,-15,-96,-36,-20,7)
   linie(p,coal,x,-12,-14,13,62,22)
  }else{
   linie(p,blau,x,-10,-44,10,33,65)
   for(const z of [-75,-12])cyl(p,iron,x,-7,z,21,12,0,0,PI/2)
   for(const z of [-75,-12])screw(p,s*43,-7,z,6)
  }
 }
 if(klassik){
  holz(p,31,2,53,42)
  form(q,nuss,[[-409,-10,22,16],[-359,-16,33,20],[-211,-20,33,22],[-145,-9,24,15]])
  holz(q,33,-21,-280,124)
 }else if(frei){
  for(const s of seiten){
   linie(q,blau,s*23,-39,-254,14,14,226)
   for(const z of [-167,-282,-355])steg(q,steel,s*21,-36,z,5,z-21,6)
  }
  for(const z of [-188,-303,-376])linie(q,iron,0,0,z,60,16,16)
  linie(q,iron,0,-38,-292,59,12,61)
 }else{
  linie(q,blau,0,-23,-282,65,41,158)
  rillen(q,33,-25,-218,14,24,10,-.28)
  for(const z of [-363,-204])linie(q,coal,0,-20,z,71,46,16)
 }
 bake(q)
}
function richter(p,a,klassik,frei){
 const {id,neu:f}=a,r=id==='rsh12',hoch=r?52:41,unten=r?-17:-23
 const x=r?31:27,start=r?-117:-112
 const c=klassik?steel:frei?blau:iron
 form(p,c,[[-22,8,x,32],[4,9,x+1,37],[28,3,x,32],[42,-10,x-7,17]])
 // Der Trommelkran bleibt nach links offen.
 linie(p,c,0,hoch,-59,r?42:36,13,156)
 linie(p,iron,0,unten,-61,43,14,122)
 linie(p,c,0,r?16:9,start,2*x-10,r?79:67,23)
 for(const s of seiten){
  screw(p,s*x,12,7,5)
  screw(p,s*(x-5),-5,start,4)
 }
 const v=r?-203:-171,y=r?2:22
 if(klassik){
  // Abgesetzte Laufseele und handgerundeter Aussengrat.
  barrel(p,iron,y,(v+start)/2,r?21:17,start-v)
  linie(p,steel,0,hoch-9,(v+start)/2,21,19,start-v+12)
  linie(p,iron,0,r?23:0,(v+start)/2,34,24,start-v)
  for(const s of seiten)steg(p,brass,s*15,-9,start,8,v+7,3.5)
 }else if(frei){
  const l=r?241:189
  linie(p,coal,0,hoch-3,(-l+start)/2,46,19,l+start+5)
  linie(p,blau,0,unten,(-l+start)/2,45,18,l+start+10)
  for(const s of seiten){
   for(let j=0;j<3;j++){
    const z=start-10+(start+l-18)*(-j/3)
    steg(p,iron,s*20,unten,z,hoch-3,z-(start+l-18)/3,5)
   }
  }
  linie(p,blau,0,(hoch+unten)/2,-l+6,52,hoch-unten+8,15)
  linie(p,coal,0,-16,28,48,39,25)
 }else{
  // Die kompakte Wange läuft am Ansatz aus und gibt die Laufspitze frei.
  const ende=r?-174:-148
  form(p,blau,[[ende,y,x-10,16],[ende+14,11,x-5,r?29:23],[start,12,x-4,r?36:29]])
  rillen(p,x-5,11,start-6,r?5:3,23,8)
 }
 if(!r){
  const q=einsatz(p,f.zylinder,'Trommelmantel')
  if(!klassik)for(const z of [9,f.tiefe-8])barrel(q,iron,0,z,frei?29:28,9)
  for(let j=0;j<5;j++){
   const winkel=(j+.5)*2*PI/5
   const ort=[Math.sin(winkel)*26,Math.cos(winkel)*26]
   if(klassik)barrel(q,iron,ort[1],38,4,61,ort[0])
   else if(frei)box(q,blau,...ort,42,22,6,63,0,0,-winkel)
   else for(const z of [19,61])box(q,coal,...ort,z,17,4,6,0,0,-winkel)
  }
  bake(q)
 }
}
function pistole(p,a,klassik,frei){
 const kurz=a.id==='alien',x=kurz?18:24,front=kurz?-156:-184
 const c=klassik?steel:frei?blau:iron
 form(p,c,[[front,-8,x-4,10],[-101,-9,x,16],[-21,-10,x+2,20],[36,-12,x+1,18]])
 if(klassik){
  for(const s of seiten){
   linie(p,kurz?blau:nuss,s*(x+1),-12,-38,8,29,94)
   for(const z of [-77,0])screw(p,s*(x+5),-14,z,3)
   if(!kurz)for(let j=0;j<6;j++)box(p,leather,s*28,-13,-18-9*j,3,18,3,.22)
  }
  if(kurz)linie(p,blau,0,32,-57,36,10,162)
 }else if(frei){
  // Feste Aussenholme lassen den Schlitten durch die hintere Öffnung laufen.
  const hoehe=kurz?32:37
  for(const s of seiten){
   const seite=s*(x+8)
   linie(p,blau,seite,-11,-56,12,24,204)
   linie(p,blau,seite,hoehe-4,-38,11,11,206)
   for(const z of [-129,-104,27,52])steg(p,iron,seite,-11,z,hoehe-4,z+9,5)
   for(const z of [-125,43])screw(p,s*(x+14),-6,z,4)
  }
  linie(p,coal,0,hoehe,-41,2*x+20,9,172)
  linie(p,iron,0,-22,39,2*x+23,35,48)
  linie(p,blau,0,-19,-145,2*x+14,17,49)
 }else{
  linie(p,coal,0,-22,-92,2*x,10,123)
  for(const s of seiten){
   const seite=s*(x+2)
   // Die festen Fensterwangen tragen die Zielbrücke der Alien.
   linie(p,blau,seite,kurz?30:19,-61,8,9,168)
   for(const z of [-136,-75,4])steg(p,blau,seite,-13,z,kurz?27:19,z+14,4)
  }
  if(kurz)linie(p,iron,0,32,-53,42,11,160)
  rillen(p,x+2,-11,-31,7,14,9)
 }
 if(kurz&&klassik)for(const z of [-131,14])linie(p,iron,0,15,z,30,34,17)
}
function axe(p,a,klassik,frei){
 const q=einsatz(p,a.neu.unterhebel,'Unterhebelprofil')
 const c=klassik?nuss:frei?blau:iron
 form(p,c,[[-123,-1,16,23],[-97,4,25,27],[11,5,25,31],[57,-4,22,25],[76,-8,19,16]])
 steg(p,iron,0,6,19,30,43,7)
 linie(p,steel,0,28,42,19,7,19)
 if(klassik){
  form(p,nuss,[[-332,-1,15,18],[-291,-5,27,26],[-149,-5,27,26],[-126,2,18,17]])
  holz(p,27,-8,-225,133)
  holz(p,25,2,-45,85)
 }else if(frei){
  linie(p,coal,0,-29,-230,44,13,193)
  for(const s of seiten)for(let i=0;i<4;i++)steg(p,iron,s*21,-28,-141-i*48,16,-174-i*48,6)
  for(const z of [-325,-135])linie(p,blau,0,-4,z,51,51,13)
 }else{
  linie(p,blau,0,-7,-221,53,49,127)
  rillen(p,27,-10,-169,11,26,10)
  for(const z of [-156,-288])linie(p,coal,0,-8,z,59,54,11)
 }
 for(const z of [-89,14])for(const s of seiten)screw(p,s*25,-7,z,5)
 // Gleicher Gelenkpunkt und Griff trotz unterschiedlich grosser Öffnungen.
 const kontur=frei?[[0,0],[-42,8],[-78,23],[-92,85],[-83,121],[-52,132],[-9,102]]:
  klassik?[[0,0],[-42,8],[-55,53],[-73,93],[-65,126],[-52,132],[-8,102]]:
  [[0,0],[-40,10],[-52,47],[-55,124],[-52,132],[-8,102]]
 for(let i=1;i<kontur.length;i++)
  steg(q,klassik&&i>1&&i<5?leather:iron,0,...kontur[i-1],...kontur[i],klassik?7:5.5)
 steg(q,steel,0,-42,8,-43,69,4)
 steg(q,iron,0,-43,69,-18,85,5)
 if(klassik)for(let j=0;j<5;j++)steg(q,nuss,0,-45-j*2,18+6*j,-45-j*2,21+6*j,8)
 bake(q)
}
function snake(p,a,klassik,frei){
 const z=frei?heckschacht.snake:-119
 form(p,klassik?iron:blau,[[-167,3,34,23],[-133,4,44,28],[31,3,44,30],[48,-2,36,23]])
 linie(p,iron,0,-31,z,92,32,86)
 // Obere Visieraufnahme und Dach über den beiden Verschlüssen.
 linie(p,coal,0,59,-71,46,19,206)
 for(let i=0;i<12;i++)linie(p,iron,0,69,5-i*14,39,5,9)
 for(const dz of [-150,-92,-19,17])linie(p,blau,0,39,dz,42,35,19)
 if(klassik){
  for(const s of seiten){
   barrel(p,iron,12,-275,22,236,23*s)
   for(const dz of [-376,-213,-159])barrel(p,steel,12,dz,24,12,23*s)
  }
  linie(p,coal,0,-15,-275,69,29,241)
  rillen(p,35,-17,-196,17,17,11,-.17)
 }else if(frei){
  // Hinter dem Griff liegt der gesamte Magazinschacht. Die Stütze
  // beginnt am Ende des Kastens und wird vom Bullpup-Gelenk verkürzt.
  form(p,blau,[[28,2,37,25],[86,2,41,33],[115,2,44,36],[199,2,44,36],[220,-4,35,28]])
  linie(p,iron,0,36,136,78,22,156)
  linie(p,coal,0,50,139,73,10,134)
  rillen(p,42,4,102,6,43,9)
  form(p,iron,[[-399,10,37,15],[-361,4,42,23],[-203,-4,43,31],[-148,4,40,26]])
  rillen(p,43,1,-217,12,31,12,-.31)
  for(const s of seiten)steg(p,coal,s*28,-34,-166,-20,-368,8)
 }else{
  // Die Mittelöffnung und die seitlichen Felder geben beide Läufe frei.
  for(const s of seiten){
   const x=s*34
   linie(p,blau,x,29,-275,16,14,235)
   linie(p,blau,x,-17,-275,16,16,235)
   for(let j=0;j<6;j++)steg(p,iron,x,-16,-165-41*j,28,-184-41*j,6)
  }
  for(const dz of [-396,-278,-164])linie(p,iron,0,6,dz,86,62,12)
 }
 linie(p,coal,0,-24,-293,68,14,94)
}
const formen={luchs,nitro,judge:richter,rsh12:richter,alien:pistole,af2011:pistole,axe,snake}
export function rahmen38(p,a,key){
 if(key!=='klassik112'&&key!=='modern112'&&key!=='frei112')return false
 formen[a.id](p,a,key==='klassik112',key==='frei112')
 return true
}
