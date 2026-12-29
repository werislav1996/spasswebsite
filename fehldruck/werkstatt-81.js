// Dieselben Teile und Zeitmarken wie am Schiessstand. Die Montageprobe
// zeigt den Rückbau und legt anschliessend das gewählte Teil wieder an.
import {kitSchaefte} from './werkstatt-kits.js'
import {gehaeuse,schaefte,klappbar,einschiebbar,laeufe} from './werkstatt-teile.js'
import {magazine80} from './werkstatt-80.js'
import {magazine75} from './werkstatt-75.js'
function nah(name,art,wechsel,ort,ziel,hoehe,yaw,pitch,schwenk,tempo=.5){
 return {name,art,wechsel,ort,hoehe,yaw,pitch,tempo,kamera:'detail',fahrt81:{ziel,schwenk}}
}
export const proben81={
 mp:nah('Auswurf über dem UMP-Schacht','shot','folge76',[14,26,-119],[22,17,-56],116,1.41,.32,.28),
 mortar:nah('Mündung über der Leiter','shot','austritt81',[0,0,148],[0,0,-59],171,1.18,.31,.77,.25),
 javelin:nah('Kappe beim Start verfolgen','shot','austritt81',[0,0,74],[0,0,-35],198,-1.22,.19,-.75,.25),
 bar:nah('Querhieb bis zum Abfangen','shot','hieb81',[0,-25,-265],[0,-25,-531],183,-1.16,.34,.96,.25),
 compound:nah('Pfeilschaft auf die Auflage setzen','reload','pfeil81',[0,5,-18],[0,11,-51],169,-1.38,.59,.38),
 striker:nah('Kammern der Fenstertrommel füllen','reload','leer',[-42,-18,-143],[-10,5,-114],161,-1.12,.21,.52,1),
 six12:nah('Sternkassette seitlich einsetzen','reload','taktisch',[0,-10,103],[0,-28,122],182,-1.26,.26,.36),
 chauchat:nah('Zubringer im Halbmondmagazin','shot','folge76',[-7,-85,-173],[0,-135,-145],153,-1.22,-.25,-.47),
 ppsh:nah('Reihen der Klarsichttrommel','shot','folge76',[0,-63,-127],[0,-91,-137],148,-2.56,-.28,-.48),
 mg34:nah('Gurtfenster und Zuführhebel','shot','folge76',[-29,-104,-156],[-61,-44,-161],178,-1.43,.03,.42),
 m1919:nah('Klarsichtgurtkasten am Träger','reload','taktisch',[-12,-60,-169],[-34,-143,-187],213,-1.52,-.19,.37)
}
export const kasten81={
 striker:nah('Kammerpaare im offenen Korb','reload','leer',[27,0,-102],[0,-14,-159],156,1.22,.31,-.55,1),
 six12:nah('Wabenkassette in drei Schritten','shot','folge76',[0,0,127],[0,-16,113],133,1.93,.19,.72),
 thompson:nah('Patronen hinter dem Speichenstern','shot','folge76',[0,-76,-160],[0,-104,-145],149,2.24,-.24,.68),
 m1918:nah('Fächermagazin in die Führung setzen','reload','taktisch',[0,-53,-136],[0,-121,-159],169,-1.24,-.14,-.45)
}
function montage(name,wechsel,hoehe,yaw,pitch,schwenk){
 const art=wechsel==='schaft'?'schaft':'install'
 return {...nah(name,art,wechsel,null,null,hoehe,yaw,pitch,schwenk),montage81:wechsel}
}
const schale=montage('Gehäuse lösen und wieder einsetzen','gehaeuse',185,-1.28,.39,.46)
const lauf=montage('Laufaufnahme beim Wechsel','barrel',179,-1.74,.4,.62)
const klappen=montage('Scharnier und Schulterkappe','schaft',234,-1.25,1.08,-.55)
const schieben=montage('Schulterkappe auf den Holmen führen','schaft',174,-1.48,.22,.34)
export const ids81=Object.keys(gehaeuse)
export function titel81(id){
 const liste=[schale,proben81[id],kasten81[id]]
 if(laeufe(id).length>1)liste.push(lauf)
 for(const k of kitSchaefte(id,schaefte[id]??[])){
  if(klappbar(k))liste.push(einschiebbar(k)?schieben:klappen)
 }
 return [...new Set(liste.filter(Boolean).map(p=>p.name))]
}
export function zusatzproben81(g){
 if(g.akimbo)return []
 const probe=proben81[g.id],magazin=magazine75[g.id]
 const liste=[]
 if(probe&&(!magazin||g.magazine===magazin[0]))liste.push(probe)
 if(kasten81[g.id]&&g.magazine===magazine80[g.id][0])liste.push(kasten81[g.id])
 if(g.gehaeuse&&g.gehaeuse!=='none')liste.push(schale)
 if(typeof g.barrel==='string'&&g.barrel!=='standard')liste.push(lauf)
 if(klappbar(g.schaft))liste.push(einschiebbar(g.schaft)?schieben:klappen)
 return liste
}
