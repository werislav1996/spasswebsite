// Einzelproben der physischen Geometrie. Die vollständigen Eingabeläufe
// laufen separat über swiss-weg.mjs und das normale step().
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {newGame} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,move,len,face,dist,eyes,clear,wall} from '../space.js'
import {gang,weg,gesperrt} from '../swiss-wege.js'
import {muzzle,muzzleBlocked,select,zoom} from '../weapons.js'
import {adlerBediener,adlerPult,lieferung} from '../swiss-adlerauge-karte.js'
import {bahnhof} from '../swiss-adlerauge.js'

const s=newGame(false,'swiss13'),m=karte(s.op),N=m.nodes
const ausgabe=new URL('../../tmp/adlerauge/',import.meta.url)
mkdirSync(ausgabe,{recursive:true})
const rund=n=>Math.round(n*100)/100
const laenge=liste=>liste.slice(1).reduce((d,b,i)=>d+len(liste[i],b),0)
const aufstiege=m.guides.map((g,i)=>g.slice(0,g.indexOf(N[i?'Oststeg':'Westfenster'])+1))
const rueckweg=m.guides[0].slice(m.guides[0].lastIndexOf(N.Oststeg))
const messung={wege:[...aufstiege,rueckweg].map(g=>rund(laenge(g))),treppen:m.sonnrainTreppen.length,licht:Math.min(...m.doors.map(q=>Math.max(q.w,q.d))),sicht:[]}
for(const [i,g] of aufstiege.entries()){
 assert.ok(i?laenge(g)>180&&laenge(g)<230:laenge(g)>245&&laenge(g)<270)
 assert.equal(g.at(-1).y-g[0].y,26)
 assert.deepEqual([...new Set(g.map(q=>q.y).filter(y=>[10,18,26,36].includes(y)))],[10,18,26,36])
}
assert.equal(rueckweg.at(-1),m.exit)
assert.ok(laenge(rueckweg)>135&&laenge(rueckweg)<180)
assert.ok(m.rooms.filter(r=>r.inside).every(r=>r.ausbau))
assert.ok(m.moebelbericht.every(q=>q.ergebnis!=='kein Platz'))
assert.ok(messung.licht>=1.8)
assert.equal(lieferung(0).length,3)
assert.equal(lieferung(12).length,1)
assert.equal(lieferung(12)[0].low,10)
assert.ok(gesperrt(s,m.wartung))
assert.equal(stand(s,39,36,6),false)
assert.deepEqual(weg(s,N.Ostschleuse,m.exit,true),[])
assert.deepEqual(weg(s,N.Westfenster,N.Westgalerie,true),[])
assert.ok(weg(s,N['Verteiler West'],N.Pumpenraum,true).some(p=>p.door!=null))
for(const q of m.doors){
 assert.ok(!stand(s,q.x,q.y-q.h/2,q.z),q.name)
 s.sw.doors[q.id].open=1
 assert.ok(stand(s,q.x,q.y-q.h/2,q.z,.4,2.17),q.name)
}
// Türblätter stehen für den geometrischen Durchgangstest offen. Es wird
// ausschliesslich auf der Achse pro Schrittlänge vorgerückt, auch rückwärts.
function entlang(a,b,r=.33){
 const p={x:a.x,y:a.y,z:a.z},n=Math.max(1,Math.ceil(len(a,b)/.115))
 for(let i=0;i<n;i++){
  move(s,p,(b.x-a.x)/n,(b.z-a.z)/n,r)
  assert.ok(stand(s,p.x,p.y,p.z,r,2.06),a.name+' · Kopfhöhe')
  assert.ok(Math.abs(p.y-untergrund(m,p.x,p.z,p.y))<.01)
 }
 assert.ok(len(p,b)<.05,[a.name,b.name,JSON.stringify(p),len(p,b)].join(' / '))
}
for(const {a,b} of m.ways){
 if(a.z< -10||b.z< -10)continue
 assert.ok(gang(s,a,b),a.name+' → '+b.name)
 assert.ok(gang(s,b,a),b.name+' → '+a.name)
 entlang(a,b);entlang(b,a)
}
for(const {a,b,breite} of m.sonnrainTreppen){
 assert.ok(breite>=1.8&&breite<=2.4)
 for(const i of [-1,1]){
  const links={...a,x:a.x+i*.681},rechts={...b,x:b.x-i*.681}
  entlang(links,rechts);entlang(rechts,links)
 }
}
for(const route of [...m.guides,[N['Quergang Mitte'],N.Pultzugang,N.Pult,N.Funkplatz,N.Beobachtung]]){
 for(let i=1;i<route.length;i++){entlang(route[i-1],route[i]);entlang(route[i],route[i-1])}
}
for(const [x,z] of [[0,-26],[-55,-42],[38,-14],[4,24],[18,31],[22,67]])assert.equal(untergrund(m,x,z,36),-50)
assert.ok(!clear(s,eyes(N['Verteiler West']),eyes(N.Pumpenraum)), 'Keine durchgehende Sichtachse im Kabelverteiler')
assert.ok(clear(s,eyes(adlerBediener),adlerPult,.36))
// An der Querung schliesst die alte Galeriewand jetzt oberhalb des
// Kopfraums. Der Lastwagen blockiert den Durchgang nur während der Fahrt.
const quer=[{x:-52,y:11.65,z:92},{x:-41,y:11.65,z:92}]
s.t=(106-92)/4.55
assert(!clear(s,...quer))
s.t=12
assert(clear(s,...quer))
s.t=0
for(const x of [-60,-56,-52,-48,-44,-40,-29,-22]){
 assert.equal(untergrund(m,x,92,10),10)
 assert.equal(m.decks.filter(([l,r,t,b,y])=>l<x&&x<r&&t<92&&92<b&&y===10).length,1)
}
// Vor dem Hoffenster vorhandene Schadensschlüssel dürfen nicht wandern.
for(const [id,x,z] of [['glas-1-1-1',63.5,28.95],['sonnrain-2-1-1',-65.33,-96.25],
 ['sonnrain-3-1-1',-58.56,-96.25],['sonnrain-4-1-1',-55,-96.25]]){
 const f=m.scheiben.find(q=>q.damageId===id)
 assert(f&&Math.hypot(x-f.x,z-f.z)<1e-6,id)
}
const fenster={x:-26.5,y:37.65,z:13.8},hof={x:-54,y:11.65,z:103},l=len(fenster,hof)
const strahl={x:(hof.x-fenster.x)/l,y:(hof.y-fenster.y)/l,z:(hof.z-fenster.z)/l}
assert.equal(wall(s,fenster,strahl,l).body?.kind,'sglass')
assert.ok(wall(s,fenster,strahl,l,null,true).d<l,'Der neue Innenhof bleibt zum Lieferhof hin geschlossen')
assert(stand(s,fenster.x,36,fenster.z))
assert.deepEqual(weg(s,N.Beobachtung,N.Pult),[N.Pultwinkel,N.Pult].map(({x,y,z})=>({x,y,z})))
assert.ok(select(s.w,'m82'))
Object.assign(s.w,{draw:0,outgoing:null,mode:null,aim:1,near:0,sprint:0})
const plaetze=[{x:-14,y:36,z:-1.45},{x:0,y:36,z:-2.2},{x:14,y:36,z:-1.45}]
const ziele=[[-35,-71,9.39],[-17,-72,9.39],[48,-71,9.39],[-62,-97.1,17.49],[3,-110,22.49],[61,-98,16.49]]
const werte=ziele.map(([x,z,y])=>({x,y,z}))
for(let i=0;i<3;i++){
 const p=plaetze[i]
 assert.ok(stand(s,p.x,p.y,p.z))
 for(const [j,ziel] of werte.entries()){
  const a={...p,y:37.65},d=len(a,ziel),offen=clear(s,a,ziel,.001)
  assert.equal(offen,clear(s,ziel,a,.001),'Sicht umkehrbar')
  messung.sicht.push({platz:'ABC'[i],ziel:ziel.x,distanz:rund(d),offen})
  if(i===0&&j%3===2||i===2&&j%3===0)assert.ok(!offen)
  if(j%3!==i)continue
  assert.ok(offen&&d>=65&&d<=125,'Sicht vom Platz '+i+' zum Ziel '+j+' · '+d)
  for(const optic of [0,1])for(const focus of [0,1]){
   Object.assign(s.p,p,{yaw:face(p,ziel),pitch:Math.atan2(ziel.y-a.y,dist(a,ziel)),eye:1.65})
   Object.assign(s.w,{optic,focus})
   assert.equal(zoom(s.w),optic?8:4)
   const start=muzzle(s)
   assert.ok(!muzzleBlocked(s,'R'),[i,j,'Lauf verdeckt'].join(' '))
   assert.ok(clear(s,start,ziel,.001),[i,j,'Mündung'].join(' '))
   const l=len(start,ziel),v={x:(ziel.x-start.x)/l,y:(ziel.y-start.y)/l,z:(ziel.z-start.z)/l}
   assert.equal(wall(s,start,v,l).d,l)
  }
 }
}
for(const p of [adlerBediener,N['Quergang West'],N['Quergang Mitte'],N['Quergang Ost']]){
 for(const q of werte)assert.ok(!clear(s,{...p,y:37.65},q),[p.x,q.x,'Deckung'].join(' '))
}
assert.ok(!clear(s,eyes(N.Werkpodest),werte[3]))
assert.ok(!clear(s,{x:-14,y:36.97,z:.6},werte[0]),'Hinter der Brüstung gebückt')
for(const g of [plaetze,[...plaetze].reverse()]){
 const q=newGame(false,m.id),events=[]
 for(const n of [N.Verteilervorplatz,...g,N['Quergang Mitte'],N.Oststeg,N.Westfenster]){
  Object.assign(q.p,n);bahnhof(q,m,()=>{},(q,n)=>{q.sw.phase=n;events.push(n)})
 }
 assert.deepEqual(events,[2,3])
}
writeFileSync(new URL('karte.json',ausgabe),JSON.stringify(messung,null,2))
console.log('Sonnrain · 3D-Wege in m',messung.wege,'· Läufe',messung.treppen,'· Mindesttür',messung.licht,'m · 18 Sichtachsen')


// Die drei Pläne werden bei jeder Prüfung aus den aktuellen Rechtecken,
// Kartenachsen, opaken Bauteilen und Türblättern neu gezeichnet.
const tinte='#20333c',hell='#f5f2e9',West='#aa4424',Ost='#11678a',Weg='#116548',trasse='#27373b'
const farben=[West,Ost,Weg]
const svg=(breite,hoehe,inhalt)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+breite+'" height="'+hoehe+'" viewBox="0 0 '+breite+' '+hoehe+'" font-family="Segoe UI,Arial,sans-serif" xml:space="preserve"><rect width="100%" height="100%" fill="'+hell+'"/>'+inhalt+'</svg>'
const text=(x,y,t,g=15,fill=tinte,w=600,anker='start')=>'<text x="'+rund(x)+'" y="'+rund(y)+'" font-size="'+g+'" fill="'+fill+'" font-weight="'+w+'" text-anchor="'+anker+'">'+t+'</text>'
const linie=(punkte,f,d,extra='')=>'<polyline points="'+punkte.map(p=>p.map(rund).join(',')).join(' ')+'" fill="none" stroke="'+f+'" stroke-width="'+d+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'/>'
const rect=(x,y,w,h,f,extra='')=>'<rect x="'+rund(x)+'" y="'+rund(y)+'" width="'+rund(w)+'" height="'+rund(h)+'" fill="'+f+'" '+extra+'/>'
const kreis=(x,y,r,f)=>'<circle cx="'+rund(x)+'" cy="'+rund(y)+'" r="'+r+'" fill="'+f+'"/>'
const schreibe=(name,w,h,inhalte)=>writeFileSync(new URL(name+'.svg',ausgabe),svg(w,h,inhalte.join('\n')))
const lage=[text(50,47,'SONNRAIN   /   08  Adlerauge',28),text(50,75,'Aufstiege und Rückweg   ·   Achsen in Spielmetern   ·   Norden oben',16,tinte,400)]
const X=x=>617+5.5*x,Z=z=>733+5.5*z
for(let x=-100;x<=100;x+=20){
 lage.push(linie([[X(x),Z(-110)],[X(x),Z(130)]],'#dadcd2',1),text(X(x),Z(130)+24,x,12,tinte,400,'middle'))
}
for(let z=-110;z<=130;z+=20){
 lage.push(linie([[X(-100),Z(z)],[X(100),Z(z)]],'#dadcd2',1),text(X(-100)-11,Z(z)+4,z,12,tinte,400,'end'))
}
for(const [l,r,t,b,y] of m.decks){
 if(b< -110)continue
 const nord=Math.max(-110,t)
 lage.push(rect(X(l),Z(nord),(r-l)*5.5,(b-nord)*5.5,y===36?'#b8d3ca':y===26?'#c0d5dd':y===18?'#d3d9cb':y===10?'#e3d5ba':'#c4c5c4','stroke="#7b8889" stroke-width=".8"'))
}
for(const {a,b,breite} of m.sonnrainTreppen)lage.push(linie([[X(a.x),Z(a.z)],[X(b.x),Z(b.z)]],'#819196',breite*5.5))
for(const q of m.doors)lage.push(kreis(X(q.x),Z(q.z),6,'#e49c17'))
for(const [i,g] of [...aufstiege,rueckweg].entries())lage.push(linie(g.map(q=>[X(q.x),Z(q.z)]),farben[i],i===1?3:4))
lage.push(linie([N['Verteiler West'],N['Kabelweg West'],N['Verteiler West Tür'],N.Kabelverteiler,N['Verteiler Ost Tür'],N['Kabelweg Ost'],N.Pumpenraum].map(q=>[X(q.x),Z(q.z)]),tinte,2,'stroke-dasharray="4 5"'))
lage.push(linie([N.Westfenster,N['Quergang West'],N['Quergang Ost']].map(p=>[X(p.x),Z(p.z)]),tinte,2))
lage.push(linie([[X(-76),Z(-76)],[X(84),Z(-76)]],trasse,4),text(X(-83),Z(-76)+34,'Werksbahn   8 m    →',16))
for(const [ort,kx,kz,f] of [
 ['Westgalerie',-60,-35],['Werkdach',5,-11],['Ostwachhaus',10,-27],
 ['Abfahrtssignal',-104,58],['Brückensignal',-13,93],['Torantrieb',20,45],
 ['Festungstor',-107,61],['Lieferhof',25,22],['Verteilervorplatz',-34,-34],
 ['Werkzeugausgabe',-174,-5,West],['Verteilerpodest',-163,-29,West],['Werkpodest',-191,-30,West],
 ['Wartungsraum',-53,51,West],['Garderobe',-43,50,West],['Kabelzugang',9,41,Ost],['Pumpenraum',-137,53,Ost],
 ['Gittersteg',16,24,Ost],['Kabelkammer',-118,-29,Ost],['Ostschleuse',-142,46,Ost],
 ['Westfenster',-140,-29,West],['Pult',-39,-55],['Oststeg',14,-27,Ost],
 ['Wartungsschleuse',20,0,Weg],['Werkstattfenster',21,-9,Weg],['Hallenpodest',8,38,Weg],['Eingang Fahrzeughalle',-160,53,Weg]
]){
 const {x,z,y}=N[ort],u=X(x),v=Z(z),farbe=f||tinte
 lage.push(linie([[u,v],[u+kx*.47,v+kz*.8],[u+kx,v+kz]],farbe,1.2),kreis(u,v,4,farbe),
  text(u+kx,v+kz-4,ort+' · '+y+' m',13.6,farbe,650).replace('<text ','<text paint-order="stroke" stroke="#f5f2e9" stroke-width="3" '))
}
for(const [i,t] of ['Westtreppe','Kabelstollen','Rückweg ab C'].entries()){
 lage.push(linie([[89+365*i,1512],[135+365*i,1512]],farben[i],5),text(150+365*i,1518,t+'   '+messung.wege[i]+' m',16,farben[i]))
}
lage.push(text(50,1564,'Gelb markiert Türblätter. Die gestrichelte Querung auf 18 m führt durch den Kabelverteiler.',15,tinte,400))
schreibe('draufsicht',1240,1600,lage)

const schnitt=[text(50,50,'Sonnrain   /   Längsschnitte beider Aufstiege',26),text(50,79,'Höhe über der Talsohle in m   ·   Weglänge ab Festungstor in m',16,tinte,400)]
for(const [i,g] of aufstiege.entries()){
 const Y=y=>407+i*388-6.5*y,X=d=>104+d*3.53
 schnitt.push(text(54,128+i*388,i?'OST   /   Kabelstollen':'WEST   /   Versorgungskern',19,farben[i]))
 for(const y of [8,10,18,26,36]){
  schnitt.push(linie([[X(0),Y(y)],[X(260),Y(y)]],y===8?tinte:'#b2bfba',1,y===8?'stroke-dasharray="5 7"':''),
   text(X(0)-10,Y(y)+4,y,12,tinte,500,'end'))
 }
 const weg=g.map((p,j)=>[X(laenge(g.slice(0,j+1))),Y(p.y)])
 schnitt.push(linie(weg,farben[i],4))
 for(const y of [10,18,26,36]){
  const j=g.findIndex(p=>p.y===y),[u,v]=weg[j]
  schnitt.push(kreis(u,v,5,farben[i]),text(u,v-11,y+' m',14,farben[i],650,'middle'))
 }
 schnitt.push(text(X(217),Y(8)+19,'Bahn  ·  8 m',13,tinte,500,'end'))
 for(let d=0;d<=260;d+=20)schnitt.push(text(X(d),Y(0)+1,d,12,tinte,400,'middle'))
}
schreibe('hoehenschnitte',1100,860,schnitt)
const platte=[text(46,48,'Beobachtungsplattform   /   36 m',26),text(46,75,'A   Westfenster     /     B   Leitstand     /     C   Oststeg',17,tinte,500)]
const px=x=>590+x*31,pz=z=>284+z*31
for(const [l,r,t,b,y] of m.decks)if(y===36&&l>=-17&&r<=17&&t<=7.49)platte.push(rect(px(l),pz(t),(r-l)*31,(b-t)*31,'#d4e1dc'))
for(const b of m.solids){
 if(Math.abs(b.x)>17.11||b.z>7.6||b.z< -6.1||b.y-b.h/2>38.3||b.y+b.h/2<36.2)continue
 const f=b.door!=null?'#dc9c17':b.kind==='swall'?tinte:'#809193'
 platte.push(rect(px(b.x-b.w/2),pz(b.z-b.d/2),b.w*31,b.d*31,f))
}
for(const [i,p] of plaetze.entries()){
 platte.push(kreis(px(p.x),pz(p.z),14,tinte),text(px(p.x),pz(p.z)+5,'ABC'[i],15,hell,700,'middle'))
}
platte.push(linie([N['Quergang West'],N['Quergang Ost']].map(p=>[px(p.x),pz(p.z)]),Weg,4),
 linie([N['Quergang Mitte'],N.Pultzugang,N.Pult].map(p=>[px(p.x),pz(p.z)]),Weg,3),
 text(px(2.5),pz(1.1),'PULT',14,hell,700,'middle'),text(px(-7.55),pz(.4),'Kartenraum',15,tinte,600,'middle'),
 text(px(7.55),pz(.4),'Gerätebucht',15,tinte,600,'middle'),
 text(47,558,'Dunkel   Wände und Deckung     /     Gelb   Schiebetüren     /     Grün   Geschützter Gang und Bedienplatz',16))
schreibe('plattform',1180,600,platte)
