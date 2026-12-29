import {add,angle,clear,clamp,eyes,len,smokeFree,vec,wall} from './space.js'
import {akku142,manuell142} from './drohnendienst142.js'
import {raupe138,modulVorrat138} from './arsenal138.js'
import {absetzen138} from './bodendrohne138.js'
import {startzeitFPV} from './bewegung44.js'
import {aimHit} from './combat.js'
import {normalAt} from './environment.js'
import {flightProfiles} from './flugbahn.js'
import {koerper} from './impact-pose.js'
import {focusLeft} from './fokus.js'
import {anker,markenLimit136} from './mechanik136.js'
import {neu136,zug136} from './arsenal136.js'
import {abwehrBereit138,abprall136,kamera136,seitenwind136,peilziel142,moerser142} from './spezial136.js'

const gruen='#86ffd6',gelb='#ffd475',rot='#ff805a',tinte='#111820'
const zugart={pendel:'Pendeln',fassade:'Fassade',wagen:'Mitziehen',zug:'Anker',leer:'Kein Halt',schild:'Schild',gegner:'Gegner',fund:'Waffe'}
// Kurze Teilstücke mit derselben Schwerkraft, Flächennormalen und demselben
// Energieverlust wie beim Schuss. Streuung ist im Voraus unbekannt.
export function vorschau136(s,g,von){
 const {speed,gravity,maxRange}=flightProfiles.billard
 const p=s.p,ziel=aimHit(s,eyes(p),vec(p.yaw,p.pitch),maxRange).at
 const k=speed/Math.max(.001,len(von,ziel))
 const q={...von,vx:(ziel.x-von.x)*k,vy:(ziel.y-von.y)*k,vz:(ziel.z-von.z)*k,prall136:!s.w.direkt136}
 const punkte=[]
 let rest=maxRange,nach=0
 for(let j=0;j<72&&rest>0;j++){
  const dt=.047,vy=q.vy-gravity*dt/2,speed=Math.hypot(q.vx,vy,q.vz)||1
  const v={x:q.vx/speed,y:vy/speed,z:q.vz/speed}
  const hit=wall(s,q,v,Math.min(speed*dt,rest))
  rest-=hit.d;q.vy-=gravity*dt
  if(hit.body){
   const prall=abprall136(q,hit,v,normalAt(hit.body,hit.at))
   punkte.push({...hit.at,prall,ende:!prall})
   if(!prall)break
   nach=g.zubehoer==='richt'?38:7
  }else{
   Object.assign(q,hit.at);punkte.push({...hit.at,nach:nach>0})
   if(nach&&!--nach)break
  }
 }
 return punkte
}

export function anzeige136(s,g,c,breite,h,project,text,muzzle,mobil,hitze,pause){
 const {p,w,t}=s,{id}=g
 if(s.drohne136?.zeit<startzeitFPV||manuell142(s)&&s.boden138.zeit<absetzen138)return
 const auto=s.boden138&&!manuell142(s)&&s.boden138
 if(auto&&!s.sw?.seat){
  const modus=auto.plan53?(auto.plan53.orte.length===2?'PATROUILLE':'UNTERWEGS'):({wache:'WACHE',folge:'FOLGT',heim:'RÜCKRUF'})[auto.dienst]
  const next=auto.dienst==='wache'?'folgen':'manuell'
  const befehl=id==='murmeltier'&&!mobil?' · T '+next+(auto.heim?'':' · R bergen'):''
  text('MURMELTIER · '+modus+' · '+auto.vorrat+' · '+Math.ceil(akku142(auto))+' s'+befehl,breite*.5,h*.735,12,auto.vorrat&&akku142(auto)>8?gruen:gelb,0,breite*.58)
 }
 const marke=peilziel142(s)
 if(!neu136.includes(id)&&!w.seil136&&id!=='murmeltier'&&!(marke&&id==='mortar'))return
 const mitte=breite*.5,y=h*.5,auge=eyes(p),v=vec(p.yaw,p.pitch)
 const remote=kamera136(s),klein=mobil||h<460
 const hoehe=y+Math.min(86,h*.145)
 function zeile(str,farbe=gruen){
  text(str,mitte,hoehe,klein?12:15,farbe,0,Math.min(breite*.6,365))
 }
 function balken(anteil,farbe){
  c.fillStyle=tinte;c.fillRect(mitte-46,hoehe+5,92,5)
  c.fillStyle=farbe;c.fillRect(mitte-45,hoehe+6,90*clamp(anteil),3)
 }
 function rahmen(a,r,farbe,nr){
  if(!a.visible)return
  c.save();c.translate(a.x,a.y);c.beginPath()
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);c.moveTo(-r,-r*.4);c.lineTo(-r,-r);c.lineTo(-r*.4,-r)
  }
  c.strokeStyle=tinte;c.lineWidth=4;c.stroke();c.strokeStyle=farbe;c.lineWidth=2;c.stroke()
  c.restore()
  if(nr)text(nr,a.x+r+5,a.y-r,13,farbe)
 }
 function punkt(a,farbe,r){
  if(!a.visible)return
  c.beginPath();c.arc(a.x,a.y,r,0,Math.PI*2)
  c.fillStyle=farbe;c.fill();c.strokeStyle=tinte;c.lineWidth=.9;c.stroke()
 }
 c.save()
 if(marke&&!remote&&(id==='mortar'||id==='javelin')&&marke.system!==id){
  rahmen(project(marke.p),16,gelb)
  text('HORNISSE · '+Math.ceil(marke.bis-t)+' s'+(mobil?'':' · T übernehmen'),mitte,2*y-hoehe,13,gelb)
 }
 if(remote){
  const d=s.drohne136
  rahmen({x:mitte,y,visible:true},klein?18:27,gruen)
  punkt({x:mitte,y,visible:true},gruen,2)
  if(manuell142(s)){
   const b=s.boden138,akku=akku142(b),distanz=len(b,b.start)
   const farbe=b.hp<b.panzer*.33||akku<8?rot:distanz>b.radius*.88?gelb:gruen
   const optik=['NORMAL','NACHT','WÄRME'][b.modus],modul={normal:'MG',emp:'EMP',explosive:'SPRENG'}[b.load]
   const label=(b.heim?'RÜCKFAHRT':optik)+' · '+modul+' '+b.vorrat+' · '+Math.ceil(akku)+' s'
   zeile(label,farbe)
   balken(akku/b.limit,farbe)
   text('Hülle '+b.hp+' · Antrieb '+b.antrieb+' % · Optik '+b.kamera+' %',mitte,hoehe+25,klein?11:13,farbe,0,breite*.58)
   text(Math.round(distanz)+' / '+b.radius+' m'+(klein?'':' · B Sicht · T Wache · R '+(b.heim?'manuell':'Rückruf')),mitte,2*y-hoehe,klein?11:13,farbe,0,breite*.46)
   if(b.kamera<100){
    c.fillStyle='#0b1117';c.globalAlpha=.3
    for(let i=0;i<(100-b.kamera)*.16;i++){
     const zeile=(.13+(i*73%101)/130)*h
     c.fillRect(0,zeile,breite,klein?1:2)
    }
    c.globalAlpha=1
   }
   if(b.treffer>0&&b.zeit-b.treffer<.23)rahmen({x:mitte,y,visible:true},klein?25:36,rot)
  }else if(d){
   const rest=d.limit-d.zeit,farbe=rest<4||len(d,d.start)>.87*d.radius?rot:gruen
   zeile((d.heim?'RÜCKFLUG':d.stand53?'BEOBACHTUNG':d.kreisen142?'KREISFLUG':d.spion?'AUFKLÄRUNG':d.load==='emp'?'EMP':'ANGRIFF')+' · '+Math.ceil(rest)+' s · '+Math.round(len(d,d.start))+'/'+d.radius+' m',farbe)
   balken(rest/d.limit,farbe)
   if(marke&&marke.wagen!=null)rahmen(project(marke.p),18,gelb)
   if(!d.heim&&!mobil)text('B markieren · T '+(d.kreisen142?'Freiflug':'umkreisen'),mitte,hoehe+24,12,farbe)
   for(const e of s.enemies)if(e.hp>0&&e.markUntil>t){
    const a={x:e.x,y:e.y+1.25,z:e.z}
    if(clear(s,d,a)&&smokeFree(s,d,a))rahmen(project(a),11,gelb)
   }
  }else zeile(klein?'FLUGKAMERA':'FLUGKAMERA · B zurück')
 }else if(w.seil136||id==='gaemse'){
  if(w.nahzug?.bis>t&&!w.seil136)zeile(mobil?'Nahkampf · Umwerfen':'V · Umwerfen')
  if(w.seil136||w.aim>.48){
   const a=w.seil136||(p.ground&&!p.motion&&anker(s,auge,v,zug136(g).weite))
   if(a){
    rahmen(project(a.ziel),10,gruen)
    if(a===w.seil136&&a.art==='gegner'){
     const status=a.blockiert?'BLOCKIERT':a.rollt?'ZIEHEN':'EINGEHAKT'
     zeile(status+' · '+len(auge,a.ziel).toFixed(1)+' m',a.blockiert?rot:gruen)
     text(mobil?'Feuer halten · Lösen':'LMB halten · B lösen',mitte,hoehe+19,12,gruen)
    }else zeile(zugart[a.art]+' · '+Math.round(len(auge,a.ziel))+' m')
   }else zeile('Kein Anker',gelb)
  }
 }else if(id==='chronos'&&(w.marken136||focusLeft(s)>0)){
  const liste=w.marken136||[]
  liste.forEach((m,j)=>{
   const e=s.enemies[m.id]
   if(!e||e.hp<=0||(e.generation??0)!==m.generation)return
   const a=koerper(e,t)[m.zone]
   if(a&&clear(s,auge,a)&&smokeFree(s,auge,a))rahmen(project(a),10,gruen,(m.hand||'')+(j+1))
  })
  zeile((w.folge136?'FOLGE':'FOKUS')+' · '+liste.length+'/'+markenLimit136(g))
 }else if(id==='murmeltier'&&g.geraet142&&!auto){
  const a=g.geraet142,u=raupe138(g)
  zeile('Hülle '+Math.max(0,u.panzer-a.schaden)+' · '+modulVorrat138(g,g.rounds?.[0]||'normal')+' Schuss'+' · '+Math.max(0,Math.ceil(u.limit-a.verbraucht))+' s')
  text((mobil?'':'T · ')+'Wartung'+(s.practice?'':' · 1 Reserve'),mitte,hoehe+20,12,gelb)
 }else if(marke&&(id==='mortar'||id==='javelin')&&marke.system===id){
  const von=muzzle(s),weg=len(von,marke.p),ok=id==='javelin'?weg<=148:!!moerser142(s,von)
  rahmen(project(marke.p),18,ok?gruen:rot)
  zeile((ok?'LINK · '+Math.round(weg)+' m':'AUSSER REICHWEITE')+(mobil?'':' · T lösen'),ok?gruen:rot)
 }else if(id==='javelin'){
  const z=w.sucher136,flug=s.projectiles.some(q=>q.item==='javelin')
  const bereit=z?.fortschritt===1,gesichert=z?.stabil===1
  const warnung=bereit&&!gesichert&&abwehrBereit138(s,z?.wagen)
  const farbe=warnung?rot:bereit?gruen:gelb
  if(flug)zeile(klein?'Flugkamera':'B · Flugkamera')
  else if(w.aim>.47&&g.mag){
   zeile((w.flach136?'DIREKT':'HOCH')+' · '+(warnung?'ABWEHR · HALTEN':gesichert?'STABIL':bereit?'ERFASST':z?'ERFASSE':'FREI'),farbe)
   if(z){
    if(t-z.sicht<.08)rahmen(project(z.p),30-z.fortschritt*14,farbe)
    balken(warnung?z.stabil:z.fortschritt,farbe)
   }
  }
 }else if(id==='hornisse'&&!w.reload){
  zeile(w.spion136?'AUFKLÄRUNG':'ANGRIFF',w.spion136?gruen:gelb)
 }else if(id==='tomahawk'){
  if(w.konter136?.bis>t){zeile(klein?'Konter':'V · Konter',gelb);balken((w.konter136.bis-t)/.78,gelb)}
  else if(w.parade136!=null){zeile('PARADE');balken(1-(t-w.parade136)/.9,gruen)}
  else if(s.beil136?.ruht){
   if(clear(s,auge,s.beil136,.2))rahmen(project(s.beil136),9,gelb)
   zeile('Beil · '+Math.round(len(auge,s.beil136))+' m',gelb)
  }
 }else if(id==='m2'&&(w.m2Stand136||hitze>.25)){
  const farbe=hitze>.8?rot:gelb
  zeile(pause>0?'KÜHLEN · '+pause.toFixed(1)+' s':(w.m2Stand136?'AUFGESTELLT':'FREI')+' · '+Math.round(hitze*100)+' %',farbe)
  balken(hitze,farbe)
  if(w.m2Stand136){
   const x=mitte+clamp(angle(p.yaw-w.m2Stand136.yaw)/1.24,-1,1)*45
   c.fillStyle=gruen;c.fillRect(x-1,hoehe+4,2,8)
  }
 }else if(id==='intervention'&&w.aim>.5){
  const hit=aimHit(s,auge,v,188),d=hit.d,wind=seitenwind136(s)
  const flug=d/111,drift=Math.round(50*wind*Math.cos(p.yaw)*flug*flug)
  const fern=hit.body||hit.victim?Math.round(d)+' m':'–'
  zeile(fern+' · Null '+(w.null136||0)+' m'+(wind&&fern!=='–'?' · Drift '+(drift>0?'→':drift<0?'←':'')+Math.abs(drift)+' cm':''))
  if(g.beschlag==='wind'&&d>2){
   punkt(project({x:hit.at.x+wind*flug*flug/2,y:hit.at.y+4.5*flug*((w.null136||0)/111-flug),z:hit.at.z}),gruen,3)
  }
  if(w.einschlag136?.bis>t)rahmen(project(w.einschlag136),7,gelb)
 }else if(id==='billard'&&w.aim>.52&&g.mag&&!w.reload){
  text(w.direkt136?'DIREKT':'ABPRALL',mitte,y-42,12,gruen)
 }
 c.restore()
}
