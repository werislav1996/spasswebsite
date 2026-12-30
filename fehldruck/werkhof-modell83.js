import {posten88} from './werkhof-posten88.js'
import {postenbild88} from './werkhof-postenbild88.js'
// Ein Pool je Bautyp wächst erst bei der Platzierung. Dieselben Formen
// dienen als transparentes Bauhologramm, ohne Kollision oder Zielerfassung.
import {amDach} from './werkhof-dach.js'
import {dachbild,lenkbild} from './werkhof-dachbild.js'
import {black,charcoal,slate,steel,petrol,white,paper,red,light} from './world-ink.js'
import {clamp,wall,vec} from './space.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {posten87} from './werkhof-posten87.js'
import {postenbild87} from './werkhof-postenbild87.js'
import {ort87} from './werkhof-abwehr87.js'
import {posten86,grad86} from './werkhof-posten86.js'
import {postenbild86} from './werkhof-postenbild86.js'
import {posten85,aktiv85} from './werkhof-posten85.js'
import {postenbild85,geschossBild85} from './werkhof-postenbild85.js'
import {posten84} from './werkhof-posten84.js'
import {postenbild84,raketenBild84} from './werkhof-postenbild84.js'
import {module82} from './werkhof-basis82.js'
import {wetterlage} from './werkhof-wetter82.js'

const gold=0xffbe48,oliv=0x636648,kaki=0xa6996b,R=Math.PI/2
const hologramm=(k,c)=>Object.fromEntries(['box','cyl','ell','halo','shaft'].map(key=>
 [key,(x,y,z,w,h,d,farbe,typ,...r)=>k[key](x,y,z,w,h,d,c,9,...r)]))

function schutz({box,ell,halo},art){
 if(art==='sack'){
  for(let i=0;i<4;i++){
   const n=3+(i%2)
   for(let j=0;j<n;j++){
    const x=-1+(j+.5)*2/n,y=.12+i*.225
    ell(x,y,0,2.35/n,.32,.54,(i+j)%2?0xb7a673:kaki,7,0,.13*Math.cos(i*8+j))
    box(x,y+.01,0,1.8/n,.02,.535,oliv,7)
   }
  }
 }else if(art==='stahl'){
  for(const a of [-1,1]){
   box(a*.83,.8,0,.18,1.6,.24,steel,6)
   box(a*.83,.06,0,.33,.12,.54,charcoal,6)
   for(const j of [-1,1])for(const y of [.45,.87,1.41])box(a*.83,y,j*.136,.09,.09,.035,light,6)
  }
  for(const h of [.33,.86,1.39]){
   box(0,h,0,2,.51,.15,slate,6)
   box(0,h,0,1.37,.37,.168,charcoal,6)
  }
  box(0,1.47,0,1.38,.13,.18,gold,11)
 }else{
  for(let i=0;i<6;i++){
   const a=Math.PI*i/3,x=.85*Math.cos(a),z=.85*Math.sin(a)
   box(x,.35,z,.06,.7,.06,slate,6)
   box(x,.57,z,.07,.08,.07,gold,12)
   for(let j=0;j<3;j++){
    const t=a+j*Math.PI/9
    halo(.85*Math.cos(t),.3,.85*Math.sin(t),.55,.58,.28,steel,6,0,-t+.25)
    box(.9*Math.cos(t),.57,.9*Math.sin(t),.06,.12,.018,charcoal,6,-.62,-t)
   }
  }
 }
}
function kiste({box,cyl},art){
 const medizin=art==='sani',motor=art==='generator'
 const farbe=medizin?white:motor?0xe09225:oliv
 box(0,.08,0,.92,.14,.68,charcoal,6)
 box(0,.39,0,.88,.54,.6,farbe,5)
 box(0,.69,0,.94,.1,.66,motor?slate:farbe,6)
 for(const a of [-1,1]){
  box(a*.36,.44,0,.065,.64,.675,slate,6)
  box(a*.36,.63,0,.093,.15,.691,light,6)
  if(medizin){
   box(0,.41,a*.31,.38,.1,.025,red,12)
   box(0,.41,a*.31,.1,.38,.025,red,12)
  }else if(motor){
   for(let j=0;j<5;j++)box(0,.28+j*.069,a*.31,.52,.023,.025,black,6)
   box(a*.48,.42,0,.14,.67,.48,slate,6)
  }else{
   box(0,.41,a*.31,.52,.22,.027,charcoal,6)
   for(let i=-2;i<=2;i++)box(i*.087,.41,a*.33,.045,.17,.027,gold,12)
  }
 }
 if(motor){
  cyl(-.24,.9,.15,.2,.36,.2,charcoal,6)
  cyl(-.24,1.07,.15,.25,.09,.25,steel,6)
  for(const a of [-1,1])box(.31,.81,.14*a,.18,.18,.18,black,6)
 }else{
  box(0,.8,.19,.29,.08,.079,charcoal,6)
  for(const a of [-1,1])box(a*.14,.76,.19,.06,.12,.07,charcoal,6)
 }
}
function mast({box,cyl},art){
 const hoch=art==='kamera'||art==='licht',h=hoch?1.64:.74
 cyl(0,.06,0,.75,.12,.75,slate,6)
 cyl(0,h/2,0,.12,h,.12,steel,6)
 cyl(0,.13,0,.24,.16,.24,charcoal,6)
 if(hoch){
  for(const a of [-1,1]){
   box(a*.19,1.58,0,.065,.36,.12,slate,6)
   box(a*.14,1.44,0,.22,.062,.12,charcoal,6)
  }
 }else{
  cyl(0,.82,0,.31,.28,.31,charcoal,6)
  cyl(0,.99,0,.4,.07,.4,gold,6)
  if(art==='melder')for(const a of [-1,1]){
   cyl(a*.145,1.24,0,.032,.45,.032,black,6)
   cyl(a*.145,1.48,0,.042,.065,.042,red,12)
  }
 }
}
function optik({box,cyl},art){
 if(art==='licht'){
  cyl(0,0,0,.35,.51,.35,slate,6,R)
  cyl(0,0,-.23,.42,.13,.42,charcoal,6,R)
  cyl(0,0,-.302,.35,.02,.35,paper,12,R)
  for(let i=-1;i<=1;i++)box(i*.095,0,-.32,.018,.31,.018,black)
 }else{
  box(0,0,0,.286,.25,.53,paper,6)
  box(0,.136,-.045,.31,.06,.65,steel,6)
  box(0,0,-.268,.24,.21,.027,slate)
  cyl(0,0,-.3,.137,.085,.137,black,6,R)
  cyl(0,0,-.35,.095,.02,.095,petrol,12,R)
  box(-.087,-.064,-.29,.04,.04,.025,red,12)
 }
}
function lafette({box,cyl},art,h){
 if(art==='flak'){
  cyl(0,.16,0,1.26,.27,1.26,charcoal,6)
  cyl(0,.62,0,.86,.85,.86,slate,6)
  for(const a of [-1,1])box(a*.39,1.23,0,.15,.76,.66,oliv,6)
 }else{
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3,x=.43*Math.cos(a),z=.43*Math.sin(a)
   cyl(x/2,h/2,z/2,.073,Math.hypot(h-.14,.43),.073,steel,6,0,-a,.36)
   box(x,.054,z,.18,.099,.18,charcoal,6)
  }
 }
 cyl(0,h-.17,0,.32,.19,.32,slate,6)
 cyl(0,h-.16,0,.33,.049,.33,gold,6)
}
function geschütz({box,cyl,halo},art){
 if(art==='flak'){
  box(0,0,0,.72,.42,.99,slate,6)
  for(const a of [-1,1]){
   box(.28*a,.2,0,.16,.16,.75,black,6)
   cyl(.28*a,.2,-.91,.13,1.28,.13,steel,6,R)
   cyl(.28*a,.2,-1.46,.18,.31,.18,black,6,R)
   box(.46*a,.12,0,.24,.31,.49,oliv,6)
  }
  box(0,.3,-.23,.17,.23,.12,petrol,12)
 }else if(art==='granat'){
  box(0,0,0,.3,.26,.62,oliv,6)
  box(0,.15,.12,.18,.13,.24,black,6)
  cyl(-.24,0,.06,.37,.31,.37,slate,6,R)
  cyl(0,0,-.49,.155,.55,.155,black,6,R)
  cyl(0,0,-.76,.185,.16,.185,steel,6,R)
  cyl(0,0,-.843,.13,.01,.13,black,6,R)
  for(let i=0;i<4;i++)box(.15,.044,-.22+.13*i,.043,.1,.088,gold,6)
 }else if(art==='mg'){
  box(0,0,-.09,.23,.22,.67,charcoal,6)
  box(0,.12,-.15,.19,.05,.39,slate,6)
  box(-.26,-.07,-.086,.22,.35,.41,oliv,6)
  box(-.26,.13,-.086,.24,.074,.42,slate,6)
  for(let j=0;j<4;j++)cyl(-.125-.042*j,.078,-.075,.035,.18,.035,gold,6,R)
  for(const a of [-1,1]){
   box(a*.15,0,.24,.25,.062,.076,steel,6)
   cyl(a*.254,0,.24,.059,.28,.059,black,6)
  }
  cyl(0,0,-.56,.14,.29,.14,steel,6,R)
  cyl(0,0,-.99,.075,.63,.075,black,6,R)
  for(let i=0;i<4;i++)cyl(0,0,-.46-i*.056,.145,.027,.145,charcoal,6,R)
  cyl(0,0,-1.27,.1,.13,.1,steel,6,R)
  for(const a of [-1,1]){
   box(a*.058,.154,-.27,.034,.046,.21,steel,6)
   for(let i=0;i<3;i++)cyl(a*.084,.123,-.07-i*.126,.023,.034,.023,black,6)
   box(a*.023,.18,-.419,.018,.129,.029,black)
  }
  box(0,.111,-1.09,.013,.217,.018,black)
  box(0,.238,-1.09,.012,.039,.013,red,12)
  halo(0,.27,-.42,.093,.093,.12,black)
 }else{
  box(0,0,0,.35,.23,.55,charcoal,6)
  box(-.2,-.04,0,.15,.25,.32,slate,6)
  box(.11,.05,-.29,.09,.08,.045,petrol,12)
  cyl(0,0,-.46,.072,.6,.072,black,6,R)
  cyl(0,0,-.68,.1,.11,.1,steel,6,R)
 }
}

const höhen={kamera:1.7,licht:1.7,mg:1.29,granat:1.18,flak:1.44,wache:1.18}
const takt={mg:.105,granat:2.2,flak:.24,wache:.32}
export function modell(k,art,farbe){
 const t=farbe?hologramm(k,farbe):k
 const h=höhen[art],optisch=art==='kamera'||art==='licht'
 const teile=[]
 function gruppe(fn){
  const g=k.begin();fn();k.end();teile.push(g)
  return g
 }
 if(posten88[art])return {zeigen:postenbild88(k,t,art,farbe,gruppe),aus(){for(const g of teile)g.visible=false}}
 if(amDach({art}))return {zeigen:dachbild(k,t,art,farbe,gruppe),aus(){for(const g of teile)g.visible=false}}
 if(posten87[art])return {zeigen:postenbild87(k,t,art,farbe,gruppe),aus(){for(const g of teile)g.visible=false}}
 if(posten86[art])return {zeigen:postenbild86(k,t,art,farbe,gruppe),aus(){for(const g of teile)g.visible=false}}
 if(posten85[art])return {zeigen:postenbild85(k,t,art,farbe,gruppe),aus(){for(const g of teile)g.visible=false}}
 if(posten84[art])return {zeigen:postenbild84(k,t,art,farbe,gruppe),aus(){for(const g of teile)g.visible=false}}
 const körper=gruppe(()=>{
  if(art==='draht'||module82[art].höhe)schutz(t,art)
  else if(art==='sani'||art==='munition'||art==='generator')kiste(t,art)
  else if(optisch||art==='sensor'||art==='melder')mast(t,art)
  else lafette(t,art,h)
  if(farbe){
   for(const a of [-1,1]){
    k.box(.77*a,.04,0,.053,.04,1.55,farbe,12)
    k.box(0,.04,.76*a,1.6,.04,.053,farbe,12)
    k.box(.127*a,.05,-.96,.065,.04,.46,farbe,12,0,.62*a)
   }
  }
 })
 const kopf=h&&gruppe(()=>optisch?optik(t,art):geschütz(t,art))
 const blitz=!farbe&&takt[art]&&gruppe(()=>{
  if(art==='flak'){
   for(const a of [-1,1])k.box(.28*a,.2,-1.79,.12,.12,.37,gold,12)
  }else k.box(0,0,art==='mg'?-1.49:-.87,.1,.1,.3,gold,12)
 })
 const schein=!farbe&&art==='licht'&&gruppe(()=>k.shaft(0,0,-.5,.21,1,.21,0xffefaf,15,R))
 const signal=!farbe&&!module82[art].höhe&&art!=='draht'&&gruppe(()=>{
  if(art==='sensor'||art==='melder')k.cyl(0,.84,0,.32,.18,.32,petrol,12)
  else if(['sani','munition','generator'].includes(art))k.box(0,.75,-.22,.42,.04,.068,petrol,12)
  else if(art==='flak')k.cyl(0,1.06,0,.89,.052,.89,petrol,12)
  else if(art==='licht'||art==='kamera')k.cyl(0,.18,0,.27,.078,.27,petrol,12)
  else k.cyl(0,h-.216,0,.336,.039,.336,petrol,12)
 })
 const warnung=!farbe&&signal&&gruppe(()=>{
  k.cyl(0,1.96,0,.16,.16,.16,red,12)
  k.halo(0,1.95,0,.43,.43,.31,red,12,R)
 })
 let prüfen=-1
 function zeigen(s,b,nacht){
  const {x,y,z}=b,{hof:u}=s
  const aktiv=b.rest&&!ausserBetrieb(u,b)
  const stellen=u.montage83?.teil===b
  const aufbau=stellen?clamp((u.zeit-u.montage83.ab)*2.15,.066,1):1
  const boden=1-(1-aufbau)**3,flach=!b.rest&&(!h&&!signal)
  const laufend=art==='generator'&&u.generator83===b
  körper.visible=true
  körper.scale.y=flach?.12:boden
  körper.position.set(x,y+(laufend?.009*Math.sin(u.zeit*63):0),z)
  körper.rotation.y=-(b.grundwinkel||0)
  if(signal)signal.visible=!!aktiv
  if(warnung){
   warnung.visible=!aktiv&&Math.sin(u.zeit*6)>.1
   if(warnung.visible)warnung.position.copy(körper.position)
  }
  if(signal?.visible){
   signal.position.copy(körper.position);signal.rotation.y=körper.rotation.y
   signal.scale.y=boden
  }
  if(!kopf)return
  const rück=blitz?clamp(1-(takt[art]-b.zeit)*14):0
  const dreh=art==='licht'&&b.zeit<=.23&&aktiv&&!farbe?.44*Math.sin(u.zeit*1.55):0
  const yaw=b.yaw+dreh,pitch=aktiv||farbe||rück?b.pitch:-.48
  kopf.visible=true
  kopf.position.set(x-.09*rück*Math.sin(yaw),y+h*boden,z+.09*rück*Math.cos(yaw))
  if(art==='mg'&&u.mg83===b&&!farbe){
   // Der Visierkranz bleibt bei jeder Rohrerhöhung auf der Schussachse.
   const unten=vec(yaw,pitch-R),vor=vec(yaw,pitch)
   kopf.position.set(x,y+1.56,z).addScaledVector(unten,.27).addScaledVector(vor,-.024*rück)
  }
  kopf.rotation.set(pitch,-yaw,0,'YXZ')
  if(blitz){
   blitz.visible=rück>.4
   if(blitz.visible){blitz.position.copy(kopf.position);blitz.rotation.copy(kopf.rotation)}
  }
  if(schein){
   schein.visible=!!aktiv&&nacht>.4
   if(!schein.visible)return
   schein.position.copy(kopf.position);schein.rotation.copy(kopf.rotation)
   if(prüfen<=u.zeit||prüfen>u.zeit+.12){
    prüfen=u.zeit+.12
    const d=wall(s,schein.position,vec(yaw,pitch),module82.licht.radius).d
    schein.scale.setScalar(Math.max(.01,d))
   }
  }
 }
 return {zeigen,aus(){for(const g of teile)g.visible=false}}
}
// Ab 58 m genügen die Umrisse. Alle Teile der Silhouette liegen auf
// einer gemeinsamen Würfelcharge. Die volle Simulation läuft weiter.
function fernbild(k,art){
 const m=module82[art],wand=m.höhe,g=k.begin()
 if(m.mobil){k.box(0,.524,0,1.38,.86,1.96,oliv,6);k.box(0,1.2,0,1.12,.51,.95,slate,6)}
 else if(wand)k.box(0,wand/2,0,2,wand,.54,art==='beton'?light:art==='hesco'?kaki:slate,6)
 else{
  const klein=['claymore','draht','sensor','sani','munition','generator','melder','foerderer'].includes(art)
  const h=klein?.49:art==='radar'||art==='flutlicht'?2.3:1.25
  k.box(0,.18,0,.86,.36,.76,charcoal,6)
  k.box(0,h/2,0,.24,h,.24,steel,6)
  k.box(0,h,0,.69,.37,.62,oliv,6)
  if(!klein)k.box(0,h,-.69,.13,.13,.84,charcoal,6)
  k.box(0,h+.19,0,.44,.039,.43,petrol,12)
 }
 k.end()
 return {zeigen(s,b){
  const p=ort87(b)
  g.visible=true;g.position.set(p.x,p.y,p.z)
  g.rotation.y=-(wand||m.mobil?b.grundwinkel||0:b.yaw)
  g.scale.y=!aktiv85(s.hof,b)||wand&&(!b.rest||b.offen84)?.12:1
 },aus(){g.visible=false}}
}
export function modellPool83(k){
 const pool=new Map(),flug=[],raketen=[],geschosse=[],ränge=[],lenk=[]
 return s=>{
  const h=s.hof,liste=h.versorgung?.bauten,probe=h.ego83?.teil
  for(const reihe of pool.values())reihe.n=0
  let neu=false,rang=0
  const nacht=wetterlage(h).nacht
  function platz(b,c=0){
   if(b===h.mg83&&h.fernblick86&&b.art!=='fern'&&!module82[b.art].optik)return
   const auge=h.mg83||h.luft?.flug?.pos||h.luft||s.p
   const fern=!c&&(!aktiv85(h,b)||auge&&(auge.x-b.x)**2+(auge.z-b.z)**2>58**2)
   const id=b.art+(fern?'fern':c)
   if(!pool.has(id))pool.set(id,{n:0,teile:[]})
   const reihe=pool.get(id)
   if(reihe.n===reihe.teile.length){
    reihe.teile.push(fern?fernbild(k,b.art):modell(k,b.art,c));neu=true
   }
   reihe.teile[reihe.n++].zeigen(s,b,nacht)
   if(fern||c||!b.rest||b.offen84||amDach(b)&&b===h.mg83)return
   for(let j=0;j<grad86(b);j++){
    if(!ränge[rang]){
     ränge.push(k.begin())
     for(const seite of [-1,1])k.box(0,.104,seite*.5,.039,.108,.032,gold,12,0,0,-.42)
     k.end();neu=true
    }
    const zeichen=ränge[rang++],a=b.grundwinkel||0
    zeichen.visible=true;zeichen.rotation.y=-a
    const p=ort87(b)
    zeichen.position.set(p.x+j*.085*Math.cos(a),p.y,p.z+j*.085*Math.sin(a))
    zeichen.scale.z=module82[b.art].höhe?.58:1
   }
  }
  if(liste)for(const b of liste)platz(b)
  for(let i=rang;i<ränge.length;i++)ränge[i].visible=false
  if(probe)platz(probe,h.ego83.sperre?red:petrol)
  for(const reihe of pool.values())for(let i=reihe.n;i<reihe.teile.length;i++)reihe.teile[i].aus()
  for(let i=0;i<(h.granaten83?.length||0);i++){
   if(!flug[i]){
    flug.push(k.begin())
    k.ell(0,0,0,.19,.19,.19,gold,12)
    k.end();neu=true
   }
   flug[i].visible=true
   flug[i].position.copy(h.granaten83[i].pos)
  }
  for(let i=h.granaten83?.length||0;i<flug.length;i++)flug[i].visible=false
  if(lenkbild(k,lenk,h.lenkflug90))neu=true
  if(geschossBild85(k,geschosse,h.flug85))neu=true
  if(raketenBild84(k,raketen,h.raketen84)||neu)k.finish()
 }
}
