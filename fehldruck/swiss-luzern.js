// Die Stadt liegt auf 4 m, die Anlegestellen eine halbe Stufe über dem Wasser.
// Ohne eigene Raum-IDs bleiben die neuen Flächen Teil der bisherigen Abschnitte.
import {stadtPlan,stadtGrund} from './swiss-luzern-stadt.js'

export function uferplan(m,{P,W,L,N}){
 const bruecken=[],gitter=[],treppen=[]
 const punkt=(name,x,z,phase=3,y=4)=>P(name,x,z,y,phase)
 const feld=(a,b,breite,art='walk')=>W(a,b,breite,art)
 const treppe=(a,b,w)=>treppen.push(feld(a,b,w,'stairs'))
 const querung=(typ,breite,...punkte)=>{
  const teile=[]
  for(let j=1;j<punkte.length;j++)teile.push(feld(punkte[j-1],punkte[j],breite,'bridge'))
  // Der Versatz längs der Achse ist an beiden Seiten des Stosses
  // entgegengesetzt. Auch das Geländer trifft so exakt auf die Gehrung.
  for(let j=0;j<teile.length;j++){
   const winkel=({a,b})=>Math.atan2(b.x-a.x,b.z-a.z),A=winkel(teile[j])
   teile[j].anlauf=j?Math.tan((A-winkel(teile[j-1]))/2):0
   teile[j].auslauf=j+1<teile.length?Math.tan((A-winkel(teile[j+1]))/2):0
  }
  bruecken.push({typ,breite,punkte,teile})
 }
 const weg=(namen,w=5)=>L(namen,w,'walk')
 stadtPlan(m)
 N.Bootssteg.mat=N.Anleger.mat='wood'
 N.Bootssteg.klang='dock'
 N.Gewölbe.klang='tube'
 N.Seehangar.portal=4.8
 // Kurze, ebene Podeste trennen die oberen Flächen von der eigentlichen Stiege.
 punkt('Treppenfuss',-222,-109,1,0)
 punkt('Kaiabsatz',-204,-109,1)
 weg('Anleger|Treppenfuss',5)
 treppe('Treppenfuss','Kaiabsatz',5)
 weg('Kaiabsatz|Flussufer',5)
 punkt('Unter der Egg',-159,-96,1)
 punkt('Rathausbogen',-143,-95,1)
 punkt('Laubentreppe',-145,-90,1)
 punkt('Waschplatz',-160,-90,1,0)
 weg('Arkaden|Unter der Egg|Rathausbogen|Laubentreppe',3.5)
 treppe('Laubentreppe','Waschplatz',3.5)
 // Vom oberen Hallentor führt nur die letzte Treppe ins Freie am Tiefkai.
 punkt('Ladekante',38,-145)
 punkt('Kühlkai',38,-119,3,0)
 punkt('Fischlände',38,-42,3,0)
 punkt('Marktaufgang',33,-42,3,0)
 punkt('Platzkante',24,-42)
 punkt('Bogengang',38,-26,3,0)
 punkt('Reusspfeiler',-6,-26,3,0)
 weg('Fischlände|Bogengang|Reusspfeiler',4)
 weg('Laderampe|Ladekante',7)
 treppe('Ladekante','Kühlkai',7)
 weg('Kühlkai|Ufergang|Fischlände',7)
 weg('Fischlände|Marktaufgang',7)
 treppe('Marktaufgang','Platzkante',7)
 weg('Platzkante|Kopfsteinplatz',7)
 const nord=punkt('Widerlager Nord',7,-30),sued=punkt('Widerlager Süd',7,-3.5,4)
 feld('Kopfsteinplatz',nord,8)
 querung('Reussbrücke',8,nord,sued)
 feld(sued,'Marktstiege',8)
 // Die Anschlüsse folgen den Hausrückseiten. Keine Verbindung durch den Abschlepphof.
 const holz=[punkt('Kapellplatz',-191,-37,2),punkt('Kapellknick',-173,-14,2),punkt('Kapellkai',-136,0,3)]
 for(const q of holz){q.mat='wood';q.klang='dock'}
 querung('Kapellbrücke',5.4,...holz)
 punkt('Mühlenquai',-181,-46,2)
 punkt('Brückentor',-191,-42,2)
 punkt('Reussgasse',-76,-31)
 const steg=[punkt('Rathaus Nord',-76,-22),punkt('Rathaus Süd',-76,0)]
 querung('Rathaussteg',4.2,...steg)
 punkt('Schwanenquai',-136,2.5)
 punkt('Theaterplatz',-76,2.5)
 punkt('Theaterquai',-18,2.5,4)
 punkt('Schleppgasse',-18,16,4)
 weg('Flussufer|Mühlenquai|Brückentor|Kapellplatz')
 weg('Mühlenquai|Bäckergasse')
 weg('Backhof|Reussgasse|Rathaus Nord',4)
 weg('Reussgasse|Kleinmarkt',4)
 weg('Kapellkai|Schwanenquai|Theaterplatz|Theaterquai|Schleppgasse|Brückenkopf',4)
 weg('Rathaus Süd|Theaterplatz',4)
 // Den Flussabschluss nur als Schallort führen, ohne Navigationskante.
 N.Reusswehr={x:55,y:0,z:-13}
 punkt('Zollstufe',40.5,54,5,0)
 treppe('Kaistiege','Zollstufe',5)
 weg('Zollstufe|Schiffskai',6)
 punkt('Seeterrasse',41,131,5,0)
 punkt('Werftquai',105,131,5,0)
 punkt('Werfttor',130,131,6)
 weg('Schiffskai|Seeterrasse|Werftquai',8)
 treppe('Werftquai','Werfttor',8)
 weg('Werfttor|Hangarrampe',8)
 m.luzern={bruecken,treppen,gitter,ufer}
}

function ufer(m,feld,bau,kaffee){
 stadtGrund(m,bau,kaffee)
 const {gitter,bruecken,treppen}=m.luzern
 function platz(name,l,r,t,b,phase,y=4,farbe=0x9e9381){
  const steg=name==='Anleger'
  feld(name,l,r,t,b,y,phase,farbe,steg?19:22)
  if(steg)m.trottoirs.at(-1).mat='wood'
 }
 // Die Mauer am Bootssteg ist unter der Stiege zurückgesetzt.
 platz('Anleger',-233,-222,-113,-105,1,0,0x876744)
 platz('Kaiabsatz',-204,-184.5,-158,-92,1)
 platz('Unter der Egg',-184.5,-139,-100.5,-92,1)
 platz('Laubentreppe',-145,-139,-92,-87.8,1)
 platz('Waschplatz',-169,-160,-92,-87.8,1,0)
 platz('Rathausgasse',-143.5,-122.5,-107,-92,1)
 platz('Busrondell',-184.5,-150,-157,-117.5,1)
 platz('Mühlenquai',-202,-180,-92,-37,1)
 platz('Kapellplatz',-180,-169.5,-65,-37,2)
 platz('Backstube',-180,-132,-70,-53,1)
 platz('Backhof',-131,-98,-78,-28,2)
 platz('Bäckertor',-132,-122.5,-79,-32,2)
 platz('Konditoreigasse',-98,-40,-78,-53,2)
 platz('Reussgasse',-99,-61,-53,-22,3)
 platz('Kleinmarkt',-61,-10,-53,-33,3)
 platz('Kornspeicher',-19,-10,-33,-30,3)
 platz('Markthof',-108,-49.5,-161,-146,2)
 platz('Laubengang',-107,-94,-146,-110,2)
 platz('Lieferhof',1.5,28,-160,-145,3)
 platz('Laderampe',28,43,-160,-145,3)
 platz('Ufergang',33,43,-119,-24,3,0)
 platz('Bogengang',-8,33,-28,-24,3,0)
 platz('Rangierfeld',-82.5,0,19,35,4)
 platz('Schleppgasse',-25,0,0,19,4)
 platz('Theaterquai',-109,-25,0,4.35,3)
 platz('Schwanenquai',-149,-109,0,21,3)
 platz('Brückenkopf',-5,49,-3.5,33,4)
 platz('Zollweg',49,70.5,4,28,5)
 platz('Perrondach',80,100,28,107,5)
 platz('Kioskvorplatz',100,106,64,80,5)
 platz('Schiffskai',36,46,54,135,5,0)
 platz('Werftquai',46,105,127,135,5,0)
 platz('Promenade',71,163.5,107,125,6)
 platz('Hangarrampe',130,163.5,125,137,6)
 // Jede Linie ist zugleich das Mass für den sichtbaren Handlauf und für die
 // schmalen achsenparallelen Kollisionsstücke der gemeinsamen Raumabfrage.
 function rand(x,z,X,Z,y=4,Y=y,art='kai'){
  const dx=X-x,dz=Z-z,dy=Y-y,L=Math.hypot(dx,dz)
  const n=Math.ceil(Math.max(Math.abs(dy)/.19,dx&&dz?Math.min(Math.abs(dx),Math.abs(dz))/.28:1))
  gitter.push({x,z,X,Z,y,Y,L,art})
  for(let i=0;i<n;i++){
   const u=(i+.5)/n
   m.solids.push({kind:'sbau',bau:true,modell:'luzern',id:'Brüstung '+art,mat:art==='holz'?'wood':'metal',
    x:x+dx*u,y:y+dy*u+.51,z:z+dz*u,w:Math.abs(dx)/n+.113,h:1.04,d:Math.abs(dz)/n+.113})
  }
 }
 const kante=(z,...paare)=>{for(const [a,b] of paare)rand(a,z,b,z)}
 kante(-37,[-202,-194.6],[-187.4,-169.6])
 kante(-22,[-99,-78.2],[-73.8,-61])
 kante(0,[-149,-142.9],[-129.1,-78.2],[-73.8,-5])
 rand(-5,-3.5,-5,0)
 kante(-3.5,[-5,2.9],[11.1,49])
 kante(33,[0,37.7],[43.3,49])
 kante(35,[-82.5,0])
 kante(-92,[-180,-145])
 kante(4, [49,70.5])
 kante(28,[49,80])
 kante(4.35,[-109,-75])
 kante(21,[-149,-109])
 kante(19,[-82.5,-25])
 kante(137,[130,163.5])
 rand(130,125,130,126.97)
 rand(130,135.03,130,137)
 rand(43,-160,43,-145)
 rand(-82.5,19,-82.5,35)
 rand(28,-145,34.45,-145)
 rand(41.55,-145,43,-145)
 rand(24,-54,24,-45.6)
 rand(24,-38.4,24,-30)
 rand(-10,-30.35,-10,-33)
 for(const [x,z,Z] of [[-204,-158,-111.6],[-204,-106.4,-92],[-202,-92,-37],[-149,0,21],[-169.5,-38.8,-37],[-99,-28,-22],[-61,-33,-22],[-25,4.35,19],[49,-3.5,4],[49,28,33],[80,28,107],[100,28,63.9],[100,80,107],[71,107,125]])rand(x,z,x,Z)
 for(const [x,X,z] of [[71,80,107],[100,129.5,107],[71,130,125]])rand(x,z,X,z)
 for(const [x,z,X,Z] of [[-169,-87.8,-145,-87.8],[43,-119,43,-24],[33,-119,33,-45.6],[33,-38.4,33,-28],[33,-28,-8,-28],[-8,-28,-8,-24],[-8,-24,43,-24],[36,54,36,135],[46,54,46,127],[36,135,105,135],[46,127,105,127]])rand(x,z,X,Z,0)
 for(const [x,z,X,Z] of [[-241,-130.5,-241,-109.5],[-241,-130.5,-231,-130.5],[-231,-130.5,-231,-114],[-241,-109.5,-234,-109.5],[-233,-105,-222,-105],[-230.8,-113,-222,-113]])rand(x,z,X,Z,0,0,'steg')
 for(const {teile,typ} of bruecken)for(const e of teile)seiten(e,typ==='Kapellbrücke'?'holz':'brücke')
 for(const e of treppen)seiten(e,'treppe')
 function seiten({a,b,w,anlauf=0,auslauf=0},art){
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
  for(const j of [-1,1]){
   const u=j*(w/2-.065)/L
   rand(a.x+u*(dz+dx*anlauf),a.z+u*(-dx+dz*anlauf),
    b.x+u*(dz+dx*auslauf),b.z+u*(-dx+dz*auslauf),a.y,b.y,art)
  }
 }
 // Südfassaden am Theaterquai und Torwangen. Die neun Meter Fahrbahn bleiben frei.
 for(const [x,z,w,d,h] of [[-97,13.39,14,9.73,11],[-82,11.39,14,9.73,10],[-65,9.67,18.8,9.73,12],[-48,9.23,14,9.73,10],[-35,9.39,11,9.73,11],[-.5,21.28,2.3,1.72,6],[-.5,32.72,2.3,1.72,6]]){
  m.solids.push({id:'Südufer',kind:'sbau',bau:true,modell:'luzern',x,z,w,d,h,y:4+h/2,mat:'concrete'})
 }
}
