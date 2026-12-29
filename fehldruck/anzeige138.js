import {ausstoss} from './fernoptik.js'
import {add,clear,eyes,len,vec,clamp} from './space.js'
import {leistung138,zuender138} from './technik138.js'
import {kuehlDauer138} from './arsenal138.js'

import {umweltbild53,umwelthinweis53} from './umweltbild53.js'
const mint='#96ffe3',warm='#ffac58',schwarz='#091520'
const punkt=(p,y)=>({x:p.x,y:p.y+y,z:p.z})
export function welt138(s,{line,put,bits,glows,blob}){
 umweltbild53(s,{line,put,bits,glows,blob})
 const d=s.schild138
 if(d){
  const seit=vec(d.yaw+Math.PI/2),v=vec(d.yaw)
  const platte=(x,y,z,w,h,t,farbe)=>{
   const p=add(add(d,seit,x),v,z)
   put(bits,p.x,p.y+y,p.z,w,h,t,farbe,0,-d.yaw)
  }
  platte(0,.66,0,1.16,1.32,.076,0x273237)
  platte(0,1.07,0,.79,.184,.09,0x437076)
  platte(0,.23,0,1.16,.047,.095,0xe79a41)
  for(const i of [-1,1]){
   platte(i*.53,.67,0,.05,1.32,.1,0x11171f)
   platte(i*.39,.04,0,.11,.08,.61,0x151d27)
   line(add(add(d,seit,i*.39),v,-.29),punkt(add(d,seit,i*.39),.47),.055,0x435559)
  }
 }
 const bahn=s.bahn138
 if(bahn){
  const a=punkt(bahn.a,1.7),b=punkt(bahn.b,1.7)
  line(a,b,.018,0x26232c)
  line(punkt(a,.025),punkt(b,.025),.01,0xffaf44)
  for(const p of [a,b]){
   line(punkt(p,-1.7),p,.041,0x35434b)
   put(bits,p.x,p.y,p.z,.17,.091,.11,0xf6b04c)
  }
 }
 if(s.band138){
  const {a,b}=s.band138
  const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2-(s.kraft53===0?.44:.038),z:(a.z+b.z)/2}
  line(a,m,.027,0xc89c50);line(m,b,.027,0xc89c50)
 }
 for(const p of [s.haken138,s.band138?.a,s.band138?.b])if(p)put(blob,p.x,p.y,p.z,.105,.105,.105,0xe27d35)
 if(s.linse138&&!s.monitor138){
  const a=s.linse138
  put(blob,a.x,a.y,a.z,.086,.086,.086,0x193e3f)
  put(glows,a.x,a.y,a.z,.12,.12,.12,0x29ffcb)
 }
 const q=s.boden138
 // Die Optik sitzt oberhalb der Lafette. Zoom blendet das Rohr aus.
 if(q){
  const v=vec(q.richtung),seite=vec(q.richtung+Math.PI/2)
  const rohr=vec(q.yaw,q.pitch),turm=punkt(q,.257),spitze=add(turm,rohr,.43)
  if(q.dienst&&q.dienst!=='hand'||!s.p.hp||s.w.slots[s.w.slot]?.id!=='murmeltier'||s.w.outgoing||s.montage||s.pose){
   put(bits,q.x,q.y+.134,q.z,.34,.134,.53,0x596145,0,-q.richtung)
   for(const i of [-1,1]){
    const r=add(q,seite,i*.184)
    put(bits,r.x,r.y+.088,r.z,.081,.171,.59,0x191e22,0,-q.richtung)
    for(let j=-3;j<=3;j++){
     const a=add(r,v,j*.079)
     put(bits,a.x,a.y+.165,a.z,.088,.025,.043,0x646951,0,-q.richtung)
    }
   }
   put(bits,q.x,q.y+.26,q.z,.228,.124,.24,0x444b45,0,-q.yaw)
   line(turm,spitze,q.load==='normal'?.034:.063,0x192026)
   const linse=add(punkt(q,.32),rohr,.09)
   put(blob,linse.x,linse.y,linse.z,.071,.061,.074,q.kamera?0x489aa9:0x212121)
  }
  else if(!q.zoom){
   const hub=q.schuss<0?0:.027*clamp(1-(q.zeit-q.schuss)/.09)
   const ende=add(spitze,rohr,-hub),breite=q.load==='normal'?.034:.063
   line(turm,ende,breite,0x273330)
   line(add(ende,rohr,-.095),add(ende,rohr,-.036),breite*1.32,0x59635a)
   line(add(ende,rohr,-.029),ende,breite*1.15,0x171c20)
  }
  if(q.schuss>=0&&q.load!=='emp')ausstoss(q,q.zeit-q.schuss,spitze,{line,put,blob},q.load==='normal')
  if(q.schuss>=0&&q.zeit-q.schuss<.058)put(glows,spitze.x,spitze.y,spitze.z,.128,.115,.149,q.load==='emp'?0x54e9ff:0xff9444)
 }
}
export function anzeige138(s,g,c,w,h,project,text,mobile){
 const {t,w:a}=s,x=w*.5,y=h*.5,gr=mobile||h<480?12:15
 const zeile=(titel,farbe=mint)=>text(titel,x,y-Math.min(98,h*.164),gr,farbe,0,w*.54)
 const balken=(u,farbe)=>{
  const b=y-Math.min(98,h*.164)+6
  c.save();c.fillStyle=schwarz;c.fillRect(x-50,b,100,6)
  c.fillStyle=farbe;c.fillRect(x-49,b+1,98*clamp(u),4);c.restore()
 }
 const marke=(p,label,farbe=mint)=>{
  const q=project(p)
  if(q.visible&&clear(s,eyes(s.p),p,.12))text(label,q.x,q.y-14,gr,farbe)
 }
 if(s.monitor138){
  const rest=s.linse138?.bis!=null?' · '+Math.ceil(s.linse138.bis-t)+' s':''
  zeile('LUCHS'+rest+(s.kameras53?.length?(mobile?' · Tippen wechselt':' · T wechseln'):'')+(mobile?'':' · B zurück'))
  c.save();c.strokeStyle=mint;c.lineWidth=2;c.strokeRect(12,12,w-24,h-24);c.restore();return
 }
 if(s.fahrt138){zeile('Seilfahrt · '+Math.ceil(len(s.p,s.fahrt138.nach))+' m');return}
 umwelthinweis53(s,g,zeile,text,w,h,gr)
 if(a.lauf138){
  zeile('Laufwechsel',warm);balken((t-a.lauf138.start)/a.lauf138.dauer,warm)
 }else if(g.id==='gotthard'){
  if(g.pause138>t){
   zeile('KÜHLEN · '+(g.pause138-t).toFixed(1)+' s',warm)
   balken((g.pause138-t)/kuehlDauer138(g),warm)
  }else if(a.ladung138!=null){
   const u=leistung138(g,a,t),farbe=u>=1?warm:mint
   zeile(u>=1?'ÜBERLADUNG · KÜHLPAUSE':Math.round(100*u)+' %',farbe)
   balken(u,farbe)
  }
 }else if(g.id==='sticky'){
  zeile(zuender138(s))
  s.haft120?.forEach((z,i)=>marke(z,(z.scharf138?'◉ ':'')+(i+1),a.wahl138===i+1?warm:mint))
 }else if(g.id==='luchs'&&a.bolzen138)zeile(a.bolzen138===1?'KAMERABOLZEN':a.bolzen138===3?'GERÄUSCHSENSOR':'SEILBOLZEN')
 else if(g.id==='harpoon'&&a.koppel138&&!s.band138)zeile(s.haken138?'ZWEITER ANKER':'ERSTER ANKER')
 else if(g.id==='saw'&&s.schnitt138&&t-s.schnitt138.zeit<.28)balken(s.schnitt138.n/6,warm)
 if(s.bahn138&&['gaemse','luchs'].includes(g.id))for(const p of [s.bahn138.a,s.bahn138.b])marke(punkt(p,1.7),'◆')
}
