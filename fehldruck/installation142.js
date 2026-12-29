// Verankerung an einer konkreten Wandfläche (X, Boden, Z, Blickrichtung
// der Wand). Die Aufputzteile ändern die Durchgangsbreite der Räume nicht.
import {karte} from './swiss-karte.js'
const plaene={
 // Raum mit eigenem Stromkreis, Verteiler mit Lampe, Steigrohr, Löscher
 1:['Drucksaal',[204.575,4,241.92,'W'],[198.425,4,194.82,'E'],[179.25,4,253.425,'S']],
 2:['Sortierband',[36.175,0,1.337,'E'],[38.325,0,14.738,'W'],[274.41,0,174.075,'N']],
 3:['Servicehalle',[2815.575,0,31.62,'W'],[2913.575,0,47.12,'W'],[2870.075,0,24.12,'W']],
 6:['Werftpumpen',[2888.425,0,45.13,'E'],[2875.575,0,58.98,'W'],[2893.97,0,32.525,'S']],
 4:['Regie',[12.895,12,11.925,'S'],[15.075,4,6.61,'W'],[5.575,12,10.53,'W']],
 5:['Alte Markthalle',[-33.69,4,-172.425,'N'],[-27.925,4,-184.41,'W'],[83.45,4,27.925,'S']],
 7:['Strassengalerie',[-188.73,12,-104.925,'N'],[-209.425,12,-99.42,'W'],[.075,28.45,16.688,'W']],
 8:['Maschinensaal',[18.68,0,9.575,'N'],[-1.04,0,21.925,'S'],[36.96,0,31.925,'S']],
 9:['Talstation',[-48.94,0,23.925,'S'],[-56.925,0,10.58,'W'],[405.925,136,-20.69,'E']],
 10:['Westhangar',[-147.73,0,-3.575,'S'],[-51.075,0,-31.83,'E'],[-101.575,0,-35.93,'E']],
 11:['Prüfstand',[58.58,6,14.925,'S'],[18.075,6,36.68,'W'],[1251.575,6,-5.75,'W']],
 12:['Schaltraum',[58.39,12,59.425,'S'],[-219.425,12,76.58,'W'],[12.075,12,25.782,'W']],
 13:['Kabelkammer',[8.44,26,32.075,'N'],[-19.66,18,62.925,'S'],[-.63,36,3.4,'S']]
}
const cache=new WeakMap()
function teil(art,[x,y,z,seite],hoehe,breite,h,tiefe){
 const nx=seite==='W'?1:seite==='E'?-1:0,nz=seite==='N'?1:seite==='S'?-1:0
 const wandabstand=tiefe/2+.003
 return {kind:'installation142',id:'Wand · '+art,art,mat:art==='licht'?'glass':'metal',
  x:x+nx*wandabstand,y:y+hoehe,z:z+nz*wandabstand,w:nx?tiefe:breite,h,d:nx?breite:tiefe,
  nx,nz,wandabstand,nurStrahl:true}
}
export function installation142(m){
 if(!cache.has(m)){
  const plan=plaene[m.n]
  const teile=[]
  if(plan){
   const [raum,anschluss,rohr,loescher]=plan
   const lampe=teil('licht',anschluss,2.44,1.05,.22,.15)
   lampe.raum=m.rooms.find(r=>r.name===raum)
   teile.push(teil('strom',anschluss,1.46,.52,.68,.19),lampe,
    teil('wasser',rohr,1.33,.21,2.64,.22),teil('loescher',loescher,1.04,.29,.78,.28))
  }
  cache.set(m,teile)
 }
 return cache.get(m)
}
const teile=s=>installation142(karte(s.op))
const defekt=(s,art)=>s.installation142?.[art]!=null
export const stromlos142=s=>defekt(s,'strom')||defekt(s,'licht')
export function bestandAnlagen142(s){
 const q=s.installation142
 if(q===undefined)return true
 if(!s.sw||!q||typeof q!=='object'||Array.isArray(q))return false
 const keys=Object.keys(q),a=teile(s)
 return keys.length>0&&keys.length<=a.length&&keys.every(k=>a.some(b=>b.art===k)&&Number.isFinite(q[k])&&q[k]>=0&&q[k]<=s.t+.0001)
}
// Dieselbe räumliche Grenze für den Shader und die Erkennung des Spielers.
// Ausserhalb des Raums geht kein Stromkreis durch eine Trennwand hindurch.
export function lichtverlust142(s,p){
 if(!s.sw||!stromlos142(s))return 0
 const lampe=teile(s)[1],r=lampe?.raum
 if(!r||Math.abs(r.x-p.x)>r.w/2||Math.abs(r.z-p.z)>r.d/2||p.y<r.y||p.y>r.y+r.h)return 0
 return Math.max(0,Math.min(1,(9-Math.hypot(p.x-lampe.x,p.y-lampe.y,p.z-lampe.z))/6))
}
function punkt(b,abstand,h=0,seite=0){
 return {x:b.x+abstand*b.nx+seite*b.nz,y:b.y+h,z:b.z+abstand*b.nz-seite*b.nx}
}
export function anlagentreffer142(s,b,a,emit,loeschen){
 if(defekt(s,b.art)||a.id==='taser'||a.load==='decoy'||!a.damage)return
 const q=s.installation142??={}
 q[b.art]=s.t
 const wasser=b.art==='wasser',nass=wasser||b.art==='loescher'
 const pos=punkt(b,b.wandabstand+.06)
 emit({type:'impact',pos,mat:b.mat,force:nass?16:23})
 emit({type:'sound',name:nass?'hiss':b.mat,pos})
 if(nass)loeschen(s,pos,wasser?3.6:4.1,emit)
}
export function wasserlauf142(s,loeschen){
 const zeit=s.installation142?.wasser
 if(zeit==null||s.t-zeit>4.2||!s.fireZones?.length&&!s.enemies.some(e=>e.burn))return
 const b=teile(s).find(q=>q.art==='wasser')
 loeschen(s,punkt(b,b.wandabstand+.06),3.6)
}
export function anlagenBild142(s,{put,bits,line,blob,glows},reduziert=false){
 const grau=0x46545d,dunkel=0x222930,stahl=0x9aa7a7,rot=0xc34032,orange=0xffb339
 for(const b of teile(s)){
  if(Math.hypot(b.x-s.p.x,b.y-s.p.y,b.z-s.p.z)>82)continue
  const kaputt=defekt(s,b.art),alter=kaputt?s.t-s.installation142[b.art]:Infinity
  const vorn=b.wandabstand
  const kasten=(ab,h,u,w,hoehe,d,c)=>{
   const p=punkt(b,ab,h,u)
   put(bits,p.x,p.y,p.z,b.nx?d:w,hoehe,b.nx?w:d,c)
  }
  if(b.art==='strom'){
   kasten(0,0,0,.52,.68,.19,grau)
   kasten(.097,0,0,.46,.59,.022,kaputt?dunkel:stahl)
   for(const u of [-.135,0,.135])kasten(.116,.14,u,.082,.11,.028,kaputt?dunkel:0x284346)
   kasten(.122,-.051,0,.29,.1,.016,kaputt?grau:orange)
   for(let i=-1;i<=1;i++)kasten(.128,-.051,.078*i,.026,.084,.009,dunkel)
   kasten(.119,-.2,.14,.047,.037,.022,kaputt?dunkel:0x8bffc1)
   line(punkt(b,0,.328),punkt(b,0,.91),.044,grau)
  }else if(b.art==='licht'){
   const aus=stromlos142(s)
   kasten(0,0,0,1.05,.22,.14,dunkel)
   if(!kaputt)kasten(.066,0,0,.94,.142,.06,aus?grau:0xffedb2)
   for(const u of [-.41,0,.41])kasten(.102,0,u,.026,.17,.033,stahl)
   if(!aus){
    const p=punkt(b,.135)
    put(glows,p.x,p.y,p.z,b.nx?.36:1.14,.37,b.nx?1.14:.36,0xffd383)
   }
  }else if(b.art==='wasser'){
   line(punkt(b,0,-1.32),punkt(b,0,1.32),.162,0x457795)
   for(const h of [-1.19,-.26,.26,1.19])kasten(0,h,0,.222,.077,.21,stahl)
   line(punkt(b,0),punkt(b,.17),.105,grau)
   if(!kaputt){
    const p=punkt(b,.181)
    put(blob,p.x,p.y,p.z,.177,.177,.177,rot)
    kasten(.19,0,0,.256,.053,.06,dunkel)
   }
  }else{
   kasten(-.095,.033,0,.28,.72,.1,dunkel)
   line(punkt(b,.018,-.38),punkt(b,.018,.227),.229,kaputt?grau:rot)
   line(punkt(b,.018,-.071),punkt(b,.018,.038),.235,kaputt?dunkel:0xf4e4bc)
   kasten(.023,.291,0,.092,.14,.11,stahl)
   kasten(.028,.36,.029,.225,.049,.07,dunkel)
   line(punkt(b,.04,.273),punkt(b,.037,.21,-.16),.034,dunkel)
   line(punkt(b,.037,.21,-.16),punkt(b,.037,-.15,-.155),.034,dunkel)
  }
  if(reduziert||!kaputt)continue
  const wasser=b.art==='wasser',nass=wasser||b.art==='loescher'
  if(alter>(wasser?4.2:nass?1.13:.38))continue
  for(let i=0;i<(nass?19:6);i++){
   const u=(alter*(wasser?1.38:1.83)+i*.39)%1
   if(u>alter*3.9)continue
   const v=2.4*i+alter*.89
   const p=punkt(b,vorn+.12+u*(nass?2.55:1.1),u*(.54*Math.sin(v)-u),u*1.19*Math.cos(v))
   if(nass){
    const r=(wasser?.069:.29)*(.7+u)
    put(blob,p.x,p.y,p.z,r,r*.79,r,wasser?0x9adef8:0xc8d7db)
   }else line(p,{...p,y:p.y+.067},.023,orange)
  }
 }
}
