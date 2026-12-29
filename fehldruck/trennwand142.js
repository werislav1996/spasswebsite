// Freistehende mobile Schalwände bleiben von tragenden Wänden getrennt.
// Seitlich an der Wand verankert. Das andere Ende hält den Hauptweg frei.
const orte=new Map([
 [1,['Papierlager','Versand','Verbrauchsmaterial']],
 [2,['Wartung','Frachthangar','Geräteausgabe','Hangarwerkstatt']],
 [4,['Kostüm','Gartenhaus','Doppelgarage']],
 [5,['Mehllager','Seehangar','Alte Markthalle']],
 [8,['Filmarchiv','Wäscheausgabe','Schichtausgabe']],
 [9,['Skikeller','Pistenwerk','Skiverleih']],
 [11,['Lager','Magazin','Prüfhalle','Werkzeuglager']],
 [12,['Requisite','Material','Archiv','Lager']]
])
const plaene=new WeakMap()
export function trennwaende142(m){
 if(plaene.has(m))return plaene.get(m)
 const teile=[]
 for(const name of orte.get(m.n)||[]){
  const r=m.rooms.find(r=>r.inside&&r.name===name&&r.d>5&&r.w>5&&!r.entry)
  if(!r)continue
  // In Randfeldern weder Durchgänge noch Möbel, Startpunkte, Wege oder
  // eine Waffenablage überbauen. Ein ganzes freies Ende bleibt begehbar.
  for(const [sx,sz] of [[1,-1],[-1,1],[1,1],[-1,-1]]){
   const x=r.x+sx*(r.w/2-1.19),z=r.z+sz*(r.d/2-1.94),y=r.y+1.03
   if(m.solids.some(b=>Math.abs(b.y-y)<b.h/2+.98&&Math.abs(b.x-x)<b.w/2+.955&&Math.abs(b.z-z)<b.d/2+.54))continue
   if(!m.solids.some(b=>b.kind==='swall'&&Math.abs(b.x-(x+sx*1.16))<b.w/2+.15&&Math.abs(b.z-z)<b.d/2&&Math.abs(b.y-y)<b.h/2))continue
   if([...Object.values(m.nodes),...m.posts,...m.points,...m.auslagen,m.start].some(p=>p&&Math.abs((p.y||0)-r.y)<2&&Math.abs(x-p.x)<1.5&&Math.abs(z-p.z)<1))continue
   teile.push({x,y,z,w:2.08,h:2.06,d:.105,kind:'planke142',mat:'wood',raum142:name,
    planke142:teile.length,damageId:'holz142/'+teile.length,penetrable:true})
   break
  }
 }
 plaene.set(m,teile)
 return teile
}
export function bruch142(s,b,at,a,emit){
 const lager=s.holz142??={},id=b.planke142,alt=lager[id]||0
 if(alt>=120)return
 const hart=a.staerke>=2||a.load==='explosive'||['rocket','javelin','gl','saw'].includes(a.id)
 lager[id]=Math.min(120,alt+(hart?120:Math.max(8,Math.round(a.damage||18))))
 emit({type:'impact',mat:'wood',force:hart?8:4,pos:at})
 if(lager[id]<120)return
 emit({type:'sound',name:'wood',pos:at})
 const teile=s.spaene142??=[]
 if(teile.length>=4)teile.shift()
 teile.push({x:b.x,y:b.y,z:b.z,start:s.t,boden:b.y-b.h*.5,gross:true})
}
export function holzBild142(s,m,{put,bits}){
 for(const b of trennwaende142(m)){
  const schaden=s.holz142?.[b.planke142]||0
  if(schaden>=120||Math.abs(b.x-s.p.x)>58||Math.abs(b.z-s.p.z)>58)continue
  for(let j=0;j<10;j++){
   const x=b.x+(j-4.5)*.208
   put(bits,x,b.y,b.z,.205,b.h,b.d,[0xa6784b,0xb48351,0xa87752,0x8f6542][j%4])
  }
  for(const h of [-.79,.79])for(const i of [-1,1]){
   put(bits,b.x,b.y+h,b.z+i*.062,b.w,.11,.032,0x6f472f)
   for(const x of [-.85,.85])put(bits,b.x+x,b.y+h,b.z+i*.085,.034,.034,.014,0x394047)
  }
  if(schaden)for(const i of [-1,1])put(bits,b.x,b.y,b.z+i*.057,.018,schaden/94,.014,0x392615,0,0,.16)
 }
}
