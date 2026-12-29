import {fenster109} from './arms-magazin109.js'
import {beil41} from './arms-teile41.js'
// Die acht Modelle teilen die Griffachse und das Materialsystem des
// Hauptspiels. Geschosse, Lader und Werkzeuge folgen eigenen Gelenken.
import {PI,K,coal,iron,steel,nickel,red,brass,orange,leather,box,cyl,barrel,rod,ring,bevel,screw,legend} from './arms-mesh.js'
import {rahmen40} from './arms-rahmen40.js'
import {teil,klarsichtMagazin} from './arms-serie.js'
import {modell100} from './arms-100-daten.js'
import {stativ136} from './arms-136-pose.js'

const dunkel=0x263842,blau=0x384655,oliv=0x526048,messing=0xc9a153,sand=0xb79969
const eis=0x6ceefa,signal=0xf39b37,gruen=0x83de92
const seiten=[-1,1]
const reihe=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function schiene(q,y,z,l){
 bevel(q,coal,0,y,z,32,9,l,3)
 const n=Math.floor(l/13)
 for(let j=0;j<n;j++)box(q,iron,0,y+5,z+13*(j-(n-1)*.5),35,5,7)
}
function rippen(q,x,y,z,n,h=14,s=8,c=K){
 for(const t of seiten)for(let i=0;i<n;i++)box(q,c,x*t,y,z-i*s,4,h,s*.48,.27)
}
function scheibe(q,x,y,z,r,c,b){
 cyl(q,c,x,y,z,r,b,0,0,PI/2)
 cyl(q,steel,x+Math.sign(x)*b/2,y,z,r*.35,3,0,0,PI/2)
}
function muendung(q,y,z,r,c=iron){
 barrel(q,c,y,z+11,r+1,24)
 barrel(q,K,y,z,r*.78,4)
 ring(q,steel,0,y,z-1,r*.81,1.26)
}
function patrone(q,r,l,c=brass){
 barrel(q,c,0,0,r,l)
 barrel(q,nickel,0,l*.5,r+1,4)
 barrel(q,leather,0,-l*.5-4,r*.65,14)
}
export function magazin136(parent,a,n,witness,k){
 const gross=a.id==='m2',lang=a.id==='intervention'
 if(k==='clear'){
  // Der Einsteckteil der Pistolen reicht in den Griff. Die Rückseite
  // des langen Magazins bleibt bis zur letzten sichtbaren Patrone frei.
  const oben=lang?0:52,h=lang?97:111
  const p=teil(parent,'Magazinkörper',0,oben,0)
  const ort=klarsichtMagazin(p,a,n,h,lang?116:47,lang?22.5:16.5)
  parent.userData.plakette=p.userData.plakette
  parent.userData.plakette[1]+=oben
  ort[1]=-(h-oben)*.68
  return ort
 }
 const p=teil(parent,'Magazinkörper'),top=teil(p,'Zubringerpatrone')
 const h=gross?(n===100?159:n===50?106:203):lang?(n===7?97:n===5?71:138):k==='long'?61:k==='stick'?113:31
 const w=gross?124:lang?45:33,d=gross?157:lang?116:47
 bevel(p,gross?oliv:iron,0,-h/2,0,w,h,d,gross?9:5)
 for(const s of seiten){
  for(const z of [-d*.34,d*.34])box(p,coal,s*w/2,-h/2,z,5,h-9,gross?13:5)
  box(p,gross?oliv:coal,0,-h*.54,s*d/2,w*.64,h*.71,5)
 }
 bevel(p,coal,0,-h,0,w+6,11,d+7,4)
 if(gross){
  bevel(p,dunkel,0,-5,0,w+5,17,d+6,5)
  rod(p,steel,[-50,-63,d/2],[50,-63,d/2],6)
  box(p,messing,0,-37,d/2+3,69,13,3)
  for(let i=0;i<4;i++)barrel(top,brass,4,-4,9,111,-29+i*20)
 }else{
  box(p,a.id==='chronos'?eis:lang?sand:steel,0,5-h,0,w+5,4,d+5)
  barrel(top,brass,1,0,lang?8:5,lang?95:32)
 }
 if(gross||n>14){
  fenster109(p,n,-w/2-1,-6,0,h-13,gross?80:21)
  parent.userData.plakette=[0,-h+20,d/2+2,0]
 }else witness(p,n,-w/2-1,-6,0,h-11,lang?34:14)
 return [-w*.47,-h*.64,0]
}

export function schale136(p,a,key='none'){
 if(rahmen40(p,a,key))return
 const {id}=a,{w}=modell100[id]
 const modern=key.startsWith('kit')
 const c=modern?blau:({javelin:oliv,intervention:sand,m2:iron,billard:oliv,hornisse:dunkel}[id]||coal)
 const farbe=modern?nickel:id==='chronos'||id==='hornisse'?eis:id==='intervention'?sand:steel
 switch(id){
 case 'chronos':
 case 'tomahawk':{
  const fokus=id==='chronos',x=w/2
  bevel(p,c,0,-9,-62,w,27,fokus?211:179,7)
  bevel(p,c,0,-13,1,w,33,53,6)
  for(const s of seiten){
   screw(p,x*s,-9,12,5)
   box(p,farbe,x*s,-6,-39,5,7,31)
   bevel(p,iron,x*s,-11,-73,4,8,13,3)
  }
  rippen(p,x,-12,-103,fokus?8:5,9)
  if(fokus){
   for(const z of [12,-138])bevel(p,c,0,20,z,36,43,18,4)
   bevel(p,dunkel,0,36,-66,39,11,181,4)
   for(const s of seiten)box(p,farbe,s*20,36,-69,3,4,157)
  }else{
   rod(p,iron,[0,3,24],[0,22,37],6)
   ring(p,steel,0,23,37,7,2.6,0,PI/2)
   bevel(p,c,0,-19,24,37,19,28,5)
  }
  break
 }
 case 'gaemse':
  bevel(p,c,0,6,-54,68,63,177,9)
  bevel(p,iron,0,19,-182,54,61,151,11)
  bevel(p,c,0,-21,-219,54,33,102,8)
  for(const s of seiten){
   rod(p,c,[s*26,26,20],[s*26,67,-29],8)
   rod(p,c,[s*26,67,-29],[s*26,64,-195],8)
   rod(p,c,[s*26,64,-195],[s*26,19,-227],8)
   screw(p,35*s,27,-112,6)
  }
  schiene(p,68,-91,178)
  rippen(p,27,-23,-185,8,17,9)
  break
 case 'javelin':
  // Das Bediengerät bleibt beim Wechsel des Startrohres am Griff.
  bevel(p,c,0,-3,-131,99,48,336,13)
  bevel(p,c,-72,51,-139,79,158,177,15)
  bevel(p,coal,-79,51,-145,76,126,188,10)
  for(const y of [22,80]){
   barrel(p,iron,y,-243,29,52,-77)
   ring(p,coal,-77,y,-269,26,6)
   barrel(p,0x376a62,y,-269,21,3,-77)
   barrel(p,coal,y,-43,27,37,-77)
   barrel(p,K,y,-23,21,6,-77)
  }
  bevel(p,c,0,141,-90,69,23,208,9)
  rod(p,iron,[-80,104,-132],[0,139,-128],20)
  for(let i=0;i<6;i++)box(p,farbe,-119,23+i*10,-144,4,4,79)
  rippen(p,48,-10,-178,8,19,12)
  break
 case 'intervention':
  bevel(p,c,0,-3,-87,63,49,257,9)
  bevel(p,coal,0,-31,-152,56,36,132,5)
  bevel(p,c,0,12,-327,56,69,236,8)
  for(const s of seiten){
   for(let i=0;i<8;i++){
    const z=-238-i*26
    bevel(p,K,28*s,21,z,5,21,17,4)
    box(p,blau,28*s,-3,z,4,9,16)
   }
   for(const z of [-214,-431])screw(p,29*s,9,z,5)
   screw(p,32*s,-4,-40,6)
   box(p,farbe,30*s,-26,-144,5,6,102)
  }
  bevel(p,iron,0,49,-103,43,20,274,6)
  schiene(p,62,-110,291)
  barrel(p,coal,16,-505,28,155)
  for(const z of [-566,-464])ring(p,iron,0,16,z,27,5)
  for(let i=0;i<6;i++)ring(p,blau,0,16,-483-i*10,27,2)
  break
 case 'billard':
  barrel(p,c,16,-27,35,119)
  bevel(p,iron,0,1,31,49,54,24,6)
  bevel(p,coal,0,-23,-117,61,14,128,5)
  for(const s of seiten){
   bevel(p,c,38*s,14,-104,10,29,105,4)
   box(p,farbe,43*s,15,-121,3,5,64)
   screw(p,43*s,16,-68,6)
   screw(p,32*s,-2,7,5)
  }
  bevel(p,coal,0,50,-34,36,17,116,6)
  schiene(p,60,-34,116)
  break
 case 'hornisse':
  bevel(p,c,-42,2,-44,174,61,116,13)
  bevel(p,c,0,3,-163,88,56,153,12)
  bevel(p,iron,-98,-36,-14,49,126,46,10)
  rippen(p,43,2,-119,9,32,13)
  for(const s of seiten){
   bevel(p,coal,s*40,24,-181,15,22,121,6)
   box(p,farbe,s*44,23,-185,5,4,112)
  }
  for(const x of [-110,13])screw(p,x,7,13,6)
  break
 case 'm2':
  bevel(p,c,0,7,-169,107,76,396,8)
  bevel(p,coal,0,-14,-379,91,43,153,8)
  bevel(p,dunkel,0,-25,-158,148,38,169,9)
  for(const s of seiten){
   box(p,coal,54*s,1,-179,7,33,316)
   for(let i=0;i<7;i++)screw(p,s*58,1,-38-i*47,6)
   box(p,farbe,54*s,-23,-296,8,5,82)
  }
  // Der lange Vorderkasten endet im gelochten Mantel. Die seitlichen
  // Stifte und die Ladehebel bleiben am jeweils zugehörigen Bauteil.
  bevel(p,c,0,10,-481,103,102,266,8)
  bevel(p,coal,0,59,-467,108,16,299,6)
  for(const s of seiten){
   box(p,dunkel,52*s,12,-475,5,54,245)
   for(let j=0;j<5;j++)for(const y of [-18,40])screw(p,s*53,y,-383-51*j,4)
  }
  barrel(p,coal,21,-700,39,182)
  for(const z of [-616,-788])barrel(p,iron,21,z,46,22)
  for(let i=0;i<10;i++){
   const phi=i*PI/5
   box(p,c,40*Math.cos(phi),21+40*Math.sin(phi),-703,6,10,151,0,0,phi)
  }
  for(let j=0;j<5;j++)barrel(p,c,21,-637-j*34,43,13)
  // Linker Spatengriff und der austauschbare rechte Griff am Querjoch.
  for(const y of [-10,-103]){
   bevel(p,c,-46,y,19,149,23,40,7)
   for(const x of [-99,7])cyl(p,iron,x,y,19,23,22)
  }
  cyl(p,coal,-99,-57,19,18,89)
  for(let i=0;i<8;i++)cyl(p,dunkel,-99,-28-i*9,19,19,3)
  bevel(p,iron,-46,7,39,32,22,26,5)
  box(p,coal,-46,19,41,53,9,30)
  break
 }
}

function pistole(a){
 const {slide:q,neu:f,id}=a,fokus=id==='chronos',x=fokus?21:19
 bevel(q,fokus?blau:iron,0,15,-71,x*2,fokus?23:27,fokus?184:179,6)
 rippen(q,x,14,11,6,16,6)
 for(const s of seiten){
  bevel(q,K,x*s,14,-51,4,16,47,4)
  box(q,steel,(x+2)*s,14,-54,3,12,31)
  box(q,coal,x*s,16,-118,3,8,58)
 }
 if(fokus){
  f.energie=teil(a.body,'Fokusring',0,15,-165)
  ring(f.energie,blau,0,0,0,22,5)
  for(let i=0;i<8;i++){
   const u=i*PI/4
   box(f.energie,eis,22*Math.sin(u),22*Math.cos(u),0,7,4,11,0,0,-u)
  }
  const panel=teil(q,'Fokusspeicher',0,15,23)
  bevel(panel,K,0,0,0,37,18,8,3)
  f.marken=reihe(5,i=>{
   const p=teil(panel,'Fokusmarke '+i,-13+6.5*i,0,5)
   box(p,eis,0,0,0,5,9,3)
   return p
  })
 }else{
  const b=f.beil=teil(a.body,'Tomahawk links')
  f.axt41=beil41(b)
 }
}

function seilwerfer(a){
 const {body:b,neu:f}=a
 f.spule=teil(b,'Seilwinde',0,6,-144)
 cyl(f.spule,blau,0,0,0,39,79,0,0,PI/2)
 for(let i=0;i<11;i++)ring(f.spule,i%3?messing:brass,i*6-30,0,0,41,3.1,0,PI/2)
 // Speichen statt geschlossener Deckscheiben. Der Seilwickel bleibt
 // zwischen ihnen auch in der Seitenansicht und beim Drehen zu sehen.
 for(const s of seiten){
  scheibe(f.spule,s*41,0,0,19,coal,13)
  ring(f.spule,coal,s*40,0,0,47,5,0,PI/2)
  for(const r of [23,30,37,42])ring(f.spule,r===30?brass:messing,s*40,0,0,r,2.7,0,PI/2)
  for(let i=0;i<5;i++){
   const u=i*PI*2/5
   rod(f.spule,iron,[s*43,0,0],[s*43,46*Math.sin(u),46*Math.cos(u)],5)
   cyl(f.spule,i?steel:signal,s*45,40*Math.sin(u),40*Math.cos(u),5,6,0,0,PI/2)
  }
 }
 for(const s of seiten)rod(b,iron,[s*36,-4,-113],[s*35,-7,-271],6)
 f.haken=teil(b,'Greifhaken',0,25,-348)
 barrel(f.haken,steel,0,9,11,114)
 f.krallen=seiten.map(s=>{
  const h=teil(f.haken,'Greifer',0,0,-35)
  // Diagonal angelegte Greifer lassen den senkrechten Zusatzhaken frei.
  h.rotation.z=.91
  rod(h,coal,[0,0,0],[s*42,0,10],9)
  rod(h,iron,[s*42,0,10],[s*61,0,23],9)
  rod(h,steel,[s*61,0,23],[s*53,0,49],7)
  rod(h,nickel,[s*53,0,49],[s*33,0,60],4)
  cyl(h,steel,s*57,0,22,5,20)
  return h
 })
}

function werfer(a){
 const {body:b,neu:f,lauf:q}=a
 f.traeger=teil(b,'Rohrschlitten')
 f.traeger.add(q)
 barrel(q,oliv,67,-272,73,898)
 for(const z of [-672,-511,-205,127]){
  barrel(q,coal,67,z,77,22)
  ring(q,iron,0,67,z-11,76,3)
 }
 for(const z of [-697,153])for(let i=0;i<12;i++){
  const u=i*PI/6
  bevel(q,coal,79*Math.sin(u),67+79*Math.cos(u),z,32,32,51,8)
 }
 muendung(q,67,-727,75,coal)
 barrel(q,K,67,180,62,5)
 ring(q,steel,0,67,182,60,4)
 for(const z of [-587,73])barrel(q,0xa3943e,67,z,74,15)
 for(const s of seiten)box(q,0xe5deab,73*s,68,-325,3,28,135)
 legend(q,'148   /   02',-75,67,-318,109,18,-PI/2)
 f.kappe=teil(q,'Suchkopfschutz',70,67,-728)
 barrel(f.kappe,oliv,0,3,63,19,-70)
 ring(f.kappe,iron,-70,0,-6,46,4)
 box(f.kappe,iron,-13,0,-8,29,18,8)
 cyl(q,steel,70,67,-728,8,31)
 f.riegel=teil(b,'Rohrverriegelung',49,6,-225)
 bevel(f.riegel,iron,9,10,12,14,25,51,5)
 bevel(f.riegel,signal,16,14,22,6,11,25,2)
 screw(f.riegel,16,7,-3,6)
 f.schalter=teil(b,'Flugprofil',-89,5,-23)
 bevel(f.schalter,signal,0,9,0,10,26,10,4)
}

function repetierer(a){
 const {body:b,neu:f,slide:q}=a
 barrel(q,steel,16,-53,17,155)
 barrel(q,dunkel,16,19,21,27)
 f.zug=teil(q,'Kammerstängel',0,16,-8)
 rod(f.zug,iron,[0,0,0],[49,-17,7],7)
 rod(f.zug,steel,[49,-17,7],[73,-34,24],9)
 cyl(f.zug,coal,75,-35,24,16,36,0,0,.8)
 f.knauf=teil(f.zug,'Kugelgriff',75,-35,24)
 f.zufuhr=teil(b,'Patrone am Verschluss')
 patrone(f.zufuhr,8,79)
 for(const z of [-142,-208])ring(b,blau,0,16,z,26,6)
 for(const s of seiten){
  // In der rechten Flanke bleibt der Auswurf frei.
  if(s<0){
   box(b,blau,-28,18,-77,8,31,102)
   box(b,steel,-31,18,-77,5,19,77)
  }else{
   box(b,blau,28,18,-114,8,31,28)
   box(b,steel,31,31,-64,5,5,78)
  }
 }
 f.rad=teil(b,'Nullpunkt',-28,47,-120)
 scheibe(f.rad,-5,0,0,16,coal,13)
 for(let i=0;i<6;i++){
  const u=i*PI/3
  box(f.rad,i?steel:signal,-12,11*Math.cos(u),11*Math.sin(u),4,4,6,u)
 }
 const steg=teil(b,'Tragegriff')
 for(const z of [-294,-407])rod(steg,iron,[0,-8,z],[0,-67,z],8)
 rod(steg,coal,[0,-65,-299],[0,-65,-403],13)
 for(let i=0;i<7;i++)ring(steg,dunkel,0,-65,-312-i*13,13,2)
}
function granaten(a){
 const f=a.neu,b=a.body
 f.fuehrung=teil(b,'Laufvorschub')
 for(const s of seiten){
  barrel(b,coal,-21,-146,7,160,s*23)
  barrel(f.fuehrung,steel,-21,-193,5,94,s*23)
  scheibe(f.fuehrung,s*28,-11,-235,13,iron,12)
 }
 f.scharnier=teil(f.fuehrung,'Kippachse',0,-11,-235)
 f.kippblock=teil(f.scharnier,'Granatkammer',0,11,235)
 f.kippblock.add(a.lauf)
 const q=f.kippblock
 barrel(q,iron,16,-132,32,90)
 barrel(q,K,16,-86,24,5)
 f.wanne=teil(q,'Griffwanne')
 bevel(f.wanne,blau,0,-8,-246,62,44,154,9)
 rippen(f.wanne,31,-13,-196,12,26,11)
 f.kammern=[teil(q,'Granatboden',0,16,-86)]
 barrel(f.kammern[0],messing,0,-22,20,45)
 barrel(f.kammern[0],brass,0,1,21,5)
 barrel(f.kammern[0],nickel,0,5,7,5)
 f.einlage=teil(q,'Granate')
 patrone(f.einlage,20,76)
 barrel(f.einlage,oliv,0,-31,21,54)
 ring(f.einlage,signal,0,0,-37,21,4)
 f.wahl=teil(b,'Abprallhebel',-33,1,-29)
 bevel(f.wahl,orange,0,0,-10,9,10,34,4)
}

function fernsteuerung(a){
 const {body:b,neu:f}=a
 const monitor=f.monitor=teil(b,'Flugmonitor',-47,26,-21)
 bevel(monitor,coal,0,53,0,146,113,23,10)
 bevel(monitor,0x183838,0,55,11,125,89,4,3)
 for(const s of seiten){
  box(monitor,eis,53*s,54,14,1,65,1)
  box(monitor,gruen,s*22,55,14,12,2,1)
  box(monitor,gruen,0,55+s*21,14,2,9,1)
  barrel(monitor,dunkel,s*27+54,14,5,4,65)
 }
 for(let j=0;j<5;j++)box(monitor,eis,-42+9*j,89,14,6,3,2)
 ring(monitor,gruen,0,55,14,12,1.3)
 f.zeiger=teil(monitor,'Linkstatus',0,55,15)
 box(f.zeiger,gruen,13,0,0,26,1,1)
 f.sticks=[-95,1].map(x=>{
  const q=teil(b,'Steuerknüppel',x,3,16)
  barrel(q,steel,0,7,6,19)
  barrel(q,coal,0,18,13,10)
  ring(q,signal,0,0,23,9,2)
  return q
 })
 f.dock=teil(b,'Startplatte',0,25,-186)
 bevel(f.dock,coal,0,4,0,109,15,134,4)
 f.klammern=seiten.map(s=>{
  const q=teil(f.dock,'Startklinke',s*41,9,31)
  bevel(q,iron,0,9,0,11,25,21,3)
  bevel(q,signal,-s*5,21,0,19,6,17,2)
  screw(q,s*6,1,0,5)
  return q
 })
 const d=f.drohne=teil(b,'Hornisse',0,60,-189)
 bevel(d,0xcc9025,0,0,0,63,49,104,11)
 bevel(d,blau,0,15,0,65,17,95,6)
 barrel(d,coal,0,-54,21,29)
 ring(d,signal,0,0,-68,18,3)
 barrel(d,0x407e99,0,-70,14,5)
 for(const s of seiten){
  bevel(d,iron,27*s,-21,0,11,17,75,4)
  barrel(d,s<0?red:gruen,1,53,6,6,18*s)
 }
 f.rotoren=[]
 for(const s of seiten)for(const t of seiten){
  const arm=teil(d,'Klappausleger',26*s,4,38*t)
  rod(arm,dunkel,[0,0,0],[50*s,3,25*t],8)
  cyl(arm,blau,s*50,6,25*t,15,26)
  cyl(arm,nickel,s*50,19,25*t,7,13)
  const fluegel=teil(arm,'Klapprotor',50*s,26,25*t)
  for(const h of seiten){
   box(fluegel,coal,h*22,0,0,47,4,10,.25*h)
   box(fluegel,signal,42*h,0,0,6,5,11,.25*h)
  }
  f.rotoren.push({arm,fluegel,s,t})
 }
 // Hohe Zubehörbrücke am linken Rand. Der Abflugkorridor vor dem
 // Monitor bleibt frei, auch bei eingeklappter Richtantenne.
 for(const s of seiten)rod(b,blau,[s*31,19,-91],[s*31,133,-87],7)
 bevel(b,iron,0,128,-89,69,13,28,5)
 schiene(b,131,-96,89)
}

function browning(a){
 const {neu:f,body:b,slide:q}=a
 f.deckel=teil(b,'Gehäusedeckel',0,46,-324)
 bevel(f.deckel,blau,0,11,145,113,26,301,10)
 for(let i=0;i<6;i++)box(f.deckel,coal,0,27,25+i*41,89,9,15)
 schiene(f.deckel,31,200,143)
 for(const s of seiten){
  scheibe(f.deckel,s*56,1,0,16,coal,15)
  box(f.deckel,iron,s*56,17,146,5,9,229)
 }
 f.gurt=teil(b,'Gurtzuführung',0,28,-158)
 f.glieder=reihe(10,j=>{
  const g=teil(f.gurt,'Gurtglied '+j,-19-Math.min(j,4)*22,-Math.max(0,j-4)*22,0)
  patrone(g,10,103)
  for(const z of [-16,16])barrel(g,coal,0,z,12,12)
  if(j<4)box(g,steel,-12,3,0,25,4,18)
  else if(j<9)box(g,iron,0,-12,0,8,22,15)
  return g
 })
 bevel(q,steel,58,22,-155,13,24,106,4)
 rod(q,iron,[48,19,-107],[74,18,-93],11)
 f.zug=teil(q,'Spannhebel',69,18,-93)
 rod(f.zug,iron,[0,0,0],[38,0,0],10)
 barrel(f.zug,coal,0,2,14,65,34)
 const sockel=f.drehlager=teil(b,'Lafettenlager',0,-38,-314)
 cyl(sockel,coal,0,-6,0,73,36)
 cyl(sockel,steel,0,-25,0,46,13)
 f.beine=reihe(3,i=>{
  const winkel=i*PI*2/3
  const g=teil(sockel,'Stativschulter',0,-29,0)
  g.rotation.y=winkel
  const achse=teil(g,'Faltstütze')
  const q=teil(achse,'Serienbein')
  barrel(q,oliv,0,-132,16,266)
  barrel(q,steel,0,-281,12,125)
  barrel(q,coal,0,-253,19,43)
  bevel(q,dunkel,0,0,-351,61,22,41,6)
  return achse
 })
}
export function bau136(a){
 const {id,neu:f,lauf:q}=a,{front,y,r}=modell100[id]
 f.serie136=true
 if(!['hornisse','javelin'].includes(id)){
  const start=id==='billard'?111:76
  barrel(q,id==='m2'?blau:iron,y,-(front+start)/2,r,front-start)
  muendung(q,y,-front,r)
  if(id==='m2'||id==='intervention'){
   barrel(q,coal,y,62-front,r+4,62)
   for(let j=0;j<3;j++)ring(q,steel,0,y,45-front+j*12,r+4,2)
  }
 }
 switch(id){
 case 'chronos':case 'tomahawk':pistole(a);break
 case 'gaemse':seilwerfer(a);break
 case 'javelin':werfer(a);break
 case 'intervention':repetierer(a);break
 case 'billard':granaten(a);break
 case 'hornisse':fernsteuerung(a);break
 case 'm2':browning(a);break
 }
}

// Der Schaftanker liegt 23 mm vor der Kappe und folgt dem Scharnier
// auch während des Einbaus. Bei Schubschäften wandert die Kappe mit.
function amSchaft(a,p,auflage){
 p.pose33=g=>{
  const arm=a.schulter[g.schaft]
  if(g.schaft==='none'){p.visible=false;return}
  if(arm&&a.schaftlager?.visible){
   p.position.copy(a.points.schaft.position)
   p.quaternion.copy(arm.quaternion)
   p.translateZ(auflage?-69:39)
  }else p.position.set(0,-28,a.schaftEnde-(auflage?108:0))
  if(auflage)p.position.y=g.schaft==='factory'||g.schaft==='pad'?47:30
 }
}
export function zubehoer136(a,p,k){
 const f=a.neu
 const an=(x,y,z,teil)=>{if(teil)teil.add(p);p.pose33=()=>p.position.set(x,y,z)}
 switch(k){
 case 'fokus':
  bevel(p,blau,0,0,0,18,23,52,5)
  for(let i=0;i<4;i++)box(p,eis,-9,0,15-10*i,3,12,6)
  an(-21,4,-78);break
 case 'bruecke':
  for(const s of seiten)bevel(p,steel,20*s,-8,0,6,19,97,3)
  bevel(p,dunkel,0,0,0,43,7,107,3)
  an(0,39,-57);break
 case 'winde':
  scheibe(p,-3,0,0,36,blau,19)
  ring(p,brass,-14,0,0,27,3,0,PI/2)
  for(let i=0;i<5;i++)screw(p,-14,19*Math.sin(i*1.257),19*Math.cos(i*1.257),4)
  an(-47,0,0,f.spule);break
 case 'haken':
  for(const s of seiten){
   rod(p,blau,[0,0,0],[0,s*41,16],7)
   rod(p,steel,[0,s*41,16],[0,s*26,46],6)
  }
  an(0,0,-35,f.haken);break
 case 'sensor':
  barrel(p,iron,0,0,22,92)
  barrel(p,coal,0,-42,24,32)
  barrel(p,0x2e857b,0,-59,17,4)
  an(-118,102,-149);break
 case 'schirm':
  for(const s of seiten)bevel(p,coal,38*s,0,0,7,122,74,4)
  bevel(p,iron,0,61,0,82,8,73,4)
  an(-80,58,-46);break
 case 'cheek':
  bevel(p,dunkel,0,0,0,51,31,126,9)
  for(const s of seiten)bevel(p,iron,s*19,-25,-24,9,52,68,4)
  amSchaft(a,p,true);break
 case 'wind':
  rod(p,iron,[0,0,0],[0,45,0],6)
  barrel(p,steel,42,0,18,26)
  ring(p,dunkel,0,42,14,16,4)
  for(let i=0;i<4;i++)box(p,signal,0,42,15,2,23,3,0,0,i*PI/4)
  an(-28,24,-342);break
 case 'schlaufe':
  ring(p,leather,0,-20,0,26,4,0,PI/2)
  ring(p,iron,0,6,0,12,4)
  an(0,-128,7,f.beil);break
 case 'trichter':
  bevel(p,iron,0,0,0,51,15,58,5)
  bevel(p,coal,0,-7,0,54,6,60,3)
  an(0,-99,13);break
 case 'richt':
  bevel(p,iron,0,0,0,13,59,39,5)
  for(let i=0;i<7;i++)box(p,brass,-7,23-7*i,-4,3,3,i%2?15:24)
  an(-35,40,-135);break
 case 'polster':
  bevel(p,coal,0,0,0,53,69,39,9)
  rippen(p,27,0,10,4,46,7,iron)
  amSchaft(a,p,false);break
 case 'antenne':
  rod(p,coal,[0,0,0],[-19,82,0],6)
  bevel(p,blau,-19,81,0,41,49,12,4)
  box(p,signal,-19,83,7,34,3,4)
  an(-115,24,-48);break
 case 'akku':
  bevel(p,blau,0,0,0,89,41,69,6)
  for(let i=0;i<5;i++)box(p,gruen,-26+13*i,0,35,9,8,3)
  an(-52,-37,-28);break
 case 'schiene':
  for(const s of seiten){
   bevel(p,coal,s*45,0,0,23,41,172,6)
   for(const z of [-76,76])screw(p,s*58,0,z,6)
  }
  an(0,18,-378);break
 case 'schild':
  for(const s of seiten){
   bevel(p,oliv,s*126,0,0,174,194,19,9)
   box(p,iron,s*127,0,11,161,3,5)
   rod(p,blau,[s*59,-39,0],[s*137,-5,91],8)
  }
  an(0,-26,-348)
  p.pose33=(_g,v)=>{
   const u=stativ136(v.waffe,v.t)
   p.position.set(0,-60+41*u,-383+35*u)
   p.rotation.x=-1.41*(1-u)
  }
  break
 }
}
