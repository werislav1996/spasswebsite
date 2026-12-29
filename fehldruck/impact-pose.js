// Körperkoordinaten in Metern. +1 ist die eigene rechte Hand, im Rig die -X-Seite.
import {standlast56,umgriff56} from './haltung56.js'
import {versorgungsziel55} from './wundort54.js'
import {gangPose,gangTreffer} from './gang-gelenke.js'
import {duty} from './dienst.js'
import {wachbetrieb} from './trainingsart.js'
import {ausgleich53,reflex53,uebergang53} from './reaktion53.js'
import {brandPanik,brandrolle53} from './brand.js'
import {trefferdetail,gliedkontakt,endstueck52} from './impact-zonen.js'

export const glieder=['armL','armR','legL','legR']
export const zonen=['head','chest','abdomen',...glieder]
export const seite=z=>z?.endsWith('L')?-1:z?.endsWith('R')?1:0
export const langwaffe=id=>['mp','pump','double','carbine','lmg','lever','rifle'].includes(id)
export const regulaer=(s,e)=>s.armory===5&&wachbetrieb(s)&&!s.duel&&!s.rules?.includes('friedlich')&&
 e.kind!=='boss'&&!e.verschüttet&&!e.board&&!e.drillAbsent&&!!duty(e,s)
export const hatReserve=(e,s)=>e.impact?.sidearm??(regulaer(s,e)&&langwaffe(duty(e,s)?.id)&&!e.disarmed)
export const intakt=(e,z)=>(e.impact?.damage?.[z]||0)<100
export const haende=e=>Number(intakt(e,'armL'))+Number(intakt(e,'armR'))
export const gehfaehig=e=>intakt(e,'legR')&&intakt(e,'legL')
export const einsatzbereit=e=>gehfaehig(e)&&haende(e)>0
export const unten=e=>!!e.impact&&e.impact.posture!=='stand'
export const angeschlagen=(e,k)=>Math.max(e.impact?.damage?.[k+'L']||0,e.impact?.damage?.[k+'R']||0)>=40
const sat=n=>Math.min(1,Math.max(0,n))
const mix=(a,b,q)=>a+(b-a)*q
export const zwischen=(a,b,q)=>({x:mix(a.x,b.x,q),y:mix(a.y,b.y,q),z:mix(a.z,b.z,q)})
// Die Abwehr hebt den Ellbogen mit der Hand. Der bisherige Ellbogen
// legt die Beugeseite fest, damit die Hand beim Griff zum Kragen nicht
// vom Ärmel abhebt und der Arm bei wechselndem Ziel nicht umklappt.
function abwehren(s,b,ziel){
 const dx=ziel.x-s.x,dy=ziel.y-s.y,dz=ziel.z-s.z,n=Math.hypot(dx,dy,dz)
 if(n<.001)return [b,ziel]
 const x=dx/n,y=dy/n,z=dz/n,d=Math.min(n,.632)
 const a=(d*d+.322*.322-.315*.315)/(2*d)
 const abb=(b.x-s.x)*x+(b.y-s.y)*y+(b.z-s.z)*z
 const px=b.x-s.x-x*abb,py=b.y-s.y-y*abb,pz=b.z-s.z-z*abb
 const f=Math.sqrt(Math.max(0,.322*.322-a*a))/Math.max(.001,Math.hypot(px,py,pz))
 return [{x:s.x+x*a+px*f,y:s.y+y*a+py*f,z:s.z+z*a+pz*f},{x:s.x+x*d,y:s.y+y*d,z:s.z+z*d}]
}
// Das Abfangen ist länger als der erste 350-ms-Stoss. Auch eine Garbe
// verwendet genau eine Uhr. Die Kurve läuft im Fokus in Simulationszeit.
export function abfangen(w,t){
 if(!w?.last?.detail||!w.flinchUntil||w.last.load==='soft'||w.last.material==='shield')return 0
 const alter=t+.35-w.flinchUntil
 const u=sat(Math.min(alter/.16,(.61-alter)/.39))
 return u*u*(3-2*u)
}
export function entlasten52(e,t){
 if(!(e.haltenBis52>t)||!e.haltenZone52||e.burn||e.schreckBis>t||e.resigned||e.ko||
    e.versorgungSeit!=null||e.hilftBrand!=null||e.assisting!=null||e.rescuedBy!=null||
    e.reload>t||e.wind||e.aim||e.burstLeft||e.impact?.drawUntil>t||e.impact?.pistol&&haende(e)<2||unten(e))return 0
 const u=sat(Math.min((t-(e.hit??e.impact?.last?.at??t)-.45)/.25,(e.haltenBis52-t)/.25))
 return u*u*(3-2*u)
}
export function koerper(e,t=e.impact?.clock??0){
 const w=e.impact,hand=w?.hand||1,side=Math.cos(e.yaw),front=Math.sin(e.yaw)
 // Beim Verbinden und Ziehen sinkt die gleiche Körpermitte wie im Modell.
 const gezogen=e.rescuedBy!=null&&w?.posture==='ground',zug=gezogen?sat(1-(t-e.wasDragged)/.17)||0:0
 const tief=e.bodengriff||0
 const antwort=ausgleich53(e,t),reflex=reflex53(e,t)
 const {luft=0,benommen=0,hang=0,hinken=0,welle=0,knie:kippen=0,schulter=0,hand:los=0,deckung=0,bauch:falten=0,seite:seite53=1}=antwort||{}
 const rest=antwort?.folgen,stand=standlast56(e,t),wechsel=umgriff56(e,t)
 const {ohren=0,atem=0,bauch:krampf=0,neigung=0}=rest||{}
 const duck=.071*ohren+.236*reflex+.105*deckung+.052*Math.abs(welle)+(e.duck||0)+Math.max(.479*tief,e.rescuedBy!=null&&!gezogen?.335*.88:e.behandlung!=null?.335*.58:0)
 const rollen=w?.posture==='roll'&&gehfaehig(e),end=w?.rollUntil-t
 const fall=rollen?sat(Math.min(.85-end,end)/.245):w?.posture==='fall'?sat((t-w.fallAt)/.51):unten(e)?1:0
 const lage=w?.posture==='fall'&&w.last?.aktion==='run'&&w.last.zone?.startsWith('leg')?fall**2:fall
 const low=lage*lage*(3-2*lage),sink=Math.sin(fall*Math.PI)*.14,roll=w?.posture==='roll'?Math.sin(Math.PI*sat((w.rollUntil-t)/.85)):0
 // Armabwehr und Blick arbeiten in der gleichen Simulation wie die
 // Kapseln. Nach dem Aufflammen bleibt der Lauf bei leichten Bränden frei.
 const panik=brandPanik(e,t)&&w?.posture!=='crawl'&&w?.posture!=='roll'
 const alterBrand=panik?Math.max(0,t-(e.burn.since??t)):0
 const abwehr=panik?sat(alterBrand/.11)*(e.burn.stark===false?sat((.42-alterBrand)/.14):1):0
 const schlag=abwehr*(.5+.5*Math.sin(alterBrand*17))
 const run=Math.min(1,(e.walk||0)*.43),stride=Math.sin(e.phase||0)*run*(angeschlagen(e,'leg')?.53:1)
 const crawl=w?.posture==='crawl'?Math.sin(t*8)*.086:0
 // Schneller Impuls, langsames Abfangen. Die sichtbare Pose und die
 // Trefferkapseln benutzen exakt dieselbe Kurve.
 const alter=w?.flinchUntil>t?.35-(w.flinchUntil-t):.35
 const spitze=w?.last?.zone?.startsWith('leg')?.105:.059
 const stoss=sat(alter<spitze?alter/spitze:(.35-alter)/(.35-spitze))
 const flinch=stoss*stoss*(3-2*stoss)*(e.impactWeight||0)
 const h=w?.last,z=h?.detail,aktion=h?.aktion,betroffen=seite(h?.zone)
 const druck=abfangen(w,t)*Math.min(1,(e.impactWeight||0)*1.72)*(1-abwehr)
 const anlauf=aktion==='run'?druck:0,ducken=aktion==='cover'||aktion==='kneel'?druck:0
 const bauch=z==='abdomen'?druck:0,brust=z==='chest'||z==='vest'?druck:0,ruecken=z==='back'?druck:0
 const bein=h?.zone?.startsWith('leg'),fuss=z==='foot'?druck:0,knie=z==='knee'?druck:0
 const winkel=(e.impactYaw||0)-e.yaw
 const recoil=(antwort?.hub||0)+flinch*(z==='helmet'||z==='head'||z==='face'?.161:.125)
 const dx=(stand?.neigen||0)+(rest?.x||0)+.049*benommen*Math.sin(13*t)-hinken*.059*betroffen-.116*reflex*(e.vorbei53?.seite||1)+.087*welle+.123*seite53*kippen+recoil*Math.sin(winkel)-betroffen*(.093*fuss+.043*knie)
 const dz=(stand?.vor||0)+(rest?.z||0)+.084*krampf-.074*atem+.056*luft+.073*reflex-.086*deckung+.056*falten+recoil*Math.cos(winkel)+.14*bauch+.136*ruecken-.073*brust+.082*anlauf-.064*ducken
 const knick=Math.max(stand?.senken||0,rest?.knick||0,bein?flinch*.32:0,.21*knie+.094*ruecken+.078*fuss)+.13*ducken
 const down=.082*krampf+.048*atem+luft*(.051+.019*Math.sin(10*t))+.042*benommen+.039*hinken+.067*falten+.176*tief+.172*bauch+.064*ruecken+.033*brust+.038*anlauf,reach=w?.space??1
 function at(x,y,z,b,h,f){
  const u=mix(x,b,low),v=mix(z,f*reach,low)
  return {x:e.x+u*side+v*front,y:e.y+mix(y-Math.min(1,y)*knick,h,low)-sink,z:e.z+u*front-v*side}
 }
 const huefte=.59*(stand?.neigen||0)+.071*kippen*seite53+.039*welle
 const hip=at(huefte,.91-duck,0,0,.18,-.05)
 const chest=at(dx,1.265-duck-down,.018+dz+.291*tief,.09*roll,.316,.29)
 const head=at(dx+.041*abwehr*Math.sin(11*alterBrand),1.7-duck-down-.049*abwehr-.152*tief-.061*krampf-.042*ohren,.021+dz+.634*tief+.059*schlag+.086*bauch+.094*krampf,.13*roll,.419+.072*zug,.60+crawl)
 const eye=at(dx,1.56-duck-down-.12*tief-.061*krampf-.042*ohren,.035+dz+.592*tief+.086*bauch+.094*krampf,.13*roll,.421+.072*zug,.72+crawl)
 const holster=at(.23,.87-duck,.02,.23,.20,-.08)
 const p={hip,chest,head,eye,holster,abdomen:zwischen(hip,chest,.30),low}
 const draw=sat(((w?.drawUntil||0)-t)/.56),laden=w?.reloadUntil??e.reload
 const reload=laden>t?Math.max(.28,Math.sin(Math.PI*sat((laden-t)/1.73))):0
 const halten=entlasten52(e,t)*(1-wechsel),zielseite=halten?seite(e.haltenZone52):0
 const frei=halten&&haende(e)===1?(intakt(e,'armL')?-1:1):-zielseite||-hand
 const pflege=e.versorgungSeit!=null?versorgungsziel55(e,t):null
 const senken=.104*wechsel+.084*atem+.066*krampf+druck*(aktion==='reload'?.215:aktion==='aim'?.183:aktion==='cover'?.102:.056)
 const raise=e.wind>0||e.aim||w?.pistol?1:sat(e.raise||0)
 const grip=zwischen(at(.143*hand,1.12+.19*raise-duck-down-.26*reload-senken,.34+dz,.238*hand,.312-.09*reload,.76),holster,draw)
 for(const i of [-1,1]){
  const k=i<0?'L':'R',support=i!==hand,disabled=!intakt(e,'arm'+k),limp=!intakt(e,'leg'+k)
  const armLast=rest?.last['arm'+k]||0,beinLast=rest?.last['leg'+k]||0
  const getroffen=w?.last?.zone==='arm'+k
  const reaktion=getroffen?Math.max(flinch,druck*(z==='shoulder'?1.45:.66)):0
  const last=(w?.damage?.['arm'+k]||0)>=40
  const fassen=last&&!disabled?Math.max(reaktion,.09+.063*Math.sin(11*t)):0
  const shoulder=at(.222*i+dx,1.373-duck-down-.065*armLast-.048*neigung*i-.1*reaktion-.048*schulter*i*seite53,.022+dz-.087*neigung*i-.09*reaktion-.105*schulter*i*seite53+.364*tief,.229*i,.325+i*.125*roll,.345)
  let elbow=disabled?at(.246*i,1.047-duck,.038,.253*i,.139,.134):
   at((.322+.12*reaktion)*i+dx,1.094-duck-down-.14*fassen,.146+dz-.17*fassen,.365*i,.142,.45+i*crawl)
  let palm=support?at(.052*i,1.15+.136*raise-duck-down,.51,.133*i,.283,.747):grip
  if(fassen)palm=zwischen(palm,at(.21*i,1.015-duck,.23,.286*i,.14,.45),Math.min(1,fassen*1.7))
  if(support&&reload)palm=zwischen(palm,{...grip,y:grip.y-.108},reload)
  if(disabled||w?.posture==='roll'||w?.posture==='crawl'||e.rescuedBy!=null||support&&(w?.pistol&&!reload||w?.drawUntil>t))
   palm=at(.272*i,.835-duck,.083,.262*i,.108,disabled?-.087:.5-i*crawl)
  if(!disabled&&!abwehr){
   let ziel,gewicht=druck
   // Vorrang haben eine laufende Hilfeleistung und die Reflexe der KI.
   if(tief){
    ziel=at(.152*i,.245,.397,.152*i,.161,.251)
    gewicht=tief
   }else if(gezogen){
    ziel=at(.23*i,1,.08,.286*i,.183+.144*zug,.375-.54*zug)
    gewicht=1
   }else if(e.hilftBrand!=null){
    const schlag=Math.sin(16*t+i*1.52)
    ziel=at(.135*i,1.14+.204*schlag-duck,.57+.095*schlag,.232*i,.37,.66)
    gewicht=1
   }else if(e.versorgungSeit!=null){
    const zone=pflege?.zone||h?.zone||'chest',seiteZiel=seite(zone)
    const arm=zone.startsWith('arm'),tief=zone.startsWith('leg')
    if(haende(e)===1||i===(arm?-seiteZiel:seiteZiel||-hand)){
     const wickeln=(t-e.versorgungSeit)*11
     ziel=at(.044*Math.sin(wickeln)+(arm?.255:.139)*seiteZiel,
      (arm?1.18:tief?.766:zone==='abdomen'?1.004:zone==='head'?1.62:1.276)-duck+.039*Math.cos(wickeln),
      arm?.13:.22,.19*seiteZiel,.36,tief?.12:.45)
     gewicht=sat((t-e.versorgungSeit)/.125)
    }
   }else if(ohren&&!low&&!draw&&!e.wind&&!e.aim){
    ziel=at(.19*i+dx,1.652-duck-down-.042*ohren,.033+dz,0,0,0)
    gewicht=ohren
   }else if(reflex&&support){
    ziel=at(i*.147+dx,1.63-duck,.129,.166*i,.45,.51)
    gewicht=reflex
   }else if(e.schreckBis>t){
    ziel=at(.184*i,1.639-duck,.047,.166*i,.45,.51)
    gewicht=sat((e.schreckBis-t)/.15)
   }else if(wechsel){
    // Beide Hände treffen sich vor der Brust, bevor die Waffe die
    // Seite wechselt. Der Mündungspunkt bleibt dadurch stetig.
    ziel=at(dx,1.113-duck-down,.313+dz,0,0,0)
    gewicht=wechsel
   }else if(support&&reload&&h?.lader53&&t-h.at<.78){
    const griff=sat((t-h.at-.16)/.22)*sat((.78-t+h.at)/.32)
    ziel=at(.186*i,.871-duck,.084,0,0,0)
    gewicht=griff*griff*(3-2*griff)
   }else if(support&&stand?.stutz&&!e.wind&&!e.aim&&!draw&&!reload&&(!halten||frei!==i)){
    ziel=at(.143*i+huefte,.741-duck,.228+.14*knick,0,0,0)
    gewicht=stand.stutz
   }else if(halten&&frei===i){
    const zone=e.haltenZone52,arm=zone.startsWith('arm'),bein=zone.startsWith('leg')
    const oben=zone==='head',hoch=oben?1.574:arm?1.217:bein?.802:zone==='abdomen'?.982:1.265
    const atem=Math.sin(t*6.7)*.012
    ziel=at(zielseite*(arm?.239:.126)+i*.037,hoch-duck+atem,arm?.134:.198+atem,0,0,0)
    gewicht=halten
   }else if(!draw&&!low&&!reload&&armLast>.02&&!e.wind&&!e.aim){
    ziel=at(i*.276+dx,.867-duck,.121+dz,0,0,0)
    gewicht=armLast*(support?.88:.53)
   }else if(!draw&&!low&&!reload&&support&&krampf>.09&&druck<.35){
    ziel=at(.018*i+dx,1.014-duck-.25*down,.187+dz,0,0,0)
    gewicht=krampf
   }else if(!draw&&!low&&!reload&&(luft||benommen)&&support&&druck<.3){
    ziel=at(i*.081+dx,benommen?1.56-duck:1.298-duck-down,.228+dz,0,0,0)
    gewicht=Math.max(benommen,luft)
   }else if(getroffen&&hang&&!draw&&!low&&!reload&&druck<.3){
    ziel=at(i*.238,.90-duck,.19,0,0,0)
    gewicht=hang*(support?1:.68)
   }else if(druck&&!draw&&!low){
    if(getroffen&&z==='hand'){
     ziel=at(i*.37,1.075-duck+.328*los,.255,0,0,0)
     gewicht=Math.max(druck,los)
    }else if(getroffen)ziel=z==='forearm'?at(.046*i,1.14-duck,.2,0,0,0):
     at(.246*i,(z==='shoulder'?.858:.967)-duck,.164,0,0,0)
    else if(support&&(bauch||brust))ziel=at(.029*i,(bauch?1:1.27)-duck-down,.183+dz,0,0,0)
    else if(aktion==='reload'&&support)ziel=at(.31*i,1.076-duck,.28,0,0,0)
    else if(deckung&&support)ziel=at(.359*i,1.01-duck,.512,0,0,0)
    else if(kippen&&support)ziel=at(.431*seite53,.779-duck,.28,0,0,0)
    else if(bein||ruecken)ziel=at(.495*i,1.155-duck-knick,.261+.165*anlauf,0,0,0)
    else if(senken)ziel=at(.167*i,1.12-duck-down,.332,0,0,0)
   }
   if(ziel&&gewicht){
    const [bogen,zielhand]=abwehren(shoulder,elbow,zwischen(palm,ziel,gewicht))
    palm=zielhand
    elbow=zwischen(elbow,bogen,gewicht)
   }
  }
  if(abwehr&&!disabled){
   const ziel=e.burn.anchor||'chest',heiss=ziel==='head',tief=ziel.startsWith('leg')||ziel==='abdomen'
   // Der freie Arm schlägt zur brennenden Stelle. Die Waffenhand
   // weicht seitlich aus, damit der Lauf die Bewegung nicht kreuzt.
   const aus=at(i*.374,1.08-duck+.073*Math.sin(13*alterBrand),.281,.318*i,.21,.46)
   const klopfen=at(.13*seite(ziel)+i*.143*schlag,
    (heiss?1.51:tief?.937:1.21)+.20*schlag-duck,.272+.17*schlag,.205*i,.26,.48)
   let zielpunkt=support||haende(e)===1?klopfen:aus
   // Die Tasche sitzt links am Gurt. Bei einem starken Brand greift die
   // intakte Hand zuerst dorthin und schleudert sie bei 250 ms zur Seite.
   if(e.burn.stark&&e.burn.id&&alterBrand<.46&&i===(intakt(e,'armL')?-1:1)){
    const wurf=sat((alterBrand-.25)/.105)
    const griff=at(-.142-.394*wurf,.91-duck+.376*wurf,.05+.181*wurf,-.173,.187,.014)
    zielpunkt=zwischen(zielpunkt,griff,sat((.46-alterBrand)/.105))
   }
   const [bogen,zielhand]=abwehren(shoulder,elbow,zwischen(palm,zielpunkt,abwehr))
   palm=zielhand
   elbow=zwischen(elbow,bogen,abwehr)
  }
  p['shoulder'+k]=shoulder;p['hand'+k]=palm;p['arm'+k]=elbow
  p['thigh'+k]=at(.131*i+huefte,.868-duck,0,.137*i,.174,-.08)
  const treffer=bein&&i===betroffen?druck:0
  // Das getroffene Bein entlasten. Bei einem Rückentreffer fängt nur
  // ein Fuss den Oberkörper ab, der andere bleibt am Boden verankert.
  const heben=z==='thigh'?.101*treffer:0,stolpern=z==='shin'?.138*treffer:0
  const lastSchritt=stand?.[k]||0
  const schonen=Math.max(i===betroffen?hinken:0,beinLast*.78,.49*lastSchritt*run)
  const schritt=-.129*treffer-.133*i*schonen*stride-stolpern+(i===(e.direction||1)?.15*ruecken:0)+i*.09*anlauf
  p['leg'+k]=at(.142*i+.136*kippen*seite53,.49-.43*duck+heben-.102*kippen*(i===seite53?1:0),.042+.11*lastSchritt*(stand?.stutz||0)+.135*beinLast+.147*i*welle+.134*i*stride+duck+.094*treffer+.14*knick,.203*i,limp?.12:.19,-.445+i*crawl)
  p['foot'+k]=at(.148*i+.065*welle,.106+.071*schonen+.039*schonen*Math.sin(11*t)+Math.max(0,.123*welle*i)+Math.max(0,.082*i*stride)+treffer*(fuss?.193:.044)+heben,.259*i*stride+schritt+.231*welle*i,.235*i,.1,-.827+i*crawl)
 }
 const gang=gangPose(e)
 if(gang)gangTreffer(p,e,gang)
 const palm=p[hand===1?'handR':'handL'],offset=w?.pistol?.238:.46
 const pitch=(w?.pitch||0)-.84*ohren-.279*(rest?.last[hand===1?'armR':'armL']||0)+.56*los*(hand===seite53?1:0)-.51*schulter-.22*hang-.15*luft-.41*reflex-senken*1.7-halten*(frei===hand?1.1:.25)
 p.muzzle={x:palm.x+offset*front*Math.cos(pitch),y:palm.y+.042+offset*Math.sin(pitch),z:palm.z-offset*side*Math.cos(pitch)}
 if(e.nachlauf53)uebergang53(e,p,t)
 if(w?.posture==='roll')brandrolle53(e,p,t)
 return p
}
export function sicht(e){
 return koerper(e).eye
}
export function grob(zone,at,e,p){
 if(zone==='head')return 'head'
 if(p&&zone?.startsWith('arm'))return gliedkontakt(p,zone,at).detail==='shoulder'?'shoulder':'arm'
 if(zone?.startsWith('arm'))return !unten(e)&&at.y-e.y+(e.duck||0)>=1.28?'shoulder':'arm'
 return zone?.startsWith('leg')?'leg':'torso'
}
export function ort(e,at){
 if(unten(e)){
  const p=koerper(e),d=k=>Math.hypot(at.x-p[k].x,at.y-p[k].y,at.z-p[k].z)
  return zonen.filter(k=>!e.impact.missing[k]||e.impact.schnitt52?.[k]).sort((a,b)=>d(a)-d(b))[0]
 }
 const h=at.y-e.y+(e.duck||0),x=(at.x-e.x)*Math.cos(e.yaw)+(at.z-e.z)*Math.sin(e.yaw),k=x<0?'L':'R'
 return h>1.48?'head':h<.77?'leg'+k:Math.abs(x)>(h>=1.28?.191:.235)?'arm'+k:h<1.12?'abdomen':'chest'
}

// Eintritt in eine Kapsel, auch wenn der relative Strahl durch die Bewegung
// des Ziels keine Einheitslänge mehr hat. Endkappen einzeln testen.
export function kapsel(a,b,r,start,v,limit){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,k=x*x+y*y+z*z
 const X=start.x-a.x,Y=start.y-a.y,Z=start.z-a.z
 const vv=v.x*v.x+v.y*v.y+v.z*v.z,uv=x*v.x+y*v.y+z*v.z,ux=x*X+y*Y+z*Z
 const vx=v.x*X+v.y*Y+v.z*Z,xx=X*X+Y*Y+Z*Z-r*r
 let d=limit,grade=0
 function root(A,B,C,cap){
  if(A<1e-12)return
  const det=B*B-A*C
  if(det<0||B>0&&C>0)return
  const t=Math.max(0,(-B-Math.sqrt(det))/A)
  if(t>=d||!cap&&(ux+t*uv<0||ux+t*uv>k))return
  d=t;grade=Math.min(1,Math.sqrt(det/A)/r)
 }
 if(k>1e-8)root(vv-uv*uv/k,vx-uv*ux/k,xx-ux*ux/k,false)
 root(vv,vx,xx,true)
 root(vv,vx-uv,xx+k-2*ux,true)
 return d<limit?{d,grade}:null
}
export function schnitt(e,t,start,v,limit,alt){
 const a=alt||e,x=a.x-start.x,y=a.y+.88-start.y,z=a.z-start.z
 const u=Math.max(0,Math.min(limit,(x*v.x+y*v.y+z*v.z)/(v.x*v.x+v.y*v.y+v.z*v.z||1)))
 if((x-u*v.x)**2+(y-u*v.y)**2+(z-u*v.z)**2>2.7)return null
 const p=koerper(alt?{...e,...alt}:e,alt?.t??t)
 let result=null
 function test(zone,one,two,r){
  const hit=kapsel(one,two,r,start,v,limit)
  if(!hit)return
  limit=hit.d;result={...hit,zone,posture:e.impact?.posture||((e.duck||0)>.1?'kneel':e.walk?'run':'stand')}
 }
 volumen(p,test,e.impact)
 if(result){
  const d=result.d,q={x:start.x+d*v.x,y:start.y+d*v.y,z:start.z+d*v.z}
  result.detail=trefferdetail(e,p,result.zone,q,v,null,t)
 }
 return result
}

// Umgekehrter Strahl durch genau dieselbe Zone in der Pose bei Eintritt.
// Ein Durchschuss von Glas oder Holz vor dem Treffer zählt hier nicht.
export function austritt(p,zone,at,v,w){
 const start={x:at.x+v.x,y:at.y+v.y,z:at.z+v.z},rück={x:-v.x,y:-v.y,z:-v.z}
 let d=.945
 volumen(p,(k,a,b,r)=>{
  if(k!==zone)return
  const hit=kapsel(a,b,r,start,rück,d)
  if(hit)d=hit.d
 },w)
 if(d<.945&&d>0)return {x:start.x-v.x*d,y:start.y-v.y*d,z:start.z-v.z*d}
}
export function volumen(p,test,w){
 const h=p.head
 if(!w?.missing?.head)test('head',{...h,y:h.y-.012},{...h,y:h.y+.016},.205)
 test('chest',p.chest,zwischen(p.chest,p.head,.08),.192)
 test('abdomen',p.hip,zwischen(p.hip,p.chest,.55),.185)
 function glied(zone,a,b,r,d){
  const teil=w?.schnitt52?.[zone]
  if(w?.missing?.[zone]&&!teil)return
  test(zone,a,p[zone],r)
  // Die Endkappe gehört zum verbleibenden Ärmel bzw. Hosenbein.
  // Ohne Hand/Fuss endet der Zylinder kurz vor dem letzten Gelenk.
  if(!teil)test(zone,p[zone],b,d)
  else if(endstueck52(teil))test(zone,p[zone],zwischen(p[zone],b,.63),d)
 }
 for(const k of ['L','R']){
  glied('arm'+k,p['shoulder'+k],p['hand'+k],.101,.083)
  glied('leg'+k,p['thigh'+k],p['foot'+k],.123,.11)
 }
}
