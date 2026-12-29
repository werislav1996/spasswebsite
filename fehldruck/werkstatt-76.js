import {magazine71} from './werkstatt-71.js'

// Der Ausschnitt beginnt am ersten Punkt im Modell und folgt dann dem
// Gelenk. Der zweite Punkt ist lokal zum beweglichen Teil, damit etwa
// der Beilkopf beim Drehen und die Hornisse beim Abheben im Bild bleiben.
function blick(name,ort,ziel,hoehe,yaw,pitch,anker,schwenk=0){
 return {name,art:'inspect',kamera:'detail',ort,hoehe,yaw,pitch,tempo:.75,
  fahrt76:{ziel,anker,schwenk}}
}
function vorrat(name,ort,ziel,hoehe,yaw,pitch,wechsel,schwenk){
 return {...blick(name,ort,ziel,hoehe,yaw,pitch,null,schwenk),
  art:wechsel==='taktisch'?'reload':'shot',wechsel,tempo:wechsel==='taktisch'?.75:.5}
}
export const proben76={
 w1897:blick('Vom Hahn zum bewegten Pumpgriff',[16,0,-64],[0,-6,42],125,1.39,.19,'pumpe',.23),
 mac10:blick('Griffboden und Magazinrastung',[-13,-19,-10],[0,-28,0],158,-1.25,-.48,'mag',-.32),
 vz61:blick('Magazin vor dem Abzugsbügel prüfen',[21,8,-24],[0,-37,-4],97,1.32,.14,'mag',.38),
 garand:blick('Laderahmen und Verschlussweg',[0,29,-157],[9,13,-86],108,1.38,1.05,'slide',-.39),
 tkb059:blick('Dreifache Zuführung im Heck',[0,24,-32],[0,-46,0],159,1.66,-.15,'mag',-.44),
 af2011:blick('Beide Auswurffenster im Rücklauf',[0,-66,8],[0,8,-70],95,1.28,.62,'slide',-.52),
 tomahawk:blick('Vom Beilstiel zur Schneide',[-208,-84,-72],[0,96,0],193,-.83,.24,'beil',.54),
 hornisse:blick('Halteklammern und Faltarme',[0,24,-158],[0,6,-8],165,-1.15,.67,'drohne',.65),
 m2:blick('Unter den geöffneten Gurtdeckel sehen',[-67,-65,-140],[-34,0,-17],186,-1.04,.48,'gurt',.67),
 gotthard:blick('Vom Magazinsitz zur Spulengruppe',[-39,-98,-147],[0,2,-50],185,-1.42,-.1,'spulen',.24),
 gletscher:blick('Von der Tankkupplung zum Düsenring',[-24,-48,-139],[0,0,-27],147,-1.44,-.21,'duese',-.48),
 metalstorm:blick('Riegel an der Viererkassette',[-32,-124,-148],[0,-12,1],114,-1.34,-.42,'riegel',.29),
 lewis:vorrat('Speichenteller im Dreitakt',[0,52,-151],[0,71,-144],144,-1.36,1.13,'folge76',.49),
 dp27:vorrat('Segmentteller vom Zapfen abheben',[0,63,-140],[0,157,-140],191,-1.05,.86,'taktisch',-.48),
 bren:vorrat('Sichelmagazin in den Sattel schwenken',[0,44,-148],[0,168,-184],211,1.3,.25,'taktisch',.37),
 g11:vorrat('Federweg in der Langkassette',[-10,52,-139],[-12,48,-278],107,-1.57,.05,'folge76',.1),
 calico:vorrat('Schneckenlauf unter den Längsstegen',[-14,53,99],[-13,58,-17],119,-1.44,.16,'folge76',.32)
}
export const ids76=Object.keys(proben76)
export function zusatzprobe76(g){
 const film=proben76[g.id]
 if(!film||g.akimbo)return
 const magazin=magazine71[g.id]
 if(!magazin||g.magazine===magazin[0])return film
}

// Die Paarkamera zeigt beide Hände. Mit einem einzelnen Modell kann
// man die verdeckten Bauteile in derselben Einstellung freilegen.
const handfilme=new Set(['inspect','shot','reload','install','schaft','under'])
export const handansicht76=(art,akimbo)=>!akimbo&&handfilme.has(art)
