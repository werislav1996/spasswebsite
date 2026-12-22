// Die sechs Wege benutzen den Testspieler aus swiss-weg. Nur Eingaben,
// Laden eines echten Kontrollpunkts und Beobachtungen im normalen step().
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {spielen} from './swiss-weg.mjs'
import {aussicht} from './bern-kulisse.mjs'
import {lauf,lesen} from '../swiss-lauf.js'
import {kapitel,nachfolger} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {step,focus} from '../mission.js'
import {len,angle,face,dist,eyes,clear} from '../space.js'
import {active} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {current} from '../weapons.js'

const m=karte('swiss12'),N=m.nodes
assert.equal(m.name,'Eidgenosse')
assert.equal(kapitel(m),'13 Eidgenosse')
assert.equal(nachfolger(11),12)
assert.equal(nachfolger(12),null)
const lift='Aareufer|Uferlift|Lauben|Marktgasse|Passage',treppe='Aareufer|Ufertreppe|Setzerei|Zeitungsbüro|Passage'
const oben='Café|Hoftreppe|Dachatelier|Laubengang|Drucksaal',unten='Hofgasse|Innenhof|Hofeingang'
const technik='Projektorgang|Projektortrakt|Schaltraum|Seitenausgang',foyer='Seitensteg|Publikumsfoyer|Terrassentreppe'
const ende='Dachterrasse|Blick auf die Druckerei'
const wege={
 A:lift+'|'+oben+'|Glasbrücke|Rang|Seitentreppe|Bühne|Bildtechnik|Bühne|'+foyer+'|'+ende,
 B:treppe+'|'+unten+'|Bildtechnik|'+technik+'|'+ende,
 C:lift+'|'+unten+'|Kulissen|Bühne|Bildtechnik|Seitensteg|Publikumsfoyer|Presselounge|Maske|Terrassentreppe|'+ende,
 D:treppe+'|Marktgasse|Passage|'+oben+'|Pförtnerraum|Glasbrücke|Kulissen|Bühne|Rang|Seitensteg|Projektorgang|Bildtechnik|'+foyer+'|'+ende,
 E:'Aareufer|Uferlift|Laubenausgang|'+treppe+'|'+unten+'|Kulissen|Bühne|'+foyer+'|'+ende+'|Publikumsfoyer|Projektortrakt|Projektorgang|Bildtechnik|'+technik+'|'+ende,
 F:treppe+'|'+oben+'|Glasbrücke|Kulissen|Bühne|Bildtechnik|'+technik+'|Dachterrasse|Seitenausgang|Schaltraum|Projektortrakt|Publikumsfoyer|Terrassentreppe|'+ende
}
const r=x=>Number(x.toFixed(3)),prefix='nassfutter.fehldruck.swissman.v1.'
const ausgabe=process.argv[3]
if(ausgabe)mkdirSync(ausgabe,{recursive:true})
for(const id of process.argv[2]||'ABCDEF'){
 // Vor Adlerauge war Rang 12 bereits Bern. Das alte Profil ohne Ende
 // gibt beim ersten Öffnen das Finale frei und behält den alten Schlüssel.
 const db=new Map([[prefix+'kapitel','12']])
 const speicher={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
 const l=lauf(speicher)
 assert.equal(l.frei(),13)
 assert.equal(l.fertig(),false)
 assert.deepEqual(JSON.parse(db.get(prefix+'freigabe.v2')),{version:2,rang:13,ende:false})
 const probe=id==='B'
 if(probe)assert(l.schreibe(l.start(12,false,'normal')))
 const vorher=new Map(db)
 let s=l.start(12,probe,'normal'),leitweg=wege[id].split('|'),neu=false,speichern=false
 assert.equal(s.op,'swiss12')
 let start,unterbrochen,weiter,pegel,obenVorher=false,abfahrt,umkehr=false,gesprungen=false
 const schutz=Symbol('Deckung'),warten=Symbol('Abwarten'),laden=Symbol('Kontrollpunkt'),punkte=[],angebote=new Set(),vorlauf=[]
 const sicht=aussicht(m)
 let takt=0,gefahr=0
 const bild=(s,typ)=>{
  if(!ausgabe)return
  const pfad=join(ausgabe,typ)
  mkdirSync(pfad,{recursive:true})
  const nummer=String(Math.round(s.t*120)).padStart(7,'0')
  writeFileSync(join(pfad,nummer+'.json'),JSON.stringify(s))
 }
 function eingabe(q,i){
  const {p,sw}=q
  if(id==='F'&&!gesprungen&&p.y>5.36&&p.z>107&&p.x< -249&&p.ground){
   i.jump=true;gesprungen=true
  }
 }
 function beobachte(q,i){
  const {sw,p,t}=q
  if(sw.connected&&sw.signal<1&&!sw.unterbruch)gefahr+=1/120
  if(sw.abzug!=null)sicht.pruefe(q)
  if(++takt%10===0){
   if(id==='F'&&!neu&&p.y>4.7&&p.z>104&&p.x< -247)bild(q,'podest')
   if(id==='C'&&sw.connected&&sw.signal<1&&ausgabe){
    if(!weiter){
     vorlauf.push(JSON.stringify(q))
     if(vorlauf.length>(unterbrochen?32:14))vorlauf.shift()
    }
    if(unterbrochen&&t<unterbrochen+2.4)bild(q,'kontakt')
    if(weiter&&t<weiter+1.8)bild(q,'loesen')
   }
   if(id==='A'&&p.x>174&&p.y>=24)bild(q,'bericht')
   if(ausgabe&&['A','B'].includes(id)&&sw.abzug!=null&&t-sw.abzug<10&&takt%120===0)
    bild(q,'aussicht-'+id)
   if(id==='D'&&p.x> -221&&p.x<43){
    const f=focus(q)
    if(f?.key==='loot')angebote.add(f.pos.gun.id)
   }
  }
  if(id==='E'&&!sw.connected&&len(p,m.exit)<3.2){
   assert(!sw.done&&!sw.abzug&&q.mode==='play');obenVorher=true
  }
  if(id==='C'&&sw.connected&&start==null){start=t;throw schutz}
  if(id==='C'&&sw.connected&&!unterbrochen&&len(p,N.Pförtnerraum)<.56&&t-start<46&&i)throw warten
  if(sw.connected)start??=t
  if(sw.unterbruch&&!unterbrochen){
   unterbrochen=t;pegel=sw.signal
   for(const raw of vorlauf)bild(JSON.parse(raw),'kontakt')
   assert(q.enemies.filter(e=>e.amKabel).length===1)
  }
  if(sw.unterbruch&&!weiter)assert.equal(sw.signal,pegel)
  if(!sw.unterbruch&&unterbrochen&&!weiter){
   weiter=t;assert(sw.signal>=pegel)
   for(const raw of vorlauf)bild(JSON.parse(raw),'loesen')
  }
  if(sw.abzug!=null){
   abfahrt??=sw.abzug;assert.equal(sw.abzug,abfahrt)
   if(p.y<13)umkehr=true
  }
  if(speichern){
   assert(l.schreibe(q));speichern=false
   throw laden
  }
 }
 for(;;){
  try{
   spielen(s,0,(e,q)=>{
    if(e.type!=='swissSave')return
    punkte.push([q.checkpoint,r(q.t)])
    if(id==='F'&&!neu&&q.checkpoint===3)speichern=true
   },{leitweg,zuFuss:eingabe,nachTakt:beobachte})
   break
  }catch(error){
   if(error===schutz){
    leitweg=['Bühne','Kulissen','Glasbrücke','Drucksaal','Pförtnerraum']
    continue
   }
   if(error===warten){
    // Aus der Deckung den Weg von R3 abwarten. Anschliessend über
    // die Bühnentür zurück und den Anschluss mit normalem Feuer decken.
    while(!s.sw.unterbruch&&s.sw.signal<1&&s.t-start<85){
     const p=s.p,g=current(s.w),ziel=N.Bildtechnik
     // Die Bühnenwache abwehren. R3 bleibt hinter der Regiewand auf
     // dem Weg zum Kabel und wird erst beim Gegenstoss angegriffen.
     const angreifer=s.enemies.find(e=>active(s,e)&&!e.board&&len(e,p)<42&&
      clear(s,eyes(p),koerper(e,s.t).head)&&e.sw.reserve!=='R3')
     const b=angreifer?koerper(angreifer,s.t).head:{...ziel,y:ziel.y+1}
     step(s,{dx:angle(face(p,b)-p.yaw),dy:Math.atan2(b.y-eyes(p).y,dist(p,b))-p.pitch,
      aim:!!angreifer,fire:!!angreifer,pressed:!!angreifer&&takt%8===0,reload:g.mag<4&&!!g.reserve},1/120)
     assert.equal(s.mode,'play','Deckung bei '+s.t+' Signal '+s.sw.signal)
     beobachte(s,null)
    }
    leitweg=['Drucksaal','Glasbrücke','Kulissen','Bühne','Bildtechnik','Projektorgang','Bildtechnik','Bühne','Bildtechnik',...wege.C.split('|').slice(-7)]
    continue
   }
   if(error!==laden)throw error
   s=l.weiter();assert(s&&s.checkpoint===3)
   assert(lesen(db.get(prefix+'aktuell')))
   neu=true;leitweg=leitweg.slice(leitweg.indexOf('Dachatelier'))
  }
 }
 if(id==='A')bild(s,'bericht')
 assert.equal(s.mode,'report')
 assert(s.sw.done&&s.sw.signal===1&&s.sw.rows.length===6&&abfahrt>=s.sw.sendestart)
 assert.equal(s.sw.rows[5].end,m.exit.name)
 const ziel=l.ziel(s)
 assert(ziel&&ziel.n===12&&ziel.probe===probe)
 assert.equal(l.naechste(ziel),null)
 assert.equal(l.fertig(),!probe)
 assert.equal(lauf(speicher).fertig(),!probe)
 assert.equal(db.get(prefix+'kapitel'),'12')
 assert.deepEqual(JSON.parse(db.get(prefix+'freigabe.v2')),{version:2,rang:13,ende:!probe})
 if(probe){
  assert.deepEqual(db,vorher)
  assert.equal(lauf(speicher).weiter().op,'swiss12')
 }
 else assert.equal(l.bericht(12).rows.length,6)
 const info={id,sekunden:r(s.sw.active),meter:r(s.sw.meters),anschluss:r(start),gefahr:r(gefahr),
  sendestart:r(s.sw.sendestart),sicht:sicht.zeiten,pegel,
  kontakt:unterbrochen&&r(unterbrochen),pause:weiter&&r(weiter-unterbrochen),abzug:r(abfahrt),
  endeNachAbzug:r(s.t-abfahrt),punkte,probe,neu,umkehr,obenVorher,angebote:[...angebote],hp:r(s.p.hp)}
 console.log(JSON.stringify(info))
 if(id==='C')assert(unterbrochen&&weiter,'Kein wirksamer Kontakt')
 if(id==='E')assert(obenVorher)
 if(id==='F')assert(neu&&umkehr&&gesprungen)
}
