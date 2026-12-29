// Sonderwege und Unterstützung in der laufenden Welle. Alle Manöver
// beginnen auf der bestehenden Spur, auch nach Abbruch oder Gegenfeuer.
import {angle,clamp,dist,face,move,clear,eyes,stand,sound} from './space.js'
import {floorAt} from './layout.js'
import {startAid} from './dienst-hilfe.js'
import {einsatzbereit,gehfaehig} from './impact-pose.js'
import {feldposten} from './dienst.js'
import {aktiv} from './schwer.js'
import {freieSicht} from './dienst-sicht.js'
import {hofSicht,horchen} from './werkhof-sicht.js'
import {hqEtagen,aggregat} from './werkhof-plan.js'
import {aktiv85} from './werkhof-posten85.js'
import {hausroute} from './werkhof-wege81.js'

const z=12.17
const lebend=e=>e.hp>0&&!e.escaped&&!e.resigned&&!e.ko&&!e.abgerechnet
function melden(s,text,dauer){
 const h=s.hof
 h.meldung=text;h.warnBis=h.zeit+dauer
}
// Schmale Seitenfenster mit massiver Brüstung. Die Füße müssen beim
// Durchstieg über der Kante liegen, der Oberkörper unter dem Sturz.
function offen(s,a,hoehe){
 const hoch=hoehe?5.24:.86
 if(!stand(s,6.5*a,hoehe,z,.36,1.8)||!stand(s,9.15*a,0,z,.36,1.8))return false
 // Deckungen haben eigene Kollisionskästen ausserhalb des Gebäudegitters.
 if(s.hof.deckung83?.some(q=>q.back<z+.4&&q.front>z-.4&&(
   q.low<hoehe+1.8&&q.high>hoehe&&q.left<7.82*a+1.72&&q.right>7.82*a-1.72||
   q.low<hoehe+1.8&&q.high>0&&q.left<9.15*a+.48&&q.right>9.15*a-.48)))return false
 for(let i=0;i<=11;i++)if(!stand(s,a*(6.5+i*.25),hoch,z,.34,1.31))return false
 return true
}
function besetzt(s,e,a){
 return s.enemies.some(q=>q!==e&&lebend(q)&&(q.anlauf84?.a===a||q.hang83?.einstieg84&&q.hang83.a===a))
}
// Eine faltbare Sturmrampe braucht vor dem Fenster gut sechs Meter.
// Nur eine lichte Gasse ohne Hindernisse eignet sich zum Ausklappen.
function frei86(s,a){
 for(let i=0;i<=12;i++){
  const u=i/12
  if(!stand(s,a*(14.8-5.65*u),0,z,.46,1.8)||
     !stand(s,a*(14.8-5.65*u),5.24*u,z,.46,1.6))return false
 }
 return true
}
export function fensterweg84(s,e,weg,emit){
 if(!e.leiter84||e.shield||e.anlauf84||e.haus||e.dach||e.kind==='boss'||e.impact?.posture==='ground')return false
 const a=Math.sign(weg.at(-1)[0])
 if(!a||besetzt(s,e,a))return false
 // Ein bereits eingeschlagenes Fenster spart das Aufstellen der Leiter.
 // Intaktes Glas und geschlossene Panzerläden nicht durchqueren.
 const glas=s.damage['hof-glas-'+8*a+'_10.925']
 const y=glas?.level&&offen(s,a,0)?0:hqEtagen[1]
 if(!offen(s,a,y))return false
 e.leiter84=false
 const rampe86=!!y&&s.hof.welle>=32&&['pionier','breach','sprenger'].includes(e.typ)&&frei86(s,a)
 e.anlauf84={a,y,rampe86,route:[[12*a,z],[(rampe86?14.8:9.15)*a,z]],ab:s.t}
 const art=rampe86?'Sturmrampe':y?'Leiter · 1. OG':'Fenster · EG'
 melden(s,art+' · '+(a<0?'West':'Ost'),2.4)
 sound(emit,'hofVormarsch',e)
 return true
}
export function einstieg84(s,e,emit){
 const p=e.anlauf84
 if(!p)return false
 const {a,y,rampe86}=p
 if(e.etappe<1||Math.hypot(e.x-a*(rampe86?14.8:9.15),e.z-z)>.46){
  if(s.t-p.ab>13||e.etappe>=p.route.length){
   // Bei einer Umleitung fallen wir auf die nächste echte Tür zurück.
   e.umweg=[[12*a,7],[6*a,7]];e.etappe=0;e.route=[];e.neu=0
   delete e.anlauf84
  }
  return false
 }
 delete e.anlauf84
 if(!offen(s,a,y)||Math.abs(e.y)>.12||rampe86&&!frei86(s,a)){
  e.umweg=[[12*a,7],[6*a,7]];e.etappe=0;e.route=[];e.neu=0
  return false
 }
 e.hang83={einstieg84:true,a,rampe86,x:e.x,z:e.z,y,start:s.t,dauer:y?4.7:1.55}
 e.wind=e.walk=e.sabotage=0;e.visible=false
 e.yaw=-Math.PI/2*a
 delete e.gang
 sound(emit,rampe86?'hofRampe86':y?'hofLeiter':'metal',e)
 return true
}
const glatt=u=>clamp(u)**2*(3-2*clamp(u))
export function klettern84(s,e,dt){
 const b=e.hang83,{a,y,start,dauer}=b,u=clamp((s.t-start)/dauer)
 const anheben=y?.18:0,stieg=y?.75:.36
 // Der Angriff lässt sich bis zum Übersteigen unterbrechen. Nach dem
 // Kippen über die Brüstung fällt die Figur auf die jeweilige Seite.
 const ein=glatt((u-stieg)/(1-stieg)*1.45)
 const geschlossen=!y&&s.hof.quartier84?.tore?.[a<0?'west':'ost']>0
 if(!b.fall&&(geschlossen||!lebend(e)||e.burn||e.stun>s.t||e.push>.01||e.impact?.posture==='ground')){
  b.fall=true;b.innen=Math.abs(e.x)<8
 }
 if(b.fall){
  e.vy=0
  const ziel=b.innen?y:0
  b.v=(b.v||0)+9.81*dt
  e.y=Math.max(ziel,e.y-b.v*dt)
  const raus=b.innen?6.5:b.rampe86?Math.abs(e.x):9.15
  e.x+=clamp(raus*a-e.x,-3*dt,3*dt)
  if(e.y>ziel||Math.abs(e.x-a*raus)>.05)return
 }else{
  const v=clamp((u-anheben)/(stieg-anheben)),ab=glatt((u-stieg)/(1-stieg)*2.6-1.6)
  e.x=b.x+(a*6.5-b.x)*ein;e.z=b.z+(z-b.z)*glatt(u*5)
  if(b.rampe86){
   const x=b.x+(9.15*a-b.x)*v
   e.x=x+(a*6.5-x)*ein
  }
  e.y=(y?5.24:.86)*v-(y?.98:.86)*ab
  e.vy=e.walk=0
  if(u<1)return
 }
 e.vy=0;delete e.fallFrom;delete e.hang83;delete e.gang
 e.probe=s.t+3;e.neu=0;e.etappe=0;e.route=[];e.fest=0
 if(b.fall&&!b.innen){
  e.umweg=[[12*a,7],[6*a,7]]
  return
 }
 delete e.umweg
 e.haus=hausroute({...e,dach:!!y,front:a<0?'West':'Ost'},[[6.5*a,z,y]],s.hof)
}

// Die Sicherung wartet einmal kurz vor dem Eindringen und gibt dem
// Partner das Zeichen, wenn beide im Innenhof angekommen sind.
function sammeln(s,e,emit){
 if(e.trupp84==null||e.freigabe84||e.haus||e.dach||e.anlauf84||e.y>.15||!e.auftrag)return false
 if(e.sammeln84!=null){
  if(s.t>=e.sammeln84){e.freigabe84=true;return false}
  e.walk=e.wind=0
  return true
 }
 if(s.t<(e.funk84||0)||dist(e,aggregat)>24)return false
 e.funk84=s.t+.25
 const partner=s.enemies.find(q=>q!==e&&lebend(q)&&q.trupp84===e.trupp84&&!q.freigabe84&&q.front===e.front&&
   !q.haus&&!q.dach&&!q.hang83&&!q.anlauf84&&!q.burn&&q.stun<=s.t&&einsatzbereit(q)&&
   q.assisting==null&&q.rescuedBy==null&&Math.abs(e.y-q.y)<.25&&dist(e,q)<9)
 if(!partner)return false
 const h=s.hof
 e.signalAt=s.t;e.sammeln84=s.t+.57
 partner.freigabe84=true
 if(!partner.shield&&partner.kind==='guard'&&!partner.auftrag){
  partner.deckt84=s.t+2.3
  partner.sicherung84={x:e.x,z:e.z}
 }
 if(!(h.funk84>h.zeit)){
  h.funk84=h.zeit+6
  melden(s,'Zangenangriff · '+e.front,1.55)
  sound(emit,'hofVormarsch',e)
 }
 e.walk=e.wind=0
 return true
}
export function abstandTempo(s,e,a,tempo){
 // Auf schmalen Podesten und in Türrahmen hintereinander abbiegen.
 // Nur die eigene Spur zählt, ein anderer Stock bleibt unabhängig.
 const dx=Math.sin(a),dz=-Math.cos(a)
 for(const q of s.enemies){
  if(q===e||Math.abs(e.y-q.y)>.56||Math.abs(e.x-q.x)>1.55||Math.abs(e.z-q.z)>1.55||
    !aktiv(s,q)||!gehfaehig(q))continue
  const x=q.x-e.x,z=q.z-e.z,vor=x*dx+z*dz,quer=Math.abs(x*dz-z*dx)
  if(vor<=0||vor>1.42||quer>=.80)continue
  if(Math.cos(a-(q.travelYaw??q.yaw))<.4&&e.generation<q.generation)continue
  // Ein stehender Posten darf keinen dauerhaften Stau erzeugen.
  if(q.walk<.1&&e.fest)continue
  // In einer Kurve die Bremse mit wachsendem Seitenabstand lösen.
  // Ein einzelner Takt an der Spurgrenze darf keinen Vollhalt auslösen.
  const frei=Math.max(0,Math.hypot(vor,quer)-.77)
  const vorbei=clamp((quer-.34)/.46)
  tempo=Math.min(tempo,frei*(e.haus?4:10)+tempo*vorbei*vorbei)
 }
 return tempo
}
function siehtSpieler(s,e){
 return hofSicht(s,e,eyes(e),eyes(s.p),feldposten[e.profil]?.range||29)
}
function bewegen(s,e,q,dt,tempo,rueckwaerts=false){
 const a=face(e,q)
 const ziel=rueckwaerts?face(e,q.blick):a
 e.yaw+=clamp(angle(ziel-e.yaw),-dt*5,dt*5)
 const x=e.x,z=e.z
 const schritt=Math.min(dist(e,q),abstandTempo(s,e,a,tempo)*dt)
 move(s,e,Math.sin(a)*schritt,-Math.cos(a)*schritt,.33)
 e.walk=dt?Math.hypot(e.x-x,e.z-z)/dt:0
 if(e.walk>.1)e.travelYaw=a
 e.wind=e.sabotage=0;e.visible=false
 return true
}
export const elektronik84=new Set(['generator','flak','sensor','kamera','melder','licht','wache','granat',
 'turm','flamme','rakete','zaun','reparatur','foerderer','koeder','flutlicht','schrot','praezision','minigun','moerser','abfang','radar','werkstatt','bunker',
 'zwilling','kanone','salve','panzerabwehr','ciws','flickdrohne','kurier','stoerer','rauch','mobil','fern','kommando'])
function angriffAufPosten(s,e,dt){
 const h=s.hof
 if(!e.ziel84&&s.t>=(e.suche84||0)){
  e.suche84=s.t+.45
  let d=9
  for(const b of h.versorgung.bauten){
   if(!elektronik84.has(b.art)||!aktiv85(h,b)||b.rest<=0||b.ausBis83>h.zeit||Math.abs(b.y-e.y)>.25)continue
   const r=dist(b,e)
   if(r>=d||!freieSicht(s,eyes(e),{x:b.x,y:b.y+.8,z:b.z},false,null,.36))continue
   e.ziel84=b;d=r
  }
  if(e.ziel84)e.zugriff84=s.t+2.6
 }
 const b=e.ziel84
 if(!b)return false
 if(!b.rest||!aktiv85(h,b)||!h.versorgung.bauten.includes(b)||b.ausBis83>h.zeit||s.t>e.zugriff84||Math.abs(b.y-e.y)>.4){
  e.suche84=s.t+4;delete e.ziel84
  return false
 }
 if(dist(e,b)<4.45)return false // Den eigentlichen Eingriff übernimmt die bestehende Technikeraktion.
 return bewegen(s,e,b,dt,2.28)
}
function rueckzug(s,e,dt,emit){
 if(e.rueck84){
  if(s.t>=e.rueck84.bis||dist(e,e.rueck84)<.28){
   delete e.rueck84;e.neu=0;e.route=[];e.probe=s.t+3
   return false
  }
  return bewegen(s,e,e.rueck84,dt,1.7,true)
 }
 if(e.zurueck84||e.haus||e.dach||e.anlauf84||e.y!==0||e.kind!=='guard'||e.hp>.37*e.max83||
    e.impact?.posture==='ground'||e.assisting!=null||e.rescuedBy!=null)return false
 // Nur die letzte wahrgenommene Richtung merken. Ein verdeckter
 // Seitenwechsel darf weder Rückweg noch Blick der Wache verraten.
 const sicht=siehtSpieler(s,e)
 if(sicht&&dist(e,s.p)<5)return false
 const quelle=sicht?s.p:e.geraeusch?.bis>s.t?e.geraeusch:e.lastEdge||aggregat
 const blick={x:quelle.x,z:quelle.z}
 e.zurueck84=true
 // Rückwärts zu einer nahen Sicherung, sonst aus dem Sichtfeld des
 // Angreifers heraus. Nur ein kurzer Rückzug je Gegner, keine Endlosschleife.
 const partner=s.enemies.find(b=>b!==e&&lebend(b)&&b.front===e.front&&Math.abs(e.y-b.y)<.2&&
  dist(e,b)<5.4&&dist(e,b)>1.3&&dist(b,blick)>dist(e,blick)&&freieSicht(s,eyes(e),eyes(b)))
 const winkel=partner?face(e,partner):face(blick,e)
 for(const d of [0,.6,-.6]){
  const r=partner?Math.min(3,dist(partner,e)-.8):3
  const q={x:e.x+r*Math.sin(winkel+d),z:e.z-r*Math.cos(winkel+d),y:0,bis:s.t+2.1,blick}
  if(!stand(s,q.x,0,q.z)||floorAt(q.x,q.z,.05,s)!==0||!clear(s,eyes(e),eyes(q)))continue
  e.rueck84=q;sound(emit,'radio',e)
  return bewegen(s,e,q,dt,1.7,true)
 }
 return false
}
// Nur auf sichtbare, bereits fliegende Geschosse reagieren. Eine kurze
// Ausweichbewegung, dann denselben Weg fortsetzen. Weder Kamera-Ziel
// noch die spätere Flugbahn einer gelenkten Rakete sind der KI bekannt.
function luftdeckung86(s,e,dt){
 if(e.sprung86){
  const q=e.sprung86
  if(s.t>=q.bis||dist(e,q)<.23){
   delete e.sprung86;e.neu=0;e.route=[];e.probe=s.t+3
   return false
  }
  return bewegen(s,e,q,dt,3.5)
 }
 if(!s.hof.ladungen.length||e.luftblick86>s.t||e.haus||e.dach||e.anlauf84||e.y!==0||
    e.impact?.posture==='ground'||e.shield||e.kind==='boss'||e.assisting!=null||e.rescuedBy!=null)return false
 e.luftblick86=s.t+.22
 for(const g of s.hof.ladungen){
  if(!g.pos||!g.v||g.v.y>=-.21||g.pos.y<=2||g.radius<7)continue
  const flug=-g.pos.y/g.v.y
  if(flug>g.rest||flug/g.speed>2.2)continue
  const ziel={x:g.pos.x+flug*g.v.x,z:g.pos.z+flug*g.v.z}
  if(dist(ziel,e)>g.radius+2||!clear(s,eyes(e),g.pos,.1))continue
  const winkel=face(ziel,e)
  let ausweg
  // Wird neben der Fluchtrichtung ein Dach erreichbar, hat es Vorrang.
  for(const d of [0,.85,-.85,1.44,-1.44]){
   const q={x:e.x+4.2*Math.sin(winkel+d),z:e.z-4.2*Math.cos(winkel+d),y:0,bis:s.t+1.33}
   if(!stand(s,q.x,0,q.z)||floorAt(q.x,q.z,.05,s)!==0||!clear(s,eyes(e),eyes(q)))continue
   if(!clear(s,eyes(q),g.pos,.1)){ausweg=q;break}
   ausweg??=q
  }
  if(!ausweg)continue
  e.luftblick86=s.t+8;e.sprung86=ausweg
  return bewegen(s,e,ausweg,dt,3.5)
 }
 return false
}
export function trupp84(s,e,dt,emit){
 if(s.hof.welle<9||e.hilfe83||e.hang83||e.salven83||e.wind||e.vy)return false
 if(e.typ==='sanitaeter'&&s.t>=(e.bergung84||0)){
  e.bergung84=s.t+.44
  for(const q of s.enemies)if(q!==e&&lebend(q)&&q.hp<=28&&dist(e,q)<4.6&&!q.hang83&&q.rescuedBy==null){
   startAid(s,q,emit)
   if(q.rescuedBy!=null){
    sound(emit,'hofBergung',q)
    return e.assisting!=null
   }
  }
 }
 if(s.hof.welle>=32&&luftdeckung86(s,e,dt))return true
 if(rueckzug(s,e,dt,emit))return true
 if(e.typ==='techniker'&&!e.anlauf84&&!(s.t<e.suche83)&&angriffAufPosten(s,e,dt))return true
 if(e.deckt84>s.t&&!e.auftrag){
  e.sichtung=0
  if(!siehtSpieler(s,e)){
   e.sicht=e.visible=false;e.wind=e.walk=0
   if(horchen(s,e,dt))return true
   const ort=e.lastEdge||e.sicherung84||aggregat
   e.yaw+=clamp(angle(face(e,ort)-e.yaw),-dt*5,dt*5)
   e.raise=s.t
   return true
  }
  delete e.deckt84;delete e.sicherung84
 }
 return sammeln(s,e,emit)
}
