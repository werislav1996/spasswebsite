import {rahmen110} from './werkstatt-110.js'
import {lauf106,schaefte106,schaftText106} from './werkstatt-106.js'
import {rahmen105} from './werkstatt-105.js'
import {lauf101,schaefte101,schaftText101} from './werkstatt-101.js'
import {rahmen100} from './werkstatt-100.js'
import {rahmen96,schaefte96,schulter96,griff96} from './werkstatt-96.js'
import {rahmen90,schaefte90,schulter90} from './werkstatt-90.js'
import {schaefte84,schulter84,rahmen84} from './werkstatt-84.js'
import {rahmen85} from './werkstatt-85.js'
import {rahmen80} from './werkstatt-80.js'
import {schaefte79,schulter79,lauf79} from './werkstatt-79.js'
import {schaefte75,schulter75} from './werkstatt-75.js'
import {daempferStufe,modulText} from './werkstatt-33.js'
import {sdLauf,sdModelle} from './werkstatt-sd.js'
import {rahmen112} from './werkstatt-112.js'
import {frei32} from './werkstatt-32a.js'
import {kits,kitIds,kitTraeger} from './werkstatt-kits.js'
import {auswahl29bc,ids29b} from './werkstatt-29bc.js'
import {auswahl29a} from './werkstatt-29a.js'
import {rahmen26,schaefte26} from './werkstatt-26.js'
import {schalen35,schulter35,umbau35} from './werkstatt-formen35.js'
import {rahmen46} from './werkstatt-46.js'
import {rahmen56,schaefte56} from './werkstatt-56.js'
import {lauf74} from './werkstatt-74.js'
import {rahmen70,lauf70} from './werkstatt-70.js'
import {teile66} from './werkstatt-66.js'
import {rahmen61,schaefte61,kurz61} from './werkstatt-61.js'
import {arsenal63,feld63,neu63} from './arsenal63-profile.js'
export {neu63}
// Profile der 47 spielbaren Modelle. Das erste Teil jedes Schaftprofils
// ist die Silhouette der unveränderten Waffe. Die IDs bleiben in Spielständen.
export const neu47=['g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','spas','aa12','m60','mg42','harpoon']
export const schaefte={...feld63('stock'),
 pistol:['none','light'],compact:['none'],revolver:['none','wood'],eagle:['none','heavy'],taser:['none'],
 mp:['factory','telescopic','none'],mp5:['factory','telescopic','none'],uzi:['wire','none'],
 carbine:['factory','telescopic','skeleton','fold','none'],sg550:['factory','fold','brace','none'],akm:['factory','fold','skeleton','none'],
 lever:['factory','light','pad','none'],lmg:['factory','pad','skeleton','none'],gatling:['body'],
 rifle:['factory','light','precision','brace','fold','none'],fern:['factory','precision','pad','brace','skeleton','none'],
 m82:['factory','heavy','brace','pad','skeleton','precision','none'],bow:['factory','light','brace'],
 pump:['factory','telescopic','none'],double:['factory','light','none','walnut'],rotation:['factory','fold','pad','none'],
 gl:['factory','fold','none','pad'],sechser:['factory','skeleton','pad'],rocket:['factory','pad','heavy'],
 quad:['body','pad'],flare:['none'],nail:['none','light'],rivet:['factory','skeleton','pad','none'],
 flamer:['body','factory'],bar:['none'],shield:['none','light'],
 g18:['none','light'],b93:['none','wire'],p90:['body','pad'],vector:['fold','skeleton','none'],
 mp7:['telescopic','none'],bizon:['fold','skeleton','none'],scar:['fold','telescopic','brace','precision','none'],
 aug:['body','pad'],famas:['body','brace'],g36c:['fold','skeleton','none'],vss:['thumb','body','fold','precision','none'],
 spas:['fold','factory','none'],aa12:['factory','pad','none'],m60:['factory','pad','skeleton','none'],mg42:['wood','pad','skeleton','none'],
 harpoon:['skeleton','light']
}
// Die erste Wahl gehört der Serienwaffe. Die Listen aus Arsenal 6.3
// werden kopiert, damit ihre historischen Profile erhalten bleiben.
for(const [teil,ids] of Object.entries({
 draht:'pistol compact g18 b93 eagle mp mp5 uzi mp7 mp9 fmg9 vector carbine sg550 akm scar g36c',
 stumpf:'mp mp5 uzi vector mp7 mp9 fmg9 carbine sg550 akm scar g36c rotation pump spas aa12 lever rifle fern vss lmg m14ebr g28 nail rivet',
 none:'bow harpoon sechser s18'
}))for(const id of ids.split(' '))schaefte[id]=[...schaefte[id],teil]
for(const [teil,ids] of Object.entries(schaefte26))
 for(const id of ids.split(' '))schaefte[id]=[...schaefte[id],teil]
for(const id of Object.keys(umbau35))schaefte[id]=[...schaefte[id],...Object.keys(schulter35)]
for(const [teil,ids] of Object.entries(schaefte56))
 for(const id of ids)schaefte[id]=[...schaefte[id],teil]
for(const katalog of [schaefte61,schaefte75,schaefte79,schaefte84,schaefte90,schaefte96,schaefte101,schaefte106])for(const [teil,ids] of Object.entries(katalog))
 for(const id of ids)schaefte[id]=[...schaefte[id],teil]
// Eine abnehmbare Mündung pro Modell. Die Bauform bestimmt das Modell.
export const schalldaempfer=[...Object.keys(daempferStufe),...neu63.filter(id=>arsenal63[id].mund.includes('suppressor')),
 'pistol','compact','revolver','eagle','mp','mp5','uzi','carbine','sg550','akm','lever',
 'lmg','rifle','fern','m82','pump','double','rotation','g18','b93','p90','vector',
 'mp7','bizon','scar','aug','famas','g36c','spas','aa12','m60','mg42','shield'
]
// Die Reihenfolge ist nur für die Anzeige bestimmt. Auch wenn «Kurz»
// zuerst steht, entsteht jedes Exemplar mit seiner eigenen Seriengeometrie.
const serie=['standard']
const laufprofile={...feld63('lauf'),
 pistol:'KSV',compact:'KSV',revolver:'KSVH',eagle:'KSVH',mp:'KSV',mp5:'KSV',uzi:'KSV',
 carbine:'KSVHP',sg550:'KSVP',akm:'KSVH',lever:'KSV',lmg:'KSH',rifle:'SVHP',
 fern:'SVHP',m82:'SHP',pump:'KSV',double:'KSV',rotation:'KSV',nail:'KS',rivet:'SVH',
 shield:'KSV',g18:'KSV',b93:'KSV',p90:'SV',vector:'KSV',mp7:'KSV',bizon:'KSV',scar:'KSVHP',
 aug:'KSV',famas:'KSV',g36c:'KSV',spas:'KSV',aa12:'KSVH',m60:'SH',mg42:'SH'
}
const laufart={K:'short',S:'standard',V:'long',H:'heavy',P:'precision'}
const laufwahl=Object.fromEntries(Object.entries(laufprofile).map(([id,arten])=>[id,Array.from(arten,k=>laufart[k])]))
for(const [id,{schaft,barrel}] of Object.entries(teile66)){
 if(schaft)schaefte[id]=[...schaefte[id],schaft]
 if(barrel)laufwahl[id].push(barrel)
}
for(const katalog of [lauf70,lauf74,lauf79,lauf101,lauf106])for(const [id,profile] of Object.entries(katalog))laufwahl[id]=[...(laufwahl[id]??serie),...Object.keys(profile)]
for(const id of Object.keys(kurz61))laufwahl[id].unshift('compact61')
for(const id of ['carbine','sg550','akm','scar','g36c','aug','famas','stgw57','svd','m14ebr','g28','sg550sn',
 'sks','k31','rifle','fern','m82','lmg','pkm','m60','mg42','fal','g3','sg553','martini','fg42','ash12','f2000'])laufwahl[id].push('sleeve')
for(const [id,optionen] of Object.entries(sdModelle))laufwahl[id]=[...(laufwahl[id]??serie),...optionen]
export const festerLauf=(id,variant)=>id==='mp'&&(variant==='kurier'||variant==='kurz')
export const laeufe=(id,variant)=>festerLauf(id,variant)?serie:
 festeMündung(id,variant)?(laufwahl[id]??serie).filter(k=>!sdLauf(k)):laufwahl[id]??serie
const einfach=['standard','suppressor','brake'],doppel=['standard','suppressor','duplex']
const frei=[...einfach,'flash','linear']
export const gedaempft=(k,lauf)=>k==='suppressor'||k==='duplex'||sdLauf(lauf)
export const mitLaser=k=>k==='on'||k==='combo'
export const mitLicht=k=>k==='light'||k==='combo'
const integriert={suppressor:['suppressor'],brake:['brake'],compensator:['compensator']}
export const festeMündung=(id,variant)=>id==='s18'||id==='m95'?'brake':id==='vp9'||id==='vss'||id==='mp'&&variant==='kurier'?'suppressor':
 id==='pistol'&&variant==='match'?'compensator':id==='carbine'&&variant==='sturm'?'brake':null
export function muendungen(id,variant){
 const fest=festeMündung(id,variant)
 if(Object.hasOwn(daempferStufe,id))return [...arsenal63[id].mund,'suppressor']
 return arsenal63[id]?.mund??(fest?integriert[fest]:id==='double'?doppel:id==='shield'?einfach:schalldaempfer.includes(id)?frei:serie)
}
const ganz=['standard','match','light','tactical','stainless','extended']
const kurz=['standard','light','tactical','stainless']
const offen=['standard','match','tactical','stainless']
const schlittenwahl={m92:offen,p210:offen,m1911:['standard','match','light','tactical','stainless'],pistol:ganz,compact:kurz,g18:ganz,shield:kurz,
 b93:['standard','match','light','stainless'],eagle:['standard','heavy','tactical','stainless']}
export const schlitten=id=>schlittenwahl[id]??serie
// rate ist die Zeit je Schuss. Werkstatt und Spiel lesen dieselben Faktoren.
export const schlittenFaktoren={
 standard:{},match:{spread:.88,rate:1.05},light:{rate:.92,kick:1.10},
 heavy:{kick:.85,rate:1.08},tactical:{hip:.9,reload:1.05},
 stainless:{reload:.93,spread:1.05},extended:{range:1.10,kick:1.06}
}
export const griffExtras={...feld63('griff'),
 pistol:['tape','contour'],compact:['contour'],revolver:['wood','wide'],eagle:['chrome','wide'],taser:['insulated'],
 mp:['contour'],mp5:['contour'],uzi:['tape'],carbine:['rubber'],sg550:['rubber'],akm:['wood','rubber'],
 lever:['wood','leather'],lmg:['rubber'],gatling:['wide'],rifle:['contour','rubber'],fern:['contour','rubber'],
 m82:['rubber'],bow:['rubber'],pump:['rubber','contour'],double:['wood','leather'],rotation:['rubber'],
 gl:['wood'],sechser:['rubber'],rocket:['insulated'],quad:['wide','carry'],flare:['rubber','tape'],
 nail:['rubber','contour'],rivet:['rubber','wide'],flamer:['insulated'],bar:['leather','rubber','doublegrip'],shield:['rubber'],
 g18:['tape'],b93:['wood'],p90:['recess'],vector:['rubber'],mp7:['rubber'],bizon:['contour'],
 scar:['rubber'],aug:['tape'],famas:['tape'],g36c:['rubber'],vss:['contour'],spas:['rubber'],
 aa12:['wide'],m60:['wide'],mg42:['wood'],harpoon:['wet']
}
// Das Gehäuse hat einen eigenen Steckplatz. Ein vorhandener Ausbau
// bleibt beim Wechsel des Rahmens erhalten.
import {weitereRahmen,dritteRahmen,rahmen29} from './werkstatt-rahmen.js'
export const gehaeuse={
 ...weitereRahmen,...rahmen112,
 fern:{
  kurzrahmen:['Kurzes Chassis','Schlanker Vorderschaft mit freiliegendem Lauf. Mit oder ohne Schulterstütze.'],
  sportchassis:['Präzisionsrahmen','Langes, offenes Chassis mit durchgehender Unterkante.']
 },
 g18:{
  kurzrahmen:['Offener Rahmen','Kurzer, abgestufter Vorderbau mit freier Laufpartie.'],
  karabiner:['Karabinergehäuse','Durchgehender Rahmen mit breiter Front und Ausschnitten am Griff.']
 },
 xm25:{
  kurzrahmen:['Kompaktgehäuse','Kurze, abgerundete Front und eine ausgesparte Unterseite.'],
  langrahmen:['Langrahmen','Langer Vorderbau mit tiefem, offenem Griffbogen.']
 }
}
for(const [key,[ids,name,hinweis]] of Object.entries(dritteRahmen))
 for(const id of ids.split(' '))gehaeuse[id]={...gehaeuse[id],[key]:[name,hinweis]}
for(const [id,[key,titel,hint]] of Object.entries({...rahmen26,...rahmen29}))
 gehaeuse[id]={...gehaeuse[id],[key]:[titel,hint]}
gehaeuse.stg44.modern=['Schienengehäuse','Olivfarbene Schale mit offenem Handschutz und durchgehender Schiene.']
gehaeuse.stg44.experimental=['Versuchsrahmen','Silberne Doppelstreben und roter Vorderabschluss um den freiliegenden Lauf.']
gehaeuse.mp40.phosphat=['Phosphatiert','Mattgraue Hülse und abgesetzte, gerippte Schalen. Die Drahtstütze bleibt klappbar.']
gehaeuse.mp40.bronze=['Bronzefinish','Dunkle Bronzeflächen mit hellen Kanten und schwarzer Auflage.']
// Jedes Gehäuse ist auch ohne die übrigen Teile des Entwurfs verfügbar.
for(const [id,[modern,frei]] of Object.entries(auswahl29a)){
 gehaeuse[id]={...gehaeuse[id],modern29:[modern.name,modern.text],frei29:[frei.name,frei.text]}
}
for(const [id,[modern,frei]] of Object.entries(auswahl29bc)){
 const r=ids29b.includes(id)?'29b':'29c'
 gehaeuse[id]={...gehaeuse[id],['modern'+r]:[modern.name,modern.text],['frei'+r]:[frei.name,frei.text]}
}
for(const [id,{name,text}] of Object.entries(frei32))gehaeuse[id].frei32=[name,text]
for(const [id,key] of Object.entries(umbau35))gehaeuse[id][key]=schalen35[key]
for(const [id,formen] of Object.entries(rahmen46))Object.assign(gehaeuse[id],formen)
for(const [id,[k,titel,text]] of Object.entries(rahmen56))gehaeuse[id][k]=[titel,text]
for(const [id,[k,titel,text]] of [...Object.entries(rahmen61),...Object.entries(rahmen70),...Object.entries(rahmen80),...Object.entries(rahmen84),...Object.entries(rahmen85),...Object.entries(rahmen90),...Object.entries(rahmen96),...Object.entries(rahmen100),...Object.entries(rahmen105)])gehaeuse[id][k]=[titel,text]
for(const [id,formen] of Object.entries(rahmen110))Object.assign(gehaeuse[id],formen)
for(const id of kitIds){
 gehaeuse[id].kitmodern=['Kit · Modernisiert',kits[id].kitmodern.text]
 gehaeuse[id].kittaktik=['Kit · Taktisch',kitTraeger(id)?modulText(id)+' Licht und Laser bleiben unabhängig.':kits[id].kittaktik.text+' Beim Rückbau entfallen kitgebundene Teile.']
}
export const extras47={...feld63('extra'),
 pistol:[],compact:[],revolver:['speedloader'],eagle:[],taser:['holder','charge'],
 lever:['lever','holder'],gatling:['cooling','frame'],bow:['quiver'],double:['holder'],gl:['holder'],
 sechser:['spare'],rocket:['holder'],quad:['gauge'],flare:['holder','glow'],nail:['clear','light','cover'],
 rivet:['gauge','cover'],flamer:['insulation','frame'],bar:['guard','glow'],shield:['guard','window','light','pad'],
 harpoon:['spare','cable']
}
export const einschiebbar=k=>k==='telescopic'||k==='draht'
export const seitlichKlappbar=k=>k==='schlaufe106'||k==='draht101'||k==='klapp84'||k==='falt79'||k==='fold'||k==='wire'
export const klappbar=k=>seitlichKlappbar(k)||einschiebbar(k)
export const wirksamerSchaft=g=>g.geklappt&&klappbar(g.schaft)?'folded':
 g.schaft==='raute106'?'skeleton':g.schaft==='schlaufe106'?'wire':g.schaft==='puffer106'?'stumpf':
 g.schaft==='strebe101'?'skeleton':g.schaft==='draht101'?'wire':g.schaft==='stummel101'?'stumpf':
 g.schaft==='gitter96'||g.schaft==='steg96'?'skeleton':g.schaft==='mulde96'||g.schaft==='sattel96'?'pad':
 g.schaft==='draht90'?'light':g.schaft==='joch90'||g.schaft==='spange90'?'skeleton':
 g.schaft==='brett90'?'wood':g.schaft==='kappe90'?'pad':g.schaft==='flach90'?'brace':
 g.schaft==='klapp84'?'fold':g.schaft==='kurz84'?'light':g.schaft==='skelett84'?'skeleton':
 g.schaft==='wange79'?'pad':g.schaft==='sporn79'?'precision':g.schaft==='gitter79'?'skeleton':g.schaft==='falt79'?'fold':
 g.schaft==='bogen75'?'skeleton':g.schaft==='bruecke75'?'brace':
 g.schaft==='gabel'?'skeleton':g.schaft==='keil'?'brace':g.schaft??schaefte[g.id]?.[0]??'none'
export const schaftText={
 ...schaftText106,...schaftText101,
 ...schulter96,
 ...schulter90,
 ...schulter84,
 ...schulter79,
 ...schulter75,
 ...schulter35,
 walnut:['Dunkles Holz','Geölter Nussbaumschaft mit heller Maserung und Lederkappe.'],
 none:['Ohne Schaft','Der Schaft entfällt vollständig.'],
 factory:['Serienschaft','Die vertraute Schulterstütze und das gewohnte Tempo.'],
 light:['Kurze Stütze','Schneller aus dem Sprint, weniger Ruhe beim Schuss.'],
 heavy:['Schwerer Schaft','Ruhigeres Waffenbild, schwerer im Anschlag.'],
 brace:['Schaftauflage','Weniger Schwanken im Anschlag. Mit einem Zweibein kombinierbar.'],
 precision:['Präzisionsschaft','Ruhiger im Visier. Die Stützhand bleibt für ein Zweibein frei.'],
 pad:['Schulterpolster','Gedämpfte Rückkehr, schwerer im Anschlag.'],
 fold:['Klappschaft','Seitlich anklappbar. Die Schulterstütze bleibt an der Waffe.'],
 draht:['Drahtschubschaft','Zwei schlanke Holme fahren bis an die Schulterkappe ein. Eingeschoben weniger Halt.'],
 stumpf:['Stummelschaft','Kurze, feste Schulterstütze. Schneller im Anschlag, etwas stärkerer Hochschlag.'],
 wire:['Drahtklappschaft','Leichte klappbare Schulterstütze.'],
 telescopic:['Einschubschaft','Einschiebbar für den kurzen Anschlag.'],
 skeleton:['Skelettschaft','Offene, leichte Rahmenkonstruktion.'],
 wood:['Holzanschlag','Massiver Schaft mit fester Schulterauflage.'],
 thumb:['Holzlochschaft','Konturierte Auflage mit Daumenöffnung.'],
 body:['Festes Gehäuse','In das Gehäuse integrierte Schulterauflage.'],
 strap:['Schultergurt','Trageriemen am Schild.']
}
export const griffText={
 ...griff96,
 doublegrip:['Zweihandgriff','Zwei taillierte Griffstücke mit erhöhten Endringen.'],
 funnel:['Trichtergriff','Breiter Magazintrichter. Schneller nachgeladen, etwas langsamer im Anschlag.'],
 steep:['Steilgriff','Gerader Rücken. Schneller im Anschlag, der Rücklauf dauert etwas länger.'],
 skeleton:['Skelettgriff','Offene Streben. Schneller im Anschlag und im Rücklauf, stärkerer Hochschlag.'],
 target:['Formgriff','Geformte Handballenauflage. Weniger Hochschlag und kürzerer Rücklauf, langsamer im Anschlag.'],
 wood:['Holzschalen','Griff mit gemaserten Schalen.'],tape:['Griffband','Umwickelte Grifffläche.'],
 contour:['Konturgriff','Ausgeformte Fingerauflage.'],wide:['Breiter Griff','Breite Griffschalen für den Anschlag.'],
 leather:['Lederband','Lederwicklung am Handgriff.'],chrome:['Chrom','Glänzende Griffschalen.'],
 wet:['Nassgriff','Rutschfester Griff für den Einsatz am Wasser.'],insulated:['Isoliergriff','Abgesetzte, isolierte Grifffläche.'],
 carry:['Tragegriff','Griffbügel am Tragerahmen der M202 FLASH.'],
 recess:['Griffmulden','Ins Gehäuse eingelassene Fingerauflagen.']
}
export const ausbauText={
 light:['Arbeitslicht','Leuchte am Gehäuse.'],cover:['Gehäusehaube','Abdeckung der Werkzeugmechanik.'],
 charge:['Ladestandsanzeige','Zeigt die geladene Kartusche.'],gauge:['Rücklaufanzeige','Markiert die Bewegung des Verschlusses.'],
 clear:['Klarsichtkassette','Der Füllstand folgt dem tatsächlichen Vorrat.'],cable:['Seilführung','Führung für die einholbare Harpune.'],
 spare:['Reservehalter','Seitlicher Träger für die Reserve.'],cooling:['Kühlmantel','Geschlossene Abdeckung um das Laufbündel.'],
 frame:['Leichtes Gestell','Offener Tragerahmen.'],glow:['Leuchtband','Helle Markierung am Werkzeug.'],
 insulation:['Wärmeschutz','Abdeckung des Tanks.'],pad:['Seitenpolster','Schutzpolster am Träger.']
}
