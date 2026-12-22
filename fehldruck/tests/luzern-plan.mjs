// Aufsicht aus dem Bodenindex, einschliesslich der schrägen Wegfelder.
import {karte,untergrund} from '../swiss-karte.js'
import {newGame} from '../mission.js'
import {weg} from '../swiss-wege.js'
import {mkdirSync,writeFileSync} from 'node:fs'
const m=karte('swiss05'),s=newGame(false,m.id),N=m.nodes,neu=!!N.Kapellknick
const dir='previews/luzern-05',out=[]
mkdirSync(dir,{recursive:true})
const add=a=>out.push(a)
add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-270 -232 520 415" width="2080" height="1660">
<style>text{font:4px Arial;fill:#fff;stroke:#102c3b;stroke-width:1.3;paint-order:stroke;stroke-linejoin:round}.title{font:bold 7px Arial}.small{font:3.35px Arial}</style>
<rect x="-270" y="-232" width="520" height="415" fill="#23586b"/>
<rect x="-270" y="-232" width="520" height="22" fill="#102c3b"/>
<text x="-260" y="-218" class="title">05   /   LUZERN      ·      ${neu?'REUSS UND SEEBUCHT':'AUSGANGSSTAND   7df2753'}      ·      04.05 UHR</text>`)
function rect(x,z,w,h,col){add(`<rect x="${x}" y="${z}" width="${w}" height="${h}" fill="${col}"/>`)}
function text(x,z,t,cls=''){add(`<text x="${x}" y="${z}" class="${cls}">${t}</text>`)}
add('<g shape-rendering="crispEdges">')
const farben=['#8fbeb7','#d0a26a','#d6c6a6']
for(let z=-197;z<=144;z+=.5){
 let start=-250,art=-1
 for(let x=-250;x<=222;x+=.5){
  const y=untergrund(m,x,z,5),q=y<0?-1:y===0?0:y===4?2:1
  if(q===art)continue
  if(art>=0)rect(start,z,x-start,.55,farben[art])
  start=x;art=q
 }
}
add('</g>')
for(const b of m.solids)if(b.h>.45&&b.y-b.h/2<5.7&&!b.floor)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,'#584b42')
function linie(points,c,breite=1,stil=''){
 add(`<polyline points="${points.map(p=>[p.x,p.z].join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${breite}" stroke-linejoin="round" ${stil}/>`)
}
for(const [i,folge] of m.guides.entries()){
 const p=[folge[0]]
 for(const ziel of folge.slice(1))p.push(...weg(s,p.at(-1),ziel))
 linie(p,i?'#52125d':'#fb6325',i?1.1:1.6,i?'stroke-dasharray="2.5 1.5"':'')
}
for(const spur of Object.values(m.konvoi))linie(spur,'#edd51e',1.7)
if(neu){
 for(const br of m.luzern.bruecken)if(br.typ!=='Reussbrücke')linie(br.punkte,'#14957e',1.55)
 linie([N.Fischlände,N.Bogengang,N.Reusspfeiler],'#f5ecdc',.89,'stroke-dasharray="1.1 1"')
 text(12,-22.6,'Tiefkai 0','small')
 rect(-184.4,-117.4,40.8,1.6,'#76573c')
 add('<circle cx="-179" cy="-6" r="5.5" fill="#b67d56" stroke="#6e5747" stroke-width=".6"/>')
 linie([{x:55,z:-26},{x:55,z:-3}],'#abc7d3',1.7)
 linie([{x:70,z:-27},{x:70,z:-1}],'#9c6549',4.8)
 rect(-178.5,18.5,25,31,'#a89378')
 for(const x of [-175,-157])add(`<circle cx="${x}" cy="20" r="3.6" fill="#3e695b"/>`)
 linie(['Kapellplatz','Brückentor','Mühlenquai','Bäckergasse','Backhof','Reussgasse','Rathaus Nord','Rathaus Süd','Theaterplatz','Schwanenquai','Kapellkai'].map(n=>N[n]),'#14957e',.66,'stroke-dasharray="1 1"')
}
for(const [x,z,t] of [
 [-257,-132,'Bootssteg 0'],[-207,-115,'Treppe ↗ 4'],[-187,-154,'R1'],[-180,-104,'Arkaden'],[-118,-112,'Kornmarkt'],[-114,-152,'Laubengang'],
 [-48,-161,'Alte Markthalle'],[26,-160,'Laderampe 4'],[42,-80,'Ufergang 0'],[-91,-82,'Konditorei'],[-68,-67,'Mehllager'],
 [-175,-50,'Bäckergasse'],[-121,-32,'Backhof'],[-94,-45,'Gewölbe'],[-61,-39,'Kleinmarkt'],[-24,-68,'R2'],[-8,-47,'Kopfsteinplatz'],
 [14,13,'Bildwagen'],[-80,32,'R3 → Torbogen'],[76,14,'Zollhalle'],[94,75,'Perron'],[26,85,'Schiffskai 0'],
 [71,123,'Promenade'],[122,126,'Hangarrampe 4'],[172,122,'Seehangar'],
 [-264,-72,'SEE'],[-255,-60,'Ost  /  −x'],[-166,-175,'NORDUFER  /  −z'],[-135,50,'SÜDUFER  /  +z'],
 [-122,-9,'REUSS   →   WEST  /  +x']
])text(x,z,t)
if(neu){
 for(const a of [[-154,-113,'Rathaus'],[-208,-17,'Kapellbrücke'],[-192,4,'Wasserturm'],[-84,-16,'Rathaussteg'],[-6,-17,'Reussbrücke'],[49,-11,'Wehr'],[69,-19,'Spreuerbrücke'],[-178,30,'Jesuitenkirche']])text(...a,'small')
}else{
 for(const [x,z] of [[-149,-96],[-145,-92],[-120,-60],[-60,-53],[70,116],[89,130]]){
  if(untergrund(m,x,z,4)>=0)throw Error('Probe '+x+'/'+z)
  text(x-1,z+1,'×','title')
 }
 text(-257,80,'×  sichtbarer Sockel ohne Boden im Index')
 text(-257,91,'Wassergrund unter der gesamten Szene auf −0,58 m')
 text(-257,102,'Uferbezeichnungen zeigen die geplante Zuordnung.')
}
rect(-270,147,520,36,'#102c3b')
for(const [i,[c,t]] of [...farben.map((c,i)=>[c,['Kai 0 m','Gefälle','Platz 4 m'][i]]),['#584b42','Baukörper'],['#23586b','Wassergrund / Lücke'],['#fb6325','Hauptweg'],['#9647a6','Alternative'],['#edd51e','Fahrzeuge'],['#14957e','Fussbrücken']].entries()){
 rect(-258+i*55,155,7,3,c);text(-249+i*55,158,t,'small')
}
text(-258,173,'Spielplan in Metern  ·  Nord oben, Ost links  ·  Bodenraster 0,5 m  ·  blau auch unter nicht begehbaren Kulissen  ')
linie([{x:176,z:172},{x:201,z:172}],'white',.8)
text(205,173,'25 m')
add('</svg>')
writeFileSync(dir+'/'+(neu?'plan':'bestand')+'.svg',out.join('\n')+'\n')
