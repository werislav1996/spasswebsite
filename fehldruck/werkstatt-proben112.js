// Die Werksausführung behält ihre vorhandenen Filme. Für jedes gewechselte
// Teil steht eine weitere Fahrt am tatsächlichen Montagepunkt zur Verfügung.
import {GUNS} from './weapons.js'
import {config,groups,klappbar} from './ausruestung.js'
import {proben101} from './werkstatt-proben101.js'
import {proben106} from './werkstatt-proben106.js'
import {proben110} from './werkstatt-110.js'

const arten=['optic','muzzle','barrel','vorderschaft','grip','schaft']
const fahrten=new Map(),vorlagen=new Map()
const bogen={
 key112:'bogen',teil112:'hoch',name:'Handmörser · Vom flachen zum hohen Bogen',
 art:'aim',wechsel:'bogen111',kamera:'detail',tempo:.68,
 ort:[0,-12,-162],hoehe:402,yaw:-1.39,pitch:.16,
 fahrt86:{ziel:[0,19,-208],schwenk:-.21,anker:'bogen'}
}
function vorlage(key112,teil112){
 const k=teil112
 function film(text,art,ort,ziel,hoehe,yaw,pitch,schwenk){
  return {key112,teil112,text,art,ort,hoehe,yaw,pitch,
   kamera:'detail',fahrt86:{ziel,schwenk,anker:key112},
   wechsel:art==='shot'?'zeitlupe':art==='schaft'?'schaft':undefined,tempo:art==='shot'?.28:.73}
 }
 switch(key112){
 case 'optic':{
  const lang=['scope','thermal','variable','side','hybrid'].includes(k)
  const offen=['iron','ladder','frame','ring'].includes(k)
  const seite=k==='side'||k==='carryDot'?1:-1
  return film(lang?'Vom Tubus zum Okular':offen?'Über die Visierlinie':'Vom Sockel zum Glas','aim',
   [0,lang?-7:-14,lang?-56:-20],[0,0,lang?12:0],lang?159:offen?166:108,
   seite*1.23,offen?.43:.26,-seite*1.08)
 }
 case 'muzzle':{
  const lang=k==='suppressor',breit=k==='duplex'
  return film(lang?'Die Dämpferhülse entlang':breit?'Beide Austritte im Rücklauf':'Mündungsprofil in Zeitlupe',
   'shot',[0,0,lang?104:40],[0,0,lang?32:9],lang?172:breit?147:118,
   lang?1.36:-1.33,breit?.59:.26,lang?.82:-1.01)
 }
 case 'barrel':{
  const sd=k.startsWith('sd'),kurz=['short','compact61','sdShort'].includes(k)
  const lang=['precision','long','sdLong'].includes(k)
  return film(sd?'Übergang zum Innenrohr':kurz?'Kurzer Laufansatz':'Vom Mantel zum Laufende',
   sd?'inspect':'shot',[0,0,kurz?48:85],[0,0,lang?-73:kurz?-12:-41],lang?205:kurz?153:184,
   sd?-1.24:1.21,.36,sd?-.96:.77)
 }
 case 'vorderschaft':{
  const offen=['steg','loch','leiter70'].includes(k)
  return film(offen?'Durch die Stege':'Unter der Stützhand','inspect',
   [0,0,46],[0,-5,-51],179,offen?1.18:-1.16,offen?-.18:-.52,offen?.87:-1.01)
 }
 case 'grip':{
  const unten=['funnel','weight','wide','target'].includes(k),oben=k==='carry'
  return film(oben?'Tragebügel von oben':unten?'Am Griffabschluss':'Die Griffkontur entlang','inspect',
   [13,oben?0:44,-6],[14,oben?0:unten?-9:5,5],oben?201:112,
   unten?1.13:-1.18,oben?.63:unten?-.52:-.16,unten?.81:-.87)
 }
 case 'schaft':{
  const bewegt=klappbar(k),kurz=k==='none'||k==='stumpf'
  return film(bewegt?'Dem Anschlag folgen':kurz?'Am hinteren Abschluss':'Von der Wange zur Kappe',
   bewegt?'schaft':'inspect',[20,13,kurz?-14:-72],[22,0,kurz?9:16],
   bewegt?269:kurz?153:208,bewegt?-1.24:1.28,bewegt?.66:.23,bewegt?-.92:.72)
 }
 }
}
// Suche und Spieler teilen dieselben Vorlagen. Der Suchindex übergibt
// seine bereits aufgelöste Teileliste. Ohne Archiv genügt das aktuelle Modell.
function katalog(id,reihen){
 if(fahrten.has(id))return fahrten.get(id)
 const serie=config({id}),liste=new Map()
 for(const {key,options} of reihen??groups({id,...serie})){
  if(!arten.includes(key))continue
  for(const {value,label} of options){
   const code=key+'/'+value
   if(value===serie[key]||liste.has(code))continue
   const g={id,[key]:value}
   if(proben101(g).length||proben106(g).length||proben110(g).length)continue
   // Gleiche Teile teilen sich den Kamerapfad. Die Suchliste braucht
   // nur den Titel, die Filmobjekte entstehen erst bei der Auswahl.
   if(!vorlagen.has(code))vorlagen.set(code,vorlage(key,value))
   liste.set(code,GUNS[id].name+' · '+label+' · '+vorlagen.get(code).text)
  }
 }
 fahrten.set(id,liste)
 return liste
}
export function titel112(id,reihen){
 const titel=[...katalog(id,reihen).values()]
 if(id==='mortar')titel.push(bogen.name)
 return titel
}
export function proben112(g){
 if(g.akimbo)return []
 const liste=katalog(g.id),aktiv=[]
 for(const key of arten){
  const code=key+'/'+g[key],name=liste.get(code)
  if(name)aktiv.push({...vorlagen.get(code),name})
 }
 if(g.id==='mortar')aktiv.push(bogen)
 return aktiv
}
