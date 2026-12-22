'use strict'
const $=id=>document.getElementById(id),canvas=$('plan'),ctx=canvas.getContext('2d')
const filter=[
 ['Hauptweg','#087f63'],['Zweiter Zugang','#3764c2'],['Türen','#0695ad'],
 ['Wachen und Blickrichtung','#c7382d'],['Rundgänge zu Fuss','#a2407f'],
 ['Reserve und Anmarsch','#b15b06'],['Fahrzeugkurs und Halt','#553393'],
 ['Einrichtung','#a7a59b'],['Ortsnamen','#283d39'],['Wege um Deckungen','#c46b22'],['Trottoirs und Podeste','#beb4a3']
]
const an=filter.map(()=>true),farben=filter.map(q=>q[1])
let m,hoehe,x=0,z=0,zoom=1,w,h,rahmen,merker=[],linien=[],bild
const id=n=>String(n).padStart(2,'0')
function option(box,name,wert){$(box).add(new Option(name,wert))}
for(const [i,[name,farbe]] of filter.entries()){
 const label=document.createElement('label'),input=document.createElement('input'),linie=document.createElement('i')
 input.type='checkbox';input.checked=true
 input.onchange=()=>{an[i]=input.checked;zeichnen()}
 linie.style.setProperty('--c',farbe)
 label.append(input,linie,name)
 $('lagen').append(label)
}
lage.forEach((q,i)=>option('mission',id(i+1)+'  '+q.name,i))
function beschreibe(s){$('info').textContent=s}
function auswahl(){
 const i=+$('mission').value
 m=lage[i];$('ort').textContent=m.ort
 $('ebene').replaceChildren();option('ebene','Alle Höhen','')
 for(const y of m.etagen)option('ebene','Höhe '+y+' m',y)
 const reserve=m.figuren.filter(q=>q[7])
 $('statistik').textContent=m.flaechen.length+' Räume · '+m.tueren.length+' Türen · '+(m.figuren.length-reserve.length)+' Posten · '+reserve.length+' in Reserve'
 $('rufe').replaceChildren()
 for(const r of m.rufe){
  const box=document.createElement('details'),titel=document.createElement('summary')
  titel.textContent=r.id+' · '+r.von+' · '+(r.ankunft-r.ab).toFixed(1)+' s'
  box.append(titel)
  for(const text of [r.anlass,r.leute.join(' · '),r.wagen,r.auftrag.join(' → ')]){
   if(text){const d=document.createElement('div');d.textContent=text;box.append(d)}
  }
  for(const [gruppe,t,aktion,person] of m.ereignisse)if(gruppe===r.id||gruppe===r.wagen){
   const d=document.createElement('div')
   d.textContent=(t-r.ab).toFixed(1)+' s · '+aktion+(person!=null?' · '+person:'')
   box.append(d)
  }
  $('rufe').append(box)
 }
 beschreibe(id(i+1)+'   /   '+m.ort+'   ·   '+m.name)
 ebene()
}
const zeigt=p=>hoehe==null||Math.abs(p[2]-hoehe)<.4
function ebene(){
 hoehe=$('ebene').value===''?null:Number($('ebene').value)
 $('raum').replaceChildren();option('raum','Ort vergrössern …','')
 const punkte=[]
 for(const [i,r] of m.flaechen.entries())if(zeigt(r)){
  option('raum',r[5]+'  ·  '+r[2]+' m',i)
  for(const d of [-1,1])punkte.push([r[0]+d*r[3]/2,r[1]+d*r[4]/2])
 }
 if(hoehe==null){
  for(const [,reise] of m.fahrten)punkte.push(...reise)
  punkte.push(...m.figuren,m.start,m.ende)
 }
 const xs=punkte.map(q=>q[0]),zs=punkte.map(q=>q[1])
 const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b=Math.max(...zs)
 rahmen=[(l+r)/2,(a+b)/2,r-l,b-a]
 sichtbar(...rahmen)
}
function sichtbar(cx,cz,dx,dz){
 x=cx;z=cz;zoom=Math.max(.024,Math.min(120,(w-92)/Math.max(8,dx),(h-126)/Math.max(8,dz)))
 zeichnen()
}
function auf(p,d=42){
 if(m.etagen.includes(p[2])){$('ebene').value=p[2];ebene()}
 sichtbar(p[0],p[1],d,d)
 document.body.classList.remove('offen')
}
function skala(faktor,u=w/2,v=h/2){
 const vorher=zoom
 zoom=Math.max(.021,Math.min(170,zoom*faktor))
 x+=(u-w/2)*(1/vorher-1/zoom);z+=(v-h/2)*(1/vorher-1/zoom)
 zeichnen()
}
function groesse(){
 const d=devicePixelRatio||1
 w=canvas.clientWidth;h=canvas.clientHeight
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 ctx.setTransform(d,0,0,d,0,0)
 if(m)zeichnen()
}
const U=q=>(q[0]-x)*zoom+w/2,V=q=>(q[1]-z)*zoom+h/2
const ort=q=>q.slice(0,3).map(v=>v.toFixed(1)).join(' / ')+' m'
function rechteck(q,c){
 const a=U(q),b=V(q),dx=Math.max(q[3]*zoom,.83),dz=Math.max(q[4]*zoom,.83)
 ctx.fillStyle=c
 ctx.fillRect(a-dx/2,b-dz/2,dx,dz)
}
function punkt(q,r,c,text,feld=false){
 const u=U(q),v=V(q)
 if(u<-15||u>w+15||v<-15||v>h+15)return
 ctx.beginPath()
 if(feld)ctx.rect(u-r,v-r,2*r,2*r)
 else ctx.arc(u,v,r,0,Math.PI*2)
 ctx.fillStyle=c;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#fff';ctx.stroke()
 if(text)merker.push([u,v,text+'\nX / Z / Höhe   '+ort(q)])
}
function pfad(l,c,breite,strich=[],name){
 ctx.beginPath()
 let nah=false
 for(let i=1;i<l.length;i++){
  const a=l[i-1],b=l[i]
  if(hoehe!=null&&(Math.max(a[2],b[2])<hoehe-.42||Math.min(a[2],b[2])>hoehe+.42)){nah=false;continue}
  if(!nah)ctx.moveTo(U(a),V(a))
  ctx.lineTo(U(b),V(b))
  if(name)linien.push([U(a),V(a),U(b),V(b),name])
  nah=true
 }
 ctx.strokeStyle=c;ctx.lineWidth=breite;ctx.setLineDash(strich);ctx.stroke();ctx.setLineDash([])
}
function plane(){
 bild=0;merker=[];linien=[]
 ctx.fillStyle='#eeece6';ctx.fillRect(0,0,w,h)
 const schritt=10**Math.ceil(Math.log10(29/zoom)),abstand=schritt*zoom
 ctx.fillStyle='#d7d5cc'
 for(let i=((w/2-x*zoom)%abstand);i<w;i+=abstand)for(let j=((h/2-z*zoom)%abstand);j<h;j+=abstand)ctx.fillRect(i,j,1.6,1.6)
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const [a,b,breite,art] of m.wege)pfad([a,b],art==='stairs'?'#c8b99c':art==='road'?'#c2c7c4':'#d0d8ce',Math.max(1.5,breite*zoom))
 for(const r of m.flaechen)if(zeigt(r))rechteck(r,r[6]?'#fffefa':'#dbe3d9')
 if(an[10])for(const r of m.rand)if(zeigt(r))rechteck(r,farben[10])
 for(const l of m.stollen)pfad(l,'#34413f',Math.max(1.3,.22*zoom))
 for(const q of m.bau){
  if(hoehe!=null&&(q[2]>hoehe+1.85||q[5]<hoehe+.13)||q[6]===2&&(!an[7]||zoom<.52))continue
  rechteck(q,q[6]===0&&Math.min(q[3],q[4])>1.6?'#d0cec7':['#34413f','#7ccdd6','#b1b1a5'][q[6]])
 }
 if(an[2])for(const q of m.tueren)if(zeigt(q)){
  rechteck(q,farben[2])
  punkt(q,Math.min(3.6,1.4+.2*zoom),farben[2],'Tür · '+q[5],true)
 }
 for(const j of [0,1])if(an[j])for(const l of m.haupt[j]){
  pfad(l,farben[j],j?2.2:3,j?[7,6]:[],filter[j][0])
 }
 if(an[9])for(const [name,arme] of m.inseln)for(const l of arme)pfad(l,farben[9],1.8,[3,4],name)
 if(an[6]){
  for(const [name,fahrt] of m.fahrten){
   pfad(fahrt,'#725998aa',1.6,[6,5],name+' · Kurs')
   for(const q of [fahrt[0],fahrt.at(-1)])if(q&&zeigt(q))punkt(q,3.7,farben[6],name+' · '+(q===fahrt[0]?'Start':'Kursende'),true)
  }
  for(const [name,fahrt] of m.anfahrt){
   pfad(fahrt,farben[6],2.1,[],name+' · Messfahrt')
   if(zeigt(fahrt.at(-1)))punkt(fahrt.at(-1),4.2,farben[6],name+' · Halt im Versuch',true)
  }
 }
 if(an[4])for(const [nr,l] of m.runden)pfad(l,farben[4],1.7,[3,3],m.figuren[nr][3]+' · Rundgang')
 if(an[5])for(const [nr,l] of m.spur)pfad(l,farben[5],1.75,[9,4,2,4],m.figuren[nr][3]+' · Anmarsch')
 const radius=Math.min(6,Math.max(2.3,zoom*.27))
 for(const e of m.figuren){
  const art=e[7]?5:3
  if(!an[art]||!zeigt(e))continue
  const a=e[10],d=radius*2.3/zoom
  if(!e[8])pfad([e,[e[0]+Math.sin(a)*d,e[1]-Math.cos(a)*d,e[2]]],farben[art],1.6)
  punkt(e,radius,farben[art],[e[3],e[4],e[6],e[5],e[8]&&e[8]+' / Sitz '+e[9]].filter(Boolean).join(' · '),!!e[7])
 }
 ctx.font='600 12px system-ui';ctx.textBaseline='middle'
 const etiketten=[]
 function schrift(q,t,farbe,fix=false){
  const u=U(q),dx=ctx.measureText(t).width*.5+5
  let v=V(q)+(fix?-15:0)
  if(u<0||u>w||v<0||v>h)return
  if(!fix){
   const frei=y=>!etiketten.some(([a,b,d])=>Math.abs(u-a)<dx+d&&Math.abs(y-b)<19)&&
    !merker.some(([a,b])=>Math.abs(u-a)<dx+5&&Math.abs(y-b)<13)
   const such=[v,v-17,v+17].find(frei)
   if(such==null)return
   v=such
  }
  etiketten.push([u,v,dx])
  ctx.fillStyle=farbe;ctx.fillRect(u-dx,v-9,dx*2,18)
  ctx.fillStyle=fix?'white':'#243c37';ctx.fillText(t,u-dx+5,v)
 }
 for(const [q,t,c] of [[m.start,'Start','#24423f'],[m.ende,'Ziel','#b53129']])if(zeigt(q)){
  punkt(q,5,c,t);schrift(q,t,c,true)
 }
 if(an[8])for(const q of m.flaechen)if(zeigt(q))schrift(q,q[5],'#fffefadd')
 const a=10**Math.floor(Math.log10(105/zoom)),d=a*zoom
 ctx.fillStyle='#fffefae8';ctx.fillRect(10,12,d+48,36)
 ctx.fillStyle='#1a3633';ctx.fillRect(21,37,d,1.8)
 ctx.fillRect(21,32,1.8,6);ctx.fillRect(21+d,32,1.8,6)
 ctx.fillText(a+' m',21,24);ctx.fillText('↑',d+34,30)
}
function zeichnen(){if(!bild)bild=requestAnimationFrame(plane)}
function detail(u,v){
 const nah=merker.map(([a,b,s])=>[Math.hypot(u-a,v-b),s]).sort((a,b)=>a[0]-b[0])[0]
 if(nah?.[0]<11)return beschreibe(nah[1])
 const l=linien.find(([a,b,c,d])=>{
  const dx=c-a,dy=d-b,k=Math.min(1,Math.max(0,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(u-a-dx*k,v-b-dy*k)<4
 })
 const a=x+(u-w/2)/zoom,b=z+(v-h/2)/zoom
 const r=m.flaechen.filter(q=>zeigt(q)&&Math.abs(q[0]-a)<q[3]/2&&Math.abs(q[1]-b)<q[4]/2)
 beschreibe([l?.[4],...r.map(q=>q[5]+' · '+q[2]+' m'),a.toFixed(1)+' / '+b.toFixed(1)+' m'].filter(Boolean).join('   ·   '))
}
const touch=new Map()
let distanz,ankunft
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.offsetX,e.offsetY])
 ankunft=touch.size===1?[e.offsetX,e.offsetY]:null
}
canvas.onpointermove=e=>{
 const alt=touch.get(e.pointerId)
 if(!alt)return
 const u=e.offsetX,v=e.offsetY
 touch.set(e.pointerId,[u,v])
 if(touch.size>1){
  const [a,b]=[...touch.values()],d=Math.hypot(b[0]-a[0],b[1]-a[1])
  if(distanz&&d)skala(d/distanz,(a[0]+b[0])/2,(a[1]+b[1])/2)
  distanz=d
 }else{
  x-=(u-alt[0])/zoom;z-=(v-alt[1])/zoom;zeichnen()
 }
}
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(ankunft&&Math.hypot(e.offsetX-ankunft[0],e.offsetY-ankunft[1])<5)detail(e.offsetX,e.offsetY)
 touch.delete(e.pointerId);distanz=0;ankunft=null
}
canvas.addEventListener('wheel',e=>{e.preventDefault();skala(Math.exp(-e.deltaY*.0013),e.offsetX,e.offsetY)},{passive:false})
canvas.onkeydown=e=>{
 if(e.key==='0')sichtbar(...rahmen)
 else if(e.key==='+'||e.key==='-')skala(e.key==='+'?1.5:1/1.5)
 else if(e.key.startsWith('Arrow')){
  x+=({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*60/zoom
  z+=({ArrowUp:-1,ArrowDown:1}[e.key]||0)*60/zoom
  zeichnen()
 }else return
 e.preventDefault()
}
$('optionen').onclick=()=>document.body.classList.toggle('offen')
$('mission').onchange=auswahl
$('raum').onchange=e=>{
 if(e.target.value==='')return
 const q=m.flaechen[e.target.value]
 auf(q,Math.max(18,1.35*q[3],1.35*q[4]));beschreibe(q[5]+' · '+q[2]+' m')
}
$('ebene').onchange=ebene
$('plus').onclick=()=>skala(1.55);$('minus').onclick=()=>skala(1/1.55)
$('beginn').onclick=()=>auf(m.start,32)
$('alles').onclick=()=>{$('ebene').value='';ebene()}
window.addEventListener('resize',groesse)
groesse();auswahl()
