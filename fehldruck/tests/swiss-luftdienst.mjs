// Reale Anmärsche, 120-Hz-Leerlauf mit KI und Ladeproben. Alle Abzweige
// unten beginnen in einem dieser Zustände. Einzelschäden und belegte
// Landeplätze sind ausdrücklich isolierte Proben der Fahrzeugreaktionen.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {dienstSchritt,validSwissDienst,uebergabe} from '../swiss-dienst.js'
import {transportTreffer,einschlagWagen} from '../swiss-konvoi.js'
import {sitz,ausstieg} from '../swiss-fuhrpark.js'
import {gegenangriff} from '../swiss-luftdienst.js'
import {kaliber,bordDaten} from '../swiss-bord.js'
import {eyes,len,dist,stand,face,wall,vec,clear,add} from '../space.js'
import {tore} from '../swiss-schattenried-feld.js'
import {injure} from '../combat.js'
import {vorEinstieg} from './swiss-fernstation.mjs'
const dt=1/120,stumm=()=>{},r=x=>+x.toFixed(3)
const daten={},beleg=process.argv.find(q=>q.startsWith('--beleg='))?.slice(8)
const alt=process.argv.find(q=>q.startsWith('--alt='))?.slice(6)
const zeit=s=>s.sw.n===6?s.sw.ride.flotte[0].pave.zeit:s.sw.flugplatz.sekunden
const v=(s,id)=>s.sw.konvoi.find(w=>w.id===s.op+'/'+id)
const anBord=(s,w)=>w.sitze.filter(i=>s.enemies[i].board===w.id)
const punkt=({x,y,z})=>[r(x),r(y),r(z)]
function laden(s){
 const raw=JSON.stringify(s),q=lesen(raw)
 assert(q,s.op+' bei '+r(zeit(s))+' s nicht ladbar, Dienst '+validSwissDienst(s,karte(s.op)))
 assert.deepEqual(q.sw.konvoi,JSON.parse(raw).sw.konvoi)
 assert.deepEqual(q.enemies.map(e=>e.posten),s.enemies.map(e=>e.posten))
 return q
}
function falsch(s,f){
 const q=structuredClone(s)
 f(q)
 assert.equal(lesen(JSON.stringify(q)),null,'Ungültiger Stand akzeptiert · '+String(f))
}
function bestand(n){
 const op=n===6?'swiss06':'swiss10',basis=n===6?38:40,plus=n===6?30:60
 const s=newGame(false,op),crew=s.enemies.slice(basis),anzahl=n===6?14:20
 s.difficulty='normal'
 assert.equal(s.sw.dienstVersion,3)
 assert.equal(s.sw.konvoi.length,anzahl)
 assert.equal(s.enemies.length,basis+plus)
 assert.equal(crew.filter(e=>e.board).length,n===6?20:46)
 assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
 assert.equal(new Set(s.sw.konvoi.map(w=>w.id)).size,anzahl)
 assert.equal(s.sw.reserve.length,3)
 for(const w of s.sw.konvoi){
  for(const [i,id] of w.sitze.entries()){
   assert.equal(s.enemies[id].board,w.id)
   assert.equal(s.enemies[id].seat,i)
   assert(len(sitz(w,i),s.enemies[id])<.001)
  }
  if(w.schuetze!=null)assert.equal(w.schuetze,w.sitze[1])
 }
 for(const e of crew.filter(e=>!e.board))for(const p of [e,e.sw.runde])assert(stand(s,p.x,p.y,p.z,.34),e.posten+' Stand')
 if(n===6){
  assert.equal(s.sw.konvoi.filter(w=>w.kind==='boat').length,6)
  assert.equal(s.sw.konvoi.filter(w=>w.kind==='ferry').length,1)
  assert.deepEqual(v(s,'boot3').sitze,[9,10])
 }else{
  assert.equal(s.sw.flugplatz.wagen.id,'swiss10/dienst')
  assert.deepEqual(v(s,'escort').sitze,[22,23,24])
  assert.deepEqual(v(s,'R3').sitze,[38,39])
  // Direktstrahl und dieselbe Sichtprobe wie beim Sprengradius.
  // Von der Einfahrt ist zuerst das noch geschlossene Rolltor erreichbar.
  for(const tor of tore){
   const w=v(s,tor.id),ziel={x:w.x,y:1.22,z:w.z}
   const vor=add({...tor,y:ziel.y},vec(face(ziel,tor)),2)
   const hit=wall(s,vor,vec(face(vor,ziel)),len(vor,ziel))
   assert.equal(hit.body?.tor,tor.id)
   assert(!clear(s,vor,ziel,.03,false,w.id))
  }
 }
 laden(s)
 for(const f of [
  q=>q.sw.konvoi.push({...q.sw.konvoi[0],id:q.op+'/fremd'}),
  q=>q.sw.konvoi[1].id=q.sw.konvoi[0].id,
  q=>q.sw.konvoi[6].sitze.reverse(),
  q=>q.sw.konvoi[6].schuetze=q.sw.konvoi[6].sitze[0],
  q=>delete q.sw.dienstVersion,
  q=>q.sw.dienstVersion=4,
  q=>q.enemies.pop(),
  q=>v(q,'transportheli').kurs.at(-1).x+=4,
  q=>v(q,'transportheli').ausgewichen=true,
  q=>v(q,'begleitheli').ausgewichen=true,
  q=>v(q,'transportheli').los=0,
  q=>q.enemies.at(-2).sw.rolle='falsch'
 ])falsch(s,f)
 const zeile=daten[op]={basis,plus,fahrzeuge:anzahl,neu:crew.map(e=>[e.posten,e.sw.arbeit,e.sw.rolle,e.board,e.seat])}
 if(alt){
  zeile.bestand=[]
  for(const art of ['aktiv','ohne'])for(const stand of ['start','flug']){
   const name=op.slice(-2)+'-'+art+'-'+stand+'.json'
   const a=lesen(readFileSync(join(alt,name),'utf8'))
   assert(a,'Alter Stand '+name)
   assert.equal(a.sw.dienstVersion,undefined)
   assert.equal(a.enemies.length,basis);assert.equal(a.sw.konvoi.length,6)
   assert.deepEqual(a.enemies.map(e=>e.posten),s.enemies.slice(0,basis).map(e=>e.posten))
   const ids=a.enemies.map(e=>e.posten)
   for(let i=0;i<120;i++)step(a,{},dt)
   if(a.mode==='play'){
    const q=lesen(JSON.stringify(a))
    assert(q,name+' erneut speichern')
    assert.deepEqual(q.enemies.map(e=>e.posten),ids);assert.equal(q.sw.konvoi.length,6)
   }
   zeile.bestand.push([name,a.mode,a.enemies.length,a.sw.konvoi.length])
  }
 }
 return zeile
}
function nullflug(n,info){
 const pfad=beleg&&join(beleg,'swiss'+String(n).padStart(2,0)+'-kontrollpunkte.json.gz')
 if(pfad&&process.argv.includes('--abzweige')){
  const {werte,protokoll}=JSON.parse(gunzipSync(readFileSync(pfad)))
  Object.assign(info,protokoll)
  return key=>{const q=lesen(werte[key]);assert(q,'Checkpoint '+key);return q}
 }
 const s=vorEinstieg(n),sw=s.sw,anfang=s.t,flug=sw.ride.flotte[0],werte={}
 const zeitpunkte=n===6?[14,33,57,73,81,88,94,105,120,143,153,167,176,190,209,234,242,250]:
  [0,10,22,23,25,31,42,50,55,60,81,95,110,124,132,145,149,152,165,177,210,233]
 const k=new Set(zeitpunkte),ursprung=s.enemies.map(e=>e.posten)
 let min=1e5,hof=0,alt=0,los=null
 const marken=[],kanten=[]
 step(s,{use:true},dt)
 for(let i=0;i<120*265&&s.mode==='play';i++){
  step(s,{},dt)
  if(flug.state!=='fahrt'&&los==null)continue
  los??=s.t
  const t=zeit(s)
  if(n===6){
   for(const a of sw.konvoi)if(a.kind==='boat')for(const b of sw.konvoi)if(b.kind==='boat'&&b.id<a.id)min=Math.min(min,dist(a,b))
   if(v(s,'rampe').rueckwaerts)hof+=dt
  }
  for(const w of sw.konvoi){
   if(w.anlass!=='luftdienst'&&w.id!=='swiss06/boot3'&&w.id!=='swiss06/R2')continue
   if(w.ausstieg&&w.ausstieg.u>.69&&!werte[w.id]){
    werte[w.id]=JSON.stringify(laden(s))
    marken.push([r(t),w.id,w.ausstieg.figur,r(w.ausstieg.u)])
   }
   if(w.anlass==='luftdienst'&&w.kind==='van'&&w.sitze.some(j=>s.enemies[j].ausstieg)&&w.ausstieg&&!werte[w.id+'-teil']){
    werte[w.id+'-teil']=JSON.stringify(laden(s))
   }
   if(w.id==='swiss06/rampe'&&w.fahrt===8&&w.z>217&&!werte.ausfahrt)werte.ausfahrt=JSON.stringify(laden(s))
  }
  if(k.delete(Math.floor(t)))werte[Math.floor(t)]=JSON.stringify(laden(s))
  if(t-alt>=1){
   alt=t
   kanten.push([r(t),...sw.konvoi.map(w=>[w.id.slice(8),...punkt(w),w.fahrt,w.zustand,r(w.speed),r(w.turret)])])
  }
  if(s.t-anfang>258)break
 }
 assert.equal(s.mode,'play')
 assert.equal(k.size,0,'Nicht alle Kontrollpunkte erreicht')
 assert.deepEqual(s.enemies.map(e=>e.posten),ursprung)
 if(n===6){
  assert(min>=7,'Bootsabstand '+min);assert(hof>10)
  const lkw=v(s,'rampe')
  assert.equal(lkw.fahrt,lkw.kurs.length);assert.equal(lkw.x,2260)
  assert.equal(flug.state,'halt')
  for(const id of ['boot3','R2']){
   const w=v(s,id);assert.equal(w.zustand,'abgesetzt')
   for(const j of w.sitze)assert(!s.enemies[j].board&&s.enemies[j].ausstieg>w.stand)
  }
  info.abstand=r(min);info.rueckwaerts=r(hof);info.huelle=r(flug.hp)
 }else{
  assert.equal(uebergabe(s).length,2)
  for(const id of ['trupp1','trupp2','trupp3','trupp4']){
   const w=v(s,id)
   assert.equal(w.fahrt,w.kurs.length);assert.deepEqual(anBord(s,w),[w.sitze[0]])
   const trupp=w.sitze.slice(1).map(j=>s.enemies[j])
   for(const [i,e] of trupp.entries()){
    assert(e.ausstieg>(i?trupp[i-1].ausstieg:w.stand))
    assert(e.angekommen>e.ausstieg||e.einsatz?.length)
    assert(dist(e,ausstieg(w,i+1))>2)
   }
   const teil=lesen(werte[w.id+'-teil'])
   assert(teil&&anBord(teil,v(teil,id)).length===4)
  }
  for(const id of ['panzer1','panzer2','schuetze1','schuetze2']){
   const w=v(s,id);assert.equal(w.fahrt,w.kurs.length);assert.equal(w.zustand,'Posten')
   assert(kanten.some(a=>a.some(q=>q[0]===id&&q[6]>2&&Math.abs(q[7]-w.yaw)>.08)))
  }
  info.geleit=uebergabe(s);info.nachhut=s.enemies.filter(e=>e.sw.nachhut).map(e=>[e.posten,r(e.aufbruch-los),e.sw.nachhut,punkt(e)])
 }
 const hub=v(s,'transportheli')
 assert.equal(hub.zustand,'abgesetzt')
 assert.deepEqual(anBord(s,hub),[hub.sitze[0]])
 info.sitze=marken;info.kontrollpunkte=Object.keys(werte)
 info.fahrten=sw.konvoi.map(w=>({id:w.id,sitze:w.sitze,schuetze:w.schuetze,zustand:w.zustand,anBord:anBord(s,w),
  ab:w.start==null?null:r(w.start-los),an:w.stand==null?null:r(w.stand-los),weg:r(w.strecke),ende:punkt(w),ausstieg:w.sitze.map(j=>s.enemies[j].ausstieg==null?null:r(s.enemies[j].ausstieg-los))}))
 if(beleg)writeFileSync(join(beleg,s.op+'-ohne.json'),JSON.stringify({info,kanten}))
 if(pfad)writeFileSync(pfad,gzipSync(JSON.stringify({werte,protokoll:info})))
 return key=>{const q=lesen(werte[key]);assert(q,'Checkpoint '+key);return q}
}
function ablauf(s,dauer,prüfen,welt=false){
 const m=karte(s.op)
 for(let i=0;i<Math.round(dauer*120);i++){
  if(welt)step(s,{},dt)
  else{s.t+=dt;dienstSchritt(s,m,dt,stumm)}
  prüfen?.(s)
 }
 assert(validSwissDienst(s,m),'Dienst nach Einzelprobe')
 return s
}
const schaden=(s,w,betrag=999)=>transportTreffer(s,w,betrag,stumm)
function bodenprobe(s,id){
 const w=v(s,id),p=punkt(w)
 assert.equal(w.zustand,'bereit')
 schaden(s,w);ablauf(s,2)
 assert.equal(w.zustand,'Wrack')
 assert.deepEqual(punkt(w),p);assert.deepEqual(anBord(s,w),w.sitze)
}
function landung(s,doppelt=false){
 const h=v(s,'transportheli'),n=s.sw.n,ziele=n===6?[[2106,311],[2170,315]]:[[60,-58],[40,-84]]
 // Ein stehendes, ausgefallenes Fahrzeug auf der Landefläche.
 // In der eigentlichen Mission sind es Wracks aus dem vorherigen Gefecht.
 for(const i of doppelt?[0,1]:[0]){
  const w=v(s,(n===6?['radpanzer','streife']:['schuetze2','streife2'])[i])
  Object.assign(w,{x:ziele[i][0],z:ziele[i][1],y:0,hp:0,defekt:true,speed:0,zustand:'Wrack'})
 }
 ablauf(s,65)
 assert(h.ausgewichen)
 assert.equal(h.abbruch===true,doppelt)
 if(doppelt){
  assert.equal(h.zustand,'Posten');assert(len(h,h.ursprung)<.01)
  assert.deepEqual(anBord(s,h),h.sitze)
 }else{
  assert.equal(h.zustand,'abgesetzt');assert.equal(h.x,ziele[1][0])
  assert.deepEqual(anBord(s,h),[h.sitze[0]])
 }
 const kopie=structuredClone(s);v(kopie,'transportheli').kurs.at(-1).x+=.5
 assert(!validSwissDienst(kopie,karte(s.op)))
 return [h.zustand,punkt(h),anBord(s,h)]
}
function pruefen(n){
 const info=bestand(n)
 console.log('Bestand',n,info.fahrzeuge,info.plus)
 if(process.argv.includes('--r2')){
  if(n!==10)return
  const s=vorEinstieg(n),h=v(s,'R2')
  assert(!s.sw.seat&&s.sw.flugplatz.start==null&&h.hp>0)
  const alt=[...h.sitze],vorher={t:r(s.t),zustand:h.zustand,stand:punkt(h)}
  schaden(s,h)
  const neu=laden(s),kennung=neu.enemies.map(e=>e.posten)
  step(neu,{use:true},dt)
  for(let j=0;j<254*120&&neu.mode==='play';j++){
   step(neu,{},dt)
   if(j%600===0){
    assert.equal(neu.sw.konvoi.filter(q=>q.kind==='heli').length,3)
    assert.deepEqual(v(neu,'R2').sitze,alt)
    assert.equal(v(neu,'R2').hp,0)
   }
  }
  assert.equal(neu.mode,'play')
  assert.deepEqual(neu.enemies.map(e=>e.posten),kennung)
  assert.equal(v(neu,'R2').zustand,'Wrack')
  assert.equal(v(neu,'transportheli').zustand,'abgesetzt')
  assert.equal(v(neu,'begleitheli').zustand,'abgefahren')
  laden(neu)
  const nachher={t:r(neu.t),orbit:r(zeit(neu)),personen:neu.enemies.length,helis:neu.sw.konvoi.filter(w=>w.kind==='heli')
    .map(w=>({id:w.id,sitze:w.sitze,hp:w.hp,zustand:w.zustand}))}
  console.log('R2 vor Fernstation',vorher,nachher)
  if(beleg)writeFileSync(join(beleg,'swiss10-R2.json'),JSON.stringify({vorher,nachher},null,2))
  return
 }
 if(process.argv.includes('--bestand'))return
 const stand=nullflug(n,info)
 console.log('Nullflug',n,info.sitze)
 info.reaktionen=reaktionen(n,stand)
 console.log('Abzweige',n,info.reaktionen)
 if(beleg)writeFileSync(join(beleg,'swiss'+String(n).padStart(2,0)+'-dienst.json'),JSON.stringify(info,null,2))
}
function reaktionen(n,get){
 const see=n===6,teil={}
 bodenprobe(get(see?33:60),'begleitheli')
 bodenprobe(get(see?143:95),'transportheli')
 for(const [name,t] of [['begleitheli',see?57:95],['transportheli',see?167:132]]){
  const s=get(t),w=v(s,name),hoehe=w.y
  assert(hoehe>7)
  schaden(s,w);ablauf(s,8)
  assert.equal(w.zustand,'Wrack');assert(w.y<hoehe);assert.equal(w.door,0)
  assert.deepEqual(anBord(s,w),w.sitze)
  if(see&&name==='transportheli')assert(w.gesunken!=null&&w.y<0)
  teil[name+'Absturz']={vorher:hoehe,wrack:punkt(w),wasser:w.gesunken!=null}
 }
 teil.ersatz=landung(get(see?167:132))
 teil.abgedreht=landung(get(see?167:132),true)
 if(see){
  for(const t of [81,'ausfahrt']){
   const s=get(t),lkw=v(s,'rampe'),vorher=punkt(lkw)
   schaden(s,lkw);ablauf(s,3,null,true)
   const fort=laden(s)
   ablauf(fort,40,null,true)
   const w=v(fort,'rampe'),folger=v(fort,'transporter')
   assert.equal(w.zustand,'Wrack')
   assert.deepEqual(anBord(fort,w),w.sitze)
   assert.equal(w.speed,0)
   if(t==='ausfahrt')assert(folger.umfahrung)
   assert.equal(folger.zustand,'abgesetzt')
   teil[t]={vorher,wrack:punkt(w),umfahrung:!!folger.umfahrung}
  }
  const b=get(143),boot=v(b,'boot3'),geschwindigkeit=boot.speed,weg=boot.strecke
  assert(geschwindigkeit>2);schaden(b,boot);ablauf(b,4)
  assert.equal(boot.speed,0);assert.equal(boot.zustand,'Wrack')
  assert(boot.strecke>weg&&boot.strecke<weg+geschwindigkeit*2)
  assert.deepEqual(anBord(b,boot),[9,10]);assert.equal(boot.door,0)
  teil.boot3={v:r(geschwindigkeit),auslauf:r(boot.strecke-weg),insassen:anBord(b,boot)}
  const c=get(14),k=v(c,'R1'),e=c.enemies[k.schuetze],salven=k.salven||0
  injure(c,e,999,eyes(e),'m82',stumm,{owner:'player',direct:true})
  assert.equal(e.hp,0);ablauf(c,8,null,true);assert.equal(k.salven||0,salven)
  assert(k.speed>0&&k.hp);laden(c)
  teil.schuetze=[k.schuetze,salven,k.salven||0]
 }else{
  // Die Proben laufen auf voneinander unabhängigen Kopien, damit der
  // Einschlag auf den ersten Wagen keine spätere Beschusslage vortäuscht.
  for(const [id,t,rest] of [['trupp1',10,5],['trupp2','swiss10/trupp2-teil',3],['trupp3',132,1],['transportheli',149,1]]){
   const s=get(t),w=v(s,id),vorher=anBord(s,w),rahmen=w.ausstieg?.figur
   if(rahmen!=null){
    for(let j=0;j<240&&w.ausstieg?.u<.7;j++)step(s,{},dt)
    assert(w.ausstieg?.u>=.7&&w.ausstieg.figur===rahmen)
   }
   schaden(s,w);ablauf(s,4,null,true)
   const neu=laden(s)
   assert.equal(w.zustand,'Wrack')
   assert.equal(anBord(s,w).length,rest)
   assert.deepEqual(anBord(neu,v(neu,id)),anBord(s,w))
   if(rahmen!=null)assert(!s.enemies[rahmen].board&&s.enemies[rahmen].ausstieg)
   teil[id]={vorher,rahmen,nachher:anBord(s,w)}
  }
  const f=get(10),fahrzeug=v(f,'trupp1'),fahrer=f.enemies[fahrzeug.sitze[0]]
  injure(f,fahrer,999,eyes(fahrer),'m82',stumm,{owner:'player',direct:true})
  ablauf(f,12,null,true);laden(f)
  assert(fahrzeug.defekt&&fahrzeug.speed===0&&!fahrer.hp&&fahrzeug.fahrt<fahrzeug.kurs.length)
  assert(!gegenangriff(f).gruppen.includes(fahrzeug.id))
  teil.fahrer=[fahrer.posten,...punkt(fahrzeug),anBord(f,fahrzeug)]
  teil.wirkung=[]
  for(const id of ['panzer1','schuetze1'])for(const art of kaliber){
   const s=get(95),w=v(s,id),kraft=bordDaten[art][3]
   let anzahl=0
   while(w.hp&&anzahl<60){einschlagWagen(s,w.id,kraft,stumm);anzahl++}
   assert.equal(anzahl,Math.ceil(w.maxHP/(kraft<66?.2*kraft:kraft)))
   teil.wirkung.push([id,art,kraft,anzahl])
  }
  const g=get(95),p=v(g,'panzer1')
  einschlagWagen(g,p.id,bordDaten.spreng[3],stumm,undefined,true)
  assert(p.hp>0&&p.waffenausfall)
  const t=g.t;ablauf(g,10,null,true)
  assert(!g.sw.protokoll.some(q=>q.id===p.id&&q.aktion==='Deckungsfeuer'&&q.t>t))
  laden(g)
 }
 return teil
}
for(const n of [6,10])if(!process.argv.includes('--nur-'+(n===6?10:6)))pruefen(n)
