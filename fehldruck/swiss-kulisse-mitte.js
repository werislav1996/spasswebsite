import {reussufer} from './swiss-luzern-bild.js'
import {wagenGruppe,schlauch,windenbild} from './swiss-abschleppdienst.js'
import {vierwaldstaettersee} from './swiss-vierwaldstaettersee.js'
import {passbild} from './swiss-schoellenen-bild.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {felsen,baum,huette} from './swiss-kulisse-orte.js'
import {sendung,teilbild} from './swiss-requisiten-bild.js'
const P=Math.PI,R=P/2,honig=0xf4af36,see=0x244653,messing=0xd8aa61,ziegel=0x834130

export function signaltafel(k,bewegt,x,y,z,A,w,lokal=false,mobil=false){
 const ka=Math.cos(A),sa=Math.sin(A),h=w*.5625
 const rahmen=mobil&&k.begin(x,y,z)
 k.box(x,y,z,w+.19,h+.16,.175,black,0,0,A)
 if(mobil)k.end()
 const bilder=[]
 for(let i=0;i<3;i++){
  const g=k.begin(x,y,z)
  k.poster(sendung(k,i,mobil?5:12),x+.16*sa,y,z+.16*ka,w,h,A)
  k.end();bilder.push(g)
 }
 const pegel=[]
 for(let i=0;i<3;i++){
  const g=k.begin(x,y,z),u=(i-1)*w/3
  k.box(x+u*ka+.18*sa,y-h*.5-.035,z-u*sa+.18*ka,w*.321,.057,.02,petrol,12,0,A)
  k.end();pegel.push(g)
 }
 bewegt.push(s=>{
  const q=s.sw.signal
  if(mobil){
   const v=s.sw.konvoi.find(v=>v.id==='swiss05/bildwagen')
   for(const g of [rahmen,...bilder,...pegel]){
    g.position.set(x+v.x-19,y,z+v.z-12.2)
    g.rotation.y=-v.yaw
   }
  }
  const frame=teilbild(s,0,lokal)
  for(let i=0;i<3;i++){bilder[i].visible=frame===i;pegel[i].visible=!!frame&&q>i/3}
 })
}
function luzern(k,m,bewegt,stadt){
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Stegbohlen, Pfähle, Weiden und eine Segeljolle unterhalb des historischen Kais.
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const X=-236+s*4.87,Z=-130+j*3.93
   if(s===1&&j>3)continue
   C(X,.35,Z,.271,1.61,.271,0x754935)
   C(X,.683,Z,.314,.162,.314,0xede4c7)
   if(j<3)W(X,.733,Z,X,.733,Z+3.93,.041,0xb7ab83)
  }
 }
 for(let j=0;j<24;j++)B(-236,-.005,-129.95+.85*j,9.65,.023,.824,0x916244,19)
 for(const [x,z] of [[-221,-133],[-237,-140],[-250,-132],[-247,-111]]){
  k.ell(x,-.31,z,3.36,1.7,9.4,0xb2c4c9);k.ell(x,.16,z,2.65,.67,7.4,0x664632)
  C(x,4.93,z-.4,.085,9.15,.085,white)
  W(x,9.24,z-.4,x,.323,z+4.49,.034,charcoal)
  for(let j=0;j<7;j++)B(x,1.477+j*.95,z+1.257-j*.221,.08,.963,3.26-j*.433,j===3?ox:paper)
 }
 reussufer(k,m,bewegt,stadt)
 // Freie Schleppfläche der Ü-Wagen. Die breitere Bucht endet an der
 // Hafenzufahrt. Durchbrochene Randlinien halten den Kabelweg frei.
 const kalk=0xe2ceb0
 for(const x of [14.42,22.04]){
  for(let j=0;j<10;j++)if(x<20||j!==7)k.flat(x,4.033,8.11+j*1.34,.121,j%3?1.05:.73,kalk)
  for(const z of [7.6,20.9])k.flat(x+(x<20?1:-1)*.88,4.034,z,1.81,.145,kalk)
 }
 for(let j=0;j<8;j++){
  const u=j/7
  k.flat(23.03,4.028,8.19+u*6.55,1.49,.19,honig,0,-.61)
 }
 for(const x of [17.89,20.11])for(let j=0;j<7;j++)
  k.flat(x,4.022,8.38+1.24*j,.21,1.13,0x756959,4)
 S('Ü-WAGEN   /   KAI  2',18.28,4.061,8.64,4.19,.65,P,paper,petrol,0,-R)
 S('RANGIERFLÄCHE',16.74,4.055,20.08,3.73,.46,0,paper,slate,0,-R)
 wagenGruppe(k,bewegt,()=>{
  const kabelei=[[20.94,4.019,16.44],[22.59,4.018,16.76],[23.93,4.02,16]]
  for(let i=1;i<kabelei.length;i++)W(...kabelei[i-1],...kabelei[i],.064,ox)
  B(24,4.021,16,1.82,.04,1.12,slate,7)
  S('BILDEINSPEISUNG',24,4.051,16,1.49,.237,0,paper,ox,0,-R)
  B(19,6.9,12.19,.143,1.12,.15,steel)
  // Klappdeckel und Arbeitslicht am Verteiler. Die Lichtkegel bleiben
  // auf dem Pflaster und folgen dem Kasten bei der Bergung.
  B(24,4.197,15.36,1.79,.048,.411,steel,6,-.91)
  for(const x of [23.26,24.74]){
   C(x,4.06,16.36,.1,.043,.1,honig,12)
   k.flat(x,4.074,16.36,.47,.46,0xffbe59,13)
  }
  k.flat(21.12,4.044,12.35,3.12,4.68,0xf6d794,13)
 })
 schlauch(k,bewegt)
 windenbild(k,bewegt)
 for(let j=0;j<7;j++)B(12.72+j*.86,4.013,22.51,.51,.019,.11,honig)
 // Die Sicht vom Standplatz fällt auf die Anzeige des tatsächlichen Bildwagens.
 signaltafel(k,bewegt,19.01,7.65,12.19,.99,3.18,false,true)
 // Rückseite desselben Aufbaus zur Hallenstiege, mit demselben Signal.
 signaltafel(k,bewegt,18.976,7.65,12.168,.99+P,3.18,false,true)
}
function seeufer(k,m,c,bewegt,stadt){
 vierwaldstaettersee(k,m,c,bewegt,stadt)
}
function schlucht(k,m,c){
 passbild(k,m,c)
}
import {maschinenbild,bergportal} from './swiss-reduit-bild.js'
import {hallenBild} from './swiss-reduit-halle.js'
import {reduitFundbild} from './swiss-reduit-fundebild.js'
function festung(k,m,c,bewegt){
 hallenBild(k,m,bewegt)
 reduitFundbild(k,m)
 maschinenbild(k,m,bewegt)
 bergportal(k,c,bewegt)
 const {box:B,cyl:C,wire:W,sign:S}=k
 // Hoher, geschlossener Förderraum mit Wartungsschächten. Auf der Westseite
 // steht das Tor zum Regieraum auf 0 m, im Osten der Ausstieg auf 12 m.
 for(const z of [17.21,36.79]){
  B(160,8.69,z,23,18.07,.46,0x6f7777,17)
  for(let j=0;j<6;j++){
   const x=149.43+j*4.216
   B(x,8.73,z+(z>30?-.25:.25),.236,17.482,.31,0x3c4546,6)
   for(const y of [1.24,13.24])B(x,y,z+(z>30?-.27:.27),.268,.74,.355,0xe1a634,11)
  }
  for(const y of [3.4,7.51,11.72,15.76]){
   B(160,y,z+(z>30?-.31:.31),22.03,.159,.235,slate)
   B(160,y-.137,z+(z>30?-.31:.31),3.13,.089,.227,0xcde4dd,12)
  }
 }
 B(160,17.87,27,23.32,.41,20.07,slate,6)
 for(const wall of [-1,1]){
  const x=160+wall*11.26,top=wall>0?12:0
  for(const s of [-1,1])B(x,8.81,27+s*6.61,.44,17.67,5.66,0x647371,17)
  B(x,wall>0?5.95:11.43,27,.44,wall>0?12.11:12.84,7.76,0x767f75,17)
  S(wall>0?'02  /  BERGPORTAL':'01  /  REGIE',x-wall*.29,top+4.02,27,4.68,.63,-wall*R,paper,0x28544e)
 }
 for(let i=0;i<7;i++)C(162.43+i*.764,8.339,18.14,.46,17.19,.46,i%3?steel:ox)
 B(123,8.2,-47,189,21,3.82,0x68716a,17)
 B(109,8.41,49,181,20.83,2.17,0x68716a,17)
 B(114,20.03,-4,188,.42,107,0x454a47,17)
 // Rohrregister laufen oberhalb des Wartungsstegs, Rücklauf tief am Schaltfeld.
 for(const i of [0,1,2,3]){
  C(24,6.9,2.5+i*1.2,.57,45,.57,[steel,ox,0x397c6d,slate][i],0,0,0,R)
  for(const x of [7,14,21,28,35,42])C(x,6.9,2.5+i*1.2,.723,.122,.723,black,0,0,0,R)
 }
 for(const q of [m.nodes.Wasserwerk,m.nodes.Pumpenraum,m.nodes.Kabelgang,m.nodes.Maschinensaal,m.nodes.Schaltgang]){
  C(q.x,7,q.z,1.89,.232,1.89,black)
  const lauf=k.begin(q.x,6.74,q.z)
  for(let i=0;i<4;i++)B(q.x+.43*Math.cos(i*R),6.74,q.z+.43*Math.sin(i*R),.81,.06,.227,slate,0,0,-i*R)
  k.end();bewegt.push(s=>{if(Math.hypot(q.x-s.p.x,q.z-s.p.z)<40)lauf.rotation.y=s.t*2.61})
 }
 const st=m.nodes.Schnittplatz
 signaltafel(k,bewegt,st.x,st.y+2.8,st.z-st.d*.5+.16,0,3.91)
 S('BERN   •   ÜBERGABE   /   09.40',st.x,st.y+1.34,st.z-st.d*.5+.19,4.64,.48,0,paper,ox)
 for(const r of [m.nodes.Druckschleuse,m.nodes.Prüfstand,m.nodes.Schlaftrakt,m.nodes.Kantine]){
  for(const i of [-1,1])B(r.x+i*r.w*.46,r.y+3.456,r.z,.152,.155,r.d,0x346a51)
 }
}
export function mitte(k,m,c,bewegt,stadt){
 if(m.n===5)luzern(k,m,bewegt,stadt)
 if(m.n===6)seeufer(k,m,c,bewegt,stadt)
 if(m.n===7)schlucht(k,m,c)
 if(m.n===8)festung(k,m,c,bewegt)
}
