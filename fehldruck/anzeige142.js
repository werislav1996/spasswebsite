import {ausstoss} from './fernoptik.js'
import {add,clamp,dist,eyes,len,vec} from './space.js'
import {schild53} from './platte53.js'
import {dauer142,kamera142,strahlpaar142,hoch} from './feld142.js'
import {funkWelt53,funkHud53} from './funkbild53.js'
import {auftraege53,wahl53} from './flug53.js'
import {karte} from './swiss-karte.js'
import {holzBild142} from './trennwand142.js'
import {aufsetzen142} from './arms.js'
import {config} from './ausruestung.js'
import {feldgeschuetz142} from './arms-142.js'
const mint='#7dffdc',ocker='#ffba68'
export function stellung142(root){
 let ding,teile,stand,gurt
 return function(s){
  const d=s?.turm142
  const g=d&&(!d.fern||!d.zoom)&&s.w.slots.find(a=>a?.id==='steinwaechter'&&a.stand142)
  if(!g){if(ding)ding.visible=false;return}
  if(!ding){ding=feldgeschuetz142();root.add(ding)}
  if(!teile||teile.some(k=>stand[k]!==g[k])){
   teile=Object.keys(config(g))
   stand=Object.fromEntries(teile.map(k=>[k,g[k]]))
   gurt=aufsetzen142(ding,g)
  }
  gurt(g.mag,d.schuss>=0?s.t-d.schuss:Infinity)
  ding.visible=true
  ding.position.copy(d)
  ding.turm.rotation.y=-d.yaw
  ding.rohr.rotation.x=d.hp?d.pitch:-.91
  ding.rohr.position.z=.027*clamp(1-(s.t-d.schuss)/.083)
  // Nur das Teleskop fährt aus. Gehäuse und Optik bleiben masshaltig.
  const u=s.w.aufbau142?clamp((s.t-s.w.aufbau142.start)/.64):1
  const hub=.174*(1-u*u*(3-2*u))
  ding.hub.position.y=-1000*hub
  ding.turm.position.y=.83-hub
  ding.waffe.visible=u>=.48
  if(d.hp&&d.schuss>=0&&s.t-d.schuss<.32)
   return ding.mund.getWorldPosition(ding.position.clone())
 }
}
export function welt142(s,{line,put,bits,glows,blob,austritt,geschuetz}){
 funkWelt53(s,{line,put,bits,glows,blob})
 if(s.sw)holzBild142(s,karte(s.op),{put,bits})
 const t=s.t,q=s.anflug142,d=s.turm142,paar=strahlpaar142(s)
 if(paar)line(...paar,.014,t<s.laserpaar142.ab?0xd79a29:0xff2525)
 if(geschuetz&&d.schuss>=0)ausstoss(d,t-d.schuss,geschuetz,{line,put,blob},true)
 if(geschuetz&&t-d.schuss<.053)
  put(glows,geschuetz.x,geschuetz.y,geschuetz.z,.22,.18,.2,0xffd580)
 const ziel=s.w?.punkt142
 if(ziel&&s.w.laser142!=null){
  const origin=add(eyes(s.p),vec(s.p.yaw,s.p.pitch),.44)
  const quelle=austritt?.({item:'alpenblick',origin,markierung142:true})
  if(quelle)line(quelle,ziel,.012,0xff313c)
  put(glows,ziel.x,ziel.y,ziel.z,.18,.18,.18,0xff2b1d)
 }
 if(q&&!q.live&&(!q.art53||q.art53==='punkt')){
  line(q,hoch(q,1.15),.17,0x484d47)
  line(hoch(q,1.1),hoch(q,2.4),.11,0xff9031)
  for(let i=0;i<6;i++)put(blob,q.x,q.y+2.4+i*.5,q.z,.2+i*.078,.45,.2+i*.078,0xcaccc6)
 }
 for(const k of s.schaum142||[]){
  put(bits,k.x,k.y,k.z,k.w*.96,k.h,k.d*.96,0xc1bf92)
  for(let j=0;j<7;j++){
   const u=(j-3)/7
   put(blob,k.x+(k.w>k.d?u*k.w:0),k.high-.075+.047*Math.sin(j*14),k.z+(k.w>k.d?0:u*k.d),
    k.w>k.d?.33:.61,.23,k.w>k.d?.61:.33,j%2?0xf4efcf:0xd8d9b4)
  }
 }
 const f=s.strahl142
 if(f?.bis>t){
  const von=austritt?.({item:'gletscher',origin:f.von})||f.von,weg=add(f.nach,von,-1)
  line(von,add(von,weg,Math.min(1,.9/(len(von,f.nach)||1))),.038,0xf4f2cc)
  for(let i=0;i<17;i++){
   const u=i?(i-1+t*17%1)/16:0,v=add(von,weg,u),r=.054+.13*u
   put(blob,v.x+.06*u*Math.cos(9*i),v.y+.11*u*Math.sin(5*i),v.z,r,r,r,0xf4f2cc)
  }
 }
 for(const e of s.enemies||[])if(e.schaumBis142>t&&e.hp>0){
  for(let j=0;j<8;j++)put(blob,e.x+.13*Math.cos(j*6),e.y+.16+.124*j,e.z+.1*Math.sin(j*3),.65,.44,.63,0xeee7c6)
 }
 if(s.schild138?.breit142){
  const a=s.schild138
  for(const v of [-1,1]){
   const u=add(a,vec(a.yaw+Math.PI/2),v*.82)
   put(bits,u.x,u.y+.66,u.z,.48,1.32,.075,0x434b50,0,-a.yaw)
   put(bits,u.x,u.y+.23,u.z,.48,.052,.09,0xe79a41,0,-a.yaw)
  }
 }
 if(s.schild138?.glas142){
  const a=s.schild138
  for(let j=0;j<4*a.glas142;j++){
   const b=add(hoch(a,1.07),vec(a.yaw),j%2?.051:-.051)
   line(b,add(hoch(b,.09*Math.sin(j*7)),vec(a.yaw+Math.PI/2),.3*Math.cos(j*41)),.009,0xe0e5dc)
  }
 }
 const schnitt=s.schnitt138
 if(schnitt?.ort&&t-schnitt.zeit<1.6){
  const b=schnitt.ort
  line(hoch(b,.036*schnitt.n),hoch(b,-.036*schnitt.n),.024,0x3d200e)
 }
 for(const k of s.spaene142||[]){
  const u=t-k.start
  if(u>4)continue
  for(let j=0;j<12;j++){
   const v=vec(j*17),f=Math.min(u,.74),p=add(k,v,f*(.87+Math.sin(j*3)*.51))
   const y=Math.max(k.boden+.048,k.y+u*(1.4+Math.cos(j*4))-5*u*u)
   put(bits,p.x,y,p.z,k.gross?.135:.066,.047,(k.gross?.55:.145)+.036*(j%5),j%2?0x744427:0xb5874c,f*8,j*.7,f*4)
  }
 }
 const b=s.lichtbogen142
 if(b?.bis>t){
  let a=b.von
  for(let i=1;i<=15;i++){
   const u=i/15,z=add(b.von,add(b.nach,b.von,-1),u)
   if(i<15){z.x+=.073*Math.sin(7*i+t*93);z.y+=.11*Math.cos(19*i+t*88)}
   line(a,z,.023,0x36ceff);line(a,z,.009,0xe6ffff);a=z
  }
 }
}
export function anzeige142(s,g,c,w,h,project,text,mobile){
 const t=s.t,k=kamera142(s),m=w/2,n=h/2,f=mobile?12:15
 funkHud53(s,g,project,text,w,h,f,mint,ocker)
 const titel=(a,b=mint)=>text(a,m,n-h*.176,f,b,0,.64*w)
 if(k?.art==='turm')return
 if(k){
  const u=k.art==='anflug',d=s.turm142
  c.save();c.strokeStyle=mint;c.lineWidth=1.5
  if(u&&s.anflug142.filter){c.fillStyle='rgba(2,60,71,.18)';c.fillRect(0,0,w,h)}
  c.strokeRect(12,12,w-24,h-24)
  for(const i of [-1,1]){
   c.fillStyle=mint;c.fillRect(m+10*i,n-1,17*i,2);c.fillRect(m-1,n+10*i,2,17*i)
  }
  c.restore()
  if(u){
   const q=s.anflug142,id=q.art53||'punkt'
   liveTitel(auftraege53[id].name.toUpperCase()+' · '+Math.ceil(q.dauer+q.start-t)+' s'+(id==='ac'?' · '+q.rest53+' Schuss':''))
   if(id==='ac'||id==='predator')text(id==='ac'?'Blick lenkt · Zielen zoomt · Feuer':'Mit Blick zum Einschlag steuern',m,n+h*.151,f,ocker,0,.63*w)
  }
  else titel('GOTTHARD · DURCHSCHLAG')
  return
 }
 function liveTitel(a){titel(a+(mobile?'':' · B zurück'))}
 if(g.id==='alpenblick'){
  const u=clamp((t-(s.w.laser142??t))/dauer142(g))
  titel(s.anflug142?auftraege53[s.anflug142.art53||'punkt'].name+' · '+Math.ceil(s.anflug142.dauer+s.anflug142.start-t)+' s':u>=1?'ERFASST · LOSLASSEN':u?'LASER · '+Math.round(100*u)+' %':auftraege53[wahl53(s)].name+' · FEUER HALTEN',u>=1?mint:ocker)
 }else if(g.id==='steinwaechter'&&g.stand142&&s.turm142){
  const d=s.turm142
  const betrieb=d.abwehr53?'ABFANGMODUL':d.wahl53===1?'SCHARFSCHÜTZEN':d.wahl53===2?'SCHWERE':d.wahl53===3?'ZUGEWIESEN':'WACHE'
  if(d.bogen53||d.spar53||d.alarm53)text([d.bogen53?d.bogen53+'°':'360°',d.spar53?'Sparmodus':'',d.alarm53?'Nur Alarm':''].filter(Boolean).join(' · '),m,n-h*.176+f*1.46,f,ocker)
  titel((d.hp?betrieb+' · '+d.hp+' HP':'AUSGEFALLEN')+' · '+Math.round(dist(s.p,d))+' m')
 }else if(g.id==='metalstorm')text((g.salven142||3)+' ×',m+39,n+35,f,mint)
 if(g.id==='sticky'&&g.gruppe53)text('GECKO · '+'ABC'[g.gruppe53-1]+' · '+(g.zeit53||0)+' s',m,n+51,f,ocker)
 if(g.id==='taser')text(g.mag+'/2 · '+(s.draht53?.length?'B · Impuls':'Kartuschen'),m,n+48,f,mint)
 if(g.id==='mortar'&&g.paar53)text(s.w.salvenziel53?'Folgeschuss · '+Math.max(0,s.w.salvenziel53.ab-s.t).toFixed(1)+' s':'Doppelschlag',m,n+54,f,ocker)
 if(g.id==='javelin'&&s.wagen53?.length)text((mobile?'Rad':'N')+' · '+s.wagen53.length+'/4 Fahrzeuge',m,n+h*.21,f,mint)
 const deckung=schild53(s.w)
 if(deckung){text('Schild · '+(g.fireAt>s.t||s.w.reload?'offen':'Pistole'),m,n+59,f,ocker);g=deckung}
 if(g.id==='shield'&&g.glas142&&(deckung||g.alt)&&!g.abgestellt138){
  c.save();c.strokeStyle='rgba(190,222,238,.66)';c.beginPath()
  for(let i=1;i<=g.glas142*4;i++){
   const x=m-.076*w,y=n-.04*h
   c.moveTo(x,y);c.lineTo(x+w*.045*Math.cos(i*5),y+h*.046*Math.sin(i*5))
  }
  c.stroke();c.restore()
  if(g.glas142>=3)text('SICHTFENSTER OFFEN',m,n+h*.16,f,ocker)
 }
}
