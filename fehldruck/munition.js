import {linkeTrommel} from './paar-mechanik.js'
import {sorten142,namen142} from './arsenal142.js'
import {sorten138,namen138} from './arsenal138.js'
import {sorten136,namen136} from './arsenal136.js'
import {sorten128,namen128} from './arsenal128.js'
import {sorten120,namen120} from './arsenal120.js'
import {arsenal100,neu100} from './arsenal100-profile.js'
import {gueltigKSG,rohrLaden,kopie} from './arsenal63-mechanik.js'
// Reihenfolge in der Waffe ist Schussfolge. Der Sechser speichert die
// Sorte dagegen an der physischen Kammer, auch wenn mehrere Plätze frei sind.
import {mengeFür,pulver,sprengprofil} from './ladungsprofile.js'
import {capacity,fitsSlot} from './ausruestung.js'
import {klasseVon} from './werkstatt-klassen.js'

// Die Klasse bestimmt nur die Tragegrenze. Jedes Exemplar behält seine
// eigene Reserve, auch wenn mehrere Waffen dieselbe Grenze haben.
// Startausgabe, geladene Magazine und die Bordmunition zählen separat.
const reserveKlasse={
 pistolen:200,revolver:200,mp:350,gewehre:400,dmr:150,sniper:150,
 flinten:150,lmg:600,mg:750,werfer:40,spezial:100,werkzeuge:200
}
const reserveModell={
 // Die Calico behält ihre bisherige höhere Reserve.
 calico:250,corner:200,tomahawk:200,flamer:600,
 nail:300,saw:800,gletscher:600,gaemse:30,hornisse:30,murmeltier:30,alpenblick:30,
 // Die Brechstange braucht keine Munition. Der alte Paarfund verwendet die P226.
 bar:0,dual:0
}
export function maxReserve(id){
 return reserveModell[id]??reserveKlasse[klasseVon.get(id)?.key]??0
}
export const retired=['paint','air','baton']
export const loads={
 buck:['Grobschrot','Sieben Körner auf kurze Distanz.'],
 decoy:['Lockpfeil','Ein Geräusch an der Einschlagstelle lenkt Wachen ab.'],
 match:['Matchpatrone','Engere Streuung und etwas mehr Zeit bis zum nächsten Schuss.'],
 subsonic:['Unterschall','Leiserer Schussknall, weniger Reichweite und Trefferwirkung. Der Verschluss bleibt hörbar.'],
 tracer:['Leuchtspur','Rote Flugspur zur Beobachtung der Schussfolge. Etwas grössere Streuung.'],
 bird:['Feinschrot','Breitere Garbe mit geringerem Rückstoss. Weniger Wirkung und kürzere Reichweite.'],
 normal:['Standard','Bewährte Wirkung, ohne Zusatzwirkung.'],
 hard:['Hartkern','Durch dünne Bretter und Papier. Mehr Rückstoss, längere Schussabstände.'],
 soft:['Betäubung','Unterbricht Wachen für 2 s. Leise, geringer Schaden, kürzere Reichweite. Schild und Boss widerstehen.'],
 fire:['Brand','Volle Trefferwirkung plus kurzer Nachbrand. Streut stärker.'],
 explosive:['Explosiv','Stärkerer Direkttreffer plus kleine Druckwelle. Laut, ohne Durchgriff.'],
 slug:['Slug','Ein präzises Geschoss mit hohem Impuls. Keine Garbe.'],
 dragon:['Dragon’s Breath','Volle Garbe plus gemeinsamer Nachbrand. Nur auf kurze Distanz.'],
 flash:['Blend','Unterbricht das Zielen bei Sichtkontakt. Blendet auch dich.'],
 gas:['Gas','Kurze Sichtstörung im Umkreis. Wirkt auf beide Seiten.'],
 armor:['◆ Panzer','Starke Wirkung bei direktem Treffer auf Panzerung. Kleinerer Wirkungsradius.'],
 emp:['ϟ EMP','Unterbricht die Bordwaffe eines getroffenen Konvoifahrzeugs für vier Sekunden.'],
 smoke:['◌ Rauch','Verdeckt fünf Sekunden lang die Sicht für beide Seiten. Kein Sprengschaden.'],
 signal:['✦ Signal','Setzt sieben Sekunden lang ein sichtbares Licht am Kontaktpunkt.'],
 marker:['◇ Ortung','Markiert ein getroffenes Ziel kurz bei freier Sicht.'],
 impulse:['↯ Impulsnagel','Weniger Schaden, längere Unterbrechung bei Wachen.'],
 heavy:['▰ Wuchtbolzen','Stärkerer Impuls am Trefferpunkt.'],
 reel:['⟳ Rückholleine','Mit B eine frei liegende Harpune einholen. Keine Bergung aus Körpern.'],
 buoy:['◉ Leuchtboje','Markiert eine Wasserfläche mit einem schwimmenden Licht.']
}
const standard=['normal'],regular=['normal','hard','soft','fire','explosive']
const table=Object.fromEntries(['pistol','dual','compact','mp','mp5','uzi','carbine','sg550','lmg','lever','shield','gatling','g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','m60','mg42'].map(k=>[k,regular]))
for(const id of ['s18','svd','g28','sg550sn','sks','k31','sw500'])table[id]=['normal','hard','fire','explosive']
for(const id of ['fmg9','mp9','m14ebr','g11','stgw57','pkm','c96'])table[id]=regular
for(const id of ['eagle','revolver','akm','rifle'])table[id]=regular
for(const id of ['xm25','gl','sechser'])table[id]=['normal','flash','gas','smoke','signal']
for(const id of ['rocket','quad'])table[id]=['normal','armor','emp','smoke','signal']
table.flare=['normal','smoke','signal']
table.nail=['normal','marker','impulse']
table.rivet=['normal','heavy','signal']
table.harpoon=['normal','reel','buoy']
// Die ersten Sorten behalten ihre Reihenfolge für alte Profile und das
// Aktionsrad. Diese Zusätze werden nur beim zugeordneten Modell angeboten.
const sorten100={
 bird:'w1887 hs10 benelli w1897 striker shockwave six12',
 dragon:'shockwave',
 match:'p08 saa m1911 m92 rhino p210 garand fal wa2000 mosin g3 sg553 m95',
 subsonic:'m1911 m92 vp9 thompson mac10 vz61',
 tracer:'ppsh mp40 garand fal an94 stg44 mosin g3 sg553 mg34 m1919 lewis chauchat bren dp27 m1918 mag58 rpd',
 fire:'mg34 m1919 mag58 m95',
 explosive:'m95'
}
export const bisherigeSorten=id=>arsenal100[id].gun.pellets>1?['normal','slug']:id==='vp9'?['normal']:['normal','hard']
for(const id of neu100)table[id]=bisherigeSorten(id)
for(const [sorte,liste] of Object.entries(sorten100))
 for(const id of liste.split(' '))table[id].push(sorte)
// Sorten der neuen Modelle. Das TKB gibt drei Patronen in einem
// Impuls ab, seine Geschosse bilden keine Schrotgarbe.
Object.assign(table,sorten142,sorten138,sorten136,sorten128,sorten120,{
 cop357:['normal','hard','match','soft'],
 martini:['normal','hard','match','fire'],
 tkb059:['normal','hard','tracer','match'],
 lemat:['normal','hard','match','fire'],
 gyrojet:['normal','tracer','explosive'],
 gm94:['normal','flash','gas','smoke','signal'],
 fg42:['normal','hard','match','tracer','fire'],
 ash12:['normal','hard','subsonic','tracer'],
 piat:['normal','armor','emp','smoke','signal'],
 calico:['normal','soft','subsonic','tracer'],
 f2000:['normal','hard','match','tracer','subsonic'],
 neostead:['normal','slug','bird','dragon','explosive']
})
export const schrot=id=>id==='judge'||id!=='tkb059'&&arsenal100[id]?.gun.pellets>1||['ksg','pump','double','rotation','spas','aa12','repetier','automatik'].includes(id)
export const modul=id=>['werfer','repetier','automatik','flamme'].includes(id)
table.werfer=['normal','flash','gas','fire']
for(const id of ['ksg','pump','double','rotation','spas','aa12','repetier','automatik'])table[id]=['normal','slug','dragon','explosive']
table.bow=['normal','explosive','fire','marker']
table.fern=['normal','hard','fire','explosive']
table.m82=['normal','hard','fire','explosive']
// 2.8 erweitert nur diese Grundmodelle. Mehrere ältere Waffen teilen
// sich dieselben Serienlisten, daher beim Ergänzen jeweils kopieren.
const zusatz28=new Map()
for(const [k,ids] of Object.entries({
 bird:'pump double rotation spas aa12 ksg',
 match:'rifle fern sg550sn g28 sg550',
 subsonic:'pistol compact mp5',
 tracer:'lmg m60 mg42 pkm'
}))for(const id of ids.split(' ')){
 zusatz28.set(id,k)
 table[id]=[...table[id],k]
}
export const neueSorte28=id=>zusatz28.get(id)
// Eigene Kopie je Modell. Das VSS teilt seine Serienliste mit anderen Gewehren.
const zusatz29e=new Map([['vss','subsonic'],['m82','match']])
for(const [id,k] of zusatz29e)table[id]=[...table[id],k]
const zusatz29fg=new Map([['svd','match'],['m14ebr','match'],['scar','match'],['pistol','match'],['mp','subsonic']])
for(const [id,k] of zusatz29fg)table[id]=[...table[id],k]
export const neueSorte29fg=id=>zusatz29fg.get(id)
// 3.3 ergänzt die kürzeren Sortenlisten der zwölf jüngsten Modelle.
// Die Reihenfolge der alten Munitionsfächer bleibt beim Laden erhalten.
const zusatz33=new Map([
 ['cop357','tracer'],['martini','tracer'],['tkb059','subsonic'],['lemat','soft'],
 ['gyrojet','match'],['ash12','soft'],['calico','hard']
])
for(const [id,k] of zusatz33)table[id]=[...table[id],k]
export const neueSorte33=id=>zusatz33.get(id)
export const zusatzSorte=id=>neueSorte33(id)??neueSorte29fg(id)??zusatz29e.get(id)??neueSorte28(id)
export const loadTypes=(id,variant)=>variant==='prisma'&&id==='rifle'?['hard','fire','explosive','match']:Object.hasOwn(table,id)?table[id]:standard
// Gespeicherte Mini-Explosionen verwenden das Budget der tatsächlich
// verfügbaren Ladung. Auch das frühere Profil bleibt beim Laden gültig.
const druckwerte=new Set([sprengprofil({load:'explosive',legacy4:true}).fläche])
for(const [id,sorten] of Object.entries(table))
 if(sorten.includes('explosive')&&id!=='bow'&&id!=='luchs')
  druckwerte.add(sprengprofil({id,load:'explosive'}).fläche)
export const gueltigerDruck=n=>druckwerte.has(n)
export const takesLoad=id=>Object.hasOwn(table,id)
export const validLoad=(id,variant,type)=>(modul(id)?variant==null:id==='dual'||fitsSlot(id,1)||fitsSlot(id,0))&&loadTypes(id,variant).includes(type)
export function loadName(id,type){
 if(type==='normal'&&namen142[id])return namen142[id]
 if(type==='normal'&&namen138[id])return namen138[id]
 if(id==='murmeltier'&&type==='emp')return 'EMP-Störmodul'
 if(id==='murmeltier'&&type==='explosive')return 'Granatmodul'
 if(id==='gotthard'&&type==='hard')return 'Panzerbrechender Kern'
 if(type==='normal'&&namen136[id])return namen136[id]
 if(type==='normal'&&namen128[id])return namen128[id]
 if(id==='luchs')return {fire:'Brandbolzen',explosive:'Sprengbolzen',soft:'Betäubungsbolzen',decoy:'Lockbolzen'}[type]??loads[type][0]
 if(id==='nitro'&&type==='heavy')return 'Schwere Expresspatrone'
 if(type==='normal'&&namen120[id])return namen120[id]
 if(id==='compound'&&type!=='decoy')return {marker:'Ortungspfeil',fire:'Brandpfeil',explosive:'Sprengpfeil'}[type]
 if(type==='normal'){
  if(id==='gyrojet')return 'Mikrorakete'
  if(id==='bow')return 'Standardbolzen'
  if(id==='flamme')return 'Brenngel'
  if(id==='harpoon')return 'Freie Harpune'
  if(id==='nail')return 'Standardnagel'
  if(id==='rivet')return 'Standardbolzen'
  if(schrot(id))return 'Schrot'
  if(['gm94','piat','xm25','gl','sechser','werfer'].includes(id))return 'Spreng'
 }
 if(type==='explosive'&&schrot(id))return 'Explosivschrot'
 if(type==='marker')return id==='nail'?'◇ Markiernagel':'◇ Ortungsbolzen'
 if(type==='signal'&&id==='rivet')return '✦ Signalbolzen'
 if(id==='bow')return type==='fire'?'Brandbolzen':'Explosivbolzen'
 return loads[type][0]
}
export const effectOf=(id,k)=>id==='gletscher'?'Schaumstrahl aus einem austauschbaren Druckbehälter.':
 id==='alpenblick'?'Eine Zielkarte pro bestätigtem Einsatz.':
 id==='metalstorm'&&k==='normal'?'Vier Rohre mit gestapelten Geschossen und elektronischer Zündung.':
 id==='steinwaechter'&&k==='normal'?'Ein Gurt für den mobilen und den aufgestellten Einsatz.':
 id==='murmeltier'&&k==='normal'?'MG · 1 Einheit pro Schuss aus dem gemeinsamen Bordvorrat.':
 id==='murmeltier'&&k==='emp'?'EMP · 8 Einheiten pro Impuls. Legt Bordwaffen vorübergehend lahm.':
 id==='murmeltier'&&k==='explosive'?'Granatwerfer · 10 Einheiten pro Schuss. Der Umbau verbraucht keine Reserve.':
 id==='gotthard'&&k==='normal'?'Beim Halten lädt die Spule auf. Längeres Laden erhöht die Trefferwirkung.':
 id==='luchs'&&k==='soft'?'Betäubt ungeschützte Wachen nach knapp 0,7 Sekunden. Schild und Boss widerstehen.':
 id==='luchs'&&k==='normal'?'Liegt der Bolzen frei, nimmst du ihn im Vorbeigehen wieder auf.':
 id==='luchs'&&k==='marker'?'Markiert ein getroffenes Ziel sechs Sekunden lang. Geringe Trefferwirkung.':
 id==='nitro'&&k==='heavy'?'Mehr Wirkung und Rückstoss. Längere Erholung nach dem Schuss.':
 k==='explosive'&&schrot(id)?'Stärkere Körner. Die Garbe teilt sich eine kleine Druckwelle.':
 id==='werfer'&&k==='fire'?'Drei Sekunden Feuer. Wer bleibt, erleidet mehr Schaden als durch Spreng. Frühe Flucht hilft.':
 id==='bow'&&k==='normal'?'Leise und aus Holz rückholbar. Deutliche Flugzeit.':
 id==='bow'&&k==='explosive'?'Stärkerer Treffer plus Druckwelle. Laut, langsamer, nicht rückholbar.':
 id==='bow'&&k==='fire'?'Volle Bolzenwirkung plus kurzer Nachbrand. Nicht rückholbar.':
 k==='normal'&&loadName(id,k)==='Schrot'?'Mehrere Körner pro Patrone. Auf Distanz streut die Garbe.':
 k==='normal'&&loadName(id,k)==='Spreng'?'Sprengwirkung im Bogen. Sicherheitsabstand halten.':loads[k][1]
// damage ist auch das gespeicherte Flugprofil und die Energie am Material.
// bodyDamage gilt nur für den direkten Personenkontakt. Druck, Nachbrand
// und die Panzerregeln werden unabhängig davon berechnet.
export function loadSpec(b,k,id){
 if(id==='murmeltier'&&k==='explosive')return {...b,damage:92}
 if(id==='judge'&&['buck','bird','slug','dragon','explosive'].includes(k))
  b={...b,pellets:7,damage:12,spread:.077,range:31}
 switch(k){
  case 'marker':return id==='luchs'?{...b,damage:9}:b
  case 'heavy':return id==='nitro'||id==='luchs'?{...b,damage:Math.round(b.damage*1.23),kick:b.kick*1.22,rate:b.rate*1.08}:b
  case 'match':return {...b,rate:b.rate*1.06,spread:b.spread*.78}
  case 'subsonic':return {...b,damage:Math.round(b.damage*.88),range:b.range*.82,kick:b.kick*.91}
  case 'tracer':return {...b,spread:b.spread*1.08}
  case 'bird':return {...b,damage:Math.ceil(b.damage*.69),spread:b.spread*1.26,kick:b.kick*.82,range:b.range*.72}
  case 'hard':return {...b,rate:b.rate*1.14,kick:b.kick*1.27,spread:b.spread*1.08}
  case 'soft':return {...b,damage:Math.ceil(b.damage*.71),bodyDamage:Math.ceil(b.damage*.12),kick:b.kick*.81,range:b.range*.78}
  case 'fire':return id==='werfer'?{...b,damage:0}:{...b,damage:Math.round(b.damage*.66),bodyDamage:b.damage,spread:b.spread*1.35}
  case 'explosive':{
   // Ein Punkt pro Kontakt bleibt auch am Rand des Druckfelds wirksam.
   const bodyDamage=b.damage+1
   if(b.pellets>1)return {...b,bodyDamage,damage:Math.round(Math.round(b.damage*b.pellets*.78)*.60)/b.pellets}
   const ratio=(!pulver(id)||['rifle','fern','m82'].includes(id)) ? .32 : .60
   return {...b,bodyDamage,damage:Math.round(b.damage*ratio),spread:b.spread*1.24}
  }
  case 'slug':return {...b,pellets:1,damage:Math.round(b.damage*b.pellets*.78),range:72,kick:b.kick*1.17,spread:b.spread*.136}
  case 'dragon':return {...b,damage:Math.round(b.damage*.43),bodyDamage:b.damage,range:11,spread:b.spread*1.48}
  case 'impulse':return {...b,damage:Math.round(b.damage*.55)}
  case 'flash':case 'gas':case 'signal':case 'smoke':case 'emp':case 'buoy':return {...b,damage:0}
  default:return b
 }
}
const neueLadung=new Set(['match','subsonic','tracer','bird'])
export function limit(id,k){
 if(id==='murmeltier')return 2
 if(id==='m2'&&k==='hard')return 400
 if(id==='billard'&&k==='explosive')return 11
 if(id==='judge'&&k==='buck')return 25
 if(k==='bird')return 24
 if(id==='martini'&&k==='hard')return 15
 if(id==='cop357'&&k==='hard')return 24
 if(neueLadung.has(k))return Math.max(8,capacity({id})*2)
 if(id==='s18'&&k==='hard')return 3
 return mengeFür(id,k,'vorrat')??({armor:id==='quad'?10:4,emp:id==='quad'?8:4,smoke:id==='quad'?8:5,signal:id==='quad'?8:4,marker:id==='nail'?22:6,impulse:22,heavy:12,reel:6,buoy:4,fire:id==='bow'?4:id==='akm'?24:8,explosive:3,flash:5,gas:4,slug:16,dragon:10})[k]??capacity({id})*5
}
// Das Magazin kennt die Wirkung, die Reserve nur die Menge. Alte Spielstände
// enthalten zusätzlich sortenweise Vorräte. Sie gehören zum selben Pool,
// auch wenn sie zusammen über dem heutigen Limit liegen.
export function stockFor(id,full=false,base='normal'){
 return Object.fromEntries(loadTypes(id).filter(k=>k!==base).map(k=>[k,full?limit(id,k):0]))
}
export function reserveOf(g){
 let n=g.reserve+(g.schrotReserve??0)
 for(const k in g.stock)n+=g.stock[k]
 return n
}
const schlaufen=g=>g.extra==='holder'?(g.id==='double'?2:g.id==='lever'?5:0):0
// Die losen Patronen sind Teil der Reserve. Neu gefundene Munition füllt
// zuerst freie Schlaufen. Ältere Exemplare starten mit belegtem Halter.
export function halterVorrat(g){
 const n=reserveOf(g,g.selected??'normal'),platz=schlaufen(g)
 return platz?Math.min(platz,Math.max(0,n-(g.losePatronen??0))):n
}
export function addReserve(g,k,n){
 if(n<0&&schlaufen(g)){
  const vorher=reserveOf(g,k)
  g.losePatronen=Math.min(vorher-halterVorrat(g),vorher+n)
 }
 // Bei angebrochenen Montagen aus alten Spielständen muss eine bereits
 // gebuchte Grundladung beim Nachspielen wieder im selben Feld landen.
 if(n<0&&k===(g.baseLoad??'normal')){
  const anteil=Math.min(-n,g.reserve)
  g.reserve-=anteil;n+=anteil
 }
 if(n<0)for(const key in g.stock){
  const alt=Math.min(g.stock[key],-n)
  if(alt){g.stock[key]-=alt;n+=alt}
  if(!n)break
 }
 if(n<0&&g.schrotReserve&&-n>g.reserve){
  const anteil=Math.min(g.schrotReserve,-n-g.reserve)
  g.schrotReserve-=anteil;n+=anteil
 }
 g.reserve+=n
}
export function roundsOf(g,left=false){
 if(g.id==='sw500'){
  const ladung=left?g.leftChamberLoads:g.chamberLoads,j=left?g.leftChamber:g.chamber
  return ladung?[...ladung.slice(j),...ladung.slice(0,j)].filter(Boolean):[]
 }
 if(g.ksg&&!left)return g.ksg.rohre[g.ksg.aktiv].slice(0,g.mag)
 const n=left?g.left:g.mag
 return (left?g.leftRounds:g.rounds)?.slice(0,n)??Array(n).fill('normal')
}
export function setRounds(g,list,left=false){
 if(g.ksg&&!left)return rohrLaden(g,list)
 // Ein neu gesetztes Magazin beginnt mit der Grundbelegung. Getrenntes
 // Laden stellt die tatsächlichen Plätze gleich anschliessend wieder her.
 if(g.id==='judge'){
  g[left?'liveLeft128':'live128']=(1<<list.length)-1
  g[left?'chamberLeft128':'chamber128']=0
 }
 if(!left&&g.id==='snake'){g.links128=Math.floor(list.length/2);g.next128=0}
 g[left?'left':'mag']=list.length
 const key=left?'leftRounds':'rounds'
 if(list.some(k=>k!=='normal'))g[key]=list
 else delete g[key]
}
const plätze128=['live128','liveLeft128','chamber128','chamberLeft128','links128','next128']
export function storeAmmo(g){
 const {selected,stock,rounds,leftRounds,chamberLoads,leftChamberLoads}=g
 const plätze={}
 for(const k of plätze128)if(g[k]!==undefined)plätze[k]=g[k]
 return {selected,...plätze,...(g.ksg?{ksg:kopie(g.ksg)}:{}),stock:{...stock},...(rounds?{rounds:[...rounds]}:{}),...(leftRounds?{leftRounds:[...leftRounds]}:{}),...(chamberLoads?{chamberLoads:[...chamberLoads]}:{}),...(leftChamberLoads?{leftChamberLoads:[...leftChamberLoads]}:{})}
}
export function initialAmmo(g,k){
 if(!takesLoad(g.id))return
 delete g.losePatronen
 if(['hard','soft'].includes(k))g.baseLoad=k
 else delete g.baseLoad
 g.stock=stockFor(g.id,false,g.baseLoad)
 g.selected=k
 if(g.ksg)g.ksg.wahl[g.ksg.aktiv]=k
 if(g.id==='quad'){
  g.tubes=Array.from({length:4},(_,j)=>j<g.mag)
  g.tube=0
  if(['signal','smoke'].includes(k))g.seek=false
 }
 if(g.id==='sechser'||g.id==='sw500'){
  g.chamberLoads=g.chambers.map(c=>c==='live'?k:null)
  if(g.id==='sw500'&&g.leftLoaded)linkeTrommel(g,g.left,k)
 }
 else {
  setRounds(g,Array(g.mag).fill(k))
  if(g.left)setRounds(g,Array(g.left).fill(k),true)
 }
}
export function validAmmo(g,v){
 if(g.id==='sw500'&&g.leftLoaded){
  if(!Array.isArray(g.leftChamberLoads)||g.leftChamberLoads.length!==capacity(g)||
     !g.leftChamberLoads.every((q,j)=>g.leftChambers?.[j]==='live'?validLoad(g.id,v,q):q===null))return false
 }else if(g.leftChamberLoads!==undefined)return false
 for(const key of plätze128)if(g[key]!==undefined&&g.id!==(['links128','next128'].includes(key)?'snake':'judge'))return false
 if(g.id==='snake'){
  const n=g.links128,cap=capacity(g)/2
  if(!Number.isInteger(n)||n<0||n>cap||g.mag-n<0||g.mag-n>cap||![0,1].includes(g.next128))return false
  if(Array.isArray(g.rounds)&&g.rounds.some((k,i)=>k!==g.rounds[i<n?0:n]))return false
 }
 if(g.id==='judge')for(const left of [false,true]){
  const mask=left?g.liveLeft128:g.live128,i=left?g.chamberLeft128:g.chamber128
  if(!Number.isInteger(mask)||mask<0||mask>31||!Number.isInteger(i)||i<0||i>=5||
     mask&&!(mask&(1<<i))||mask.toString(2).replaceAll('0','').length!==(left?g.left:g.mag))return false
 }
 if(g.losePatronen!==undefined&&(!schlaufen(g)||!Number.isInteger(g.losePatronen)||g.losePatronen<0||g.losePatronen>reserveOf(g,g.selected)))return false
 if(g.id!=='ksg'&&g.ksg!==undefined)return false
 if(!takesLoad(g.id))return ['selected','baseLoad','stock','rounds','leftRounds','chamberLoads'].every(k=>g[k]===undefined)
 if(!validLoad(g.id,v,g.selected)||!g.stock||typeof g.stock!=='object'||Array.isArray(g.stock))return false
 if(g.baseLoad!==undefined&&(!['hard','soft'].includes(g.baseLoad)||!validLoad(g.id,null,g.baseLoad)))return false
 const keys=Object.keys(stockFor(g.id,false,g.baseLoad))
 if(keys.length!==Object.keys(g.stock).length||!keys.every(k=>Number.isInteger(g.stock[k])&&g.stock[k]>=0&&g.stock[k]<=limit(g.id,k)))return false
 if(g.id==='ksg')return gueltigKSG(g,k=>validLoad(g.id,v,k))
 const ok=(r,n)=>r===undefined?v!=='prisma'||n===0:Array.isArray(r)&&r.length===n&&r.every(k=>validLoad(g.id,v,k))
 if(g.id==='quad'&&g.rounds!==undefined&&(!Array.isArray(g.rounds)||new Set(g.rounds).size>1))return false
 if(g.zweitRounds!==undefined&&(!['g36c','sg550'].includes(g.id)||g.magazine!=='coupled'||!ok(g.zweitRounds,g.zweitMag)))return false
 if(g.id==='sechser'||g.id==='sw500')return !g.rounds&&!g.leftRounds&&Array.isArray(g.chamberLoads)&&g.chamberLoads.length===capacity(g)&&
  g.chamberLoads.every((q,j)=>g.chambers?.[j]==='live'?validLoad(g.id,v,q):q===null)
 return g.chamberLoads===undefined&&ok(g.rounds,g.mag)&&ok(g.leftRounds,g.left)
}
