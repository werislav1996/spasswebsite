// Die Wahl hängt vom Magazin ab. Die Bahn läuft relativ zum Schacht
// des montierten Rahmens, auch wenn er hinter dem Griff sitzt.
export const formen94={}
function probe(id,key,name,y,z,bis,ende,hoehe,yaw,pitch,schwenk,kurve,wechsel='taktisch'){
 const schuss=wechsel==='folge76'
 const liste=formen94[id]??={}
 liste[key]={name,art:schuss?'shot':'reload',kamera:'detail',teil94:key,
  ort:[0,y,z],hoehe,yaw,pitch,wechsel,tempo:schuss?.5:.75,
  fahrt91:{mag:true,anker:'schacht',ziel:[0,bis,ende],schwenk,kurve,neigung:pitch<0?-.13:.1}}
}

// Kastenmitte und unteres Ende des Fensters in den lokalen Achsen des
// jeweiligen Magazins. Der Schwenk hält den Zulauf an der oberen Kante.
probe('mp','clear','UMP45 · Vom Kastenboden zur breiten Schulter',-126,8,-43,-17,164,1.38,-.28,.43,19)
probe('mp5','clear','MP5 · Die erste Reihe unter dem Verschlussfenster',-56,-16,-111,21,124,-1.32,.16,-.39,-18,'folge76')
probe('vector','clear','Vector · Kurzes Sichtmagazin vor dem Griff einführen',-97,11,-39,5,156,1.68,-.36,-.48,22)
probe('carbine','clear','M4 · Führungsrippen über der Patronenreihe',-98,-16,-35,19,154,-1.47,-.32,.46,-21)
probe('famas','clear','FAMAS · Blick durch den hinteren Kasten',-29,11,-84,1,114,1.51,-.28,.48,-16,'folge76')
probe('stgw57','clear','Stgw 57 · Patronen hinter der seitlichen Führung',-98,19,-54,-23,151,-1.76,-.37,.63,16)
probe('g11','clear','G11 · Die lange Sichtkassette von oben einschieben',1,-244,5,-95,168,-1.42,.61,-.63,44)
probe('rifle','clear','Remington 700 · Fünf Patronen unter der Rastkante',-66,16,-23,-22,125,1.27,-.28,.39,-23)
probe('m82','clear','M82 · Breite Hülsen und kurzer Einsteckweg',-99,-22,-43,17,161,1.38,-.31,.52,-24)
probe('vss','clear','VSS · Unter der kurzen Magazinaufnahme',-61,9,-92,-16,110,-1.36,-.22,.34,11,'folge76')
probe('m14ebr','clear','M14 EBR · Den Kasten entlang der Vorderkante kippen',-115,-15,-53,23,160,1.81,-.33,-.51,-27)
probe('g28','clear','G28 · Verschlussseite des Sichtkastens',-32,23,-74,-13,127,1.59,-.25,-.33,13,'folge76')
probe('sg550sn','clear','SG 550 Sniper · Sichtfenster im kurzen Präzisionskasten',-72,24,-28,-12,128,-1.34,-.45,-.47,-11)
probe('fal','clear','FAL · Zug am hinteren Magazinrand',-122,21,-47,-18,151,-1.71,-.23,.53,23)
probe('wa2000','clear','WA 2000 · Sechserkasten zwischen den Heckstreben',-34,-19,-67,3,109,1.41,-.32,.32,-14,'folge76')
probe('g3','clear','G3 · Den klaren Zwanziger an der Stirnseite ansetzen',-112,21,-50,-13,157,-1.22,-.31,-.39,-33)
probe('tkb059','clear','TKB-059 · Drei Reihen unter der hinteren Brücke',-121,-4,-37,15,161,1.15,-.37,.76,14)

// Die Koppelung benutzt den Seitenwechsel der Simulation, einschliesslich
// des Wechsels zwischen Haupt- und Reservekasten an der Rastmarke.
probe('sg550','coupled','SG 550 · Den zweiten Kasten quer einrücken',-49,14,-121,-11,184,-1.12,-.35,-.79,54,'koppeln')
probe('g36c','coupled','G36C · Übergabe unter der Doppelklammer',-132,-9,-73,22,192,1.82,-.56,-.95,-36,'koppeln')
probe('eagle','long','Desert Eagle · Den langen Griffkasten am Fuss fassen',-28,8,5,-15,147,-1.25,-.54,-.57,22)
probe('stgw57','light','Stgw 57 · Den kurzen Kasten an der Spitze anheben',-76,-28,-32,8,139,1.53,-.48,-.46,-29,'leer')
probe('stgw57','drum','Stgw 57 · Die Trommel unter dem Rollenverschluss abstützen',-55,-11,-124,11,183,1.79,-.32,-.78,36)
probe('akm','drum','AKM · Den runden Körper um die Vorderkante führen',-134,23,-60,-26,223,-1.04,-.44,-.74,-37)
probe('thompson','drum','Thompson · Die flache Trommel von vorn fassen',-105,-26,-47,7,179,.79,-.18,.81,19)
probe('lewis','drum','Lewis · Grosse Tellertrommel am Nabenring ansetzen',35,-62,72,45,198,-1.17,.93,-.93,42)
probe('dp27','long','DP-27 · Die 63er-Scheibe über den Tellerkranz heben',35,77,49,-55,211,1.7,.81,.87,38)
probe('flamer','long','Flammenwerfer · Grossen Behälter bis unter die Kupplung heben',-172,12,-58,-29,226,-1.31,-.21,-.57,-41)
probe('flamer','light','Flammenwerfer · Leichten Tank mit der Handfläche sichern',-88,-21,-12,8,180,1.52,-.47,.54,18,'leer')
probe('corner','long','CornerShot · Am langen Griffmagazin entlangführen',-119,-4,-32,7,164,1.69,-.4,-.67,-28)
probe('gotthard','long','Gotthard · Neuner-Magazin im Spulenträger verriegeln',-103,21,-38,-6,192,-1.5,-.29,.59,11)

export const ids94=Object.keys(formen94)
export const titel94=id=>Object.values(formen94[id]??{}).map(p=>p.name)
export function zusatzproben94(g){
 const p=!g.akimbo&&formen94[g.id]?.[g.magazine]
 return p?[p]:[]
}
