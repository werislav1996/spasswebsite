// Spuren der Nachtschicht. Alle Bewegungen lassen sich aus dem bestehenden
// Spielstand rekonstruieren, auch nach einem Sprung zum letzten Kontrollpunkt.
import {botenZeit,doppelanschlag,gateLift} from './layout.js'
import {black,charcoal,slate,steel,paper,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,honig=0xf9b958,blau=0x204a57

function botenstand(k,moving){
 const {box,ell,cyl,flat,wire,sign,begin,end,shade}=k
 shade(72,0,82,4.1,2.4)
 // Der Schaukasten am rechten Pfosten erhält dieselbe Zeitung wie der Kiosk.
 box(72,.45,82,3.4,.9,1.8,blau,6)
 box(72,1.55,82.83,3.4,1.34,.14,slate,17)
 box(72,2.32,82,3.59,.2,2.02,charcoal,6)
 box(72,2.205,81.47,2.93,.045,.23,paper,12)
 for(const x of [70.38,73.62])box(x,1.54,82,.16,1.32,1.8,steel,7)
 box(72,.9,81.49,3.29,.08,.85,steel)
 box(72,1.56,81.19,3.14,1.21,.045,0x81bcce,8)
 box(72.98,1.45,81.158,.94,1.14,.13,black)
 sign('MORGENROT   /   TOUR 17',72,2.32,80.978,3.25,.186,P,paper,ox)
 sign('ZUSTELLUNG',71.49,.53,81.085,1.76,.31,P,paper,blau)
 for(let i=0;i<7;i++)box(72.96,.425,81.08,.98,.032,.064,black,0,0,0,(i-3)*.14)
 // Verschnürte Touren und gelbe Abholscheine.
 for(let j=0;j<3;j++){
  const x=70.86+j*.61,h=[.48,.17,.25][j]
  box(x,.94+h/2,81.61,.54,h,.61,paper,14)
  for(const a of [-1,1])box(x+a*.154,.944+h/2,81.61,.022,h+.014,.63,ox)
  box(x,.953+h,81.59,.24,.009,.16,honig,0,0,.2)
 }
 for(let i=0;i<9;i++)box(70.84+i*.25,1.63,82.72,.183,.251,.063,i%4?paper:honig,14,0,0,.07*Math.sin(i))
 // Der Bote verschiebt den Stapel hinter der durchgehenden Scheibe.
 const bote=begin(71.46,1.41,82.04)
 box(71.46,1.26,82.04,.5,.63,.33,blau,17)
 box(71.46,1.35,81.862,.47,.092,.023,honig,11)
 ell(71.46,1.737,82.03,.32,.392,.32,0xab7155)
 cyl(71.46,1.899,82.03,.376,.15,.376,ox)
 box(71.46,1.844,81.869,.355,.041,.216,red)
 for(const a of [-1,1]){
  const x=71.46+.269*a
  box(71.46+.069*a,1.744,81.876,.113,.065,.025,black)
  wire(x,1.494,82.04,x+.096*a,1.248,81.85,.138,blau)
  wire(x+.096*a,1.248,81.85,x-.071*a,1.318,81.62,.118,blau)
  ell(x-.071*a,1.318,81.62,.12,.118,.126,0xab7155)
 }
 box(71.46,1.29,81.68,.41,.041,.29,paper,14)
 end()
 const klappe=begin(72.98,2.04,81.05)
 box(72.98,1.466,81.05,.965,1.15,.043,steel,7)
 sign('17',72.98,1.46,81.024,.56,.56,P,black,honig)
 end()
 moving.push(s=>{
  const t=botenZeit(s),u=s.flags.started?Math.max(0,1-Math.abs(t)/1.06):0
  bote.position.x=71.46+u*.8
  bote.rotation.x=-.09-.085*u+.025*Math.sin(s.t*2.7)
  klappe.visible=u>0
  klappe.scale.y=Math.min(1,u*1.72)
 })
 for(let j=0;j<9;j++)flat(70.04+j*.493,.023,80.77,.27,.097,honig)
}

export function nachtschicht(k,moving){
 const {flat,box,sign,begin,end}=k
 botenstand(k,moving)
 // Doppelreifen im nassen Hof krümmen sich vor der Rampe zur Annahme.
 for(const a of [-1,1])for(let j=0;j<31;j++){
  const t=j/30,x=20+5*Math.sin(t*R)+a*.96
  flat(x,.022,69-j*.74,.19,.56,0x34393a,0,-.34*Math.cos(t*R))
 }
 box(1.23,1.133,55,.42,.016,.52,paper,14,0,.09)
 sign('EMIL  /  17',1.25,1.146,55,.4,.113,-R,ox,paper,0,-R)
 box(1.378,1.145,54.81,.072,.006,.092,ox,0,.09)
 // Bewegte Schutzhaube an der Bedienseite. Sie fällt im hörbaren Takt.
 const haube=begin(29,3.575,15.24)
 for(let j=0;j<8;j++)box(29,3.49-j*.089,15.27,.97,.055,.12,j%2?black:honig)
 box(29,2.78,15.28,1.14,.083,.185,steel)
 end()
 const anschlag=begin()
 for(const x of [29,35,47])box(x,3.31,x===29?15.4:x===35?15.24:22.13,.51,.106,.084,honig,12)
 end()
 // Dasselbe Siegel am Register und an der Redaktionstür.
 for(const [x,y,z,a] of [[86.472,6.75,8.72,R],[73.62,6.43,31.773,P]])
  sign('A–09',x,y,z,.656,.252,a,paper,ox,-.087)
 for(let j=0;j<3;j++){
  const z=41.12+.382*j
  box(64.23,6.396,z,.033,.42,.306,j===1?honig:paper,14,.074*(j-1))
  sign(['TED','06.00','OST →'][j],64.25,6.4,z,.282,.087,R,black,null)
 }
 // Scheuerstellen am Knick vor der Osttreppe. Die niedrigen Spuren
 // folgen dem Weg der Rollen bis an den Putz vor dem Abgang.
 for(let i=0;i<14;i++){
  flat(81.2+i*.956,5.024,44+.13*Math.sin(i*.8),.76,.063,steel)
  box(83.7+i*.52,5.36+.015*Math.sin(i),45.792,.442,.063,.01,i%4?slate:steel)
 }
 // Der Fallpunkt auf dem Steg und die Makulaturspur an der Presse.
 for(let i=0;i<29;i++){
  const t=i*2.399
  flat(51+1.45*Math.cos(t),5.028,38.05+.94*Math.sin(t),.19,.038,i%4?paper:honig,0,t)
  flat(36.9+i*.253,.026,55.8-.117*i+.36*Math.sin(t),.22,.123,i%5?paper:ox,0,t)
 }
 // Das innere Versandtor läuft bei X 64. Auf beiden Seiten des
 // Durchlasses bleibt die Warnleuchte auch bei belegtem Tor sichtbar.
 for(const z of [51.6,57.4])for(const x of [63.74,64.26])box(x,4.04,z,.18,.26,.39,black,6)
 const warnung=begin()
 for(const z of [51.6,57.4])for(const x of [63.63,64.37])box(x,4.048,z,.063,.156,.34,honig,12)
 end()
 for(const z of [65.78,66.22])sign('PERSONAL  /  17',102.25,2.996,z,2.64,.32,z<66?P:0,paper,blau)
 const frei=begin()
 for(const z of [65.747,66.253])sign('OFFEN',102.25,2.996,z,2.64,.33,z<66?P:0,black,petrol)
 end()
 moving.push(s=>{
  const takt=doppelanschlag(s)
  anschlag.visible=takt
  haube.rotation.x=takt?-.31-.036*Math.sin(59*s.t):0
  warnung.visible=(s.pose?.id==='plate'||s.flags.swap&&!s.flags.bossDead&&gateLift(s,'dispatch')>.01)&&Math.sin(s.t*14)>0
  frei.visible=gateLift(s,'staff')>.99
 })
}
