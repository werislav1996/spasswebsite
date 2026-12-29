import {tempo,fall,weg} from './wurfbogen.js'
import {flugwind142} from './wetter142.js'
import {zubehoerFlug,elektromagnet} from './technik138.js'
import {gueltigeSpuren} from './faehrte51.js'
import {abflug136,seitenwind136} from './spezial136.js'
import {mp43Abstand} from './arms-punkte.js'
import {gyroTempo,gyroWeg,zentralProfil} from './arsenal112-mechanik.js'
import {neu63,arsenal63} from './arsenal63-profile.js'
// Geschosse führen ihre eigene Flugzeit in Sekunden. Diese Spielwerte beschreiben
// Flugtempo, Fall, Auftrieb am Austritt und sichere Grenzen für Spielstände.
import {solids} from './layout.js'
import {allEditions,spielorte} from './extras.js'
import {config,validConfig,migrateConfig,traeger as modultraeger} from './ausruestung.js'
import {FOKUS} from './fokus.js'
import {validLoad,loadedSpec,reichweite} from './weapons.js'
import {modul,schrot} from './munition.js'
import {pulver} from './ladungsprofile.js'
import {pruefeSpezial,wirkungOhneSchaden} from './arsenal-wirkung.js'
import {werkzeugSchaden} from './arsenal-ladung.js'
import {validEffects} from './wirkung.js'
import {sorte4} from './waffen-bestand.js'

const profile=(speed,gravity,lift,maxRange,maxDamage)=>Object.freeze({speed,gravity,lift,maxRange,maxDamage})
export const flightProfiles=Object.freeze({
 javelin:profile(54,0,0,165,226),billard:profile(34,9,0,69,81),intervention:profile(111,9,0,188,240),
 luchs:profile(58,6,.29,arsenal63.luchs.gun.range,Math.ceil(arsenal63.luchs.gun.damage*1.25)),
 compound:profile(53,6,.32,88,148),throwing:profile(22,8,.62,34,98),
 blade:profile(37,5,.19,42,128),tvrocket:profile(36,0,0,110,204),
 sticky:profile(29,8,.75,67,116),mortar:profile(tempo,fall,0,weg,162),
 gm94:profile(30,9,1.39,arsenal63.gm94.gun.range,arsenal63.gm94.gun.damage),
 piat:profile(24,10.7,1.87,arsenal63.piat.gun.range,arsenal63.piat.gun.damage),
 gyrojet:profile(gyroTempo(0),0,0,arsenal63.gyrojet.gun.range,arsenal63.gyrojet.gun.damage),
 xm25:profile(56,3.8,.53,arsenal63.xm25.gun.range,arsenal63.xm25.gun.damage),
 bow:profile(52,5.5,.64,90,140),
 nail:profile(69,6.9,.45,38,145),
 rivet:profile(45,8.1,.84,56,265),
 harpoon:profile(64,2.4,.14,55,188),
 flare:profile(26,4.2,.51,38,28),
 taser:profile(34,1.7,.09,11,0),
 gl:profile(24,12,1.43,65,135),
 sechser:profile(24,12,1.43,65,135),
 rocket:profile(56,.51,.06,110,190),
 quad:profile(43,0,0,100,88)
})
const heavyBolt=profile(35,8.5,.59,90,140),kurzerWerfer=profile(24,12,1.43,65,98)
export const flightProfile=(id,load)=>id==='werfer'?kurzerWerfer:id==='bow'&&load==='explosive'?heavyBolt:flightProfiles[id]
// Ein bereits abgeschossener Bolzen behält beim Laden seine Flugbahn.
const alteHarpune=profile(28,8.2,.61,55,117)
// Die Ausrüstung des Abschusses bleibt bei Waffenwechsel und Laden massgebend.
export function bolzenTempo(g,k){
 const grund=k==='heavy'?43:k==='explosive'?46:58
 return grund*(g?.barrel==='short'?.93:g?.barrel==='heavy'?1.09:1)*(g?.zubehoer==='sehne'?1.07:1)
}
export const profilImFlug=q=>q.item==='luchs'?{...flightProfiles.luchs,speed:bolzenTempo(q.setup,q.load)}:q.item==='compound'?{...flightProfiles.compound,speed:23+30*(q.zug??1)}:q.item==='harpoon'&&q.harpunenflug===undefined?alteHarpune:flightProfile(q.item,q.load)
export const flightItem=id=>id==='werfer'||typeof id==='string'&&Object.hasOwn(flightProfiles,id)
function traeger(a){
 return modul(a.id)?{carrier:a.carrier,carrierVariant:a.carrierVariant??null}:{}
}
// Unterlaufmodule haben ihre eigene Reichweite. Nur die Hauptwaffe
// übernimmt den Reichweitenfaktor des eingebauten Laufs.
const flugweite=(q,basis)=>modul(q.item)?basis:reichweite(basis,q.setup)
function schussAusruestung(q){
 if(!modul(q.item))return q.carrier===undefined&&q.carrierVariant===undefined&&validConfig({id:q.item},q.variant,q.setup)
 return modultraeger(q.carrier)&&q.variant===null&&q.alt===false&&q.hand==='R'&&
  q.setup?.support===q.item&&!q.silent&&validConfig({id:q.carrier},q.carrierVariant,q.setup)
}
const envelopes=new Map()
// Die ursprüngliche Grenze von 95 m schnitt den erweiterten Kai, den
// Rollenhof und hinter der Werkstatt mehr als die Hälfte des Zugs ab.
export function inMap(s,q){
 if(s.schwer142)return q.x>=-4&&q.x<=108&&q.z>=-4&&q.z<=174&&q.y>=-2&&q.y<=165
 if(s.sw){
  const [x,y,z]=spielorte[s.op].bounds
  return q.x>=x[0]&&q.x<=x[1]&&q.y>=-2&&q.y<=y[1]+300&&q.z>=z[0]&&q.z<=z[1]
 }
 const id=s.op||'story'
 let b=envelopes.get(id)
 if(!b){
  const blocks=s.op?spielorte[s.op].solids:solids
  b={left:-5,right:0,back:-5,front:0,top:24}
  for(const a of blocks){
   if(a.dynamic&&id!=='zug')continue
   b.right=Math.max(b.right,a.x+a.w/2+3)
   b.front=Math.max(b.front,a.z+a.d/2+3)
   b.top=Math.max(b.top,a.y+a.h/2+1)
  }
  envelopes.set(id,b)
 }
 // Im Hof liegt der Scheitel des Hochwurfs über der bisherigen
 // Kartenhöhe. Nur die fliegende Granate darf diese Reserve nutzen.
 const oben=q.item==='mortar'&&q.flight===1?b.top+tempo*tempo/(2*fall):b.top
 return q.x>=b.left&&q.x<=b.right&&q.y>=-2&&q.y<=oben&&q.z>=b.back&&q.z<=b.front+(id==='zug'?(s.wagenWeg||0):0)
}

const finite=Number.isFinite
const point=p=>p&&[p.x,p.y,p.z].every(finite)
const size=v=>Math.hypot(v.x,v.y,v.z)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const old=new Set(['bow','nail','rivet'])
const thrown=new Set(['grenade','guardGrenade','bottle','ashtray'])
const inside=(x,lo,hi)=>finite(x)&&x>=lo&&x<=hi
const bool=x=>typeof x==='boolean'
const axis=n=>point(n)&&[n.x,n.y,n.z].every(a=>[0,1,-1].includes(a))&&size(n)===1

export function launchBolt(s,a,origin,target){
 // Neue Schüsse und geladene Projektile müssen dasselbe Flugprofil verwenden.
 // Nur alte Spielstände enthalten Harpunen ohne Versionsfeld.
 const start={item:a.id,load:a.load??'normal'}
 zubehoerFlug(s,a,start)
 if(['intervention','billard','javelin'].includes(a.id))target=abflug136(s,a,origin,target,start)
 if(a.id==='harpoon')start.harpunenflug=2
 if(a.id==='compound')start.zug=a.zug??1
 if(a.id==='luchs')start.setup=config(a)
 const {speed,lift}=profilImFlug(start)
 const len=distance(origin,target)
 if(!(len>1e-7))return false
 const v={x:(target.x-origin.x)/len,y:(target.y-origin.y)/len,z:(target.z-origin.z)/len}
 flugwind142(s,a.id,origin,v,speed)
 const {x,y,z}=origin,quad=a.id==='quad'
 s.projectiles.push({...start,x,y,z,origin:{x,y,z},vx:v.x*speed,vy:v.y*speed+lift,vz:v.z*speed,
   born:s.t,age:0,damage:a.damage,owner:'player',alt:!!a.alt,range:a.range,
   flight:quad?3:1,serial:a.serial??0,hand:a.hand||'R',direction:v,...traeger(a),setup:config(a),variant:a.variant??null,
   ...(a.id==='xm25'&&a.zuendweg!=null?{zuendweg:a.zuendweg}:{}),
   ...(quad?{tube:a.tube??0,guided:!!a.target,target:a.target?{id:a.target.id,generation:a.target.generation??0}:null,lost:0}:{})})
 return true
}
// Beim Lenken bleibt die Abschussrichtung erhalten. Weg und Restreichweite
// folgen der Flugzeit. Die aktuelle Geschwindigkeit darf sich nur innerhalb
// des seit dem Start erreichbaren Winkels geändert haben.
const turnRate=65*Math.PI/180
function intactQuad(s,q){
 const p=flightProfiles.quad,d=q.direction
 if(q.flight!==3||q.owner!=='player'||q.hand!=='R'||!validLoad('quad',null,q.load)||q.variant!==null||
    (q.load==='smoke'||q.load==='signal')&&q.guided||
    q.alt!==false||!Number.isSafeInteger(q.serial)||!bool(q.guided)||!validConfig({id:'quad'},null,q.setup)||q.damage!==loadedSpec('quad',null,q.load).damage||
    !point(q.origin)||!inMap(s,q.origin)||!point(d)||Math.abs(size(d)-1)>1e-6||
    !validClock(s,q,p.maxRange/p.speed)||!inside(q.range,1e-7,p.maxRange)||
    !Number.isInteger(q.tube)||!inside(q.tube,0,3)||!inside(q.lost,0,.25)||q.lost>q.age+1e-7||
    q.glass!==undefined||q.sheet!==undefined||q.through!==undefined||q.shooter!==undefined)return false
 if(q.target===null){
  if(q.lost!==0)return false
 }else{
  const t=q.target,e=Number.isInteger(t?.id)&&s.enemies[t.id]
  if(!q.guided||!e||e.id!==t.id||Object.keys(t).length!==2||
     !Number.isSafeInteger(t.generation)||t.generation<0||t.generation!==(e.generation??0))return false
 }
 const speed=Math.hypot(q.vx,q.vy,q.vz),path=p.speed*q.age
 if(Math.abs(speed-p.speed)>1e-5||Math.abs(path+q.range-p.maxRange)>.001)return false
 const angle=q.guided?q.age*turnRate:0,dist=distance(q.origin,q)
 if((d.x*q.vx+d.y*q.vy+d.z*q.vz)/speed<Math.cos(angle)-1e-6||
    dist>path+.001||dist+.001<(angle?path*2*Math.sin(angle/2)/angle:path))return false
 const straight={x:q.origin.x+d.x*path,y:q.origin.y+d.y*path,z:q.origin.z+d.z*path}
 return distance(q,straight)<=path*angle+.001
}
function intact(s,q){
 const id=q.item,p=profilImFlug(q)
 if(q.owner!=null&&q.owner!=='player'||id!=='bow'&&q.owner!=='player')return false
 const status=wirkungOhneSchaden(q.load)||q.load==='gas'||q.load==='flash'||id==='werfer'&&q.load==='fire'
 if(!inside(q.damage,0,1000)||id!=='taser'&&!status&&!q.damage||id==='taser'&&q.damage!==0)return false
 if(q.range!=null&&!inside(q.range,1e-9,id==='javelin'||id==='intervention'?226:120))return false
 if(q.origin!=null&&(!point(q.origin)||!inMap(s,q.origin)))return false
 if(['alt','glass','through'].some(k=>q[k]!=null&&!bool(q[k])))return false
 if(q.sheet!=null){
  const a=q.sheet
  if(id!=='rivet'||q.through||!point(a.exit)||!inMap(s,a.exit)||!axis(a.normal)||
   !['wood','paper'].includes(a.mat)||!bool(a.mark)||distance(q,a.exit)>1.67||
   !inside(a.left,1e-9,1.66)||!inside(a.damage,1,q.damage)||!inside(a.range,0,120))return false
 }
 if(id!=='rivet'&&q.through!=null||!old.has(id)&&q.glass!=null)return false
 if(id!=='bow'&&(!q.origin||q.range==null||!bool(q.alt)))return false
 // Alte Pfeile konnten ausserdem ohne Besitzer, Startpunkt und Restweg
 // unterwegs sein. Keine nachträgliche Gutschrift für unbekannte Herkunft.
 if(q.flight===undefined)return old.has(id)&&q.setup==null&&q.direction==null&&(q.load==null||q.load==='normal')&&(q.age==null||inside(q.age,0,4))
 if(q.flight!==1||q.owner!=='player'||!q.origin||!q.range||!bool(q.alt)||
    !(q.hand==='R'||id==='gyrojet'&&q.hand==='L'&&q.setup?.akimbo===true)||
    !schussAusruestung(q)||!validLoad(id,q.variant,q.load)||!point(q.direction)||
    Math.abs(size(q.direction)-1)>1e-6||!validClock(s,q,4))return false
 const d=q.direction,age=q.age
 // Ein Schuss darf im selben Schritt wie sein Entstehen schon bewegt
 // worden sein. Die Positionsprobe schliesst eine frei versetzte Bahn aus.
 const span=age+1/60
 if(['intervention','billard','javelin'].includes(id)){
  const spec=loadedSpec(id,q.variant,q.load),dist=distance(q.origin,q),start=flugweite(q,spec.range)
  if(q.damage!==spec.damage||q.range>start+.001||q.alt||dist>start-q.range+.08)return false
  if(id==='javelin'){
   const z=q.ziel136
   if(z!=null&&(!z||!(z.wagen!=null?(s.sw?.konvoi??s.hof?.wagen??[]).some(v=>v.id===z.wagen):
     Number.isInteger(z.id)&&s.enemies[z.id]&&Number.isInteger(z.generation)&&z.generation>=0)))return false
   // Ohne Lenkung variiert nur die Höhe. Ein Täuschkörper kann die
   // Zielbindung lösen und den Endpunkt seitlich versetzen.
   const seitlich=a=>Math.abs((a.x-q.origin.x)*d.z-(a.z-q.origin.z)*d.x)>.002*Math.hypot(d.x,d.z)+1e-8
   if(z==null&&point(q.ende136)&&!seitlich(q.ende136)&&seitlich(q))return false
   return point(q.ende136)&&inside(q.hoehe136,0,18)&&inside(q.weite136,0,200)&&
    Math.abs(Math.hypot(q.vx,q.vy,q.vz)-p.speed)<.01&&Math.abs(start-q.range-age*p.speed)<.15
  }
  if(id==='billard'){
   if(!bool(q.prall136)||q.range<start-(p.speed+age*p.gravity)*span-.02)return false
   // Ein abgepralltes Geschoss ist langsamer und hat bereits eine neue
   // Richtung. Solange der Abprall noch aussteht, gilt die freie Flugbahn.
   if(!q.prall136)return true
   return ['x','y','z'].every(k=>{
    const g=k==='y'?p.gravity:0
    return Math.abs(q['v'+k]-d[k]*p.speed+g*age)<.002&&
      Math.abs(q[k]-q.origin[k]-(p.speed*d[k]-.5*g*age)*age)<.005
   })
  }
  if(q.wind136!==seitenwind136(s)||!inside(q.korrektur136,0,188))return false
  const acc={x:q.wind136,y:-p.gravity,z:0}
  return ['x','y','z'].every(k=>Math.abs(q['v'+k]-d[k]*p.speed-acc[k]*age)<.002&&
   Math.abs(q[k]-q.origin[k]-(p.speed*d[k]+.5*acc[k]*age)*age)<.005)
 }
 if(id==='compound'&&!inside(q.zug,0,1))return false
 if(id==='tvrocket'){
  const path=age*p.speed
  return !q.alt&&(!('frei' in q)||bool(q.frei))&&q.damage===loadedSpec(id,q.variant,q.load).damage&&
   Math.abs(size({x:q.vx,y:q.vy,z:q.vz})-p.speed)<.001&&
   Math.abs(path+q.range-p.maxRange)<.002&&distance(q.origin,q)<=path+.01
 }
 if(id==='gyrojet'){
  // Nur die bereits seit dem Abschuss erreichte Strecke und
  // Geschwindigkeit sind zulässig, auch mitten im Schub.
  const strecke=gyroWeg(age),tempo=gyroTempo(age)
  const spec=loadedSpec(id,q.variant,q.load)
  return !q.alt&&q.damage===spec.damage&&Math.abs(q.range+strecke-reichweite(spec.range,q.setup))<.001&&
   ['x','y','z'].every(k=>Math.abs(q[k]-q.origin[k]-strecke*d[k])<.001&&Math.abs(q['v'+k]-tempo*d[k])<.001)
 }
 if(Math.abs(q.vx-d.x*p.speed)>.001||Math.abs(q.vz-d.z*p.speed)>.001||
    Math.abs(q.vy-(d.y*p.speed+p.lift-age*p.gravity))>p.gravity/60+.001||
    distance(q.origin,q)>span*(p.speed+p.lift+p.gravity*span/2)+.08)return false
 const grenze=flugweite(q,p.maxRange)
 if(q.range>grenze+.001||q.damage>p.maxDamage)return false
 if((id==='nail'||id==='rivet')&&q.load!=='normal'){
  const base=id==='nail'?(q.alt?145:68):(q.alt?265:125)
  if(q.damage!==werkzeugSchaden(id,q.load,base)||q.glass||q.sheet||q.through)return false
 }
 if(!old.has(id)||id==='bow'&&q.load!=='normal'){
  if(q.alt&&id!=='flare'&&id!=='bow')return false
  const spec=loadedSpec(id,q.variant,q.load)
  const schaden=id==='harpoon'&&q.load!=='buoy'?p.maxDamage:spec.damage
  if(q.damage!==schaden||q.range>flugweite(q,spec.range)+.001||q.glass)return false
 }
 // Seitlicher Versatz ist auch nach einem Durchschuss unzulässig.
 const dx=q.x-q.origin.x,dz=q.z-q.origin.z
 if(Math.abs(dx*d.z-dz*d.x)>.002||dx*d.x+dz*d.z<-.001)return false
 return true
}
// Übernahme nur auf der eingelesenen Kopie und vor der normalen Prüfung.
// Pfeile der ältesten Ausgabe können weder Ursprung noch Besitzer belegen.
export function migrateFlights(s,version){
 if(!Array.isArray(s.projectiles)||s.flug4Bis!==undefined)return false
 if(version!==4)s.projectiles=s.projectiles.filter(q=>!['paint','air','baton'].includes(q?.item))
 for(const q of s.projectiles){
  if(!q||q.legacy4!==undefined||q.item==='quad'||q.item==='gatling'||q.flight===3)return false
  if(q.flight===2&&q.owner==='player'){
   if(!sorte4(q.item,q.variant,q.load))return false
   // Der noch fliegende Schuss behält seine Wirkung. Der bei Übernahme
   // erreichte Zähler schliesst später abgefeuerte Patronen ausdrücklich aus.
   if(q.item==='m82'||q.item==='double'&&q.alt){
    q.legacy4=true
    s.flug4Bis??={t:s.t,serial:s.w.serial}
   }
  }
  if(!flightItem(q.item)||q.flight!==1||version===3||version===4)continue
  if(q.age==null)q.age=Math.max(0,s.t-q.born)
  if(!validConfig({id:q.item},q.variant,q.setup)){
   const c=migrateConfig(q.item,q.variant,q.setup)
   if(!c)return false
   q.setup=c
  }
 }
 return true
}
function validClock(s,q,max){
 const elapsed=s.t-q.born
 // Beim Aktivieren und Beenden kann eine einzelne Welttaktgrenze
 // zwischen Geburt, Schritt und Sicherung liegen.
 return inside(q.age,0,max)&&elapsed>=-.001&&q.age>=elapsed-.018&&
   q.age<=(q.owner==='guard'?elapsed:elapsed/FOKUS.rate)+.035
}
export const bulletSpeed=120
export const instant=new Set([...neu63.filter(id=>id!=='alpenblick'&&id!=='gletscher'&&!flightItem(id)),'g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','spas','aa12','m60','mg42','repetier','automatik','pistol','compact','eagle','revolver','mp','mp5','uzi','carbine','sg550','akm',
 'lmg','rifle','fern','m82','lever','double','pump','rotation','shield','gatling'])
const service=new Set(['pistol','mp','compact','carbine','revolver','lever','lmg','rifle','pump','double'])
const feldwaffen=new Set(['uzi','sg550','akm'])
const position=({x,y,z})=>({x,y,z})
// Eine Patrone belegt genau einen Platz in der Simulation. Schrotkörner
// behalten ihre Richtungen und können zu verschiedenen Zeiten eintreffen.
export function launchSalvo(s,a,vectors,guard){
 const q=salve(s,a,vectors,guard)
 if(q)s.projectiles.push(q)
 return q
}
// Beim dreiläufigen TKB teilen die Strahlen die Simulationsuhr,
// starten aber an verschiedenen Stellen auf der Querachse.
// Bei der MP-43 gehören gleich viele Körner zum rechten wie zum linken
// Lauf. Auch nach ersten Treffern zählt der ursprüngliche Kornindex.
export function laufStart(origin,reihe,index,links,anzahl){
 if(links&&index>=anzahl/2)return links
 if(!reihe)return origin
 const d=.025*(index-1)
 return {x:origin.x+d*reihe.x,y:origin.y,z:origin.z+d*reihe.z}
}
export function salve(s,a,vectors,guard){
 if(!vectors.length)return
 const origin=position(a.origin)
 const reihe=a.id==='tkb059'?{x:Math.cos(a.yaw),z:Math.sin(a.yaw)}:null
 const rays=vectors.map((v,index)=>({...laufStart(origin,reihe,index,a.zweiterUrsprung,a.pellets),direction:position(v),damage:a.damage,index}))
 const q={flight:2,item:a.id,origin,born:s.t,age:0,range:a.range,damage:a.damage,
  owner:guard?'guard':'player',hand:a.hand||'R',rays}
 if(a.id==='gotthard')q.energie138=a.energie138??0
 if(reihe)q.reihe=reihe
 if(a.id==='cop357')q.fromChamber=a.fromChamber
 if(!guard&&['nitro','snake','af2011','metalstorm'].includes(a.id))q.lauf=a.lauf
 if(a.id==='double'&&!guard){
  if(a.lauf!=null)q.lauf=a.lauf
  if(a.zweiterUrsprung)q.zweiterUrsprung=position(a.zweiterUrsprung)
 }
 if(guard)Object.assign(q,{shooter:guard.id,boss:guard.kind==='boss',passed:false})
 else Object.assign(q,{...traeger(a),serial:a.serial??0,alt:!!a.alt,setup:config(a),variant:a.variant??null,load:a.load||'normal',
  silent:!!a.silent,ruhig:!!a.ruhig})
 if(!guard&&a.load==='explosive'&&schrot(a.id))q.garbe={kontakte:0,ziele:[],teile:[]}
 return q
}
// Vor Version 6 verwendete Explosivschrot Reichweite und Anzahl eines
// Slugs. Eine bereits gestartete Bahn darf weder aufgeteilt noch verstärkt werden.
export function alteGarben(s){
 if(!Array.isArray(s.projectiles)||s.schrotBis!==undefined)return false
 for(const q of s.projectiles){
  if(!q||q.altkorn!==undefined||q.garbe!==undefined||modul(q.item)||q.setup?.magazine==='drum'||
   ['kurz','schraeg','werfer','repetier','automatik'].includes(q.setup?.support)||q.item==='eagle'&&q.setup?.muzzle==='suppressor')return false
  if(q.flight===2&&q.owner==='player'&&schrot(q.item)&&q.load==='explosive'){
   q.altkorn=true
   s.schrotBis??={t:s.t,serial:s.w.serial}
  }
 }
 return true
}
function garbenstand(s,q,n){
 const k=q.garbe
 if(!k||!Number.isInteger(k.kontakte)||!inside(k.kontakte,0,(1<<n)-1)||q.rays.some(r=>!r||k.kontakte&(1<<r.index))||
   !Array.isArray(k.teile)||k.teile.length>128||new Set(k.teile).size!==k.teile.length||
   !k.teile.every(id=>typeof id==='string'&&id.length<=120)||
   !Array.isArray(k.ziele)||k.ziele.length>s.enemies.length+1)return false
 const getroffene=new Set(),bereits=k.kontakte.toString(2).split('1').length-1
 let direkt=0
 for(const z of k.ziele){
  if(!z||!Number.isInteger(z.id)||getroffene.has(z.id)||!Number.isSafeInteger(z.generation)||z.generation<0||
    (z.id===-1?z.generation!==0||z.n!==0:!s.enemies[z.id]||z.generation>(s.enemies[z.id].generation??0))||
    !Number.isInteger(z.n)||!inside(z.n,0,bereits)||!inside(z.druck,0,pulver(q.item).fläche*bereits/n+.000001))return false
  getroffene.add(z.id);direkt+=z.n
 }
 return direkt<=bereits
}
const schaden4={normal:248,hard:248,fire:164,explosive:79}
function validSalvo(s,q){
 const grenze=q.item==='gotthard'?174*1.1:q.item==='s18'?175:152*1.1
 if(!point(q.origin)||!inMap(s,q.origin)||!finite(q.born)||!validClock(s,q,grenze/bulletSpeed)||
    !inside(q.range,.001,grenze)||q.age*bulletSpeed>=q.range+.001||
    !Array.isArray(q.rays)||!q.rays.length||!instant.has(q.item))return false
 const id=q.item,guard=q.owner==='guard'
 // Historische Flüge ohne Laufnummer behalten ihren gemeinsamen Ursprung.
 if(['nitro','af2011','snake'].includes(id)){
  if(guard||![0,1].includes(q.lauf)||q.zweiterUrsprung!==undefined)return false
 }else if(id==='metalstorm'&&q.lauf!==undefined){
  if(guard||![0,1,2,3].includes(q.lauf)||q.zweiterUrsprung!==undefined)return false
 }else if(q.lauf!==undefined||q.zweiterUrsprung!==undefined){
  if(guard||id!=='double'||![0,1].includes(q.lauf)||q.alt!==(q.zweiterUrsprung!==undefined))return false
  if(q.alt){
   const a=q.origin,b=q.zweiterUrsprung
   if(q.lauf!==0||!point(b)||!inMap(s,b)||a.y!==b.y||
      Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-mp43Abstand(q.setup?.barrel)/500)>1e-6)return false
  }
 }
 let count
 if(guard){
  const e=Number.isInteger(q.shooter)&&s.enemies[q.shooter]
  if(!e||!(service.has(id)||s.sw?.fussplan===1&&feldwaffen.has(id))||q.boss!==(e.kind==='boss')||q.hand!=='R'||!bool(q.passed)||
    q.range>(s.sw?.n===13&&[14,17,31].includes(e.id)&&id==='rifle'?145:90)||!inside(q.damage,1,22)||q.setup!=null||q.load!=null)return false
  count=id==='double'?7:id==='pump'?5:1
 }else{
  if(q.owner!=='player'||q.shooter!=null||!schussAusruestung(q)||
     !bool(q.alt)||!bool(q.silent)||!bool(q.ruhig)||!['R','L'].includes(q.hand)||
     q.hand==='L'&&!q.setup.akimbo||!validLoad(id,q.variant,q.load))return false
  const spec=id==='lemat'&&q.alt?zentralProfil:loadedSpec(id,q.variant,q.load)
  if(id==='lemat'&&q.alt&&q.load!=='normal')return false
  if(id==='cop357'?(!Number.isInteger(q.fromChamber)||q.fromChamber<0||q.fromChamber>3):q.fromChamber!==undefined)return false
  if(id==='tkb059'?!q.reihe||!finite(q.reihe.x)||!finite(q.reihe.z)||Math.abs(Math.hypot(q.reihe.x,q.reihe.z)-1)>.000001:q.reihe!==undefined)return false
  if(!spec||q.range>(q.altkorn?72:flugweite(q,spec.range))+.001)return false
  if(q.legacy4){
   if(!s.flug4Bis||q.born>s.flug4Bis.t||!Number.isSafeInteger(q.serial)||q.serial>s.flug4Bis.serial||
      !(id==='m82'||id==='double'&&q.alt)||!sorte4(id,q.variant,q.load))return false
  }else if(id==='double'&&q.alt&&(q.setup.fireMode!=='both'||q.load==='explosive'))return false
  if(q.altkorn&&(!s.schrotBis||q.born>s.schrotBis.t||!Number.isSafeInteger(q.serial)||q.serial>s.schrotBis.serial||
    !schrot(id)||modul(id)||q.load!=='explosive'))return false
  const damage=q.legacy4&&id==='m82'?schaden4[q.load]:q.altkorn?Math.round(spec.damage*spec.pellets):spec.damage
  if(id==='gotthard'?(!inside(q.energie138,0,1)||q.damage!==elektromagnet(damage,q.energie138)):q.damage!==damage)return false
  count=(q.altkorn?1:spec.pellets)*(id==='double'&&q.alt?2:1)
  if(q.load==='explosive'&&schrot(id)&&!q.altkorn&&!garbenstand(s,q,count))return false
 }
 const penetrates=id==='gotthard'&&q.energie138>=.42||q.load==='hard'||q.load==='normal'&&['rifle','fern','lever','m82','nitro'].includes(id)||q.load==='heavy'&&id==='nitro'
 let prior=-1
 return q.rays.length<=count&&q.rays.every(r=>{
  if(!point(r)||!inMap(s,r)||!point(r.direction)||Math.abs(size(r.direction)-1)>1e-6||
    !Number.isInteger(r.index)||r.index<=prior||r.index>=count||!inside(r.damage,1,q.damage))return false
  prior=r.index
  if(r.glasFaktor!==undefined&&(!s.sw||!inside(r.glasFaktor,.01,.88)||q.load==='explosive'))return false
  if(r.through!==undefined&&(guard||r.through!==true||!penetrates)||!r.through&&r.damage!==q.damage)return false
  if(r.sheet!=null){
   const a=r.sheet
   if(guard||r.through||!penetrates||!point(a.exit)||!axis(a.normal)||!bool(a.mark)||
      !(id==='gotthard'?['paper','wood','metal']:['paper','wood']).includes(a.mat)||!inside(a.left,.000001,id==='gotthard'?2.145:1.125)||
      !inside(a.damage,1,r.damage)||!inside(a.range,0,q.range))return false
   for(const k of ['x','y','z'])if(Math.abs(a.exit[k]-r[k]-r.direction[k]*(a.left-.004))>.001)return false
  }
  const start=laufStart(q.origin,id==='tkb059'?q.reihe:null,r.index,q.zweiterUrsprung,count)
  for(const k of ['x','y','z'])if(Math.abs(r[k]-start[k]-r.direction[k]*q.age*bulletSpeed)>.001)return false
  return true
 })
}
// Maximal ein Wurfbestand von 24, dazu Schüsse aus zwei Händen bei
// kürzestem MP-Intervall und je ein voller Fünferstoss pro Wachposten.
// Die Grenzen betreffen Sicherungen, niemals den Effektspeicher.
const playerLimit=2*Math.ceil(152*1.1/bulletSpeed/.045)
export function validProjectiles(s,xyz){
 if(!Array.isArray(s.enemies)||!gueltigeSpuren(s))return false
 if(s.betaubt128!==undefined&&(!Array.isArray(s.betaubt128)||s.betaubt128.length>s.enemies.length||
   !s.betaubt128.every(q=>q&&Number.isInteger(q.index)&&s.enemies[q.index]&&s.enemies[q.index].kind!=='boss'&&
    Number.isSafeInteger(q.generation)&&q.generation>=0&&Number.isSafeInteger(q.serial)&&q.serial>=0&&inside(q.bis,0,s.t+.681))))return false
 if(s.haft120!==undefined&&(!Array.isArray(s.haft120)||s.haft120.length>6||!s.haft120.every(q=>
  (q.scharf138===undefined||inside(q.scharf138,0,s.t+.801))&&point(q)&&inMap(s,q)&&validLoad('sticky',null,q.load)&&Number.isSafeInteger(q.serial)&&q.serial>=0&&
  (q.wagen===undefined||typeof q.wagen==='string'&&point(q.delta)&&size(q.delta)<20))))return false
 if(s.bergung120!==undefined&&(!Array.isArray(s.bergung120)||s.bergung120.length>18||!s.bergung120.every(q=>
  point(q)&&inMap(s,q)&&['throwing','compound','luchs'].includes(q.id)&&inside(q.bis,0,s.t+45.01))))return false
 if(s.w?.winkel120!==undefined&&![0,1,2].includes(s.w.winkel120))return false
 if(!Array.isArray(s.enemies)||!pruefeSpezial(s,inMap)||!validEffects(s,inMap,validLoad)||!Array.isArray(s.projectiles)||s.projectiles.length>24+playerLimit+6*s.enemies.length)return false
 if(s.flug4Bis!==undefined&&(!inside(s.flug4Bis?.t,0,s.t)||!Number.isSafeInteger(s.flug4Bis.serial)||
    s.flug4Bis.serial<0||s.flug4Bis.serial>s.w.serial))return false
 if(s.schrotBis!==undefined&&(!inside(s.schrotBis?.t,0,s.t)||!Number.isSafeInteger(s.schrotBis.serial)||
    !inside(s.schrotBis.serial,0,s.w.serial)))return false
 const guards=new Map(),patronen=new Set()
 let thrownCount=0,own=0
 return s.projectiles.every(q=>{
  if(q?.zuendweg!==undefined&&(q.item!=='xm25'||!inside(q.zuendweg,4,flightProfiles.xm25.maxRange)||q.zuendweg<=flightProfiles.xm25.maxRange-q.range))return false
  if(q?.harpunenflug!==undefined&&(q.item!=='harpoon'||q.harpunenflug!==2))return false
  if(q?.initial!=null&&(!q.through||!inside(q.initial,q.damage,1000)))return false
  if(q?.serial!==undefined&&(!Number.isSafeInteger(q.serial)||q.serial<0))return false
  if(q?.altkorn!==undefined&&(q.altkorn!==true||q.flight!==2||q.owner!=='player'))return false
  if(q?.garbe!==undefined&&(q.altkorn||q.flight!==2||q.owner!=='player'||q.load!=='explosive'||!schrot(q.item)))return false
  if(q?.garbe){
   if(!Number.isSafeInteger(q.serial)||patronen.has(q.serial))return false
   patronen.add(q.serial)
  }
  if(q?.legacy4!==undefined&&(q.legacy4!==true||q.flight!==2||q.owner!=='player'))return false
  if(q?.item!=='quad'&&(q?.flight===3||q?.tube!==undefined||q?.target!==undefined||q?.guided!==undefined||q?.lost!==undefined))return false
  if(q?.flight===2){
   if(!validSalvo(s,q))return false
   if(q.owner==='player')return ++own<=playerLimit
   const n=1+(guards.get(q.shooter)||0)
   guards.set(q.shooter,n)
   return n<=6
  }
  if(!point(q)||![q.vx,q.vy,q.vz,q.born].every(finite)||q.born>s.t+.001)return false
  if(q.item==='quad')return ++own<=playerLimit&&inMap(s,q)&&intactQuad(s,q)
  if(flightItem(q.item)){
   if(q.koppel138!==undefined&&(q.item!=='harpoon'||q.koppel138!==true)||
      q.fach53!==undefined&&(q.item!=='taser'||![1,2].includes(q.fach53))||
      q.gruppe53!==undefined&&(q.item!=='sticky'||![1,2,3].includes(q.gruppe53))||
      q.nah138!==undefined&&(q.item!=='sticky'||q.nah138!==true)||
      q.bolzen138!==undefined&&(q.item!=='luchs'||q.load!=='normal'||![1,2,3].includes(q.bolzen138))||
      q.start138!==undefined&&(q.bolzen138!==2||!point(q.start138)||distance(q.start138,q.origin)>3))return false
   const p=profilImFlug(q)
   const maximum=q.item==='intervention'?p.speed+(p.gravity+1.2)*(q.age+.018):q.item==='gyrojet'?gyroTempo(q.age):q.flight?p.speed+p.lift+p.gravity*(q.age+.018):120
   return ++own<=playerLimit&&size({x:q.vx,y:q.vy,z:q.vz})<=maximum+.001&&inMap(s,q)&&intact(s,q)
  }
  if(++thrownCount>24||Math.hypot(q.vx,q.vy,q.vz)>120||!thrown.has(q.item)||q.flight!=null||q.sheet!=null||q.origin!=null||
     !(xyz?xyz(q):inMap(s,q))||!Number.isInteger(q.bounces)||q.bounces<0||q.bounces>2)return false
  if(q.item==='guardGrenade')return q.owner==='guard'&&Number.isInteger(q.shooter)&&!!s.enemies[q.shooter]
  return q.owner==null||q.owner==='player'
 })
}
