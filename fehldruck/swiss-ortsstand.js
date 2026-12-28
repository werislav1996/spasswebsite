// Nur bei Spielständen vor dem Ortsumbau. Die Zonen decken die früheren
// Korridore und neuen Baukörper ab, einschliesslich der alten Austritte.
// Intakte Positionen, Fahrten und andere Stockwerke bleiben unverändert.
import {stand} from './space.js'
import {untergrund} from './swiss-karte.js'

const abschnitte={
 2:[[-189,-115,-54,-10,6,6,'Schalter|Personalkontrolle|Ausweiskontrolle|Dienstgang|Personalflur|Crewschleuse|Hallentür Süd|Südlicher Vorraum|Zollzugang'],
    [-166,-143,-35,-10,6,6,'Personal-WC|Personalflur']],
 3:[[2880,2944,6,49,0,0,'Ersatzteillager|Materialübergabe|Reifenmontage'],
    [2925,2999,43,100,0,0,'Anlieferung|Laderand|Schleppkurve|Tor']],
 4:[[-53,-32,-28,0,4,4,'Gartenhaus|Rosentor|Pflegeweg|Rosenbogen|Rosengarten'],
    [-34,-20,45,61,0,4,'Umkleide|Gartenabsatz|Hangkehre|Uferabsatz|Liegewiese']],
 5:[[-204,-97,-110,-37,4,4,'Flussufer|Mühlentor|Hofmauer|Mühlenquai|Bäckergasse|Backhaustor|Schmale Gasse|Marktbogen|Kornmarkt'],
    [-55,10,-81,-37,4,4,'Mehllager|Mehlhof|Speichertor|Kopfsteinplatz']],
 6:[[-116,-22,-52,-11,0,6,'Nordtor Flughalle|Westpodest Flugstand|Weststeg|Flugstand|Oststeg|Ostpodest Flugstand|Startvorplatz']],
 8:[[-216,-135,-120,-62,10,10,'Materialgang|Materialschleuse|Ausgabeflur|Kantineneingang|Kantine'],
    [-40,12,-65,-25,10,10,'Schlaftrakt|Stationsflur|Sprechstunde|Sanitätsgang|Sanität']],
 9:[[-174,-43,-13,92,0,0,'Hinterhof|Hofweg|Skischuhweg|Käsereigasse|Gästeeingang|Gasthaus|Stationsgasse|Stationsplatz|Talstation'],
    [-164,-96,-11,23,0,0,'Hinterhof|Wirtschaftshof|Skiausgabe|Skiverleih']],
 12:[[65,170,43,89,12,12,'Schaltraum|Kabeltrasse|Bühnentor|Ladehof Medienhaus|Antritt Technik|Seitenausgang']]
}
function korrigiere(s,m,p){
 const passt=q=>Math.abs(untergrund(m,q.x,q.z,q.y)-q.y)<.19&&stand(s,q.x,q.y,q.z,.33,q.crouch?1.12:1.76)
 if(!p)return
 // Die frühere runde Kappe am Messkanzelaustritt ragte über die obere
 // Stufe. Nur Figuren, die auf der Kappe standen, auf den Tritt setzen.
 if(m.n===7&&Math.abs(p.y-58.67)<.03){
  const {a,w}=m.ways.find(e=>e.a.name==='Messkanzel'&&e.austritt).austritt
  if(Math.abs(p.y-a.y)<.025&&Math.hypot(p.x-a.x,p.z-a.z)<=w/2){
   const y=untergrund(m,p.x,p.z,p.y)
   if(y<p.y&&p.y-y<.5)p.y=y
  }
 }
 // Die letzten drei Meter am Grat sind jetzt ein waagrechtes Podest.
 // Nur frühere Standhöhen auf dem ursprünglichen Steig übernehmen.
 const steig=m.n===7&&p.x>=251&&p.x<=279&&p.z>=-139&&p.z<=-105&&p.y>=58.8&&p.y<=65.2
 if(steig){
  const a=m.nodes.Steig,b=m.nodes.Grat,x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z)
  const u=((p.x-a.x)*x+(p.z-a.z)*z)/(L*L)
  if(u>=0&&u<=1&&Math.abs((p.x-a.x)*z-(p.z-a.z)*x)<=m.berg07.grat.w/2*L&&Math.abs(p.y-a.y-u*(b.y-a.y))<.025){
   const y=untergrund(m,p.x,p.z,p.y+.55)
   if(y>p.y+.001&&y-p.y<=.55)p.y=y
  }
 }
 // Seit Ortsplan 3 steht ein Regal weiter westlich im Projektorgang.
 // Nur überlappende Figuren an die nächste freie Kante stellen.
 if(m.n===12){
  const b=m.props.find(o=>o.room==='Projektorgang'&&o.type==='film')
  if(b&&Math.abs(p.y-b.low)<.19&&p.x>b.left-.33&&p.x<b.right+.33&&p.z>b.back-.33&&p.z<b.front+.33&&!passt(p)){
   const kante=[{x:b.left-.35,z:p.z},{x:b.right+.35,z:p.z},{x:p.x,z:b.back-.35},{x:p.x,z:b.front+.35}]
   const weg=q=>Math.hypot(q.x-p.x,q.z-p.z)
   const ziel=kante.sort((a,b)=>weg(a)-weg(b)).find(q=>passt({...q,y:b.low}))
   if(ziel){
    Object.assign(p,ziel,{y:b.low})
    if(p!==s.p&&Array.isArray(p.route))p.route=[]
   }
   return
  }
  if(s.sw.ortsplan===2)return
 }
 if(passt(p))return
 // Alte Standorte direkt am Rand oder hinter der versetzten Kiste
 // höchstens einen Meter auf derselben Ebene korrigieren. Der alte
 // Ortsumbau darf bei einem Stand aus Version 1 nicht erneut laufen.
 if(m.wiesenrand||m.n===4){
  const neu=b=>m.n===4?b.auslage==='swiss04/Doppelgarage/auslage':m.wiesenrand.includes(b.gelaender)
  const h=p.crouch?1.12:1.76
  if(!stand(s,p.x,p.y,p.z,.32,h)&&stand(s,p.x,p.y,p.z,.32,h,neu)){
   for(let i=1;i<=20;i++)for(let j=0;j<16;j++){
    const a=j*Math.PI/8,q={x:p.x+i*.05*Math.cos(a),y:p.y,z:p.z+i*.05*Math.sin(a)}
    if(!passt(q))continue
    Object.assign(p,q)
    if(p!==s.p&&Array.isArray(p.route))p.route=[]
    return
   }
  }
  if(s.sw.ortsplan===1)return
 }
 let best,abstand=Infinity
 // Bern bis Ortsplan 1. Die Galerie und die Tür bleiben am Platz, nur der
 // untere Antritt und das Kamerafahrwerk daneben haben sich verschoben.
 if(m.n===12&&p.x>=1.5&&p.x<=10.2&&p.z>=8.75&&p.z<15&&p.y>=11.96&&p.y<=15.01){
  const an=m.nodes.Kulissenpodest
  const u=Math.max(0,Math.min(.90,(p.y-an.y)/3))
  const achse={x:an.x,y:an.y+3*u,z:an.z-(an.z-8.75)*u}
  if(p.y>12.03&&passt(achse))best=achse
  for(let i=1;!best&&i<=29;i++)for(let j=0;j<32;j++){
   const a=j*Math.PI/16,q={x:p.x+i*.1*Math.cos(a),y:12,z:p.z+i*.1*Math.sin(a)}
   if(q.z>9.2&&q.x<10.1&&passt(q)){best=q;break}
  }
 }
 // Das versetzte Projektorpult steht weiterhin vor der geschlossenen
 // Südwand. Altstände davor nur gerade zurück in denselben Raum ziehen.
 if(m.n===12&&Math.abs(p.y-12)<.19&&p.z>=26.45&&p.z<28&&Math.abs(p.x-36.28)<1.52){
  const q={x:p.x,y:12,z:26.43}
  if(passt(q))best=q
 }
 // Am Vorhof kann eine bisher freie Position im neuen Mauerwerk liegen.
 // Nur von diesem Ausbau betroffene Figuren auf derselben Ebene versetzen.
 const hof=m.n===7&&Math.abs(p.y-65)<.19&&p.x>=357&&p.x<=413&&p.z>=-125&&p.z<=-106
 if(hof||steig){
  const neu=b=>steig?['Brüstung Kanzel','Treppenplatte','Treppenholm','Steigholm'].includes(b.id):
   ['Pförtnerbrüstung','Hofbrüstung','Torflügel'].includes(b.id)
  if(!stand(s,p.x,p.y,p.z,.33,p.crouch?1.12:1.76,neu))return
  for(let i=1;i<=36&&!best;i++)for(let j=0;j<32;j++){
   const a=j*Math.PI/16,q={x:p.x+i*.1*Math.cos(a),y:p.y,z:p.z+i*.1*Math.sin(a)}
   if(passt(q)){best=q;break}
  }
 }
 for(const [l,r,t,b,h,H,zug] of abschnitte[m.n]||[]){
  if(p.x<l||p.x>r||p.z<t||p.z>b||p.y<h-.1||p.y>H+.24)continue
  const orte=zug.split('|').map(name=>m.nodes[name])
  for(let i=1;i<orte.length;i++){
   const a=orte[i-1],b=orte[i],dx=b.x-a.x,dz=b.z-a.z
   // Auf flachen Abschnitten die nächstgelegene freie Stelle übernehmen.
   // Bei Treppen nur die Podeste wählen, nie einen Punkt im Geländer.
   const n=a.y===b.y?Math.ceil(Math.hypot(dx,dz)/.65):1
   for(let j=0;j<=n;j++){
    const u=j/n,q={x:a.x+u*dx,y:a.y+u*(b.y-a.y),z:a.z+u*dz}
    const d=Math.hypot(p.x-q.x,p.z-q.z,2*(p.y-q.y))
    if(d<abstand&&passt(q)){best=q;abstand=d}
   }
  }
 }
 if(best){
  Object.assign(p,best)
  if(p===s.p)Object.assign(p,{vy:0,ground:true})
  else if(Array.isArray(p.route))p.route=[]
 }
}
export function ortsstand(s,m){
 const version=m.ortsplan??1
 if(s.sw.ortsplan===version)return true
 if(s.sw.ortsplan!==undefined&&!(Number.isInteger(s.sw.ortsplan)&&s.sw.ortsplan>=1&&s.sw.ortsplan<version))return false
 if(abschnitte[m.n]||m.n===7||m.wiesenrand){
  if(!s.sw.seat&&!s.transit&&!s.p.motion&&s.p.ground)korrigiere(s,m,s.p)
  for(const e of s.enemies)if(e.hp>0&&!e.board&&!e.schlaf)korrigiere(s,m,e)
 }
 s.sw.ortsplan=version
 return true
}
