// Die Fassaden, Papierwickel und Leuchten verwenden dieselben Bruchformen
// wie die Druckerei. Nur die Lichtkreise liegen je Schauplatz anders.
import {zones} from './revier.js'
import {windowPiece,paperDamage} from './world-damage.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gold=0xf2b54b,blue=0x205d75
export const cut=x=>Math.min(1,Math.max(0,x))
export function ease(x){const a=cut(x);return a*a*(3-2*a)}
export const progress=(s,key,d=.78)=>s.flags[key]?ease((s.t-(s.actionAt?.[key]??-30))/d):0
export function lens(c,eye,aim){
 // Ein vorher benutztes Zielfernrohr darf die Filmkamera nicht einengen.
 c.fov=Math.atan(Math.max(.662,.86/c.aspect))*360/Math.PI
 c.position.set(...eye);c.lookAt(...aim);c.updateMatrixWorld()
}
export function damagePiece(k,b,moving){
 if(windowPiece(k,b,moving)||b.kind==='lamp')return true
 if(b.kind!=='roll')return false
 const {x,y,z,w,h}=b,top=y+h/2
 k.shade(x,y-h/2,z,w+.59,w+.59)
 paperDamage(k,b,moving,()=>{
  k.cyl(x,y,z,w,h,w,paper,14)
  for(const v of [-1,1]){
   k.cyl(x,y+v*h*.42,z,w+.012,.048,w+.012,ox)
   k.cyl(x,y+v*h*.39,z,w+.013,.017,w+.013,slate)
  }
  for(const r of [.92,.76,.55,.4])k.halo(x,top+.003,z,r*w,r*w,.038,light,0,R)
  k.cyl(x,top,z,.4,.063,.4,0x866443)
  k.cyl(x,top+.03,z,.28,.028,.28,black)
  k.sign('R 17',x,y,z+w*.497,.56,.28,0,black,light)
 })
 return true
}
export function lighting(k,id,m,move){
 const {box,wire,flat,begin,end,shaft,uniforms}=k
 m.lamps.forEach(({x,y,z,w,d,base,damageId,radius},i)=>{
  uniforms.fixture.value[i].set(x,y,z,radius)
  box(x,y+.15,z,w+.21,.18,d+.12,black)
  for(const a of [-1,1]){
   const X=x+a*(w/2-.15)
   box(X,y,z,.115,.34,d+.069,slate)
   if(m.chronik){
    const stop=m.decks.find(([a,b,c,d,h])=>x>=a&&x<=b&&z>=c&&z<=d&&h>base)
    const ceiling=stop?.[4]??(id==='bahnhof'?16:id==='server'?11.2:id==='villa'&&z<48?6.29:
     id==='zug'&&(z<11||z>61)?4.75:id==='sturm'&&z>51&&base===5?9.26:id==='hotel'&&base===5&&z<40?9.75:null)
    if(ceiling!=null)wire(X,y+.23,z,X,ceiling-.14,z,.047,black)
    else if(a===-1){
     const mast=id==='zug'?.37:x-2.15
     wire(mast,base,z,mast,y+.66,z,.125,slate)
     wire(mast,y+.66,z,x+1.5,y+.66,z,.127,slate)
     for(const side of [-1,1])wire(x+side*1.49,y+.64,z,x+side*1.49,y+.22,z,.083,black)
    }
   }else if(id==='port'&&i!==0){
    if(a===-1){
     // Ausleger mit Rückverankerung am Leuchtenkasten.
     wire(x-1.51,y+.23,z,x+1.51,y+.91,z,.074,slate)
     wire(x+1.51,y+.91,z,x+1.51,y+.23,z,.085,black)
     const [ax,ay,az]=[[0,0,0],[.4,8.9,47],[51,14,36],[72,14,46],[85,14,32],[75.92,13.93,85.3]][i]
     wire(x+1.51,y+.91,z,ax,ay,az,.071,black)
     wire(x-1.35,y+.25,z,ax,ay,az,.05,steel)
    }
   }else wire(X,y+.23,z,X,id==='tower'?base+4.98:id==='port'?7:id==='vault'?11.78:10.72,z,.047,black)
  }
  const g=begin(x,y,z);g.name='intact-'+damageId
  box(x,y,z,w,.204,d,0xffedb4,12)
  for(const a of [-1,1])box(x,y-.11,z+a*.13,w-.22,.057,.066,white,12)
  shaft(x,(y+base)*.5,z,radius*1.22,y-base,radius*1.26,0xffefae,15)
  flat(x,base+.037,z,radius*1.53,radius*1.41,0xffebb2,13)
  end()
  const staub=begin(x,y,z)
  for(let j=0;j<21;j++){
   const a=j*8.78
   const u=(j%6+.35)/6
   box(x+Math.cos(a)*u*1.56,y-u*(y-base),z+Math.sin(a)*u*.84,.027,.012,.017,0xffdd99,12)
  }
  end()
  move.push((s,_,u,options)=>{
   staub.visible=g.visible&&!options?.low&&!options?.motion&&Math.abs(s.p.y-base)<4&&Math.hypot(s.p.x-x,s.p.z-z)<14
   if(staub.visible){
    staub.rotation.y=Math.sin(s.t*.42+i)*.25
    staub.position.y=y-.14+.12*Math.sin(s.t*.84+i)
   }
  })
  const h=begin(x,y,z);h.name='broken-'+damageId
  box(x,y,z,w,.1,d,charcoal,6)
  for(const a of [-1,1]){
   for(let j=0;j<4;j++)box(x+a*(1.47-j*.082),y-.078,z,.069,.11+.036*j,.29,j%2?light:slate)
   wire(x+a*1.17,y-.04,z,x+a*1.07,y-.53,z,.037,a===1?ox:steel)
   wire(x+a*1.07,y-.53,z,x+a*.73,y-.78,z-.03,.034,black)
  }
  end()
  move.push(s=>{
   h.visible=!!s.damage?.[damageId]?.level
   const outage=id==='tower'&&i===4&&s.notlichtAt!=null||id==='server'&&s.flags.notnetz&&x>22&&base<4
   g.visible=!h.visible&&!outage&&!zones[id].some((q,j)=>q.index===i&&s.flags['circuit'+j])
   uniforms.fixture.value[i].w=g.visible?radius:-radius
  })
 })

}
// Die Druckhalle hat feste Lichtzonen. In den Nebenaufträgen kann ein
// schwebender Steg eine andere Lichtquelle als der Boden darunter haben.
export function printLight(root,k,id){
 const mats=new Set()
 root.traverse(o=>{if(o.material?.uniforms===k.uniforms)mats.add(o.material)})
 for(const mat of mats){
  const shader=mat.fragmentShader
  const start=shader.indexOf('vec4 f=world.x<35.'),end=shader.indexOf('vec3 offset=world-f.xyz;',start)
  if(start>=0&&end>start)mat.fragmentShader=shader.slice(0,start)+`
      vec4 f=vec4(1000.,1000.,1000.,1.);
      float best=1000000.;
      for(int i=0;i<6;i++){
        vec3 delta=world-fixture[i].xyz;
        float ds=dot(delta.xz,delta.xz);
        if(delta.y<.45 && delta.y> -4.6 && ds<best){f=fixture[i];best=ds;}
      }
      `+shader.slice(end)
  if(id==='tunnel')mat.fragmentShader=mat.fragmentShader.replace('vec3(.57,.578,.565),fog*.82','vec3(.127,.205,.218),fog*.87')
  if(id==='vault')mat.fragmentShader=mat.fragmentShader.replace('vec3(.57,.578,.565),fog*.82','vec3(.366,.365,.296),fog*.76')
 }
}
export function secretRoom(k,id,m){
 const {box,flat,sign,cyl,wire}=k,[x,,z]=m.secret,dx=x<10?1:-1,dz=z<10?1:-1
 const midX=x+dx*1.45,midZ=z+dz*.63
 box(midX,4.42,midZ,2.56,.21,.5,black)
 box(midX,4.31,midZ,2.38,.07,.33,gold,12)
 flat(x,.037,z,4.72,4.7,gold,13)
 const name={tower:'ABHÖRRAUM',port:'ZOLLFREI',depot:'LOGBUCH',tunnel:'POSTRESTANTE',vault:'SCHLIESSFACH 0'}[id]
 const xx=x-dx*1.77
 box(xx,1.88,midZ,.14,3.76,3.91,charcoal,6)
 for(const a of [-1,1])wire(xx+dx*.2,.1,midZ+a*1.8,xx+dx*.2,4.55,midZ+a*1.8,.09,steel)
 for(let i=0;i<5;i++)for(const j of [-1,0,1]){
  box(xx+dx*.11,.53+i*.59,midZ+j*1.14,.17,.55,1.1,i===2&&j===0?ox:slate)
  cyl(xx+dx*.21,.63+i*.59,midZ+j*1.14,.092,.126,.092,light,0,0,0,R)
 }
 sign(name,xx+dx*.13,3.34,midZ,3.46,.47,dx*R,black,gold)
 // Ein gerissener Rand des eingeklebten Wegweisers ist von aussen zu sehen.
 const xx2=x+dx*5.3,zz2=z+dz*2.15
 for(let j=0;j<3;j++)box(xx2,1.12+j*.12,zz2,.017,.057,.48-j*.092,gold,0,.28)
}
export function rooftop(k,moving){
 const {box,flat,sign,cyl,wire,halo,quad,begin,end}=k
 for(const x of [26.32,31.68])for(const z of [.33,4.64])wire(x,5,z,x,14.8,z,.052,steel)
 for(const x of [27.2,30.8]){
  cyl(x,14.45,2.5,.55,.36,.55,ox,0,0,0,R)
  const cables=begin(x,14.45,2.5)
  for(const j of [-1,1])wire(x+j*.11,14.45,2.5,x+j*.11,8.31,2.5,.065,black)
  end()
  moving.push(s=>cables.scale.y=1-(s.flags.lift?5:s.transit?.kind==='lift'?s.p.y-5:0)/6.14)
 }
 for(const [x,z,yaw] of [[6,26,0],[52,9,0],[8,41,P],[47,39,P]]){
  for(const i of [-1,1])wire(x+i*1.43,2.44,z,x+i*1.43,4.82,z,.037,black)
  box(x,2.24,z,3.27,.54,.074,black)
  sign(x>40?'TREPPEN  ↑':'ARCHIV  ↑',x,2.24,z+(yaw===P?-.043:.043),3.2,.47,yaw,black,gold)
 }
 // Auf dem Dach laufen Windstösse in der Tuchbahn bis zur ausgefransten Kante.
 for(const [x,z] of [[9,30],[47,12],[34,43]]){
  cyl(x,17.18,z,.092,4.36,.092,steel)
  cyl(x,19.39,z,.22,.16,.22,red,12)
  for(let i=0;i<6;i++){
   const g=begin(x-.54*i,19,z)
   box(x-.54*i-.28,18.69,z,.59,.8-i*.067,.045,i%2?white:red)
   end()
   moving.push((s,_,u)=>{
    const t=s.t
    g.position.y=19+.061*i*Math.sin(t*5-i*.51)
    g.position.z=z+.19*i*Math.sin(t*3.9-i*.43)*.43
    g.rotation.z=-.16*Math.cos(t*5-i*.51);g.rotation.y=.21*Math.sin(t*3.9-i*.43)
   })
  }
 }
 for(let i=0;i<18;i++){
  const g=begin(0,0,0)
  box(0,0,0,.4,.012,.29,paper,14)
  for(const v of [-1,0,1])box(.02,.01,.061*v,.26,.009,.026,slate)
  end()
  moving.push((s,_,u)=>{
   const t=s.t,n=(t*(6.2+i%4)+i*7.17)%68
   g.position.set(62-n,16.1+2.67*Math.pow(Math.sin(t*.87+i*7.3),4),3+((i*11.6)%41)+1.75*Math.sin(i+t*.99))
   g.rotation.set(1.35*t+i*.8,t*2.1+i*2.74,Math.cos(t*2.8+i))
  })
 }
 // Das Empfangsmodul sitzt direkt am Mast. Nach dem Umschalten pulsiert der Pegel.
 box(29,16.45,8.54,2.62,1.64,.34,charcoal,6)
 for(const x of [28.06,29.94]){
  cyl(x,16.59,8.75,.52,.15,.52,black,0,R)
  for(let i=0;i<4;i++)box(x,16.46+i*.086,8.838,.408,.022,.018,steel)
 }
 sign('A  /  STUDIO',29,16.98,8.73,1.21,.23,0,paper,ox)
 sign('B  /  RESERVE',29,16.22,8.73,1.23,.24,0,black,petrol)
 const arm=begin(29,16.59,8.75)
 wire(29,16.59,8.75,29,16.8,9.03,.074,paper)
 box(29,16.8,9.03,.38,.09,.1,red)
 end();moving.push((s,_,u)=>arm.rotation.x=1.33*ease(u/.095))
 const board=begin(29,18.58,8.57)
 box(29,18.58,8.57,7.88,2.55,.36,charcoal,6)
 for(const f of [-1,1]){
  sign('ORIGINAL  •  AUF SENDUNG',29,19.02,8.57+f*.196,7.54,.99,f<0?P:0,white,red)
  sign('ZÜRICH     /     91,7   MHz',29,17.98,8.57+f*.196,7.49,.62,f<0?P:0,white,black)
 }
 end();moving.push((s,_,u)=>board.visible=u>.031||!!s.flags.air)
 for(const a of [-1,1])wire(29+a*1.24,15,8.59,29+a*1.24,17.33,8.59,.104,black)
 for(let i=0;i<12;i++){
  const x=27.45+i*.282,g=begin(x,15.37,8.78)
  box(x,15.59,8.78,.221,.44,.055,i>9?red:petrol,12)
  end()
  moving.push((s,_,u)=>{g.visible=u>0;g.scale.y=.17+.89*Math.abs(Math.sin(53*u+i*4)*Math.sin(83*u+i))})
 }
 for(let i=0;i<4;i++){
  const ring=begin(29,27.8,7)
  for(let j=0;j<32;j++){
   const a=P*j/16,b=P*(j+1)/16
   wire(29+.5*Math.sin(a),27.8,7+.5*Math.cos(a),29+.5*Math.sin(b),27.8,7+.5*Math.cos(b),.009,petrol,'beam',12)
  }
  end()
  moving.push((s,_,u)=>{
   const t=(u*3+i*.25)%1
   ring.visible=u>.17&&u<.973;ring.scale.setScalar(.5+t*16)
   ring.position.y=27.8+t*3.9
  })
 }
 return (cam,s,u)=>{
  if(u<.43){
   const f=ease(u/.43)
   lens(cam,[27.37+f*1.88,16.98+f*.94,11.96+f*3.03],[29,16.83+f*.93,8.53])
  }else{
   const f=ease((u-.43)/.57),a=-.86+f*1.16
   lens(cam,[29+Math.sin(a)*(13+f*13),23.87+f*14,7+Math.cos(a)*(13+f*13)],[29,25.82-f*2.9,7])
  }
 }
}
