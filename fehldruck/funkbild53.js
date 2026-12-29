// Geometrie im gemeinsamen Instanzpuffer. Die Weltpositionen stammen aus
// der Flugbahn, damit auch in Zeitlupe Steuerung und Bild synchron bleiben.
import {add,vec} from './space.js'
import {auftraege53} from './flug53.js'

const hell=0xc2cbc2,dunkel=0x252e32,glas=0x193e4c,gruen=0x52614c,orange=0xf79839
function maschine(api,p,yaw,typ,t){
 const {bits,glows,put}=api,f=vec(yaw),r=vec(yaw+Math.PI/2)
 const teil=(x,y,z,b,h,d,farbe,neigung=0,twist=0,roll=0,mesh=bits)=>{
  const m=add(add(p,f,z),r,x)
  put(mesh,m.x,m.y+y,m.z,b,h,d,farbe,neigung,-yaw+twist,roll)
 }
 const puls=t%1<.12?glows:bits
 if(typ==='heli'){
  teil(0,0,0,2.46,2.08,6.9,gruen)
  teil(0,-.15,3.53,2.35,1.58,1.95,gruen,-.28)
  teil(0,.63,3.5,2.27,.91,1.54,glas,-.53)
  teil(0,.71,3.8,.08,.99,1.07,hell,-.53)
  teil(0,-.95,.4,1.77,.55,6,dunkel)
  teil(0,.39,-5.99,.72,.91,6.26,gruen,-.115)
  teil(0,1.57,-8.73,.32,2.87,1.07,gruen,-.39)
  teil(0,1.11,-7.92,3.64,.13,.84,gruen)
  teil(0,1.58,0,.25,1.17,.25,dunkel)
  for(let j=0;j<3;j++)teil(0,2.15,0,16.7,.065,.25,dunkel,0,t*22+j*Math.PI/3)
  for(let j=0;j<2;j++)teil(.32,1.68,-8.89,.07,3.22,.16,dunkel,t*31+j*Math.PI/2)
  for(const i of [-1,1]){
   teil(.78*i,1.05,-.61,.83,.78,3.64,gruen)
   teil(.78*i,1.05,-2.42,.64,.57,.25,dunkel)
   teil(1.2*i,.34,.53,.11,.78,4.98,glas)
   for(const k of [-1,0,1])teil(1.28*i,.34,.53+k*1.17,.05,.82,.09,gruen)
   teil(1.49*i,-.64,.14,.83,.65,3.5,gruen)
   teil(1.32*i,-1.43,.82,.39,.69,.69,dunkel)
   teil(1.87*i,-.47,.52,.34,.28,3.73,dunkel)
   teil(1.91*i,-.31,-1.3,.15,.16,.2,i>0?0x21f799:0xff3f2a,0,0,0,puls)
  }
  teil(0,-.14,-7.6,.24,.89,.31,dunkel);return
 }
 const ac=typ==='ac',b=ac?1:.43,fell=ac?0x677071:0x9ca5a0
 const rumpf=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,m=bits)=>teil(x*b,y*b,z*b,w*b,h*b,d*b,c,rx,ry,rz,m)
 rumpf(0,.06,.25,2.7,2.81,17.4,fell)
 rumpf(0,-.7,8.85,2.53,1.62,2.66,fell,-.21)
 rumpf(0,.52,8.7,2.51,1.11,1.46,glas,-.49)
 rumpf(0,1,-9.38,1.89,1.81,5.88,fell,-.23)
 rumpf(0,3.35,-11.14,.43,5.43,3.1,fell,-.44)
 rumpf(0,1.59,-10.02,10.55,.24,2.18,fell)
 for(const i of [-1,1]){
  rumpf(i*6.72,1.29,.88,13.5,.51,3.45,fell,0,-i*.08)
  rumpf(i*13.44,1.27,.36,.22,.48,.95,i>0?0x28f379:0xfc352f,0,0,0,puls)
  for(const z of [-5,-3,-1,1,3,5])rumpf(i*1.35,.6,z,.09,.4,.45,dunkel)
  for(const k of ac?[3.56,8.1]:[5.6]){
   rumpf(k*i,.76,1.46,1.25,1.31,4.65,fell)
   rumpf(k*i,.74,3.88,.68,.75,.64,dunkel)
   for(const a of [0,Math.PI/2])rumpf(k*i,.73,4.27,.25,3.73,.12,dunkel,0,0,t*29+a)
  }
 }
 if(ac)for(const z of [-4,-2,2])rumpf(-2.1,-.53,z,2.46,.29,.29,dunkel,0,0,.33)
}
function paket({put,bits},p,klein=false){
 const h=klein?.32:1
 put(bits,p.x,p.y+.36*h,p.z,1.16*h,.72*h,.88*h,gruen)
 put(bits,p.x,p.y+.72*h,p.z,1.18*h,.098*h,.91*h,dunkel)
 for(const i of [-1,1])put(bits,p.x+.31*i*h,p.y+.392*h,p.z,.11*h,.819*h,.93*h,orange)
 put(bits,p.x,p.y+.79*h,p.z,.36*h,.05*h,.28*h,hell)
}
export function funkWelt53(s,api){
 const {put,bits,line,blob}=api,t=s.t,d=s.boden138,q=s.anflug142
 if(s.kiste53)paket(api,s.kiste53)
 for(const p of s.pakete53||[])paket(api,p,true)
 if(d?.ladung53)paket(api,{x:d.x,y:d.y+.34,z:d.z},true)
 const turm=s.turm142
 if(turm?.abwehr53){
  put(bits,turm.x,turm.y+1.21,turm.z,.017,.4,.017,dunkel)
  put(bits,turm.x,turm.y+1.42,turm.z,.32,.108,.051,orange,0,t*4)
 }
 const id=q?.art53
 if(!id||id==='punkt')return
 const u=(t-q.start)/q.dauer
 if(id==='kiste'){
  const p={...q,y:q.y-.37}
  paket(api,p)
  if(u<.97){
   put(blob,p.x,p.y+4.93,p.z,5.9,1.44,5.9,hell)
   for(let j=0;j<10;j++){
    const a=vec(j*Math.PI/5),b=add(p,a,2.31)
    put(blob,b.x,p.y+4.62,b.z,1.82,1.32,1.82,j%2?gruen:hell)
    line({...b,y:p.y+4.2},{...p,y:p.y+.46},.025,hell)
   }
  }
  if(u<.7)maschine(api,add({...q.basis53,y:q.basis53.y+31},vec(q.kurs53),u*142),q.kurs53,'ac',t)
 }else if(id==='predator'){
  if(!q.live){
   line(q,{...q,y:q.y+1.76},.23,hell)
   put(blob,q.x,q.y+1.92,q.z,.26,.88,.26,orange)
  }
 }else if(!q.live){
  const a=q.kurs53+(id==='heli'?Math.atan2(Math.cos(u*2*Math.PI)*10,Math.sin(u*2*Math.PI)*46):id==='ac'?u*q.dauer*.12-Math.PI/2:0)
  maschine(api,q,a,id,t)
 }
}
export function funkHud53(s,g,project,text,w,h,f,mint,ocker){
 const q=s.anflug142,t=s.t
 const punkt=(p,label,farbe)=>{
  const a=project(p)
  if(a?.visible)text(label,a.x,a.y-12,f,farbe,0,150)
 }
 for(const p of s.aufklaerung53?.punkte??[])punkt(p,p.wagen?'◇ FZG':'◇',ocker)
 if(s.kiste53)punkt({...s.kiste53,y:s.kiste53.y+1.02},'▣ Versorgung',mint)
 if(q?.art53&&!q.live&&g.id!=='alpenblick')text(auftraege53[q.art53].name+' · '+Math.ceil(q.dauer-t+q.start)+' s',w*.5,h*.267,f,ocker,0,.48*w)
 if(g.id==='murmeltier'&&s.boden138){
  const d=s.boden138,p=d.plan53
  if(d.a53)punkt(d.a53,'A',mint)
  if(p?.orte[1])punkt(p.orte[1],'B',mint)
  if(p?.orte.length===1)punkt(p.orte[0],'◇ Ziel',mint)
  const a=d.ladung53?'Fracht · '+d.ladung53.n+' Schuss':d.sammeln53?'Munition sammeln':''
  if(a)text(a,w*.5,h*.283,f,ocker)
 }
}
