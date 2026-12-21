// Pläne aus den tatsächlichen Spielwegen. Ein Rasterpunkt entspricht 25 cm.
import {nutzung,stationsweg} from './nutzung.js'
const bestand=new URLSearchParams(location.search).has('bestand')
const farben=['#935237','#007d5e','#5f4091','#aa6208']
let alltag=-1
const daten={
 port:['Güterhafen','Zöllner und Fahrer vergleichen Frachtbriefe und Gewicht. Vom Zollausgang aus sieht man durch die Gassen zum Kran und zur offenen Ladebucht.','Neben dem Aufgang auf der Südseite gibt es den Weg zur zweiten Rampe. Die Stege verbinden die Landseite mit dem Deck der MS Morgenrot.'],
 hotel:['Seehotel','Gäste gelangen von der Réception am See zum Glaslift. Das Personal bringt Gepäck und frische Wäsche auf den Etagenflur. Südlich liegen die Zimmer mit Seeblick.','Zur Dachantenne führen die Osttreppe und der Weg über den Balkon. Laras Kontakt öffnet eine kürzere Verbindung nach Westen.'],
 tower:['Hochhaus','Besucher lösen am Empfang einen Ausweis. Die Archivstreife geht bis zum Rückgabewagen. Licht fällt durch den Luftraum in die Lobby. Zwischen Archiv und Direktion fährt der Glaslift.','Über die andere Seitentreppe zum Archiv. Auf 20 stehen die zwei Kopierer neben dem Lift. Rechts oder links weiter zur Treppe auf das Dach.'],
 druck:['Druckhaus Morgenrot','Die Spedition rangiert am Hof. Papierrollen gehen an die Rotation, Korrekturen durch die verglaste Redaktion und die neue Auflage durch den Versand zur Rampe.','Ted öffnet den Zugang. Der leise Weg durch Küche und Personalgang führt zur Presse. Nach dem Druck kommt Martin am Kiosk wieder auf die Strasse.'],
 depot:['Tramdepot','Die Nachtschicht arbeitet an den Wagen und in der Grube. Aus dem Stellwerk sind Fahrleitung und Gleis der Neun zu sehen.','In die fahrende Neun einsteigen oder über den Steg zum Stellwerk laufen und das Ausfahrsignal stellen.'],
 tunnel:['Posttunnel','Vom Nachtverlad gehen die Sendungen zur Sortierung und auf den Wagen R 17. Die Lampen am Gleis zeigen, wo die Wartungsnischen liegen.','Direkt am Wagen bleiben oder über die Galerie vorauseilen und die Kapsel am Endhalt abfangen.'],
 vault:['Banktresor','Im Archiv werden Kontenbücher bereitgestellt. Die Begleitung der Bank wechselt an der Schleuse die Seite. Im deutlich helleren Kundensaal mündet der Weg an der Dokumentenkamera.','Über die Schleuse zum Transport oder durch den Saal bis zum wartenden Wagen. Der Seitengang ist früh offen.'],
 bahnhof:['Zürich HB','Reisende kommen aus der Westhalle, die Gepäckausgabe liegt am Perron. Der rote Wagen folgt dem ebenerdigen Dienstweg unter der Fussgängerbrücke.','Über Rolltreppe und Galerie zur Ausgabe oder mit Emils Hinweis den Wagen schon im Gepäckgang abfangen.'],
 server:['Rechenzentrum','Die Schicht prüft Tankanzeigen und Kühlung. Die Leitung zu den Laufwerken führt vom alten Pumpenhaus in trockene Technikräume.','Im Norden zwischen den Tanks oder südlich am Leck vorbei. Hinter Laufwerk 04 führen die Seitenwege am Schott entlang zur Rampe.'],
 zug:['Güterzug 40','Die Bahnpost wird neben der Kupplung sortiert. Innen folgen Werkstatt, Gepäck und Bremsstand. Den langen Zug zeigen vier Streifen von links nach rechts, jeweils von der Lok zum Postwagen.','Im Wagen bleiben oder bei der Werkstatt aufs Dach steigen und vor dem Bremsstand wieder absteigen. Dazwischen verbinden zwei weitere Treppen die Ebenen.'],
 sturm:['Industriehafen','Am windigen Kai wird die Gangway angesetzt. Durch das Schott kommt man zur Mannschaft, am Kartenplatz vorbei zum Steuer.','Den Notgriff am Aktenvernichter ziehen oder über den Aufgang ins Steuerhaus und dort den Rücklauf auslösen.'],
 villa:['Villa am Zürichberg','Besucher kommen durch die Gartenloge zum Salon und ins Musikzimmer. Das Personal hat eine eigene Anlieferung. Die Korrekturfahnen weisen auf die private Presse hin.','Bücherwand öffnen oder den Setzerzugang nutzen, sofern er freigegeben ist. An der laufenden Maschine den ersten Bogen nehmen oder auf die Auflage warten.']
}
const namen={lift:'Glaslift',air:'Reserveleitung',newspaper:'Kiosk',entrance:'Annahme',table:'Korrekturtisch',plate:'Platte',swap:'Turm 02',start:'Druckstart',crane:'Kranpult',boat:'Beiboot',hotelLift:'Glaslift',antenne:'Empfänger',gepaeck:'Gepäck',bankrot:'Laufwerk 04',brief:'Zugleitung',praege:'Notgriff',seefunk:'Rücklauf',buchwand:'Bücherwand',ausgabe:'Druck',probe:'Erster Bogen',tram:'Neun',signal:'Stellwerk',tube:'Rohrpost',document:'Kamera',duplicate:'Buchwagen',publish:'Dokumentenkamera',carriage:'R 17',sendTube:'Rohrpost'}
const $=id=>document.getElementById(id)
const dez=(v,n=1)=>v.toLocaleString('de-CH',{maximumFractionDigits:n,minimumFractionDigits:0})
const ids=Object.keys(daten),seiten=['vorher','nachher']
let id,profil='desktop',y=0,pläne=[],grössen=[],generation=0
for(const [i,n] of ids.entries())$('ort').add(new Option(String(i+1).padStart(2,'0')+' / '+daten[n][0],n))
const holen=async name=>{
 const r=await fetch(name+'.json')
 if(!r.ok)throw Error(name+' fehlt')
 return r.json()
}
const vergleichshöhe=h=>id==='zug'&&h===5?3.2:h
function felder(plan){
 const d=plan?.ebenen.find(e=>vergleichshöhe(e.y)===y)
 return d||{quadratmeter:0,zeilen:[]}
}
const schalter=(txt,an,fn)=>{
 const b=document.createElement('button')
 b.type='button';b.setAttribute('aria-pressed',String(an));b.textContent=txt;b.onclick=fn;return b
}
const höhe=(plan,p)=>{
 const [x,h,z]=p
 for(const [a,b,c,d,axis,lo,hi] of plan.rampen){
  if(x<a||x>b||z<c||z>d)continue
  const f=lo+(hi-lo)*(axis==='x'?(x-a)/(b-a):(z-c)/(d-c))
  if(Math.abs(h-f)<.02&&Math.abs(h-Math.max(lo,hi))>.02)return Math.min(lo,hi)
 }
 return vergleichshöhe(plan.ebenen.map(q=>q.y).sort((a,b)=>b-a).find(q=>q<=h+.02)??0)
}
function planbild(baum,n){
 const f=document.createElement('figure'),q=felder(baum)
 f.innerHTML='<figcaption><span>'+(!n?'Vorher · 18cd5fd':'Nachher · Umbau')+'</span><b>'+dez(q.quadratmeter)+' m²</b></figcaption><canvas width="1200" height="1000"></canvas><output class="meter"></output>'
 const c=f.querySelector('canvas'),info=f.querySelector('output'),zug=id==='zug'
 const band=zug?document.createElement('canvas'):c
 const g=band.getContext('2d')
 if(zug&&y>0)f.querySelector('figcaption span').textContent+=' · Dach '+dez(q.y)+' m'
 c.setAttribute('aria-label','Erreichbarer Grundriss '+daten[id][0]+', '+seiten[n]+', Höhe '+dez(y)+' m')
 const mw=Math.max(...pläne.map(p=>p.width)),md=Math.max(...pläne.map(p=>p.depth))
 // Ein Zug von 202 m Länge bleibt in vier benachbarten Abschnitten
 // lesbar. Den gleichen Ausschnitt und Massstab auf beiden Seiten halten.
 const sk=zug?15:Math.min(1080/mw,850/md),ox=((zug?300:1200)-mw*sk)/2,oz=zug?53:(935-md*sk)/2
 if(zug){band.width=300;band.height=55*4*sk+oz}
 const x=u=>u*sk+ox,z=v=>v*sk+oz
 g.fillStyle='#eceadf';g.fillRect(0,0,band.width,band.height)
 g.fillStyle='#d0d0c6';g.fillRect(ox,oz,baum.width*sk,baum.depth*sk)
 const mask=document.createElement('canvas'),s=baum.masche
 mask.width=Math.ceil(mw/s);mask.height=Math.ceil(md/s)
 const m=mask.getContext('2d'),data=m.createImageData(mask.width,mask.height),buf=new Uint32Array(data.data.buffer)
 const index=new Uint8Array(buf.length)
 function fläche(p,w){
  const bez=felder(p).zeilen
  for(let i=0;i<bez.length;i+=3){
   const k=bez[i]+bez[i+1]*mask.width
   for(let j=k;j<k+bez[i+2];j++)index[j]|=w
  }
 }
 fläche(baum,1);fläche(pläne[1-n]||baum,2)
 for(let j=0;j<buf.length;j++)if(index[j]&1){
  const [r,g,b]=index[j]===3?[255,253,243]:n?[176,225,205]:[248,195,171]
  data.data.set([r,g,b,255],j*4)
 }
 m.putImageData(data,0,0);g.imageSmoothingEnabled=false
 g.drawImage(mask,ox,oz,mask.width*s*sk,mask.height*s*sk)
 function linie(a,b,u,v,f,w=2){
  g.strokeStyle=f;g.lineWidth=w;g.beginPath();g.moveTo(x(a),z(b));g.lineTo(x(u),z(v));g.stroke()
 }
 g.font='bold 20px monospace';g.textAlign='center';g.fillStyle='#34413b'
 for(let i=0;i<=mw;i+=5){
  linie(i,0,i,md,i%10?'#20362d13':'#20362d27')
  if(i%10===0)g.fillText(i,x(i),oz-13)
 }
 for(let i=0;i<=md;i+=5){
  linie(0,i,mw,i,i%10?'#20362d13':'#20362d27')
  if(i%10===0&&(!zug||i%55!==0))g.fillText(i,ox-31,z(i)+7)
 }
 g.strokeStyle='#30453d';g.lineWidth=2;g.strokeRect(ox,oz,baum.width*sk,baum.depth*sk)
 for(const [a,b,c,d,axis,lo,hi] of baum.rampen)if(y===vergleichshöhe(Math.min(lo,hi))){
  const horizontal=axis==='x',n=Math.ceil((horizontal?b-a:d-c)*1.4)
  for(let k=0;k<n;k++){
   const u=a+k*(b-a)/n,v=c+k*(d-c)/n
   if(horizontal)linie(u,c,u,d,'#34473d50',2.6)
   else linie(a,v,b,v,'#34473d50',2.6)
  }
 }
 if($('fenster').checked)for(const [a,h,b,w,t,d] of baum.glas){
  if((q.y??y)+1.59<h-t/2||(q.y??y)+1.59>h+t/2)continue
  linie(a-w/2,b-d/2,a+w/2,b+d/2,'#dd9914',5)
 }
 g.lineCap='round';g.lineJoin='round'
 const symbole=[]
 function pfad(p,f,breite,gestrichelt=false,posten=false){
  g.strokeStyle=f;g.lineWidth=breite;g.beginPath()
  if(gestrichelt)g.setLineDash([12,10])
  let vor
  for(const q of p){
   if(höhe(baum,q)!==y){vor=null;continue}
   const [a,h,b]=q
   if(!vor||Math.hypot(a-vor[0],b-vor[2])>3.5&&!posten)g.moveTo(x(a),z(b))
   else g.lineTo(x(a),z(b))
   vor=q
  }
  g.stroke();g.setLineDash([])
 }
 if($('direkt').checked)pfad(baum.pfade[0],'#a8201d',6)
 if($('zweiter').checked)pfad(baum.pfade[1],'#0061ae',5,true)
 if($('wache').checked)for(const [name,a,h,b,dx,dz,runde] of baum.figuren){
  if(höhe(baum,[a,h,b])!==y)continue
  if(runde.length)pfad([[a,h,b],...runde.map(([u,v])=>[u,h,v]),[a,h,b]],'#754184',3.6,true,true)
  g.fillStyle='#754184';g.beginPath();g.arc(x(a),z(b),9,0,Math.PI*2);g.fill()
  const dir=Math.atan2(dz-b,dx-a)
  linie(a,b,a+Math.cos(dir)*22/sk,b+Math.sin(dir)*22/sk,'#754184',4)
  symbole.push([a,b,name])
 }
 for(const [k,[a,h,b]] of baum.punkt){
  if(!$('ziele').checked||!namen[k]||id==='druck'&&k==='air'||höhe(baum,[a,h-1,b])!==y)continue
  g.save();g.translate(x(a),z(b));g.rotate(Math.PI/4);g.fillStyle='#122d2a';g.fillRect(-10,-10,20,20);g.restore()
  symbole.push([a,b,namen[k]])
 }
 const eintrag=nutzung[id]?.[y]?.[alltag]
 if(n&&eintrag){
  const [name,,orte]=eintrag,licht=name==='Licht',farbe=farben[alltag]
  const punkte=licht?orte:stationsweg(baum,q,orte)
  g.strokeStyle=farbe;g.lineWidth=7;g.fillStyle=farbe;g.beginPath()
  if(!licht)for(const [a,b] of punkte)g.lineTo(x(a),z(b))
  g.stroke()
  for(const [a,b] of orte){
   symbole.push([a,b,name]);g.beginPath();g.arc(x(a),z(b),11,0,Math.PI*2);g.fill()
   if(licht)for(let i=0;i<8;i++){
    const dx=Math.cos(i*Math.PI/4)/sk,dz=Math.sin(i*Math.PI/4)/sk
    linie(a+14*dx,b+14*dz,a+22*dx,b+22*dz,farbe,4)
   }
  }
 }
 const [xx,yy,zz]=baum.anfang
 if(y===yy){
  g.fillStyle='#102d28';g.beginPath();g.moveTo(x(xx),z(zz)-16);g.lineTo(x(xx)-14,z(zz)+13);g.lineTo(x(xx)+14,z(zz)+13);g.fill()
  symbole.push([xx,zz,'Start'])
 }
 const ziel=c.getContext('2d')
 if(zug){
  ziel.fillStyle='#eceadf';ziel.fillRect(0,0,c.width,c.height)
  ziel.textAlign='center';ziel.font='bold 21px monospace'
  for(let i=0;i<4;i++){
   ziel.fillStyle='#182d28'
   const von=55*i,ende=Math.min(von+55,baum.depth)
   if(ende<=von)continue
   ziel.fillText(von+' – '+ende+' m',i*300+150,33)
   const länge=(ende-von)*sk+1
   ziel.drawImage(band,0,oz+von*sk,300,länge,i*300,oz,300,länge)
  }
 }
 ziel.fillStyle='#182d28';ziel.font='bold 23px monospace';ziel.textAlign='left'
 const schritt=Math.min(10,Math.max(1,Math.floor(200/sk)))
 ziel.fillRect(55,951,schritt*sk,7)
 ziel.fillRect(55,945,4,16);ziel.fillRect(55+schritt*sk-4,945,4,16)
 ziel.fillText(schritt+' m',70+schritt*sk,963)
 ziel.textAlign='right';ziel.fillText('N ↑',1140,964)
 const text=dez(baum.width)+' × '+dez(baum.depth)+' m · '+baum.proben.length+' Messstände'
 info.textContent=text
 c.onpointermove=c.onpointerdown=e=>{
  const b=c.getBoundingClientRect(),px=(e.clientX-b.left)*c.width/b.width
  const nr=zug?Math.floor(px/300):0,u=(px-300*nr-ox)/sk,v=((e.clientY-b.top)*c.height/b.height-oz)/sk+nr*55
  const next=symbole.map(([a,b,name])=>[Math.hypot(u-a,v-b),name]).sort((a,b)=>a[0]-b[0])[0]
  info.textContent='x '+dez(u)+' m / z '+dez(v)+' m'+(next?.[0]*sk<65?' · '+next[1]:'')
 }
 c.onpointerleave=()=>info.textContent=text
 return f
}
function zeichnen(){
 $('stock').replaceChildren(...grössen.map(h=>{
  const stufe=id==='tower'?'Etage '+(18+h/5):h===0?'Boden':id==='zug'?'Dach':('+'+dez(h)+' m')
  return schalter(stufe,y===h,()=>{location.hash=id+'/'+h})
 }))
 const arbeit=pläne[1]&&nutzung[id]?.[y]||[]
 $('betriebswege').replaceChildren(...arbeit.map(([name,beschreibung],i)=>{
  const l=document.createElement('label'),feld=document.createElement('input'),rolle=document.createElement('span')
  feld.type='checkbox';feld.checked=alltag===i
  feld.onchange=()=>{alltag=feld.checked?i:-1;zeichnen();$('betriebswege').children[i].firstChild.focus({preventScroll:true})}
  l.style.setProperty('--farbe',farben[i]);rolle.textContent=name
  l.append(feld,rolle,' · '+beschreibung)
  return l
 }))
 $('betriebswege').hidden=!arbeit.length
 const vor=felder(pläne[0]).quadratmeter,nach=felder(pläne[1]).quadratmeter
 $('mass').textContent=!pläne[1]?'Ausgangsplan':dez(vor)+' → '+dez(nach)+' m²  ('+(nach>vor?'+':'')+dez(nach-vor)+' m²)'
 $('plaene').replaceChildren(...pläne.map(planbild))
}
function bilder(){
 for(const b of $('profil').children)b.setAttribute('aria-pressed',String(b.dataset.profil===profil))
 const box=$('fotos'),tabelle=document.querySelector('tbody')
 box.replaceChildren();tabelle.replaceChildren()
 const daten=messungen[profil]
 if(bestand||!daten?.[0]?.[id]||!daten?.[1]?.[id]){
  $('zuFotos').hidden=$('bilder').hidden=$('zahlen').hidden=true
  return
 }
 $('zuFotos').hidden=$('bilder').hidden=$('zahlen').hidden=false
 const gerät=daten[1]
 $('geraet').textContent='Chrome '+gerät.browser+' · '+gerät.fenster.join(' × ')+' · '+(profil==='quer'?'emuliertes Touchgerät, niedrige Details':'Desktop')+' · '+gerät.bilder+' Bilder pro Ausschnitt. '+gerät.gpu
 for(let k=0;k<2;k++)for(const [n,stand] of seiten.entries()){
  const m=daten[n][id][k]
  const name=stand+' · '+(k?'Begegnung':'Eingang')
  const foto=document.createElement('figure'),teil=id+'-'+k+'-'+profil+'-'+stand+'.jpg'
  foto.innerHTML='<figcaption>'+name+'<b>↗ Original</b></figcaption><a><img alt=""></a><span class="meter"></span>'
  const a=foto.querySelector('a'),img=a.querySelector('img')
  img.width=gerät.fenster[0];img.height=gerät.fenster[1]
  a.href=img.src=teil;img.alt=window.document.title+' · '+name
  foto.querySelector('.meter').textContent='Standpunkt x / y / z   '+m.kamera.slice(0,3).map(v=>dez(v,2)).join(' / ')+' m · Augenhöhe '+dez(m.augenhoehe,2)+' m · Bild '+m.pixel.join(' × ')
  box.append(foto)
  const tr=tabelle.insertRow()
  for(const text of [name,m.times.slice(0,2).map(v=>dez(v,2)).join(' / '),dez(m.calls[0]),dez(m.ms[0],2),m.pfade+' / '+m.knoten,m.suche?dez(m.suche.median,2)+' / '+m.suche.knoten:'–',m.heapMB])tr.insertCell().textContent=text
 }
}
const messungen={}
async function wähle(){
 const [ort,etage]=location.hash.slice(1).split('/')
 const neu=ids.includes(ort)?ort:'port'
 if(neu!==id){
  const g=++generation
  const vergleich=!bestand&&messungen.desktop[1][neu]
  const stand=await Promise.all((vergleich?seiten:['vorher']).map(v=>holen(neu+'-'+v)))
  if(g!==generation)return
  id=neu;pläne=stand;grössen=[...new Set(pläne.flatMap(p=>p.ebenen.map(e=>vergleichshöhe(e.y))))].sort((a,b)=>a-b)
  const [name,raum,weg]=daten[id]
  $('ort').value=id;$('titel').textContent=name;$('alltag').textContent=raum;$('weg').textContent=weg
  $('serie').textContent='Werkplan '+String(ids.indexOf(id)+1).padStart(2,'0')+' / 12 · Grundriss und Laufwege'
  document.title=name+' · Werkpläne · FEHLDRUCK'
  bilder()
 }
 alltag=-1;y=grössen.includes(vergleichshöhe(+etage))?vergleichshöhe(+etage):grössen[0];zeichnen()
}
for(const b of $('profil').children)b.onclick=()=>{profil=b.dataset.profil;bilder()}
for(const e of document.querySelectorAll('input'))e.onchange=zeichnen
$('ort').onchange=e=>{location.hash=e.target.value}
$('zuFotos').onclick=e=>{e.preventDefault();$('bilder').scrollIntoView()}
$('obenLink').onclick=e=>{e.preventDefault();window.scrollTo(0,0)}
async function starten(){
 if(!bestand)await Promise.all(['desktop','quer'].map(async p=>messungen[p]=await Promise.all(seiten.map(s=>holen(s+'-'+p)))))
 addEventListener('hashchange',wähle)
 await wähle()
}
starten().catch(e=>{$('mass').textContent='Plandaten konnten nicht geladen werden. Bitte über den lokalen Server öffnen.';console.error(e)})
