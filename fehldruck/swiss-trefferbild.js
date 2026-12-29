// Anzeige und Ton bleiben ausserhalb des Kontrollpunkts. Die Bilanz wird
// erst nach der tatsächlichen Wirkung der einzelnen Ladung erzeugt.
const signale=new WeakMap()
const meldung={
 abpraller:'PANZERUNG',treffer:'TREFFER',antrieb:'ANTRIEB AUS',geschuetz:'GESCHÜTZ AUS',zerstoert:'ZERSTÖRT'
}
const rang={abpraller:0,treffer:1,antrieb:2,geschuetz:3,zerstoert:4}
export function trefferbild(s){
 const q=signale.get(s)
 if(!q||q.sitz!==s.sw.seat)return null
 const alter=s.t-q.t
 return alter>=0&&alter<q.dauer?{...q,alter}:null
}
export function bordmeldung(alt,art){
 // Stärkere Meldungen überleben die nächste Kugel derselben Salve.
 if(alt&&(alt.alter<.145||alt.art!=='treffer'&&alt.art!=='abpraller'&&alt.alter<.65)&&rang[alt.art]>=rang[art])return
 return {art,text:meldung[art],dauer:rang[art]>1?1.12:.31}
}
export function bestaetigen(s,objekt,art,pos,emit){
 const q=bordmeldung(trefferbild(s),art)
 if(!q)return
 const {x,y,z}=pos
 signale.set(s,{...q,t:s.t,id:objekt.id,pos:{x,y,z},sitz:s.sw.seat})
 if(art!=='abpraller')s.sw.ride.treffer=s.t
 emit({type:'sound',name:'bord_'+art})
}
export function bordwirkung(v,vorher){
 if(!vorher.hp||!v||v.escaped)return
 if(v.hp<=0)return 'zerstoert'
 if(v.waffenausfall&&!vorher.turm)return 'geschuetz'
 if((v.antriebAus||v.antriebsausfall)&&!vorher.motor)return 'antrieb'
 if(v.hp<vorher.hp)return 'treffer'
}
export function bordbilanz(s,v,vorher,p,emit){
 const art=bordwirkung(v,vorher)
 if(art)return bestaetigen(s,v,art,p,emit)
}
export function treffervisier(ctx,s,u){
 treffersignal(ctx,trefferbild(s),u,ctx.canvas.width,ctx.canvas.height)
}
export function treffersignal(ctx,q,u,w,h){
 if(!q)return
 const x=w/2,y=h/2,kaputt=rang[q.art]>1
 const farbe=q.art==='abpraller'?'#ffd465':kaputt?'#fff8d3':'#74ffda'
 ctx.save()
 ctx.font='700 '+u+'px monospace'
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.globalAlpha=Math.min(1,(q.dauer-q.alter)*12)
 const r=u*(1.3+.65*Math.max(0,1-q.alter*6))
 if(q.alter<.25&&q.art!=='abpraller'){
  for(const rand of [true,false]){
   ctx.lineWidth=rand?4.5:2;ctx.strokeStyle=rand?'#091b18':farbe
   ctx.beginPath()
   for(const a of [-1,1])for(const b of [-1,1]){
    ctx.moveTo(x+a*r*.58,y+b*r*.58);ctx.lineTo(x+a*r,y+b*r)
    if(kaputt)ctx.lineTo(x+a*r*1.36,y+b*r)
   }
   ctx.stroke()
  }
 }
 if(q.art!=='treffer'){
  const l=ctx.measureText(q.text).width+u*1.1,cy=y+Math.min(u*4.15,h*.158)
  ctx.fillStyle='#081012ed';ctx.fillRect(x-l/2,cy-u*.77,l,u*1.54)
  ctx.fillStyle=farbe;ctx.fillText(q.text,x,cy)
 }
 ctx.restore()
}
