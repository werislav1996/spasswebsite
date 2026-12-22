// Platz 1 und 2 sind die Langwaffen, der alte Index 0 bleibt Platz 3.
// Die Prüfung kennt weder die Oberfläche noch den laufenden Spielstand.
const plätze=[1,2,0]
export const slotIndex=n=>Number.isInteger(n)&&n>=1&&n<=3?plätze[n-1]:-1
export const slotNumber=index=>plätze.indexOf(index)+1
const nurSeite=['pistol','compact','revolver','eagle','taser']
const mp=['mp','mp5','uzi']
const paar=['pistol','compact','revolver','eagle',...mp]
const lang=['carbine','sg550','akm','lmg','lever']
const fern=['rifle','m82','bow','fern']
const werkzeuge=['double','bar','shield','flare','flamer','nail','rivet','gl','rocket','quad','gatling']
const modelle=[...nurSeite,...mp,...lang,...fern,...werkzeuge,'pump','sechser','rotation']
const varianten={match:'pistol',kurier:'mp',kurz:'mp',prisma:'rifle',sturm:'carbine',sehne:'bow'}
const canLaser=id=>paar.includes(id)||lang.includes(id)||['pump','rotation','nail'].includes(id)
const muzzleMount=id=>['pistol','compact','carbine','sg550','akm','eagle','revolver','rotation','pump','rifle','m82','fern',...mp].includes(id)
const muzzleFixed=variant=>['match','kurier','sturm'].includes(variant)
export const canPair=id=>paar.includes(id)
export function fitsSlot(id,index){
 return modelle.includes(id)&&!!slotNumber(index)&&(index===0?nurSeite.includes(id)||mp.includes(id):!nurSeite.includes(id))
}
export function targetSlot(w,id,preferred=w.slot){
 const owned=w.slots.findIndex(g=>g?.id===id)
 if(owned>=0)return owned
 // Erst freie Plätze. Bei voller Belegung hat die gewählte geeignete
 // Position Vorrang, sonst die zweite Hauptwaffe wie im alten Inventar.
 const free=plätze.filter(i=>fitsSlot(id,i)&&!w.slots[i])
 if(free.length)return free.includes(preferred)?preferred:free[0]
 return fitsSlot(id,preferred)?preferred:[2,1,0].find(i=>fitsSlot(id,i))??-1
}

const modi={
 gatling:['auto'],
 mp:['auto','burst'],mp5:['auto','burst','single'],uzi:['auto','single'],
 compact:['single','burst'],carbine:['single','auto'],akm:['auto','single'],
 sg550:['auto','burst','single'],double:['single','both'],lmg:['auto','burst'],rotation:['auto','single']
}
const einzel=['single']
export const fireModes=id=>Object.hasOwn(modi,id)?modi[id]:einzel
export const burstSize=id=>id==='compact'?2:id==='lmg'?5:3
const grundOptik=id=>fern.includes(id)?'scope':'iron'
function optics(id){
 if(lang.includes(id))return ['iron','dot','holo','prism']
 if(mp.includes(id)||id==='pump'||id==='rotation')return ['iron','dot','holo']
 if(id==='rifle')return ['iron','dot','prism','scope']
 if(id==='m82'||id==='fern')return ['iron','prism','scope']
 if(id==='bow')return ['iron','dot','scope']
 if(id==='quad')return ['iron']
 if(id==='gl'||id==='rocket')return ['iron','ladder','dot']
 if(id==='sechser'||id==='flare')return ['iron','ladder']
 if(id==='taser')return ['iron','twin']
 return id==='flamer'||id==='bar'?['iron']:['iron','dot']
}
// Die erste Zahl ist die Seriengrösse. Varianten ändern die Mündung oder
// den Verschluss, keine davon verändert den Magazinschacht.
const magazin={
 pistol:{standard:12,long:17,drum:32},compact:{standard:9,long:12,drum:24},eagle:{standard:7,long:9,drum:15},
 mp:{standard:30,long:40,drum:60},mp5:{standard:30,long:40,drum:50},uzi:{standard:32,long:40,drum:50},
 carbine:{standard:20,long:30,drum:60},sg550:{standard:20,long:30,drum:60},akm:{standard:30,long:40,drum:75},
 rifle:{standard:5,long:8},m82:{standard:5,long:10},lmg:{standard:60,long:90},
 pump:{standard:5,long:7},lever:{standard:7,long:9},rotation:{standard:12,long:20,box:8},
 nail:{standard:15,long:22,light:10},rivet:{standard:4,long:6},fern:{standard:5,long:7},
 flamer:{standard:80,long:120},
 revolver:{standard:6},double:{standard:2},sechser:{standard:6},bow:{standard:1},
 shield:{standard:10},gl:{standard:1},rocket:{standard:1},quad:{standard:4},gatling:{standard:120},bar:{standard:1},
 taser:{standard:1},flare:{standard:1},dual:{standard:12}
}
export function capacity(g,variant=null){
 const m=magazin[g.id],key=g.magazine??'standard'
 return m&&Object.hasOwn(m,key)?m[key]:0
}
function grips(id){
 return paar.includes(id)||id==='taser'?['factory','rush','weight','rubber']:['factory','rush','weight']
}
export const traeger=id=>['sg550','carbine','akm'].includes(id)
export function supports(id){
 if(traeger(id))return ['none','vertical','angled','schraeg','kurz','werfer','repetier','automatik']
 if(mp.includes(id)||id==='rotation')return ['none','vertical','angled',...id==='uzi'?[]:['schraeg'],'kurz']
 if(id==='rifle')return ['none','brace','light','bipod']
 if(id==='m82')return ['none','pad','bipod']
 if(id==='fern')return ['none','brace','bipod']
 if(id==='rivet'||id==='flamer')return ['none','vertical']
 if(id==='lmg')return ['none','bipod']
 if(id==='bow')return ['none','brace']
 if(['gl','sechser','rocket'].includes(id))return ['none','pad']
 return ['none']
}
function extras(id,variant){
 if(variant==='prisma')return ['none','fine']
 if(['flare','double','taser'].includes(id))return ['none','holder']
 if(id==='revolver')return ['none','speedloader']
 if(id==='bow')return ['none','quiver']
 if(id==='lever')return ['none','lever']
 if(id==='shield')return ['none','guard','window']
 return ['none']
}
const altKeys=['optic','silencer','laser','fireMode','zoom','akimbo']
const keys=[...altKeys,'magazine','grip','support','extra']
export function config(g){
 return {optic:g.optic??grundOptik(g.id),silencer:g.silencer??false,laser:g.laser??'none',
  fireMode:g.fireMode??fireModes(g.id)[0],zoom:g.zoom??0,akimbo:g.akimbo??false,
  magazine:g.magazine??'standard',grip:g.grip??'factory',support:g.support??'none',extra:g.extra??'none'}
}
const genau=(c,felder)=>c&&typeof c==='object'&&!Array.isArray(c)&&
 Object.keys(c).length===felder.length&&felder.every(k=>Object.hasOwn(c,k))
export function validConfig(g,variant,c){
 if(!g||!modelle.includes(g.id)||!genau(c,keys)||
    (variant!=null&&(typeof variant!=='string'||!Object.hasOwn(varianten,variant)||varianten[variant]!==g.id)))return false
 return optics(g.id).includes(c.optic)&&fireModes(g.id).includes(c.fireMode)&&
  (c.laser==='none'||canLaser(g.id)&&(c.laser==='on'||c.laser==='off'))&&
  (c.silencer===false||c.silencer===true&&muzzleMount(g.id)&&!muzzleFixed(variant))&&
  (c.zoom===0||c.zoom===1&&fern.includes(g.id))&&
  (c.akimbo===false||c.akimbo===true&&canPair(g.id))&&
  typeof c.magazine==='string'&&Object.hasOwn(magazin[g.id],c.magazine)&&
  grips(g.id).includes(c.grip)&&supports(g.id).includes(c.support)&&extras(g.id,variant).includes(c.extra)
}
// Nur historisch gültige Kombinationen übernehmen. Neue IDs und Anbauten
// können so nie über einen heruntergestuften Altstand eingeschleust werden.
export function migrateConfig(id,variant,c,grip='factory'){
 if(!genau(c,altKeys)||['quad','gatling','rotation','eagle','sechser','flamer','fern'].includes(id)||c.silencer&&['pump','m82','rifle','revolver'].includes(id))return null
 const oldSight=fern.includes(id)?c.optic==='scope':lang.includes(id)||mp.includes(id)||
  ['pistol','compact','revolver','pump'].includes(id)||c.optic==='iron'
 const neu={...config({id}),...c,grip}
 return oldSight&&!(id==='nail'&&c.laser!=='none')&&validConfig({id},variant,neu)?neu:null
}
// alt bleibt nur die Anzeige der alten Zweitfunktion. So können Archiv,
// alte Bedienelemente und die bisherigen Animationspfade dieselbe Waffe lesen.
export function setConfig(g,c){
 for(const k of keys)g[k]=c[k]
 if(g.id==='pistol')g.alt=c.silencer
 else if(fern.includes(g.id))g.alt=c.optic==='scope'&&!!c.zoom
 else if(fireModes(g.id).length>1)g.alt=c.fireMode!==fireModes(g.id)[0]
 return g
}
// Beim Laden erst eine Kopie der historischen Daten übergeben. Kapazität,
// Modell, Wertebereiche und Bestand werden anschliessend im Spielstand geprüft.
export function upgradeGun(g,quelle=false,loaded=false){
 const alt=g.alt,dual=g.id==='dual'
 if(dual&&quelle){
  g.mag=0;g.reserve=0;g.left=12;g.silencer=false;g.alt=false
 }else if(dual)g.id='pistol'
 const c=config({id:g.id})
 if(dual&&!quelle)c.akimbo=true
 if(g.id==='pistol')c.silencer=dual?g.silencer:!!(alt||g.silencer)
 if(fern.includes(g.id))c.zoom=+alt
 if(fireModes(g.id).length>1&&alt)c.fireMode=fireModes(g.id)[1]
 g.leftLoaded=!!(loaded||g.left||dual)
 g.leftSpent=0
 g.leftFireAt=dual&&!quelle?g.fireAt:0
 g.nextAt=dual&&!quelle?g.fireAt:0
 return setConfig(g,c)
}

const o=(value,label,hint,disabled)=>disabled?{value,label,hint,disabled}:{value,label,hint}
const visor={
 iron:['Offen · Kimme und Korn','Freie Sicht über die mechanische Visierung.'],
 scope:['Zielfernrohr','Glas mit zwei Zoomstufen.'],
 ladder:['Klappvisier','Höhenmarken für die Flugbahn.'],
 twin:['Doppelpunkt','Zwei Hilfsmarken für die Kontakte.'],
 dot:['Rotpunkt','Einzelner Leuchtpunkt ohne Vergrösserung.'],
 holo:['Holo','Breites Fenster mit Ring und Punkt.'],
 prism:['Prisma 4×','Vierfache Vergrösserung, engeres Sichtfeld.']
}
export function modeLabel(id,mode){
 return mode==='burst'?({2:'Doppelschuss',3:'Dreiersalve',5:'Fünfersalve'})[burstSize(id)]:
  mode==='auto'?'Dauerfeuer':mode==='both'?'Beide Läufe':id==='double'?'Ein Lauf':'Einzelfeuer'
}
export function groups(g,variant){
 const id=g.id,list=[],sights=optics(id),modes=fireModes(id)
 const add=(key,label,options)=>list.push({key,label,options})
 if(sights.length>1)add('optic','Visier',sights.map(v=>
  o(v,v==='dot'&&nurSeite.includes(id)?'Mikro-Rotpunkt':visor[v][0],g.akimbo?'Für die Einzelwaffe gespeichert. Bei Akimbo inaktiv.':visor[v][1])))
 if(fern.includes(id)&&(g.optic??grundOptik(id))==='scope'){
  const values=id==='fern'?['5×','10×']:id==='m82'?['4×','8×']:id==='bow'?['1,85×','3,3×']:variant==='prisma'?['3×','6×']:['2,4×','4,8×']
  add('zoom','Zoom',[
   o(0,values[0],'Weiteres Sichtfeld für den Überblick.'),
   o(1,values[1],id==='bow'?'Stärkere Vergrösserung.':'Ruhiger bei festem Stand im Visier.')])
 }
 if(muzzleMount(id)){
  const fixed=muzzleFixed(variant),name=variant==='kurier'?'Kurier · integriert':variant==='match'?'Kompensator':'Mündungsbremse'
  add('silencer','Mündung',[
   o(false,fixed?name:'Ohne Dämpfer',fixed?'Durch Umbau belegt.':'Kürzerer Lauf und offener Schussklang.'),
   o(true,'Schalldämpfer','Leiserer Schuss und weniger Blitz, längere Waffe.',fixed?'Durch Umbau belegt':null)])
 }
 if(canLaser(id))add('laser','Laser',[
  o('none','Kein Modul','Freie Schiene.'),
  o('off','Montiert · aus','Kein Lichtpunkt.'),
  o('on','Montiert · ein','Weniger Streuung aus der Hüfte.')])
 if(modes.length>1)add('fireMode','Feuermodus',modes.map(v=>o(v,modeLabel(id,v),
  v==='burst'?burstSize(id)+' Schüsse pro Impuls.':v==='auto'?'Abzug halten für die Schussfolge.':
  v==='both'?'Zwei Patronen auf einmal, sofern geladen.':'Ein Schuss pro Impuls.')))
 const typen=Object.keys(magazin[id])
 if(typen.length>1){
  const ort={rotation:'Trommel',flamer:'Tank',nail:'Kassette',rivet:'Kassette',
   lever:'Rohr',pump:'Rohr',lmg:'Gurtkasten'}[id]||'Magazin'
  add('magazine',ort,typen.map(key=>{
   const n=magazin[id][key],gross=key==='long',serie=key==='standard'
   if(key==='drum')return o(key,(id==='carbine'?'Doppeltrommel':'Trommel')+' · '+n,
    (g.akimbo?'Je Hand '+n+' Plätze. ':'')+'Grösster Vorrat. Langsamer im Anschlag und beim Wechsel.')
   const name=serie?'Standard':gross?(id==='rotation'?'Grosse Trommel':id==='flamer'?'Grosstank':'Lang'):key==='box'?'Kasten':'Leicht'
   const grund=serie?'Seriengewicht und normaler Wechsel.':gross?' Plätze mehr. Anschlag und Laden dauern länger.':' Plätze weniger. Schneller im Anschlag und beim Laden.'
   return o(key,name+' · '+n,serie?grund:Math.abs(n-magazin[id].standard)+grund)
  }))
 }
 const beschlag=(feld,titel,werte,texte)=>{
  if(werte.length>1)add(feld,titel,werte.map(k=>o(k,...texte[k])))
 }
 const schlag=id==='bar'
 beschlag('grip','Hauptgriff',grips(id),{
  factory:['Standardgriff','Gewohntes Gewicht und Tempo.'],
  rush:[schlag||['gl','rocket'].includes(id)?'Leichtgriff':'Sportgriff',
    schlag?'Schnellere Erholung, weniger Wucht.':'Schneller im Anschlag. Unruhiger bei Schussfolgen.'],
  weight:[schlag?'Schweres Griffende':'Ausgleichsgewicht',schlag?'Mehr Wucht, langsamerer Schlag.':'Ruhigerer Anschlag, langsameres Anlegen.'],
  rubber:['Gummiert','Fängt den Rückstoss ab. Etwas schwerer im Anschlag.']
 })
 const ruht='Bei Akimbo im Holster. Wirkt wieder an der Einzelwaffe.'
 beschlag('support',traeger(id)||mp.includes(id)||id==='rotation'?'Unterlauf':'Stützhand',supports(id),{
  none:['Ohne','Unveränderte Haltung.'],
  vertical:[id==='rivet'?'Schwerer Stützgriff':'Senkrecht',g.akimbo?ruht:id==='rivet'?'Ruhigerer Rücklauf, langsameres Anlegen.':'Ruhiger bei langen Folgen, langsamer im Anschlag.'],
  schraeg:['Schräggriff',g.akimbo?ruht:'Schneller im Visier. Weniger Halt bei Dauerfeuer als mit dem senkrechten Griff.'],
  kurz:['Kurzgriff',g.akimbo?ruht:'Schnell bereit nach dem Sprint. Leichte Dämpfung beim Hüftfeuer.'],
  werfer:['Granatwerfer','Einzelschuss im Bogen. Spreng-, Blend-, Gas- oder Brandgranate.'],
  repetier:['Repetierschrot','Drei Patronen einzeln laden. Eine enge Garbe pro Abzugsimpuls.'],
  automatik:['Automatikschrot','Vier Patronen im Kasten. Abzug für mehrere Garben halten.'],
  angled:['Handstopp',g.akimbo?ruht:'Schnellere Rückkehr nach kurzen Folgen.'],
  bipod:['Zweibein','Ruhiger bei echter Auflage. Keine Wirkung in Bewegung.'],
  light:['Leichter Schaft','Schneller im Anschlag, mehr Rückstoss.'],
  brace:['Schaftauflage','Weniger Schwanken beim Anlegen.'],
  pad:['Schulterpolster','Gedämpfte Rückkehr. Schwerer im Anschlag.']
 })
 if(variant!=='prisma'||(g.optic??grundOptik(id))==='scope')beschlag('extra','Ausbau',extras(id,variant),{
  none:['Standard','Bisherige Funktion.'],
  holder:[id==='taser'?'Kartuschenhalter':'Patronenhalter','Schnellerer Wechsel aus vorhandener Reserve.'],
  speedloader:['Schnelllader','Kürzerer Griff an der Trommel. Keine zusätzlichen Kammern.'],
  quiver:['Leichter Köcher','Schneller wieder einen Bolzen einlegen.'],
  lever:['Leichter Hebel','Schneller repetieren.'],
  fine:['Feines Absehen','Feinere Linien für kleine Ziele im Glas.'],
  guard:['Schildgriff','Schneller zurück in Deckung.'],
  window:['Breites Fenster','Mehr Sicht und grössere Schutzlücke.']
 })
 if(canPair(id))add('akimbo','Führung',[
  o(false,'Einzelwaffe','Volle Visierfunktion. Die linke Ladung bleibt erhalten.'),
  o(true,'Akimbo','Abwechselnd feuern, grössere Streuung. Beide teilen die Reserve.')])
 return list
}