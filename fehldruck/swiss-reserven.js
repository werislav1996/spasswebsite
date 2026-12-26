// Interne Kartennummern. Der Raumname gehört zur dauerhaften ID des Fachs.
// Die Werkstatt liest die gleichen Daten wie die Karte, auch für Adlerauge.
import {rangVon} from './swiss-reihenfolge.js'
const lager=[
 [1,'Schichtgarderobe','c96',181.41,223.58,3],
 [2,'Personalkontrolle','mp9',-178.89,-24.84,2],
 [3,'Reifendienst','sks',2794.16,62.3,3],
 [4,'Gästezimmer','fmg9',1.58,9.84,0],
 [5,'Materialraum','sw500',-10.96,-62.34,2],
 [6,'Umkleide','ksg',2910.09,23.34,0],
 [7,'Messkanzel','svd',218.56,-92.84,2],
 [7,'Fensternische','g28',20.33,-1.16,0],
 [13,'Kartenraum West','sg550sn',-9.42,-1.66,0],
 [8,'Unterkunft','stgw57',-35.16,-85.46,1],
 [8,'Schichtzimmer','s18',67.19,-35.34,2],
 [9,'Bergrettung','k31',439.93,-31.16,0],
 [10,'Begleitgarage','pkm',79.58,176.84,0],
 [10,'Wetterhütte','m14ebr',-215.59,-137.66,0],
 [11,'Portierloge','xm25',-46.16,-12.31,1],
 [12,'Kulissen','g11',.8,9.59,0]
]
export const reserveschraenke=n=>lager.filter(([karte])=>karte===n).map(([,raum,id,x,z,r])=>[raum,id,x,z,r,'reserve'])
export const fundkarte=Object.fromEntries(lager.map(([n,,id])=>[id,n]))
export const fundstelle=Object.fromEntries(lager.map(([n,raum,id])=>[id,'SWISSMAN · Kapitel '+String(rangVon(n)).padStart(2,'0')+' · '+raum]))
