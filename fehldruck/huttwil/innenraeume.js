import {druckbogen} from '../druckbogen.js'
import {innenfarbe,bodenschatten} from './innenlicht.js'
import {innenboden,raumplaene} from './raumplan.js'
import {post,postOben} from './postraum.js'
import {coop,brocki,brockiOben} from './kaufraum.js'
import {woodwork,flyer} from './hallenraum.js'
import {migros,ottos,wohnen} from './maerkte.js'
import {biofarm,landi,bioOben} from './agrarraum.js'
import {campus} from './sporthalle.js'
import {wohnungen} from './wohnungen.js'
import {velobuero} from './velobuero.js'
import {deckenplatte,stockhuelle,treppenhaus} from './treppenhaus.js'
import {nummer,etagenname} from './geschosse.js'
import {stadthaus,stadtsaal} from './stadtsaal.js'
import {hirte,hotelzimmer} from './hotelraum.js'
import {holzmuster} from './holzmuster.js'
import {planbuero} from './planbuero.js'
import {metalllager} from './metalllager.js'
import {remise} from './remise.js'
import {schuerch,lanz} from './werkraum.js'
import {werkhalle,hallentor} from './hallenform.js'

import {krone,kronenzimmer} from './krone.js'
import {spinnerei,farbatelier} from './spinnerei.js'
import {dornacker,sportEtage} from './dornackerraum.js'
import {werkhofraum,hofEtage} from './werkhofraum.js'
import {biglaraum,biglaEtage} from './biglaraum.js'

const einrichten={krone,wolle:spinnerei,dornacker,werkhof:werkhofraum,bigla:biglaraum,post,woodwork,coop,brocki,flyer,ottos,migros,landi,campus,biofarm,stadthaus,hirte,remise,schuerch,lanz}
const obere={krone:kronenzimmer,wolle:farbatelier,dornacker:sportEtage,werkhof:hofEtage,bigla:biglaEtage,stadthaus:stadtsaal,hirte:hotelzimmer,schuerch:holzmuster,lanz:planbuero,brocki:brockiOben,post:postOben,ottos:wohnen,biofarm:bioOben,coop:wohnungen,flyer:velobuero}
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
 function flatSign(text,x,y,d,w,t,fg,bg=null,a=0){
   k.sign(text,...p(x,y,d),w,t,a-yaw,fg,bg,0,-pi/2)
 }
 function wire(x,y,d,X,Y,D,b,f,form='tube',m=0){
   k.wire(...p(x,y,d),...p(X,Y,D),b,f,form,m)
 }
 return {...plan,box,sign,flatSign,wire,cyl:volumen('cyl'),ell:volumen('ell'),halo:volumen('halo')}
}

function raumhuelle(r){
 if(r.form)return werkhalle(r,deckenplatte)
 const {box,l,v,t,h,foyer,key,breite,farben:[boden,wand,decke,rand]}=r
 const holz=key==='woodwork',b=breite/2
 const belag=r.belag??61
 // Jede Schale hat ein eigenes Profil. An den gemeinsamen Kanten
 // treffen die Platten stumpf aufeinander, ohne doppelte Oberflächen.
 function platte(L,R,A,B,H,farbe=boden){
   box((L+R)/2,-.091,(A+B)/2,R-L,.182,B-A,farbe,belag)
   deckenplatte(box,L,R,A,B,H+.046,.092,decke,r.stock[0]?.stiege)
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
 const [links,rechts,,ende]=entree,hoch=r.vorhoehe??h
 if(v){
   if(links>l)quer(v,l,links,-1)
   else if(links<l)quer(v,links,l,1,hoch)
   if(rechts<r.r)quer(v,rechts,r.r,-1)
   else if(rechts>r.r)quer(v,r.r,rechts,1,hoch)
   platte(links,rechts,.085,v,hoch,r.vorboden)
   seite(links,.136,v,-1,hoch)
   seite(rechts,.136,v,1,hoch)
   if(hoch<h){
     const a=Math.max(l,links),b=Math.min(r.r,rechts)
     box((a+b)*.5,(h+hoch)*.5,v-.063,b-a,h-hoch,.13,wand)
   }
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
 const sturz=r.tor??2.34
 box(0,(hoch+sturz)*.5,.193,breite+.02,hoch-sturz,.139,wand)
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
 if(r.tor)return hallentor(r,k)
 const gasthof=key==='krone'||key==='hirte'||key==='stadthaus'
 const metall=gasthof?0xc39b5c:alu
 box(0,-.065,-.248,w+.103,.13,.716,metall)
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
   box(side*(b-.008),1.182,.102,.054,2.364,.37,metall)
   box(side*(b+.043),.323,-.502,.119,.646,.031,metall)
 }
 box(0,2.374,-.067,w+.276,.207,.879,rahmen)
 box(0,2.315,-.517,w+.169,.034,.033,akzent)
 box(0,2.261,-.332,w-.114,.027,.076,weiss,12)
 box(0,2.413,-.539,.22,.071,.086,graphit)
 box(0,2.411,-.584,.073,.021,.012,0x5df0ac,12)
 const titel={krone:'KRONE',wolle:'WOLLSPINNEREI',dornacker:'DORNACKER',werkhof:'WERKHOF',bigla:'BIGLA',stadthaus:'Da Luca',hirte:'GUTER  HIRTE',lanz:'EMPFANG',post:'POSTZÄNTRUM',campus:'EISHALLE',landi:'GARTENMARKT',biofarm:'BIOFARM   LADEN'}[key]??'EINGANG'
 sign(titel,0,2.37,-.598,Math.min(w+.08,titel.length*.129),.154,weiss,rahmen)
 // Flache Lichtschranken sitzen geschützt in den seitlichen Profilen.
 for(const side of [-1,1])for(const y of [.334,.817]){
   box(side*(b-.041),y,-.313,.029,.101,.076,graphit)
   box(side*(b-.057),y,-.313,.008,.031,.038,side>0?0x4fa984:0xb72f28,12)
 }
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
   if(gasthof){
     box(x,.263,.032,b-.071,.424,.103,rahmen,19)
     box(x,.252,-.026,b-.137,.316,.042,0x885332,19)
     box(x,.123,-.053,b-.086,.111,.026,metall)
     for(const h of [.49,1.91])box(x,h,.032,b-.062,.059,.085,rahmen)
     for(const y of [.935,1.302])box(side*.157,y,-.061,.04,.038,.156,metall)
     box(side*.157,1.116,-.14,.05,.419,.055,metall)
     box(x,2.047,.032,.028,.259,.074,rahmen)
   }else{
     box(x,1.071,.032,b-.054,.056,.042,akzent)
     box(x,1.151,.032,b-.054,.048,.042,weiss,12)
   }
   k.end()
   fluegel.push({obj,side})
 }
 return fluegel
}

export function innenraeume({THREE,kit,ground,height},scene){
 const raeume=raumplaene(height)
 const {bezug,tuer,halle,anbau,neben,fluegel,aufbau,stockmax,unterbau,sohle}=kit.uniforms
 const {traufhoehen,mittelbau,dachraum,grenzen}=kit.uniforms
 const schatten={value:null},schattenfeld={value:null},etagen={value:new THREE.Vector4()},gruppe=new THREE.Group()
 scene.add(gruppe)
 const k=druckbogen(gruppe,()=>innenfarbe,[],{bezug,tuer,halle,anbau,schatten,schattenfeld,etagen,sohle})
 for(const plan of raeume){
   const r=werkzeug(plan,k)
   plan.gruppe=k.begin(...r.p(0,0,0))
   raumhuelle(r)
   einrichten[r.key](r)
   for(const og of plan.etagen){
     const feld=werkzeug({...plan,...og,p:(x,y,d)=>plan.p(x,y+og.y,d)},k)
     stockhuelle(feld,og===plan.stock.at(-1))
     if(og.nr<0)metalllager(feld)
     else obere[r.key](feld)
   }
   if(plan.stock.length)treppenhaus(r)
   plan.fluegel=eingang(r,k)
   plan.schatten=bodenschatten(THREE,r)
 }
 k.finish()
 ground.connect(innenboden(raeume))

 function update({x,z,air,ebene,dachY}){
   // Coop und OTTO’S liegen so nahe beieinander, dass sich die
   // Sichtbereiche überschneiden. Innerhalb hat das eigene Haus Vorrang.
   let r,beste=Infinity
   if(!air&&dachY===undefined)for(const plan of raeume){
     const dist=(x-plan.X)**2+(z-plan.Z)**2
     if(dist>plan.reichweite**2)continue
     const [a,d]=plan.lokal(x,z)
     if(d>0&&plan.boden(a,d)!==undefined){r=plan;break}
     if(dist<beste){beste=dist;r=plan}
   }
   gruppe.visible=!!r
   if(!r){tuer.value.y=0;return}
   for(const p of raeume){
     p.gruppe.visible=p===r
     for(const {obj} of p.fluegel)obj.visible=p===r
   }
   bezug.value.set(r.X,r.Z,r.c,r.s)
   tuer.value.set(r.Y,r.breite/2,r.tor??2.392,r.h)
   const leer=[0,0,0,0]
   halle.value.set(...(r.felder?.[0]??[r.l,r.r,r.v,r.t]))
   anbau.value.set(...(r.felder?.[1]??r.foyer??leer))
   neben.value.set(...(r.felder?.[2]??leer))
   fluegel.value.set(...(r.felder?.[3]??leer))
   const [a0,a1,a2,a3]=r.felder??[]
   traufhoehen.value.set(a0?.[4]??r.h,a1?.[4]??r.vorhoehe??r.h,a2?.[4]??0,a3?.[4]??0)
   const [og,mitte,oben]=r.stock,dach=r.stock.at(-1),ug=r.keller
   grenzen.value.set(og?.y??100,mitte?.y??100,oben?.y??100,0)
   if(mitte)mittelbau.value.set(mitte.l,mitte.r,mitte.v,mitte.t)
   if(oben)dachraum.value.set(oben.l,oben.r,oben.v,oben.t)
   stockmax.value=dach?dach.y+dach.h:0
   if(og)aufbau.value.set(og.l,og.r,og.v,og.t)
   sohle.value=ug?.y??0
   if(ug)unterbau.value.set(ug.l,ug.r,ug.v,ug.t)
   etagen.value.set(r.stock[0]?.y??100,r.stock[1]?.y??100,r.stock[2]?.y??100,1+r.etagen.length)
   schatten.value=r.schatten.tex
   schattenfeld.value=r.schatten.feld
   const [a,d]=r.lokal(x,z)
   // Distanzgesteuert. Bei jedem Lauftempo ist die Öffnung schon vor
   // der Schwelle vollständig frei. Kein Timer im stehenden Bild.
   const y=(ebene??r.boden(a,d)??r.Y)-r.Y
   const reichweite=r.tor?4.95:3.86
   const f=Math.abs(y)>1?0:Math.max(0,Math.min(1,(reichweite-Math.hypot(a,d))/(reichweite-1.4)))
   const weg=f*f*(3-2*f)*(r.breite*.5+.055)
   for(const {obj,side} of r.fluegel)obj.position.set(...r.p(side*weg,0,0))
   if(d>.2&&Number.isFinite(r.boden(a,d,ebene))){
     const nr=nummer(r.stock,y,r.keller)
     const og=r.stock[nr-1]
     if(og?.galerien&&y>og.y+og.galerien.hub-.2)return r.name+' · Schlafgalerie'
     if(r.galerie&&y>2)return r.name+' · Galerie'
     return nr?r.name+' · '+etagenname(nr):r.name
   }
 }
 return {raeume,update}
}
