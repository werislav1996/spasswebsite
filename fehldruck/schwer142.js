// Eigene Übungsbahn. Unabhängig von Kampagne, Patrouillen und Werkhof.
import {werfer120} from './arsenal120.js'
const ort=p=>({x:p.x,y:p.y,z:p.z})
const abstand=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const begrenze=(n,a,b)=>Math.max(a,Math.min(b,n))
function platz(){
 const solids=[]
 function teil(kind,x,y,z,w,h,d,mat='concrete'){solids.push({kind,x,y,z,w,h,d,mat})}
 for(const x of [0,104])teil('rand',x,2.7,85,.6,5.4,170)
 for(const z of [0,170])teil('rand',52,2.7,z,104,5.4,.6)
 // Die Fahrbahn hat einen durchgehenden, niedrigen Sicherheitswall.
 teil('schwelle',52,.37,114,104,.74,.52)
 for(const x of [14,32,72,90]){
  teil('stand',x,.51,156,8,1.02,1.04)
  teil('dach',x,4.05,160,10,.24,9,'metal')
  for(const z of [156,164])for(const k of [-4.7,4.7])teil('pfosten',x+k,2,z,.22,4,.22,'metal')
 }
 for(const x of [8,96])for(const z of [128,146])teil('container',x,1.34,z,6.08,2.68,2.5,'metal')
 for(const x of [22,40,64,82])teil('schild',x,1.2,10,3.8,2.4,.25,'metal')
 return {solids,ramps:[],rails:[],decks:[]}
}
function ziel(kind,i,max,z,phase){
 const id='bahn-'+kind+'-'+i,flug=kind==='heli'
 return {id,kind,max,hp:max,x:52,y:0,z,phase,richtung:1,letzter:-10,
  box:{id,kind:'uebungsziel',mat:'metal',bahn142:true,fahrzeug:id,w:flug?6.2:7,h:flug?2.95:2.85,d:flug?2.8:3.4}}
}
function zentriere(b,x,y,z){
 Object.assign(b,{x,y,z,left:x-b.w/2,right:x+b.w/2,back:z-b.d/2,front:z+b.d/2,low:y-b.h/2,high:y+b.h/2})
 return b
}
export function schwereBahn(s){
 s.training='schwer'
 s.enemies=[]
 Object.assign(s.p,{x:52,y:0,z:160,yaw:0,pitch:0})
 const waende=[]
 for(const x of [32,72])for(let j=0;j<4;j++){
  const id='wand-'+x+'-'+j,holz=x<52,max=holz?78:158
  waende.push({id,max,hp:max,letzter:-10,box:zentriere({id,kind:'uebungswand',bahn142:true,
   mat:holz?'wood':'concrete',w:2.4,h:3.2,d:.32},x+(j-1.5)*2.4,1.6,133)})
 }
 // Häuser seitlich der freien Feuerlinien. Die Tür und die Fensteröffnung
 // bleiben auch für die Kollisionsabfrage offen. Drei Wände tragen das Dach.
 for(const x of [14,90]){
  const holz=x<52,mat=holz?'wood':'concrete',hp=holz?85:166,z=120
  function platte(teil,dx,y,dz,w,h,d,tragend=false){
   const id='haus-'+x+'-'+teil,max=teil==='dach'?hp*2:hp
   waende.push({id,haus:x,teil,tragend,max,hp:max,letzter:-10,box:zentriere({
    id,kind:'uebungswand',bahn142:true,mat,w,h,d},x+dx,y,z+dz)})
  }
  for(const i of [-1,1])platte('wand'+i,i*3.84,1.6,0,.32,3.2,5.36,true)
  platte('rueckwand',0,1.6,-2.84,8,3.2,.32,true)
  platte('links',-3.5,1.6,2.84,1,3.2,.32)
  platte('mitte',-.5,1.6,2.84,1,3.2,.32)
  platte('bruestung',1,.48,2.84,2,.96,.32)
  platte('rechts',3,1.6,2.84,2,3.2,.32)
  platte('sturz',-.5,2.83,2.84,5,.74,.32)
  platte('dach',0,3.36,0,8.4,.32,6.4)
 }
 const wagen=[ziel('tank',1,255,99,0),ziel('tank',2,290,49,2.04),ziel('heli',1,165,76,-1.02),ziel('heli',2,165,24,2.96)]
 s.schwer142={karte:platz(),boxen:[],wagen,waende,ab:0,treffer:0,panzer:0,helis:0,durchbrueche:0}
 tickSchwer142(s,0)
 return s
}
export function bahnText(s){
 const b=s.schwer142
 if(s.t<b.ab&&b.meldung)return b.meldung
 return 'Schwere Waffen · Panzer '+b.panzer+' · Helis '+b.helis+' · Durchbrüche '+b.durchbrueche
}
export function tickSchwer142(s,dt){
 const b=s.schwer142
 if(!b||s.papier)return
 b.boxen.length=0
 for(const v of b.wagen){
  const flug=v.kind==='heli'
  if(!v.hp){
   if(s.t<v.neu)continue
   // Neue Ziele fahren hinter der seitlichen Deckung ein.
   v.phase=v.richtung>0?-Math.PI/2:Math.PI/2
   v.hp=v.max
  }
  v.phase+=dt*(flug?.27:.135)
  v.richtung=Math.cos(v.phase)>=0?1:-1
  v.x=52+(flug?40:42)*Math.sin(v.phase)
  v.y=flug?12+Math.sin(v.phase*1.8)*4+(v.z<50?6:0):0
  b.boxen.push(zentriere(v.box,v.x,v.y+v.box.h/2,v.z))
 }
 for(const w of b.waende){
  if(!w.hp&&s.t>=w.neu){
   const a=w.box
   // Nur in freier Entfernung zur Spielfigur wieder aufrichten.
   if(w.haus){
    if(Math.hypot(w.haus-s.p.x,120-s.p.z)>10&&!b.waende.some(k=>k.haus===w.haus&&!k.hp&&s.t<k.neu))w.hp=w.max
   }else if(Math.hypot(a.x-s.p.x,a.z-s.p.z)>6)w.hp=w.max
  }
  if(w.hp)b.boxen.push(w.box)
 }
}
function wirkung(s,q,schaden,pos,emit){
 if(!q?.hp||!Number.isFinite(schaden)||schaden<=0)return
 const b=s.schwer142,alt=q.hp
 q.hp=Math.max(0,q.hp-Math.max(1,Math.round(schaden)))
 q.letzter=s.t
 b.treffer++;s.hit=s.t
 const name=q.kind==='heli'?'Heli':q.kind==='tank'?'Panzer':q.box.mat==='wood'?'Holz':'Beton'
 b.ab=s.t+(q.hp?.92:1.6)
 b.meldung=name+' · '+Math.round(abstand(s.p,pos))+' m · '+(q.hp?'−'+(alt-q.hp)+' · '+q.hp+' / '+q.max+' TP':q.kind?'Ziel zerstört':'Durchbruch')
 if(q.hp)return
 q.neu=s.t+(q.kind?6:14)
 const i=b.boxen.indexOf(q.box)
 if(i>=0)b.boxen.splice(i,1)
 if(q.kind){
  if(q.kind==='heli')b.helis++;else b.panzer++
  emit({type:'boom',pos:ort(q.box),id:'rocket',ball:1.1,klasse:2,mat:'metal'})
  emit({type:'sound',name:'explode',pos:ort(q.box),detail:{klasse:2,ball:1.1}})
 }else{
  b.durchbrueche++
  if(q.haus){
   emit({type:'impact',pos:ort(pos),mat:q.box.mat,force:11})
   const teile=b.waende.filter(k=>k.haus===q.haus&&k.hp)
   if(q.tragend&&teile.filter(k=>k.tragend).length<2){
    const dach=teile.find(k=>k.teil==='dach')
    if(dach)wirkung(s,dach,dach.max,dach.box,emit)
   }
   if(q.teil==='dach'){
    const sturz=teile.find(k=>k.teil==='sturz')
    if(sturz)wirkung(s,sturz,sturz.max,sturz.box,emit)
    b.meldung='Dach eingestürzt · '+Math.round(abstand(s.p,pos))+' m'
   }
  }
 }
}
// Sprengladungen laufen ausschliesslich durch die normale Explosion. Ein
// Treffer in der Mitte einer Platte darf nicht zweimal verrechnet werden.
export function treffer142(s,hit,a,emit){
 const b=s.schwer142,k=hit.body
 if(!b||!k?.bahn142||a.load==='explosive'||werfer120(a.id)||
    ['javelin','hornisse','gm94','piat','rocket','quad','gl','xm25','werfer','sechser','flare','grenade'].includes(a.id))return false
 const q=(k.fahrzeug?b.wagen:b.waende).find(v=>v.id===k.id)
 const faktor=q?.kind==='tank'?a.load==='hard'?.7:.27:q?.kind==='heli'?.73:k.mat==='wood'?1:.56
 wirkung(s,q,a.damage*faktor,hit.at,emit)
 // Normale Materialpartikel, Geräusche und Abpraller beibehalten.
 return false
}
export function druck142(s,src,reach,power,emit,direktBody){
 const b=s.schwer142
 if(!b||!reach||!power)return
 for(const q of [...b.wagen,...b.waende]){
  if(!q.hp)continue
  const a=q.box,p={x:begrenze(src.x,a.left,a.right),y:begrenze(src.y,a.low,a.high),z:begrenze(src.z,a.back,a.front)}
  const direkt=a===direktBody||direktBody?.bahn142&&a.id===direktBody.id
  const dist=direkt?0:abstand(src,p)
  if(dist<reach)wirkung(s,q,power*(1-dist/reach)*(direkt?1.48:1),p,emit)
 }
}

// Instanzpuffer der normalen Effektpassage. Die Modelle und die
// Trefferkörper lesen die gleiche Position, auch während der Bullet Time.
export function weltSchwer142(s,{line,put,bits,glows}){
 const b=s.schwer142
 if(!b)return
 const grau=0x41494b,dunkel=0x141c22,orange=0xff9227,weiss=0xfde4a7
 for(const p of b.waende){
  const {x,z,mat}=p.box,holz=mat==='wood'
  const farbe=s.t-p.letzter<.09?weiss:holz?0x995f36:0x8d9490
  if(p.haus){
   const {y,w,h,d}=p.box,dach=p.teil==='dach'
   if(!p.hp){
    const u=begrenze((s.t-p.letzter)/.58,0,1)
    for(const k of [-1,1])put(bits,x+k*w*.22,.07+(dach?2.98:y)*(1-u*u),z+k*d*.17,w*.43,.14,d*.66,farbe,0,k*u*.55,k*u*.16)
    continue
   }
   put(bits,x,y,z,w,h,d,dach?grau:farbe)
   if(dach)put(bits,x,y,z+d*.5+.012,8.1,.09,.025,orange)
   if(p.teil==='rechts'){
    put(bits,x,1.6,z+.17,1.05,1.05,.02,dunkel,0,0,.785)
    put(bits,x,1.6,z+.19,.59,.59,.02,orange,0,0,.785)
   }
   if(p.hp<p.max)put(bits,x,y,z+d*.5+.017,.064,h*.72,.031,dunkel,0,0,.27)
   continue
  }
  if(!p.hp){
   for(let j=0;j<4;j++)put(bits,x+j*.56-.84,.065,z+Math.cos(j)*.74,.42,.13,holz?1.33:.58,farbe,0,j*.45)
   continue
  }
  put(bits,x,1.6,z,2.38,3.2,.32,farbe)
  for(let j=0;j<4;j++)put(bits,x,holz?j*.75+.33:j*.8+.1,z+.165,2.36,holz?.08:.03,.025,holz?0xc18845:grau)
  put(bits,x,1.65,z+.205,.84,.84,.052,dunkel,0,0,.785)
  put(bits,x,1.65,z+.249,.48,.48,.024,orange,0,0,.785)
  if(p.hp<p.max)put(bits,x+.18,2.25,z+.185,.05,1.61,.03,dunkel,0,0,.27)
 }
 for(const v of b.wagen){
  if(!v.hp)continue
  const {x,z,y,richtung:r}=v
  const teil=(u,h,t,w,H,d,c,rx=0,ry=0,rz=0)=>put(bits,x+r*u,y+h,z+t,w,H,d,c,rx,ry,rz*r)
  const luft=v.kind==='heli',hell=s.t-v.letzter<.09,gruen=hell?weiss:luft?0x345263:0x586553
  if(luft){
   teil(.15,1.43,0,5.77,2.11,2.62,gruen)
   teil(2.65,1.52,0,1.29,1.55,2.36,dunkel,0,0,-.32)
   teil(-4.25,1.83,0,4.19,.61,.68,gruen,0,0,-.115)
   teil(-6,2.53,0,.69,1.66,.29,orange,0,0,.18)
   teil(-5.99,2.39,.36,.14,2,.089,dunkel,0,0,s.t*29)
   teil(-.49,2.59,0,2.87,.64,2.17,grau)
   teil(0,3.14,0,.22,.65,.22,dunkel)
   for(const i of [0,1])teil(0,3.48,0,13,.084,.25,dunkel,0,s.t*18+i*1.57)
   for(const j of [-1,1]){
    teil(.27,1.73,j*1.33,3.9,.91,.08,0x111d2c)
    teil(1.3,1.67,j*1.4,.11,1,.1,grau)
    teil(-1.2,1.01,j*1.4,.94,.3,.08,orange)
    teil(.51,.09,j*1.18,4.33,.16,.23,dunkel)
    for(const k of [-1,1])teil(k*1.22,.39,j*1.18,.19,.63,.2,grau)
   }
  }else{
   teil(0,1.18,0,6.96,1.19,3.16,gruen)
   teil(.22,2.14,0,3.81,1.18,2.55,gruen)
   teil(2.87,2.31,0,3.81,.34,.32,grau)
   teil(4.82,2.31,0,.55,.38,.39,dunkel)
   teil(-.19,2.82,0,1.11,.24,1.06,dunkel)
   teil(-1.38,3.15,0,.065,1.69,.07,dunkel)
   for(const j of [-1,1]){
    teil(0,.52,j*1.35,6.72,1.04,.7,dunkel)
    for(let i=0;i<7;i++)teil(i-3,.52,j*1.72,.65,.65,.09,grau,0,0,-v.phase*13)
    teil(.16,2.2,j*1.29,1.73,.45,.08,orange)
    teil(-1.13,2.28,j*1.3,.36,.32,.1,dunkel)
   }
  }
  const h=luft?4.4:4,c=v.hp/v.max
  teil(0,h,0,5,.27,.1,dunkel)
  teil((c-1)*2.45,h,.066,c*4.9,.19,.08,c<.4?0xff4222:orange)
  if(hell)put(glows,x,y+1.58,z+1.69,2.52,1.51,1.48,0xffca8b)
 }
}
