// Die Werkspur hält die mittlere Gasse frei. Jede Sperre besitzt genau
// einen Körper für Standprobe, Geschoss, Modell und gespeicherten Bruch.
const teile=[
 ['Sperre',160,32,4],['Zaun',187,12,5],['Mauer',350,-34,4],
 ['Sperre',498,-31,4],['Zaun',341,204,5],['Wagen',383,176,4.6],
 ['Mauer',559,-240,4],['Sperre',844,-243,4],['Wagen',893,-244,4.6],
 ['Mauer',840,126,4],['Zaun',998,111,5],['Sperre',1166,4,4]
]
const masse={Sperre:[.72,1.12,'wood'],Zaun:[.22,1.54,'wood'],Mauer:[.51,1.23,'concrete'],Wagen:[1.93,1.72,'metal']}
export function werkSperren(m,solid){
 m.sperren=[]
 for(const [art,x,z,d] of teile){
  const [w,h,mat]=masse[art],damageId='werk-'+x
  solid('sbau',x,6+h/2,z,w,h,d,mat,{id:art+' · Werkhof',werkTeil:art,damageId,bau:true,modell:true})
  const b=m.solids.at(-1)
  m.sperren.push(b);m.breakables.push(b)
 }
}
export function durchbruch(s,b,emit){
 if(!s.sw.werk||s.damage[b.damageId])return
 s.damage[b.damageId]={at:s.t,from:1,level:1}
 const pos={x:b.x,y:b.y,z:b.z}
 emit({type:'impact',mat:b.mat,pos,force:10})
 emit({type:'sound',name:b.mat==='wood'?'furnitureBreak':'metal',pos})
 if(b.werkTeil==='Wagen'){
  emit({type:'boom',pos,klasse:2,ball:1.86,mat:'metal'})
  emit({type:'sound',name:'explode',pos})
 }
}
export function sperrenBild(k,b,bewegt){
 const {x,z,w,d,h,werkTeil:art}=b,holz=0xa87a4d,rost=0x8a402c,schwarz=0x202526
 const auf=k.begin(),{box,cyl}=k
 auf.position.set(x,6,z)
 // Reflektoren begrenzen die tatsächliche Bruchkante und verschwinden
 // zusammen mit der Sperre. Beide Anfahrtrichtungen bleiben ablesbar.
 for(const j of [-1,1])for(const r of [-1,1]){
  const X=j*(art==='Wagen'?.916:art==='Sperre'?.121:w/2+.011)
  const Z=r*(d/2-(art==='Zaun'?.08:.13)),Y=art==='Wagen'?.95:art==='Sperre'?1.06:h-.18
  for(let i=0;i<3;i++)box(X,Y-i*.08,Z,.033,.08,art==='Zaun'?.138:.224,i%2?schwarz:0xffd366,11)
 }
 if(art==='Mauer'){
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)
   box(0,.205+j*.41,(i-1.5)*d/4,w,.401,d/4-.014,(i+j)%2?0x837c6e:0x938c81,17)
  box(0,h-.085,0,w+.04,.17,d,0xb5b0a4,17)
 }else if(art==='Zaun'){
  for(const i of [-1,1]){
   box(0,h/2,i*(d/2-.07),.2,h,.14,holz,6)
   box(-.034,.8+i*.37,0,.11,.139,d,0x725338,6)
  }
  for(let j=0;j<18;j++)box(.058,.75,(j-8.5)*d/18,.085,1.43,.21,j%2?holz:0x95714f,6)
 }else if(art==='Sperre'){
  for(const i of [-1,1]){
   box(0,.084,i*1.5,w,.16,.21,schwarz)
   box(0,.54,i*1.5,.18,1.07,.155,holz,6)
  }
  for(const y of [.48,.99])for(let j=0;j<8;j++)
   box(0,y,(j-3.5)*d/8,.22,.254,d/8,j%2?0xc83428:0xf4eacb,6)
 }else{
  box(0,.714,0,1.81,.743,4.54,rost,6)
  box(0,1.307,.36,1.66,.711,2.51,0x25383c,6)
  box(0,1.653,.36,1.73,.125,2.6,rost,6)
  for(const seite of [-1,1]){
   for(const Z of [-.874,.34,1.57])box(seite*.82,1.32,Z,.072,.62,.124,rost,6)
   for(const Z of [-1.48,1.48]){
    cyl(seite*.876,.389,Z,.767,.183,.767,schwarz,6,0,0,Math.PI/2)
    cyl(seite*.959,.389,Z,.417,.069,.417,0x868e8e,6,0,0,Math.PI/2)
   }
   box(.58*seite,.81,-2.28,.42,.17,.067,0xf7d68b)
   box(.66*seite,.81,2.28,.31,.198,.067,0xb51d16)
   box(0,.45,2.29*seite,1.82,.17,.11,schwarz)
  }
 }
 k.end()
 const bruch=k.begin()
 bruch.position.set(x,6,z)
 const farbe=art==='Wagen'?0x44322c:art==='Mauer'?0x736e64:holz
 for(let j=0;j<13;j++)box(Math.sin(j*3.7)*.49,.066,(j-6)*d/13,.28,.12,.35, j%3?farbe:schwarz,6,.12,2*j,.06)
 if(art==='Wagen')box(0,.09,0,1.93,.17,3.94,schwarz,6)
 k.end()
 bewegt.push(s=>{
  const schaden=s.damage?.[b.damageId]
  auf.visible=!!s.sw.werk&&!schaden
  bruch.visible=!!s.sw.werk&&!!schaden
  if(bruch.visible){
   const u=Math.min(1,Math.max(0,(s.t-schaden.at)*2.8))
   bruch.position.y=6+1.7*u*(1-u)
   bruch.scale.set(1+u*.36,1,1+u*.21)
  }
 })
}
