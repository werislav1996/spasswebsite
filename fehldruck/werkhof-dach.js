// Kauf, Vorschau, Spielstand und Schuss verwenden dieselben sechs Anker.
// Die zusätzliche Höhe der späteren Kommandodecks ändert diese Plätze nicht.
import {hqHoehe} from './werkhof-haus82.js'

export const sockel=[
 ['NW','Nordwest',-11,-1],['N','Nord',2,-1],['NO','Nordost',11,-1],
 ['SW','Südwest',-11,15],['S','Süd',1,17],['SO','Südost',11,15]
].map(([id,name,x,z])=>({id,name,x,z,y:hqHoehe,yaw:z<1?0:Math.PI}))
export const dachplatz=p=>p&&sockel.find(q=>q.y===p.y&&q.x===p.x&&q.z===p.z)
export const dachlimit=4
export const muendung=b=>({x:b.x,y:b.y+1.56,z:b.z})
export const senkung=-1.56

function turm(name,zeichen,preis,ab,radius,hand,vorrat,takt,schaden,ton,info,einheit='Schuss'){
 return {name,zeichen,preis,ab,radius,hand,vorrat,takt,schaden,ton,einheit,strom:true,dach:true,
  info:radius+' m AUTO · '+hand+' m von Hand · '+info}
}
export const dachtypen={
 tacker:turm('Tacker','T1',750,1,24,38,120,.16,46,'hofMG','MG gegen Saboteure. Von Hand schneller und stärker.'),
 aktenwolf:turm('Aktenwolf','A2',950,1,21,29,32,.8,23,'hofSchrot85','Neun Schrote pro Schuss. Von Hand halbe Streuung.','Patronen'),
 durchschlag:turm('Durchschlag','D3',1950,2,65,105,24,1.65,310,'hofPraezision85','Präzisionskanone gegen Panzer. Dreifachzoom, 0,6 s halten und loslassen für doppelten Schaden.'),
 kleister:turm('Kleisterwerfer','K4',2400,2,32,48,18,2,95,'hofGranate','Bremst Gruppen für 3 s. Von Hand bleibt eine Pfütze mit 6 m Radius.','Kapseln'),
 rotation:turm('Rotationspresse','R5',3200,3,38,55,450,.06,54,'hofMinigun85','Minigun mit Kühlpause nach 36 Schuss. Von Hand sofort schussbereit, 60 Schuss pro Serie.'),
 kurzschluss:turm('Kurzschluss','K6',4400,4,32,45,35,1.2,100,'hofZaun','Kettenblitz auf vier Gegner, von Hand auf sechs. Bis 5 m je Sprung.','Impulse'),
 feierabend:turm('Feierabend','F7',6500,5,60,90,20,2.2,480,'hofKanone86','Doppelkanone ab 8 m mit 4,5 m Splitterwirkung. Von Hand zwei Granaten pro Salve.','Granaten')
}
export const amDach=b=>!!b&&Object.hasOwn(dachtypen,b.art)
