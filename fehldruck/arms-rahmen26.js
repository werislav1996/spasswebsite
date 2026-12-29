// Die 2.6-Schalen benutzen dieselben lokalen Gelenke wie die Serie.
// Bewegliche Auflagen gehören zum Kipplauf und nicht zur starren Schale.
import {K,coal,iron,steel,wood,leather,barrel,ring,rod,screw,group,bake} from './arms-mesh.js'
import {modell100} from './arms-100-daten.js'
import {huelse,rippen,bogen,bruecke,keil,schiene,rumpf,rohr,karabiner,bullpupEnde} from './arms-rahmen.js'

const seiten=[-1,1],blau=0x384655,gruen=0x526048,sand=0xab936b
const lack={mp40:iron,an94:blau,sg553:gruen,g3:gruen,stg44:iron,thompson:wood,ppsh:iron,
 wa2000:wood,mosin:wood,garand:wood,m1918:wood,dp27:wood,bren:wood,mag58:gruen,m1919:iron,
 w1897:wood,w1887:wood,benelli:blau,six12:sand}

function heckmagazin(g,id,m,c){
 const {w,hand,y,vis,front,kurz}=m,ende=bullpupEnde(id)
 const breite=w+6,v=Math.min(hand+90,front-kurz-64),oben=Math.min(vis-21,36)
 rumpf(g,c,-110,ende,breite,oben,-29,false)
 huelse(g,iron,51,ende,oben,breite+2,16)
 rippen(g,63,ende-14,breite,-7,19,6,coal,-.46)
 schiene(g,-164,37,oben,34)
 keil(g,c,-v,-83,w,y-8,1,49,71)
 bogen(g,coal,-168,-26,-19,49,w-9,32)
 huelse(g,iron,-v-13,-v+11,y-4,w+6,62)
 if(id==='stg44'){
  for(let j=0;j<6;j++)barrel(g,iron,y,-v-19-j*13,21,7)
  rippen(g,-v+19,-118,w+2,4,22,12,iron,-.45)
 }else if(id==='g3'||id==='mp40'){
  huelse(g,coal,-v+12,-145,-15,w+7,32)
  rippen(g,-v+20,-150,w+8,-15,21,id==='mp40'?5:11,iron,-.21)
 }else{
  rippen(g,-v+19,-118,w+2,7,22,Math.round((v-111)/22),K,.32)
  if(id==='an94')rohr(g,-14,-v-36,-v,9)
  if(id==='sg553')schiene(g,-v+14,-161,25,30)
 }
 for(const i of seiten){
  const x=i*w/2
  rod(g,steel,[x,23,-118],[x,-19,-177],5)
  rod(g,iron,[x,-20,-v],[x,-24,-116],6)
 }
}

function kompakt(g,a,m,c){
 const {hand,w,front,kurz,y}=m
 const ende=Math.min(front-Math.round(1.12*kurz)-36,Math.max(hand+37,140))
 const grenze=Math.min(ende-20,Math.max(89,-m.mz+33))
 rumpf(g,c,-grenze,48,w+6,29,-30,true)
 // Die breite Schulter des kurzen Blocks trägt die schmale Handauflage.
 keil(g,iron,-ende,-grenze+11,w-3,y-4,2,29,53)
 huelse(g,coal,-ende-8,-ende+12,y-6,w+6,49)
 huelse(g,c,-ende+3,-grenze+29,-22,w-6,17)
 rippen(g,-grenze+4,-18,w+7,-3,23,5,steel,-.42)
 if(a.id==='mac10'||a.id==='thompson')for(const i of seiten)rod(g,iron,[i*16,24,-grenze],[i*16,23,21],4)
 else schiene(g,-grenze,31,29,27)
 if(a.id==='ppsh')for(let j=0;j<3;j++)barrel(g,iron,y,-ende-22-j*15,20,6)
}

// Die Streben enden vor dem beweglichen Lauf. Übereinander liegende
// Holme bleiben bei den Obermagazinen ausserhalb des Ladewegs.
function traeger(g,id,m,c,key){
 const {w,y,hand,front,kurz}=m
 const tief=key==='kielbau',gitter=key==='brueckenlauf',hinten=id==='wa2000'?228:id==='m95'?256:48
 const start=hinten>48?104:gitter?254:199
 const ende=Math.min(front-kurz-32,hand+(gitter?301:tief?257:197))
 const unten=gitter?-43:tief?-60:-37,oben=tief?y+5:gitter?y+38:y+19
 const n=gitter?7:tief?4:5
 rumpf(g,c,-start,hinten,w,35,gitter?-37:-30,true)
 if(hinten>48){
  huelse(g,iron,57,hinten,32,w+4,13)
  rippen(g,70,hinten-27,w,0,27,7,iron,-.45)
  // Beim WA 2000 liegt die Brücke des Werksglases zwei Millimeter
  // über dem niedrigen Chassis. Die Auflage verbindet beide Querstege.
  if(id==='wa2000')huelse(g,iron,-start,15,36,38,4,1)
 }
 if(id==='garand'||id==='mosin')huelse(g,wood,-start-38,43,-23,w+3,29)
 huelse(g,iron,-ende,-start+21,unten,w-3,12)
 for(const z of [-ende,-start])huelse(g,c,z-10,z+12,(unten+oben)/2,w+7,oben-unten+13)
 for(const i of seiten){
  const x=i*(w*.5-2)
  rod(g,c,[x,oben,-start],[x,oben,-ende],6)
  for(let j=0;j<n;j++){
   const z=-start-(ende-start)*j/n,l=(ende-start)/n
   rod(g,j%2?iron:c,[x,unten,z],[x,oben,z-l*.58],6)
   rod(g,iron,[x,oben,z-l*.58],[x,unten,z-l],5)
   screw(g,x+5*i,oben,z-l*.58,3.7)
  }
 }
 if(gitter){
  for(let j=0;j<=n;j++)barrel(g,j%2?iron:coal,y,-start-(ende-start)*j/n,w*.48,9)
 }else if(tief){
  keil(g,c,-ende,-start,w-8,unten+9,unten+16,17,28)
  if(id==='lewis')for(let j=0;j<6;j++)barrel(g,iron,y,-ende-14-j*11,32,5)
 }else if(key==='halbmond'){
  for(const i of seiten)rod(g,wood,[i*26,-29,-247],[i*26,27,-401],10)
 }else huelse(g,coal,-hand-56,-hand+46,unten-5,w+2,19)
}

function flinten(g,id,m,c,key){
 const {w,y,hand,front,kurz}=m
 const ende=Math.min(front-kurz-28,hand+132)
 if(key==='radbogen'){
  huelse(g,coal,-62,48,-4,59,65)
  huelse(g,iron,-220,-186,30,60,83)
  huelse(g,iron,-285,-8,73,52,13)
  huelse(g,coal,-17,13,47,44,59)
  bruecke(g,iron,-296,18,46,71,56,5)
  for(let j=0;j<4;j++)barrel(g,iron,y,-217-j*44,33,12)
  for(const i of seiten)rod(g,coal,[i*23,71,-296],[i*23,y,-375],7)
  return
 }
 rumpf(g,c,-195,48,w+3,35,-34,true)
 if(key==='pumpsteg'){
  // Der Schlitten fährt frei unter dem festen Steg.
  const top=m.vis-13
  huelse(g,iron,-ende,-154,top,w-15,11)
  for(const z of [-ende,-180])huelse(g,c,z-11,z+10,(top+y)/2,w,top-y+21)
  for(const i of seiten)for(let j=1;j<5;j++){
   const z=-180-(ende-180)*j/5
   rod(g,iron,[i*15,top,z],[i*15,y,z+17],5)
  }
 }else{
  const holz=id==='w1887'
  huelse(g,holz?wood:iron,-ende,-158,-27,w,29)
  bruecke(g,c,-ende,-157,-24,24,w+4,5)
  rippen(g,-ende+16,-197,w,-31,18,9,holz?leather:K)
  huelse(g,coal,-ende-8,-ende+13,-6,w+8,76)
 }
}

function hintenOffen(g,a,c){
 const {id}=a,ksg=id==='ksg',w=ksg?76:modell100[id].w
 const v=ksg?215:121
 rumpf(g,c,-v,47,w,39,-33,true)
 // Der Boden des SIX12 muss für die seitlich bewegte Kassette frei bleiben.
 huelse(g,c,27,209,30,w,19)
 huelse(g,coal,188,215,-9,w+8,112)
 for(const i of seiten){
  const x=i*(w/2-6)
  if(id!=='six12')rod(g,iron,[x,-23,33],[x,-45,192],7)
  rod(g,steel,[x,35,93],[x,12,189],6)
 }
 if(ksg){
  schiene(g,-202,28,40,36)
  for(const x of [-19,19])barrel(g,iron,-15,-300,19,292,x)
  huelse(g,c,-384,-195,27,w,22)
  rippen(g,-366,-227,w,24,17,7)
 }else{
  const m=modell100[id]
  const ende=Math.min(m.front-m.kurz-22,m.hand+98)
  bruecke(g,c,-ende,-97,-30,28,w-5,4)
  huelse(g,iron,-ende,-91,-32,w-9,18)
  huelse(g,c,-ende-9,-ende+12,1,w,76)
 }
}

function fenster(g,a){
 const {id,height:y}=a
 const alt=id==='revolver'||id==='sw500',w=alt?id==='sw500'?56:49:id==='rhino'?40:32
 const v=({saa:162,rhino:180,revolver:183,sw500:232})[id],start=alt?124:97
 if(!alt){
  huelse(g,iron,-123,24,29,w-5,13)
  huelse(g,coal,-98,-19,-24,w-6,13)
  huelse(g,iron,-24,26,2,w,56)
 }else{
  rumpf(g,iron,-44,31,w,29,-25,true)
  huelse(g,iron,-133,-22,-27,w-13,14)
  huelse(g,steel,-133,-29,29,w-15,9)
 }
 const top=Math.min(y+19,28),unten=y-20
 for(const z of [-v,-start])huelse(g,iron,z-7,z+8,(top+unten)/2,w,top-unten+8)
 for(const i of seiten){
  const x=i*(w/2-5)
  for(const h of [top,unten])rod(g,steel,[x,h,-v],[x,h,-start],5)
  rod(g,iron,[x,top,-start-7],[x,unten,-v+7],5)
 }
}

function kipplauf(g,a){
 const breit=a.id==='double',gl=a.id==='gl',w=breit?68:gl?77:52,v=breit?112:gl?145:75
 const c=breit?wood:gl?blau:0xa63832
 rumpf(g,c,-v,breit||gl?48:35,w,breit||gl?28:21,breit||gl?-32:-23,true)
 bogen(g,iron,-v+7,-2,-18,breit||gl?47:32,w-17,19)
 if(gl)huelse(g,iron,-92,-8,41,39,33)
 const p=a.kippsteg=group(breit?a.lauf:a.hinge)
 p.name='Schwenkauflage'
 const start=breit?56:gl?22:4,ende=breit?341:gl?231:82
 const h=breit?-16:gl?-26:-17
 huelse(p,c,-ende,-start,h,w-6,13)
 bruecke(p,iron,-ende,-start,h,breit?12:gl?16:4,w+5,breit?6:gl?4:2)
 for(const z of [-ende,-start])huelse(p,c,z-6,z+7,h+16,w+5,39)
 bake(p)
}

function kanal(g,a){
 const p=a.id==='p90',v=p?230:376,h=p?196:200,w=p?59:69
 rumpf(g,gruen,-v,39,w,p?30:19,-21,true)
 huelse(g,iron,-v,h,8,w-14,18)
 huelse(g,coal,h-14,h+8,-14,w+9,101)
 bruecke(g,gruen,28,h,-46,13,w,3)
 huelse(g,iron,27,h,-46,w,12)
 bogen(g,gruen,-v+18,-10,-18,p?77:51,w-6,42)
 if(p)huelse(g,iron,-248,-205,40,48,76)
 else{
  huelse(g,gruen,-34,135,31,54,37)
  schiene(g,5,123,65,37)
  for(const z of [8,116])huelse(g,iron,z-12,z+12,53,42,27)
 }
}

function schwer(g,id){
 if(id==='quad'){
  for(const x of [-46,46])for(const y of [27,119])barrel(g,gruen,y,-224,46,566,x)
  for(const z of [-478,-424,-242,47])huelse(g,iron,z-8,z+8,73,204,193)
  bruecke(g,gruen,-477,47,-19,160,205,6)
  // Der Viererblock wird seitlich eingeschoben. Nur die obere Führung
  // verbindet die Rohre mit dem hinteren Schulterpolster.
  huelse(g,iron,-221,269,174,127,16)
  huelse(g,coal,250,296,73,203,199)
  huelse(g,K,292,317,73,184,181)
  huelse(g,coal,-305,-268,-42,58,105)
 }else if(id==='rocket'){
  // Den Hubweg der Ladeschale (z 1 bis 327) freihalten.
  rohr(g,25,-554,-2,55)
  barrel(g,K,25,-555,51,3)
  ring(g,steel,0,25,-554,52,4)
  rohr(g,25,329,403,59)
  huelse(g,coal,-265,-206,-60,53,83)
  huelse(g,iron,-83,-7,93,64,37)
  bruecke(g,gruen,-451,-11,-27,71,122,6)
  huelse(g,gruen,-451,63,-27,103,15)
  for(const z of [-527,-451,-115,-16,378])barrel(g,iron,25,z,65,17)
 }else{
  barrel(g,iron,43,-304,103,141)
  // Der obere Rand muss unter der Sichtachse bei y=153 bleiben.
  barrel(g,coal,43,-279,105,23)
  for(const s of seiten)rod(g,iron,[s*66,116,-279],[s*87,82,-279],12)
  huelse(g,blau,-276,116,24,117,92)
  bruecke(g,steel,-271,93,-36,96,161,5)
  huelse(g,iron,-272,94,-36,154,16)
  huelse(g,coal,-107,31,102,129,57)
  huelse(g,coal,-303,-253,-85,42,98)
  rippen(g,-298,-258,43,-82,69,4,iron)
 }
}

export function bau26(g,a,key){
 const {id,height:y}=a,m=modell100[id],c=lack[id]??coal
 switch(key){
 case 'karabinerrahmen':return karabiner(g,a)
 case 'bullpup':return heckmagazin(g,id,m,c)
 case 'ultrakurz':return kompakt(g,a,m,c)
 case 'skelettbau':case 'kielbau':case 'brueckenlauf':case 'halbmond':return traeger(g,id,m,c,key)
 case 'radbogen':case 'pumpsteg':case 'langbuegel':return flinten(g,id,m,c,key)
 case 'kurzheck':return hintenOffen(g,a,id==='ksg'?blau:c)
 case 'fensterlauf':return fenster(g,a)
 case 'kippsteg':return kipplauf(g,a)
 case 'oberkanal':return kanal(g,a)
 case 'gittertraeger':return schwer(g,id)
 case 'schulterbogen':
  rumpf(g,iron,-142,29,44,13,-34,true)
  huelse(g,coal,-128,-68,-51,43,54)
  bruecke(g,wood,-209,-105,-24,19,53,3)
  huelse(g,wood,-206,-115,-24,54,17)
  break
 case 'ringlauf':
  huelse(g,coal,-119,33,-10,37,22)
  for(const z of [-208,-170,-132])barrel(g,iron,y,z,26,8)
  for(const i of seiten)rod(g,steel,[i*23,y,-209],[i*23,y,-115],4)
  break
 case 'schneckenrahmen':
  rumpf(g,iron,-201,46,59,31,-22,true)
  rohr(g,y,-374,-180,14)
  bruecke(g,wood,-351,-151,-7,31,66,5)
  huelse(g,iron,-367,-344,y,72,53)
  break
 case 'kontur':
  rumpf(g,0xe4ad31,-114,38,59,29,-24,true)
  schiene(g,-78,12,30,31)
  bogen(g,iron,-113,-9,-22,77,36,17)
  rippen(g,-106,-25,61,7,21,6,coal,-.41)
  break
 }
}
