// Handlungsorte in der Spielwelt. Aufbauten sitzen über Kopfhöhe, auf
// bestehenden Trägern oder ausserhalb der Fahr- und Gehflächen.
import {installation142} from './installation142.js'
import {wagenGruppe} from './swiss-abschleppdienst.js'
import {seezeichen,schluchtwind,schneedeck} from './swiss-naturbild.js'
import {leitstand,archiv,flugfeld,werkring,druckausgabe} from './swiss-signalbild.js'

const R=Math.PI/2,rot=0xaf2625,gelb=0xffb941,papier=0xffefd0,stahl=0x445463,dunkel=0x142534,glas=0x68dfe9
// Ein eingekerbter Anhänger führt von den Zürcher Kiosken über die
// Gepäcksortierung in Kloten bis zum Original auf dem Tisch in Meggen.
function etikett(k){
 return k.stamp('Transport / R17',1.77,(c,w,h)=>{
  c.fillStyle='#b71e1c'
  c.beginPath();c.moveTo(0,0);c.lineTo(.87*w,0);c.lineTo(w,h*.5);c.lineTo(.87*w,h);c.lineTo(0,h);c.fill()
  c.fillStyle='#fff0cf';c.fillRect(0,0,w*.07,h)
  c.font='900 '+Math.floor(h*.76)+'px sans-serif'
  c.textBaseline='middle';c.fillText('R17',w*.125,h*.53,w*.62)
  c.beginPath();c.arc(w*.855,h*.5,h*.064,0,Math.PI*2);c.fill()
 },60)
}
function quartier(k,m,bewegt){
 const {box:B,wire:W,flat:F}=k,tag=etikett(k)
 // Die Laternenkette spannt sich vom halboffenen Stand zum Blumenstand.
 // Auf beiden Zugängen bleibt über der Schrift ein erkennbares rotes Band.
 for(const [x,z] of [[72.28,129.16],[72.28,150.04],[81.82,135.64],[98.59,154.36]]){
  B(x,8.18,z,.065,3.48,.065,stahl,6)
  B(x,9.91,z+1.36,.061,.07,2.81,stahl)
  const fahne=k.begin(x,9.86,z)
  fahne.name='Marktfahne'
  B(x,9.08,z+1.39,.033,1.55,2.72,rot)
  for(const s of [-1,1])k.poster(tag,x+.023*s,9.08,z+1.39,2.45,1.38,s*R)
  k.end()
  bewegt.push((s,o)=>{fahne.rotation.z=o.motion?0:.12*Math.sin(s.t*1.92+z)+.045*Math.sin(s.t*3.64+x)})
 }
 for(const [x,z0,z1,y] of [[72.28,129.16,150.04,8.11],[55.75,123.1,130.9,7.82]]){
  const h=t=>y-3.8*t*(1-t)
  let alt=z0
  for(let i=1;i<=14;i++){
   const t=i/14,z=z0+(z1-z0)*t
   W(x,h(t-1/14),alt,x,h(t),z,.027,dunkel)
   B(x,h(t)-.073,z,.083,.158,.083,stahl)
   k.ell(x,h(t)-.19,z,.18,.23,.18,i%4?0xffd78b:0xf07844,12)
   if(i%3===1)F(x,x<60?3.66:4.023,z,2.7,2.38,0xffc464,13)
   alt=z
  }
 }
 // Transportpapiere auf den zwei vorhandenen Kisten.
 for(const b of m.props)if(b.room==='Marktplatz'&&b.type==='kiste'){
  const y=b.y+b.h/2
  B(b.x,y+.012,b.z,.37,.015,.5,papier,0,0,.18)
  k.poster(tag,b.x,y+.023,b.z,.31,.175,.18,0,-R)
 }
 // Traversen zwischen den Hofseiten halten die Leinen am Spielhof.
 for(const x of [16.5,35.45]){
  W(x,7.4,47.24,x,7.4,49.92,.09,stahl)
  W(x,8.76,47.24,x,7.4,49.87,.054,stahl)
 }
 for(const d of [0,1]){
  const z=48.52+d*1.22
  W(16.5,7.4,z,35.45,7.4,z,.023,dunkel)
  for(let j=0;j<7;j++){
   const x=19.6+1.94*j+d*.61
   const tuch=k.begin(x,7.4,z)
   const h=.74+.21*(j%3)
   B(x,7.4-h/2,z,1.32,h,.019,[papier,0xcc9064,0x4f8181,0x55445c][(j+d)%4])
   B(x,7.47-h,z,1.33,.045,.027,papier)
   for(const a of [-.5,.5])B(x+a,7.41,z,.052,.14,.076,0xb48b5b)
   k.end()
   bewegt.push((s,o)=>{tuch.rotation.x=o.motion?0:.23*Math.sin(s.t*1.37+x*.8)})
  }
 }
}
function kloten(k,m,bewegt){
 const {box:B,wire:W}=k,tag=etikett(k)
 for(const [x,y,z,a,decke] of [
  [-101.84,9.71,-67.32,0,16],[20.85,3.78,-3.25,0,6.6],
  [217.4,3.95,158.1,0,5.06],[286,5.3,197,-R,12]
 ]){
  const cn=Math.cos(a),sn=Math.sin(a)
  B(x,y,z,3.39,1.66,.18,dunkel,6,0,a)
  for(const i of [-1,1]){
   W(x+cn*i*1.4,y+.8,z-sn*i*1.4,x+cn*i*1.4,decke,z-sn*i*1.4,.045,stahl)
   k.poster(tag,x+sn*i*.1,y,z+cn*i*.1,2.58,1.46,a+(i<0?Math.PI:0))
  }
 }
 // Beide Koffer folgen dem vorhandenen geraden Transportband. Hinter
 // dem Einzug verschwinden sie vor der Rückführung.
 for(const j of [0,1]){
  const g=k.begin(0,1,-3.255)
  g.name='Gepäck R17'
  B(0,1.24,-3.255,1.08,.43,.79,j?0xb0652e:0x327788,6)
  for(const x of [-.35,.35])B(x,1.24,-3.255,.058,.451,.8,dunkel)
  B(0,1.26,-2.845,.3,.083,.089,stahl)
  k.poster(tag,0,1.47,-3.255,.52,.3,.26,0,-R)
  k.end()
  bewegt.push((s,o)=>{
   const u=((o.motion?2.4:s.t*.86)+j*8.1)%16.2
   g.position.x=15.3+u
   g.scale.y=Math.min(1,2*u,2*(16.2-u))
  })
 }
}
function mittelland(k,m,bewegt){
 const {box:B,cyl:C,wire:W}=k
 // Die Silhouette mit der Tasse ist aus beiden Zufahrten lesbar.
 for(const [x,z,h] of [[2496,5,13],[2717,-10,10]]){
  C(x,h/2,z,.61,h,.61,stahl,6)
  for(const i of [-1,1])W(x,h-4,z,x,h-1,z+i*3.8,.21,stahl)
  B(x,h,z,.55,4.8,13.6,0x213941)
  k.sign('RAST',x-.304,h+.17,z+1.73,8.12,2.47,-R,papier,0x213941,0,0,50)
  B(x-.32,h+.36,z-4,.13,1.77,2.44,gelb,12)
  B(x-.33,h-.93,z-3.93,.18,.18,3.35,papier,12)
  k.halo(x-.32,h+.4,z-5.2,1.16,1.16,.75,papier,12,0,R)
  for(let j=0;j<3;j++){
   const dampf=k.begin(x,h+2,z-4)
   B(x-.33,h+2.27,z-4+(j-1)*.72,.16,1.32,.21,gelb,12,0,0,.14)
   k.end()
   bewegt.push((s,o)=>{dampf.position.y=h+2+(o.motion?0:.23*Math.sin(s.t*2.6+j))})
  }
 }
 // Eine Obstbaumreihe folgt dem Anstieg neben der Raststätte.
 for(let i=0;i<13;i++){
  const x=2585+i*8.53,z=20.4+Math.sin(i*1.36)*1.9
  C(x,1.27,z,.32,3.8,.33,0x56372b,19)
  for(const a of [-1,1])k.ell(x+a*.77,3.36+.56*Math.sin(i+a),z,3.74,3.6,4.1,a>0?0x496342:0x344939)
 }
}
function meggen(k,m,bewegt){
 const t=m.props.find(b=>b.room==='Wohnzimmer'&&b.type==='tisch')
 const x=t.x,y=t.y+t.h/2,z=t.z
 // Über dem echten Tisch, vom Glasboden aus sichtbar.
 k.box(x,y+.053,z,.74,.089,.55,0x402f26,19)
 for(const i of [-1,1]){
  k.box(x+i*.309,y+.093,z,.047,.04,.58,gelb,6)
  k.box(x+i*.15,y+.11,z,.25,.021,.44,papier)
 }
 k.poster(etikett(k),x,y+.131,z,.39,.22,.11,0,-R)
 const spot=k.begin(x,7.67,z)
 k.flat(x,y+.139,z,1.56,1.33,0xffd697,13)
 k.flat(x,4.034,z+1.49,1.87,3.73,0xffdda9,13)
 k.end()
 bewegt.push((s,o)=>{spot.position.x=x+(o.motion?0:Math.sin(s.t*.53)*.64)})
 // Kontaktabzüge auf dem Fensterbrett und dem Nachttisch.
 for(const b of m.props)if(b.type==='nacht'){
  const h=b.y+b.h*.5
  for(let i=0;i<3;i++){
   const u=b.x-.16+i*.15
   k.box(u,h+.011+i*.004,b.z,.138,.006,.194,papier,0,0,i*.15)
   k.box(u,h+.016+i*.004,b.z,.116,.003,.142,i===2?rot:dunkel,0,0,i*.15)
  }
 }
}
function luzern(k,m,bewegt){
 // Mast und Kabeltrommel fahren bei der Bergung mit dem Bildwagen.
 const {box:B,cyl:C}=k
 wagenGruppe(k,bewegt,()=>{
  C(19.67,7.81,12.22,.16,2.18,.16,stahl,6)
  C(19.67,8.78,12.22,.35,.12,.35,gelb)
  for(const x of [20.26,20.64])C(x,6.69,13.29,.72,.069,.72,gelb,6,0,0,R)
  C(20.45,6.69,13.29,.5,.37,.5,dunkel,6,0,0,R)
 })
 const mast=k.begin(19.67,8.78,12.22)
 mast.name='Teleskopmast'
 C(19.67,10.83,12.22,.087,4.1,.087,papier,6)
 for(let j=0;j<3;j++)B(19.67,12.18+j*.28,12.22,1.42-j*.37,.055,.06,stahl)
 C(19.67,12.91,12.22,.26,.19,.26,0xff4b32,12)
 k.end()
 bewegt.push(s=>{
  const v=s.sw.konvoi.find(q=>q.id==='swiss05/bildwagen')
  mast.position.set(v.x+.67,v.y+4.78,v.z+.02)
  mast.scale.y=.55+.45*s.sw.signal
 })
 for(let i=0;i<9;i++){
  const x=-237+i*3.75
  k.flat(x,.014,-120,1.86,.114,papier,13,.25)
 }
}
const orte=[null,quartier,kloten,mittelland,meggen,luzern,seezeichen,schluchtwind,archiv,schneedeck,flugfeld,werkring,druckausgabe,leitstand]
export function wegzeichen(k,m,bewegt){
 orte[m.n](k,m,bewegt)
 // Kleine, fest montierte Schilder. Bei einem Treffer verbleibt die
 // Wandhalterung am Einbauort. Keine zweite Kollisionsfläche erzeugen.
 for(const b of installation142(m)){
  if(b.art==='licht')continue
  const {nx,nz,wandabstand}=b,a=Math.atan2(nx,nz)
  const P=(h,t)=>[b.x+nx*(t-wandabstand),b.y+h,b.z+nz*(t-wandabstand)]
  const strom=b.art==='strom',rohr=b.art==='wasser'
  const h=strom?.563:rohr?.851:.724,w=strom?.437:rohr?.257:.312
  const tone=strom?gelb:rohr?0x225886:rot
  k.box(...P(h,.017),w+.031,.226,.029,stahl,6,0,a)
  // Die Kennung gibt den lokalen Lichtkreis an. Beim Steigrohr
  // umfasst die Schelle das Rohr, auch bei ausgetretenem Wasser.
  if(rohr)k.box(...P(h,.149),.28,.18,.101,stahl,6,0,a)
  k.sign(strom?'LICHT '+m.n:rohr?'H₂O':'LÖSCHER',...P(h,rohr?.21:strom?.144:.038),w,.172,a,strom?dunkel:papier,tone,0,0,32)
  if(strom)k.box(...P(h,.077),w,.152,.113,dunkel,6,0,a)
 }
 for(const f of m.auslagen){
  const {x,z,boden,winkel,nr}=f,sin=Math.sin(winkel),cos=Math.cos(winkel)
  const reserve=f.traeger==='reserve'
  if(f.traeger==='arsenal')k.sign('ARSENAL',x+.463*sin,boden+.242,z+.463*cos,.721,.171,winkel,dunkel,0xffb353,0,0,29)
  if(reserve)k.sign('RESERVE',x-.442*sin,boden+1.542,z-.442*cos,.85,.166,winkel,glas,dunkel,0,0,29)
  // Dieselbe Nummer wie im Einsatzplan. Alles sitzt auf der Vorderkante
  // der bestehenden Ablage und verändert die Kollision nicht.
  const y=f.y-.1
  k.box(x+.46*sin,y,z+.46*cos,.5,.18,.058,dunkel,6,0,winkel)
  k.sign(nr,x+.501*sin-.066*cos,y,z+.501*cos+.066*sin,.305,.146,winkel,dunkel,reserve?glas:papier,0,0,30)
  const X=x+.492*sin+.16*cos,Z=z+.492*cos-.16*sin
  const lampen=[0x72eea1,gelb,rot].map(farbe=>{
   const licht=k.begin(X,y,Z)
   k.box(X,y,Z,.074,.088,.012,farbe,12,0,winkel)
   k.end()
   return licht
  })
  bewegt.push(s=>{
   const id=s.items?.[f.id]?.id
   const index=!id?2:id===f.waffe?0:1
   for(let i=0;i<3;i++)lampen[i].visible=i===index
  })
 }
}
