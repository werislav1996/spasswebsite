// Platz 1 und 2 sind die Langwaffen, der alte Index 0 bleibt Platz 3.
// Die Prüfung kennt weder die Oberfläche noch den laufenden Spielstand.
const plätze=[1,2,0]
export const slotIndex=n=>Number.isInteger(n)&&n>=1&&n<=3?plätze[n-1]:-1
export const slotNumber=index=>plätze.indexOf(index)+1
const nurSeite=['pistol','compact','revolver','taser']
const mp=['mp','mp5','uzi']
const paar=['pistol','compact','revolver',...mp]
const lang=['carbine','sg550','akm','lmg','lever']
const fern=['rifle','m82','bow']
const werkzeuge=['double','bar','shield','flare','air','paint','nail','rivet','baton','gl','rocket']
const modelle=[...nurSeite,...mp,...lang,...fern,...werkzeuge,'pump']
const varianten={match:'pistol',kurier:'mp',kurz:'mp',prisma:'rifle',sturm:'carbine',sehne:'bow'}
const canLaser=id=>paar.includes(id)||lang.includes(id)||id==='pump'
const muzzleMount=id=>['pistol','compact','carbine','sg550','akm',...mp].includes(id)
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
 mp:['auto','burst'],mp5:['auto','burst','single'],uzi:['auto','single'],
 compact:['single','burst'],carbine:['single','auto'],akm:['auto','single'],
 sg550:['auto','burst','single'],double:['single','both'],lmg:['auto','burst']
}
const einzel=['single']
export const fireModes=id=>Object.hasOwn(modi,id)?modi[id]:einzel
export const burstSize=id=>id==='compact'?2:id==='lmg'?5:3
const grundOptik=id=>fern.includes(id)?'scope':'iron'
function optics(id){
 if(lang.includes(id))return ['iron','dot','holo','prism']
 if(mp.includes(id)||id==='pump')return ['iron','dot','holo']
 if(['pistol','compact','revolver'].includes(id))return ['iron','dot']
 return [grundOptik(id)]
}
const keys=['optic','silencer','laser','fireMode','zoom','akimbo']
export function config(g){
 return {optic:g.optic??grundOptik(g.id),silencer:g.silencer??false,laser:g.laser??'none',
  fireMode:g.fireMode??fireModes(g.id)[0],zoom:g.zoom??0,akimbo:g.akimbo??false}
}
export function validConfig(g,variant,c){
 if(!g||!modelle.includes(g.id)||!c||typeof c!=='object'||Array.isArray(c)||
   (variant!=null&&(typeof variant!=='string'||!Object.hasOwn(varianten,variant)||varianten[variant]!==g.id)))return false
 if(Object.keys(c).length!==keys.length||keys.some(k=>!Object.hasOwn(c,k)))return false
 return optics(g.id).includes(c.optic)&&fireModes(g.id).includes(c.fireMode)&&
  (c.laser==='none'||canLaser(g.id)&&(c.laser==='on'||c.laser==='off'))&&
  (c.silencer===false||c.silencer===true&&muzzleMount(g.id)&&!muzzleFixed(variant))&&
  (c.zoom===0||c.zoom===1&&fern.includes(g.id))&&
  (c.akimbo===false||c.akimbo===true&&canPair(g.id))
}
// alt bleibt nur die Anzeige der alten Zweitfunktion. So können Archiv,
// alte Bedienelemente und die bisherigen Animationspfade dieselbe Waffe lesen.
export function setConfig(g,c){
 for(const k of keys)g[k]=c[k]
 if(g.id==='pistol')g.alt=c.silencer
 else if(fern.includes(g.id))g.alt=!!c.zoom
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
 iron:['Offen','Kimme und Korn ohne Glas.'],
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
 if(fern.includes(id)){
  const values=id==='m82'?['4×','8×']:id==='bow'?['1,85×','3,3×']:variant==='prisma'?['3×','6×']:['2,4×','4,8×']
  add('zoom',variant==='prisma'?'Prisma 7':'Visier',[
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
 if(canPair(id))add('akimbo','Führung',[
  o(false,'Einzelwaffe','Volle Visierfunktion. Die linke Ladung bleibt erhalten.'),
  o(true,'Akimbo','Abwechselnd feuern, grössere Streuung. Beide teilen die Reserve.')])
 return list
}