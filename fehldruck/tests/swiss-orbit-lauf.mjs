// Der Fahrer benutzt ausschliesslich reguläre Eingaben. Die Sichtprobe
// prüft nicht nur die Kamera, sondern die wirkliche erste getroffene Hülle.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {newGame} from '../mission.js'
import {lesen,lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {flugauftrag,flugbericht} from '../swiss-flugplatz.js'
import {flugwarnung} from '../swiss-flugabwehr.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {bordDaten,optikFaktor} from '../swiss-bord.js'
import {add,angle,clamp,clear,dist,face,len,vec} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {nachfuehren,sichtfenster} from './swiss-fahrer.mjs'
const rund=n=>+n.toFixed(3)
const imEinsatz=(s,w)=>w.hp>0&&!w.escaped&&!w.defekt&&!w.gone&&w.zustand!=='bereit'&&
 !['abdrehen','abgesetzt','Wrack'].includes(w.zustand)&&w.sitze.some(j=>s.enemies[j]?.hp>0&&s.enemies[j].board===w.id)

export function steuerung(art){
 if(art==='abbruch')return s=>({use:s.sw.flugplatz.sekunden>42.2})
 if(art==='trupp')return (s,v,m)=>{
  const t=s.sw.flugplatz.sekunden
  const [ziel,ab,schuss]=t<28?['trupp1',12,0]:t<68?['trupp2',54.63,1]:t<148?['trupp3',132,2]:['trupp4',Infinity,3]
  return nachfuehren(s,m,s.sw.konvoi.find(w=>w.id==='swiss10/'+ziel),'schwer',2,t>=ab&&s.sw.ride.schuss===schuss)
 }
 const schnell=art==='schnell',schwach=art==='schwach'
 const seed=+(art.slice(-1))||4,ruhe=art==='ohne',intervall=schnell?10:schwach?56:36
 let ziel,seit=0,schwenk=0,alt=0
 function auswahl(s,m,b){
  const lager=s.sw.flugplatz,optionen=[]
  const pruefen=(q,z,id,wert)=>{
   const d=len(b,z),diff=Math.abs(angle(face(b,z)-b.yaw))
   optionen.push({q,z,id,wert:wert-d*.002-diff*.39+(ziel?.q===q?1.25:0)})
  }
  for(const w of s.sw.konvoi){
   if(!imEinsatz(s,w)||!sichtfenster(s,m,w))continue
   // Normale und ungenaue Läufe reagieren erst auf den sichtbaren Anflug.
   if(!schnell&&w.anlass==='luftdienst'&&w.kind==='heli'&&(w.y<10||s.t-w.start<(schwach?24:12)))continue
   const id=w.id.slice(8)
   const wert=w.weiter?8:w.kind==='heli'&&w.y>1?6:w.kind==='tank'?5:w.kind==='apc'?4.8:
    w.speed>0?4.3:3.4
   pruefen(w,w,id,wert)
  }
  for(const e of s.enemies){
   if(e.hp<=0||e.escaped||e.resigned||e.board||e.ko||e.disarmed||e.y>1)continue
   const z={x:e.x,y:e.y+1.13-(e.duck||0),z:e.z}
   if(len(b,z)>490||dist(lager.wagen,z)<10||dist(b,z)<21||!clear(s,b,z,.21))continue
   pruefen(e,z,e.posten,4)
  }
  const neu=optionen.sort((a,b)=>b.wert-a.wert)[0]
  if(neu?.q!==ziel?.q)seit=s.t
  ziel=neu
 }
 return (s,v,m)=>{
  const b=fahrtBlick(s,m),f=s.sw.flugplatz,t=f.sekunden
  if(schwenk++%intervall===0)auswahl(s,m,b)
  const q=ziel?.q
  if(!q||q.hp<=0||q.escaped||q.defekt||q.board)return {zoomStep:v.stufe?-1:0}
  const fuss=!!q.sw,schwer=['tank','apc'].includes(q.kind)
  const waffe=schwer||schnell&&!fuss?'schwer':fuss||q.kind==='heli'?'minigun':'spreng'
  const d=len(b,q),zeit=d/bordDaten[waffe][2]
  // Begrenzte Reaktion und eine unvollkommene Schätzung des Vorhalts.
  // Der Fahrer kennt weder den nächsten Wegpunkt noch die Abfahrtszeiten.
  const fehler=schnell?.07:schwach?6.2:2.45,vorhalt=schnell?1:schwach?.35:.82+.14*Math.sin(t*.42+seed)
  const z=add({x:q.x,y:q.y+(fuss?1.13-(q.duck||0):schwer?1.45:1.21),z:q.z},
   vec(q.yaw),vorhalt*(fuss?q.walk||0:q.speed||0)*zeit)
  z.x+=fehler*Math.sin(t*1.7+seed*2.22)
  z.z+=fehler*Math.cos(t*2.01+seed)
  const dx=angle(face(b,z)-b.yaw),dy=Math.atan2(z.y-b.y,dist(b,z))-b.pitch
  const k=optikFaktor(s),max=schnell?.036:schwach?.012:.0175
  const hin=Math.abs(dx)<.1&&Math.abs(dy)<.085,stufe=hin?(fuss||d>355?2:1):0
  const nah=Math.abs(dx)*d<1.34&&Math.abs(dy)*d<1.16
  const wechseln=v.waffe!==waffe&&s.t>=alt
  if(wechseln)alt=s.t+(schnell?.032:.165)
  const g=v.bord[waffe],fire=!ruhe&&s.t-seit>(schnell?.10:schwach?1.7:.79)&&nah&&
    !g.reload&&!g.hot&&!v.sperre&&v.waffe===waffe&&(waffe!=='schwer'||!v.abzug)
  return {dx:clamp(dx/k,-max,max),dy:clamp(dy/k,-max,max),zoomStep:Math.sign(stufe-v.stufe),
   alt:wechseln,fire,pressed:fire&&!v.abzug}
 }
}

export function orbitLauf(art,ordner){
 const s=newGame(false,'swiss10'),m=karte(s.op),f=s.sw.flugplatz
 s.difficulty='normal'
 const fahrer=steuerung(art),folge=[],boden=[],meldung=[],abschnitte=[],wechsel=[],letzter={},trupps=[]
 const ereignisse=[],panzer=[],reaktion=[],bilder=new Set()
 const datei=ordner+'/10-'+art
 mkdirSync(ordner,{recursive:true})
 const speichern=(art,s)=>{
  const raw=JSON.stringify(s)
  assert(lesen(raw),'Kontrollpunkt '+art+' bei '+s.t)
  writeFileSync(datei+'-'+art+'.json',raw)
 }
 let an,aus,spitze=0,maxStand=0,letzteStufe,aktiv=0,ausloeser,vorher=0
 const alarm={}
 const spur=spielen(s,art==='normal2'?1:0,(e,g)=>{
  if(e.type==='say'&&e.speaker==='Flugplatz'||e.type==='hint')meldung.push([rund(g.t),e.text])
  if(e.type==='shot'&&e.bord)aktiv++
  if(e.type==='sound'&&['raketenstart','flares','flugtreffer','bord_zerstoert','bord_geschuetz','bord_antrieb'].includes(e.name))
   ereignisse.push([rund(f.sekunden),e.name])
 },{ziele:[],vorTakt(g,i){
  const v=eigeneFahrt(g)
  if(v.state!=='fahrt'){
   if(an!=null)boden.push({...i})
   return
  }
  if(an==null){an=g.t;speichern('start',g)}
  const info=flugauftrag(g)
  Object.assign(i,fahrer(g,v,m))
  const warn=flugwarnung(g)
  if(warn?.anflug&&warn.bereit&&warn.rest<2.28)i.flare=true
  if(info.fertig){i.use=true;ausloeser='entschieden'}
  if(art==='normal1'||art==='ohne'){
   for(const key of [warn?.lock?'erfassung':null,warn?.anflug?'anflug':null,
     info.bogen===2&&f.trupp.warnung.some(t=>t!==null&&f.sekunden-t<6)?'helimeldung':null,
     f.fuss.some(d=>d>10)&&f.ergebnis==='offen'?'trupp':null,
     info.gerettet===3?'gerettet':null]){
    if(key&&!bilder.has(key)){bilder.add(key);speichern(key,g)}
   }
  }
  folge.push({...i})
  aus=g.t+1/120
  if(folge.length%120===1){
   if(folge.length%3600===1)maxStand=Math.max(maxStand,JSON.stringify(g).length)
   const b=fahrtBlick(g,m)
   const sichtbar=g.sw.konvoi.filter(q=>imEinsatz(g,q)&&sichtfenster(g,m,q)).map(q=>q.id.slice(8))
   const boden=g.enemies.filter(e=>e.hp>0&&!e.board&&!e.resigned&&!e.escaped&&e.y<1&&
    len(b,e)<500&&clear(g,b,{x:e.x,y:e.y+1.11,z:e.z},.1)).length
   reaktion.push([rund(f.sekunden),info.bogen,sichtbar,boden,!!warn?.lock||!!warn?.anflug])
   panzer.push([rund(f.sekunden),...g.sw.konvoi.filter(q=>q.kind==='tank').map(q=>[q.hp,!!q.waffenausfall,!!q.antriebAus])])
   abschnitte.push([rund(f.sekunden),rund(v.meter),...['x','y','z','yaw','pitch','fov'].map(k=>rund(b[k])),info.auftrag,info.gegenangriff.gruppen])
  }
  spitze=Math.max(spitze,g.sw.ride.flug.length)
  if(v.stufe!==letzteStufe){wechsel.push([rund(f.sekunden),v.stufe]);letzteStufe=v.stufe}
  for(const w of g.sw.konvoi){
   const sitze=w.sitze.filter(j=>g.enemies[j].board===w.id&&g.enemies[j].hp>0)
   const key=w.id+'/'+w.zustand+'/'+sitze.length
   if(!(key in letzter))letzter[key]=[rund(f.sekunden),rund(w.x),rund(w.y),rund(w.z),w.hp,sitze]
  }
  if(!vorher&&f.sekunden>=126){speichern('flug',g);vorher=1}
  if(art==='schnell')for(const id of ['panzer2','trupp4','laster2','escort','R3']){
   const w=g.sw.konvoi.find(v=>v.id==='swiss10/'+id)
   if(w.start!=null&&!(id in alarm)){
    alarm[id]={start:rund(w.start-f.start),plan:w.los,abTakt:folge.length-1}
    speichern('alarm-'+id,g)
   }
  }
 },zuFuss(g,i){
  if(art==='trupp'&&an!=null&&!trupps.length){
   for(const w of g.sw.konvoi.filter(q=>q.id.startsWith('swiss10/trupp'))){
    trupps.push({id:w.id,x:w.x,z:w.z,hp:w.hp,zustand:w.zustand,beteiligte:w.sitze.map(j=>{
     const e=g.enemies[j]
     return {id:e.posten,anBord:!!e.board,ausstieg:e.ausstieg,auftrag:e.einsatz,erreicht:e.befehl,hp:e.hp,x:e.x,z:e.z}
    })})
   }
   speichern('boden',g)
  }
  if(an!=null)boden.push({...i})
 }})
 assert(s.sw.done&&s.mode==='report')
 if(art==='abbruch'){
  assert(f.abbruch>42.2&&f.abbruch<42.22)
  assert.equal(f.ergebnis,'abbruch')
  assert.match(flugbericht(s,0),/vorzeitig beendet/)
  assert.doesNotMatch(flugbericht(s,0),/Westhangar über den Rollweg erreicht/)
  assert.equal(f.funk.abbruch,f.abbruch)
  ausloeser='abbruch'
 }else assert.equal(f.abbruch,null)
 assert.equal(s.sw.konvoi.length,20)
 if(art==='trupp'){
  console.log(JSON.stringify(trupps))
  assert.equal(aktiv,3)
  assert.deepEqual(trupps.map(w=>w.hp),[0,0,0,194])
  assert.deepEqual(trupps.map(w=>w.beteiligte.filter(e=>e.ausstieg).length),[0,1,4,4])
  assert.equal(new Set(trupps.flatMap(w=>w.beteiligte.map(e=>e.id))).size,20)
 }
 const storage=new Map(),l=lauf({getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)})
 const ausgabe=l.ziel(s),neu=l.weiter()
 assert.equal(neu.op,'swiss11')
 assert.deepEqual(neu.sw.carry,ausgabe.carry)
 const daten={id:s.op,modus:art,gesamt:spur.sekunden,an:rund(an),aus:rund(aus),flug:rund(aus-an),ende:f.ende,
  ausloeser:ausloeser||'Orbitende',zustand:s.mode,meldungen:meldung,flugplatz:f,schuesse:aktiv,spitze,maxStand,
  eingaben:folge.length,boden:boden.length,zoom:wechsel,uebernahme:ausgabe.carry,bewegung:letzter,abschnitte,trupps,
  bericht:flugbericht(s,ausgabe.carry.length),alarm,ereignisse,reaktion,panzer,
  bestand:s.sw.konvoi.map(w=>[w.id,w.zustand,rund(w.strecke),w.hp,w.sitze]),
  lebend:s.enemies.filter(e=>e.hp>0&&!e.escaped&&!e.resigned).map(e=>[e.posten,e.board||'',rund(e.x),rund(e.z),rund(e.hp)])}
 writeFileSync(datei+'-info.json',JSON.stringify(daten))
 writeFileSync(datei+'.json.gz',gzipSync(JSON.stringify(folge)))
 writeFileSync(datei+'-boden.json.gz',gzipSync(JSON.stringify(boden)))
 console.log(JSON.stringify({art,gesamt:spur.sekunden,flug:daten.flug,ende:f.ende,crew:f.ergebnis,schuesse:aktiv,spitze,maxStand,
  lebend:daten.lebend.length,thun:ausgabe.carry.map(w=>w.id)}))
}
if(process.argv[1]?.endsWith('swiss-orbit-lauf.mjs')){
 const ordner=process.argv[2]
 assert(ordner,'Lokaler Belegordner ausserhalb des Spiels erforderlich')
 for(const art of process.argv.length>3?process.argv.slice(3):['normal1','normal2','normal3','schnell','schwach','ohne'])orbitLauf(art,ordner)
}
