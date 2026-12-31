import {trackLevel} from './langenthal.js'
import {embedded} from './bahnuebergaenge.js'
import {bettanteil,oberkante} from './gleisplan.js'

// Die Vermessung liefert die Gleisachsen. Die Innenausrüstung der
// Weichen ist daraus konstruiert, einschliesslich der Antriebsseite.
// Alle Höhen relativ zum selben Schienenkopf wie in ways.js.
const stahl=0x8c8c83,blank=0xc5c4b9,guss=0x3c3936,rost=0x674837
function weiche({kit,ground,basis,height},plan,w){
 const {stamm,ast,dir,seite,anfang,kreuz}=w
 function kopf(x,z){
   const h=trackLevel(basis??height,x,z)+.146-embedded(x,z)*.132
   return h+(oberkante-h)*bettanteil(x,z)
 }
 // Parallele im gleichen Ost-Schnitt wie die Achse, auch im Bogen.
 function punkt(g,x,d){
   const a=g.bei(x),z=a.z+d/a.dx
   return {x,y:kopf(x,z),z}
 }
 function profil(a,b,breite,tiefe,farbe,oben=0){
   const u=b.x-a.x,v=b.z-a.z,h=b.y-a.y,L=Math.hypot(u,v)
   kit.box((a.x+b.x)/2,(a.y+b.y-tiefe)/2+oben,(a.z+b.z)/2,
     Math.hypot(L,h)+.004,tiefe,breite,farbe,0,0,-Math.atan2(v,u),Math.atan2(h,L))
 }

 // Das Schienenpaar am Zweig verjüngt sich bereits im Gleisbauer.
 // Geschliffene Spitzen, Gleitplatten und Verschlussgestänge ergänzen.
 const zunge=punkt(stamm,anfang,0)
 for(const s of [-1,1]){
   const d=.755*s*seite
   const spitze=t=>punkt(s<0?ast:stamm,anfang+t*dir,d)
   const start=punkt(s<0?stamm:ast,anfang-.57*dir,d)
   profil(start,spitze(.31),.026,.053,blank,.004)
   profil(spitze(.31),spitze(1.21),.041,.053,blank,.004)
   profil(spitze(1.21),spitze(2.35),.053,.053,stahl,.004)
   for(const t of [.05,.69,1.33,1.97,2.61]){
     const x=anfang+t*dir
     profil(punkt(stamm,x,d-.122*seite),punkt(ast,x,d+.122*seite),.199,.069,guss,-.059)
   }
 }

 // Die inneren Schienenköpfe liegen je 755 mm von ihrer Achse.
 // Schnitt der beiden versetzten Tangenten an der Herzstückspitze.
 const a=stamm.bei(kreuz),b=ast.bei(kreuz)
 const xi=kreuz+(b.z-a.z-.755*seite*(1/a.dx+1/b.dx))/(a.dz/a.dx-b.dz/b.dx)
 const herz=punkt(stamm,xi,.755*seite),radlenker=[]
 const weite=Math.min(1.76,.136/Math.abs(a.dz/a.dx-b.dz/b.dx))
 for(const [g,s] of [[stamm,seite],[ast,-seite]]){
   const p=(t,d)=>punkt(g,xi+t*dir,d*s)
   // Radlenker an der Aussenschiene mit nach innen aufgeweiteten Enden.
   radlenker.push(p(0,-.635))
   for(const j of [-1,1]){
     const e=p(1.61*j,-.635)
     profil(p(0,-.635),e,.068,.099,guss,.008)
     profil(e,p(2.09*j,-.508),.068,.099,guss,.008)
     for(const v of [.48,1.38])profil(p(v*j,-.81),p(v*j,-.543),.143,.054,rost,-.061)
   }
   // Flügelschienen laufen vom Knick an der Kehle an der Spitze vorbei.
   const knick=p(-weite,.635),ende=p(weite*.83,.635)
   profil(p(-weite-.48,.498),knick,.061,.098,rost)
   profil(knick,p(0,.635),.061,.098,stahl,.003)
   profil(p(0,.635),ende,.061,.098,stahl,.003)
   profil(ende,p(weite*.83+.4,.52),.061,.098,rost)
   profil(herz,p(weite*.49,.755),.039,.072,blank,.007)
   profil(p(weite*.49,.755),p(weite,.755),.076,.072,stahl,.004)
 }
 for(const t of [-weite*.7,0,weite*.7]){
   const x=xi+t*dir
   profil(punkt(stamm,x,.517*seite),punkt(ast,x,-.517*seite),.26,.088,guss,-.064)
 }

 // Bei verschachtelten Weichen liegt der Stellkasten neben dem
 // äussersten Strang. Nachbargleise und hohe Bankette freihalten.
 const m=stamm.bei(anfang+dir*.69)
 function ort(t,d){
   const x=m.x+t*m.dx-d*m.dz,z=m.z+t*m.dz+d*m.dx
   return {x,y:kopf(x,z),z}
 }
 function platz(s){
   const p=ort(0,1.565*s)
   let frei=1.38
   for(const g of plan.achsen){
     const q=g.bei(p.x)
     if(q)frei=Math.min(frei,Math.abs(p.z-q.z)*q.dx)
   }
   return frei-Math.abs(p.y-zunge.y)-(ground.occupied(p.x,p.z,.53)?2:0)
 }
 const s=platz(-1)>platz(1)?-1:1
 const antrieb=ort(0,1.565*s)
 const box=(t,h,w,l,r,c)=>{
   const {x,z}=ort(t,1.565*s)
   kit.box(x,antrieb.y+h,z,w,l,r,c,0,0,m.yaw)
 }
 box(0,-.139,1.095,.162,.548,guss)
 box(0,.021,.919,.164,.447,0x5a655f)
 box(0,.108,.959,.041,.486,0x9ba498)
 box(.298,.139,.206,.031,.463,0x596761)
 box(-.224,.136,.264,.017,.136,0xe5b63d)
 for(const t of [-.249,.249]){
   const q=ort(t,1.565*s)
   ground.post(q.x,q.z,.302)
   profil(ort(t,-.77*s),ort(t,1.41*s),.063,.053,stahl,-.045)
   profil(ort(t,.962*s),ort(t,1.394*s),.113,.091,guss,-.02)
 }
 const kabel=[ort(-.44,1.62*s),ort(-.774,1.76*s),ort(-1.27,1.685*s),ort(-1.61,1.59*s)]
 for(let i=1;i<kabel.length;i++)profil(kabel[i-1],kabel[i],.054,.053,0x222226,-.077)
 box(-1.675,-.106,.334,.164,.278,0x6d6b61)
 const v=ort(-4.3*dir,2.22*s)
 const kamera={x:v.x,z:v.z,yaw:Math.atan2(m.x-v.x,v.z-m.z),pitch:-.292}
 return {zunge,herz,antrieb,radlenker,kamera}
}

export function weichenbau(model,plan){
 return plan.weichen.map(w=>weiche(model,plan,w))
}
