// Der Testspieler gibt nur Richtungs-, Blick- und Aktionseingaben an step().
// Keine Positionszuweisungen, keine Unverwundbarkeit und kein Missionsabschluss per Fixture.
import {sichern} from './swiss-adlerauge-lauf.mjs'
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {koffer,unbewaffnet} from '../swiss-auftakt.js'
import {karte} from '../swiss-karte.js'
import {weg} from '../swiss-wege.js'
import {vec,dist,len,face,angle,eyes,clear,stand,add,path,wall} from '../space.js'
import {koerper} from '../impact-pose.js'
import {active} from '../combat.js'
import {current} from '../weapons.js'
import {steuern,bordEingabe} from './swiss-fahrer.mjs'
import {fahrtZiel} from '../swiss-fahrt.js'
import {buehnen,vorlage} from '../swiss-bildbeweis.js'
import {buchse} from '../swiss-abschleppdienst.js'
const dt=1/120
const ort=p=>[p.x,p.y,p.z].map(q=>+q.toFixed(2))
const spur=(...a)=>{if(process.env.WEG)console.log(...a)}
export function spielen(s,modus=0,observe=()=>{},fahrt={}){
 const m=karte(s.op),sw=s.sw,N=m.nodes,leise=sw.n===4&&modus===1
 const p=s.p,reihe=fahrt.leitweg?fahrt.leitweg.map(name=>{
  assert(N[name],'Fehlender Zwischenhalt '+name)
  return N[name]
 }):m.guides[modus===1?1:0].slice()
 if(modus===3){
  // Ein zusätzlicher Rundgang pro Ort, einschliesslich Rückweg oder Durchgang.
  const via={
   1:['Drucksaal','Papierlager','Zeitungsverkauf','Abonnementsbüro','Drucksaal'],
   2:['Schalter','Personalkontrolle','Personal-WC','Personalkontrolle','Pausenraum Crew','Abflughalle'],
   3:['Servicehalle','Ersatzteillager','Reifenmontage','Anlieferung'],
   4:['Garagenrampe','Gartenhaus','Rosenbeet','Rosengarten','Gartenhaus','Garagenrampe'],
   5:['Kornmarkt','Konditorei','Mehllager','Kopfsteinplatz','Mehllager','Konditorei','Kornmarkt'],
   6:['Werkzeugraum','Segelmacherei','Packerei','Verladeplatz','Tauwerk','Werkzeugraum'],
   7:['Strassengalerie','Streckenposten','Bergungsbucht'],
   8:['Schlaftrakt','Stationszimmer','Behandlung'],
   9:['Bergstation','Bergrettung','Trockenraum','Betriebsraum','Bergrettung','Bergstation'],
   10:['Nordhalle','Reprografie','Druckvorstufe','Hofgasse'],
   11:['Requisite','Malersaal','Fundus','Laderampe'],
   12:['Publikumsfoyer','Presselounge','Maske','Terrassentreppe']
  }[m.n]
  const i=reihe.indexOf(N[via[0]])
  assert(i>=0,'Abzweig fehlt '+via[0])
  reihe.splice(i+1,0,...via.slice(1).map(k=>N[k]))
  if(m.n===4)reihe.splice(reihe.indexOf(N.Poolrand)+1,1,N.Badehaus,N.Liegewiese,N.Bootsanleger,N.Bootshaus,N.Seeweg)
 }
 const gefechte=sw.rows.map(()=>({feuer:0,schuesse:0}))
 const zeiten={fahrt:0,kampf:0,bedienung:0,weg:0,blick:0,ruhe:0}
 let sicht=null,bewegung=sw.meters,vorher=sw.active,anfang=sw.active
 // Bei Schräglage, Knien oder am Boden richtet sich auch der Testspieler
 // nach der sichtbaren Pose. Er benutzt reguläre Waffen- und Blickbefehle.
 function visier(e){
  if(e.shield&&Math.cos(angle(face(e,p)-e.yaw))>.28){
   // Die zwei hellen Beschläge liegen auf der Vorderseite des Schilds.
   const k=e.shield[0]?-.46:.46,x=Math.cos(e.yaw),z=Math.sin(e.yaw)
   return {x:e.x+k*x+.613*z,y:e.y+1.275,z:e.z+k*z-.613*x}
  }
  return koerper(e,s.t).head
 }
 let ticks=0,opfer,aktion=-100,griff=-100
 function tick(i){
  if(++ticks>120*1350)throw Error(s.op+' Zeitüberschreitung')
  if(sw.seat){
   if(!fahrt.vorTakt&&sw.ride.flotte.find(v=>v.id===sw.seat)?.flugschutz?.flug.length)i.flare=true
   fahrt.vorTakt?.(s,i)
  }else fahrt.zuFuss?.(s,i,ticks)
  const abzug=s.stats.shots,phase=s.stage
  step(s,i,dt,e=>observe(e,s))
  if(m.n===13){
   const g=gefechte[phase-1]
   if(i.fire||i.pressed||i.reload)g.feuer+=sw.active-vorher
   g.schuesse+=s.stats.shots-abzug
  }
  if(sw.active>vorher){
   const art=sw.seat?'fahrt':i.fire||i.pressed||i.reload?'kampf':i.use?'bedienung':
     sw.meters-bewegung>.0001?'weg':i.dx||i.dy||i.aim?'blick':'ruhe'
   zeiten[art]+=sw.active-vorher
   if(sicht===null&&ticks%12===1){
    const e=s.enemies.find(q=>active(s,q)&&!q.board&&len(p,q)<65&&Math.abs(angle(face(p,q)-p.yaw))<Math.PI/4&&
     clear(s,eyes(p),{...q,y:q.y+1.39-(q.duck||0)},.04,true))
    if(e)sicht={t:+sw.active.toFixed(2),posten:e.posten}
   }
   bewegung=sw.meters;vorher=sw.active
   fahrt.nachTakt?.(s,i,ticks)
  }
  if(s.mode==='dead')throw Error('Gefallen '+s.op+' '+ort(p)+' nach '+sw.active.toFixed(1)+' s, '+s.stats.kills+' Trefferfolgen')
 }
 function nach(v){
  const d=dist(p,v)
  return {dx:angle(face(p,v)-p.yaw),dy:Math.atan2(v.y-eyes(p).y,d)-p.pitch}
 }
 function lauf(ziel,ende=.36,umweg=true){
  let letzte=1e9,stockt=0,stop=0
  for(;;){
   if(s.mode!=='play'||len(p,ziel)<ende)return
   const ein=fahrtZiel(s,m)
   if(ein?.aktion==='ein'&&len(ziel,ein.pos)<.6)return
   const d=dist(p,ziel),h=face(p,ziel),gun=current(s.w)
   if(d<letzte-.15){letzte=d;stockt=0}
   if(d<5.6&&!sw.ride.flotte.some(v=>len(v,ziel)<.6)&&Math.abs(p.y-ziel.y)<.5&&!stand(s,ziel.x,ziel.y,ziel.z,.14)&&wall(s,{...p,y:p.y+.72},vec(h),d+.1).body?.fahrzeug)return
   if(++stockt===64&&umweg&&d>1){
    const richtung=add(p,vec(h),Math.min(d,10))
    const teile=path(s,p,richtung,460,.33)
    for(const q of teile)lauf(q,.42,false)
    if(teile.length&&dist(p,ziel)<letzte-.12)continue
   }
   if(stockt>480){
    throw Error(s.op+' blockiert '+ort(p)+' → '+ort(ziel)+' '+(ziel.name||'')+' Objekt '+wall(s,{...p,y:p.y+.7},vec(h),1.25).body?.kind+' Aufgabe '+JSON.stringify(focus(s)?.text))
   }
   const i={dx:angle(h-p.yaw),dy:-p.pitch,x:0,z:1,sprint:modus===2,autoAmmo:true}
   if(m.n===1&&modus===2&&p.y<4.1&&p.ground&&d>6&&ticks%227===0)i.jump=true
   const schleichen=leise||fahrt.schleichen?.(s)
   if(!schleichen&&!unbewaffnet(s)){
    if(ticks%8===0||!opfer?.hp){
     opfer=null;let best=modus===2?44:57
     for(const e of s.enemies){
      if(!active(s,e)||e.board||e.resigned)continue
      const delta=len(e,p)
      if(delta>best||Math.abs(e.y-p.y)>8||!clear(s,eyes(p),visier(e)))continue
      opfer=e;best=delta
     }
    }
    if(opfer?.hp>0){
     const a=nach(visier(opfer))
     Object.assign(i,a,{aim:true,sprint:false,fire:true,pressed:ticks%10===0})
     const delta=angle(h-p.yaw-i.dx)
     i.x=Math.sin(delta);i.z=Math.cos(delta)
     if(modus!==2&&len(opfer,p)<44&&++stop<245){i.x=i.z=0;stockt=0}
    }
    const gewehr=s.w.slots.findIndex(g=>g?.id==='sg550'&&(g.mag||g.reserve))
    if(gewehr>=0&&s.w.slot!==gewehr&&!s.w.reload&&(m.n!==13||s.stage<3||opfer?.hp>0))i.slot=gewehr
    else if(!gun.mag&&!s.w.reload){
     if(gun.reserve)i.reload=true
     else i.slot=s.w.slots.findLastIndex(g=>g&&(g.mag||g.reserve))
    }
   }else if(schleichen&&!p.crouch)i.crouch=true
   const q=m.doors.find(q=>!sw.doors[q.id].ziel&&dist(p,q)<1.69&&Math.abs(q.y-p.y-1.2)<1.1&&Math.abs(angle(h-face(p,q)))<.85&&Math.abs(q.x-ziel.x)+Math.abs(q.z-ziel.z)<.12)
   if(q&&!q.sonnrain){
    Object.assign(i,nach(q),{fire:false,pressed:false,z:0,x:0,aim:false,hold:!!schleichen})
    if(ticks-griff>58){i.use=true;griff=ticks}
   }
   tick(i)
  }
 }
 function gehe(z){
  spur(s.op,'→',z.name,ort(z),Math.round(sw.active),Math.round(s.p.hp),s.stats.kills)
  const route=weg(s,p,z)
  assert(route.length,'Fehlender Anschluss '+z.name)
  for(const q of route){
   if(q!==route.at(-1)&&sw.ride.flotte.some(v=>len(v,q)<1.9))continue
   lauf(q)
  }
 }
 if(unbewaffnet(s)){
  gehe(N.Diele)
  gehe(N.Schlafzimmer)
  for(let j=0;j<650&&!sw.auftakt.nei;j++)tick(nach(koffer))
  tick({...nach(koffer),use:true})
  assert(sw.auftakt.ausgeruestet,'Gezielter Griff zum Ostregal '+ort(p)+' '+focus(s)?.text)
  if(!fahrt.leitweg&&reihe[0]===N.Wohnzimmer)reihe.shift()
 }
 fahrt.begehung?.({lauf,gehe,tick,nach,N})
 let gerettet=false
 for(const z of reihe){
  if(gerettet&&z!==N.Personalportal)continue
  gerettet=false
  if(s.mode!=='play')break
  if(sw.seat==='car1'){
   steuern(s,m,tick,modus===1,fahrt)
   if(m.n===3)fahrt.rundgang?.({lauf,gehe,tick,nach,N})
   continue
  }
  if(sw.passed.car1&&z===N.Halten)continue
  if(len(p,z)>.55)gehe(z)
  if(s.mode==='play')fahrt.zwischenhalt?.({lauf,gehe,tick,nach,N,z})
  if(m.n===13&&z===N.Westfenster){
   sichern(s,modus,{lauf,nach,tick,N,option:fahrt})
   gerettet=true
   continue
  }
  if([4,8].includes(m.n)&&!sw.evidence&&['Schnitt','Regie','Aufnahmeraum','Schnittplatz','Filmarchiv'].includes(z.name)){
   // Der Spieler schwenkt zur sichtbaren Aufnahme. Die Auswertung erfolgt
   // im normalen Einsatz mit Sichtkegel, Blickhöhe und Verdeckung.
   for(const b of m.props.filter(b=>b.room===z.name&&['fern','mischpult','buehne','koffer'].includes(b.type))){
    if(sw.evidence)break
    tick(nach({...b,y:b.y+b.h*.25}))
   }
  }
  if(m.n===11&&z===N.Kulissenbau&&!sw.evidence){
   for(const b of buehnen(m)){
    tick(nach(vorlage(b)))
    if(sw.evidence)break
   }
   assert(sw.evidence,'Vergleich am Kulissenbau')
  }
  const ein=fahrtZiel(s,m)
  if(ein?.aktion==='ein'&&len(z,ein.pos)<.6){
   if(ein.id==='ac'&&ein.bedroht){
    // Im Raum ist noch ein Schütze. Erst den sichtbaren Gegner bekämpfen,
    // dann die Fernsteuerung übernehmen. Kein Wechsel am Zustand der Wache.
    // Von der Türkante verdeckt der Schrank den Funker. Der Platz
    // vor der Konsole bietet eine freie Schusslinie in den Raum.
    lauf({...N.Fernstation,z:N.Fernstation.z-.84})
    for(let j=0;j<120*14&&fahrtZiel(s,m)?.bedroht;j++){
     const e=s.enemies.find(e=>active(s,e)&&!e.board&&len(e,p)<9&&clear(s,eyes(p),visier(e)))
     const g=current(s.w)
     tick(e?{...nach(visier(e)),aim:true,pressed:j%10===0,fire:!!g.mag,
      reload:!g.mag&&!!g.reserve,...(!g.mag&&!g.reserve?{slot:s.w.slots.findIndex(w=>w?.mag)}:{})}:{})
    }
    assert(!fahrtZiel(s,m)?.bedroht,'Fernstation weiterhin unter Beschuss')
   }
   tick({use:true})
   if(['car2','tank'].includes(ein.id))steuern(s,m,tick,modus===1,fahrt)
   else{
    for(let t=0;sw.seat&&t<50000;t++){
     const q=fahrtZiel(s,m)
     tick({use:q?.aktion==='aus'&&sw.seat!=='ac'||sw.seat==='ac'&&sw.ride.flotte.find(v=>v.id==='ac').state==='halt',
      ...bordEingabe(s,m,fahrt)})
    }
    assert(!sw.seat,'Sonderausstieg '+ein.id)
   }
  }
  if(s.mode!=='play')break
  if([2,5,12].includes(sw.n)&&z===N[({2:'Fahrzeughalle',5:'Bildwagen',12:'Bildtechnik'})[sw.n]]&&
     (!sw.connected||sw.n===12&&sw.signal!==1||sw.n===5&&sw.bergung?.offen)){
   if(!sw.connected){tick({use:true});assert(sw.connected,'Anschluss')}
   // Den Anschluss wirklich verteidigen. Kontrollgänge erreichen auch die
   // Zufahrt und den zweiten Zugang, bis der letzte Bildteil übertragen ist.
   if(sw.n===12){
    assert.equal(sw.sendeschritt,2)
    // Die Sendung läuft vom Anschluss aus. Weder den Projektor noch
    // einen Bildschirm benutzen, nur echte Eingriffe vor Ort stoppen.
    for(let j=0;sw.signal<1&&j<12;j++){
     gehe(sw.unterbruch||j%2?N.Bildtechnik:N.Projektorgang)
     for(let i=0;i<540&&!sw.unterbruch&&sw.signal<1;i++)tick({})
    }
    assert.equal(sw.signal,1)
   }else if(sw.n===5){
    const r=[N.Brückenkopf,N.Bildwagen,N.Kehrplatz,N.Bildwagen]
    for(let j=0;sw.signal<1&&j<40;j++){
     if(sw.bergung?.offen&&!sw.bergung.zieht){
      lauf(buchse(sw,N.Bildwagen))
      tick({use:true})
     }else gehe(r[j%r.length])
    }
    assert.equal(sw.signal,1)
   }
  }
 }
 if(m.n===2){
  assert(sw.evidence&&sw.connected,'R17-Verladung oder Fahrzeugübernahme fehlt')
  assert(sw.abfahrt!=null&&sw.fluchtweg>=.1,'Keine sichtbare Abfahrt in der Fahrzeughalle')
 }
 if(leise){
  assert(!s.stats.shots&&!s.stats.kills&&!s.stats.detections&&!s.stats.alarms&&s.p.hp===100,'Villa entdeckt')
 }
 assert(sw.done,'Ziel nicht erreicht: '+s.op+' '+ort(p))
 const f=x=>x==null?null:+x.toFixed(2)
 assert(Math.abs(Object.values(zeiten).reduce((a,b)=>a+b,0)-sw.active+anfang)<.01,'Zeitbilanz')
 const bahn=m.n===13?{abwehr:gefechte.map(g=>[f(g.feuer),g.schuesse]),fokus:!!s.focusUsed,
  predatorBereitAb:sw.adlerauge.drohnen.bereitAb,fahrzeuge:sw.konvoi.map(v=>[v.id,v.zustand,!!v.abbruch,f(v.stand)]),
  m82:s.w.slots.filter(g=>g?.id==='m82').map(g=>[g.mag,g.reserve])}:{}
 return {id:m.id,modus,stufe:s.difficulty,...bahn,sicht,zeiten:Object.fromEntries(Object.entries(zeiten).map(([k,v])=>[k,f(v)])),
  ereignisse:sw.rows.map(r=>[f(r.from),f(r.first),r.end]),reserve:sw.reserve.map(q=>[q.id,q.status,f(q.ankunft)]),
  sekunden:+sw.active.toFixed(2),meter:+sw.meters.toFixed(1),hp:+s.p.hp.toFixed(1),abschuesse:s.stats.kills,alarm:s.stats.alarms,schuesse:s.stats.shots,phasen:sw.rows.map(r=>[+r.m.toFixed(1),+r.t.toFixed(2),+r.wait.toFixed(2),r.acts])}
}
if(process.argv[1]?.endsWith('swiss-weg.mjs')){
 const ids=(process.argv[2]||'1').split(','),modi=(process.argv[3]||'0').split(',')
 const stufen=(process.argv[4]||'normal').split(',')
 for(const num of ids)for(const mode of modi)for(const stufe of stufen){
  assert(['easy','normal','hard'].includes(stufe))
  const s=newGame(false,'swiss'+num.padStart(2,'0'));s.difficulty=stufe
  const lauf=spielen(s,+mode)
  assert.equal(lauf.stufe,stufe)
  assert.equal(s.sw.vorrat.profil,stufe)
  console.log(JSON.stringify(lauf))
 }
}
