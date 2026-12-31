import {druckbogen} from '../druckbogen.js'
import {innenfarbe,bodenschatten} from './innenlicht.js'
import {innenboden,raumplaene} from './raumplan.js'
import {post} from './postraum.js'
import {coop,brocki} from './kaufraum.js'
import {woodwork,flyer} from './hallenraum.js'

const einrichten={post,woodwork,coop,brocki,flyer}
const graphit=0x252930,alu=0xacaea7,weiss=0xfff9e5,glas=0x699ca2
const pi=Math.PI

function werkzeug(plan,k){
 const {p,yaw}=plan
 function volumen(form){
   return (x,y,d,w,h,t,f,m=0,a=0,rx=0,rz=0)=>k[form](...p(x,y,d),w,h,t,f,m,rx,a-yaw,rz)
 }
 const box=volumen('box')
 function sign(text,x,y,d,w,h,fg=weiss,bg=graphit,a=0){
   const i=Math.sin(a),j=Math.cos(a)
   box(x-.022*i,y,d+.022*j,w+.015,h+.015,.044,bg,0,a)
   k.sign(text,...p(x+.021*i,y,d-.021*j),w,h,a-yaw,fg,bg)
 }
 function wire(x,y,d,X,Y,D,b,f,form='tube',m=0){
   k.wire(...p(x,y,d),...p(X,Y,D),b,f,form,m)
 }
 return {...plan,box,sign,wire,cyl:volumen('cyl'),ell:volumen('ell'),halo:volumen('halo')}
}

function raumhuelle(r){
 const {box,l,v,t,h,foyer,key,breite,farben:[boden,wand,decke,rand]}=r
 const holz=key==='woodwork',b=breite/2
 const belag=key==='coop'||key==='post'?60:61
 // Jede Schale hat ein eigenes Profil. An den gemeinsamen Kanten
 // treffen die Platten stumpf aufeinander, ohne doppelte Oberflächen.
 function platte(L,R,A,B,H){
   box((L+R)/2,-.091,(A+B)/2,R-L,.182,B-A,boden,belag)
   box((L+R)/2,H+.046,(A+B)/2,R-L,.092,B-A,decke)
 }
 function seite(x,a,b,seite,H=h){
   const d=(a+b)*.5
   box(x+seite*.065,H*.5,d,.13,H+.028,b-a,wand)
   box(x-seite*.013,.084,d,.036,.174,b-a,rand)
   box(x-seite*.025,H-.128,d,.053,.218,b-a,wand)
 }
 function quer(d,a,b,seite,H=h){
   const x=(a+b)*.5
   box(x,H*.5,d+seite*.065,b-a,H+.022,.13,wand)
   box(x,.084,d-seite*.013,b-a,.174,.036,rand)
   box(x,H-.128,d-seite*.025,b-a,.218,.053,wand)
 }
 platte(l,r.r,v||.085,t+.105,h)
 seite(l,v||.136,t+.041,-1)
 seite(r.r,holz?4.56:v||.136,t+.041,1)
 quer(t,l,r.r,1)
 const entree=foyer??[l,r.r,0,t]
 const [links,rechts,,ende]=entree,hoch=holz?3.16:h
 if(v){
   quer(v,l,links,-1)
   quer(v,rechts,r.r,-1)
   platte(links,rechts,.085,v,h)
   seite(links,.136,v,-1)
   seite(rechts,.136,v,1)
 }
 if(holz){
   platte(links,rechts,.085,ende,hoch)
   quer(.26,l,links,-1)
   quer(ende,links,rechts,1,hoch)
   seite(rechts,.136,ende,1,hoch)
   seite(links,.14,.65,-1,hoch)
   box(links,(h+hoch)*.5,2.355,.163,h-hoch,4.43,wand)
   box(links,hoch-.125,2.615,.278,.25,4.013,rand)
   for(const d of [.587,4.546])box(links,hoch*.5,d,.242,hoch,.182,rand)
   for(let i=0;i<19;i++)box(-2.626+.212*i,1.55,4.593,.179,3.112,.081,
     [0xd49b66,0xb97a45,0xd8ae72,0xc88855][i%4],19)
   r.sign('WOODWORK',-.392,1.87,4.521,2.92,.564,weiss,rand)
   r.sign('‹   AUSSTELLUNG',-.399,1.27,4.516,2.06,.27,graphit,0xe8b666)
   for(const d of [1.29,3.51]){
     box(-.628,3.115,d,2.852,.114,.174,rand)
     box(-.628,3.045,d,2.752,.043,.124,weiss,12)
   }
 }
 quer(.26,links,-b,-1,hoch)
 quer(.26,b,rechts,-1,hoch)
 box(0,(hoch+2.34)*.5,.193,breite+.02,hoch-2.34,.139,wand)
}

function eingang(r,k){
 const {breite:w,box,key,sign,farben:[,,,rahmen,akzent]}=r
 const b=w/2
 // Türschwelle, versenkte Fussmatte und profilierte Laufschienen.
 if(r.anstieg){
   const a=Math.atan2(r.anstieg,.65)
   box(0,-r.anstieg/2-.04*Math.cos(a),-.925+.04*Math.sin(a),
     w+.105,.08,Math.hypot(r.anstieg,.65),0xbab4a7,0,0,a)
 }
 box(0,-.065,-.248,w+.103,.13,.716,alu)
 box(0,.004,-.148,w,.013,.102,graphit)
 for(const d of [-.56,-.49,-.42,-.35])box(0,.006,d,w-.117,.014,.028,rahmen)
 box(0,.012,1.159,w+.243,.024,1.592,graphit)
 for(let i=0;i<19;i++)box(0,.028,.45+i*.078,w+.169,.014,.038,0x525557)
 if(key==='brocki'){
   box(-.285,-.081,-1.02,1.934,.153,.898,0x978d7d)
   box(-.286,.006,-1.448,1.872,.018,.08,0xf1b645)
 }
 for(const side of [-1,1]){
   box(side*(b+.045),1.181,-.063,.114,2.362,.865,rahmen)
   box(side*(b-.008),1.182,.102,.054,2.364,.37,alu)
   box(side*(b+.043),.323,-.502,.119,.646,.031,alu)
 }
 box(0,2.374,-.067,w+.276,.207,.879,rahmen)
 box(0,2.315,-.517,w+.169,.034,.033,akzent)
 box(0,2.261,-.332,w-.114,.027,.076,weiss,12)
 box(0,2.413,-.539,.22,.071,.086,graphit)
 box(0,2.411,-.584,.073,.021,.012,0x5df0ac,12)
 const posthaus=key==='post'
 sign(posthaus?'POSTZÄNTRUM':'EINGANG',0,2.37,-.598,posthaus?1.462:1.011,.154,weiss,rahmen)
 sign('AUSGANG',0,2.47,.449,1.211,.225,weiss,0x216048,pi)
 k.end()
 const fluegel=[]
 for(const side of [-1,1]){
   // Die zwei Scheiben gleiten hinter die innere Leibung.
   const obj=k.begin(...r.p(0,0,0))
   const x=side*b*.5
   box(x,1.125,.032,b-.021,2.197,.029,glas,8)
   for(const i of [-1,1])box(x+i*(b*.5-.026),1.146,.032,.047,2.296,.075,rahmen)
   for(const y of [.109,2.245])box(x,y,.032,b,.141,.084,rahmen)
   box(x,.125,-.016,b-.085,.069,.023,alu)
   box(x,1.071,.032,b-.054,.056,.042,akzent)
   box(x,1.151,.032,b-.054,.048,.042,weiss,12)
   k.end()
   fluegel.push({obj,side})
 }
 return fluegel
}

export function innenraeume({THREE,kit,ground,height},scene){
 const raeume=raumplaene(height)
 const {bezug,tuer,halle,anbau}=kit.uniforms
 const schatten={value:null},gruppe=new THREE.Group()
 scene.add(gruppe)
 const k=druckbogen(gruppe,()=>innenfarbe,[],{bezug,tuer,halle,anbau,schatten})
 for(const plan of raeume){
   const r=werkzeug(plan,k)
   plan.gruppe=k.begin(...r.p(0,0,0))
   raumhuelle(r)
   einrichten[r.key](r)
   plan.fluegel=eingang(r,k)
   plan.schatten=bodenschatten(THREE,r)
 }
 k.finish()
 ground.connect(innenboden(raeume))

 function update({x,z,air}){
   const nah=!air&&raeume.find(r=>(x-r.X)**2+(z-r.Z)**2<74**2)
   gruppe.visible=!!nah
   if(!nah){tuer.value.y=0;return}
   const r=nah
   for(const p of raeume){
     p.gruppe.visible=p===r
     for(const {obj} of p.fluegel)obj.visible=p===r
   }
   bezug.value.set(r.X,r.Z,r.c,r.s)
   tuer.value.set(r.Y,r.breite/2,2.392,r.h)
   halle.value.set(r.l,r.r,r.v,r.t)
   anbau.value.set(...(r.foyer??[0,0,0,0]))
   schatten.value=r.schatten
   const [a,d]=r.lokal(x,z)
   // Distanzgesteuert. Bei jedem Lauftempo ist die Öffnung schon vor
   // der Schwelle vollständig frei. Kein Timer im stehenden Bild.
   const f=Math.max(0,Math.min(1,(3.86-Math.hypot(a,d))/2.46))
   const weg=f*f*(3-2*f)*(r.breite*.5+.055)
   for(const {obj,side} of r.fluegel)obj.position.set(...r.p(side*weg,0,0))
   if(d>.2&&Number.isFinite(r.boden(a,d)))return r.name
 }
 return {raeume,update}
}
