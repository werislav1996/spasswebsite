// Lokale Achsen wie kabinenpunkt: der Bug liegt bei -z. Die Waffen hängen
// am Rumpf. Nur ihre stabilisierte Richtung wird aus der Welt zurückgedreht.
import {bordstand} from './swiss-helibild.js'
import {bugAchse,kabinenweg,kammern} from './swiss-pave-waffen.js'
const R=Math.PI/2,haut=0x505b49,schatten=0x314036,schwarz=0x121a1b,eisen=0x444e50,
 alu=0x919e99,leder=0x67503b,sand=0xd6ceaa,gold=0xe6a938,rot=0xba442b,gruen=0x64edc4
function gruppe(k,halter,name,x=0,y=0,z=0){
 const g=k.begin()
 halter.add(g);g.name=name;g.position.set(x,y,z)
 return g
}
function stutzen(k,root,a,pod){
 const T=globalThis.THREE,{cyl:C,box:B,ell:E}=k,i=a<0?0:1
 const g=gruppe(k,root,(pod?'Behälter':'Bug-MG')+(a<0?' links':' rechts'),a*(pod?2.29:1.26),pod?1.1:1.17,pod?-.99:-3.27)
 const koepfe=[]
 let rohre,mantel,waerme,schieber
 if(pod){
  C(0,0,-.36,.85,1.82,.85,schatten,7,R)
  for(const z of [-1.24,-.97,.39])C(0,0,z,.87,.073,.87,z===-.97?gold:eisen,6,R)
  for(const [x,y] of kammern){
   C(x,y,-1.283,.331,.04,.331,alu,6,R)
   C(x,y,-1.304,.299,.011,.299,schwarz,6,R)
  }
  k.end()
  for(const [x,y] of kammern){
   koepfe.push(gruppe(k,g,'Ladung '+(koepfe.length+1),x,y,-1.31))
   C(0,0,0,.231,.044,.231,sand,6,R)
   E(0,0,-.025,.19,.19,.18,alu)
   B((koepfe.length-2.5)*.102-x,.407-y,.051,.054,.034,.126,gruen,12)
   k.end()
  }
  schieber=gruppe(k,g,'Ladering')
  C(0,0,0,.898,.131,.898,eisen,6,R)
  C(0,0,-.043,.903,.024,.903,sand,7,R)
  k.end()
 }else{
  // Feste Aufnahme, Elektromotor und gebogener Gurt vor dem Lager.
  E(0,0,0,.453,.412,.529,schatten,7)
  C(0,0,-.103,.352,.335,.352,eisen,6,R)
  C(0,0,-.24,.386,.088,.386,schwarz,7,R)
  C(.175*a,-.038,-.045,.137,.332,.137,schwarz,6,R)
  C(.175*a,-.038,-.163,.145,.036,.145,alu,6,R)
  for(let j=0;j<10;j++){
   const u=j*.147
   B(-a*(.12+.21*Math.sin(u)),-.245+.308*Math.cos(u),.05+.015*j,.057,.038,.132,j%2?leder:gold,7,0,0,a*u)
  }
  k.end()
  rohre=gruppe(k,g,'Sechs Läufe')
  for(let j=0;j<6;j++){
   const u=j*Math.PI/3,x=Math.cos(u)*.081,y=Math.sin(u)*.081
   C(x,y,-.61,.052,.68,.052,j===0?alu:eisen,6,R)
   C(x,y,-.932,.058,.054,.058,alu,6,R)
   C(x,y,-.947,.037,.026,.037,schwarz,6,R)
  }
  k.end()
  // Die Hülse füllt bei hoher Drehzahl die Zwischenräume allmählich
  // aus. Der einzelne Messingsteg bleibt an die echte Welle gekoppelt.
  mantel=gruppe(k,g,'Welle')
  C(0,0,-.618,.232,.686,.232,0x475353,6,R)
  C(0,0,-.958,.204,.012,.204,schwarz,6,R)
  C(0,0,-.961,.094,.009,.094,eisen,6,R)
  C(0,0,-.965,.036,.006,.036,alu,6,R)
  k.end()
  const lager=gruppe(k,g,'Halteringe')
  for(const z of [-.313,-.622,-.866]){
   C(0,0,z,.254,.066,.254,schwarz,7,R)
   C(0,0,z+.018,.258,.014,.258,alu,6,R)
  }
  B(.127,0,-.622,.016,.043,.063,gold,7)
  B(.116,0,-.466,.009,.033,.154,alu,6)
  k.end()
  rohre.add(lager)
  waerme=gruppe(k,g,'Wärmering',0,0,-.861)
  C(0,0,0,.257,.04,.257,0xf38242,12,R)
  k.end()
 }
 const blitz=gruppe(k,g,'Mündungsfeuer',0,0,pod?-1.31:-.96)
 E(0,0,-.212,.158,.158,.489,0xffedb6,12)
 for(let j=0;j<3;j++)B(0,0,-.05,.49,.034,.066,0xffb741,12,0,0,j*1.047)
 k.end()
 const richtung=new T.Vector3(),vor=new T.Vector3(0,0,-1),inv=new T.Quaternion()
 return (v,s,options)=>{
  const p=v.pave
  if(s.sw.seat===v.id){
   const d=bugAchse(s,v,a,pod).richtung
   richtung.set(d.x,d.y,d.z).applyQuaternion(inv.copy(root.quaternion).invert())
   g.quaternion.setFromUnitVectors(vor,richtung.normalize())
  }
  const ruhig=v.lafette.ruhig||options.motion
  if(pod){
   for(let j=0;j<koepfe.length;j++)koepfe[j].visible=j<p.raketen[i]
   schieber.position.z=.205-(p.laden&&!ruhig?.97*Math.sin(Math.PI*p.laden.rest/p.laden.dauer):0)
   const z=p.zuendung
   blitz.visible=z?.seite===a&&z.rest>0
   if(blitz.visible){
    const [x,y]=kammern[z.kammer]
    blitz.position.set(x,y,-1.31)
    blitz.scale.setScalar((options.flash?.67:1.62)*Math.sqrt(z.rest/.125))
   }
  }else{
   const m=p.miniguns[i]
   rohre.rotation.z=m.winkel
   const u=Math.max(0,Math.min(1,(m.spin-(ruhig?.06:.29))/(ruhig?.22:.41)))
   mantel.scale.x=mantel.scale.y=.21+.79*u*u*(3-2*u)
   waerme.visible=m.heat>.3
   waerme.scale.y=Math.max(.01,m.heat-.3)*1.36
   blitz.visible=m.blitz>0
   if(blitz.visible)blitz.scale.setScalar((options.flash?.37:1)*Math.sqrt(m.blitz/.036))
  }
 }
}
export function paveKabine(k,root,bewegung){
 const {box:B,cyl:C,wire:W,ell:E,sign:S}=k
 B(0,.75,.18,2.92,.41,5.72,haut,7)
 B(0,.944,.04,2.89,.054,5.19,schwarz,6)
 B(0,2.605,.024,2.88,.19,5.42,haut,7)
 E(0,2.72,.24,3.1,.68,5.49,haut,7)
 E(0,.68,.15,3.01,.74,5.97,schatten,7)
 for(let j=0;j<30;j++)B(0,.978,2.48-j*.168,2.63,.014,.049,eisen,6)
 // Beladeklappe und hochgezogener Heckausleger.
 B(0,1.69,2.87,2.68,1.96,.25,haut,7,.31)
 for(let j=0;j<8;j++)B(0,.93+j*.208,2.761+j*.067,2.34,.069,.11,schatten,6)
 B(0,2.508,5.6,.73,.71,5.95,haut,7,-.108)
 B(0,3.37,8.13,.31,2.19,1.02,haut,7,.22)
 B(0,3.98,8.26,.34,.25,1.04,gold,7,.22)
 B(0,2.86,7.09,3.58,.135,.81,schatten,7)
 B(0,.71,-2.82,1.04,.52,.84,schatten,7)
 E(-.34,.69,-3.21,.83,.72,.89,schwarz,7)
 E(-.34,.72,-3.58,.41,.38,.22,0x275265,9)
 C(.278,.61,-3.27,.44,.39,.44,eisen,6,R)
 C(.278,.61,-3.479,.34,.06,.34,alu,9,R)
 for(const a of [-1,1]){
  const x=a*1.433
  // Vordere Schrägverglasung. Kein undurchsichtiges Fenster vor dem Auge.
  W(a*1.367,1.02,-2.97,a*1.362,2.61,-2.53,.081,schwarz)
  W(0,2.58,-2.78,a*1.41,2.55,-2.55,.089,schatten)
  W(0,.97,-3.13,x,1.04,-2.97,.076,eisen)
  B(x,2.47,-1.88,.088,.166,1.49,haut)
  B(x,1.09,-1.88,.139,.349,1.56,haut)
  B(x,1.74,-1.17,.11,1.61,.111,schatten)
  B(x,1.72,1.78,.13,1.66,.13,schatten)
  B(x,1.738,2.316,.124,1.67,1.05,haut)
  B(x,1.95,2.241,.14,.63,.62,0x2c4853,9)
  B(a*1.501,1.36,2.2,.018,.218,.869,schatten)
  S('HB   53',a*1.525,1.38,2.2,.743,.162,a*R,sand,null)
  S('CH   53',a*.384,2.636,6.98,1.394,.281,a*R,sand,null,.109*a)
  B(x,.979,.261,.17,.102,2.91,eisen,6)
  for(let i=0;i<12;i++)B(a*1.458,1.04,-1.02+i*.231,.105,.021,.139,i%2?gold:schwarz,6)
  for(const y of [2.37,2.451])C(a*1.212,y,.264,.055,3.27,.055,eisen,6,R)
  for(const z of [-1.104,1.53]){
   W(a*1.26,2.44,z,a*1.26,2.19,z,.041,alu)
   W(a*1.26,2.19,z,a*1.26,2.19,z+.207,.048,gold)
   W(a*1.26,2.19,z+.207,a*1.26,2.44,z+.207,.041,alu)
  }
  // Fahrwerk, Triebwerksgondeln und Befestigung der Waffenträger.
  B(a*1.293,.704,-.25,.616,.493,3.611,haut,7)
  B(a*1.844,1.122,-1.104,1.051,.17,.689,schatten,7)
  W(a*1.08,.83,-2.42,a*1.26,1.17,-3.27,.166,eisen)
  for(const z of [-2.08,1.718]){
   const u=z>0?1.29:.75
   W(a*.81,.866,z,a*u,.337,z+.123,.13,alu)
   C(a*u,.319,z+.123,.632,.231,.632,schwarz,6,0,0,R)
   C(a*(u+.126),.319,z+.123,.341,.06,.341,alu,6,0,0,R)
  }
  C(a*1.135,2.828,.201,.909,3.846,.909,haut,7,R)
  C(a*1.135,2.828,-1.742,.837,.097,.837,eisen,7,R)
  C(a*1.135,2.828,-1.795,.706,.027,.706,schwarz,6,R)
  C(a*1.135,2.828,2.21,.68,.34,.68,eisen,6,R)
  C(a*1.135,2.828,2.388,.583,.022,.583,schwarz,6,R)
  for(let j=0;j<8;j++)B(a*1.135,2.828,-1.815,.65,.025,.028,alu,6,0,0,j*R/4)
  for(let j=0;j<4;j++)C(a*1.135,2.828,-1.16+j*.804,.923,.044,.923,schatten,6,R)
  B(a*1.55,2.85,-1.32,.146,.121,.203,a<0?rot:gruen,12)
  // Gurte, Lehnen, Griff und Instrumententräger. Der Mittelgang bleibt frei.
  const u=a*.675
  B(u,1.176,-1.97,.681,.174,.744,schwarz,7)
  B(u,1.543,-1.589,.609,.811,.116,schatten,7,-.074)
  B(u,1.907,-1.518,.354,.201,.128,schwarz,7)
  B(u,1.913,-1.446,.286,.098,.02,eisen,6)
  for(const j of [-1,1])C(u+.169*j,1.892,-1.426,.025,.011,.025,alu,6,R)
  for(const t of [-1,1]){
   W(u+t*.152,1.859,-1.481,u+t*.245,1.259,-1.479,.053,leder)
   B(u+t*.235,1.367,-1.477,.084,.082,.033,alu,6)
  }
  B(u,1.154,-2.665,1.084,.38,.213,schwarz,7,-.22)
  for(let j=0;j<5;j++){
   const X=u-.41+j*.201
   C(X,1.199,-2.546,.168,.062,.168,eisen,6,R)
   C(X,1.199,-2.512,.138,.016,.138,schwarz,6,R)
   B(X,1.21,-2.497,.009,.087,.006,j===1?gold:gruen,12,0,0,.75-j*.35)
   B(X,1.083,-2.495,.103,.019,.013,gruen,12)
  }
  B(u,1.324,-2.547,.696,.068,.021,schatten)
  S('AUTO    •    ROUTE',u,1.326,-2.531,.469,.048,0,gruen,schwarz)
  for(const t of [-1,1])W(u+t*.175,1.172,-2.448,u+t*.175,1.44,-2.517,.037,schwarz)
 }
 W(-.079,.997,-3.095,-.057,2.569,-2.765,.036,eisen)
 B(.24,2.444,-2.65,.66,.129,.218,schwarz,7)
 S('AUTO     /     NAV',.237,2.44,-2.534,.437,.059,0,gruen,schwarz)
 for(const a of [-1,1])C(.24+a*.28,2.44,-2.526,.042,.032,.042,a>0?gruen:gold,12,R)
 B(-1.425,1.539,.303,.111,1.167,2.932,haut)
 for(let j=0;j<3;j++)B(-1.453,1.981,-.682+j*.904,.118,.797,.747,0x355564,9)
 C(0,3.206,.21,.363,.74,.363,schwarz,6)
 k.end()
 bewegung.push(bordstand(k,root))
 for(const a of [-1,1])for(const pod of [false,true])bewegung.push(stutzen(k,root,a,pod))

 const haupt=gruppe(k,root,'Hauptrotor · heli',0,3.56,.21)
 C(0,0,0,1.01,.27,1.01,eisen,6)
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7
  for(const [l,d,w,c] of [[4.72,8.48,.376,schwarz],[.83,1.12,.296,alu],[8.74,.238,.389,sand],[8.94,.11,.391,gold]])
   B(Math.sin(a)*l,0,Math.cos(a)*l,w,.078,d,c,7,0,a)
 }
 k.end()
 const heck=gruppe(k,root,'Heckrotor · heli',.317,3.571,8.28)
 for(const a of [0,R])B(0,0,0,.071,2.49,.139,eisen,7,a)
 k.end()
 const hand=gruppe(k,root,'Steuergriffe · Bug')
 for(const a of [-1,1]){
  const x=.675+.175*a
  W(x,1.337,-2.13,x,1.404,-2.443,.084,schatten)
  E(x,1.413,-2.49,.095,.119,.124,leder)
  for(let i=0;i<4;i++)B(x-.012*a,1.452-.02*i,-2.544,.072,.019,.037,0x937351,7)
 }
 k.end()
 const T=globalThis.THREE,oben=new T.Vector3(0,1,0),richtung=new T.Vector3(),inv=new T.Quaternion()
 const arm=gruppe(k,root,'Ärmel im Durchgang')
 C(0,.47,0,.109,.94,.109,schatten,7)
 C(0,.89,0,.112,.084,.112,schwarz,7)
 k.end()
 const gang=gruppe(k,root,'Hand am Durchgang')
 E(0,0,0,.098,.127,.138,leder)
 for(let j=0;j<4;j++)B(-.039,.042-j*.023,0,.038,.019,.09,0x906e51,7)
 k.end()
 bewegung.push((v,s)=>{
  const p=v.pave,drin=s.sw.seat===v.id&&['fahrt','halt'].includes(v.state)
  haupt.rotation.y=v.lafette.haupt;heck.rotation.x=v.lafette.heck
  const u=p.station==='vor'?p.wechsel:p.station==='zurueck'?1-p.wechsel:p.station==='bug'?1:0
  hand.visible=drin&&u>.89
  hand.position.z=p.bug.pull*.027
  arm.visible=gang.visible=drin&&u>.13&&u<.77
  if(gang.visible){
   const b=kabinenweg(v)
   arm.position.set(b.x-v.x,b.y-v.y,b.z-v.z).applyQuaternion(inv.copy(root.quaternion).invert())
   arm.position.x+=.21;arm.position.y-=.32;arm.position.z+=.084
   const greift=1-Math.pow((u-.45)/.32,4)
   gang.position.set(1.245,2.19,-1.019).lerp(arm.position,1-greift)
   richtung.subVectors(gang.position,arm.position)
   arm.scale.y=richtung.length()
   arm.quaternion.setFromUnitVectors(oben,richtung.normalize())
  }
 })
}