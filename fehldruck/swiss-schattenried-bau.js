import {flugfeldBau} from './swiss-schattenried-feld.js'
// Die Ortsflächen sind Teile des vorhandenen Bodenindex. Sie ergänzen die
// Wege, erzeugen aber weder Abkürzungen im Dienstplan noch neue Wegziele.
function flaechen(m){
 // Der Büro-Rundgang und der Vorfeldbelag werden erst nach entwurf()
 // angefügt. Ihre Fundamente jetzt schon im Hof aussparen.
 const belegt=[...m.decks.filter(q=>!q[4]),[91.5,116.5,-49.5,-32.5],
  [150,172,-47.5,-34.5],[-54,-14,88,121],[11,42,131,169],
  [-208.5,-203.5,-64,-50]]
 const flur=m.schattenriedFelder=[]
 m.podeste??=[]
 function feld(name,l,r,t,b,phase,mat,farbe,stil){
  let teile=[[l,r,t,b]]
  // Platten exakt an Hallenschwellen und Bestandsflächen teilen.
  for(const [x,X,z,Z] of belegt)teile=teile.flatMap(([a,c,d,e])=>{
   if(x>=c||X<=a||z>=e||Z<=d)return [[a,c,d,e]]
   const u=Math.max(a,x),v=Math.min(c,X)
   return [[a,u,d,e],[v,c,d,e],[u,v,d,z],[u,v,Z,e]].filter(([i,j,k,h])=>j-i>.001&&h-k>.001)
  })
  for(const [a,c,d,e] of teile){
   const q={name,x:(a+c)/2,y:0,z:(d+e)/2,w:c-a,d:e-d,phase,mat,farbe,stil,ortsbelag:true}
   m.podeste.push(q);flur.push(q)
   belegt.push([a,c,d,e])
  }
 }
 const matte=(name,l,r,t,b)=>feld(name,l,r,t,b,1,'wet',0x435748,23)
 const hof=(name,l,r,t,b,ph)=>feld(name,l,r,t,b,ph,'concrete',0x626d71,5)
 hof('Westzufahrt',-225,-168.5,-35,-18,1)
 matte('Waldsaum',-234,-192,-139,-125)
 matte('Waldsaum',-234,-101.5,-125,-97)
 matte('Wehrmatte',-234,-176,-97,-36)
 matte('Feldrain',-251,-192,-36,-13)
 matte('Zaunmatte',-176,-120,-97,-50.5)
 // Zwischen Torplatz und Drahtzaun reicht die Wiese bis zur Ostflucht von H1.
 matte('Zaunmatte',-120,-101.5,-97,-56)
 hof('Torplatz',-173,-96,-56,2,2)
 hof('Werkhof',-101.5,-36,-41,4,2)
 hof('Leitstandsockel',-45,51,-30,13,3)
 hof('Querung',-88,48,4,45,4)
 // Ein zusammenhängendes Vorfeld bis zur Ausweichspur. Die Abgrenzung
 // zur Piste liefern die Haltelinien und die Rinne am südlichen Rand.
 feld('Rollweg',-138,315,49,71,4,'concrete',0x4e595e,4)
 hof('Betriebsstrasse',-102,53,44,80,4)
 hof('Transportzufahrt',11,42,80,136,5)
 hof('Querung West',-103,-88,2,49,4)
 hof('Querung Ost',48,51,13,49,4)
 for(const [l,r] of [[-101.5,-74.5],[-59.5,-51]]){
  m.podeste.push({name:'Dienstweg H1',x:(l+r)/2,z:-14.94,y:.14,w:r-l,d:3.12,
   phase:2,mat:'concrete',ortsbelag:true,farbe:0xa6a49a,stil:5})
 }
 hof('Vorfeldrand',-101,-4,80,123,4)
 hof('Hallenplatz',51,175,-22,17,6)
 hof('Bürohof',87,175,-53,-20,6)
 hof('Hofgasse',148,175,17,111,6)
 hof('Ausfahrt',145,249,111,136,6)
 hof('Frachtwest',-202,-5,122,201,4)
 hof('Servicezufahrt',-134,-4,81,124,4)
 hof('Frachtost',26,218,-152,-22,5)
 hof('Nordtor',175,222,-22,112,5)
 hof('Talzufahrt',218,243,-158,-122,5)
 hof('Helivorfeld',243,307,-197,-151,5)
 hof('Betriebshof',136,252,136,205.5,5)
 // Die Zuschnitte laufen zuletzt, damit Torplatz, Rollweg und die
 // Fundamente ihren Belag behalten. Am Rolltor bis zum Drahtzaun
 // durchziehen, einschliesslich der schmalen Fuge bei z=-36 bis -35.
 matte('Wehrmatte',-192,-168.5,-50.5,-35)
 matte('Feldrain',-251,-220,-13,20)
 matte('Feldrain',-220,-173,-18,81)
 matte('Vorfeldwiese',-173,-101,2,81)
 // Rücksprung an der geschlossenen Frachtfassade. Der Anschluss an
 // die Servicezufahrt und das südliche Pistenband bleiben offen.
 m.wiesenrand=[[-192,-125,-192,-139,0],[-192,-139,-234,-139,0],
  [-234,-139,-234,-36,0],[-234,-36,-251,-36,0],
  [-251,-36,-251,20,0],[-251,20,-220,20,0],[-220,20,-220,81,0],
  [-220,81,-134,81,0]]
}

function treppen(m){
 // Gerade Läufe zwischen ebenen Absätzen. Die Wegenden liegen an deren
 // Kante, während die Anschlüsse des Routengraphen in der Mitte bleiben.
 const lauf=(von,bis,anfang,ende)=>{
  const e=m.ways.find(q=>q.a===m.nodes[von]&&q.b===m.nodes[bis])
  const {a,b,w}=e,waagrecht=a.z===b.z,achse=waagrecht?'x':'z'
  e.a={...a,[achse]:anfang};e.b={...b,[achse]:ende}
  e.nurWeg=true // stairwork zeichnet dieselben Stufen und Holme wie collisionMap.
  m.ramps.push(waagrecht?[anfang,ende,a.z-w/2,a.z+w/2,'x',a.y,b.y]:
   [a.x-w/2,a.x+w/2,anfang,ende,'z',a.y,b.y])
 }
 m.podeste.push({name:'Podest West',x:-40,z:-13,y:4,w:3.4,d:3.4,phase:2,mat:'metal',klang:'stairs'})
 lauf('Werkstiege','Podest West',-25.3,-14.7)
 lauf('Podest West','Wendeltreppe',-38.3,-12)
 lauf('Treppenhaus','Vorfeldtreppe',12,36)
 m.rails.push([-41.7,-14.7,-41.7,-11.3,4],[-41.7,-11.3,-38.3,-11.3,4])
}

export function schattenriedBau(m,solid){
 flaechen(m)
 treppen(m)
 flugfeldBau(m,solid)
 const bau=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>
  solid('sbau',x,y,z,w,h,d,mat,{bau:true,id,farbe,stil})
 // Zwischen dem ebenerdigen Hof und der Unterkante der ersten Stufen
 // stützen Wangen den Lauf bis zur freien Kopfhöhe. Ihre Oberkante
 // bleibt auch bergab unter dem kleinsten erreichbaren Tritt.
 for(const i of [-1,1])for(let j=0;j<5;j++){
  const h=.38*(j+1)-.13
  bau('Westwange',-40+i*1.64,h/2,-24.3+j*1.05,.12,h,1.05,0x465560)
  bau('Ostwange',34.9-j*1.2,h/2,-3+i*1.94,1.2,h,.12,0x465560)
 }
 // Der tragende Sockel folgt den acht Grundrissen. Einschliesslich
 // Vorsprüngen, ohne unsichtbare Durchfahrt unter den Fenstern.
 for(const r of m.rooms.filter(q=>q.code&&q.y===8))
  bau('Betonkern '+r.name,r.x,3.88,r.z,r.w-.035,7.76,r.d-.035,0x435865,17,'concrete')
 for(const [x,z,y] of [[-40,-13,4],[-25,-13,6],[24,-3,4]]){
  const h=y-.31
  for(const i of [-1,1])bau('Treppenwange',x,h/2,z+i*1.29,.28,h,.28,0x465560)
  bau('Querjoch',x,h-.01,z,.4,.21,3.15,0x657783)
 }
 // Das durchlässige Drahtfeld hält Körper an den Holmen auf. Freie
 // Sichtstrahlen zwischen den Holmen bleiben im Gegensatz zu Beton frei.
 // Abschnitte und Feldzahl für Holme und Maschendraht. Die Öffnung
 // am Zaunweg bleibt frei, der äussere Zaun läuft bis zur Baumgruppe.
 m.zaunfelder=[
  [-198,-103,-198,-40,12,false],[-198,-40,-168.5,-40,6],
  [-198,-103,-139,-103,12],[-131,-103,-101.5,-103,6],
  [-101.5,-103,-101.5,-50.5,10],[-101.5,-125,-101.5,-103,4],
  [-192,-125,-101.5,-125,18]
 ]
 for(const [x,z,X,Z] of m.zaunfelder){
  for(const h of [.38,1.14,1.97,2.29])
   bau('Zaunholm', (x+X)/2,h,(z+Z)/2,Math.abs(X-x)+.047,.052,Math.abs(Z-z)+.047,0x45565a)
 }
 // Die Rinne läuft unter dem erhöhten Steg weiter. Die Stützmauern
 // tragen beide Treppen, der lichte Querschnitt dazwischen bleibt offen.
 m.podeste.push({name:'Wehrsteg',x:-206,z:-57,y:1.08,w:5,d:6.2,phase:1,
  mat:'metal',ortsbelag:true,farbe:0x526571,stil:7})
 for(const x of [-208.5,-203.5])m.rails.push([x,-60.1,x,-53.9,1.08])
 for(const i of [-1,1])bau('Stegwiderlager',-206,.385,-57+i*2.72,5,.93,.76,0x818989,17,'concrete')
 // Das Vordach ist auch für Sichtstrahlen aus dem AC-130 eine Deckung.
 // Die Nord-Süd-Zufahrt der Bodencrew endet vor der Galeriekante.
 for(const [x,z,w,d,h] of [[133.25,-41,33.5,7,5.03],[104,-25.5,7,14,5.03],[117,-21.6,19,6.2,5.03]]){
  bau('Plangalerie',x,h,z,w,.28,d,0x435967)
  m.schutz??=[];m.schutz.push({x,y:h/2,z,w,d,h,klang:'atrium'})
 }
 for(const [x,z] of [[119,-44.24],[119,-37.76],[147.5,-44.24],[147.5,-37.76],[100.79,-25],[107.21,-25],[126.13,-24.35]])
  bau('Galeriebinder',x,2.445,z,.28,4.89,.28,0x3f5362)
 for(const x of [111,121])bau('Annahmebord',x,.43,-22.13,5.4,.86,2.51,0x797c7b,17,'concrete')
 // Die zusammenhängende Rückwand schützt die Planausgabe vor Wind.
 bau('Planrückwand',133.25,1.52,-44.36,33.5,3.04,.13,0x485963)
 // Stämme innerhalb der neu zugänglichen Wiese stammen aus ortsbau.
 for(const [x,z] of [[-233,-98],[-228,-94],[-231,-84],[-223,-79],[-222,-68],[-227,-62],
  [-202,-129],[-193,-124],[-190,-102],[-194,-97],[-186,-87],[-195,-78],[-192,-69],[-186,-66]])
  solid('sbau',x,1.65,z,.5,3.3,.5,'wood',{bau:true,modell:true,id:'Fichtenstamm'})
 for(const [x,z] of [[140,-8.1],[168,-8.1],[199,128.23],[234,128.23]])
  solid('sbau',x,3.67,z,.15,7.36,.15,'metal',{id:'Hofleuchte',bau:true,modell:true})
 // Die freien Korridore enden an den bestehenden Toren, nicht an neuen Zielen.
 for(const x of [-168.5,-101.5])for(const z of [-41,-14])
  bau('H1 Binderfuss',x+(x<-150?.22:-.22),5.72,z,.44,11.44,.46,0x476474)
 for(const [id,x,z,w,d,h,farbe] of [
  ['Prüfbank',-144.5,-46.7,7.2,1.06,.93,0x355968],
  ['Messschrank',-128.6,-46.7,1.45,1.02,2.22,0x486978],
  ['Rangierwagen',-162,-11,3.04,1.44,.67,0x46667a],
  ['Wartungstreppe',-157,-10.4,3.7,1.24,1.55,0x577079],
  ['Schlepper',-105.5,-41,3.62,2.14,1.14,0xd69d38],
  ['Packtisch',111,-15.8,5.25,1.22,.91,0x765940],
  ['Rollcontainer',123,-12.1,2.5,1.13,1.58,0x48606c]
 ])bau(id,x,h/2,z,w,h,d,farbe)
 // Offene Bordwand über der niedrigen Ladefläche. Der Griff schützt
 // alle vier Ecken auch beim Landen mit seitlichem Schwung.
 for(const i of [-1,1]){
  bau('Rangiergriff',-162+i*1.484,.87,-11,.072,.4,1.44,0xeab54e)
  bau('Bordwand',-162,.84,-11+i*.684,2.9,.34,.072,0x476782)
 }
 // Die kurze, offene Betriebszufahrt des S 18 bleibt mittig frei.
 for(const i of [-1,1])bau('Garagenwange',91+i*8.74,2.7,198.5,.46,5.4,11.7,0x626c71,17,'concrete')
 solid('sroof',91,5.5,198.5,17.96,.24,11.7,'metal')
 bau('Garagenabschluss',91,2.7,204.15,17.9,5.4,.4,0x354957)
}
