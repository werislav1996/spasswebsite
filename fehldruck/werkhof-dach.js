import {hqHoehe} from './werkhof-haus82.js'

// Die ersten sechs IDs bleiben in alten Einsätzen und Bauplänen erhalten.
// Ein alter Sockel bleibt am bezahlten Ort, blockiert aber seinen Nachfolger.
const alt=[[-11,-1],[2,-1],[11,-1],[-11,15],[1,17],[11,15]]
export const sockel=[
 ['NW','Nordwest',-12,-1],['N','Nord',2,-3],['NO','Nordost',12,-1],
 ['SW','Südwest',-12,15],['S','Süd',1,17],['SO','Südost',12,15],
 ['W1','West 1',-12,3],['W2','West 2',-12,9],['W3','West 3',-12,12],
 ['O1','Ost 1',12,3],['O2','Ost 2',12,9],['O3','Ost 3',12,12]
].map(([id,name,x,z])=>({id,name,x,z,y:hqHoehe,yaw:z<1?0:z>14?Math.PI:Math.sign(x)*Math.PI/2}))
export const dachplatz=p=>p?.y===hqHoehe?sockel.find((q,i)=>q.x===p.x&&q.z===p.z||
 p.art&&alt[i]?.[0]===p.x&&alt[i]?.[1]===p.z):undefined
export const dachlimit=sockel.length
export const muendung=b=>({x:b.x,y:b.y+1.56,z:b.z})
export const senkung=-Math.PI/2+.001

// Schlüssel und Freigaben bleiben für bestehende Käufe erhalten.
// Handbetrieb deckt die ganze Karte ab. Radius ist die automatische Erfassung.
function turm(name,zeichen,preis,ab,radius,vorrat,takt,schaden,ton,info,einheit='Schuss',splitter=0){
 return {name,zeichen,preis,ab,radius,hand:450,vorrat,takt,schaden,ton,einheit,splitter,strom:true,dach:true,info}
}
export const dachtypen={
 tacker:turm('M240B CROWS','M24',750,1,75,120,.16,46,'hofMG','Universal-MG · Im Handbetrieb schneller und stärker.'),
 aktenwolf:turm('M2 Browning .50','M2',950,1,100,120,.22,106,'hofMG','Schweres MG · Hoher Einzelschaden gegen gepanzerte Gegner.'),
 durchschlag:turm('M242 Bushmaster','M25',1950,2,145,60,.55,310,'hofPraezision85','25-mm-Maschinenkanone · Präzises Dauerfeuer gegen Fahrzeuge.'),
 kleister:turm('Mk 19 Mod 3','MK',2400,2,90,32,.74,168,'hofGranate','Granatwerfer · Splitterwirkung gegen Gruppen.','Granaten',5.5),
 rotation:turm('M134D Minigun','M13',3200,3,110,450,.06,54,'hofMinigun85','Sechs rotierende Läufe · Nach langen Salven kurze Kühlpause.'),
 kurzschluss:turm('BGM-71 TOW','TOW',4400,4,180,35,2.1,790,'hofGranate','Lenkflugkörper · Verfolgt markierte Ziele, bevorzugt Fahrzeuge.','Raketen',4),
 feierabend:turm('ZU-23-2','ZU',6500,5,155,120,.25,248,'hofKanone86','23-mm-Zwillingskanone · Wechselnde Läufe und Splitterwirkung.','Granaten',3.5)
}
export const amDach=b=>!!b&&Object.hasOwn(dachtypen,b.art)
