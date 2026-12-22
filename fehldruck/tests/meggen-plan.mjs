// Die Draufsichten benutzen die echten Raumgrenzen, Wandöffnungen, Verglasungen und Türbreiten.
import assert from 'node:assert/strict'
import {karte} from '../swiss-karte.js'
import {mkdirSync,writeFileSync} from 'node:fs'
const m=karte('swiss04'),dir=new URL('../previews/meggen-04/',import.meta.url)
mkdirSync(dir,{recursive:true})
const kern=m.rooms.filter(r=>r.code)
assert.equal(new Set(kern.map(q=>q.phase+q.code)).size,38)
assert.deepEqual([2,3,4,5].map(p=>kern.filter(q=>q.phase===p).length),[9,10,9,10])
for(const d of m.doors.filter(d=>d.phase>=2&&d.phase<=5)){
 const sturz=m.solids.find(b=>b.kind==='swall'&&b.x===d.x&&b.z===d.z&&Math.abs(b.y-b.h/2-d.y-d.h/2)<.001)
 assert(sturz,'Fehlender Sturz '+d.id)
}
for(const b of m.solids.filter(b=>b.kind==='sroof'&&b.x>0&&b.x<24&&b.z>0&&b.z<17.4)){
 const oben=b.y+b.h/2
 assert(Math.abs(oben-4*Math.round(oben/4))<.001,'Deckenrand')
}
const linie='#253c42',gold='#c16932',glas='#148a99',stein='#d2cab6',blatt='#f7f4ea'
const label=(x,y,s,h=14,c=linie,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+h+'" fill="'+c+'" text-anchor="'+a+'">'+s+'</text>'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const strich=(x,y,u,v,c=linie,h=2)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+h+'"/>'
function blattSchreiben(name,titel,body,notiz){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 930" font-family="Arial, sans-serif">'+rect(0,0,960,930,blatt)+
 label(38,40,'04   /   MEGGEN     +     STILLE NACHT',15,gold,'start')+label(38,81,titel,29,linie,'start')+
 strich(38,104,922,104)+body+strich(38,840,922,840)+label(38,870,notiz,16,linie,'start')+
 label(38,901,'SWISSMAN    /    Hangvilla am Vierwaldstättersee     ·     Spielentwurf     ·     Masse in Metern',14,linie,'start')+'</svg>\n'
 writeFileSync(new URL(name+'.svg',dir),svg)
}
for(const [i,name] of ['Sockel und Garage','Wohnen und Terrasse','Galerie und Privatbereich','Dachstudio'].entries()){
 const phase=i+2,y=i*4,u=23,X=x=>195+x*u,Z=z=>394+z*u
 let body=label(470,133,'WALD   /   ZUFAHRT',13)+label(824,815,'GARTEN   /   SEE',13)
 for(const r of m.rooms.filter(q=>q.phase===phase&&q.code)){
  body+=rect(X(r.x-r.w/2),Z(r.z-r.d/2),r.w*u,r.d*u,r.inside?['#e5dece','#f0dfc4','#e6e6da','#e1dfde'][i]:'#cdd7c1')
 }
 for(const x of i===3?[21.5]:[3,21.5]){
  body+=rect(X(x-2.31),Z(-10.71),4.62*u,10.71*u,stein)
  for(const t of [-1,1])for(let j=0;j<=12;j++)body+=strich(X(x+t*1.12-.98),Z(-2-j*.56),X(x+t*1.12+.98),Z(-2-j*.56),linie,1)
  body+=label(X(x),Z(-9.29),'Podest',13)+label(X(x),Z(-.75),'Luftraum',12)
 }
 if(i===1)body+=rect(X(-.55),Z(17.28),20.12*u,1.33*u,stein)
 if(i===2)body+=rect(X(2.42),Z(5.22),5.09*u,3.56*u,'#94d2d1')+label(X(4.98),Z(7.2),'Verbundglas',13)
 for(const b of m.solids.filter(q=>q.x>=0&&q.x<=24&&q.z>=0&&q.z<17.4&&q.y>=y&&q.y<y+3.8&&
  (q.kind==='sdoor'||q.kind==='sglass'&&!q.boden||q.kind==='swall'&&q.y+q.h/2>y+1.6&&q.y-q.h/2<y+1.6))){
  body+=rect(X(b.x-b.w/2),Z(b.z-b.d/2),b.w*u,b.d*u,b.kind==='sdoor'?gold:b.kind==='sglass'?glas:linie)
 }
 for(const r of m.rooms.filter(q=>q.phase===phase&&q.code)){
  body+=label(X(r.x),Z(r.z)-5,phase+r.code,12,gold)+label(X(r.x),Z(r.z)+12,r.roomName,13)
 }
 for(const d of m.doors.filter(q=>q.phase===phase&&q.storm))body+=label(X(d.x)+9,Z(d.z)-7,'★',19,gold)
 if(i===0)body+=label(106,Z(10.5),'Rampe → Tor')
 if(i===1)body+=label(825,Z(14),'← Gartenstiege')+label(295,Z(18.07),'↓ Pool')
 if(i===3)body+=label(826,Z(14),'→ Aussenpodest')
 body+=strich(43,730,158,730,linie,4)+label(100,755,'5 m')
 blattSchreiben('plan-'+phase,'0'+phase+'   /   '+name+'     ·     +'+y+',00 m',body,'Ocker  Tür bis 2,44 m    ·    ★  Sturmtür    ·    Petrol  Glas    ·    '+['Kellerlicht  2,48–3,28 m','Wintergarten  0,90–2,48 m','Balkonbrüstung  1,17 m','Seitengang  1,25–2,88 m'][i])
}
let s=label(102,180,'Waldtor  +4')+label(380,180,'Haus  0 / 4 / 8 / 12')+label(742,180,'Aussenabstieg')+label(842,782,'Steg  ±0')
const Y=y=>712-25*y
for(let i=0;i<4;i++){
 const y=i*4
 s+=rect(261,Y(y+4),239,100,i===0?stein:i===1?'#eed7b7':i===2?'#dcded5':'#b1977c')
 s+=rect(261,Y(y)-6,239,6,linie)+label(376,Y(y+1.75),['Garage  /  Technik','Wohnen','Galerie  /  Glasfeld','Studio'][i],16)
 s+=rect(491,Y(y+2.48),9,39.5,glas)+label(284,Y(y+.45),'+'+y,14)
 if(i<3)s+=strich(260,Y(y),189,Y(y+2),gold,5)+strich(189,Y(y+2),162,Y(y+2),gold,5)+strich(162,Y(y+2),260,Y(y+4),gold,5)
}
s+=strich(245,312,376,251,linie,8)+strich(376,251,506,312,linie,8)+rect(500,Y(8),80,6,linie)+rect(500,Y(4),168,8,linie)+rect(573,Y(8),4,100,linie)
s+=label(557,Y(8)-10,'Balkon')+label(535,Y(4)-12,'Terrasse')+rect(38,612,117,100,stein)+strich(38,611,142,611)+strich(142,611,262,712,linie,4)
s+=label(100,664,'Kiesrampe')+label(199,378,'Kern')+label(755,595,'Seeabsatz  +4')+rect(797,719,127,23,glas)+rect(751,709,140,6,linie)
for(let j=0;j<6;j++){
 const x=515+44*j,y=Y(12-j*2)
 s+=strich(x,y,x+16,y,gold,5)+strich(x+16,y,x+44,y+50,gold,5)
}
s+=label(458,810,'Schematische Projektion der Wege   ·   Glasbrüstung 1,17 m   ·   Geschossraster 4,00 m',16)
blattSchreiben('schnitt','Wald  →  Sockel  →  Terrasse  →  Badesteg',s,'Entwurf    /    Steigung in 2-m-Läufen mit Podesten     ·     Aussen 12 → 4 → 0 m     ·     Garten 0 → 4 m')
