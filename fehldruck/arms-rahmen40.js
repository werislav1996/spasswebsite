// Austauschrahmen für «Einsatz 8». Ein fester Körper und ein Einsatz am
// vorhandenen Gelenk werden zusammen mit der Gehäusewahl umgeschaltet.
import {PI,K,coal,iron,steel,nickel,leather,brass,box,cyl,rod,bevel,barrel,screw,streak,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],nuss=0x884323,blau=0x384655,alu=0x526475
function strebe(p,c,x,y,z,y2,z2,r){
 rod(p,c,[x,y,z],[x,y2,z2],r)
}
function rillen(p,x,y,z,n,d,h,rx=.28){
 for(const s of seiten)for(let i=0;i<n;i++)box(p,K,s*x,y,z-d*i,4,h,d*.46,rx)
}
function maserung(p,x,y,z,l){
 for(const s of seiten)for(let i=-2;i<=2;i++)
  streak(p,i%2?leather:0xde9a58,s*(x+.1),y+3*i,z-i*3,l-7*Math.abs(i),1.4,.03*i)
}
function schiene(p,y,z,n){
 bevel(p,coal,0,y,z,32,10,n*13,3)
 for(let i=0;i<n;i++)box(p,iron,0,y+6,z+13*(i-(n-1)/2),36,5,7)
}

function chronos(p,q,alt,frei){
 // Die Fokusmarken auf der Stirnseite des Schlittens bleiben frei.
 if(alt){
  form(p,nuss,[[-149,-6,14,9],[-108,-10,20,13],[-71,-10,20,14],[12,-12,22,17],[36,-6,17,10]])
  maserung(p,20,-10,-90,40)
  bevel(p,iron,0,-17,-132,27,10,56,4)
  for(const s of seiten){
   screw(p,s*22,-10,9,5)
   box(q,brass,s*23,16,-114,4,5,62)
   for(let i=0;i<4;i++)box(q,nickel,s*22,14,11-10*i,4,18,3,.4)
  }
  // Kurzer Sattel am Griff mit zwei seitlichen Streben.
  bevel(p,iron,0,33,-15,42,11,70,4)
  for(const s of seiten)strebe(p,iron,s*24,-7,10,33,-4,5)
 }else if(frei){
  // Äussere Holme des Karabinerrahmens umschliessen den Schlittenweg.
  form(p,blau,[[-164,-6,21,10],[-125,-10,31,17],[18,-10,31,18],[66,-8,24,14]])
  bevel(p,coal,0,36,-49,58,12,242,4)
  for(const s of seiten){
   const x=s*29
   for(const z of [-126,-101,32,58])strebe(p,alu,x,-11,z,37,z-14,6)
   bevel(p,alu,x,-7,-36,11,22,206,4)
   for(const z of [-124,51])screw(p,x+s*6,-7,z,4)
   for(let j=0;j<3;j++)box(q,nickel,s*23,14,-30-j*13,4,15,7,-.32)
  }
  schiene(p,39,-75,11)
  rillen(p,34,-8,-88,5,10,14)
 }else{
  form(p,blau,[[-163,-8,17,11],[-121,-13,24,17],[-86,-13,24,17],[-47,-8,21,11],[28,-12,22,17]])
  rillen(p,24,-11,-90,6,7,19)
  bevel(p,iron,0,36,-70,43,11,165,4)
  for(const s of seiten){
   for(const z of [-123,13])strebe(p,blau,s*24,-11,z,35,z-14,6)
   screw(p,s*29,-8,-122,4)
   box(q,steel,s*23,15,-75,4,8,86)
   for(const z of [-96,-84,-72])box(q,coal,s*25,15,z,3,10,6,-.35)
  }
 }
}

function gaemse(p,q,alt,frei){
 // Stege tangential um die Winde, eine eigene Nabe pro Wechselrahmen.
 form(p,alt?nuss:blau,[[-104,10,27,17],[-79,4,35,33],[-15,4,35,33],[39,6,26,20]])
 bevel(p,iron,0,23,-235,56,55,103,9)
 for(const s of seiten){
  screw(p,s*35,8,-40,6)
  cyl(q,alt?brass:alu,s*46,0,0,alt?17:frei?11:22,7,0,0,PI/2)
  const n=alt?3:frei?5:6
  for(let i=0;i<n;i++){
   const u=i*PI*2/n
   box(q,alt?brass:frei?steel:coal,s*47,20*Math.cos(u),20*Math.sin(u),5,frei?37:21,6,u)
  }
 }
 if(alt){
  maserung(p,35,5,-48,60)
  form(p,nuss,[[-288,6,19,18],[-266,-1,31,36],[-214,-1,31,36],[-185,2,21,25]])
  maserung(p,31,-9,-238,48)
  for(const z of [-262,-216])bevel(p,leather,0,-4,z,66,71,9,10)
  for(const s of seiten){
   strebe(p,iron,s*25,24,-8,64,-36,6)
   strebe(p,iron,s*25,64,-36,66,-112,6)
   strebe(p,iron,s*25,66,-112,49,-128,6)
  }
  schiene(p,69,-79,10)
 }else if(frei){
  // Offene Zugbrücke mit oberem und unterem Seilfenster.
  for(const s of seiten){
   const x=s*24
   strebe(p,alu,x,19,15,68,-43,7)
   strebe(p,alu,x,68,-43,69,-223,7)
   strebe(p,alu,x,69,-223,18,-288,7)
   strebe(p,iron,x,-13,-61,-54,-114,7)
   strebe(p,iron,x,-54,-114,-54,-188,7)
   strebe(p,iron,x,-54,-188,-13,-235,7)
  }
  schiene(p,71,-117,16)
  bevel(p,alu,0,-9,-228,63,41,48,7)
  rillen(p,32,-7,-212,4,10,26)
 }else{
  form(p,blau,[[-300,21,21,25],[-233,10,32,45],[-62,9,32,47],[-25,17,27,35]])
  schiene(p,61,-102,14)
  bevel(p,coal,0,-29,-220,56,21,110,6)
  rillen(p,33,8,-206,6,10,32,-.35)
  for(const s of seiten)strebe(p,alu,s*30,35,-34,52,-104,8)
 }
}

function javelin(p,q,alt,frei){
 // Sucher und Objektive bleiben am Bediengerät. Rohrmanschetten und
 // Längsrippen werden beim Nachladen zusammen mit dem Rohr abgehoben.
 const c=alt?iron:frei?alu:blau
 form(p,c,[[-310,2,34,14],[-247,-7,51,23],[-30,-7,51,23],[40,1,32,14]])
 bevel(p,coal,0,143,-94,65,21,212,7)
 rod(p,iron,[-81,99,-134],[0,140,-135],19)
 for(const y of [22,80]){
  barrel(p,iron,y,-144,31,239,-77)
  barrel(p,coal,y,-253,34,35,-77)
  barrel(p,0x376a62,y,-271,23,3,-77)
  barrel(p,K,y,-23,21,6,-77)
 }
 if(alt){
  // Zwei voneinander abgesetzte runde Objektivtuben auf einem Holzschuh.
  bevel(p,nuss,-76,-9,-139,80,39,186,10)
  for(const z of [-217,-84]){
   bevel(p,iron,-78,51,z,76,139,18,12)
   for(const y of [22,80])screw(p,-117,y,z,6)
  }
  for(const y of [22,80])barrel(p,brass,y,-198,33,8,-77)
  bevel(p,leather,0,-22,-156,85,29,163,8)
  for(const z of [-420,-382,-342])barrel(q,leather,67,z,78,29)
 }else if(frei){
  bevel(p,alu,-77,59,-98,81,159,108,11)
  bevel(p,coal,-76,56,-226,84,142,29,12)
  for(const y of [3,54,109]){
   strebe(p,alu,-113,y,-228,y+14,-109,7)
   screw(p,-120,y+12,-125,4)
  }
  for(const z of [-615,-427,-252])barrel(q,iron,67,z,81,18)
  for(const s of seiten){
   bevel(q,blau,s*76,67,-431,14,26,365,6)
   for(let i=0;i<7;i++)box(q,steel,83*s,67,-284-48*i,4,19,14,.41)
   strebe(p,iron,s*32,-18,-66,-59,-149,7)
   strebe(p,iron,s*32,-59,-149,-15,-253,7)
  }
 }else{
  bevel(p,blau,-78,52,-142,88,155,182,13)
  bevel(p,coal,-81,55,-174,88,126,148,15)
  for(let i=0;i<7;i++)box(p,alu,-126,22+i*10,-164,5,5,101)
  bevel(p,coal,0,-23,-163,78,30,219,7)
  rillen(p,51,-10,-88,8,15,19)
  barrel(q,blau,67,-367,77,195)
  for(let j=0;j<8;j++)barrel(q,coal,67,-284-23*j,80,12)
 }
}

function intervention(p,q,alt,frei){
 // Niedrige Bettung am Auswurffenster. Oben bleibt Platz zum Repetieren.
 form(p,alt?nuss:blau,[[-227,-4,29,22],[-119,-6,34,24],[-81,-10,32,16],[-20,-10,32,16],[39,-6,25,17]])
 bevel(p,coal,0,-32,-152,55,33,132,5)
 bevel(p,iron,0,48,-106,43,22,266,5)
 schiene(p,62,-111,22)
 for(const s of seiten){
  screw(p,s*32,-9,-40,5)
  screw(p,s*32,-1,-170,5)
 }
 const n=alt?4:frei?8:12
 for(let i=0;i<n;i++){
  const u=i*2*PI/n
  box(q,alt?brass:frei?steel:iron,-6,16*Math.cos(u),16*Math.sin(u),12,frei?11:5,5,u)
 }
 if(alt){
  form(p,nuss,[[-457,6,19,12],[-408,-1,32,34],[-269,-1,32,34],[-202,6,28,29]])
  maserung(p,32,-6,-335,125)
  for(const z of [-390,-263])bevel(p,leather,0,-1,z,68,73,12,12)
  barrel(p,iron,16,-439,26,44)
  barrel(p,steel,16,-459,28,9)
 }else if(frei){
  // Durchgehende Öffnungen bis zum vorderen Laufring.
  for(const z of [-226,-339,-463,-575])bevel(p,blau,0,12,z,68,83,17,12)
  for(const z of [-294,-407])bevel(p,iron,0,-19,z,59,20,21,5)
  for(const s of seiten){
   const x=s*27
   bevel(p,alu,x,49,-399,14,13,370,4)
   bevel(p,alu,x,-24,-399,14,13,370,4)
   for(let j=0;j<6;j++){
    const z=-229-j*57,h=j%2?48:-22
    strebe(p,iron,x,h,z,26-h,z-56,5)
   }
   for(const z of [-226,-463,-575])screw(p,s*34,12,z,5)
  }
  barrel(p,coal,16,-582,28,28)
 }else{
  form(p,blau,[[-590,15,25,25],[-491,18,35,36],[-252,13,35,39],[-202,6,30,31]])
  bevel(p,coal,0,51,-362,38,14,265,4)
  for(const s of seiten){
   for(let j=0;j<9;j++)bevel(p,K,35*s,21,-266-j*26,5,22,17,2)
   bevel(p,alu,34*s,0,-369,6,10,218,3)
  }
  for(let j=0;j<5;j++)barrel(p,coal,16,-523-14*j,34,7)
 }
}

function tomahawk(p,q,alt,frei){
 // Kimme und Korn sitzen bei der Begleitpistole auf dem Schlitten.
 if(alt){
  form(p,iron,[[-148,-5,13,8],[-61,-10,20,13],[-16,-11,21,14],[27,-8,20,14],[44,-3,14,7]])
  for(const s of seiten){
   bevel(p,nuss,s*20,-10,-34,8,21,88,4)
   for(const z of [-69,1])screw(p,s*24,-10,z,3)
   strebe(q,brass,s*20,17,-142,17,-78,2)
  }
  maserung(p,24,-10,-34,54)
  strebe(p,iron,0,-9,31,23,42,6)
  cyl(p,brass,0,23,42,9,14,0,0,PI/2)
 }else if(frei){
  form(p,alu,[[-157,-9,18,12],[-102,-11,26,16],[22,-12,25,17],[48,-16,19,13]])
  // Den breiten Frontbogen nach oben offen lassen, damit auch das Korn durchläuft.
  for(const s of seiten){
   const x=26*s
   bevel(p,blau,x,-8,-61,11,19,189,4)
   bevel(p,alu,x,23,-115,11,12,83,4)
   for(const z of [-153,-115,-91])strebe(p,iron,x,-9,z,23,z+10,5)
   screw(p,s*32,-7,-115,4)
   bevel(q,steel,s*19,16,-4,8,22,31,4)
   for(let j=0;j<3;j++)box(q,coal,s*23,16,6-j*10,3,17,5,.42)
  }
  bevel(p,coal,0,-18,28,52,32,35,6)
 }else{
  form(p,blau,[[-123,-7,18,10],[-81,-9,22,12],[-25,-8,20,12],[20,-12,21,17],[29,-10,18,12]])
  bevel(p,coal,0,-18,-113,32,9,58,3)
  for(const s of seiten){
   screw(p,21*s,-9,9,4)
   box(q,iron,s*20,14,-118,5,21,70)
   for(let i=0;i<5;i++)box(q,K,s*23,14,-95-i*11,4,14,5,-.26)
  }
  rillen(p,21,-9,-61,7,8,11,-.33)
 }
}

function billard(p,q,alt,frei){
 form(p,alt?nuss:blau,[[-90,2,31,26],[-58,2,35,31],[11,1,35,31],[42,4,26,23]])
 for(const s of seiten){
  screw(p,35*s,16,-60,6)
  screw(p,35*s,-6,7,5)
 }
 // Der feste Sattel endet am hinteren Rand der geschlossenen Kammer.
 // Seitlich sitzt der Steg für die Richtleiste ausserhalb des Kippwegs.
 if(alt){
  maserung(p,35,-11,-25,46)
  for(const s of seiten){
   strebe(p,iron,s*37,-8,-49,54,-78,6)
   strebe(p,iron,s*33,18,9,53,-18,6)
   bevel(p,iron,s*37,31,-103,8,11,82,4)
  }
  bevel(p,nuss,0,53,-38,68,20,108,7)
  schiene(p,62,-38,8)
  form(q,nuss,[[-303,26,26,14],[-279,25,34,20],[-218,25,34,20],[-196,26,24,12]])
  maserung(q,34,27,-248,59)
  for(const z of [-277,-219])bevel(q,leather,0,27,z,72,42,10,9)
 }else if(frei){
  // Kurze Visierbrücke und freiliegende Kammer.
  bevel(p,alu,0,35,-28,53,41,84,9)
  schiene(p,55,-34,8)
  for(const s of seiten){
   bevel(p,iron,s*37,25,-84,9,15,80,4)
   screw(p,s*42,25,-113,4)
   bevel(q,alu,s*24,41,-251,12,12,126,4)
   for(const z of [-299,-249,-202])strebe(q,iron,s*29,40,z,16,z+13,5)
  }
 }else{
  bevel(p,coal,0,52,-34,70,25,116,7)
  schiene(p,66,-34,9)
  for(const s of seiten){
   bevel(p,blau,s*38,26,-97,10,62,153,4)
   for(let i=0;i<5;i++)box(p,K,s*43,34,-79-18*i,4,29,9,.31)
   bevel(q,blau,s*30,24,-242,14,34,125,5)
  }
  bevel(q,coal,0,40,-243,60,17,121,6)
  rillen(q,37,24,-188,10,12,23)
 }
}

function hornisse(p,q,alt,frei){
 // Griffachse rechts, zweiter Knüppel bei x = -95. Vor dem Monitor
 // lässt die Startschiene den gefalteten und den offenen Rotoren Platz.
 bevel(p,coal,-97,-43,-14,41,112,44,9)
 for(const x of [-95,1])barrel(p,iron,3,13,16,11,x)
 if(alt){
  bevel(p,nuss,-42,2,-44,172,59,109,12)
  bevel(p,leather,-42,-21,-46,178,25,113,6)
  form(p,nuss,[[-248,-2,23,17],[-191,-4,47,29],[-93,-4,47,29],[-75,1,32,29]])
  bevel(p,iron,0,22,-168,71,17,128,5)
  for(const x of [-100,-88,4,16])box(p,iron,x,-2,-98,9,48,9)
  for(const x of [-71,71])bevel(q,brass,x,53,-4,9,105,24,4)
  for(const s of seiten)bevel(p,nuss,-97+s*19,-60,-15,10,79,46,4)
  maserung(p,47,-6,-144,82)
 }else if(frei){
  // Geteilte Konsole und offene Ausleger zum Drohnenschlitten.
  for(const x of [-95,1]){
   bevel(p,blau,x,4,-27,67,57,78,10)
   bevel(p,alu,x,-20,-23,58,26,69,9)
   rod(p,iron,[x,8,-43],[x*.38,8,-104],10)
  }
  bevel(p,iron,-47,4,-14,114,16,29,6)
  bevel(p,coal,0,4,-99,91,47,37,7)
  for(const s of seiten){
   const x=s*39
   bevel(p,alu,x,18,-179,17,18,137,5)
   strebe(p,blau,x,-13,-96,21,-239,8)
   for(const y of [7,97])bevel(q,alu,s*72,y,1,14,23,31,5)
   screw(q,s*79,97,0,4)
  }
 }else{
  bevel(p,blau,-42,0,-45,180,61,112,14)
  form(p,blau,[[-252,16,41,14],[-165,3,47,27],[-100,-1,47,32],[-73,-3,41,24]])
  for(const x of [-120,33])bevel(p,alu,x,-2,-43,26,74,86,9)
  bevel(q,iron,0,107,-6,151,12,47,4)
  for(let i=0;i<6;i++)box(q,alu,-48+19*i,105,-24,10,17,12)
  rillen(p,46,4,-123,7,13,25,-.34)
 }
}

function m2(p,q,alt,frei){
 const c=alt?iron:frei?alu:blau
 form(p,c,[[-394,8,39,27],[-323,7,53,38],[-22,7,53,38],[36,8,47,32]])
 bevel(p,coal,0,-27,-158,148,37,169,9)
 bevel(p,iron,0,-22,-351,86,37,155,9)
 bevel(p,c,-43,-7,25,163,32,44,7)
 bevel(p,alt?nuss:coal,-98,-52,23,33,109,35,6)
 for(let i=0;i<6;i++)box(p,alt?leather:iron,-98,-33-i*11,23,36,4,37)
 // Die Auflagen am Deckel sitzen im lokalen Koordinatensystem der
 // Deckelachse. Gurt, Spannhebel und hintere Visieraufnahme bleiben frei.
 if(alt){
  barrel(p,iron,21,-450,43,177)
  for(const z of [-524,-392])barrel(p,coal,21,z,47,20)
  for(const s of seiten){
   bevel(p,coal,53*s,0,-172,8,56,299,4)
   for(let j=0;j<7;j++)screw(p,57*s,0,-41-j*44,5)
   box(q,iron,56*s,13,146,10,23,248)
   for(let j=0;j<5;j++)box(q,steel,62*s,13,61+42*j,5,11,12)
  }
  for(const z of [-420,-446,-472,-498])barrel(p,steel,21,z,44,5)
 }else if(frei){
  // Offener Laufkäfig mit drei Reifen und zurückgesetztem Deckelsteg.
  for(const z of [-395,-547,-710])barrel(p,blau,21,z,47,24)
  for(const s of seiten){
   for(const y of [-9,51])bevel(p,alu,s*32,y,-551,15,15,330,4)
   for(let j=0;j<6;j++){
    const z=-395-52*j,y=j%2?-8:50
    strebe(p,iron,33*s,y,z,42-y,z-52,7)
   }
   bevel(p,coal,s*53,-16,-199,13,21,264,5)
   strebe(q,alu,s*44,16,30,49,53,8)
   strebe(q,alu,s*44,49,53,49,113,8)
   strebe(q,alu,s*44,49,113,16,128,8)
  }
 }else{
  form(p,blau,[[-615,21,31,28],[-495,17,47,44],[-361,13,47,49],[-309,4,39,34]])
  for(const s of seiten){
   bevel(p,alu,52*s,-10,-175,12,31,286,5)
   for(const z of [-271,-47])screw(p,58*s,-9,z,6)
   bevel(q,blau,s*56,16,147,11,29,261,4)
  }
  rillen(p,47,15,-369,8,16,40)
  rillen(q,62,16,254,12,19,16)
  for(let j=0;j<5;j++)barrel(p,coal,21,-522-j*19,42-j*2,10)
 }
}

const profile={
 chronos:[chronos,'slide','Schlittenauflage'],
 gaemse:[gaemse,'spule','Windennabe'],
 javelin:[javelin,'lauf','Rohrmanschette'],
 intervention:[intervention,'rad','Rändelkranz'],
 tomahawk:[tomahawk,'slide','Schlittenwangen'],
 billard:[billard,'kippblock','Kippauflage'],
 hornisse:[hornisse,'monitor','Monitorfassung'],
 m2:[m2,'deckel','Deckelsteg']
}
export function rahmen40(p,a,key){
 if(key!=='klassik112'&&key!=='modern112'&&key!=='frei112')return false
 const [bauen,lager,name]=profile[a.id]
 const q=p.gelenkTeil=teil(a.neu[lager]??a[lager],name)
 q.visible=false
 bauen(p,q,key==='klassik112',key==='frei112')
 bake(q)
 return true
}
