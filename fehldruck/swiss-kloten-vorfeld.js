import {gateLift} from './layout.js'
import {nachtBau,nachtBild} from './swiss-kloten-nachtschicht.js'
import {zollBau,zollBild} from './swiss-kloten-zoll.js'
import {ladeboden,ladebild} from './swiss-kloten-ladeboden.js'
import {serviceBau,serviceBild} from './swiss-kloten-service.js'
import {werkdienstBau,werkdienstBild} from './swiss-kloten-werkdienst.js'
import {betriebsrand,hallenbild} from './swiss-kloten-rand.js'

// Kloten, Südseite. Alle Masse in Metern. Der Vorfeldbus hält in seiner
// eigenen Bucht. Seitentor und Ausfahrt R17 behalten ihre Fahrspuren.
const blau=0x174762,ox=0xa93229,blech=0x64727a,stahl=0x35434d,gummi=0x212933,
 hell=0xe1e8de,gelb=0xffbd37,licht=0xd7f7ff,gruen=0x116954,rot=0xf14532
const P=Math.PI,R=P/2
const bus={x:190,z:73,w:12.4,d:2.74,h:3.01}
const zug={x:211.37,z:96.34,w:2.66,d:1.37,h:1.89}
const masten=[[111,69],[110,104],[203,69],[193,126]]

// Der Standardhub benötigt 0,58 s. Der vordere Stossfänger erreicht die
// Schwelle selbst bei ungebremster Fahrt erst nach gut einer Sekunde.
export const rolltor='klotenR17'

export function vorfeld(m,{P,L,N}){
 // Die alte Diagonale traf die äusserste Ecke der Fahrzeughalle. Der neue
 // Vorplatz führt von beiden Seiten gerade an die jeweilige Öffnung heran.
 P('Bodenstrom',146,104.6,0,4)
 L('Standplatz|Bodenstrom|Flügel',6,'walk')
 P('Frachtwaage',246,185,0,5)
 P('Verladehof',208,234,0,5)
 P('Prüfstand West',151,236,0,5)
 P('Hof Werkdienst',180.8,241.2,0,5)
 P('Remisengang',253.6,113.6,0,5)
 P('Wartungstor',270,125,0,5)
 L('Busausgang|Remisengang|Wartungstor|Hangarwerkstatt',5,'walk')
 P('Werkzeugausgabe',135,177.5,0,5)
 P('Wartungsbucht',143,187.5,0,5)
 P('Prüfpassage',146,211,0,5)
 L('Werkzeugausgabe|Wartungsbucht|Prüfpassage|Prüfstand West',4.8,'walk')
 L('Werkzeugausgabe|Werkzeuggang',5,'walk')
 P('Übergabe West',185,236,0,5)
 P('Kulissenrampe',198,225.8,0,5)
 L('Hof Werkdienst|Übergabe West|Kulissenrampe|Verladehof',4.8,'walk')
 L('Frachtannahme|Frachtwaage|Frachthangar',9,'walk')
 L('Kulisse|Verladehof|Fahrzeughalle',9,'walk')
 L('Werkzeuggang|Prüfstand West|Motorenprüfung|Hof Werkdienst|Fahrzeughalle',5,'walk')
 N.Fahrzeughalle.portal=7.24
 N.Hangarwerkstatt.portal=5.6
 N.Motorenprüfung.klang='rotary'
 N.Geräteausgabe.klang='office'
}

export function vorfeldBau(m){
 // Fugen an den tatsächlichen Aussenkanten der Räume. Der Belag liefert
 // sowohl die Trefferfläche als auch den Bodenindex, ohne Wegpunkte zu erzeugen.
 const platte=(ort,l,r,t,v,phase=4,farbe=0x626b70)=>{
  m.trottoirs.push({name:ort,x:(l+r)/2,z:(t+v)/2,y:0,w:r-l,d:v-t,phase,farbe,stil:4,mat:'concrete'})
  m.decks.push([l,r,t,v,0])
 }
 platte('Standplatz',104,224.5,61,65.5)
 platte('Flieger',166,201,65.5,108.5)
 platte('Vorfeld',201,249,65.5,86.5)
 platte('Busausgang',224.5,255.5,65,65.5)
 platte('Vorfeldbogen',104,201,108.5,131)
 platte('Vorfeld',201,249,127.5,131)
 platte('Geräteausgabe',125,152,131,138)
 platte('Busausgang',249,255.5,65.5,86.5)
 platte('Serviceweg',255.5,298,43,86.5,5)
 platte('Serviceweg',249,274,86.5,139.5,5)
 platte('Hangarwerkstatt',274,298,86.5,110.5,5)
 platte('Hangarwerkstatt',255.5,316.5,139.5,174,5)
 platte('Frachtannahme',201,249,131,147.5)
 platte('Frachtannahme',201,210,147.5,166.5)
 platte('Frachtannahme',240,249,147.5,166.5)
 platte('Frachtwaage',249,255.5,139.5,166.5,5)
 platte('Frachtwaage',210,255.5,166.5,220,5)
 platte('Verladehof',207,254,220,240,5)
 platte('Seitentor',316.5,328,188.5,205.5,5)
 platte('Prüfstand West',141.5,156.5,229.5,244.5,5)
 platte('Hof Werkdienst',175.5,186,238,253,5)
 platte('Übergabe West',175.5,186,225,238,5)
 platte('Verladehof',186,207,225,240,5)
 platte('Wartungsbucht',137.5,151,177.5,196,5)
 platte('Prüfpassage',137.5,151,196,213,5)
 platte('Werkzeuggang',132.5,137.5,162,213,5)
 platte('Prüfstand West',131.9,153.5,213,229.5,5)
 const teil=(id,x,y,z,w,h,d,farbe,stil=6,mat='metal')=>{
  const b={id,kind:'sbau',bau:true,x,y,z,w,h,d,farbe,stil,mat}
  m.solids.push(b)
  return b
 }
 // Das Rolltor bleibt im normalen Wandindex. space.obstacle und die
 // Darstellung verwenden gemeinsam den Zeitpunkt der Abfahrt.
 const tor=teil('Rolltor R17',206,1.935,274,7.21,3.87,.13,blech)
 Object.assign(tor,{kind:'shutter',gate:rolltor,modell:true})
 // Die zwei angrenzenden Remisen aus swiss-ortskanten.js stehen nun am
 // begehbaren Hof. Ihre vorhandenen Fassaden schliessen den Hof physisch.
 teil('Frachtremise',199.1,4.15,161,17,8.3,29.3,blech).modell=true
 teil('Busremise',264.4,5.55,95,12,11.1,35,blech).modell=true
 for(const [id,{x,z,w,d,h}] of [['Linienbus B14',bus],['Gepäckschlepper',zug]]){
  teil(id,x,h/2,z,w,h,d,blech).modell=true
 }
 // Die Fachwerkstützen der bestehenden Hangarzeichnung stehen neben den
 // Schiebetoren. Der breitere Betonsockel sitzt auf der Bodenplatte.
 for(const x of [256.5,315.5])for(const z of [177,181.8,203.5,208]){
  teil('Bindersockel',x,.4,z,.52,.8,.62,stahl).modell=true
  teil('Dachbinder',x,5.705,z,.27,9.81,.32,stahl).modell=true
 }
 // Die dünne Finne deckt in fünf Höhen den geneigten Umriss ab.
 for(let i=0;i<5;i++)teil('Seitenleitwerk',176.18+.83*i,5.46+1.91*i,87,5.86,1.91,.43,blau).modell=true
 for(const [x,z] of masten)teil('Vorfeldmast',x,6,z,.32,12,.32,stahl)
 // Ein kurzer Lichtgang und ein gedeckter Montageplatz, beide offen zum
 // Werkzeuggang. Unterbrechungen in der Blechwand sind echte Fenster.
 const dach=(id,x,z,w,d,h)=>{
  teil(id,x,h+.09,z,w,.18,d,stahl)
  m.schutz.push({x,y:h/2,z,w,d,h,klang:'tube'})
 }
 dach('Werkdienst',135,187.5,5.18,51,3.47)
 for(const j of [-1,1]){
  const x=135+2.49*j
  for(const z of j===1?[170.5,204.5]:[187.5]){
   teil('Sockel Werkdienst',x,.51,z,.18,1.02,j===1?17:51,blech)
   teil('Fensterriegel',x,3,z,.18,.94,j===1?17:51,stahl)
  }
  for(let i=0;i<6;i++){
   if(j===1&&(i===2||i===3))continue
   const z=166.25+8.5*i
   if((i+j+1)%3===0)teil('Kabelschacht',x,1.775,z,.18,1.51,8.5,blech)
   else{
    teil('Werkstattglas',x,1.775,z,.095,1.51,8.5,0x78b0b8,8,'glass').kind='sglass'
    for(let a=-2;a<=1;a++)teil('Pfosten',x,1.775,z+a*2.125,.14,1.51,.07,stahl)
   }
  }
 }
 teil('Rollplatte',283.56,.165,180.9,2.56,.33,1.8,stahl).modell=true
 teil('Montagetisch',133.02,.47,189,.94,.94,3.8,blech)
 teil('Abgenommenes Rad',136.89,.52,202,1.02,1.04,1.08,blech).modell=true
 dach('Annahme',217.4,153.25,12.4,11.3,4.97)
 nachtBau(m,teil,dach)
 zollBau(teil)
 ladeboden(m,teil)
 serviceBau(teil,dach)
 werkdienstBau(m,teil)
 for(const x of [211.5,223.3])for(const z of [148,158.5])teil('Stütze Annahme',x,2.485,z,.29,4.97,.29,stahl)
 // Kranz, Sturz und Durchfahrt folgen den Schnitten aus dem Wandplan. Die
 // Träger laufen bis an die Dachhaut, die Zargen liegen neben dem Durchgang.
 for(const [name,hoehe] of [['Frachthangar',6.5],['Fahrzeughalle',3.87],['Hangarwerkstatt',3.22],
  ['Geräteausgabe',2.68],['Motorenprüfung',3.12]]){
  const r=m.nodes[name]
  for(const [seite,oeffnungen] of Object.entries(r.sides)){
   const quer='NS'.includes(seite),v='NW'.includes(seite)?-1:1
   for(const [l,u] of oeffnungen){
    const achse=(quer?r.z:r.x)+v*(quer?r.d:r.w)/2
    const rahmen=(id,p,y,w,h,d,f,stil)=>teil(id,quer?p:achse,y,quer?achse:p,quer?w:d,h,quer?d:w,f,stil)
    rahmen('Torsturz '+name,(l+u)/2,(r.h+hoehe)/2,u-l,r.h-hoehe,.24,blech)
    for(const a of [l-.109,u+.109])rahmen('Zarge '+name,a,hoehe/2,.216,hoehe,.27,gelb,11)
   }
  }
 }
}

// Kurze Wegweiser und Torkennungen teilen den Druckbogen mit den bestehenden
// Flughafenanzeigen. Kleine Kacheln genügen auch bei den hohen Toren.
function tafel(k,text,x,y,z,w,h,a,grund=blau){
 const bild=k.stamp('Kloten/Boden/'+text+'/'+grund,w/h,(g,W,H)=>{
  g.fillStyle='#'+grund.toString(16).padStart(6,'0');g.fillRect(0,0,W,H)
  g.fillStyle='#f3f7f4';g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+Math.round(.8*H)+'px Arial';g.fillText(text,W/2,H*.52,W*.93)
 },text.length>21?32:28)
 k.poster(bild,x,y,z,w,h,a)
}

function standplatz(k,m,bewegt){
 const {box:B,flat:F,cyl:C,wire:W}=k
 // Rollgasse, Haltelinien vor dem Kabinenzugang und unterbrochene
 // Schutzlinie zwischen Fussweg und dem heranfahrenden Vorfeldbus.
 for(const z of [66.8,107.3,125.5])F(177,.016,z,139,.13,hell)
 for(const x of [142,184,223])for(const z of [80,94])F(x,.018,z,.235,11.4,gelb)
 for(let x=108;x<245;x+=5.2)F(x,.023,112.5,3.36,.15,gelb)
 for(const x of [141.1,141.54,184.45])F(x,.021,87,.18,4.3,gelb)
 for(const j of [-1,1]){
  F(126,.017,87+j*2.1,36,.15,hell)
  F(189.8,.018,73+j*2.33,15.98,.14,hell)
  for(let i=0;i<10;i++)F(126+i*.83,.022,87+j*1.03,.45,1.41,hell)
 }
 for(const [x,z] of masten){
  const richtung=z<87?1:-1
  B(x,12.05,z,3.6,.21,.58,stahl)
  for(const dx of [-1.3,0,1.3]){
   B(x+dx,11.73,z,.99,.74,.42,gummi,6,-richtung*.58)
   B(x+dx,11.62,z+richtung*.19,.87,.54,.09,licht,12,-richtung*.58)
  }
  F(x,.03,z+richtung*9,19,24,0xadd1e6,13)
 }
 // Leuchten und Entwässerungsrinnen zwischen Tunnelmund und Standplatz.
 for(const j of [-1,1]){
  F(78.36,.017,87+j*3.37,49.87,.17,gelb)
  F(78.36,.019,87+j*3.77,49.87,.28,stahl,7)
  for(let x=55.3;x<104;x+=6.25){
   B(x,.043,87+j*3.65,.51,.085,.3,blech,6)
   B(x-.249,.064,87+j*3.65,.047,.078,.26,licht,12)
   F(x,.021,87+j*3.62,2.62,1.76,0x8bd0ff,13)
  }
 }
 // Die Richtung ist vor der Gabelung am Standplatz schon vom Tunnel
 // aus erkennbar. Die beiden Pfosten tragen auch die Platzbeleuchtung.
 for(const z of [69,104])W(z===69?111:110,8.7,z,110.5,7.42,87,.088,stahl)
 B(110.5,7.03,87,.23,2.87,11.46,stahl,6)
 tafel(k,'↑   B 14    /    CARGO',110.36,7.68,87,11,1.17,-R)
 tafel(k,'WERKDIENST    ↗',110.36,6.38,87,11,1.17,-R,gruen)
 // Das Leitwerk sitzt auf dem vorhandenen Rumpf. Bänder, Gegenlichtkante
 // und das Bergzeichen sind von beiden Seiten und schräg von vorne lesbar.
 const {x,z}=m.flugzeug
 const leitwerk=k.begin(x+15.25,9.09,z)
 B(x+15.25,9.09,z,6.43,10.56,.43,0x08687a,6,0,0,-.41)
 B(x+16.05,5.13,z,3.43,.27,13.82,hell,6)
 B(x+17.29,13.84,z,6.46,.65,.46,gelb,12,0,0,-.41)
 B(x+18.32,13.51,z,.37,.19,.47,rot,12)
 for(const j of [-1,1]){
  const zz=z+j*.244
  W(x+13.3,8.05,zz,x+15.9,11.95,zz,.57,hell,'box',12)
  W(x+15.73,11.93,zz,x+17.47,9.1,zz,.57,hell,'box',12)
  W(x+16.7,9.68,zz,x+17.94,11.4,zz,.43,gelb,'box',12)
  B(x+15.06,6.88,zz,5.87,.49,.045,gelb,12,0,0,-.41)
 }
 k.end()
 // Nur die zwölf Teile am Heck sind von der 304 m entfernten Galerie
 // aus noch zu sehen. Die übrigen Ausstattungsgruppen bleiben bei 240 m.
 // Erst nach pressKit.finish() existiert das instanzierte Material.
 let gesetzt=false
 bewegt.push(()=>{
  if(gesetzt||!leitwerk.children?.length)return
  const {vertexShader}=leitwerk.children[0].material
  const lack=new globalThis.THREE.ShaderMaterial({vertexShader,fragmentShader:`
   varying vec3 world,norm;
   varying vec4 dye;
   void main(){
    float licht=dye.a==12.?1.:.78+.19*max(.0,norm.y);
    float nebel=.81*smoothstep(40.,410.,distance(world,cameraPosition));
    gl_FragColor=vec4(mix(licht*dye.rgb,vec3(.263,.333,.380),nebel),1.);
   }`})
  for(const teil of leitwerk.children)teil.material=lack
  gesetzt=true
 })
 for(const j of [-1,1]){
  B(x,2.94,z+j*2.667,32.35,.26,.071,0x106478,6)
  B(x,3.28,z+j*2.67,32.35,.068,.08,licht,12)
  B(x-16.24,1.6,z+j*2.584,.098,3.12,.205,licht,12)
  B(x+1.3,4.7,z+j*23.63,2.24,.16,.19,j===1?rot:0x49ebbb,12)
  C(x-3.76,2.14,z+10.25*j,2.85,.07,2.85,blech,6,0,0,R)
  C(x-3.786,2.14,z+10.25*j,2.62,.06,2.62,0xb1ced5,12,0,0,R)
  C(x-3.84,2.14,z+10.25*j,2.4,.08,2.4,gummi,6,0,0,R)
  C(x-3.929,2.14,z+10.25*j,.66,.14,.66,hell,6,0,0,R)
 }
 // Die hohe Cockpitverglasung und der gelbe Rand fassen die offene
 // Ladeluke ein. Die Mittelgasse der Kabine bleibt in voller Breite frei.
 for(const j of [-1,1]){
  B(x-16.304,4.01,z+j*.861,.092,.64,1.58,0x162c3c,6,0,0,-.043)
  B(x-16.362,4.176,z+j*.861,.038,.061,1.55,0x80c9d6,12)
  B(x-16.32,3.67,z+j*2.08,.072,.323,.42,gelb,12)
  B(x-16.32,2.76,z+j*2.54,.094,.63,.25,gelb,11)
 }
 B(x-16.319,3.47,z,.085,.099,4.05,gelb,12)
 F(x,.028,z,38.5,16.5,0xd4f2ff,13)
 // Der abgestellte Bus ist vom dynamischen Nachrücker aus der Busgarage
 // getrennt. Sein gelbes Dach und die schwarze Fensterfläche lesen sich
 // schon vom Tunnel aus als eine einzige Silhouette.
 {
  const {x,z,w,d}=bus
  B(x,1.05,z,w,1.34,d,hell,6)
  B(x,2.18,z,w-.1,1.15,d-.04,0x223c4b)
  B(x,2.861,z,w,.26,d,gelb,6)
  for(const j of [-1,1]){
   B(x,1.31,z+j*1.38,w,.34,.035,blau)
   for(let i=-5;i<6;i++)B(x+i*1.15,2.16,z+j*1.34,.09,1.16,.062,blech)
   for(const a of [-4.4,3.84]){
    C(x+a,.5,z+j*1.27,.992,.31,.992,gummi,4,R)
    C(x+a,.5,z+j*1.44,.478,.07,.478,blech,6,R)
   }
   B(x-6.205,.93,z+j*.92,.04,.23,.45,licht,12)
  }
  tafel(k,'B 14   ·   PAUSE',x-6.17,2.4,z,2.51,.51,-R,gummi)
  k.shade(x,.014,z,13.2,3.67)
 }
 {
  const {x,z,w,d}=zug
  B(x,.64,z,w,.81,d,gelb,6)
  B(x-.24,1.41,z,1.29,.78,d-.11,0x2b4250)
  B(x-.24,1.82,z,1.45,.139,d,gelb,6)
  for(const j of [-1,1])for(const a of [-.85,.85]){
   C(x+a,.325,z+j*.61,.65,.22,.65,gummi,4,R)
   C(x+a,.325,z+j*.738,.29,.04,.29,blech,6,R)
  }
  // Die Zugstangen enden an den Wagen aus dem Stellplan.
  let ende=x+w/2
  for(const p of m.props.filter(p=>p.room==='Vorfeld'&&p.type==='wagenzug'&&Math.abs(p.z-z)<.1).sort((a,b)=>a.x-b.x)){
   W(ende,.41,z,p.x-p.w/2,.41,p.z,.106,stahl)
   ende=p.x+p.w/2
  }
 }
}

function hangar(k,m){
 const {box:B,flat:F,wire:W}=k
 // Nummer und Ausfahrtsrichtung hängen am selben Sturz. Die Frachtannahme
 // hat eine freie dritte Stellfläche und Abrieb zur zuletzt beladenen ULD.
 for(const [seite,nr,titel] of [['N','01','FRACHT   /   CARGO'],['E','02','SCHLEPPER'],
    ['W','03','ANNAHME'],['W','04','FAHRZEUGHALLE   ↑']]){
  const [a,b]=m.nodes.Frachthangar.sides[seite].find(([l])=>seite!=='W'||(l>200)===(nr==='04')),v=(a+b)/2
  const x=seite==='N'?v:seite==='W'?255.5:316.5,z=seite==='N'?174:v
  const winkel=seite==='N'?P:seite==='W'?-R:R
  for(const j of [-1,1]){
   const X=x+Math.sin(winkel)*.14*j,Z=z+Math.cos(winkel)*.14*j,alpha=j===1?winkel:winkel+P
   const hof=nr==='04'&&j===1
   tafel(k,nr+'    '+(hof?'FRACHTHANGAR':titel),X,7.72,Z,8.9,1.69,alpha,nr==='04'&&!hof?gruen:blau)
   if(hof){
    // Der Kasten liegt vor dem senkrechten Fassadenbinder.
    B(X-.14,5.09,a-2.94,.184,1.02,5.47,stahl,6)
    tafel(k,'↘   FAHRZEUGHALLE',X-.263,5.09,a-2.94,5.36,.94,alpha,gruen)
   }
   B(X,6.69,Z,8.72,.145,.09,licht,12,0,winkel)
  }
 }
 for(const x of [274,286,298,310])for(const j of [-1,1])F(x+j*4,.023,181,.14,12,gelb)
 for(const x of [218.2,225,231.8])for(const j of [-1,1])F(x+j*2.85,.023,153,.139,8.9,gelb)
 for(const j of [-1,1]){
  B(217.4,4.354,153.25+j*5.56,12.37,1.2,.22,blau)
  tafel(k,'03    FRACHTANNAHME   /   CARGO',217.4,4.36,153.25+j*5.69,11.7,1.06,j===1?0:P)
  B(217.4,4.78,153.25+j*3.12,10.4,.13,.29,licht,12)
  for(let i=0;i<7;i++)F(284.8+j*.61,.029,173.2+i*1.68,.17,1.53,0x3a4041,4)
 }
 // Zwei verschiedene Reststücke der verladenen Kulisse auf der Rollplatte.
 B(283.56,.15,180.9,2.56,.28,1.8,stahl,6)
 B(283.56,.306,180.9,2.35,.047,1.64,0xbe9b63,19)
 for(const j of [-1,1])B(283.56+j*.79,.345,180.9,.124,.051,1.69,gelb)
 W(282.7,.38,180.2,283.4,.025,178.88,.05,ox)
 W(283.4,.025,178.88,282.63,.025,177.42,.05,ox)
 for(const [name,y,text] of [['Hangarwerkstatt',3.68,'01   ↑   CARGO'],['Geräteausgabe',3.09,'WERKDIENST   ↑']]){
  const r=m.nodes[name],[l,u]=r.sides.N[0]
  tafel(k,text,(l+u)/2,y,r.z-r.d/2-.149,u-l,.68,P)
 }
 for(const z of [166,174,182,190,198,206,212]){
  B(135,3.28,z,4.99,.23,.19,blech,6)
  B(135,3.14,z,1.42,.073,.19,z===190?0xffda90:0x96c4c8,12)
  F(135,.016,z,3.65,5.08,0x90aaaf,13)
 }
 for(const x of [133.97,136.03])F(x,.015,187,.109,49,0xdaae59)
 // Montagebank mit offenen Ringschlüsseln, ausgebautem Rad und Prüfleuchte.
 B(133.02,.969,189,.96,.063,3.81,0xb5895e,19)
 for(let i=0;i<3;i++){
  const z=188.15+i*.48
  W(132.92,1.042,z,133.31,1.042,z+.08,.067,hell,'box')
  k.halo(132.87,1.046,z,.178,.178,.042,hell,6,R)
 }
 B(132.7,1.46,190.49,.08,.92,.08,stahl)
 B(132.95,1.93,190.49,.66,.12,.28,gelb)
 B(132.95,1.86,190.49,.55,.04,.18,licht,12)
 k.cyl(136.89,.52,202,1.04,.52,1.04,gummi,4,0,0,R)
 k.cyl(136.61,.52,202,.55,.14,.55,blech,6,0,0,R)
 B(136.89,.09,202.38,.92,.17,.33,gelb,11)
 for(const [seite,label] of [['W','MOTORENPRÜFUNG'],['E','↑ FAHRZEUGHALLE']]){
  const [a,b]=m.nodes.Motorenprüfung.sides[seite][0]
  tafel(k,label,(seite==='W'?156.5:175.5)-.143,3.84,(a+b)/2,3.58,.69,-R,seite==='W'?blau:gruen)
 }
 // Ein roter Hebezug über dem vorhandenen Triebwerk.
 const trieb=m.props.find(p=>p.room==='Motorenprüfung'&&p.type==='trieb')
 if(trieb){
  const {x,z,h}=trieb
  B(x,4.16,z,.28,.36,6.48,ox,6)
  for(const j of [-1,1])W(x,4.07,z,x,h-.02,z+j*.886,.059,gelb)
  B(x,3.92,z,.52,.39,.72,gelb,11)
 }
}

function fahrzeughalle(k,bewegt){
 const {box:B}=k
 // Markierung der Fahrertür am bestehenden car1 aus swiss-fuhrpark.js.
 for(const x of [206.94,209.92])k.flat(x,.024,257.7,.12,5.9,hell)
 k.flat(208.43,.024,254.75,3.1,.12,hell)
 tafel(k,'LUZERN   /   A4',206,4.49,273.85,4.71,.69,P,gruen)
 // Anker an der oberen Kante. Physik und Zeichnung lesen dasselbe Profil.
 const tor=k.begin(206,3.87,274)
 B(206,1.935,274,7.21,3.87,.13,blech,6)
 for(let i=0;i<11;i++)B(206,.175+i*.34,274,7.19,.036,.141,stahl)
 B(206,.23,274,7.215,.37,.16,gelb,11)
 k.end()
 bewegt.push(s=>{
  const hub=gateLift(s,rolltor)
  tor.visible=hub<.994
  tor.scale.y=1-hub
 })
 // Die grünen Leuchten auf den Pfosten bleiben frei.
 B(206,3.94,274,7.27,.142,.38,stahl)
}

export function vorfeldBild(k,m,bewegt){
 nachtBild(k,m,tafel)
 standplatz(k,m,bewegt)
 hangar(k,m)
 fahrzeughalle(k,bewegt)
 zollBild(k,tafel,bewegt)
 ladebild(k,m,tafel)
 serviceBild(k,tafel)
 werkdienstBild(k,m,tafel)
 betriebsrand(k,tafel)
 hallenbild(k,m,tafel)
}
