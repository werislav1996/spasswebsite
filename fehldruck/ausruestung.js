import {laufText106} from './werkstatt-106.js'
import {laufText101,magazine101} from './werkstatt-101.js'
import {magazine90} from './werkstatt-90.js'
import {magazine85} from './werkstatt-85.js'
import {magazine80} from './werkstatt-80.js'
import {magazine75} from './werkstatt-75.js'
import {magazine71} from './werkstatt-71.js'
import {aufnahmen41,stiele41} from './teile41.js'
import {belegung128,sorten128} from './arsenal128.js'
import {teile33,faecher33,passt33,einzeln33,lupe33,hinweis33} from './werkstatt-zubehoer.js'
import {duesen50,rohre50,speicher50} from './teile50.js'
import {daempferStufe,kitSperre} from './werkstatt-33.js'
import {sdLauf,sdText,sdHinweis} from './werkstatt-sd.js'
import {arbeitslicht,ids29h} from './werkstatt-29fgh.js'
import {hatDetail,kitDetails,kitIds,kitStufe,kitTeile,kitTraeger} from './werkstatt-kits.js'
import {magazine26} from './werkstatt-26.js'
import {magazine56,brauchtSchaft56} from './werkstatt-56.js'
import {klasseVon} from './werkstatt-klassen.js'
import {teile66} from './werkstatt-66.js'
import {magazine61} from './werkstatt-61.js'
import {belag} from './werkstatt-belag.js'
import {aufnahmen,vorderteile,passtVorne} from './vorderschaft.js'
import {arsenal63,feld63,neu63} from './arsenal63-profile.js'
// Platz 1 und 2 sind die Langwaffen, der alte Index 0 bleibt Platz 3.
// Die Prüfung kennt weder die Oberfläche noch den laufenden Spielstand.
export const taktisch53=['hornisse','murmeltier','alpenblick']
const plätze=[1,2,0,3]
export const slotIndex=n=>Number.isInteger(n)&&n>=1&&n<=4?plätze[n-1]:-1
export const slotNumber=index=>plätze.indexOf(index)+1
import {gedaempft,mitLicht,mitLaser,schaefte,laeufe,schlitten,muendungen,festeMündung,festerLauf,griffExtras,extras47,klappbar,einschiebbar,neu47,
 schaftText,griffText,ausbauText,gehaeuse} from './werkstatt-teile.js'
export {klappbar,wirksamerSchaft,festeMündung} from './werkstatt-teile.js'
const nurSeite=[...neu63.filter(id=>arsenal63[id].klasse==='Kurzwaffen'),'pistol','compact','revolver','eagle','taser','g18','b93']
const mp=[...neu63.filter(id=>arsenal63[id].klasse==='Maschinenpistolen'),'mp','mp5','uzi','p90','vector','mp7','bizon']
// Die bisherigen Griff- und Laserserien bleiben von der Führung unabhängig.
const bisherigePaare=[...neu63.filter(id=>arsenal63[id].paar),'pistol','compact','revolver','eagle','mp','mp5','uzi','g18','b93','mp7']
const lang=['carbine','sg550','akm','lmg','lever','scar','aug','famas','g36c','m60','mg42']
const fern=['rifle','m82','bow','fern','vss']
const modelle=Object.keys(schaefte)
const varianten={match:'pistol',kurier:'mp',kurz:'mp',prisma:'rifle',sturm:'carbine',sehne:'bow'}
const serienLaser=id=>arsenal63[id]?arsenal63[id].laser:bisherigePaare.includes(id)||lang.includes(id)||mp.includes(id)||['pump','double','rotation','nail','spas','aa12'].includes(id)
export const canLaser=(id,gehaeuse)=>serienLaser(id)||!!kitStufe({gehaeuse})&&kitIds.includes(id)&&!ids29h.includes(id)&&!['saw','compound','throwing'].includes(id)
export const canLight=(id,key)=>canLaser(id,key)||!!kitStufe({gehaeuse:key})&&arbeitslicht(id)
const passtLicht=(id,c)=>c.laser==='none'||(c.laser==='light'?canLight(id,c.gehaeuse):mitLaser(c.laser)&&canLaser(id,c.gehaeuse))
export const muendungsText=(id,variant)=>({
 suppressor:'Schalldämpfer integriert',compensator:'Kompensator integriert',brake:'Mündungsbremse integriert'
})[festeMündung(id,variant)]??''
const paarModelle=new Set(['revolver','sw500','saa','rhino','lemat','rsh12','judge','double','w1887','hs10','shockwave','axe'])
export const canPair=id=>['pistolen','mp'].includes(klasseVon.get(id)?.key)||paarModelle.has(id)
export function fitsSlot(id,index){
 return modelle.includes(id)&&!!slotNumber(index)&&(index===3?taktisch53.includes(id):index===0?nurSeite.includes(id)||mp.includes(id):!nurSeite.includes(id))
}
export function targetSlot(w,id,preferred=w.slot){
 const owned=w.slots.findIndex(g=>g?.id===id)
 if(owned>=0)return owned
 if(fitsSlot(id,3)&&!w.slots[3])return 3
 // Erst freie Plätze. Bei voller Belegung hat die gewählte geeignete
 // Position Vorrang, sonst die zweite Hauptwaffe wie im alten Inventar.
 const free=plätze.filter(i=>fitsSlot(id,i)&&!w.slots[i])
 if(free.length)return free.includes(preferred)?preferred:free[0]
 return fitsSlot(id,preferred)?preferred:[2,1,0].find(i=>fitsSlot(id,i))??-1
}

const modi={...feld63('modus'),
 gatling:['auto'],m60:['auto'],mg42:['auto'],
 mp:['auto','burst'],mp5:['auto','burst','single'],uzi:['auto','single'],
 compact:['single','burst'],carbine:['single','auto'],akm:['auto','single'],
 sg550:['auto','burst','single'],double:['single','both'],lmg:['auto','burst'],rotation:['auto','single'],
 g18:['single','auto'],b93:['single','burst'],p90:['single','auto'],vector:['single','burst','auto'],
 mp7:['single','auto'],bizon:['single','auto'],scar:['single','auto'],aug:['single','auto'],
 famas:['single','burst','auto'],g36c:['single','burst','auto'],vss:['single','auto'],
 spas:['pump','single'],aa12:['single','auto']
}
const einzel=['single']
export const fireModes=id=>Object.hasOwn(modi,id)?modi[id]:einzel
export const burstSize=id=>id==='compact'||id==='vector'||id==='an94'?2:id==='lmg'?5:3
const integrierte={p90:'reflex',aug:'carry',famas:'carry'}
const grundOptik=id=>arsenal63[id]?arsenal63[id].visier[0]:fern.includes(id)?'scope':integrierte[id]??'iron'
const optikTabelle={...feld63('visier'),
 mp5:['iron','dot','holo','hybrid'],revolver:['iron','dot','prism'],
 rifle:['iron','dot','prism','scope','side'],m82:['iron','prism','scope','thermal'],
 fern:['iron','prism','scope','side','thermal'],bow:['iron','dot','scope'],
 quad:['iron','frame','thermal'],gl:['iron','ladder','dot'],rocket:['iron','ladder','dot','scope'],
 sechser:['iron','ladder'],flare:['iron','ladder'],taser:['iron','twin'],
 flamer:['iron','screen'],bar:['iron'],rivet:['iron','dot','prism'],gatling:['iron','dot','reflex'],
 p90:['reflex','iron','dot','holo'],aug:['carry','iron','dot','holo','carryDot'],famas:['carry','iron','dot','prism'],
 g36c:['iron','dot','holo','hybrid'],vss:['iron','prism','scope'],m60:['iron','dot','prism'],
 mg42:['iron','reflex'],harpoon:['iron','ring','dot']
}
function serienOptiken(id){
 if(Object.hasOwn(optikTabelle,id))return optikTabelle[id]
 if(['carbine','sg550','scar'].includes(id))return ['iron','dot','holo','prism','hybrid','side']
 if(lang.includes(id))return ['iron','dot','holo','prism']
 if(mp.includes(id)||['pump','rotation','aa12'].includes(id))return ['iron','dot','holo']
 return ['iron','dot']
}
const zusatzZoom=optic=>['hybrid','side','thermal','variable'].includes(optic)
export const hatZoom=g=>lupe33(g)||zusatzZoom(g.optic)||g.optic==='scope'&&(fern.includes(g.id)||!!arsenal63[g.id])
// Die erste Zahl ist die Seriengrösse. Varianten ändern die Mündung oder
// den Verschluss, keine davon verändert den Magazinschacht.
// Die bisherigen Trommeln bleiben unter ihrem gespeicherten Schlüssel erhalten.
export const istTrommel=k=>k==='rad101'||k==='speiche80'||k==='rad75'||k==='drum'||k==='twin'||k==='coil'||k==='compactDrum'||k==='beltDrum'
export const usasTrommel=k=>k!=='box'&&k!=='clear'
export const doppeltrommel=(id,k='drum')=>k==='twin'||k==='drum'&&(id==='carbine'||id==='g36c'||id==='snake')||id==='snake'&&k==='compactDrum'
export const trommelName=(id,k)=>k==='compactDrum'?(id==='snake'?'Kompakt-Doppeltrommel':'Kompakttrommel'):k==='beltDrum'?'Gurttrommel':id==='lewis'?'Tellermagazin':k==='coil'?'Nagelrolle':doppeltrommel(id,k)?'Doppeltrommel':['lmg','m60','mg42'].includes(id)?'Gurttrommel':'Trommel'
const magazin={...feld63('magazine'),
 pistol:{standard:12,long:17,drum:32},compact:{standard:9,long:12,drum:24},eagle:{standard:7,long:9,drum:15},
 mp:{standard:30,long:40,drum:60,twin:90},mp5:{standard:30,long:40,drum:50},uzi:{standard:32,long:40,drum:50},
 carbine:{standard:20,long:30,drum:60},sg550:{standard:20,long:30,drum:60,clear:20,coupled:30},akm:{standard:30,long:40,drum:75,twin:100},
 rifle:{standard:5,long:8,drum:15},m82:{standard:5,long:10,drum:15},lmg:{standard:60,long:90,drum:120},
 pump:{standard:5,long:7},lever:{standard:7,long:9},rotation:{standard:12,long:20,box:8},
 nail:{standard:15,long:22,light:10,coil:40},rivet:{standard:4,long:6,light:3,extra:8,coil:12},fern:{standard:5,long:7,drum:12},
 flamer:{standard:80,long:120,light:50},
 revolver:{standard:6},double:{standard:2},sechser:{standard:6},bow:{standard:1,cassette:4},
 shield:{standard:10,long:15,drum:25},gl:{standard:1},rocket:{standard:1},quad:{standard:4},gatling:{standard:120,pack:180},bar:{standard:1},
 taser:{standard:2},flare:{standard:1},dual:{standard:12},
 g18:{standard:17,long:24,extra:33,drum:50,twin:64},b93:{standard:15,long:20,drum:40},p90:{standard:50,clear:50},
 vector:{standard:19,long:33,drum:50,twin:70},mp7:{standard:20,long:30,extra:40,drum:60},bizon:{standard:48,long:64},
 scar:{standard:20,long:30,drum:50,twin:80},aug:{standard:30,long:42,clear:30,drum:60},famas:{standard:25,long:30,drum:60},
 g36c:{standard:30,coupled:30,drum:60},vss:{standard:10,long:20,drum:30},spas:{standard:6,long:8},
 aa12:{standard:8,long:12,drum:20,twin:32},m60:{standard:60,long:100,drum:150},mg42:{standard:50,long:100,drum:125},
 harpoon:{standard:1}
}
// Varianten mit eigenem Körper. Klarsicht übernimmt die Serienkapazität.
const neueMagazine={
 drum:{p08:32,m1911:24,m92:40,p210:24,mac10:60,vz61:48,fg42:45,bren:60},
 twin:{mp5:72,uzi:64,mp7:80,sg550:80,aug:60,famas:80,m14ebr:60,stgw57:50},
 curve:{mp:45,mp5:45,carbine:40,sg550:35,akm:50,scar:35,g36c:45,vss:25,vector:40,aa12:16},
 stick:{pistol:23,compact:19,eagle:12,b93:28,mp:50,mp5:48,uzi:48,vector:42,mp9:40,fmg9:36},
 clear:{}
}
for(const id of ['mp','mp5','vector','carbine','akm','scar','g36c','famas','vss','aa12','rifle','fern','m82','m14ebr','g28','svd'])
 neueMagazine.clear[id]=magazin[id].standard
for(const [key,liste] of Object.entries(neueMagazine))
 for(const [id,n] of Object.entries(liste))magazin[id]={...magazin[id],[key]:n}
for(const [key,liste] of Object.entries(magazine26))
 for(const [id,n] of Object.entries(liste))magazin[id]={...magazin[id],[key]:n??magazin[id].standard}
// Die Doppeltrommeln von M4A1 und G36C behalten ihren alten Schlüssel.
const optionen33={
 compactDrum:{mp40:56,carbine:50,g36c:50,fal:45,an94:60,stg44:55,g3:45,sg553:60,m1918:45},
 twin:{mp9:64,b93:56,ash12:48,f2000:80},
 beltDrum:{pkm:75,m1919:75,mag58:75},
 light:{rpd:60,bizon:32,p90:35,g11:30},
 long:{dp27:63,w1897:7,shockwave:7,wa2000:10}
}
for(const [key,liste] of Object.entries(optionen33))
 for(const [id,n] of Object.entries(liste))magazin[id]={...magazin[id],[key]:n}
for(const [key,liste] of Object.entries(magazine56))
 for(const [id,n] of Object.entries(liste))magazin[id]={...magazin[id],[key]:n??magazin[id].standard}
for(const [key,liste] of Object.entries(magazine61))
 for(const [id,n] of Object.entries(liste))magazin[id]={...magazin[id],[key]:n}
for(const katalog of [magazine71,magazine75,magazine80,magazine85,magazine90,magazine101])for(const [id,[k,n]] of Object.entries(katalog))
 magazin[id]={...magazin[id],[k]:n}
magazin.xm25={...magazin.xm25,[teile66.xm25.magazine]:7}
// Die neuen Klarsichtkästen tauschen nur das Gehäuse der Zuführung.
magazin.uzi.clear=magazin.uzi.standard
magazin.rotation.clear=magazin.rotation.box
const kitKasten=(id,k)=>k==='clear'&&(id==='uzi'||id==='rotation')
export const magazinformen=id=>Object.keys(magazin[id]??{})
export function capacity(g,variant=null){
 const m=magazin[g.id],key=g.magazine??'standard'
 return m&&Object.hasOwn(m,key)?m[key]:0
}
function serienGriffe(id){
 const struktur=belag(id)?['struktur']:[]
 if(arsenal63[id])return ['factory',...arsenal63[id].griff,...struktur]
 return [...new Set(['factory','rush','weight',...(bisherigePaare.includes(id)||id==='taser'?['rubber']:[]),...(griffExtras[id]??[]),...struktur])]
}
const serienTraeger=id=>['sg550','carbine','akm','scar','g36c','sg553'].includes(id)
export const traeger=id=>serienTraeger(id)||kitTraeger(id)
function serienStuetzen(id){
 if(arsenal63[id])return arsenal63[id].stuetze
 if(serienTraeger(id))return ['none','vertical','angled','schraeg','kurz',...id==='scar'?['bipod']:[],'werfer','repetier','automatik','flamme']
 if(['mp','mp5','uzi','rotation'].includes(id))return ['none','vertical','angled',...id==='uzi'?[]:['schraeg'],'kurz']
 if(['rifle','m82','fern','vss'].includes(id))return ['none','bipod']
 if(['rivet','lmg','m60'].includes(id))return ['none','vertical','bipod']
 if(['flamer','sechser','rocket'].includes(id))return ['none','vertical']
 if(['b93','aug'].includes(id))return ['none','fold']
 if(id==='vector')return ['none','angled','kurz']
 if(id==='mp7')return ['none','fold','angled']
 if(id==='famas')return ['none','angled','bipod']
 if(id==='mg42')return ['none','carrier','bipod']
 if(id==='aa12')return ['none','kurz']
 if(id==='nail')return ['none','guard']
 if(id==='harpoon')return ['none','loop','reel']
 return ['none']
}
// Die Serienauswahl bleibt vorne, auch bei Modellen mit integrierter Optik.
// Vorab pro Modell zusammenstellen, damit die Prüfung jedes Spielstands
// und jeder Änderung dieselben Aufnahmen verwendet wie die 3D-Werkstatt.
function erweitere(fach,serie,teile){
 const liste=Object.fromEntries(modelle.map(id=>[id,[...serie(id)]]))
 for(const [teil,ids] of Object.entries(teile))
  for(const id of ids.split(' '))liste[id].push(teil)
 // Vorausberechnen, damit die Validierung auch bei vielen Waffen im Feld
 // dieselben Listen wie die Materialausgabe ohne weitere Kopien benutzt.
 const auswahl=[liste,...[1,2].map(stufe=>Object.fromEntries(kitIds.map(id=>[id,kitTeile(id,fach,liste[id],stufe)])))]
 return (id,gehaeuse)=>auswahl[kitStufe({gehaeuse})][id]??liste[id]??serie(id)
}
const optics=erweitere('optic',serienOptiken,{
 reflex:'mp5',
 panorama:'fg42 ash12 tkb059 f2000 gm94 neostead calico pistol compact eagle revolver g18 b93 mp mp5 uzi p90 vector mp7 bizon carbine sg550 akm lever lmg scar aug famas g36c m60 pump double rotation spas aa12 nail rivet harpoon fmg9 m14ebr g28 sks stgw57 mp9 ksg g11 sw500 pkm c96 benelli shockwave six12 fal g3 sg553 mag58',
 variable:'martini fg42 tkb059 f2000 ash12 neostead carbine sg550 akm lever lmg scar aug famas g36c m60 rifle fern m82 vss svd m14ebr g28 sg550sn sks k31 stgw57 pkm fal g3 sg553 m95 wa2000 mag58 mosin',
 thermal:'rifle vss svd m14ebr sg550sn scar sg550 carbine sg553'
})
function griffe66(id){
 const griff=teile66[id]?.grip
 return griff?[...serienGriffe(id),griff]:serienGriffe(id)
}
const grips=erweitere('grip',griffe66,{
 bogen96:'flamer',keil96:'shield',steggriff96:'shield',
 // Geschlossene Schalen um das Magazin, offene Streben nur bei freiem Griff.
 funnel:'pistol compact eagle g18 b93 uzi mp7 fmg9 mp9 shield m1911 m92',
 steep:'pistol compact eagle g18 b93 mp mp5 uzi p90 vector mp7 bizon carbine sg550 akm lmg scar aug famas g36c m60 mg42 pump rotation spas aa12 nail rivet harpoon shield xm25 fmg9 mp9 ksg g11 pkm benelli six12 fal g3 sg553',
 skeleton:'ash12 tkb059 f2000 calico neostead revolver mp mp5 vector bizon carbine sg550 akm lmg scar g36c m60 mg42 rifle fern m82 bow vss pump spas aa12 rotation nail rivet harpoon s18 svd m14ebr g28 sg550sn stgw57 sw500 pkm c96',
 target:'revolver p90 lever aug famas double rifle fern m82 bow vss s18 svd m14ebr g28 sg550sn sks k31 stgw57 ksg g11 sw500 c96 xm25 p08 m1911 m92 rhino p210 wa2000 m95'
})
export const supports=erweitere('support',serienStuetzen,{
 kurz:'ash12 tkb059 f2000',
 bridge:'ash12 tkb059 f2000 mp mp5 vector carbine sg550 akm lmg scar g36c m60 rotation aa12 rivet m14ebr g28 sg553'
})
const schulterteile=erweitere('schaft',id=>schaefte[id],{})
function extras(id,variant,form){
 if(kitStufe({gehaeuse:form})){
  if(id==='six12')return ['none','clear']
  if(id==='shield'||id==='nail')return ['none',...extras47[id].filter(k=>k!=='light')]
 }
 if(variant==='prisma')return ['none','fine']
 return ['none',...(extras47[id]??[])]
}
const paarOhneSchaft=['rsh12','judge','alien','axe','af2011','double','shockwave']
// Auch die direkte Ausgabe eines Paars erfolgt in der passenden Kurzform.
// Gespeicherte Konfigurationen werden unverändert von validConfig geprüft.
export function paarConfig(id,c){
 if(c.akimbo!==true||!['double','shockwave'].includes(id))return c
 if(!validConfig({id},null,{...c,akimbo:false}))return c
 const kurz={...c,schaft:'none',geklappt:false}
 if(id==='double')kurz.barrel='short'
 if(id==='shockwave'&&kurz.zubehoer==='schaft')kurz.zubehoer='none'
 for(const k of faecher33)if(brauchtSchaft56(id,k,kurz[k]))kurz[k]='none'
 return kurz
}
// Freiraum für Tank und Magazin in beiden Wechselrichtungen prüfen.
const polsterHinweis='Das Schulterpolster benötigt einen Schaft.'
const schaftHinweis='Dieses Teil braucht einen montierten Schaft.'
export function sperrgrund(id,c){
 if(id==='billard'&&c.schaft==='none'&&c.beschlag==='polster')return polsterHinweis
 if(c.schaft==='none'&&faecher33.some(k=>brauchtSchaft56(id,k,c[k])))return schaftHinweis
 if(id==='double'&&c.akimbo&&c.barrel!=='short')return 'Akimbo benötigt den kurzen Lauf.'
 if(c.akimbo&&paarOhneSchaft.includes(id)&&(c.schaft!=='none'||id==='shockwave'&&c.zubehoer==='schaft'))return 'Akimbo benötigt zwei Waffen ohne Schulterstütze.'
 if(id==='rsh12'&&c.schaft==='none'&&c.support!=='none')return 'Der Stützgriff benötigt den Karabinerrahmen.'
 if(c.akimbo&&faecher33.some(k=>einzeln33(id,c[k])))return 'Dieses Teil benötigt die freie Stützhand.'
 if(c.muzzle==='suppressor'&&kitStufe(c)<daempferStufe[id])return kitSperre(id)
 if(sdLauf(c.barrel)&&c.muzzle!=='standard')return sdHinweis
 if(kitStufe(c)&&c.extra==='light'&&(id==='shield'||id==='nail'))return 'Das Arbeitslicht hat im Kit ein eigenes Fach.'
 if(kitStufe(c)&&c.akimbo&&bisherigePaare.includes(id)&&c.support!=='none')return 'Stützgriffe sind für die Einzelwaffe vorgesehen.'
 if(arsenal63[id]){
  if(c.akimbo&&!canPair(id))return 'Diese Waffe ist nur einzeln verfügbar.'
  if(!passtLicht(id,c))return 'Keine Schiene für Licht oder Laser an diesem Modell.'
  if(!supports(id,c.gehaeuse).includes(c.support))return 'Die Stütze passt nicht an diese Front.'
  if(!muendungen(id).includes(c.muzzle))return 'Diese Mündung passt nicht zum Lauf.'
  if(!schulterteile(id,c.gehaeuse).includes(c.schaft))return 'Dieser Schaft passt nicht zur Aufnahme.'
  if(!laeufe(id).includes(c.barrel))return 'Diese Lauflänge ist nicht verfügbar.'
  if(!schlitten(id).includes(c.slide))return 'Dieser Schlitten passt nicht zum Modell.'
  if(!Object.hasOwn(magazin[id],c.magazine))return 'Das Magazin passt nicht zur Zuführung.'
  if(!grips(id,c.gehaeuse).includes(c.grip))return 'Der Griff passt nicht zum Rahmen.'
  if(!extras(id,null,c.gehaeuse).includes(c.extra))return 'Dieser Ausbau ist nicht vorgesehen.'
  if(c.zoom&&c.optic!=='scope'&&!zusatzZoom(c.optic)&&!lupe33(c))return 'Das Visier hat keine zweite Zoomstufe.'
  if(!optics(id,c.gehaeuse).includes(c.optic))return 'Dieses Visier passt nicht auf die Aufnahme.'
 }
 if(c.slide==='extended'&&c.barrel!=='long')return 'Extended braucht den verlängerten Lauf. Erst den Lauf verlängern oder einen anderen Schlitten wählen.'
 if(c.support!=='flamme')return ''
 if(istTrommel(c.magazine))return 'Die Trommel versperrt den Tankwechsel. Standardmagazin oder anderen Unterlauf wählen.'
 if(c.magazine==='coupled')return 'Der zweite Kasten blockiert den Tankwechsel. Einzelmagazin oder anderen Unterlauf wählen.'
 return ''
}
const altKeys=['optic','silencer','laser','fireMode','zoom','akimbo']
const alteTeile=[...altKeys,'magazine','grip','support','extra']
const bisAcht=[...alteTeile,'schaft','geklappt']
const keys=[...bisAcht.filter(k=>k!=='silencer'),'muzzle','barrel','slide','carrier','gehaeuse','vorderschaft',...faecher33]
const mitDetail=[...keys,'detail']
const daten128=Object.fromEntries(Object.entries(belegung128).map(([id,liste])=>[id,[...mitDetail,...liste]]))
const belegungText={normal:'Standard',hard:'Hartkern',fire:'Brand',buck:'Schrot',bird:'Feinschrot',slug:'Slug',dragon:'Dragon’s Breath',explosive:'Explosiv',match:'Match',subsonic:'Unterschall',tracer:'Leuchtspur'}
// Das Einzelfeld muzzle ist die gespeicherte Auswahl. An Waffen bleibt
// silencer als abgeleitetes Signal für bisherige Bild- und Klangpfade.
export function config(g,variant=g.variant??null){
 const id=g.id,fest=festeMündung(id,variant)
 const barrel=festerLauf(id,variant)||fest&&sdLauf(g.barrel)||id==='gatling'&&typeof g.barrel==='number'?'standard':g.barrel??'standard'
 return {optic:g.optic??grundOptik(id),laser:g.laser??'none',
  fireMode:g.fireMode??fireModes(id)[0],zoom:g.zoom??0,akimbo:g.akimbo??false,
  magazine:g.magazine??'standard',grip:g.grip??'factory',support:g.support??arsenal63[id]?.stuetze[0]??'none',extra:g.extra??'none',
  schaft:g.schaft??schaefte[id]?.[0]??'none',geklappt:g.geklappt??false,
  muzzle:fest??g.muzzle??(g.silencer&&!sdLauf(barrel)?'suppressor':'standard'),barrel,slide:g.slide??'standard',
  ...(hatDetail(id)||hatDetail(g.carrier)?{detail:g.detail??'standard'}:{}),
  ...(belegung128[id]?Object.fromEntries(belegung128[id].map(k=>[k,g[k]??'standard'])):{}),
  zubehoer:g.zubehoer??'none',beschlag:g.beschlag??'none',
  gehaeuse:g.gehaeuse??'none',vorderschaft:g.vorderschaft??'standard',carrier:id==='shield'?g.carrier??g.shieldCarrier??'factory':'factory'}
}
export function waehleTeil(g,key,value,variant=g.variant??null){
 let c={...config(g,variant),[key]:value}
 if(key==='akimbo'&&value)c=paarConfig(g.id,c)
 if(g.id==='double'&&key==='barrel'&&value!=='short'||g.id==='shockwave'&&key==='zubehoer'&&value==='schaft')c.akimbo=false
 if(key==='barrel'&&sdLauf(value)){
  c.muzzle='standard'
  if(c.slide==='extended')c.slide='standard'
 }
 // Beim Abrüsten nur kitgebundene Teile lösen. planGun bucht die
 // verbliebene Modulladung regulär zurück in den gemeinsamen Vorrat.
 if(key==='gehaeuse'&&kitStufe(g)>kitStufe(c)){
  const basis=config({id:g.id},variant)
  for(const [feld,werte] of Object.entries({optic:optics,support:supports,grip:grips,schaft:schulterteile})){
   if(werte(g.id,value).includes(c[feld]))continue
   c[feld]=basis[feld]
   if(feld==='optic')c.zoom=0
   if(feld==='schaft')c.geklappt=false
  }
  if(hatDetail(g.id))c.detail='standard'
  if(c.muzzle==='suppressor'&&kitStufe(c)<daempferStufe[g.id])c.muzzle='standard'
  if(!passtLicht(g.id,c))c.laser='none'
  if(!extras(g.id,variant,value).includes(c.extra))c.extra='none'
  if(!kitStufe(c)&&kitKasten(g.id,c.magazine))c.magazine=g.id==='rotation'?'box':'standard'
 }
 if((key==='akimbo'||key==='gehaeuse')&&c.akimbo&&kitStufe(c)&&bisherigePaare.includes(g.id))c.support='none'
 // Schild und Nagler führen das bisherige Arbeitslicht im Kit separat.
 if(key==='gehaeuse'&&(g.id==='shield'||g.id==='nail')){
  if(kitStufe(c)&&c.extra==='light'){
   c.laser=mitLaser(c.laser)?'combo':'light'
   c.extra='none'
  }
  if(!kitStufe(c)&&g.id==='shield'&&g.laser==='light'&&c.extra==='none')c.extra='light'
 }
 if(paarOhneSchaft.includes(g.id)){
  if(key==='akimbo'&&value&&bisherigePaare.includes(g.id)){
   c.schaft='none';c.geklappt=false;c.support='none'
  }
  if(key==='schaft'&&value!=='none')c.akimbo=false
  if(g.id==='rsh12'){
   if(key==='schaft'&&value==='none')c.support='none'
   if(key==='support'&&value!=='none'){
    c.akimbo=false
    if(c.schaft==='none')c.schaft='factory'
   }
  }
 }
 if(g.id==='billard'&&key==='schaft'&&value==='none'&&c.beschlag==='polster')c.beschlag='none'
 if(key==='schaft'&&value==='none')for(const k of faecher33)if(brauchtSchaft56(g.id,k,c[k]))c[k]='none'
 if(key==='schaft'&&!klappbar(value))c.geklappt=false
 if(key==='akimbo'&&value)for(const k of faecher33)if(einzeln33(g.id,c[k]))c[k]='none'
 if((key==='optic'||faecher33.includes(key)||key==='gehaeuse')&&!fern.includes(g.id)&&!hatZoom({id:g.id,...c}))c.zoom=0
 return c
}
const genau=(c,felder)=>c&&typeof c==='object'&&!Array.isArray(c)&&
 Object.keys(c).length===felder.length&&felder.every(k=>Object.hasOwn(c,k))
export function validConfig(g,variant,c){
 if(!g||!modelle.includes(g.id)||!genau(c,daten128[g.id]??(hatDetail(g.id)?mitDetail:keys))||
    (variant!=null&&(typeof variant!=='string'||!Object.hasOwn(varianten,variant)||varianten[variant]!==g.id)))return false
 if(belegung128[g.id]?.some(k=>c[k]!=='standard'&&!sorten128[g.id].includes(c[k])))return false
 if(hatDetail(g.id)&&c.detail!=='standard'&&
    (kitStufe(c)!==2||!kitDetails[g.id].options.some(o=>o.value===c.detail)))return false
 return passt33(g.id,c)&&passtVorne(g.id,c.vorderschaft)&&(c.gehaeuse==='none'||typeof c.gehaeuse==='string'&&Object.hasOwn(gehaeuse[g.id]??{},c.gehaeuse))&&
  optics(g.id,c.gehaeuse).includes(c.optic)&&fireModes(g.id).includes(c.fireMode)&&
  passtLicht(g.id,c)&&
  (!kitKasten(g.id,c.magazine)||!!kitStufe(c))&&
  laeufe(g.id,variant).includes(c.barrel)&&muendungen(g.id,variant).includes(c.muzzle)&&schlitten(g.id).includes(c.slide)&&
  (c.carrier==='factory'||g.id==='shield'&&c.carrier==='strap')&&
  (c.zoom===0||c.zoom===1&&(fern.includes(g.id)||lupe33(c)||zusatzZoom(c.optic)||arsenal63[g.id]&&c.optic==='scope'))&&
  (c.akimbo===false||c.akimbo===true&&canPair(g.id))&&
  typeof c.magazine==='string'&&Object.hasOwn(magazin[g.id],c.magazine)&&
  schulterteile(g.id,c.gehaeuse).includes(c.schaft)&&(c.geklappt===false||c.geklappt===true&&klappbar(c.schaft))&&
  grips(g.id,c.gehaeuse).includes(c.grip)&&supports(g.id,c.gehaeuse).includes(c.support)&&extras(g.id,variant,c.gehaeuse).includes(c.extra)&&!sperrgrund(g.id,c)
}
// Nur die alte Zehn-Felder-Form übernehmen. Kein nachträgliches Freischalten
// von Neuzugängen via Herabstufen eines Profils oder Kontrollpunkts.
export const trommelBisSechs=id=>['pistol','compact','eagle','mp','mp5','uzi','carbine','sg550','akm'].includes(id)
const altSchaft={rifle:['brace','light'],m82:['pad'],fern:['brace'],bow:['brace'],gl:['pad'],sechser:['pad'],rocket:['pad']}
export function teileBisSechs(id,c,variant=null){
 if(arsenal63[id]||neu47.includes(id)||!genau(c,alteTeile)||!['factory','rush','weight','rubber'].includes(c.grip)||
    c.grip==='rubber'&&!bisherigePaare.includes(id)&&id!=='taser'||!['standard','long','light','drum','box'].includes(c.magazine)||
    !['none','fine','holder','speedloader','quiver','lever','guard','window'].includes(c.extra)||
    !['none','vertical','angled','schraeg','kurz','werfer','repetier','automatik','bipod','light','pad','brace'].includes(c.support)||
    !['iron','dot','holo','ladder','twin','scope','prism'].includes(c.optic))return null
 if(c.magazine==='drum'&&!trommelBisSechs(id))return null
 if(c.silencer&&['lmg','double','lever','shield'].includes(id)||c.magazine==='light'&&id!=='nail'||c.magazine==='long'&&id==='shield'||
    c.support==='bipod'&&id==='rivet'||c.support==='vertical'&&['lmg','sechser','rocket'].includes(id)||
    c.extra==='holder'&&!['flare','double','taser'].includes(id)||c.extra==='guard'&&id!=='shield'||
    c.optic==='prism'&&['revolver','rivet'].includes(id)||c.optic==='scope'&&id==='rocket')return null
 if(['light','pad','brace'].includes(c.support)){
  if(!altSchaft[id]?.includes(c.support))return null
  return uebernehmen(id,variant,{...c,schaft:c.support,support:'none'})
 }
 return uebernehmen(id,variant,c)
}
const auslesen=(g,felder)=>Object.fromEntries(felder.map(k=>[k,g[k]]))
export const teileAusWaffe=g=>auslesen(g,alteTeile)
export const teileBisAchtAusWaffe=g=>auslesen(g,bisAcht)
// Nur die historischen Leser verstehen «aus». Fehlende oder zusätzliche
// Felder in einem neuen Profil werden nicht als alte Version erraten.
function uebernehmen(id,variant,c){
 if(typeof c.silencer!=='boolean'||c.akimbo&&!bisherigePaare.includes(id))return null
 const {silencer,laser,...teile}=c
 const neu={...config({id,silencer},variant),...teile,laser:laser==='off'?'none':laser}
 if(id==='dual'){
  // Die Fundwaffe im Hauptspiel ist nur die linke Hälfte. Aktive Paare
  // laufen seit der zweiten Ausgabe als pistol mit akimbo=true.
  if(variant!=null||Object.entries(config({id})).some(([k,v])=>neu[k]!==v))return null
 }else if(!validConfig({id},variant,neu))return null
 return neu
}
// Profil 7 und Waffenstand 8. In den beiden Vorgängern zuerst die
// historische Dämpferform prüfen und entfernen (werkstatt-profil.js).
export function migrateParts(id,variant,c){
 if(arsenal63[id]||!genau(c,bisAcht))return null
 if(id==='shield'){
  if(!['factory','strap'].includes(c.schaft))return null
  return uebernehmen(id,variant,{...c,carrier:c.schaft,schaft:'none'})
 }
 if(id==='eagle'&&c.schaft!=='none'||c.schaft==='none'&&
    ['carbine','sg550','akm','lever','rotation','rivet','bizon','scar','g36c','aa12'].includes(id))return null
 return uebernehmen(id,variant,c)
}
// Nur historisch gültige Kombinationen übernehmen. Neue IDs und Anbauten
// können so nie über einen heruntergestuften Altstand eingeschleust werden.
export function migrateConfig(id,variant,c,grip='factory'){
 if(arsenal63[id]||neu47.includes(id)||!genau(c,altKeys)||['quad','gatling','rotation','eagle','sechser','flamer','fern'].includes(id)||c.silencer&&['pump','m82','rifle','revolver','double','lever','shield'].includes(id))return null
 const oldSight=fern.includes(id)?c.optic==='scope':lang.includes(id)||mp.includes(id)||
  ['pistol','compact','revolver','pump'].includes(id)||c.optic==='iron'
 return oldSight&&!(id==='nail'&&c.laser==='on')?uebernehmen(id,variant,{...c,grip}):null
}
// Profile vor der Werkstatt 2.0 sowie die ersten drei Prototypen.
// Nur auf der geladenen Kopie ergänzen. Alle anderen Teile bleiben prüfbar.
export function rahmenNachtragen(id,c){
 if(!c||typeof c!=='object')return
 for(const k of faecher33)if(!Object.hasOwn(c,k))c[k]='none'
 if(hatDetail(id)&&!Object.hasOwn(c,'detail'))c.detail='standard'
 if(!Object.hasOwn(c,'vorderschaft'))c.vorderschaft='standard'
 if(Object.hasOwn(c,'gehaeuse'))return
 c.gehaeuse='none'
 if(['fern','g18','xm25'].includes(id)&&typeof c.extra==='string'&&Object.hasOwn(gehaeuse[id],c.extra)){
  c.gehaeuse=c.extra
  c.extra='none'
 }
}
// alt bleibt nur die Anzeige der alten Zweitfunktion. So können Archiv,
// alte Bedienelemente und die bisherigen Animationspfade dieselbe Waffe lesen.
export function setConfig(g,c){
 if(g.extra!==c.extra)delete g.losePatronen
 for(const k of keys)g[k]=c[k]
 if(belegung128[g.id])for(const k of belegung128[g.id])g[k]=c[k]??'standard'
 if(hatDetail(g.id))g.detail=c.detail??'standard'
 g.silencer=gedaempft(c.muzzle,c.barrel)
 if(g.id==='pistol')g.alt=g.silencer
 else if(fern.includes(g.id))g.alt=c.optic==='scope'&&!!c.zoom
 else if(fireModes(g.id).length>1)g.alt=c.fireMode!==fireModes(g.id)[0]
 return g
}
// Beim Laden erst eine Kopie der historischen Daten übergeben. Kapazität,
// Modell, Wertebereiche und Bestand werden anschliessend im Spielstand geprüft.
export function upgradeGun(g,quelle=false,loaded=false,variant=null){
 const alt=g.alt,dual=g.id==='dual'
 if(dual&&quelle){
  g.mag=0;g.reserve=0;g.left=12;g.silencer=false;g.alt=false
 }else if(dual)g.id='pistol'
 const c=config({id:g.id,silencer:g.id==='pistol'&&!dual?alt||g.silencer:g.silencer},variant)
 if(dual&&!quelle)c.akimbo=true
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
 diopterGold:['Diopter · Goldring','Warmer Kontrastring an der Lochkimme.'],
 carryDot:['Tragegriff · Punkt','Punktabsehen für die integrierte Optik.'],
 diopter:['Diopter','Durch die Lochkimme über das Korn zielen.'],
 iron:['Offen · Kimme und Korn','Freie Sicht über die mechanische Visierung.'],
 scope:['Zielfernrohr','Glas mit zwei Zoomstufen.'],
 ladder:['Klappvisier','Höhenmarken für die Flugbahn.'],
 twin:['Doppelpunkt','Zwei Hilfsmarken für die Kontakte.'],
 dot:['Rotpunkt','Einzelner Leuchtpunkt ohne Vergrösserung.'],
 holo:['Holo','Breites Fenster mit Ring und Punkt.'],
 prism:['Prisma 4×','Vierfache Vergrösserung, engeres Sichtfeld.'],
 hybrid:['Hybrid','Rotpunkt und wegklappbare Vergrösserung.'],
 side:['Seitliches Mikrovisier','Zwischen Hauptoptik und seitlichem Rotpunkt kippen.'],
 panorama:['Panoramavisier','Breites, offenes Fenster. Die Spitze des Leuchtwinkels zeigt auf die Mitte.'],
 variable:['Wechselglas 1–6×','M wechselt zwischen Leuchtring bei 1× und feinem Absehen bei 6×.'],
 thermal:['Wärmebild','AC-130-Wärmebild mit hellen Konturen auf grauem Grund. 2× oder 5×.'],
 ring:['Leuchtring','Beleuchteter Ring für einzelne Harpunen.'],
 frame:['Zielrahmen','Rahmen für die vier Rohre. Die Zielsuche bleibt separat schaltbar.'],
 screen:['Schutzscheibe mit Füllstand','Die Anzeige folgt der verbleibenden Tankfüllung.'],
 reflex:['Reflexrahmen','Integrierte, offene Zielmarke.'],
 carry:['Tragegriffoptik','In den Tragegriff integrierte Visierung.']
}
export function modeLabel(id,mode){
 if(id==='snake')return {single:'Einzelfeuer',both:'Doppelschuss',auto:'Wechsel-Automatik',dualauto:'Doppel-Automatik',burst:'Drei Paare'}[mode]
 if(id==='luchs')return mode==='pump'?'Handhebel':'Selbstspanner'
 if(mode==='pump')return 'Pumpmodus'
 if(id==='spas'&&mode==='single')return 'Halbautomatik'
 return mode==='burst'?({2:'Doppelschuss',3:'Dreiersalve',5:'Fünfersalve'})[burstSize(id)]:
  mode==='auto'?'Dauerfeuer':mode==='both'?'Beide Läufe':id==='double'?'Ein Lauf':'Einzelfeuer'
}
import {laufText79} from './werkstatt-79.js'
import {laufText74} from './werkstatt-74.js'
import {laufText70} from './werkstatt-70.js'
const laufText={...laufText106,...laufText101,...sdText,...laufText70,...laufText74,...laufText79,
 compact61:['Kompaktlauf','Sehr schnell im Anschlag. Weniger Reichweite und mehr Rückstoss als mit dem Kurzlauf.'],
 short:['Kurz','Kompakter und schneller im Anschlag. Etwas weniger Reichweite.'],
 standard:['Standard','Serienlänge und unveränderte Abstimmung.'],
 long:['Verlängert','Mehr Reichweite. Langsamer im Anschlag.'],
 sleeve:['Mantellauf','Verlängerter Lauf mit offenem Mantel. Weniger Rückstoss, etwas langsamer im Anschlag.'],
 heavy:['Schwer','Weniger Streuungszuwachs bei Schussfolgen. Träger im Anschlag.'],
 precision:['Präzision','Beim ruhigen Zielen präziser. Langsamer im Anschlag.']
}
const muendungText={
 duplex:['Doppeldämpfer · Farbringe','Zwei getrennte Röhren mit roten und goldenen Ringen. Gleiche Dämpfung wie beim breiten Gehäuse.'],
 standard:['Serie','Offener Schussklang und unveränderter Rückstoss.'],
 suppressor:['Schalldämpfer','Leiserer Schuss und weniger Blitz. Verlängert die Waffe.'],
 flash:['Mündungsfeuerdämpfer','Kleinerer Mündungsblitz. Der Schuss bleibt hörbar.'],
 linear:['Linearkompensator','Die Waffe kommt nach dem Schuss schneller zur Ruhe. Etwas langsamer im Anschlag.'],
 brake:['Mündungsbremse','Weniger Hochschlag. Der Schuss bleibt hörbar.']
}
const schlittenText={
 standard:['Standard','Serienprofil und unveränderte Spielwerte.'],
 match:['Match','Feine Rillen und abgeschrägte Kanten. Engere Streuung, längeres Schussintervall.'],
 light:['Light','Ausgefräste Seiten. Kürzeres Schussintervall, mehr Rückstoss.'],
 heavy:['Heavy','Massives Profil. Weniger Rückstoss, längeres Schussintervall.'],
 tactical:['Tactical','Grobe Griffrillen. Engeres Hüftfeuer, längerer Magazinwechsel.'],
 stainless:['Stainless','Gebürsteter Stahl. Schneller nachgeladen, etwas mehr Streuung.'],
 extended:['Extended','Nur mit verlängertem Lauf. Mehr Reichweite und Rückstoss.']
}
export function groups(g,variant=g.variant??null){
 const id=g.id,list=[],sights=optics(id,g.gehaeuse),modes=fireModes(id)
 const add=(key,label,options)=>list.push({key,label,options})
 const beschlag=(feld,titel,werte,texte)=>{
  if(werte.length>1)add(feld,titel,werte.map(k=>o(k,...texte[k])))
 }
 if(sights.length>1)add('optic','Visier',sights.map(v=>
  o(v,id==='stgw57'&&v==='iron'?'Diopter':v==='dot'&&(nurSeite.includes(id)||id==='mp9'||id==='fmg9')?'Mikro-Rotpunkt':v==='reflex'&&id==='gatling'?'Reflexrahmen mit Hitzering':v==='reflex'&&id==='p210'?'Reflexvisier · feste Brücke':v==='reflex'&&['mp5','w1887','hs10','c96','p08','vp9','m92','rhino','ppsh','thompson','mac10','vz61','sks','striker','m1919','lewis','chauchat','bren','dp27','m1918','rpd'].includes(id)?'Reflexvisier':visor[v][0],
   g.akimbo?'Für die Einzelwaffe gespeichert. Bei Akimbo inaktiv.':v==='reflex'&&id==='gatling'?'Der Ring zeigt die Laufhitze an.':visor[v][1])))
 if(lupe33(g)){
  add('zoom','Klapplupe',[o(0,'Seitlich','Freie Sicht.'),o(1,'Eingeschwenkt · 2,5×','Vergrössert beim Zielen.')])
 }else if(zusatzZoom(g.optic)){
  const texte=g.optic==='variable'?['Leuchtring 1×','Feinabsehen 6×']:g.optic==='side'?['Hauptoptik','Mikrovisier']:g.optic==='thermal'?['Übersicht 2×','Vergrössert 5×']:['Rotpunkt','Vergrösserung']
  add('zoom',g.optic==='side'?'Anschlag':'Zoom',texte.map((k,j)=>o(j,k,g.akimbo?'Bei Akimbo inaktiv.':visor[g.optic][1])))
 }else if((fern.includes(id)||arsenal63[id])&&(g.optic??grundOptik(id))==='scope'){
  const values=arsenal63[id]?arsenal63[id].zoom.map(n=>n+'×'):id==='vss'?['2×','5×']:id==='fern'?['5×','10×']:id==='m82'?['4×','8×']:id==='bow'?['1,85×','3,3×']:variant==='prisma'?['3×','6×']:['2,4×','4,8×']
  add('zoom','Zoom',[
   o(0,values[0],'Weiteres Sichtfeld für den Überblick.'),
   o(1,values[1],id==='bow'?'Stärkere Vergrösserung.':'Ruhiger bei festem Stand im Visier.')])
 }
 if(gehaeuse[id])beschlag('gehaeuse',id==='bar'?'Werkzeugprofil':id==='shield'?'Schildaufbau':'Gehäuse',['none',...Object.keys(gehaeuse[id])],{
  none:['Seriengehäuse','Ursprüngliche Gehäuseform.'],...gehaeuse[id]
 })
 if(hatDetail(id)&&kitStufe(g)===2){
  const {label,options}=kitDetails[id]
  add('detail',label,options.map(o=>({...o})))
 }
 if(aufnahmen[id])beschlag('vorderschaft','Vorderschaft',['standard',...aufnahmen[id][5]],vorderteile)
 beschlag('barrel',rohre50[id]?.[0]??(id==='luchs'?'Wurfarme':'Lauf'),laeufe(id,variant),id==='luchs'?{
  short:['Leicht','Kompakt und schnell im Anschlag, geringere Reichweite.'],
  standard:['Standard','Ausgewogene Sehnenspannung.'],
  heavy:['Verstärkt','Ruhiger beim Schuss, etwas langsamer im Anschlag.']
 }:rohre50[id]?.[1]??laufText)
 const lauf=list.find(r=>r.key==='barrel')
 if(lauf)for(const teil of lauf.options)if(sdLauf(teil.value)){
  if(g.muzzle&&g.muzzle!=='standard')teil.hint+=' Ersetzt '+muendungText[g.muzzle][0]+'.'
  if(g.slide==='extended')teil.hint+=' Wechselt zum Serienschlitten.'
 }
 if(sdLauf(g.barrel)){
  add('muzzle','Mündung · gesperrt',[{...o('standard','Im Lauf integriert',sdHinweis),disabled:sdHinweis}])
 }else{
  beschlag('muzzle','Mündung',muendungen(id,variant),muendungText)
  const namen={intervention:'Rechteckiger Schalldämpfer',nitro:'Rechteckiger Doppelschalldämpfer',rsh12:'Rechteckiger Schalldämpfer',af2011:'Doppelschalldämpfer',snake:'Doppelschalldämpfer'}
  if(namen[id]||id==='alien'||id==='axe'){
   for(const opt of list.find(r=>r.key==='muzzle')?.options??[]){
    if(opt.value==='suppressor'&&namen[id])opt.label=namen[id]
    if(opt.value==='brake')opt.label=id==='alien'?'Sportkompensator':id==='axe'?'Kompensator':id==='rsh12'||id==='intervention'?'Mündungsbremse':'Doppelbremse'
   }
  }
  if(kitStufe(g)<daempferStufe[id]){
   const teil=list.find(r=>r.key==='muzzle')?.options.find(o=>o.value==='suppressor')
   if(teil)teil.disabled=kitSperre(id)
  }
 }
 beschlag('slide','Schlitten',schlitten(id),schlittenText)
 if(canLaser(id,g.gehaeuse))add('laser','Licht & Laser',[
  o('none','Ohne Modul','Freie Schiene.'),
  o('on','Laser','Roter Zielpunkt. Weniger Streuung aus der Hüfte.'),
  o('light',id==='hs10'?'Integrierte Leuchte':'Taschenlampe','Beleuchtet die Blickrichtung. Erlischt beim Nachladen und Prüfen.'),
  o('combo','Kombimodul','Licht und Laser in einem Gehäuse. Bei Akimbo bleibt der Lichtkegel gleich hell.')])
 else if(canLight(id,g.gehaeuse))add('laser','Beleuchtung',[
  o('none','Ohne Leuchte','Freie Aufnahme.'),
  o('light','Arbeitsleuchte','Beleuchtet das Sichtfeld. Beim Nachladen und Prüfen erlischt das Licht.')])
 if(modes.length>1)add('fireMode','Feuermodus',modes.map(v=>o(v,modeLabel(id,v),
  id==='snake'?{single:'Ein Lauf pro Impuls, links und rechts im Wechsel.',both:'Beide Läufe gleichzeitig.',auto:'Abwechselnd links und rechts.',dualauto:'Bei gehaltenem Abzug feuern beide Läufe.',burst:'Drei Paare mit insgesamt sechs Patronen.'}[v]:
  id==='luchs'?(v==='pump'?'Nach dem Schuss schnell von Hand repetieren.':'Die Sehne spannt sich selbst.'):
  v==='burst'?burstSize(id)+' Schüsse pro Impuls.':v==='auto'?'Abzug halten für die Schussfolge.':
  v==='both'?'Zwei Patronen auf einmal, sofern geladen.':v==='pump'?'Nach jedem Schuss von Hand repetieren.':'Ein Schuss pro Impuls.')))
 const typen=Object.keys(magazin[id]).filter(k=>!kitKasten(id,k)||kitStufe(g))
 if(typen.length>1){
  const ort={striker:'Trommel',six12:'Kassette',steinwaechter:'Gurtkasten',gletscher:'Drucktank',metalstorm:'Kassette',alpenblick:'Kartensatz',gotthard:'Kernmagazin',m2:'Gurtkasten',tomahawk:'Pistolenmagazin',luchs:'Bolzenmagazin',snake:'Magazinpaar',af2011:'Doppelmagazin',axe:'Magazinrohr',saw:'Tank',throwing:'Messersatz',gm94:'Röhrenmagazin',neostead:'Doppelröhre',fg42:'Seitenmagazin',tkb059:'Dreifachmagazin',calico:'Schneckenmagazin',mg34:'Gurtkasten',w1897:'Rohr',shockwave:'Rohr',g11:'Obermagazin',w1887:'Rohr',m1919:'Gurt',mag58:'Gurtkasten',lewis:'Tellermagazin',hs10:'Rohr',benelli:'Rohr',pkm:'Gurtkasten',rotation:'Trommel',flamer:'Tank',nail:'Kassette',rivet:'Kassette',
   lever:'Rohr',pump:'Rohr',spas:'Rohr',lmg:'Gurtkasten',mg42:'Gurt',m60:'Gurt',gatling:'Gurt',bizon:'Schneckenmagazin',p90:'Obermagazin'}[id]||'Magazin'
  add('magazine',ort,typen.map(key=>{
   const n=magazin[id][key],gross=key==='long',serie=key==='standard'
   if(magazine101[id]?.[0]===key)return o(key,magazine101[id][2]+' · '+n,magazine101[id][3])
   if(magazine90[id]?.[0]===key)return o(key,magazine90[id][2]+' · '+n,magazine90[id][3])
   if(magazine85[id]?.[0]===key)return o(key,magazine85[id][2]+' · '+n,magazine85[id][3])
   if(magazine80[id]?.[0]===key)return o(key,magazine80[id][2]+' · '+n,magazine80[id][3])
   if(magazine75[id]?.[0]===key)return o(key,magazine75[id][2]+' · '+n,magazine75[id][3])
   if(magazine71[id]?.[0]===key)return o(key,magazine71[id][2]+' · '+n,magazine71[id][3])
   if(speicher50[id])return o(key,speicher50[id][key]+' · '+n,
    id==='steinwaechter'?(key==='beltDrum'?'Gerollter Gurt für 100 Schuss. Mehr Vorrat, längerer Wechsel.':
     serie?'Gurtkasten mit Seriengewicht.':gross?'Mehr Vorrat, langsamerer Anschlag und Wechsel.':'Weniger Vorrat, schnellerer Anschlag und Wechsel.'):
    id==='alpenblick'?n+' Zielkarten. Ein bestätigter Einsatz verbraucht eine Karte.':
    id==='metalstorm'?(key==='clearPair'?'Vier transparente Ladesäulen mit je acht Plätzen. Die vier Reihen entleeren sich in Schussfolge.':'Vier Reihen mit je '+n/4+' Plätzen. Die ganze Kassette wechselt gemeinsam.'):
    key==='pack'||key==='clearPair'?'Zwei verbundene Behälter mit gemeinsamem Ventil.':
    key==='clear'?'Die Schaumsäule ist durch den Behälter sichtbar.':'Schaumvorrat für '+n+' Sprühimpulse.')
   if(id==='m2')return o(key,(serie?'Gurtkasten':gross?'Grosser Kasten':'Leichter Kasten')+' · '+n,
    serie?'Die Stützhand führt den Gurt von der Seite ein.':gross?'Mehr Platz. Anschlag und Laden dauern länger.':'Weniger Vorrat. Schneller im Anschlag.')
   if(id==='snake'||id==='af2011')return o(key,({standard:'Serie',long:'Lang',stick:'Überlang',clear:'Klarsicht',drum:'Grosse Doppeltrommel',compactDrum:'Kompakt-Doppeltrommel',twin:'Doppeltrommel'})[key]+' · 2 × '+n/2,id==='snake'?'Ein Magazin pro Lauf. Bei Bedarf nur eine Seite wechseln.':'Zwei verbundene Reihen, eine Patrone je Lauf.')
   if(id==='luchs')return o(key,(serie?'Serie':gross?'Lang':'Klarsicht')+' · '+n,'Ein Bolzen pro Schuss. Der Vorrat folgt der Zuführung.')
   if(id==='axe')return o(key,(serie?'Kurz':'Verlängert')+' · '+n,'Einzeln nachladen. Beim Schiessen wird der Ladevorgang unterbrochen.')
   if(id==='dp27')return o(key,(gross?'Grosser Teller':'Tellermagazin')+' · '+n,'Der Teller sitzt oben und dreht sich beim Schuss.')
   if(id==='rpd')return o(key,(serie?'Gurttrommel':'Leichte Gurttrommel')+' · '+n,'Der Gurt bleibt beim Öffnen mit der Trommel verbunden.')
   if(id==='rotation'&&serie)return o(key,'Serientrommel · '+n,'12 Plätze im abnehmbaren Rundmagazin.')
   if(id==='saw')return o(key,(serie?'Standardtank':gross?'Grosser Tank':'Kompakttank')+' · '+n,serie?'Standardvorrat.':gross?'Mehr Treibstoff, längerer Tankwechsel.':'Kürzerer Tank, schnellerer Wechsel.')
   if(id==='throwing')return o(key,(serie?'Dreiersatz':gross?'Fünfersatz':'Zweiersatz')+' · '+n,serie?'Drei Messer am Griff.':gross?'Zwei zusätzliche Halter am Griff.':'Ein Messer in der Hand, eines in Reserve.')
   if(key==='clear'){
    if(id==='nail'||id==='rivet')return o(key,(id==='nail'?'Klarsichtschiene':'Klarsichtkassette')+' · '+n,'Der Vorschub und die einzelnen Stifte bleiben beim Wechsel sichtbar.')
    if(Object.hasOwn(magazine56.clear,id))return o(key,(id==='s18'?'Klarsicht-Seitenmagazin':id==='bren'?'Klarsicht-Obermagazin':'Klarsichtmagazin')+' · '+n,'Die Patronen bleiben im transparenten Kasten sichtbar. Gleiche Kapazität wie beim Serienmagazin.')
    const art={gm94:'Sichtröhre',neostead:'Sichtröhren',calico:'Klarsichtschnecke',tkb059:'Klarsichtblock'}
    return o(key,(art[id]??'Transparent')+' · '+(id==='neostead'?'2 × '+n/2:n),'Füllstand und Ladeweg bleiben sichtbar.')
   }
   if(id==='tkb059')return o(key,(serie?'Serie':gross?'Lang':key==='stick'?'Überlang':'Kurz')+' · '+n,'Drei Reihen mit je '+n/3+' Patronen. Eine volle Salve verbraucht drei Stück.')
   if(id==='neostead')return o(key,(serie?'Serie':'Lang')+' · 2 × '+n/2,'Zwei Röhren für je '+n/2+' Patronen. Die Röhren öffnen gemeinsam.')
   if(id==='gm94')return o(key,(serie?'Kurze Röhre':'Lange Röhre')+' · '+n,'Röhre über dem Lauf. Granaten einzeln nachlegen.')
   if(id==='calico'&&key==='light')return o(key,'Kompaktschnecke · '+n,'Kurzer Magazinzylinder. Schnellerer Wechsel und weniger Vorrat.')
   if(id==='calico')return o(key,(serie?'Kurze Schnecke':'Lange Schnecke')+' · '+n,serie?'Oben eingesetzter Magazinzylinder.':'Doppelte Kapazität. Ein Wechsel dauert länger.')
   if(id==='mg34')return o(key,(serie?'Gurttrommel':gross?'Grosser Kasten':'Leichter Kasten')+' · '+n,
    serie?'Seitliche Trommel mit Serienkapazität.':gross?'Mehr Platz, langsamer im Anschlag und beim Wechsel.':'Kompakter olivgrüner Kasten. Schneller im Anschlag und beim Wechsel.')
   if(key==='coupled')return o(key,'Doppelmagazin · 2 × 30','Zwei getrennte Bestände. Der Wechsel schwenkt den zweiten Kasten ein.')
   if(key==='curve')return o(key,'Bogenmagazin · '+n,'Gebogener Kasten. Beim Wechsel schwenkt die Stützhand das Magazin ein.')
   if(key==='stick')return o(key,'Überlang · '+n,'Tiefer Magazinboden. Die Hand zieht das Magazin weiter nach unten.')
   if(key==='pack')return o(key,'Rucksack · '+n,'Grösserer Vorrat am Tragegestell.')
   if(key==='extra')return o(key,(id==='rivet'?'Grosskassette':'Extralang')+' · '+n,'Mehr Platz. Ein Umbau erzeugt keine Munition.')
   if(key==='cassette')return o(key,'Bolzenkassette · '+n,'Ein Bolzen auf der Schiene, drei im Vorrat. Die Sehne spannt sich nach jedem Schuss.')
   if(gross&&['sks','k31','c96'].includes(id))return o(key,'Langer Kasten · '+n,'Von oben mit bis zu zwei Ladehilfen nachfüllen. Bereits eingesetzte Patronen bleiben beim Abbruch erhalten.')
   if(istTrommel(key)){
    const menge=g.akimbo?'Je Hand '+n+' Plätze. ':id==='g36c'?'Ein gemeinsamer Vorrat ohne Schwenken. ':''
    return o(key,trommelName(id,key)+' · '+n,menge+'Anschlag und Wechsel dauern länger. Die Montage erzeugt keine Munition.')
   }
   if(key==='light'&&['p90','bizon','g11'].includes(id))return o(key,(id==='bizon'?'Kurze Schnecke':'Leichtes Obermagazin')+' · '+n,'Schneller anlegen und wechseln.')
   const name=serie?(id==='aa12'?'Kasten':'Standard'):gross?(id==='rotation'?'Grosse Trommel':id==='flamer'?'Grosstank':'Lang'):key==='box'?'Kasten':'Leicht'
   const grund=serie?'Seriengewicht und normaler Wechsel.':gross?' Plätze mehr. Anschlag und Laden dauern länger.':' Plätze weniger. Schneller im Anschlag und beim Laden.'
   return o(key,name+' · '+n,serie?grund:Math.abs(n-magazin[id].standard)+grund)
  }))
 }
 const schlag=id==='bar'
 const schulter=schulterteile(id,g.gehaeuse)
 if(id==='shield')add('carrier','Träger',[
  o('factory','Unterarmstütze','Serienhalterung am Schild.'),
  o('strap',...schaftText.strap)])
 if(schulter.length>1)add('schaft','Schaft',schulter.map(k=>{
  if(id==='double'&&g.gehaeuse==='frei32'&&k==='walnut')
   return o(k,'Helle Schaftbacke','Heller Nussbaum mit feiner Maserung und dunkler Kappe.')
  const [name,tipp]=schaftText[k]
  const serie={sg550:'Feste Schulterstütze',akm:'Holzschaft',pump:'Holzschaft',double:'Holzschaft',lever:'Holzschaft',gl:'Holzschaft',rocket:'Schulterauflage'}
  const titel=id==='shield'&&k==='light'?'Leichter Schaft':k==='factory'&&serie[id]||name
  return o(k,titel,k==='none'&&schulter[0]!=='none'?'Schneller im Anschlag. Unruhiger bei Schussfolgen.':tipp)
 }))
 if(klappbar(g.schaft)){
  const schub=einschiebbar(g.schaft)
  add('geklappt','Schaftstellung',[o(false,schub?'Ausgezogen':'Ausgeklappt','Volle Schulterauflage.'),
   o(true,schub?'Eingeschoben':'Eingeklappt','Die Stütze bleibt montiert.')])
 }
 beschlag('grip','Hauptgriff',grips(id,g.gehaeuse),{
  ...griffText,
  struktur:[belag(id)?.name,'Modelltypischer Belag. Die Spielwerte bleiben unverändert.'],
  factory:['Standardgriff','Gewohntes Gewicht und Tempo.'],
  rush:[schlag||['gl','rocket'].includes(id)?'Leichtgriff':'Sportgriff',
    schlag?'Schnellere Erholung, weniger Wucht.':'Schneller im Anschlag. Unruhiger bei Schussfolgen.'],
  weight:[schlag?'Schweres Griffende':'Ausgleichsgewicht',schlag?'Mehr Wucht, langsamerer Schlag.':'Ruhigerer Anschlag, langsameres Anlegen.'],
  rubber:['Gummiert','Fängt den Rückstoss ab. Etwas schwerer im Anschlag.']
 })
 const ruht='Bei Akimbo im Holster. Wirkt wieder an der Einzelwaffe.'
 if(id==='tomahawk')beschlag('support','Beilstiel',supports(id,g.gehaeuse),stiele41)
 else beschlag('support',serienTraeger(id)||kitTraeger(id)&&kitStufe(g)||mp.includes(id)||id==='rotation'?'Unterlauf':'Stützhand',supports(id,g.gehaeuse),{
  none:['Ohne','Unveränderte Haltung.'],
  vertical:[id==='rivet'?'Schwerer Stützgriff':'Senkrecht',g.akimbo?ruht:id==='rivet'?'Ruhigerer Rücklauf, langsameres Anlegen.':'Ruhiger bei langen Folgen, langsamer im Anschlag.'],
  schraeg:['Schräggriff',g.akimbo?ruht:'Schneller im Visier. Weniger Halt bei Dauerfeuer als mit dem senkrechten Griff.'],
  bridge:['Brückengriff',g.akimbo?ruht:'Offener Dreiecksgriff. Kürzerer Rücklauf, etwas langsamer im Anschlag.'],
  kurz:['Kurzgriff',g.akimbo?ruht:'Schnell bereit nach dem Sprint. Leichte Dämpfung beim Hüftfeuer.'],
  guard:['Handschutz','Bügel vor dem Griff der Stützhand.'],
  fold:['Klappgriff',g.akimbo?ruht:'Bei der Einzelwaffe als Stütze ausgeklappt.'],
  carrier:['Tragebügel','Tragegriff über dem Gehäuse.'],
  loop:id==='shockwave'?['Handschlaufe',g.akimbo?ruht:'Die Schlaufe bewegt sich mit dem Pumpgriff.']:['Vorderbügel','Schutzbügel vor der Stützhand.'],
  reel:['Seilrolle','Sichtbare Rolle an der Harpune.'],
  flamme:['Flammenwerfer','Kleiner Wechselbehälter mit 24 Einheiten. Nur gebündelter Strahl.'],
  werfer:['Granatwerfer','Einzelschuss im Bogen. Spreng-, Blend-, Gas- oder Brandgranate.'],
  repetier:['Repetierschrot','Drei Patronen einzeln laden. Eine enge Garbe pro Abzugsimpuls.'],
  automatik:['Automatikschrot','Vier Patronen im Kasten. Abzug für mehrere Garben halten.'],
  angled:['Handstopp',g.akimbo?ruht:'Schnellere Rückkehr nach kurzen Folgen.'],
  bipod:['Zweibein','Ruhiger bei echter Auflage. Keine Wirkung in Bewegung.']
 })
 if(aufnahmen41[id]){
  const [titel,optionen]=aufnahmen41[id]
  beschlag('extra',titel,extras(id,variant,g.gehaeuse),optionen)
 }else if(variant!=='prisma'||(g.optic??grundOptik(id))==='scope')beschlag('extra',id==='six12'?'Wechselkassette':'Ausbau',extras(id,variant,g.gehaeuse),{
  ...ausbauText,
  none:['Standard','Bisherige Funktion.'],
  holder:[id==='taser'?'Kartuschenhalter':'Patronenhalter','Schnellerer Wechsel aus vorhandener Reserve.'],
  speedloader:['Schnelllader','Kürzerer Griff an der Trommel. Keine zusätzlichen Kammern.'],
  quiver:['Leichter Köcher','Schneller wieder einen Bolzen einlegen.'],
  lever:['Leichter Hebel','Schneller repetieren.'],
  fine:['Feines Absehen','Feinere Linien für kleine Ziele im Glas.'],
  guard:schlag?['Handschutz','Schützt die Hand am Werkzeug.']:['Schildgriff','Schneller zurück in Deckung.'],
  gauge:id==='quad'?['Rohranzeige','Zeigt, welches Rohr als Nächstes bereit ist.']:ausbauText.gauge,
  spare:id==='sechser'?['Wechselring','Markiert den gewählten Platz am Kammerring.']:ausbauText.spare,
  window:['Breites Fenster','Mehr Sicht und grössere Schutzlücke.']
 })
 if(teile33[id])for(const key of faecher33){
  const {value,label}=teile33[id][key]
  const option=o(value,label,hinweis33(value,id))
  if(g.akimbo&&einzeln33(id,value))option.disabled='Nur bei Einzelführung verfügbar.'
  if(id==='billard'&&value==='polster'&&g.schaft==='none')option.disabled=polsterHinweis
  const opts=[o('none','Ohne','Serienausführung.'),option]
  if(value==='wange')opts.push(o('hoch','Erhöhte Wange','Zusätzliche Höhe für grosse Zielgläser.'))
  if(g.schaft==='none')for(const opt of opts)if(brauchtSchaft56(id,key,opt.value))opt.disabled=schaftHinweis
  if(id==='gletscher'&&key==='zubehoer'){
   opts[0]=o('none','Runddüse','Seriendüse mit 1,2 m Strahlbreite.')
   for(const [wert,texte] of Object.entries(duesen50))opts.push(o(wert,...texte))
   add(key,'Düse',opts)
  }else add(key,key==='zubehoer'?'Zubehör':'Beschlag',opts)
 }
 if(belegung128[id])for(const [n,key] of belegung128[id].entries()){
  const titel=id==='judge'?'Kammer '+(n+1):'Magazin '+key
  add(key,titel,[
   o('standard','Wie Hauptladung','Folgt der gewählten Munition beim nächsten Laden.'),
   ...sorten128[id].map(k=>o(k,
    id==='judge'&&k==='normal'?'Revolverpatrone':id==='judge'&&k==='explosive'?'Explosivschrot':belegungText[k],
    'Feste Wahl für '+titel+'. Bereits geladene Patronen bleiben bis zum Wechsel erhalten.'))
  ])
 }
 if(canPair(id))add('akimbo','Führung',[
  o(false,'Einzelwaffe','Volle Visierfunktion. Die linke Ladung bleibt erhalten.'),
  o(true,'Akimbo',id==='double'?'Kurze Läufe ohne Schaft. Beide teilen die Reserve.':id==='shockwave'?'Ohne Schulterstütze. Beide teilen die Reserve.':'Abwechselnd feuern, grössere Streuung. Beide teilen die Reserve.')])
 for(const row of list)if(['support','magazine','slide','barrel'].includes(row.key)){
  for(const teil of row.options){
   const grund=sperrgrund(id,(row.key==='barrel'||id==='rsh12'&&row.key==='support')?waehleTeil(g,row.key,teil.value,variant):{...g,[row.key]:teil.value})
   if(grund)teil.disabled=row.key==='barrel'?'Erst den Extended-Schlitten wechseln. Er benötigt den verlängerten Lauf.':grund
  }
 }
 return list
}
