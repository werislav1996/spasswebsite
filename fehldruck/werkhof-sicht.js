import {angle,clamp,clear,dist,eyes,face,len} from './space.js'
import {hoerfaktor55} from './nachwirkung55.js'
import {sightFactor} from './wirkung.js'
import {freieSicht} from './dienst-sicht.js'
import {wetterlage} from './werkhof-wetter82.js'
import {werkhof,hqEtagen,hqHoehe} from './werkhof-plan.js'

const masten=werkhof.bruch.filter(b=>b.art==='mast')
const lampen=werkhof.bruch.filter(b=>b.art==='leuchte')
function beleuchtet(s,ausfall){
 const p=eyes(s.p)
 if(s.beacon?.until>s.t&&len(s.beacon,p)<9.4&&clear(s,p,s.beacon,.11))return true
 if(s.muzzleFlash?.until>s.t&&dist(s.muzzleFlash,p)<1.65)return true
 if(ausfall)return false
 // Dieselben vier Lichtkreise und zwei getrennten Lampen je Etage
 // wie im Hofbild. Defekte auf der anderen Etage bleiben wirkungslos.
 const an=b=>!s.damage[b.damageId]?.level
 if(Math.abs(p.x)<8&&Math.abs(p.z-7)<6&&p.y<hqHoehe){
  const stock=hqEtagen.findLastIndex(y=>y<=p.y)
  return lampen.some(b=>an(b)&&(b.x<0)===(p.x<0)&&b.y>=hqEtagen[stock]&&b.y<hqEtagen[stock+1])
 }
 return p.y<8&&masten.some(b=>an(b)&&dist(b,p)<13)
}

export function sichtweite83(h,e,basis,t=Infinity,s){
 if(e.marke85>t)return basis+10
 // Der Restlichtverstärker behält seine Sonderregel bei Nebel und
 // Stromausfall. Rauch, Gas und Blendung wirken auch bei der Nachtwache.
 if(e.typ==='nachtsicht'||e.typ==='luftjaeger')return basis
 const w=wetterlage(h)
 const nacht=w.nacht&&s&&beleuchtet(s,w.ausfall)?0:w.nacht
 // Ein Fahrzeug hat bei klarem Tag keine zusätzliche Distanzgrenze.
 // Bei voller Dunkelheit oder Dunst reicht seine Optik bis 45 m.
 const truebung=Math.max(nacht,w.dunst)
 const grenze=w.himmel==='Nebelwand'?18:truebung?45/truebung:Infinity
 return Math.min(grenze,basis*(1-.32*nacht)*(1-.18*Math.min(1,w.dunst)))
}

export function hofSicht(s,e,von,nach,basis,glas=true){
 // Die Besatzung hat einen drehbaren Turm. Fusstrupps müssen sich
 // zunächst zum Ziel wenden, auch vor dem Aufstellen einer Spezialwaffe.
 if(!e.box&&Math.abs(angle(face(e,nach)-e.yaw))>1.4)return false
 const d=len(von,nach)
 if(d>basis+(e.marke85>s.t?10:0))return false
 const faktor=e.box?1:sightFactor(s,e)
 return faktor>.08&&d<=sichtweite83(s.hof,e,basis,s.t,s)*faktor&&
  freieSicht(s,von,nach,glas,e.box?e.id:null)
}

// Eine Schallquelle ist ein einzelner Ort. Auch beim Weitersprinten
// verrät sie weder die neue Spielerposition noch eine freie Schussbahn.
export function hofGeraeusch(s,ort,radius,leise,art,schuetze,aktiv){
 if(!(radius>0))return
 const t=s.t,quelle=ort===s.p?eyes(ort):ort
 for(const e of s.enemies){
  if(e.id===schuetze||!aktiv(s,e)||e.auftrag||e.hang83||e.stun>t||e.burn||e.wind||e.salven83||e.visible)continue
  const d=dist(e,quelle),weit=radius*hoerfaktor55(e,t,leise)
  if(d<.1||d>weit)continue
  const ohr=eyes(e),hoehe=Math.abs(quelle.y-ohr.y)
  if(hoehe>5.6||Math.hypot(d,hoehe)>weit)continue
  if(!clear(s,ohr,quelle,.3,true)&&(hoehe>2.1||d>weit*.48))continue
  // Eine ganze Salve oder Schrittfolge darf keinen Trupp festhalten.
  if(t<e.horchpause&&(!e.geraeusch?.leise||leise))continue
  e.geraeusch={x:quelle.x,z:quelle.z,bis:t+.85,leise,art}
  e.horchpause=t+1.5
 }
}

export function horchen(s,e,dt){
 const q=e.geraeusch
 if(!q)return false
 if(e.auftrag||s.t>=q.bis){delete e.geraeusch;return false}
 const d=angle(face(e,q)-e.yaw)
 e.yaw+=clamp(d,-5*dt,5*dt)
 e.walk=0;e.sichtung=0
 if(Math.abs(d)<.08)delete e.geraeusch
 return true
}
