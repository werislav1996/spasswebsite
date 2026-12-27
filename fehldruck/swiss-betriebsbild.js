// Die vier beweglichen Aufbauten haben dieselben Mittelpunkte und
// Vorderseiten wie die Strahlen in der Karte. Alle Masse in Metern.
import {anzeige} from './swiss-betrieb.js'
import {wetterlage} from './swiss-wetter.js'
import {black,steel,charcoal,white,paper,red,petrol} from './world-ink.js'

const R=Math.PI/2,gelb=0xffbd43,rost=0x723c28
export function betriebsbild(k,m,bewegt){
 schwarm(k,m,bewegt)
 const {box:B,cyl:C}=k
 for(const b of m.anlagen){
  const {x,y,z,art,farbe,damageId:id}=b
  function gruppe(name,zeichnen){
   const g=k.begin()
   g.name=id+'/'+name
   zeichnen()
   k.end()
   g.position.set(x,y,z)
   g.rotation.y=b.winkel
   return g
  }
  const schrauben=(w,h,d)=>{
   for(const i of [-1,1])for(const j of [-1,1])C(i*w,j*h,d,.033,.017,.033,steel,6,R)
  }
  const linie=(u,v,U,V,d,c,breite=.019)=>k.wire(u,v,d,U,V,d,breite,c,'beam')
  gruppe('Rahmen',()=>{
   if(art==='mast'){
    C(0,-1.52,0,.092,2.65,.092,steel,6)
    C(0,-2.73,0,.32,.2,.32,charcoal,6)
    for(let j=0;j<5;j++)C(0,-2.46+j*.18,0,.098,.165,.098,j%2?white:farbe,6)
    C(0,-.24,0,.44,.082,.44,black,6)
    return
   }
   const tafel=art==='anzeige',w=tafel?1.84:art==='druck'?.81:1.04,h=art==='luefter'?1.04:.84
   B(0,0,-.017,w,h,.19,charcoal,6)
   B(0,0,.078,w-.058,h-.058,.019,black,6)
   B(0,h/2-.057,.096,w-.058,.059,.021,farbe,6)
   schrauben(w/2-.059,h/2-.06,.113)
   for(const i of [-1,1]){
    B(i*w*.34,0,-.22,.058,.39,.24,steel,6)
    if(b.aufhaengung){
     B(i*w*.34,b.aufhaengung/2,-.269,.048,b.aufhaengung,.048,steel,6)
     B(i*w*.34,b.aufhaengung-.03,-.269,.18,.06,.18,black,6)
    }else{
     B(i*w*.34,-1.27,-.269,.061,2.2,.074,steel,6)
     B(i*w*.34,-2.31,-.269,.16,.12,.164,black,6)
    }
   }
   if(tafel){
    for(let j=0;j<14;j++)B(-.78+j*.12,-.319,.097,.069,.022,.018,steel,6)
    B(0,.259,.097,1.56,.028,.019,farbe)
   }
   if(art==='luefter'){
    C(0,0,.125,.852,.068,.852,steel,6,R)
    C(0,0,.16,.79,.021,.79,black,6,R)
    for(let i=-4;i<=4;i++)B(0,i*.082,.224,Math.sqrt(.727-.027*i*i),.017,.017,steel,6)
    for(const j of [-1,1])B(.176*j,0,.226,.016,.767,.018,charcoal,6)
   }
   if(art==='druck'){
    for(const i of [-1,1]){
     C(i*.272,-.923,.134,.097,2.5,.097,i===1?steel:farbe,6)
     for(const v of [-1.91,-.67,-.34,.24])C(i*.272,v,.134,.14,.078,.14,black,6)
    }
    C(0,-.2,.143,.097,.548,.097,steel,6,0,0,R)
    C(0,.018,.149,.114,.44,.114,steel,6)
    C(0,.072,.157,.39,.12,.39,black,6,R)
   }
  })
  const defekt=gruppe('Defekt',()=>{
   if(art==='mast'){
    C(0,-.169,0,.274,.071,.274,rost,6)
    for(const i of [-1,1])B(.103*i,-.105,.03,.036,.138,.042,steel,6,0,0,i*.36)
   }else{
    const d=art==='druck'?.23:art==='luefter'?.182:.105
    for(let i=0;i<5;i++){
     const a=i*2.4,u=.205*Math.cos(a),v=.183*Math.sin(a)
     linie(.01,.023,u,v,d,i%2?rost:steel)
     linie(u,v,u*.92,v+.08,d,black)
    }
    if(art==='anzeige')B(-.416,-.115,.112,.56,.048,.015,rost,6,0,0,-.19)
   }
  })
  const aktiv=[]
  let takten
  if(art==='anzeige'){
   for(const [j,text] of [b.titel,b.wechsel,'!   ALARM   !'].entries()){
    aktiv.push(gruppe('Anzeigefeld '+j,()=>{
     const c=j===2?red:j?gelb:petrol
     k.sign(text,0,-.016,.126,1.59,.288,0,j===2?white:c,j===2?0x8c1d1a:0x11191c,0,0,31)
     for(const i of [-1,1])B(.846*i,0,.116,.041,.243,.034,c,12)
     for(let v=0;v<3;v++)B(-.658+v*.133,-.235,.12,.106,.021,.009,v===j?c:charcoal,12)
    }))
   }
   takten=s=>{
    const {seite}=anzeige(m.n,s.t,s.alert)
    for(let j=0;j<3;j++)aktiv[j].visible=seite===j
   }
  }else if(art==='luefter'){
   const rad=gruppe('Laufrad',()=>{
    C(0,0,.204,.158,.041,.158,farbe,6,R)
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3
     B(.22*Math.cos(a),.22*Math.sin(a),.188,.312,.124,.029,j?steel:gelb,6,0,0,a-.33)
    }
   })
   aktiv.push(rad)
   takten=(s,t)=>{rad.rotation.z=-t*(4.8+m.n*.23)}
  }else if(art==='druck'){
   aktiv.push(gruppe('Manometer',()=>{
    C(0,.072,.222,.338,.027,.338,paper,12,R)
    for(let j=-5;j<=5;j++){
     const a=j*.43
     B(.136*Math.sin(a),.072+.136*Math.cos(a),.239,.012,.042,.008,j>2?red:black,6,0,0,-a)
    }
    C(0,-.226,.21,.143,.15,.143,farbe,6,R)
    B(0,-.226,.294,.304,.061,.042,red,6)
   }))
   const zeiger=gruppe('Zeiger',()=>B(0,.052,.25,.018,.157,.012,red,6))
   zeiger.position.y+=.072
   aktiv.push(zeiger)
   takten=(s,t)=>{zeiger.rotation.z=-.45-.79*Math.sin(.85*t+m.n)-.075*Math.cos(8*t)}
  }else{
   const lampe=gruppe('Drehlicht',()=>{
    C(0,-.017,0,.302,.328,.302,farbe,6)
    C(0,.169,0,.328,.069,.328,black,6)
    B(0,-.007,.137,.197,.208,.069,gelb,12)
    B(0,-.016,-.144,.231,.132,.028,white,12)
   })
   aktiv.push(lampe)
   const stoff=[]
   for(let j=0;j<6;j++){
    const radius=.421-j*.046
    const bahn=gruppe('Windstreifen '+j,()=>{
     C(0,0,.147,radius,.324,radius,j%2?paper:0xe4542e,0,R)
    })
    aktiv.push(bahn);stoff.push(bahn)
   }
   takten=(s,t)=>{
    const w=wetterlage(m.n,t)
    lampe.rotation.y=b.winkel+2.56*t
    let u=x,v=y-.51,r=z
    const richtung=Math.atan2(w.vx,w.vz)
    for(const [j,g] of stoff.entries()){
     const a=richtung+.031*j*Math.sin(t*5-j*.73)
     const fall=Math.max(.015,.59-w.wind*.129)+.08*Math.sin(t*7-j*.87)
     g.position.set(u,v,r);g.rotation.set(fall,a,0,'YXZ')
     u+=.288*Math.sin(a)*Math.cos(fall);v-=.288*Math.sin(fall);r+=.288*Math.cos(a)*Math.cos(fall)
    }
   }
  }
  bewegt.push((s,o)=>{
   const aus=!!s.damage[id]?.level
   defekt.visible=aus
   for(const g of aktiv)g.visible=!aus
   if(!aus)takten(s,o.motion?0:s.t)
  })
 }
}

// Kleine Schwärme über offenen Flächen. Jedes Tier folgt derselben
// Ellipse mit seitlichem Versatz und eigener Gleit- und Schlagphase.
const kreise={
 1:['Marktplatz',15,12,9],5:['Kaiweg',18,9,14],6:['Kaimauer',22,17,17],
 7:['Steinbrücke',17,14,16],9:['Dorfplatz',17,9,13],
 11:['Messstrecke',26,11,14],12:['Dachterrasse',17,10,10]
}
function schwarm(k,m,bewegt){
 if(!kreise[m.n])return
 const [platz,rx,rz,hoehe]=kreise[m.n],q=m.nodes[platz]
 const moewe=[5,6,11,12].includes(m.n),feder=moewe?paper:charcoal
 for(let i=0;i<3;i++){
  const rumpf=k.begin()
  rumpf.name='Flug über '+platz+' '+i
  k.box(0,0,0,.126,.125,.424,feder)
  k.box(0,.048,.203,.121,.12,.148,feder)
  k.box(0,.03,.304,.045,.045,.079,moewe?gelb:black)
  k.box(0,.005,-.244,.182,.045,.177,feder,0,.12)
  k.end()
  const fluegel=[-1,1].map(r=>{
   const g=k.begin()
   k.box(r*.204,.038,0,.372,.039,.183,feder,0,0,0,r*.19)
   k.box(r*.537,.041,-.045,.342,.033,.117,moewe?steel:black,0,0,r*.28,-r*.2)
   k.box(r*.73,.003,-.105,.115,.022,.075,black,0,0,r*.29,-r*.19)
   k.end()
   rumpf.add(g)
   return g
  })
  bewegt.push((s,o)=>{
   rumpf.visible=!(o.low||o.motion||o.mobile)&&Math.hypot(s.p.x-q.x,s.p.z-q.z)<175
   if(!rumpf.visible)return
   const t=s.t-i*.34,a=t*9/(rx+rz)+m.n
   const j=i===2?-1.67:i*1.54,x=rx+j,z=rz+j
   const sin=Math.sin(a),cos=Math.cos(a),hub=Math.sin(t*1.1+i)
   rumpf.position.set(q.x+x*cos,q.y+hoehe+.69*hub+.6*i,q.z+z*sin)
   rumpf.rotation.set(-.12*Math.cos(t*1.1+i),Math.atan2(-x*sin,z*cos),.29+.088*hub,'YXZ')
   const schlag=.1+.67*Math.sin(19*t+i)*Math.min(1,Math.max(0,2.6*Math.sin(1.42*t+i)))
   fluegel[0].rotation.z=-schlag
   fluegel[1].rotation.z=schlag
  })
 }
}
