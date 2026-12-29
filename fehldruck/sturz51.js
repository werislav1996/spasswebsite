// Die Reaktion wird einmal in der ursprünglichen Haltung gewählt. Danach
// wirken kurze, gelenklokale Impulse im selben Takt wie die Schwerkraft.
// Wände, Geländer und bewegte Decks bleiben Sache der Kontaktauflösung.
import {vec,wall,clamp} from './space.js'
import {floorAt} from './layout.js'
import {amHolm} from './impact-kontakt.js'

export const fallarten51=Object.freeze([
 'strom','griff','absturz','boden','abrollen','brennen','loeschen',
 'holm','ueberwurf','treppe','stufe','wand','scheibe','kante',
 'druck','schleuder','kopf','nacken','knie','stolpern','schulter',
 'griffverlust','bauch','umdrehen','sprint','bremsen','laden','anschlag',
 'deckung','hocke','ruecken','seite','sacken'
])
export function sturzart(s,e,p,info,push){
 const h=e.impact?.last
 const zone=info.bodyZone||h?.zone,detail=h?.detail,aktion=h?.aktion
 const bewegung=info.posture||h?.posture
 if(e.electricAt===e.dead)return 'strom'
 if(e.ko)return 'griff'
 if(info.id==='fall'||e.vy<-3.5)return 'absturz'
 const brand=info.thermal||info.brand
 if(p.low>.47||bewegung==='ground'||bewegung==='crawl'||bewegung==='roll')
  return brand?'loeschen':bewegung==='roll'?'abrollen':'boden'
 if(brand&&!info.explosive)return 'brennen'
 const dir=vec(e.fall??e.yaw),weg=clamp(.54+push*.19,.69,1.47)
 if(amHolm(s,p.hip,dir,weg))return push>=5.85?'ueberwurf':'holm'
 const h0=floorAt(e.x,e.z,e.y,s)
 const h1=floorAt(e.x+dir.x*.45,e.z+dir.z*.45,e.y,s)
 if(h1>=0&&h0-h1>.06)return 'treppe'
 if(h1>=0&&h1-h0>.06)return 'stufe'
 const oben=wall(s,p.chest,dir,weg).body
 if(oben)return oben.kind==='pane'?'scheibe':'wand'
 if(wall(s,p.hip,dir,weg).body||wall(s,{...p.hip,y:e.y+.51},dir,weg).body)return 'kante'
 if(info.explosive||info.pressure>0)return push>=5.85?'schleuder':'druck'
 if(info.headBreak||h?.headBreak)return 'kopf'
 if(zone==='head')return 'nacken'
 if(zone==='legL'||zone==='legR')return detail==='foot'||detail==='shin'?'stolpern':'knie'
 if(zone==='armL'||zone==='armR')return detail==='hand'||detail==='forearm'?'griffverlust':'schulter'
 if(zone==='abdomen'||detail==='abdomen')return 'bauch'
 if(detail==='back')return 'umdrehen'
 if(aktion==='run'||info.walk>1.4)
  return Math.cos((e.travelYaw??e.yaw)-(e.fall??e.yaw))<-.25?'bremsen':'sprint'
 if(aktion==='reload'||info.reload>s.t)return 'laden'
 if(aktion==='cover')return 'deckung'
 if(aktion==='kneel'||info.duck>.1)return 'hocke'
 if(aktion==='aim'||info.wind>0)return 'anschlag'
 return info.heavy||push>=3.3?'ruecken':Math.abs(Math.sin(e.yaw-e.fall))>.43?'seite':'sacken'
}

export function bewegung51(e,b,n,t,dt){
 // Beim Wecken durch eine Druckwelle oder einen späteren Treffer wird
 // nur dessen Impuls angewendet, nie die ursprüngliche Bewegung wiederholt.
 if(!b.art||b.start>e.dead+.08||t>.64||t<0||b.nachAt!=null)return
 const richtung=e.fall??e.yaw,zone=e.impact?.last?.zone
 const seite=zone?.endsWith('L')?-1:zone?.endsWith('R')?1:
  Math.sign(Math.sin(richtung-e.yaw))||Math.sign(e.direction)||1
 const seitenIndex=seite>0?1:0,hand=6+seitenIndex,knie=12+seitenIndex
 const x=Math.cos(e.yaw),z=Math.sin(e.yaw),sx=Math.sin(richtung),sz=-Math.cos(richtung)
 // Glockenförmige Beschleunigung ohne Sprung am Anfang und Ende.
 const impuls=(anfang,ende)=>t<=anfang||t>=ende?0:dt*Math.sin(Math.PI*(t-anfang)/(ende-anfang))
 const a=impuls(0,.26),f=impuls(.15,.49),g=impuls(.3,.64)
 function zug(i,zeit,vor,hoch=0,quer=0){
  const q=n[i]
  if(!q||!zeit)return
  q.vx+=zeit*(z*vor+x*quer)
  q.vy+=zeit*hoch
  q.vz+=zeit*(-x*vor+z*quer)
 }
 function schub(i,zeit,vor,hoch=0){
  const q=n[i]
  if(!q||!zeit)return
  q.vx+=zeit*sx*vor
  q.vy+=zeit*hoch
  q.vz+=zeit*sz*vor
 }
 function spreizen(zeit,breite,hoch=0,vor=0){
  zug(6,zeit,vor,hoch,-breite);zug(7,zeit,vor,hoch,breite)
 }
 function drehen(zeit,staerke){
  const k=seite*staerke
  zug(4,zeit,k);zug(5,zeit,-k);zug(6,zeit,.69*k);zug(7,zeit,-.69*k)
  zug(8,zeit,-.5*k);zug(9,zeit,.5*k)
 }
 switch(b.art){
  case 'strom':
   // Kurze Streckung nach dem Krampf, dann Knie unter die Hüfte.
   spreizen(a,10,-20,-9);zug(1,f,-5,-13);zug(12,f,12);zug(13,f,12);break
  case 'griff':
   zug(2,a,-6,-2);spreizen(a,-13,-5,-11);zug(1,f,0,-9,seite*6);break
  case 'absturz':
   spreizen(a,19,11);zug(0,a,7);zug(2,f,-6,-8);zug(3,f,-11);break
  case 'boden':
   schub(1,a,5,-4);schub(2,a,1,-8);spreizen(a,9,-6,-5);break
  case 'abrollen':
   drehen(a,21);zug(2,a,0,-5,seite*7);zug(knie,f,9,6,-seite*9);break
  case 'brennen':
   // Hände schlagen von den Schultern herunter und trennen sich wieder.
   spreizen(a,-12,21,-7);zug(2,a,-4,7);spreizen(f,6,-31,9)
   zug(1,f,-6,-8);zug(2,g,9,-6,seite*4);drehen(g,13);break
  case 'loeschen':
   zug(2,a,0,5,-seite*12);drehen(a,-17);drehen(g,26);zug(1,f,0,0,seite*8);break
  case 'holm':
   // Becken bleibt hängen, Hände suchen Halt auf dem oberen Holm.
   schub(1,a,3,-3);schub(2,f,-5,-5);schub(6,a,17,-7);schub(7,a,17,-7);break
  case 'ueberwurf':
   schub(0,f,-4,5);schub(2,f,6,-5);spreizen(a,16,6);drehen(g,8);break
  case 'treppe':
   schub(0,a,8);schub(2,a,-2);drehen(f,17);schub(3,g,10,-9);spreizen(g,12);break
  case 'stufe':
   schub(0,a,-4);schub(1,a,3,-8);schub(6,f,16,-7);schub(7,f,13,-6)
   schub(2,g,4);break
  case 'wand':
   spreizen(a,19,5);schub(1,f,-3,-9);schub(0,f,-8);zug(3,g,3,-3,seite*5);break
  case 'scheibe':
   schub(4,a,5);schub(5,a,4);spreizen(a,-7,10);drehen(f,8);spreizen(g,13,-8);break
  case 'kante':
   schub(2,a,8);schub(0,a,-6);schub(6,f,14,-11);schub(7,f,14,-11)
   schub(3,g,6,-7);break
  case 'druck':
   spreizen(a,14,9,-14);schub(1,a,5);schub(3,f,-6);zug(knie,f,11,4);break
  case 'schleuder':
   drehen(a,31);schub(0,a,9,4);schub(3,f,-11);spreizen(f,21,7);drehen(g,9);break
  case 'kopf':
   schub(2,a,9,3);spreizen(a,16,13,-10);zug(0,f,0,0,-seite*4);break
  case 'nacken':
   schub(3,a,21,2);schub(1,f,-4,-4);spreizen(f,7,-12);break
  case 'knie':
   zug(knie,a,22,-11);zug(1,a,-7,-11,seite*7)
   zug(hand,f,14,-14,seite*10);zug(2,f,6,-4);break
  case 'stolpern':
   zug(knie-4,a,-18,7);zug(0,a,-8);zug(2,a,10,-4)
   spreizen(f,7,0,21);zug(3,f,7,-4);break
  case 'schulter':
   zug(hand-2,a,-13,-7);zug(hand,a,-20,3,seite*14);drehen(a,15)
   zug(2,f,0,-3,seite*9);break
  case 'griffverlust':
   zug(hand,a,8,-19,seite*22);zug(13-hand,f,0,11,seite*11)
   zug(1,f,-3,-6,-seite*4);break
  case 'bauch':
   spreizen(a,-11,-16,-12);zug(1,a,-10,-4);zug(3,a,17,-6)
   zug(2,f,8,-7);zug(0,f,-4);break
  case 'umdrehen':
   drehen(a,-24);zug(2,f,7,0,-seite*6);zug(13-hand,f,16,-7);break
  case 'sprint':
   zug(0,a,-6);zug(2,a,7);zug(knie,a,13,7);spreizen(f,6,3,18);break
  case 'bremsen':
   zug(0,a,9);zug(1,a,-3,-6);zug(3,a,-9);spreizen(f,21,6,4);break
  case 'laden':
   zug(6,a,-7,-18,-4);zug(7,a,3,7,12);drehen(f,-12);zug(1,f,-4,-4);break
  case 'anschlag':
   zug(7,a,15,12);zug(6,a,12,7);zug(2,a,-7);spreizen(f,12,-16);break
  case 'deckung':
   zug(1,a,0,-9,-seite*6);zug(13-hand,a,4,3,-seite*17)
   drehen(f,19);zug(2,f,0,-3,seite*5);break
  case 'hocke':
   zug(1,a,-11,-12);zug(12,a,16);zug(13,a,16);spreizen(a,4,-12)
   zug(3,f,7,-2);break
  case 'ruecken':
   zug(0,a,6);zug(2,a,-4);spreizen(f,13,-7,-13);zug(3,g,8,-5);break
  case 'seite':
   zug(2,a,0,0,seite*9);zug(hand,f,3,-15,seite*15)
   zug(13-hand,f,4,7,seite*5);zug(0,f,0,0,-seite*5);break
  case 'sacken':
   zug(1,a,0,-9);zug(3,a,9);spreizen(f,2,-14);schub(2,f,5,-3);break
 }
}
