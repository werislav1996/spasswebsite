import {aimHit} from './combat.js'
import {feuerlinie,hitze} from './fernoptik.js'
import {akku142} from './drohnendienst142.js'
import {floorAt} from './layout.js'
import {vec,len,clear,smokeFree} from './space.js'

const gruen='#d8f6d5',gelb='#ffcb72',rot='#ff745b'
const grad=a=>a*180/Math.PI
const kurs=a=>String((Math.round(a)%360+360)%360).padStart(3,'0')
export function fernbild(s,g,k,c,w,h,project,text,mobil){
 const flug=k.art==='fpv',turm=k.art==='turm'
 const d=flug?s.drohne136:turm?s.turm142:s.boden138
 const m=w/2,n=h/2,klein=mobil||h<470||w<670,fs=klein?11:14
 const pad=klein?12:25,oben=pad+fs,unten=h-pad-fs
 const t=turm?s.t:d.zeit,v=d.schub
 const tempo=flug?Math.hypot(v?.x||0,v?.y||0,v?.z||0):d.tempo
 const akku=turm?0:flug?d.limit-d.zeit:akku142(d)
 const optik=turm?'STEINWÄCHTER':flug?'HORNISSE':'MURMELTIER'
 const modus=turm?'MG':flug?d.heim?'RÜCKFLUG':d.kreisen142?'KREISFLUG':d.spion?'AUFKLÄRUNG':d.load==='emp'?'EMP':'ANGRIFF':
  d.heim?'RÜCKFAHRT':['TAG','NACHT','WÄRME'][d.modus]
 const {hit,zu}=flug?{hit:aimHit(s,d,vec(d.yaw,d.pitch),105)}:feuerlinie(s,d,g,aimHit)
 const sperre=zu||!turm&&!flug&&d.load==='explosive'&&(hit.d<3.1||len(hit.at,s.p)<3.1)
 const ziel=project(hit.at),x=ziel.visible?ziel.x:m,y=ziel.visible?ziel.y:n
 const dist=hit.body||hit.victim?hit.d.toFixed(1)+' M':'— M'
 const warm=flug?0:hitze(d,t),farbe=sperre?rot:gruen
 const status=turm?d.hp+' HP':Math.ceil(akku)+' S'
 const reichweite=turm?0:len(d,d.start)/d.radius
 const feld=(str,x,y,farbe=gruen,max=w*.35)=>text(str,x,y,fs,farbe,0,max)
 c.save()
 c.fillStyle='#071610aa'
 c.fillRect(0,0,w,oben+8);c.fillRect(0,unten-fs-7,w,h-unten+fs+7)
 c.fillStyle='#0719100b'
 for(let i=0;i<h;i+=4)c.fillRect(0,i,w,1)
 c.shadowColor='#000';c.shadowBlur=3;c.lineWidth=1.4;c.strokeStyle=gruen
 c.strokeRect(pad*.5,oben+10,w-pad,h-2*oben-20)
 feld(optik,w*.17,oben,gruen,w*.26)
 feld(modus+(d.zoom?'  Z'+(d.stufe===2?2:1):''),m,oben,gruen,w*.34)
 feld(status,w*.79,oben,!turm&&akku<6||turm&&d.hp<30?rot:reichweite>.88?gelb:gruen,w*.16)
 if(!turm&&!klein)feld(Math.round(reichweite*d.radius)+' / '+d.radius+' M',w*.79,oben+fs+17,reichweite>.88?gelb:gruen)
 const a=grad(d.yaw),b=grad(d.pitch),abstand=Math.min(14,w/48)
 c.beginPath()
 for(let j=-15;j<=15;j++){
  const winkel=Math.round(a)+j,px=m+(winkel-a)*abstand
  c.moveTo(px,oben+16);c.lineTo(px,oben+(winkel%5?19:24))
  if(!(winkel%5))feld(kurs(winkel),px,oben+fs+27)
 }
 c.stroke();feld('▼',m,oben+17,gelb)
 for(let j=-2;j<=2;j++){
  const py=n+j*Math.min(30,h*.068)
  c.fillStyle=gruen;c.fillRect(w*.22,py,8,1)
  feld(Math.round(b)-j*5+'°',w*.22-18,py+4)
 }
 if(flug){
  c.fillRect(m-72,n,38,1);c.fillRect(m+34,n,38,1)
  feld((d.y-floorAt(d.x,d.z,d.y,s)).toFixed(1)+' M AGL',w*.78,n)
  for(const e of s.enemies)if(e.hp&&e.markUntil>s.t){
   const p={x:e.x,y:e.y+1.25,z:e.z},q=project(p)
   if(q.visible&&clear(s,d,p)&&smokeFree(s,d,p))c.strokeRect(q.x-10,q.y-10,20,20)
  }
 }else{
  feld('TEMP '+Math.round(warm*100)+'%',w*.78,n,warm>.8?gelb:gruen)
  if(!turm){
   feld('ANTR '+d.antrieb+'%',w*.78,n+fs+5)
   feld('OPT '+d.kamera+'%',w*.78,n+2*fs+10,d.kamera<34?rot:gruen)
   c.fillStyle='#0b11174d'
   for(let i=0;i<(100-d.kamera)*.16;i++)c.fillRect(0,((i*.31+t*.12)%1)*h,w,2)
  }
 }
 c.save();c.translate(x,y);c.strokeStyle=farbe;c.fillStyle=farbe
 c.fillRect(-1,-1,2,2);c.beginPath()
 for(let j=0;j<4;j++){
  c.rotate(Math.PI/2);c.moveTo(5,0);c.lineTo(18,0)
  c.moveTo(21,13);c.lineTo(21,21);c.lineTo(13,21)
 }
 c.stroke();c.restore()
 feld(sperre?'GESPERRT':dist,x,y+38,farbe)
 const links=turm?'GURT '+g.mag:Math.round(tempo*3.6)+' KM/H'
 const rechts=flug||turm?kurs(a)+'°':({normal:'MG',emp:'EMP',explosive:'SPRENG'}[d.load])+' '+d.vorrat+'   '+d.hp+' HP'
 feld(links,w*.13,unten,gruen,w*.23)
 feld(rechts,w*.85,unten,gruen,w*.27)
 const hilfe=turm?'B zurück · R laden · RMB Zoom':flug?'B markieren · T kreisen · R zurück':'B Sicht · T Wache · R Rückruf'
 feld(mobil?(turm?'Zoom · Zurück':'Zoom · '+Math.round(len(d,d.start))+'/'+d.radius+' M'):hilfe,m,unten,gruen,w*.42)
 c.restore()
}
