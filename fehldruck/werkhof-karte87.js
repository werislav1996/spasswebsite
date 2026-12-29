import {orte88,trassen88,stege88,verteiler88,schacht88} from './werkhof-stadt88.js'
import {flugsymbole88} from './werkhof-flugkarte88.js'
import {reichweite} from './werkhof-upgrades.js'
import {amDach,dachtypen,muendung,senkung} from './werkhof-dach.js'
import {vec,wall,stand,clear,smokeFree,len,dist} from './space.js'
import {module82} from './werkhof-basis82.js'
import {ort87,hoehe87} from './werkhof-abwehr87.js'
import {hoehe86} from './werkhof-abwehr86.js'
import {geschuetz86} from './werkhof-posten86.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {aktiv85} from './werkhof-posten85.js'

// Die pausierte Karte prüft einzelne Bodenpunkte statt eines horizontalen
// Kegels. Ein Steg kann die Türmitte verdecken, den Weg davor aber freilassen.
const felder=new WeakMap()
export function bodenfeld(c,s,b,nah){
 const h=s.hof,m=dachtypen[b.art],p=muendung(b)
 const radius=m.radius*reichweite(h,b.art)
 const key=[h.zeit,h.bauNr,h.maxHp,b.x,b.z,b.art,nah,radius].join('/')
 let cache=felder.get(h)
 if(cache?.key!==key){
  const schritt=nah?1:2,reihe=[]
  const l=nah?-19:b.x-radius,r=nah?19:b.x+radius
  const unten=nah?-9:b.z-radius,oben=nah?23:b.z+radius
  for(let z=unten;z<=oben;z+=schritt)for(let x=l;x<=r;x+=schritt){
   const q={x,z,y:1.06}
   if(len(p,q)>radius||Math.atan2(q.y-p.y,dist(p,q))<senkung||!stand(s,x,0,z))continue
   if(clear(s,p,q)&&smokeFree(s,p,q))reihe.push([x,z])
  }
  cache={key,reihe,schritt}
  felder.set(h,cache)
 }
 const k=cache.schritt
 c.save();c.fillStyle='#56e5c652'
 for(const [x,z] of cache.reihe)c.fillRect(x-k/2,z-k/2,k,k)
 c.restore()
}

// Horizontale Sichtlinie auf Höhe der Mündung, auf der pausierten
// Einsatzkarte nur für den gewählten Posten berechnen.
export function sektor87(s,b){
 const p=ort87(b),r=module82[b.art].radius
 const y=p.y+(hoehe87[b.art]??hoehe86[b.art]??1.48)
 const winkel=['kamera','nest','bunker','beobachter','claymore'].includes(b.art)?Math.PI/3:b.art==='licht'?Math.PI/2:Math.PI
 const punkte=[]
 for(let i=0;i<=96;i++){
  const a=(b.grundwinkel||0)+winkel*(i/48-1),v=vec(a)
  const {at}=wall(s,{x:p.x,y,z:p.z},v,r)
  punkte.push(at)
 }
 return punkte
}
export function symbole87(c,s,{gross,nah,y,wort,marke}){
 const h=s.hof,b=h.auswahl87
 if(gross&&!nah)flugsymbole88(c,h,wort)
 c.save()
 if(gross&&!nah)stadtkarte88(c,s,wort,marke)
 if(gross&&b&&h.versorgung.bauten?.includes(b)&&(!nah||y===b.y)){
  const p=ort87(b),m=module82[b.art],an=aktiv85(h,b)&&b.rest&&!(b.ausBis83>h.zeit)&&!ausserBetrieb(h,b)
  const ton=an?'#84ffe6':'#ff9976'
  c.strokeStyle=ton;c.fillStyle=ton+'30';c.lineWidth=nah?.13:.58
  c.beginPath()
  if(amDach(b))bodenfeld(c,s,b,nah)
  else if(geschuetz86.has(b.art)||['nest','kamera','licht','beobachter','bunker','claymore'].includes(b.art)){
   c.moveTo(p.x,p.z)
   for(const q of sektor87(s,b))c.lineTo(q.x,q.z)
  }else c.arc(p.x,p.z,m.radius,0,2*Math.PI)
  c.closePath();c.fill();c.stroke()
  marke(c,p.x,p.z,nah?.6:2.2,ton)
  wort(c,(b.name87||m.kurz||m.name)+(an?'':' · inaktiv'),p.x,p.z-(nah?1.7:5),nah?1.2:4.4,ton)
 }
 for(const q of h.konvoi87||[])if(!q.fertig&&(!nah||!y)){
  wort(c,q.hp?'▰':'×',q.x,q.z,nah?2:6,q.hp?'#ffd788':'#ff794f')
 }
 for(const e of h.soldaten87||[]){
  if(nah&&Math.abs(e.y-y)>2)continue
  const ton=e.hp?['#50d4ff','#83ffd5','#baacff','#fff58a'][e.gruppe88]||'#50d4ff':'#ffac63'
  if(gross&&e.route88?.length){
   c.strokeStyle=ton;c.lineWidth=nah?.14:.5;c.beginPath();c.moveTo(e.x,e.z)
   for(const q of e.route88)c.lineTo(q.x,q.z)
   c.stroke()
  }
  if(gross&&e.befehl==='patrouille'){
   c.strokeStyle='#77ddfebb';c.lineWidth=nah?.11:.46;c.setLineDash([1,.7]);c.beginPath()
   c.moveTo(e.basis.x,e.basis.z);c.lineTo(e.marke.x,e.marke.z);c.stroke();c.setLineDash([])
  }
  marke(c,e.x,e.z,nah?.53:gross?1.46:2.55,ton)
  if(gross&&(!e.hp||nah||e.dienst==='wache'&&!e.slot))
   wort(c,!e.hp?'+':String(e.id+1),e.x,e.z-(nah?.96:2.7),nah?1.14:3.55,ton)
 }
 c.restore()
}

const namen88=['Spital','Polizei','Feuerwehr','Parkhaus','Zentrum','Hotel','Flugplatz','Haft','U3','Silo','Block C','Marine']
function stadtkarte88(c,s,wort,marke){
 const alarm='#ff9069',licht='#e5ece6'
 for(const [i,q] of orte88.entries())wort(c,namen88[i],q.x,q.z,4.75,s.hof.netzAus88&1<<q.r?alarm:licht)
 marke(c,schacht88.x,schacht88.z,1.65,'#94ccff')
 for(const t of trassen88){
  const gesperrt=s.damage[t.damageId]?.level
  c.strokeStyle=gesperrt?alarm:'#9fbaac';c.lineWidth=.65;c.strokeRect(t.x-t.w/2,t.z-t.d/2,t.w,t.d)
  if(gesperrt)wort(c,'×',t.x,t.z,6.8,alarm)
 }
 for(const [l,r,a,b,,name] of stege88){
  if(s.damage['hof-88-steg-'+name]?.level)wort(c,'×',(l+r)/2,(a+b)/2,6.5,alarm)
  else {c.fillStyle='#76beaf';c.fillRect(l,a,r-l,b-a)}
 }
 for(const q of verteiler88)if(s.damage[q.damageId]?.level)wort(c,'⚡',q.x,q.z,5.5,alarm)
 if(s.hof.flut88)wort(c,'Wasser',-22,105,4.3,'#92caff')
}
