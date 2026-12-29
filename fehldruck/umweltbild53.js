import {add,vec,eyes,dist,len,clamp} from './space.js'
import {karte} from './swiss-karte.js'
import {bauart,winde} from './umwelt53.js'

export function umweltbild53(s,{line,put,bits,blob,glows}){
 const t=s.t
 for(const a of s.stege53||[]){
  const farbe=a.bis-t<3?0xffb462:0xd3d9bb
  for(const b of a.teile){
   put(bits,b.x,b.y,b.z,b.w,.204,b.d,farbe)
   for(const j of [-1,1]){
    const p=add(b,vec(a.winkel*Math.PI/2+Math.PI/2),j*.52)
    put(blob,p.x,b.high-.051,p.z,b.w>.5?.41:.53,.14,b.w>.5?.53:.41,0xf6efcb)
   }
  }
 }
 for(const a of s.siegel53||[]){
  const q=karte(s.op).doors[a.id]
  for(const j of [-1,1])for(let h=-3;h<=3;h++){
   const f=q.w>q.d,w=q.w*(f?.43*j:h*.02),d=q.d*(f?h*.02:j*.43)
   put(blob,q.x+w,q.y+h*q.h*.133,q.z+d,f?.31:q.w+.19,.54,f?q.d+.19:.31,0xeae5c2)
  }
 }
 for(const a of s.film53||[]){
  const klein=clamp((a.bis-t)*1.6,.12,1)
  put(blob,a.x,a.y,a.z,.85*klein,.029,.70*klein,0x372827,0,a.winkel)
  put(blob,a.x,a.y+.009,a.z,.74*klein,.026,.55*klein,0x75502d,0,a.winkel)
  put(blob,a.x+.046,a.y+.018,a.z,.52*klein,.019,.14*klein,0xba9357,0,a.winkel+.46)
  if(a.zund!=null)put(glows,a.x,a.y+.078,a.z,.44,.27,.44,0xff9338)
 }
 const neu=s.film53?.at(-1)
 if(neu&&t-neu.von<.11&&s.kalt53&&s.w.slots[s.w.slot]?.id==='flamer'){
  const start=add(eyes(s.p),vec(s.p.yaw+.36,s.p.pitch-.33),.52)
  const v=add(neu,start,-1)
  for(let i=0;i<12;i++){
   const u=(i+t*47%1)/12,b=add(start,v,u)
   put(blob,b.x+.022*Math.cos(i*3),b.y+.32*u*(1-u),b.z,.072,.071,.092,0xcc9853)
  }
 }
 for(const q of s.kameras53||[]){
  put(blob,q.x,q.y,q.z,.108,.088,.118,0x173033)
  put(glows,q.x,q.y,q.z,.11,.11,.11,0x50dbb4)
 }
 for(const q of s.sensoren53||[]){
  const u=q.ton>t-1.5?.18:.092
  put(blob,q.x,q.y,q.z,.112,.081,.11,0x483222)
  put(glows,q.x,q.y,q.z,u,u,u,0xffb34c)
 }
 let von
 for(const p of s.fugen53||[]){
  if(t-p.t>9||dist(p,s.p)>24)continue
  if(von&&p.key===von.key&&p.t-von.t<.29&&len(von,p)<.91)line(von,p,.023,0x422919)
  von=p
 }
}
export function umwelthinweis53(s,g,zeile,text,w,h,gr){
 if(g.id==='gletscher'&&s.bau53)zeile(bauart[s.bau53].toUpperCase())
 if(g.id==='flamer'&&s.kalt53)zeile('BRENNSTOFF · '+(s.film53?.length||0))
 if(g.id==='harpoon'&&s.band138)zeile('WINDE · '+winde[s.kraft53??2]+' · '+Math.ceil(len(s.band138.a,s.band138.b))+' m')
 const f=s.sensoren53?.find(a=>s.t-a.ton<1.2)
 if(f)text('SENSOR '+(s.sensoren53.indexOf(f)+1)+' · '+Math.ceil(dist(s.p,f))+' m',w*.5,h*.74,gr,'#ffbc4a')
}
