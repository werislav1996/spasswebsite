import {ansichten} from './ausfallstrassen.js'
import {bernViews} from './bernstrasse.js'
import {dorfViews} from './schwarzenbach.js'
import {luzernViews} from './luzernstrasse.js'
import {luzernOstViews} from './luzernost.js'
import {shops} from './shops.js'

// Diese Betriebe sitzen in den einzeln modellierten Gebäuden in station.js
// und fronts.js. Die übrigen Blickpunkte folgen direkt den Scheibenachsen.
const landmarks=[
 {address:'Bahnhofstrasse 44',name:'Frischpunkt',photo:true,view:[-339.2,-234.29,.043],pano:[47.1142798,7.8425918,336],
  ref:'https://www.frischpunkt.ch/frischpunkt-huttwil/',
  detail:'Glasecke, Wimpel und Kisten neben dem Reisezentrum nach Street View vom Juni 2023.',
  wall:[-348.04,-237.13,-346.57,-245.07]},
 {address:'Bahnhofstrasse 44',name:'Reisezentrum BLS',pano:[47.1142798,7.8425918,330],wall:[-349.46,-229.42,-348.04,-237.13],photo:true},
 {address:'Marktgasse 2',name:'Stadthaus · Da Luca',wall:[133.49,-170.92,128.19,-156.41],photo:true},
 {address:'Marktgasse 3',name:'Bibliothek',wall:[129.77,-187.64,154.46,-178.79],from:.59,photo:true},
 {address:'Marktgasse 5',name:'Guter Hirte · Hirtestube',wall:[154.46,-178.79,176.21,-170.99],photo:true}
]
// Die Auswahl zeigt Fassaden aus unterschiedlichen Jahren. Ältere
// Geschäftsbezeichnungen nicht als aktuelle Filialen ausweisen.
const historical=new Set([1441602,9017436,502116807,1441604,1441549,1441552,1441554,1441577])
// Eine Innenaufnahme belegt die Einrichtung, aber nicht die Fassadenmasse.
export function beleg(shop){
 if(shop.historical||historical.has(shop.id))return 'Historisch'
 if(shop.photo)return 'Mit Bildbeleg'
 return shop.interior?'Innenfoto':'Angenähert'
}
const streets=['Bahnhofstrasse','Marktgasse','Brunnenplatz','Bernstrasse','Luzernstrasse','Langenthalstrasse','Eriswilstrasse']
const index=shop=>streets.indexOf(shop.address.split(' ')[0])
const number=shop=>parseInt(shop.address.split(' ')[1],10)
export const visits=[...landmarks,...shops,...bernViews,...dorfViews,...luzernViews,...luzernOstViews,...ansichten].sort((a,b)=>
 index(a)-index(b)||(index(a)===0?-1:1)*(number(a)-number(b)))

function axis(shop){
 const {wall:[x,z,X,Z],from=0,to=1}=shop
 const len=Math.hypot(X-x,Z-z),mid=(from+to)*.5
 return {x:x+mid*(X-x),z:z+mid*(Z-z),dx:(X-x)/len,dz:(Z-z)/len,width:len*(to-from)}
}

// Mehrere Kamerapositionen testen, damit Mauern, Autos und Stützen
// weder den Standort noch den Blick zur Mitte der Front versperren.
export function approach(shop,ground,portrait=false){
 const {x,z,dx,dz,width}=axis(shop)
 // Im Querformat auch die Vorzone und die Nachbarhäuser zeigen.
 // Hochformat und versperrte Standorte verwenden die freie Sichtlinie.
 if(shop.view&&!portrait){
   const [X,Z,pitch]=shop.view
   if(ground.valid(X,Z))return {x:X,z:Z,yaw:Math.atan2(x-X,Z-z),pitch}
 }
 const distance=Math.min(portrait?10:8.8,Math.max(4.5,width*(portrait?.9:.627)))
 let fallback
 for(const scale of [1,.85,.72,1.2,.59,.46,.34]){
   for(const shift of [0,.18,-.18,.35,-.35,.61,-.61,.85,-.85]){
     const v=distance*scale,u=v*shift
     const a=dx*u-dz*v,b=dz*u+dx*v
     if(!ground.valid(x+a,z+b))continue
     const site={x:x+a,z:z+b,yaw:Math.atan2(-a,b),pitch:Math.atan2(.51,v)}
     fallback??=site
     let free=true
     for(let k=v-.22;k>1.4;k-=.21){
       if(ground.occupied(x+a*k/v,z+b*k/v,.08)){free=false;break}
     }
     if(free)return site
   }
 }
 return fallback
}

// Näherung von LV95 auf WGS84 für den kurzen Rundgang (lokale Ableitungen
// von EPSG:2056 am Kartenursprung). Nur die Adresse des Links wird berechnet.
// Erst der Klick öffnet Google Maps. Es wird kein Panorama im Spiel geladen.
export function streetView(shop){
 const {x,z,dx,dz}=axis(shop)
 const east=x-dz*8.35,south=z+dx*8.35
 // Ein seitlicher Vergleichsstandort trifft auch den zurückgesetzten
 // Eingang. Die Wandnormale bei Vorplätzen zeigt oft auf Privatgrund.
 const [lat,lon,heading]=shop.pano??[
   47.112270422-.00000004675*east-.00000899476*south,
   7.847077434+.00001317550*east-.00000006848*south,
   (Math.atan2(dz,dx)*180/Math.PI+.298+360)%360
 ]
 return 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+
   lat.toFixed(7)+'%2C'+lon.toFixed(7)+'&heading='+heading.toFixed(1)+'&pitch=0&fov='+(shop.pano?94:76)
}

export function shopWalk(controls,floor,go,showFront){
 const select=controls.querySelector('select')
 const note=controls.querySelector('output'),link=controls.querySelector('a')
 let group
 for(const [i,shop] of visits.entries()){
   const street=streets[index(shop)]
   if(group?.label!==street){
     group=document.createElement('optgroup')
     group.label=street
     select.append(group)
   }
   const side=visits.slice(0,i).some(x=>x.id===shop.id&&x.name===shop.name&&x.address===shop.address)
   const title=shop.address+' · '+(shop.name||'Neutrale Front')+(side?' · Seite':'')
   group.append(new Option(title,String(i)))
 }
 const current=()=>visits[select.selectedIndex]
 function update(){
   const shop=current()
   link.href=streetView(shop)
   note.textContent=beleg(shop)
   const description=shop.detail??(note.textContent==='Historisch'?
     'Frühere Bezeichnung oder Ansicht, aktuelle Nutzung offen':
     shop.photo?'Einzelne Details nach Orts- oder Geschäftsfotos, Masse geschätzt':
     'Aufteilung der Front anhand der Gebäude- und Adressdaten geschätzt')
   note.title=description
   note.setAttribute('aria-label',note.textContent+' · '+description)
 }
 function visit(){
   const shop=current(),spot=approach(shop,floor,innerWidth<innerHeight)
   // An der Bernstrasse 38 liegt die Kamera nahe beim Ziel Siedlung.
   // Beim Sprung gilt wie bei Hausbesuchen die gewählte Adresse.
   if(spot)go(spot.x,spot.z,spot,shop.address)
   else note.textContent='Weg versperrt'
 }
 select.onchange=()=>{
   update()
   showFront(axis(current()),current().address.toUpperCase(),visit)
 }
 controls.querySelector('button').onclick=visit
 update()
}
