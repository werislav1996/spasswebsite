import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {anschrift,beleg,tischlicht} from './world-arbeitsplatz.js'

const P=Math.PI,R=P/2,gold=0xf0b942,sea=0x174a52

export function wegtafel(k,b){
 const {box,stamp,poster}=k,{x,y,z,w,d,h}=b
 const uv=stamp('Weg durch den Verlag',2.89,(c,W,H,css)=>{
  c.fillStyle=css(sea);c.fillRect(0,0,W,H)
  c.fillStyle=css(gold);c.fillRect(0,0,.246*W,H)
  c.fillStyle=css(black);c.font='900 89px Block, Impact';c.fillText('18',14,107,W*.195)
  c.font='900 20px Block, Arial';c.fillText('SKY-LOBBY',12,140,W*.195)
  c.font='bold 24px Block, Arial'
  for(const [i,label] of ['←  LOGE       TECHNIK  →','19    ARCHIV     /     LIFT','20    DIREKTION','21    RESERVESENDER'].entries()){
   const Y=i*39+33
   c.fillStyle=css(i?paper:gold);c.fillText(label,.29*W,Y,.67*W);c.fillRect(.29*W,Y+6,.65*W,1)
  }
 },165)
 box(x,y,z,w,h,d,sea,17)
 for(const s of [-1,1]){
  box(x,.14,z+s*.74,w,.205,.041,black)
  box(x,1.894,z+s*.749,w,.085,.031,gold,12)
  poster(uv,x,1.036,z+s*.759,4.57,1.55,s===1?0:P)
 }
}
export function warten(k,b){
 const {x,z,w,d}=b,{box}=k
 box(x,.29,z,w,.58,d,charcoal,17)
 box(x,.9,z-.57,w,.74,.35,sea,17)
 for(const i of [-2,-1,0,1,2]){
  const a=x+i*.961
  box(a,.644,z+.155,.946,.14,1.14,i===-2?0x2d696a:sea,17)
  box(a,.96,z-.383,.926,.57,.14,0x2c6567,17)
 }
 for(const a of [-2.36,2.36])box(x+a,.74,z,.16,.52,d,steel)
 const zeit=beleg(k,'MORGENROT',['NACHTAUSGABE','Spätschicht 17','Die Rentenfrage','Seite 3'],'lies weiter!')
 k.poster(zeit,x+1,.719,z+.12,.48,.63,-.29,0,-R)
}

export function magazin(k,b,id){
 const {box}=k,{x,y,z,h,w,d}=b,lo=y-h/2,breit=w>d,L=Math.max(w,d),t=Math.min(w,d)
 const idArchiv=id==='tower'&&lo>4&&lo<6
 const bei=(a,y,l,h,c,tiefe=t,mode=0)=>box(x+(breit?a:0),y,z+(breit?0:a),breit?l:tiefe,h,breit?tiefe:l,c,mode)
 bei(0,lo+.081,L,.162,charcoal)
 const jahre={8:1977,11:1985,14:1993,17:2001,45:2009,47:2017}
 const jahr=(jahre[x]||1969)+(z>26?4:0)
 const n=Math.floor(L/.49),fach=L/n
 for(let i=0;i<5;i++){
  const boden=lo+.16+i*.49
  bei(0,boden,L,.08,steel,t+.03)
  if(i===2&&b.fach){
   for(const s of [-1,1])bei(s*(L+1.12)/4,boden+.245,(L-1.12)/2,.409,black,t-.062)
  }else bei(0,boden+.245,L,.409,black,t-.062)
  for(let j=0;j<n;j++){
   const a=(j+.5)*fach-L/2
   if(b.fach&&i===2&&Math.abs(a)<.56+fach*.5)continue
   const mark=(i*5+j*3+Math.floor(z))%13
   bei(a,boden+.231,fach-.024,.38,mark===2?ox:mark<4?slate:idArchiv?0xbcae8c:light,t-.012,6)
   bei(a,boden+.25,fach*.66,.076,paper,t+.011)
  }
 }
 bei(0,lo+h-.016,L,.032,charcoal,t+.054)
 if(idArchiv){
  const label=jahr+' – '+(jahr+3)
  for(const s of [-1,1]){
   const u=L*.5+.024
   anschrift(k,label,x+(breit?s*u:0),lo+1.825,z+(breit?0:s*u),t*.99,.258,breit?s*R:s>0?0:P,paper,ox)
  }
 }
}
export function turmRundgang(k,moving){
 const {box,wire,cyl,flat,poster,begin,end}=k
 // Die Galerie lässt den Blick durch die zentrale Öffnung frei.
 for(const [x,text,farbe] of [[14.27,'←  LOGE   /   AUSWEISE',sea],[43.73,'TECHNIK    /   18  →',ox]]){
  const a=x<29?R:-R
  anschrift(k,text,x,1.68,19.1,4.11,.461,a,paper,farbe)
 }
 // Besucherstrom und Dienstgang laufen auf verschiedenen Seiten der Theke.
 for(const x of [15.8,42.2]){
  flat(x,.028,23.2,.086,15.8,x<29?sea:gold)
  for(let j=0;j<4;j++)flat(x+.18,.031,29-j*3,.47,.064,x<29?sea:gold,0,-.52)
 }
 for(let j=0;j<6;j++){
  const x=18.68+j*1.144
  box(x,2.99,16.5,.99,.122,.215,slate)
  box(x,2.918,16.5,.93,.032,.189,white,12)
  wire(x,3.06,16.5,x,4.84,16.5,.027,black)
 }
 const bad=beleg(k,'RÜCKLAUF',['Schachtel 09','Band 1985–1988','Abzug 04.51','Unterschrift'],'Foto fehlt')
 poster(bad,19.49,5.937,40.43,.47,.64,-.13,0,-R)
 anschrift(k,'BILDARCHIV   /   1985 – 88',22.68,6.64,43.78,5.4,.54,P,white,ox)
 // In beiden Gegenläufen enden die abgesägten Holme hinter dem Gitter.
 for(const x of [4,54]){
  for(const i of [-1,1]){
   wire(x+i*1.73,5.17,21.48,x+i*1.73,6.95,24.27,.126,black,'beam')
   wire(x+i*1.73,6.95,24.27,x+i*1.55,7.4,24.42,.114,steel,'beam')
   for(const s of [-1,1])box(x+i*1.87,6.61,23+s*1.69,.1,3.24,.113,steel)
  }
  for(let i=0;i<5;i++)box(x+Math.sin(i*5)*1.21,5.13+i*.038,24.2+i*.046,.46,.19,.394,slate,7,0,.34*i,.11*i)
  for(const s of [-1,1])box(x,6.34,23+s*1.671,3.92,.174,.07,gold,11)
 }
 for(const x of [25.8,32.2]){
  // Die Aufträge liegen im hinteren Fach, die Anlaufseite bleibt frei.
  for(let i=0;i<4;i++){
   box(x+(x<29?-.55:.55),10.81+i*.21,8.398,.93,.19,.081,paper,14)
   box(x+(x<29?-.55:.55),10.81+i*.21,8.445,.103,.19,.021,ox)
  }
  anschrift(k,'DRUCK   /   17',x+(x<29?.48:-.48),11.02,8.421,.75,.16,0,paper,ox)
 }
 flat(10,10.022,17,10,7.1,0x6e2630,17)
 for(const z of [13.68,20.32])flat(10,10.027,z,9.7,.057,gold)
 anschrift(k,'PENSIONSKASSE    /    AUSSCHUSS',10,12.84,9.224,6.55,.59,0,paper,ox)
 // Eingezogene Vorführwand auf der Innenseite des Sitzungsraums.
 box(10,12.05,9.249,4.59,.14,.117,charcoal)
 for(let i=0;i<5;i++)box(8.55+i*.643,11.33+i*.06,9.246,.37,.44+i*.12,.026,i===4?red:sea)
 for(const j of [-1,1])wire(10+j*1.81,12.13,9.25,10+j*1.81,14.68,9.25,.027,black)
 // Höhendifferenz der Leitung und Auflage bleiben auch an den Treppen ablesbar.
 for(const side of [-1,1]){
  const x=29+side*6.1
  for(const z of [13,19,25,31,37]){
   flat(x,15.022,z,1.08,5.95,charcoal,7)
   for(const a of [-1,1])flat(x+a*.522,15.033,z,.043,5.95,gold)
  }
  wire(x,15.055,38,x,15.055,10,.079,red)
  wire(x,15.055,10,29+side*.61,15.055,10,.079,red)
  wire(29+side*.61,15.055,10,29+side*.61,15.055,8.73,.079,red)
  wire(29+side*.61,15.055,8.73,29+side*.61,16.43,8.73,.079,red)
 }
 // Die Regie zeigt dieselbe Umschaltung wie der Mast.
 for(const x of [47.7,50.3])wire(x,12.92,40.49,x,14.88,40.49,.052,black)
 box(49,12.71,40.49,3.11,.446,.137,black)
 const live=begin()
 anschrift(k,'NACHRUF    /    05.00',49,12.71,40.414,2.96,.326,P,white,red)
 end()
 const band=begin()
 anschrift(k,'INTERVIEW    /    LIVE',49,12.71,40.414,2.96,.326,P,white,sea)
 end()
 moving.push(s=>{live.visible=!s.flags.air;band.visible=!!s.flags.air})
}
