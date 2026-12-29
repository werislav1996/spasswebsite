import {profil} from './waffenprofil.js'
import {arsenal100,modelleAb64} from './arsenal100-profile.js'
// Reine Daten. Werkstatt, Kauf, Startausrüstung und Spiel teilen sich
// dieselben Optionen. Die erste Wahl ist jeweils die Serienausrüstung.
const frei='standard suppressor brake flash linear',bremse='standard brake flash linear'
export const arsenal63={
 s18:profil('Solothurn S18-1000',3200,'Präzision',{standard:5,long:10},
  [1.25,.62,23,.87,3.95,4.8,550,.006,1.47,175],'Seitliches Magazin. Für ruhige Schüsse Zweibein an der Kante auflegen.',
  {stock:'factory heavy pad',griff:'rubber wide',lauf:'SH',mund:'brake',stuetze:'bipod none',visier:'scope prism thermal',zoom:[4,8],reserve:3}),
 xm25:profil('XM25 CDTE',2400,'Flinten und Werfer',{standard:4,long:6,drum:8,clear:4},
  [.64,.317,7.6,.347,2.51,2.98,108,.007,.835,74],'B wechselt die Zündung. M vergrössert. Ohne gültige Messung gilt Aufschlag.',
  {stock:'body pad none',griff:'rubber skeleton',lauf:'KSV',visier:'scope',zoom:[2,4],reserve:4}),
 fmg9:profil('Magpul FMG-9',950,'Maschinenpistolen',{standard:20,long:30,drum:42},
  [.079,.114,2.27,.136,1.32,1.62,24,.016,.626,82],'Faltet sich beim Ziehen auf. B wechselt den Modus, auch im Paar.',
  {stock:'fold none',griff:'tape rubber',visier:'iron dot',mund:'standard suppressor',modus:'single auto',paar:true,laser:true}),
 svd:profil('Dragunov SVD',1450,'Präzision',{standard:10,long:15,drum:24,twin:36},
  [.285,.251,6.8,.256,2.16,2.61,87,.006,.991,133],'Leichtes Präzisionsgewehr. Die seitliche Montage lässt die Visierlinie frei.',
  {stock:'thumb light none',griff:'wood rubber steep',lauf:'KSVP',mund:frei,stuetze:'none bipod',visier:'scope iron prism',zoom:[4,6]}),
 m14ebr:profil('M14 EBR',1550,'Präzision',{standard:20,long:25,drum:40},
  [.108,.268,8.2,.296,2.18,2.71,66,.009,.953,121],'B wählt Dauerfeuer. Für kurze Folgen auflegen, M wechselt das Visier.',
  {stock:'telescopic precision pad none',griff:'rubber contour steep',lauf:'KSVHP',mund:frei,stuetze:'none vertical angled bipod',laser:true,visier:'prism iron holo scope side',modus:'single auto'}),
 g28:profil('HK G28',1700,'Präzision',{standard:10,long:20,drum:30,twin:45},
  [.319,.356,4.35,.185,2.33,2.76,84,.0032,1.045,140],'Langsames Anlegen, ruhige Rückkehr. M wechselt zwischen den Blickpunkten.',
  {stock:'precision telescopic brace fold none',griff:'contour rubber steep',lauf:'KSHP',mund:frei,stuetze:'none bipod kurz',laser:true,visier:'scope prism side thermal'}),
 sg550sn:profil('SIG SG 550-1 Sniper',1600,'Präzision',{standard:10,long:20,clear:10,drum:30},
  [.248,.285,5.3,.203,2.04,2.54,75,.0045,1.083,135],'Die Wangenauflage beruhigt den Anschlag. I zeigt das Magazinfenster.',
  {stock:'precision pad none',griff:'contour rubber',lauf:'SVP',mund:frei,stuetze:'none bipod',visier:'scope iron prism'}),
 sks:profil('SKS',1000,'Präzision',{standard:10,long:20},
  [.269,.226,5.4,.215,2.36,2.86,68,.009,.99,106],'Festes Magazin. Der Streifen füllt nur freie Plätze von oben.',
  {stock:'wood light skeleton none',griff:'wood leather',lauf:'SV',mund:bremse,visier:'iron scope'}),
 k31:profil('Karabiner 31',1150,'Präzision',{standard:6,long:12},
  [.93,.281,8.6,.429,2.36,2.92,128,.005,1.06,133],'Nach dem Schuss zieht die Hand den Verschluss gerade zurück. Oben nachladen.',
  {stock:'wood pad precision none',griff:'leather wood',lauf:'SP',visier:'iron diopter scope'}),
 stgw57:profil('SIG Stgw 57',1350,'Gewehre',{standard:24,light:12,drum:36},
  [.119,.293,6.3,.249,2.41,2.9,61,.01,1.047,115],'B schaltet auf Dauerfeuer. Das kurze Magazin erleichtert den Anschlag.',
  {stock:'factory pad none',griff:'rubber wide',lauf:'SH',mund:bremse,stuetze:'none bipod',visier:'iron prism scope',modus:'single auto'}),
 mp9:profil('B&T MP9',900,'Maschinenpistolen',{standard:15,long:30,drum:45},
  [.063,.102,2.09,.109,1.12,1.38,20,.018,.561,76],'Vorne fest greifen. B schaltet auf Automatik. Auch im Seitenplatz als Paar.',
  {stock:'fold none',griff:'tape rubber',lauf:'KSV',mund:frei,laser:true,visier:'iron dot holo',modus:'single auto',paar:true}),
 ksg:profil('Kel-Tec KSG',1500,'Flinten und Werfer',{standard:7},
  [.82,.213,11,.382,3.87,3.87,18,.063,.774,26,9],'B wählt die Röhre, R füllt sie. Die zugeführte Patrone zählt in ihrer Röhre mit.',
  {stock:'body pad',griff:'rubber contour',mund:bremse,stuetze:'none vertical angled',laser:true,visier:'iron dot holo',modus:'pump'}),
 g11:profil('HK G11',1750,'Gewehre',{standard:45,clear:45},
  [.103,.197,2.71,.176,2.25,2.68,33,.009,.821,103],'B wählt Einzel, schnelle Dreiersalve oder Auto. Keine Hülsen. I zeigt den Vorrat.',
  {stock:'body pad',griff:'contour rubber',visier:'carry reflex',modus:'single burst auto'}),
 sw500:profil('Smith & Wesson Model 500',1000,'Kurzwaffen',{standard:5},
  [.72,.217,17,.605,3.06,3.58,131,.012,.72,86],'Fünf Kammern. R lädt einzeln oder mit dem montierten Schnelllader.',
  {stock:'none',griff:'rubber wide wood',lauf:'KSVH',mund:bremse,visier:'iron dot prism',extra:['speedloader']}),
 pkm:profil('PKM',1850,'Gewehre',{standard:100,light:50,long:150},
  [.093,.32,5.96,.246,4.05,4.63,48,.015,1.136,109],'Gurt von rechts einlegen. Auflegen und kurze Feuerstösse halten die Front ruhig.',
  {stock:'wood skeleton pad none',griff:'wood rubber',lauf:'SH',mund:bremse,stuetze:'none bipod',visier:'iron dot prism',modus:'auto'}),
 c96:profil('Mauser C96',650,'Kurzwaffen',{standard:10,long:20},
  [.19,.135,4.04,.177,1.92,2.25,37,.014,.642,85],'Ladestreifen vor dem Abzug. Der Holzschaft stabilisiert den Anschlag.',
  {stock:'none wood',griff:'wood leather',lauf:'SV',visier:'iron ladder dot reflex',laser:true,mund:'standard suppressor'}),
 ...arsenal100
}
// Zusätzliche Werkstattteile. An erster Stelle bleibt jeweils das Serienteil.
for(const id of ['stgw57','pkm','sks','k31','wa2000','mosin','m1918','rpd','ksg','w1897','striker','shockwave','six12'])
 arsenal63[id].mund.push('suppressor')
for(const id of ['svd','w1897'])arsenal63[id].laser=true
for(const [id,teile] of Object.entries({
 stgw57:['dot'],k31:['dot','diopterGold'],svd:['side'],fal:['side'],sks:['reflex'],w1897:['dot'],striker:['reflex'],xm25:['thermal'],
 m1919:['dot','reflex'],lewis:['dot','reflex'],chauchat:['dot','reflex'],bren:['dot','reflex'],dp27:['dot','reflex'],m1918:['dot','reflex'],rpd:['dot','reflex']
}))arsenal63[id].visier.push(...teile)
arsenal63.svd.stock.push('skeleton')
arsenal63.bren.magazine.light=20
arsenal63.sg553.stuetze.push('werfer','repetier','automatik','flamme')
export const neu63=Object.keys(arsenal63)
export const feld63=key=>Object.fromEntries(neu63.map(id=>[id,arsenal63[id][key]]))
export const streifen=id=>id==='sks'||id==='c96'||id==='k31'||id==='mosin'
export const wechsel63=neu63.filter(id=>!streifen(id)&&!['sw500','ksg','pkm'].includes(id)&&
 !['lever','tube','pump','cylinder','clip','belt'].includes(arsenal100[id]?.art))

// Die beiden mittleren Marken steuern gleichzeitig Handkontakt,
// bewegliches Teil und Geräusch. Dauer und Abbruchregeln bleiben erhalten.
function pruefung(id,ab,bis,auf,zu,hand='L'){
 return [1.94+arsenal63[id].gun.ads*2,[ab-.19,'grip',hand],[ab,auf,hand],[bis,zu,hand],[bis+.17,'grip',hand]]
}
const gesten={
 lever:['lever','lock'],tube:['tick','latch'],pump:['pump','lock'],cylinder:['open','latch'],
 clip:['boltBack','boltForward'],strip:['boltBack','boltForward'],manual:['boltBack','boltForward'],
 belt:['lid','lock'],pan:['unlatch','lock'],bolt:['boltBack','boltForward'],cassette:['unlatch','latch']
}
export const pruefung63={
 ...Object.fromEntries(modelleAb64.map(id=>{
  const p=arsenal100[id], [auf,zu]=gesten[p.art]??['tick','lock']
  const t=.29+p.gun.ads*.22
  return [id,pruefung(id,t,t+.23+p.gun.settle*.15,auf,zu,['manual','bolt','lever'].includes(p.art)?'R':'L')]
 })),
 s18:pruefung('s18',.39,.67,'unlatch','lock'),
 xm25:pruefung('xm25',.34,.58,'tick','mode'),
 fmg9:pruefung('fmg9',.32,.55,'fold','lock'),
 svd:pruefung('svd',.41,.66,'tick','lock'),
 m14ebr:pruefung('m14ebr',.33,.62,'unlatch','lock'),
 g28:pruefung('g28',.37,.59,'tick','lock'),
 sg550sn:pruefung('sg550sn',.35,.65,'unlatch','insert'),
 sks:pruefung('sks',.38,.67,'boltBack','boltForward','R'),
 k31:pruefung('k31',.42,.69,'boltBack','boltForward','R'),
 stgw57:pruefung('stgw57',.35,.6,'boltBack','boltForward','R'),
 mp9:pruefung('mp9',.31,.52,'boltBack','boltForward'),
 ksg:pruefung('ksg',.39,.63,'tick','latch'),
 g11:pruefung('g11',.36,.64,'wheel','tick'),
 sw500:pruefung('sw500',.33,.69,'open','latch'),
 pkm:pruefung('pkm',.37,.7,'lid','lock'),
 c96:pruefung('c96',.34,.57,'boltBack','boltForward')
}

// Nur bei einem Ladefehler der zusätzlichen PCM-Datei verwendet.
const ton={
 s18:'m82',xm25:'gl',fmg9:'mp7',svd:'rifle',m14ebr:'scar',g28:'rifle',sg550sn:'sg550',
 sks:'akm',k31:'fern',stgw57:'scar',mp9:'mp7',ksg:'pump',g11:'famas',sw500:'revolver',pkm:'m60',c96:'pistol'
}
export const ersatzklang=id=>ton[id]??id
