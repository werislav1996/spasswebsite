import {titel112} from './werkstatt-proben112.js'
import {ids110,titel110} from './werkstatt-110.js'
import {filmIds106,titel106} from './werkstatt-proben106.js'
import {ids105,titel105} from './werkstatt-105.js'
import {ids98} from './werkstatt-98.js'
import {ids99,titel99} from './werkstatt-99.js'
import {ids100,titel100} from './werkstatt-100.js'
import {ids101} from './werkstatt-101.js'
import {titel101} from './werkstatt-proben101.js'
import {ids96} from './werkstatt-96.js'
import {titel96} from './werkstatt-proben96.js'
import {ids94,titel94} from './werkstatt-94.js'
import {ids95,titel95} from './werkstatt-95.js'
import {titel92} from './werkstatt-92.js'
import {ids91,titel91} from './werkstatt-91.js'
import {ids90} from './werkstatt-90.js'
import {titel90} from './werkstatt-proben90.js'
import {ids86,titel86} from './werkstatt-86.js'
import {ids84} from './werkstatt-84.js'
import {ids85} from './werkstatt-85.js'
import {ids79} from './werkstatt-79.js'
import {ids80} from './werkstatt-80.js'
import {ids81,titel81} from './werkstatt-81.js'
import {ids74} from './werkstatt-74.js'
import {ids75} from './werkstatt-75.js'
import {ids76,proben76} from './werkstatt-76.js'
import {ids70,proben70} from './werkstatt-70.js'
import {ids71} from './werkstatt-71.js'
import {neu142} from './arsenal142.js'
import {konturen52} from './werkstatt-52.js'
import {konturen54} from './werkstatt-54.js'
import {ids56} from './werkstatt-56.js'
import {ids59,kits59} from './werkstatt-59.js'
import {proben60} from './werkstatt-60.js'
import {ids61} from './werkstatt-61.js'
import {ids64} from './werkstatt-64.js'
import {ids66} from './werkstatt-66.js'
import {befehle,traeger53} from './umbau53.js'
import {neu138} from './arsenal138.js'
import {neu136} from './arsenal136.js'
import {neu128} from './arsenal128.js'
import {proben36} from './werkstatt-36.js'
import {proben47} from './werkstatt-47.js'
import {rahmen46} from './werkstatt-46.js'
import {daempferStufe} from './werkstatt-33.js'
import {neu120} from './arsenal120.js'
import {sdModelle,sdProfile} from './werkstatt-sd.js'
import {ids32c} from './werkstatt-32c.js'
import {ids32d} from './werkstatt-32d.js'
import {ids35} from './werkstatt-35.js'
import {umbau35} from './werkstatt-formen35.js'
import {sonderproben,vorlagenproben} from './werkstatt-sonderprobe.js'
import {waffenklassen,klasseVon,passtKlasse} from './werkstatt-klassen.js'
import {ids32a,frei32} from './werkstatt-32a.js'
import {kitIds,kits,kitRunden,kitVersion} from './werkstatt-kits.js'
// Modellnummern bleiben auch bei wechselnder Treffermenge stabil.
import {ids29b,ids29c} from './werkstatt-29bc.js'
import {modernisiert,frei29a,freieUmbauten,runde28,vorlage} from './werkstatt-vorschlag.js'
import {klassen} from './trageplan.js'
import {config,groups,magazinformen,canLaser,canLight,canPair,traeger,festeMündung,trommelName} from './ausruestung.js'
import {loadTypes,loadName,takesLoad} from './munition.js'
import {GUNS} from './weapons.js'
import {neu112} from './arsenal112-profile.js'
import {neu100} from './arsenal100-profile.js'
import {art,fundplaetze} from './swiss-planmarke.js'
import {rangVon} from './swiss-reihenfolge.js'
import {atlas} from './swiss-atlas.js'

// Alternative Bezeichnungen führen alle zum selben Exemplar.
const suchnamen={
 steinwaechter:['Stativgeschütz','Geschütz','Sentry','Wachgeschütz'],
 gletscher:['Schaumwerfer','Schaumkanone','Schaumstrahl'],
 metalstorm:['Metal Storm','Vierfachkassette','Dreiersalve','Sechsersalve'],
 alpenblick:['Fernglas','Zielgerät','Zielmarkierer','Beobachter'],
 murmeltier:['Kampfdrohne','Bodenplattform','Raupenantrieb','Nachtsicht','Wärmebild','UGV','Drohne','Rückruf'],
 gotthard:['Magnetgewehr','Ladegewehr','Induktionsgewehr','Railgun','Spule','Aufladen'],
 chronos:['Fokuspistole','Bullet Time','Zeitlupe'],gaemse:['Enterhaken','Seilwerfer','Gämse','Grappling Hook','Seilbahn'],
 javelin:['FGM 148','Lenkflugkörper','Panzerabwehr','Gegenmassnahmen'],intervention:['M200','Chey Tac','Präzisionsgewehr','.408'],
 tomahawk:['Wurfbeil','Axt','Handbeil','Parade'],billard:['B&T GL-06','Abpraller','Gummigeschoss'],
 hornisse:['Drohne','FPV','Aufklärung','Drohnensteuerung','Rückruf'],m2:['M2HB','.50 BMG','Browning','Lafette','Schweres Maschinengewehr','Laufwechsel'],
 mg42:['Laufwechsel'],pkm:['Laufwechsel'],shield:['Mobile Deckung'],sticky:['Näherungszünder','Haftladung'],
 harpoon:['Verbindung'],flamer:['Bodenbrand','Brennstofftank'],gatling:['Munitionsrucksack','Zuführschlauch'],
 luchs:['Repetierarmbrust','Bolzen','Lynx','Kamerabolzen','Seilbolzen','Seilbahn'],nitro:['Nitro Express','Doppelbüchse'],rsh12:['RSh 12','Revolverkarabiner'],
 judge:['Mischladung','Schrot-Revolver','Trommelbelegung'],alien:['Sportpistole','Wettkampfpistole'],
 axe:['Unterhebel','Unterhebelschrotflinte'],af2011:['AF 2011','Doppelpistole','Vierfachschuss'],snake:['Doppellauf','Gilboa','Mischladung'],
 cop357:['Derringer','Vierling'],martini:['Martini Henry','Fallblock'],tkb059:['TKB 059','Dreilauf'],
 lemat:['Le Mat','Schrotlauf'],gyrojet:['MBA Gyrojet','Raketenpistole'],gm94:['GM 94','Pumpwerfer'],
 fg42:['Fallschirmjägergewehr 42'],ash12:['ShAK 12','ASh 12'],piat:['Federwerfer'],
 calico:['M950','Schraubenmagazin'],f2000:['Vorderauswurf'],neostead:['NS2000','Vorwärtspumpe'],
 hs10:['HS-10','High Standard Model 10 Series B'],benelli:['M1014'],w1887:['M1887'],w1897:['M1897'],
 p08:['Parabellum','Pistole 08'],p210:['Pistole 49'],saa:['Peacemaker','Colt SAA'],
 mac10:['Ingram M10'],ppsh:['PPsch-41'],m92:['Beretta M9'],stg44:['MP 44'],g3:['G3'],
 m1918:['Browning Automatic Rifle'],mag58:['MAG 58','M240'],dp27:['Degtjarjow','DP-28'],six12:['Prototyp']
}
const index=new Map(),teile=new Map(),probentitel=new Map()
const baugruppen=new Set(['carrier','zubehoer','beschlag','detail','grip','support','optic','magazine','gehaeuse','vorderschaft','barrel','schaft','muzzle','slide','fireMode','laser'])
const norm=text=>text.toLowerCase().replace(/ß/g,'ss').replace(/([aou])e/g,'$1')
 .normalize('NFD').replace(/[^a-z0-9]/g,'')
// Ein ausgeschriebener Filter liefert auch im Suchfeld genau seine Klasse.
// In längeren Eingaben bleiben Modellnamen wie «SG 550-1 Sniper» suchbar.
const klassenwort=new Map(waffenklassen.flatMap(k=>[k.label,k.name].map(w=>[norm(w),k.key])))
for(const [wort,key] of Object.entries({pistole:'pistolen',mp:'mp',maschinenpistole:'mp',flinte:'flinten',schrotflinte:'flinten'})){
 klassenwort.set(wort,key)
}
// Eine andere Bestückung kann bei gleichbleibendem Gehäuse den Film
// ändern. Die auswählbaren Namen aus derselben Logik wie die Bank beziehen.
function wechselproben(id){
 const basis=config({id}),proben=[]
 for(const art of [false,true,'frei','kitmodern','kittaktik']){
  const plan=vorlage(id,art)
  if(!plan)continue
  const g={id,...basis,...plan.teile}
  const serien={id,...basis,gehaeuse:g.gehaeuse}
  const vorgesehen=sonderproben(g)
  proben.push(...vorgesehen,...sonderproben(serien))
  if(g.akimbo)proben.push(...sonderproben({...g,akimbo:false}))
  // Ein alternativer Schaft und ein anderer Kasten können den Titel
  // auch dann ändern, wenn die Vorlage schon das Serienteil benutzt.
  const schacht=art==='frei'&&proben47[id]?.schacht
  const schaft=vorgesehen.some(o=>o.art==='schaft')
  if(!schaft&&!schacht)continue
  for(const r of groups(g)){
   if(r.key!=='schaft'&&r.key!=='magazine')continue
   for(const o of r.options)if(!o.disabled&&o.value!==g[r.key])
    proben.push(...sonderproben({...g,[r.key]:o.value}))
  }
 }
 return proben
}
for(const [klasse,ids] of klassen)for(const id of ids){
 if(id==='dual')continue
 const namen=[id,GUNS[id].name,klasse,...(suchnamen[id]??[])]
 const kit=kitIds.includes(id)
 if(neu136.includes(id))namen.push('Einsatz 8','Arsenal 136','Neu','Version40','Version41','Version42','Version43')
 if(neu142.includes(id))namen.push('Feldausrüstung','Arsenal 142','Neu','Version49','Version50','Version51')
 if(id==='neostead'||id==='murmeltier')namen.push('Version50')
 if(konturen52.includes(id))namen.push('Version52')
 if(konturen54.includes(id))namen.push('Version54')
 namen.push('Version55','Version57','Version62')
 if(ids56.includes(id))namen.push('Version56')
 if(ids59.includes(id)||kits59.includes(id))namen.push('Version59')
 if(proben60[id])namen.push('Version60')
 if(ids61.includes(id))namen.push('Version61')
 if(['b93','scar','g36c','pkm','vss','rocket','quad','steinwaechter','carbine','sg550','lmg','m60','rifle','svd'].includes(id))namen.push('Version63')
 if(ids64.includes(id))namen.push('Version64')
 if(Object.values(proben60[id]??{}).some(p=>p.haende60))namen.push('Version65','Griffprobe')
 if(ids66.includes(id))namen.push('Version66')
 if(['carbine','g36c','rotation','bow','pistol','lmg'].includes(id))namen.push('Version68')
 if(id!=='bar')namen.push('Version69')
 if(ids70.includes(id))namen.push('Version70')
 if(ids71.includes(id))namen.push('Version71')
 if(ids74.includes(id))namen.push('Version74')
 if(ids75.includes(id))namen.push('Version75')
 if(ids76.includes(id))namen.push('Version76')
 if(ids79.includes(id))namen.push('Version79')
 if(ids80.includes(id))namen.push('Version80')
 if(ids81.includes(id))namen.push('Version81')
 if(['sw500','double','p90','axe','hs10','shield','nail','calico'].includes(id))namen.push('Version83')
 if(ids84.includes(id))namen.push('Version84')
 if(ids85.includes(id))namen.push('Version85')
 if(ids86.includes(id))namen.push('Version86')
 if(['bren','lewis','dp27','gm94','saw'].includes(id))namen.push('Version88')
 if(['striker','fern','m95','xm25'].includes(id))namen.push('Version89')
 if(ids90.includes(id))namen.push('Version90')
 if(ids91.includes(id))namen.push('Version91')
 if(['mp9','aa12','rotation','g36c'].includes(id))namen.push('Version93')
 if(ids94.includes(id))namen.push('Version94')
 if(ids95.includes(id))namen.push('Version95')
 if(ids96.includes(id))namen.push('Version96')
 if(ids98.includes(id))namen.push('Version98')
 if(ids99.includes(id))namen.push('Version99')
 if(['b93','c96','w1887'].includes(id))namen.push('Version103')
 if(magazinformen(id).some(k=>['drum','compactDrum','beltDrum','twin','long','stick'].includes(k)))namen.push('Version104')
 if(filmIds106.includes(id))namen.push('Version106')
 if(ids105.includes(id))namen.push('Version105')
 if(ids100.includes(id))namen.push('Version100')
 if(ids101.includes(id))namen.push('Version101')
 if(['sg550sn','gm94','sw500'].includes(id))namen.push('Version108')
 if(['lmg','pkm','ppsh','thompson','mg34','m1919','lewis','chauchat','dp27','mag58','rpd','ash12',
    'calico','f2000','alien','af2011','snake','chronos','tomahawk','m2','steinwaechter'].includes(id))namen.push('Version109')
 if(ids110.includes(id))namen.push('Version110')
 namen.push('Version111','Version112','Version107','Version102','Version97','Version72','Version77','Version82','Version87','Version92')
 if(neu138.includes(id))namen.push('Prototypen','Arsenal 138','Neu')
 if(neu128.includes(id))namen.push('Doppelspiel','Arsenal 128','Version38','Version39','Neu')
 if(neu120.includes(id))namen.push('Spezial 8','Version34','Neu')
 if(neu112.includes(id))namen.push('Best of 12','Arsenal 112','Neu','Version33')
 if(kit)namen.push(kitVersion(id),'Modernisierungskit',kits[id].kitmodern.name,kits[id].kittaktik.name)
 if(traeger(id))namen.push('Unterlaufmodul')
 if(modernisiert[id])namen.push('Modernisiert')
 if(freieUmbauten[id])namen.push('Freier Umbau')
 if(!frei32[id]&&!neu142.includes(id)&&!neu138.includes(id)&&!neu136.includes(id)&&!neu128.includes(id)&&!neu120.includes(id)&&!neu112.includes(id))namen.push(frei29a[id]?'2.9a':ids29b.includes(id)?'2.9b':'2.9c')
 if(ids32a.includes(id))namen.push('3.2a')
 if(ids32c.includes(id))namen.push('3.2c')
 if(ids32d.includes(id))namen.push('3.2d')
 if(ids32d.includes(id)||ids35.includes(id)||umbau35[id])namen.push('Version35')
 if(ids32d.includes(id)||proben36[id])namen.push('Version36')
 if(['sechser','mp5','fmg9','vss','svd','pump','ksg','benelli','sg553','gaemse','intervention','hornisse',
     'w1887','w1897','ppsh','garand','mosin','dp27','m1918'].includes(id))namen.push('Version44')
 if(neu120.includes(id)||['revolver','eagle','mp7','mac10','m95','svd','xm25','nail','harpoon',
     'w1897','aa12','benelli','striker'].includes(id))namen.push('Version45')
 if(rahmen46[id]||id==='tomahawk'||id==='m2')namen.push('Version46')
 if(proben47[id])namen.push('Version47')
 namen.push('Version48')
 const proben=[...sonderproben({id,gehaeuse:'kittaktik',detail:'plus'})]
 if(proben70[id])proben.push(proben70[id])
 if(proben60[id])proben.push(...Object.values(proben60[id]))
 for(const art of [false,true,'kitmodern'])proben.push(...vorlagenproben(id,art))
 if(freieUmbauten[id])proben.push(...sonderproben({id,...freieUmbauten[id].teile}))
 const titel=new Set(proben.map(p=>norm(p.name)))
 const bisher=titel.size
 for(const o of wechselproben(id))titel.add(norm(o.name))
 if(titel.size>bisher||id==='mg42')namen.push('Version73')
 if(proben76[id])titel.add(norm(proben76[id].name))
 if(titel105(id))titel.add(norm(titel105(id)))
 if(titel100(id))titel.add(norm(titel100(id)))
 for(const name of [...titel99(id),...titel101(id),...titel106(id),...titel110(id)])titel.add(norm(name))
 if(titel96(id))titel.add(norm(titel96(id)))
 if(titel90(id))titel.add(norm(titel90(id)))
 for(const name of [...titel81(id),...titel86(id),...titel91(id),...titel92(id),...titel94(id),...titel95(id)])titel.add(norm(name))
 if(runde28.includes(id))namen.push('Version28')
 if(canPair(id))namen.push('Akimbo','Waffenpaar','Paarkamera','Version67','Version78')
 const kategorie=klasseVon.get(id)
 namen.push(kategorie.label,kategorie.name)
 if(neu100.includes(id))namen.push('Neuzugang','Arsenal 100')
 const g={id,...config({id})}
 if(kit)g.gehaeuse='kittaktik'
 const reihen=groups(g).filter(r=>baugruppen.has(r.key)||r.key==='extra')
 // Einige Beschriftungen wechseln mit dem Holz bzw. mit der Lichtschiene.
 // Die Namen direkt aus derselben Auswahl wie im Teilemenü übernehmen.
 if(id==='double'||id==='nail'){
  const andere=groups({...g,gehaeuse:id==='double'?'frei32':'none'})
  reihen.push(...andere.filter(r=>r.key===(id==='double'?'schaft':'extra')))
 }
 for(const name of titel112(id,reihen))titel.add(norm(name))
 if(titel.size){
  namen.push('Sonderprobe')
  probentitel.set(id,[...titel])
 }
 const zubehoer=reihen.flatMap(r=>[r.label,...r.options.map(o=>o.label)])
 const hat=(key,wert)=>reihen.some(r=>r.key===key&&r.options.some(o=>o.value===wert))
 const feld=befehle(null,{id,...config({id}),selected:'normal'})
 if(feld.length){
  namen.push('Feldteile','Version53','Version58')
  zubehoer.push(...feld.map(([,name])=>name.split(' · ')[0]))
  if(traeger53(id)){
   zubehoer.push('Entfernungsmesser')
   if(['variable','prism','scope','hybrid','thermal','side'].some(k=>hat('optic',k)))zubehoer.push('45°-Visier','Schrägvisier')
   if(['variable','prism','scope','hybrid','side'].some(k=>hat('optic',k)))zubehoer.push('Wärmehybrid')
  }
  if(feld.some(([k])=>k==='bauForm'))zubehoer.push('Schrotformer')
  if(id==='metalstorm')zubehoer.push('Mischladung','Laufbelegung')
 }
 if(['bizon','gatling','saw'].includes(id))namen.push('Version53')
 if(hat('optic','dot'))zubehoer.push('Rotpunktvisier','Red Dot')
 if(hat('optic','reflex'))zubehoer.push('Reflexvisier')
 if(hat('barrel','precision'))zubehoer.push('Präzisionslauf')
 if(canLaser(id,g.gehaeuse))zubehoer.push('Laserpointer','Taschenlampe','Leuchte','Licht','Kombimodul')
 else if(canLight(id,g.gehaeuse))zubehoer.push('Taschenlampe','Leuchte','Licht')
 if(daempferStufe[id])zubehoer.push('Dämpfer benötigt Kit '+(daempferStufe[id]===1?'I':'II'))
 if(id==='rotation'||hat('magazine','compactDrum')||hat('magazine','twin')||
    hat('magazine','drum')&&['Trommel','Doppeltrommel'].includes(trommelName(id,'drum')))zubehoer.push('Trommelmagazin')
 if(hat('magazine','coupled'))zubehoer.push('Koppelmagazin')
 if(hat('magazine','beltDrum')||['lmg','mg34','rpd','m60','mg42'].includes(id))zubehoer.push('Gurttrommel')
 if(['dp27','lewis'].includes(id))zubehoer.push('Tellermagazin')
 if(sdModelle[id])zubehoer.push('SD-Lauf','Integrallauf','Schalldämpferlauf','Integrierter Schalldämpfer')
 if(hat('muzzle','suppressor'))zubehoer.push('Dämpfer abnehmbar','Schalldämpfer abnehmbar')
 if(festeMündung(id)==='suppressor')zubehoer.push('Integrierter Schalldämpfer','fest gedämpft')
 if(takesLoad(id))for(const k of loadTypes(id))zubehoer.push(loadName(id,k))
 teile.set(id,zubehoer.map(norm))
 const orte=fundplaetze(id).map(ort=>{
  const {n,nr,raum,traeger}=ort,{name,zone}=atlas[n-1]
  const titel='SWISSMAN · Kapitel '+String(rangVon(n)).padStart(2,'0')+' · '+raum+' · Nr. '+nr+' · '+art[traeger]
  return {ort,titel,begriffe:[...namen,titel,name,zone].map(norm)}
 })
 index.set(id,orte)
}
// Neue Nummern folgen auf den vorhandenen Bestand. Die Auswahl bleibt nach Klasse gruppiert.
const bisher=[...index.keys()].filter(id=>!neu142.includes(id)&&!neu138.includes(id)&&!neu136.includes(id)&&!neu128.includes(id)&&!neu120.includes(id)&&!neu100.includes(id)&&!neu112.includes(id))
export const modelle=[...bisher,...neu100,...neu112,...neu120,...neu128,...neu136,...neu138,...neu142]
// Zusammengehörige Fachbegriffe müssen ein einzelnes Teil beschreiben.
// «SD Kurz» darf z.B. nicht durch SD Lang plus Kurzlauf erfüllt sein.
const fachbegriffe=new Map([
 ['sd',id=>!!sdModelle[id]],
 ['sdlauf',id=>!!sdModelle[id]],
 ...Object.entries(sdProfile).map(([key,p])=>[norm(p.name),id=>sdModelle[id]?.includes(key)]),
 // Die Vorlage ist unabhängig von der Mindeststufe für den Dämpfer.
 ['kiti',id=>!!kits[id]?.kitmodern],
 ['kitii',id=>!!kits[id]?.kittaktik],
 ['benotigtkit',id=>daempferStufe[id]>0],
 ['benotigtkiti',id=>daempferStufe[id]===1],
 ['benotigtkitii',id=>daempferStufe[id]===2]
])
function suchworte(suche){
 // Die Nummer gehört hier zum Modell, auch wenn ein Fundort zufällig
 // dieselbe Kapitelnummer trägt.
 return suche.replace(/\b(mp|pistole)[\s-]+(\d+)\b(?!\.\d)/gi,'$1$2')
  .replace(/\b(spezial|einsatz)\s+8\b/gi,(_,serie)=>serie+'8').replace(/\b([45678])\.(\d)\b/g,'Version$1$2').replace(/\b9\.(\d)\b/g,'Version9$1').replace(/\b10\.(\d)\b/g,'Version10$1').replace(/\b11\.([0-2])\b/g,'Version11$1').replace(/\b3\.([345689])\b/g,'Version3$1').replace(/\b2\.8\b/g,'Version28').replace(/\b(kapitel|nr\.?)\s*(\d{1,2})\b/gi,(_,k,n)=>k+n.padStart(2,'0'))
  .replace(/\b(?:sd(?:[\s-]*lauf)?|(?:schalld(?:ä|ae?)mpfer|integral)[\s-]*lauf)[\s-]*(kurz|universal|lang|schwer)(?:[\s-]*lauf)?\b/gi,'sd$1')
  .replace(/\b(ben(?:ö|oe?)tigt[\s-]*)?kit(?:[\s-]*(ii?|[12])(?!\.\d))?\b/gi,
   (_,pflicht,n='')=>(pflicht?'benotigtkit':'kit')+(n==='1'?'i':n==='2'?'ii':n))
  .split(/\s+/).map(norm).filter(Boolean)
}
// Alle Begriffe müssen auf denselben Fundort passen. Auch die Karte
// übernimmt diesen Treffer, wenn ein Modell in mehreren Kapiteln liegt.
// Kurze Modellnummern wie 25 oder 550 sollen keine Magazin- oder Zoomwerte treffen.
// «Dreiersalve» allein sucht den wählbaren Modus. Erst «Sonderprobe
// Dreiersalve» bezieht auch die Bezeichnungen der kurzen Filme ein.
const passend=(id,worte,paarFilter=false)=>{
 // Beim Kombinieren von Führung und Klasse ist «Pistolen» keine
 // Teilzeichenfolge von «Maschinenpistolen» und «MPs» kein Zubehör.
 if(paarFilter||worte.includes('akimbo')||worte.includes('waffenpaar')){
  if(!canPair(id)||worte.some(w=>!passtKlasse(id,klassenwort.get(w))))return
 }
 // Die vollständige Beschriftung «Korbtrommel · 12» lässt sich aus
 // der Teileliste übernehmen. Eine Zahl allein bleibt eine Modellnummer.
 if(worte.length>1&&/^\d+$/.test(worte.at(-1))&&worte.some(w=>/[a-z]{3}/.test(w))&&
    teile.get(id)?.includes(worte.join('')))return index.get(id)?.[0]
 const filme=worte.includes('sonderprobe')&&probentitel.get(id)
 return index.get(id)?.find(q=>worte.every(w=>
  fachbegriffe.has(w)?fachbegriffe.get(w)(id):
  q.begriffe.some(name=>name.includes(w))||filme&&filme.some(name=>name.includes(w))||
  w.length>=3&&/[a-z]/.test(w)&&teile.get(id).some(name=>name.includes(w))))
}
export const fundTreffer=(id,suche='')=>passend(id,suchworte(suche))
export function treffer(suche='',filter='alle',funde=new Set(),status=filter){
 const klasse=klassenwort.get(norm(suche))
 const worte=klasse?[]:suchworte(suche)
 return modelle.filter(id=>{
  if(filter==='112'&&!neu112.includes(id))return false
  if(Object.hasOwn(kitRunden,filter)&&!kitRunden[filter].includes(id))return false
  if(!passtKlasse(id,filter)||klasse&&!passtKlasse(id,klasse))return false
  if(filter==='28'&&!runde28.includes(id)||filter==='29b'&&!ids29b.includes(id)||filter==='29c'&&!ids29c.includes(id))return false
  if(filter==='29a'&&!frei29a[id]||filter==='modern'&&!modernisiert[id]||filter==='neu'&&!neu100.includes(id))return false
  if(status==='gefunden'&&!funde.has(id)||status==='offen'&&funde.has(id))return false
  return passend(id,worte,filter==='akimbo')
 })
}

export function modellsuche(box,wechsel,stop,sammlung,ortWechsel){
 const gun=box.querySelector('#benchGun'),feld=box.querySelector('#benchSearch')
 const anzahl=box.querySelector('#benchCount'),leer=box.querySelector('#benchEmpty')
 const knoepfe=box.querySelectorAll('[data-katalog]')
 let filter='alle',status='',wahl=modelle[0]
 function zeigen(){
  const funde=sammlung(),liste=treffer(feld.value,filter,funde,status)
  const balken=box.querySelector('#benchProgress')
  balken.max=modelle.length;balken.value=funde.size
  box.querySelector('#benchSammlung').textContent='Sammlung · '+funde.size+' / '+modelle.length
  const keine=!liste.length
  leer.hidden=!keine
  box.querySelector('.benchSheet').hidden=keine
  box.querySelector('footer').hidden=keine
  box.querySelector('#benchTry').disabled=keine
  anzahl.textContent=liste.length+' von '+modelle.length
  for(const b of knoepfe)b.setAttribute('aria-pressed',b.dataset.katalog===filter||b.dataset.katalog===status)
  const gruppen=[]
  for(const {label,ids} of waffenklassen){
   const group=document.createElement('optgroup')
   group.label=label
   for(const id of ids)if(liste.includes(id))group.append(new Option(GUNS[id].name,id))
   if(group.children.length)gruppen.push(group)
  }
  const vorher=gun.value
  gun.replaceChildren(...gruppen)
  if(keine){stop?.();return}
  if(liste.includes(wahl))gun.value=wahl
  wahl=gun.value
  if(box.open){
   if(vorher!==wahl)wechsel()
   else ortWechsel()
  }
 }
 gun.onchange=()=>{wahl=gun.value;wechsel()}
 feld.oninput=()=>{
  // «Gotthard» findet auch Fundorte am Pass. Bei exakter Eingabe
  // direkt das Gewehr wählen und die übrigen Treffer stehen lassen.
  const exakt=modelle.find(id=>norm(id)===norm(feld.value))
  if(exakt)wahl=exakt
  zeigen()
 }
 feld.onkeydown=e=>{
  if(e.key==='Enter'&&gun.value){e.preventDefault();gun.focus()}
  if(e.key==='Escape'&&feld.value){e.preventDefault();feld.value='';zeigen()}
 }
 for(const b of knoepfe)b.onclick=()=>{
  const k=b.dataset.katalog
  if(k==='gefunden'||k==='offen')status=k===status?'':k
  else{
   filter=k
   if(k==='alle')status=''
  }
  zeigen()
 }
 leer.querySelector('button').onclick=()=>{feld.value='';filter='alle';status='';zeigen();feld.focus()}
 zeigen()
 return id=>{
  if(id){wahl=id;feld.value='';filter='alle';status=''}
  // Seit dem letzten Öffnen kann der letzte offene Fund hinzugekommen sein.
  zeigen()
  if(!gun.value){feld.value='';filter='alle';status='';zeigen()}
 }
}
