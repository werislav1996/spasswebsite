import {rang86,vorrat86,grad86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {deckungNeu,module82} from './werkhof-basis82.js'
import {aktiv85,posten85} from './werkhof-posten85.js'
import {active} from './combat.js'
import {blastDamage} from './environment.js'
import {clear,dist,len,angle,face,sound,vec,wall,smokeFree} from './space.js'

// Dieselbe Uhr wie in brandSchritt. Ein gelöschtes Wrack bleibt sichtbar
// und wird im nächsten Schritt wie jedes ausgebrannte Wrack geborgen.
export function loeschen85(s,p,r){
 const h=s.hof
 let n=0
 for(const b of h.wracks||[]){
  if(b.wasser||h.zeit>=b.ab+9||len(p,b)>r||Math.abs(p.y-b.y)>2.5)continue
  b.ab=h.zeit-9;b.impuls=null;b.geprueft84=true
  n++
 }
 if(h.gluht83&&s.t<h.gluht83.bis&&len(p,s.p)<=r&&Math.abs(p.y-s.p.y)<=2.5){
  delete h.gluht83
  n++
 }
 return n
}

const oben=(p,h)=>({x:p.x,y:p.y+h,z:p.z})
const brust=e=>oben(e,1.06-(e.duck||0))
const luft=e=>e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85
const sichtbar=(s,a,b,id=null)=>clear(s,a,b,.03,false,id)&&smokeFree(s,a,b)
const vorne=(b,p)=>Math.abs(angle(face(b,p)-(b.grundwinkel||0)))<=Math.PI/3
const ablauf=new WeakMap()
export const bewegung85=b=>ablauf.get(b)
function ausrichten(b,p,ziel){
 b.yaw=face(p,ziel)
 b.pitch=Math.atan2(ziel.y-p.y,dist(p,ziel))
}
function aktivieren(h,b,emit,pos,ziel){
 const takt=posten85[b.art].takt
 b.rest=Math.max(0,b.rest-1);b.zeit=takt
 if(b.art==='bunker'&&!b.rest)deckungNeu(h)
 const a={ab:h.zeit,ziel}
 ablauf.set(b,a)
 sound(emit,'hof'+b.art[0].toUpperCase()+b.art.slice(1)+'85',pos)
 return a
}
function ortung(s,b,emit){
 const h=s.hof,radar=b.art==='radar',p=oben(b,radar?2.45:1.93)
 let end,nah=Infinity
 function melde(e,at){
  const d=len(at,p)
  if(d>posten85[b.art].radius||!radar&&(!vorne(b,at)||!sichtbar(s,p,at)))return
  e.markiert83=Math.max(e.markiert83||0,h.zeit+(radar?3.5:2.85))
  if(!radar&&e.auftrag&&!(e.stopp85>s.t)){
   e.stopp85=s.t+4;e.stun=Math.max(e.stun||0,s.t+.45);e.sabotage=e.wind=0
  }
  const rang=rang86(b,e,d)
  if(rang<nah){nah=rang;end=at}
 }
 for(const e of s.enemies){
  if(!active(s,e))continue
  if(!radar||e.walk>.12||luft(e)||e.typ==='operator'||e.typ==='drohne')melde(e,brust(e))
 }
 if(radar)for(const v of h.wagen)if(v.hp>0)melde(v,oben(v,1.1))
 if(!end){
  if(!radar){b.yaw=angle((b.grundwinkel||0)+.88*Math.sin(h.zeit));b.pitch=0}
  return
 }
 if(!radar)ausrichten(b,p,end)
 aktivieren(h,b,emit,p,end)
}

// Die Station kann drei erreichbare Posten desselben Stockwerks auf
// einmal versorgen. Bei einer Mauer genügt Sicht auf deren Vorderfläche.
function werkstatt(s,b,emit){
 const h=s.hof,p=oben(b,1.32)
 let anzahl=0
 for(const a of h.versorgung.bauten){
  if(a===b||!aktiv85(h,a)||a.y!==b.y||dist(a,b)>posten85.werkstatt.radius)continue
  const m=module82[a.art],schaden=m.höhe&&a.rest>0&&a.rest<vorrat86(a)
  if(!schaden&&!(a.ausBis83>h.zeit))continue
  const end=oben(a,m.höhe?m.höhe*.7:1.14),d=len(p,end)
  const q=wall(s,p,vec(face(p,end),Math.atan2(end.y-p.y,dist(p,end))),d)
  if(q.body&&q.body.b!==a)continue
  if(schaden)a.rest=Math.min(vorrat86(a),a.rest+75+15*grad86(b))
  delete a.ausBis83
  if(!anzahl){ausrichten(b,p,end);aktivieren(h,b,emit,p,end)}
  emit({type:'impact',pos:q.at,mat:'metal',force:2})
  if(++anzahl===3)return
 }
}

const fern=new Set(['beobachter','ausguck','sniper','fernwache','flak','techniker','operator','stoersender'])
function turm(s,b,emit){
 const h=s.hof,art=b.art,schrot=art==='schrot',bunker=art==='bunker',salve=art==='minigun',weit=art==='praezision'
 const p=oben(b,bunker?1.84:weit?1.65:salve?1.45:1.22),radius=posten85[art].radius
 let ziel,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||luft(e)||bunker&&!vorne(b,e))continue
  const at=brust(e),d=len(at,p)
  if(d>radius||weit&&d<12)continue
  const rang=rang86(b,e,d,d-(weit&&fern.has(e.typ)?100:0)-(e.markiert83>h.zeit?(weit?45:0):0))
  if(rang>=wert||!sichtbar(s,p,at))continue
  ziel=e;wert=rang
 }
 if(!ziel){
  b.yaw=angle((b.grundwinkel||0)+.52*Math.sin(h.zeit));b.pitch=0
  if(salve)ablauf.delete(b)
  return
 }
 const end=brust(ziel)
 ausrichten(b,p,end)
 const alt=ablauf.get(b)
 if(salve&&(!alt||alt.ab+.55<h.zeit||alt.salve>=12)){
  ablauf.set(b,{ab:h.zeit,anlauf:true,salve:0})
  b.zeit=.4
  return
 }
 const a=aktivieren(h,b,emit,p,end)
 if(salve){
  a.salve=alt.salve+1
  if(a.salve===12)b.zeit=1.1
 }
 function schuss(e,at,schaden){
  emit({type:'hostile',id:'steinwaechter',pos:p,end:at,time:s.t})
  schaden86(b,s,e,schaden,at,weit||bunker?'m2':'steinwaechter',emit,
   {owner:'player',direct:true,hofWaffe:'posten_'+art,source:p})
 }
 if(!schrot)return schuss(ziel,end,weit?192:bunker?48:32)
 const dir=vec(b.yaw,b.pitch)
 for(const e of s.enemies){
  if(!active(s,e)||luft(e))continue
  const at=brust(e),d=len(at,p)
  if(d>radius||((at.x-p.x)*dir.x+(at.y-p.y)*dir.y+(at.z-p.z)*dir.z)<d*.96||!sichtbar(s,p,at))continue
  schuss(e,at,Math.round(142-7*d))
 }
}

// Die Vorprüfung lässt markierte Gegner hinter niedriger Deckung zu.
// Die tatsächliche Parabel prüft jedes Teilstück erneut, auch wenn ein
// Tor erst nach dem Abschuss schliesst.
function moerser(s,b,emit){
 const h=s.hof,p=oben(b,1.12)
 let ziel,nah,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||luft(e))continue
  const end=brust(e),d=dist(p,end),rang=rang86(b,e,d)
  if(d<16||d>posten85.moerser.radius||rang>=wert||!(e.markiert83>h.zeit)&&!sichtbar(s,p,end))continue
  ziel=end;nah=d;wert=rang
 }
 if(!ziel)return
 const t=2+nah/32,v={x:(ziel.x-p.x)/t,y:(ziel.y-p.y)/t+4.905*t,z:(ziel.z-p.z)/t}
 let a=p
 for(let i=1;i<=10;i++){
  const dt=t*i/10
  const q={x:p.x+v.x*dt,y:p.y+(v.y-4.905*dt)*dt,z:p.z+v.z*dt}
  if(!clear(s,a,q))return
  a=q
 }
 b.yaw=face(p,ziel);b.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
 aktivieren(h,b,emit,p,ziel)
 const flug=h.flug85??=[]
 flug.push({b,art:b.art,pos:p,v,rest:t})
}
function abfang(s,b,emit){
 const h=s.hof,p=oben(b,1.52)
 let ziel,nah=Infinity
 function pruefen(typ,e,obj,end,id=null){
  const d=len(p,end),rang=rang86(b,e,d)
  if(d>posten85.abfang.radius||rang>=nah||!sichtbar(s,p,end,id))return
  if(h.flug85?.some(g=>g.obj===obj))return
  ziel={typ,e,obj,end};nah=rang
 }
 for(const v of h.wagen)if(v.hp>0&&v.front==='Luft')pruefen('heli',v,v,oben(v,1.1),v.id)
 for(const e of s.enemies){
  if(!active(s,e))continue
  if(e.typ==='drohne'&&e.salven83)pruefen('drohne',e,e.salven83,e.salven83.pos)
  for(const q of e.aktion85?.drohnen||[])if(q.hp>0)pruefen('schwarm',e,q,q)
  if(luft(e))pruefen('schirm',e,e,brust(e))
 }
 if(!ziel)return
 ausrichten(b,p,ziel.end)
 aktivieren(h,b,emit,p,ziel.end)
 const flug=h.flug85??=[]
 flug.push({b,art:b.art,...ziel,pos:p,v:vec(b.yaw,b.pitch),rest:2.5})
}
function einschlag(s,g,emit){
 const p=g.pos,m=module82[g.art],ladung=g.art==='abfangrampe',moerser=g.art==='moerser'||!!m.bogen,panzer=g.art==='panzerabwehr',quelle='posten_'+g.art
 const r=m.spreng||m.splitter||(moerser?6.2:panzer?4.3:ladung?5:g.art==='stinger'?3.3:2.4)
 sound(emit,'explode',p)
 emit({type:'boom',pos:p,klasse:3,id:moerser?'grenade':'rocket',ball:r*.7})
 if(!moerser&&len(g.end,p)<r&&clear(s,p,g.end)){
  if(g.b&&(g.typ==='schwarm'&&g.obj.hp>0||g.typ==='drohne'&&g.e.salven83===g.obj)){
   g.b.treffer86=(g.b.treffer86||0)+1;g.b.abschuss86=(g.b.abschuss86||0)+1
  }
  if(g.typ==='schwarm')g.obj.hp=0
  if(g.typ==='drohne'&&g.e.salven83===g.obj){
   delete g.e.salven83;g.e.pause83=s.t+10
  }
 }
 for(const e of s.enemies){
  if(!active(s,e))continue
  const at=brust(e),d=len(p,at)
  if(d>=r||!clear(s,p,at))continue
  const druck=Math.ceil((m.bogen?m.schaden:moerser?245:220)*(1-d/r))
  schaden86(g.b,s,e,druck,at,'grenade',emit,{owner:'player',source:p,explosive:true,
   environment:true,druck,impuls:druck/220,hofWaffe:quelle})
 }
 for(const v of s.hof.wagen){
  if(!v.hp)continue
  const at=oben(v,1.1),d=len(p,at)
  if(v.id!==g.treffer&&(d>=r||!clear(s,p,at,.03,false,v.id)))continue
  wagen86(g.b,s,v.id,m.bogen?m.schaden:moerser?185:panzer?710:g.schaden||425,'rocket',p,emit,null,false,quelle)
 }
 blastDamage(s,p,emit,r)
}
export function flug85(s,dt,emit){
 const h=s.hof,flug=h.flug85
 if(!flug?.length)return
 if(h.phase!=='welle'){flug.length=0;return}
 for(let i=flug.length-1;i>=0;i--){
  const g=flug[i],t=Math.min(dt,g.rest)
  let dir,weg,ankunft=false
  if(g.art==='moerser'||g.typ==='bogen'){
   const v=g.v,y=v.y-4.905*t,l=Math.hypot(v.x,y,v.z)
   dir={x:v.x/l,y:y/l,z:v.z/l};weg=l*t;v.y-=9.81*t
  }else{
   if((g.typ==='heli'||g.typ==='panzer')&&g.e.hp>0)g.end=oben(g.e,1.1)
   if(g.typ==='schirm'&&active(s,g.e))g.end=brust(g.e)
   const d=len(g.pos,g.end)
   if(d>.001)g.v={x:(g.end.x-g.pos.x)/d,y:(g.end.y-g.pos.y)/d,z:(g.end.z-g.pos.z)/d}
   dir=g.v;weg=Math.min((g.tempo||68)*t,d);ankunft=d<=weg
  }
  const q=wall(s,g.pos,dir,weg)
  g.pos=q.at;g.rest-=t
  if(!q.body&&!ankunft&&g.rest>0)continue
  flug.splice(i,1)
  g.treffer=q.body?.fahrzeug
  einschlag(s,g,emit)
 }
}
export function abwehr85(s,b,emit){
 switch(b.art){
  case 'werkstatt':return werkstatt(s,b,emit)
  case 'radar':case 'beobachter':return ortung(s,b,emit)
  case 'loescher':
   if(loeschen85(s,b,posten85.loescher.radius))aktivieren(s.hof,b,emit,oben(b,1.3))
   return
  case 'schrot':case 'praezision':case 'minigun':case 'bunker':return turm(s,b,emit)
  case 'moerser':return moerser(s,b,emit)
  case 'abfang':return abfang(s,b,emit)
 }
}
