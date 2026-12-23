import {eingabeart} from './eingabeart.js'

// Die Kontaktflächen und die gezeichneten Instrumente teilen dieselben CSS-Pixel.
function abmessung(w,h){
 const f=Math.max(11,Math.min(w*.0147,h*.023,19)),breite=Math.min(w*.50,28*f)
 return {f,breite,x:(w-breite)/2,y:Math.max(6,h*.02),hoehe:Math.max(48,3.9*f),modus:breite*.31}
}
export function bugTasten(spiel,a,mobile){
 const panel=document.getElementById('bugfelder')
 if(!panel)return
 panel.hidden=!spiel||!a||!mobile
 if(panel.hidden)return
 const {breite,x,y,hoehe,modus}=abmessung(innerWidth,innerHeight)
 const [wahl,laden]=panel.children
 Object.assign(panel.style,{left:x+'px',top:y+'px',height:hoehe+'px',width:breite+'px'})
 wahl.style.width=modus+'px'
 wahl.setAttribute('aria-pressed',String(a.modus==='lock'))
 laden.setAttribute('aria-label','Nachladen · Raketen '+(a.raketen[0]+a.raketen[1])+' von 8 · Reserve '+a.reserve)
 laden.setAttribute('aria-disabled',String(!!a.laden||!a.reserve||a.raketen.every(n=>n===4)))
}
export function bugTafel(ctx,a,pod){
 const {f,breite,x,y,hoehe,modus}=abmessung(ctx.canvas.width,ctx.canvas.height)
 const [l,r]=a.raketen,n=l+r,m=a.laden,lock=a.modus==='lock',ziel=a.lock
 const aktiv=ziel&&!ziel.verlust,fest=aktiv&&ziel.fortschritt===1
 const pad=eingabeart==='pad',finger=eingabeart==='touch'
 const gold='#ffcd68',mint='#92f9df',weiss='#fffaf1',rot='#ff8765'
 ctx.save();ctx.translate(x,y)
 ctx.fillStyle='#08151af0';ctx.fillRect(0,0,breite,hoehe)
 ctx.fillStyle='#203439';ctx.fillRect(0,0,modus-3,hoehe)
 ctx.font='bold '+f+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 function text(t,x,y,w,c=weiss){ctx.fillStyle=c;ctx.fillText(t,x,y,w)}
 const mitte=modus/2,oben=hoehe*.29,unten=hoehe*.7,spanne=breite-modus
 const hilfe=finger?'':pad?'Y  ':'H  '
 text(hilfe+(lock?'LOCK':'FREI'),mitte,oben,modus-10,lock?gold:mint)
 const status=!lock?(finger?'↔ Modus':'↔ LOCK'):fest?'◆ ERFASST':aktiv?'◌ '+Math.floor(ziel.fortschritt*100)+' %':'◇ KEIN LOCK'
 text(status,mitte,unten,modus-11,fest?mint:lock&&!aktiv?rot:weiss)
 const ladetext=m?'LADEN '+m.rest.toFixed(1).replace('.',',')+' s':!n?'LEER':!a.reserve?'REST':finger?'↻ LADEN':pad?'X LADEN':'R LADEN'
 text('RAKETEN '+n+'/8',modus+spanne*.218,oben,spanne*.405)
 text('RESERVE '+a.reserve,modus+spanne*.693,oben,spanne*.421,gold)
 if(!finger)text(pad?'RB':'B',breite-spanne*.06,oben,spanne*.104,mint)
 const schritt=spanne*.046
 for(const [i,anzahl] of a.raketen.entries()){
  const u=modus+spanne*(.073+i*.317),wahl=pod?.seite===(i?1:-1)
  text((wahl?'›':'')+(i?'R ':'L ')+anzahl,u,unten,spanne*.129,wahl?gold:weiss)
  for(let j=0;j<4;j++){
   const x=u+spanne*.07+j*schritt,y=unten-.39*f
   ctx.fillStyle=j<anzahl?wahl&&j===pod.kammer?gold:mint:'#485a5e'
   ctx.fillRect(x,y,schritt*.77,f*.78)
   if(j>=anzahl){ctx.fillStyle='#08151a';ctx.fillRect(x+1,y+1,schritt*.77-2,f*.78-2)}
  }
 }
 const block=n&&!pod
 text(block&&!m?'⊘ BLOCKIERT':ladetext,modus+spanne*.823,unten,spanne*.313,m?gold:block?rot:weiss)
 if(block&&m){
  ctx.fillStyle='#08151af0';ctx.fillRect(breite-9*f,hoehe,9*f,1.5*f)
  text('⊘ BLOCKIERT',breite-4.5*f,hoehe+.75*f,8.5*f,rot)
 }
 ctx.fillStyle=aktiv?mint:gold;ctx.fillRect(0,hoehe-3,(modus-3)*(lock?(aktiv?ziel.fortschritt:0):1),3)
 if(m){ctx.fillStyle=gold;ctx.fillRect(modus,hoehe-4,spanne*(1-m.rest/m.dauer),4)}
 ctx.restore()
}
export function bugZiel(ctx,a,camera,vec,t){
 const lock=a.lock
 if(a.modus!=='lock'||!lock||lock.verlust)return
 const p=lock.punkt
 vec.set(p.x,p.y,p.z).project(camera)
 if(vec.z>1||vec.z< -1)return
 const x=ctx.canvas.width*(1+vec.x)/2,y=ctx.canvas.height*(1-vec.y)/2
 const fest=lock.fortschritt===1,r=t*(fest?.87:1.22)
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=fest?'#86ffe4':'#ffd178';ctx.lineWidth=2
 for(let j=0;j<4;j++){
  ctx.rotate(Math.PI/2);ctx.beginPath()
  ctx.moveTo(-r*.57,-r);ctx.lineTo(-r,-r);ctx.lineTo(-r,-r*.57);ctx.stroke()
 }
 ctx.beginPath();ctx.arc(0,0,r*1.26,-Math.PI/2,Math.PI*(2*lock.fortschritt-.5));ctx.stroke()
 ctx.restore()
}
export function bugHitze(ctx,a,x,y,t){
 for(const [j,m] of a.miniguns.entries()){
  const links=j===0,u=x+(links?-1.34:.1)*t
  ctx.fillStyle='#0d1419dc';ctx.fillRect(u,y,t*1.24,5)
  ctx.fillStyle=m.hot?'#ff5b34':'#ffc161';ctx.fillRect(u,y,t*1.24*m.heat,5)
  ctx.font='bold '+Math.max(11,t*.4)+'px Arial';ctx.textAlign=links?'right':'left'
  ctx.fillStyle=m.hot?'#ff8965':'#fffbea'
  ctx.fillText((links?'L':'R')+(m.hot?' !':''),x+(links?-1:1)*t*1.45,y+2.5)
 }
}
