// Messungen am echten Kartenbau und an den an pressKit übergebenen Formen.
// Die Begehung mit Spielereingaben bleibt Teil von swiss-weg und der Browserprobe.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {stand} from '../space.js'
import {licht,umfeld} from '../swiss-kulisse.js'
import {terminalBild} from '../swiss-kloten-terminal.js'
import {sortierBild} from '../swiss-kloten-sortierung.js'
import {mobiliar} from '../swiss-requisiten-bild.js'
import {arbeitsbild} from '../swiss-arbeitsbild.js'

const m=karte('swiss02'),s=newGame(false,m.id),leer=()=>{}
const schilder=[],teile=[],linien=[],bewegt=[]
const k={
 cyl:leer,wire:leer,halo:leer,quad:leer,shaft:leer,shade:leer,ell:leer,random:()=>.43,
 begin:()=>({rotation:{},position:{},scale:{},add:leer}),end:leer,
 stamp:key=>key,poster:(...a)=>schilder.push(a),sign:(...a)=>schilder.push(a),
 flat:(...a)=>linien.push(a),
 box(x,y,z,w,h,d,farbe,stil,rx,ry,rz){
  assert([x,y,z,w,h,d].every(Number.isFinite))
  teile.push({x,y,z,w,h,d,farbe,stil,rx,ry,rz})
 }
}
const ort=(x,z,y=0)=>({x,y,z})
const frei=(a,b)=>assert(gang(s,a,b)&&gang(s,b,a),JSON.stringify({a,b}))
const nah=(a,b)=>Math.abs(a-b)<1e-5
const hat=zeichen=>schilder.some(([text])=>text.includes(zeichen))
umfeld(k,m,licht(2),bewegt)
// Über jeder Tür zählt der Raum gegenüber dem Betrachter. Auch die anders
// angeschlagene Reisebürotür und der schmale Sanitärzugang werden geprüft.
assert.equal(m.doors.length,8)
for(const q of m.doors)for(const ziel of [q.from,q.to]){
 const achse=q.w>q.d?'z':'x'
 const seite=Math.sign(q[achse]-m.nodes[ziel][achse])
 assert(schilder.some(([text,x,y,z])=>text===ziel.toUpperCase()&&
  nah(x,q.x+(achse==='x'?seite*.126:0))&&nah(z,q.z+(achse==='z'?seite*.126:0))&&
  nah(y,q.y+q.h/2+.337)),ziel)
}
teile.length=0
terminalBild(k,m,bewegt)
assert(!teile.some(q=>Math.abs(q.x+207.7022)<q.w/2+.32&&Math.abs(q.z+62.323)<q.d/2+.32&&
 q.y+q.h/2>6.1&&q.y-q.h/2<7.76),'Pfosten Check-in West')
frei(ort(-211,-62.323,6),ort(-190.55,-62.323,6))
for(const [x,z,y] of [[-180,-148,6],[-182.5,-81,6],[-179,-76,6]])assert.equal(untergrund(m,x,z,y),y)
for(const [a,b] of [['Parktreppe','Schleusengang'],['Schleusengang','Ankunftshalle']]){
 const p=m.nodes[a],q=m.nodes[b],x=(p.x+q.x)/2,z=(p.z+q.z)/2
 assert(m.daechergang.some(g=>g.a.x>=p.x-.1&&g.b.x<=q.x+.1&&x>g.a.x&&x<g.b.x),a)
 assert(stand(s,x,p.y,z),a)
}
assert(m.solids.some(q=>q.id==='Stegfenster'&&q.x<-156&&q.x>-158&&q.z>-38&&q.z<-18&&q.h>=3.2))
const flur=m.abstecher[0]
for(let j=1;j<flur.length;j++)frei(flur[j-1],flur[j])
frei(m.nodes.Crewschleuse,m.nodes['Pausenraum Crew'])
assert(m.schutz.some(q=>Math.abs(q.z+40)<.1&&q.w>=30))
const nord=m.trottoirs.find(q=>q.name==='Abflughalle'&&q.z<-81)
for(const j of [-1,1]){
 const x=nord.x+j*nord.w/2
 assert(m.solids.some(q=>q.id==='Stegfenster'&&nah(q.x,x)&&q.h>3.2&&nah(q.d,nord.d+.07)))
 assert(!stand(s,x,nord.y,nord.z))
 frei(ort(x-j*.56,-81.6,6),ort(x-j*.56,-88.7,6))
}
frei(ort(-113,-80.6,6),ort(-113,-88.7,6))
assert(m.daechergang.some(g=>nah(g.a.z,-81)&&nah(g.b.z,-89.5)&&nah(g.a.x,-113)))
assert.equal(m.solids.filter(q=>q.id==='Ausweiskontrolle').length,6)
for(const [x,z] of [[-175.625,-35.5],[-135,-36.53],[-64,-56.55]])frei(ort(x,z-.42,6),ort(x,z+.42,6))
assert(hat('ABFLUG NORD')&&hat('DUTY FREE'))
arbeitsbild(k,m)
assert(hat('↖     B 14     ↗')&&hat('↖   CHECK-IN   ↗'))
const zoll=m.umläufe.filter(u=>['Abflugtafel und Gepäckautomat','Zollfilter B'].includes(u.b.taktik))
assert.equal(zoll.length,2)
const wege=m.ways.filter(e=>zoll.some(u=>u.arme.some(a=>a.includes(e.a)&&(a.includes(e.b)||a.at(-1)===e.a&&[m.nodes.Schalter,m.nodes.Fluggastbrücke].includes(e.b)))))
assert.equal(wege.length,14)
for(const {a,b} of wege)frei(a,b)
const beginn=schilder.length
for(const q of m.props)if(['koffer','palette','kiste','kasten','container'].includes(q.type))mobiliar(k,q,m,bewegt)
assert(!schilder.slice(beginn).some(([text])=>/R\s*17/.test(text)))
assert(hat('ZRH')&&hat('B14  /  03'))
console.log('Check-in, Vorfahrt, Zugänge, 16 Türseiten und 14 flankierende Teilwege geprüft')

teile.length=0
sortierBild(k,m,bewegt)
assert(hat('WARTEBEREICH')&&hat('über die Treppe'))
assert(hat('ANNAHME WEST')&&hat('LADEPLATZ')&&hat('BANDWARTE'))
assert(m.solids.every(b=>b.w>0&&b.h>0&&b.d>0))
const west=m.solids.find(b=>b.id==='Gepäckgang'&&b.mat==='glass'&&nah(b.x,-52.93))
assert(west&&nah(west.d,32.125))
for(const [a,b] of [['Gepäckpassage','Annahme West'],['Annahme West','Lagerzugang']])frei(m.nodes[a],m.nodes[b])
// Die tatsächlichen kurzen Profile haben an beiden Enden einen passenden
// Abschluss. Dies gilt insbesondere für den in negativer z-Richtung gebauten Arm.
const pfosten=teile.filter(b=>b.w===.091&&b.d===.091&&b.h===3.6)
const riegel=teile.filter(b=>b.y===1.02&&b.h===.16)
assert(riegel.length>50)
for(const b of riegel)for(const j of [-1,1]){
 const x=b.x+(b.w>b.d?j*b.w/2:0),z=b.z+(b.w>b.d?0:j*b.d/2)
 assert(pfosten.some(q=>nah(q.x,x)&&nah(q.z,z)),JSON.stringify({x,z}))
}
const rolle=m.props.find(b=>b.room==='Rücklauf'&&b.type==='band'&&b.z>30&&b.x>10)
const schurre=m.solids.find(b=>b.id==='Ladeschurre'),wagen=m.solids.find(b=>b.id==='Wagen 03')
const anschluss=m.moebelbericht.find(a=>a.raum===rolle.room&&a.modell===rolle.type&&a.ort?.[0]===rolle.x&&a.ort[1]===rolle.z)
assert.equal(anschluss?.ergebnis,'versetzt','Anschlussrolle im Stellprotokoll an der Schurre')
for(const [a,b] of [[rolle,schurre],[schurre,wagen]])assert(nah(a.x+a.w/2,b.x-b.w/2)&&nah(a.z,b.z))
assert(m.solids.some(b=>b.id==='Sichtfenster Sortierband'&&b.mat==='glass'&&b.y-b.h/2<1.65&&b.y+b.h/2>1.65))
for(const [name,achse,profil] of [['Zwischenlager','x',3],['Rücklauf','z',25.5],['Werkstatt','z',14.25]]){
 const f=m.nodes[name].ausbau.anker
 assert(Math.abs(f[achse]-profil)>f.w/2+.12,name)
}
for(const z of [67.5,76.5])assert(!stand(s,43.87,0,z))
frei(ort(42.5,72),ort(46.1,72))
frei(ort(46.125,63),ort(46.125,87))
frei(ort(46.125,87),ort(89,87))
assert(linien.filter(([x,y,z,w,d,c,typ,a])=>x>43&&x<53&&z>81&&z<90&&a>0&&a<Math.PI/2).length>=28)
assert(hat('GEPÄCK    /    B14')&&hat('B14    /    STANDPLATZ'))
console.log('Westannahme, '+riegel.length+' Handläufe, Wagen, Fenster, drei Wandfelder und Durchgänge im Tunnel geprüft')
