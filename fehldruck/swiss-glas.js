// Die durchgehende Aussenhülle bleibt für stand() erhalten. Im Strahlindex
// stehen stattdessen die tatsächlich gezeichneten Felder und ihre Rahmen.
import {profilFeld} from './swiss-roehren.js'
const version=new WeakMap()
const glas=0x9cc9da,stahl=0x38454c
export function verglasen(m){
 const teile=m.glasteile=[],felder=m.scheiben=[]
 let nummer=0
 function add(q,id,farbe=glas){
  q.nurStrahl=true
  q.mat=id?'glass':'metal'
  if(id){
   q.kind='sglass'
   q.damageId=id
   q.farbe=farbe
   m.breakables.push(q)
   felder.push(q)
  }else q.kind='fensterrahmen'
  teile.push(q)
  return q
 }
 for(const b of m.solids)if(b.kind==='sglass'||b.tal&&b.mat==='glass'){
  // In Sonnrain gehören die drei festen Scheiben zum Talmodell. Die
  // bewegliche Missionsöffnung daneben bleibt in der Obhut des Zugablaufs.
  const id=(b.tal?'sonnrain-':'glas-')+nummer+++'-'
  // Der Galerieboden trägt Personen. Bern benutzt Verbundsicherheitsglas
  // an den Steigungen. Die beiden Schalter sind ausdrücklich Schutzglas.
  if(b.boden||/Schutzglas|^Treppenfenster /.test(b.id)){
   b.verstaerkt=true
   continue
  }
  b.fenster=true
  if(b.id==='Stegfenster')continue
  const {x,y,z,w,h,d}=b,L=Math.max(w,d),quer=w>=d
  const breit=b.zuerich==='hoffenster',villa=b.leibung,haus=!!b.zuerich
  const klassisch=!b.bau&&!haus,einzeln=b.meggenStiege||b.id==='Treppenwange'
  const n=Math.max(1,Math.ceil(L/(haus?1.21:villa?1.64:klassisch?2.12:einzeln?2.95:3.12)))
  const xs=breit?[-2.02,-1.21,1.21,2.02]:Array.from({length:n+1},(_,j)=>L*(j/n-.5))
  const ys=[-h/2,h/2]
  if(breit)ys.splice(1,0,1.03)
  if(haus&&z<15&&h>1.78&&y-h/2>.1)ys.splice(1,0,h*.245)
  if(villa&&h!==1.17&&L>3.8)ys.splice(1,0,h*.31)
  if(klassisch&&h>2)ys.splice(1,0,1-h/2)
  if(!klassisch&&!haus&&!villa&&h>4)for(let i=1;i<Math.ceil(h/3.6);i++)ys.splice(-1,0,h*(i/Math.ceil(h/3.6)-.5))
  const pfosten=einzeln?.029:villa?.056:.064
  const feld=(u,v,l,H,T,name)=>add({x:x+(quer?u:0),y:y+v,z:z+(quer?0:u),w:quer?l:T,h:H,d:quer?T:l},name,b.farbe|| (villa?0x84aec0:haus?0x789db6:glas))
  const leiste=(u,v,l,H)=>{
   const f=feld(u,v,l,H,Math.min(w,d)+.021)
   if(!villa&&!haus)f.zeichnen=true
  }
  // Der feste Sockel bleibt auch nach Glasbruch sichtbar und fängt tiefe Schüsse ab.
  if(b.schaufenster){
   leiste(0,-h/2+.32,L,.64)
   ys[0]+=.64
  }
  for(const a of xs)leiste(a,0,pfosten,h)
  for(const a of ys)leiste(0,a,L,.074)
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
   const l=xs[i]-xs[i-1]-pfosten,H=ys[j]-ys[j-1]-.074
   if(l<=0||H<=0)continue
   const scheibe=feld((xs[i-1]+xs[i])/2,(ys[j-1]+ys[j])/2,l,H,Math.min(.041,w,d),id+i+'-'+j)
   if(b.schaufenster)scheibe.schaufenster=b.schaufenster
  }
 }
 for(const [i,{a,x,z,L,s,von,bis}] of (m.stegScheiben||[]).entries()){
  const profil={a,x,z,L,y:0}
  const feld=(t,H,W,D,h,id)=>add(profilFeld(profil,s,t/L,H,W,D,h,'sglass'),id,0x9ec9d9)
  const l=bis-von,mitte=(von+bis)/2,n=Math.ceil(l/4.25)
  feld(mitte,.255,.127,l,.51)
  feld(mitte,1.07,.149,l,.082)
  feld(mitte,3.19,.18,l,.29)
  for(let j=0;j<=n;j++){
   feld(von+l*j/n,1.72,.11,.125,3.4)
   if(j===n)break
   for(const [k,u,v] of [[0,.51,1.029],[1,1.111,3.045]])
    feld(von+l*(j+.5)/n,(u+v)/2,.054,l/n-.125,v-u,'steg-'+i+'-'+j+'-'+k)
  }
 }
}
export function glasbruch(s,hit,emit){
 const {body:b,at:pos}=hit
 if(b?.kind!=='sglass'||!b.damageId||s.damage[b.damageId]?.level)return false
 s.damage[b.damageId]={at:s.t,level:1,from:1}
 version.set(s.damage,(version.get(s.damage)||0)+1)
 const normal=b.w>b.d?{x:0,y:0,z:Math.sign(pos.z-b.z)||1}:{x:Math.sign(pos.x-b.x)||1,y:0,z:0}
 emit({type:'damage',id:b.damageId,kind:'pane',level:1,pos,normal})
 emit({type:'impact',mat:'glass',kind:'sglass',pos,normal,force:5,damageId:b.damageId})
 emit({type:'sound',name:'glass',pos,detail:{scheibe:true}})
 if(b.schaufenster){
  // Das Sicherheitsglas zerfällt bis zur unteren Leiste des getroffenen Felds.
  // Die benachbarten Scheiben und die Zarge bleiben als Deckung erhalten.
  for(let i=0;i<4;i++){
   const u=(i-1.5)*.21
   emit({type:'impact',mat:'glass',kind:'sglass',normal,force:3,
    pos:{x:b.x+u*b.w,y:b.y+(i%2?.32:-.31)*b.h,z:b.z+u*b.d}})
  }
 }
 return true
}
export function glasbild(k,m,bewegt){
 for(const b of m.glasteile)if(b.zeichnen)k.box(b.x,b.y,b.z,b.w,b.h,b.d,stahl,6)
 // Gelbe, doppelte Verbundkante am Schutzglas sowie am Tragglas.
 for(const b of m.solids)if(b.verstaerkt&&!b.boden){
  const kante=b.w>b.d
  for(const dh of [.052,.121])k.box(b.x,b.y-b.h*.5+dh,b.z,b.w+(kante?0:.019),.033,b.d+(kante?.019:0),0xf4c04c,11)
 }
 if(!m.scheiben.length)return
 // Eine Instanzcharge für alle Scheiben. Nach Bruch oder Laden werden
 // die drei Achsen der betroffenen Instanzen ausgeblendet oder restauriert.
 const g=k.begin()
 g.name='Fensterfelder'
 for(const b of m.scheiben)k.box(...(b.form||[b.x,b.y,b.z,b.w,b.h,b.d]),b.farbe,8,0,b.winkel||0)
 k.end()
 let original,stand,letzteDaten
 bewegt.push(s=>{
  const mesh=g.children?.[0]
  if(!mesh?.instanceMatrix||!s.damage||letzteDaten===s.damage&&version.get(s.damage)===stand)return
  const daten=mesh.instanceMatrix.array
  original??=daten.slice()
  for(const [i,b] of m.scheiben.entries()){
   const j=i*16
   if(s.damage[b.damageId]?.level)daten.fill(0,j,j+12)
   else daten.set(original.subarray(j,j+12),j)
  }
  mesh.instanceMatrix.needsUpdate=true
  stand=version.get(s.damage)
  letzteDaten=s.damage
 })
}
