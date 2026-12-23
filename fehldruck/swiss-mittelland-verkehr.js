import {achse} from './swiss-mittelland-achse.js'

const signal=0xffb135,licht=0xffdc94,weiss=0xf1ede1,stahl=0x626d73,holz=0x735139,
 dunkel=0x25353f,rot=0x9e3427,blau=0x194f85,beton=0xaba798
// Das Fahrzeug bleibt ein fester Strassenkörper, ohne freie Sitze oder
// Gegnerkennung. In der Länge sind Fahrerhaus und Ladung getrennt.
function lastwagen(k,m,a,t,r,art){
 const tank=art==='Milchwagen',dienst=art==='Unterhalt'
 const lang=tank?6.7:4.37,farbe=dienst?0xdf721c:weiss
 if(!k){
  a.sperre(m,art,t,r,1.64,lang,2.61,2.48,'metal')
  a.sperre(m,art,t+lang*.5+1.04,r,1.34,2.09,2.38,2.41,'metal')
  return
 }
 const {B,ort,winkel}=a.platz(t,r),v=lang/2
 B(.83,.61,0,lang+2.55,.51,2.37,stahl,6)
 if(tank){
  k.cyl(...ort(0,1.97,0),2.4,lang,2.4,0xbdc7c8,6,0,winkel,Math.PI/2)
  for(const x of [-2,0,2])k.cyl(...ort(x,1.97,0),2.45,.13,2.45,blau,6,0,winkel,Math.PI/2)
  k.sign('MILCH',...ort(-v-.05,1.97,0),1.82,.61,winkel-Math.PI/2,weiss,blau)
 }else{
  B(0,1.85,0,lang,2.23,2.48,farbe,6)
  B(-v-.023,1.83,0,.06,2.16,.061,stahl)
  for(const s of [-1,1])B(-v-.06,1.74,s*.14,.09,.69,.054,dunkel)
  k.sign(dienst?'UNTERHALT':'ZRH   /   CARGO',...ort(-v-.085,2.34,0),2.19,.51,winkel-Math.PI/2,weiss,dienst?rot:blau)
 }
 B(v+1.04,1.43,0,2.09,2.21,2.41,farbe,6)
 B(v+2.1,1.94,0,.06,.83,2.26,dunkel,6)
 for(const s of [-1,1]){
  B(v+1.06,1.93,s*1.21,1.54,.71,.053,dunkel,6)
  B(-v-.1,.77,s*.95,.1,.21,.32,rot,12)
  B(v+2.14,.91,s*.95,.1,.23,.34,licht,12)
  for(const x of [1-v,v+1.1]){
   k.cyl(...ort(x,.49,s*1.16),.96,.33,.96,0x1d2527,6,Math.PI/2,winkel)
   k.cyl(...ort(x,.49,s*1.34),.49,.063,.49,stahl,6,Math.PI/2,winkel)
  }
 }
 if(dienst)B(v+1,2.66,0,.36,.24,1.69,signal,12)
}

export function verkehr(k,m){
 const w=m.mittellandWege
 const rampe=achse(k,w.rampe),oben=achse(k,w.oben),ufer=achse(k,w.ufer),hang=achse(k,w.hang),land=achse(k,w.land)
 const baustelle=oben.km('Hochbogen'),ort=land.km('Dorfeingang'),milch=land.km('Milchhof')
 lastwagen(k,m,rampe,rampe.km('Frachtkurve'),6.6,'Lieferwagen')
 lastwagen(k,m,oben,baustelle+69,8.07,'Unterhalt')
 lastwagen(k,m,land,milch-51,12.62,'Milchwagen')
 // Drei Pfeile vor dem Spurabbau, dann die durchgehende Schrammbordlinie.
 for(let j=0;j<14;j++){
  const t=baustelle+j*7,r=9.52-Math.min(1,j/7)*4.19
  if(!k){oben.sperre(m,'Schrammbord',t,r,.57,7.02,1.16,.61);continue}
  oben.B(t,r,.57,7.04,1.16,.61,beton,17)
  oben.B(t,r,1.12,6.44,.19,.69,j%2?rot:weiss)
  oben.B(t-2.62,r,1.51,.24,.69,.21,stahl)
  oben.B(t-2.62,r,1.89,.34,.28,.32,signal,12)
 }
 if(!k){
  rampe.sperre(m,'Cargo-Brücke',rampe.km('Betriebsstrasse'),0,6.79,10,.89,109)
  land.sperre(m,'Verkehrsinsel',ort-13,-3.6,.11,12,.24,1.52)
  land.sperre(m,'Inselmast',ort-18,-3.6,1.03,.25,2.12,.25,'metal')
  land.sperre(m,'Bäckerei',land.km('Bäckerei')-9,-21,3.42,21,7.26,11)
  hang.sperre(m,'Galeriepfeiler',4,10.23,2.36,1.41,5.41,.68)
  for(const e of hang.seg){
   if(e.t>=136)break
   const l=Math.min(136-e.t,e.L)
   hang.sperre(m,'Galeriedach',e.t+l/2,0,5.41,l+.21,.83,23.1,'concrete',true)
   hang.sperre(m,'Galerieberg',e.t+l/2,-10.78,2.2,l+.39,5.8,1.07,'concrete',true)
  }
  for(let t=16;t<136;t+=12)hang.sperre(m,'Galeriepfeiler',t,10.23,2.36,1.41,5.41,.68)
  for(let t=135;t<ufer.L-100;t+=83){
   if(Math.abs(t-ufer.km('Hafenbrücke'))>63)ufer.sperre(m,'Felswand',t,-37,1.7,30,11,24)
  }
  return
 }
 for(let j=0;j<3;j++){
  const t=baustelle-103+j*37
  oben.B(t,10.07,1.86,.2,3.76,.2,stahl)
  oben.text('↖',t-.13,10.07,3.1,2.45,2.38,dunkel,signal)
  oben.strich(t-6,7.32,t+1,4.24,.19,signal)
  oben.strich(t+1,4.24,t-1.7,4.11,.19,signal)
  oben.strich(t+1,4.24,t-.48,6.33,.19,signal)
 }
 for(let j=0;j<3;j++){
  const u=ufer.km('Felssporn')+j*6
  ufer.B(u,9.51,1.48,.17,2.96,.17,stahl)
  ufer.text('❮',u-.13,9.51,2.39,1.55,1.38,rot,weiss)
 }
 land.B(ort-13,-3.6,.11,12,.24,1.52,beton,17)
 land.B(ort-18,-3.6,1.03,.25,2.12,.25,stahl)
 land.text('↘',ort-18.2,-3.6,1.76,1.34,1.34,weiss,blau)
 for(const s of [-1,1])land.B(ort-13,-3.6+s*.71,.23,11.98,.077,.113,signal,12)
 const p=land.platz(land.km('Bäckerei')-9,-21)
 p.B(0,2.73,0,21,8.65,11,0xc5a573,17)
 p.B(0,7.65,0,22,.48,12.3,0x694744,6)
 p.B(0,3.64,5.63,20,.91,.31,rot,6)
 k.sign('BÄCKEREI   /   MÜHLE',...p.ort(0,3.64,5.8),13.2,.86,p.winkel,weiss,rot)
 for(const u of [-7,-3,3,7]){
  p.B(u,5.55,5.57,2,1.67,.19,u===3?licht:dunkel,12)
  for(let j=0;j<9;j++)p.B(u,.51+j*.3,5.63,3.86,.28,.18,stahl,6)
 }
 p.B(0,1.57,5.63,1.84,3.14,.22,holz,19)
 k.sign('ZU',...p.ort(0,1.82,5.77),.81,.41,p.winkel,weiss,rot)
}
