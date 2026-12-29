// Freistehende mobile Schalwände bleiben von tragenden Wänden getrennt.
// Seitlich an der Wand verankert. Das andere Ende hält den Hauptweg frei.
import {holzreste53} from './schnitt53.js'
const orte=new Map([
 [1,['Papierlager','Versand','Verbrauchsmaterial']],
 [2,['Wartung','Frachthangar','Geräteausgabe','Hangarwerkstatt']],
 [4,['Kostüm','Gartenhaus','Doppelgarage']],
 [5,['Mehllager','Seehangar','Alte Markthalle']],
 [8,['Filmarchiv','Wäscheausgabe','Schichtausgabe']],
 [9,['Skikeller','Pistenwerk','Skiverleih']],
 [3,['Reifendienst','Ersatzteillager','Servicehalle']],
 [6,['Tauwerk','Segelmacherei','Werkzeugraum']],
 [7,['Werkbude','Materiallager','Felsgang','Passwerkstatt']],
 [13,['Werkzeuglager','Kabelkammer','Wartungsraum']],
 [10,['Werkbucht','Druckvorstufe','Nordhalle']],
 [11,['Requisite','Malersaal','Fundus','Prüfstand']],
 [12,['Kulissen','Setzerei','Dachatelier','Presselounge']]
])
// Auch zwischen zwei weit auseinanderliegenden Wegpunkten freihalten.
function imWeg(m,x,y,z){
 return m.ways.some(({a,b,kind})=>{
  if(['air','water','cable'].includes(kind))return false
  const u=b.x-a.x,v=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
  return Math.abs(y-a.y-(b.y-a.y)*t)<1.8&&Math.hypot(x-a.x-u*t,z-a.z-v*t)<1.59
 })
}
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
   if(imWeg(m,x,r.y,z)&&m.n!==4)continue
   if(m.solids.some(b=>Math.abs(b.y-y)<b.h/2+.98&&Math.abs(b.x-x)<b.w/2+.955&&Math.abs(b.z-z)<b.d/2+.54))continue
   if(!m.solids.some(b=>b.kind==='swall'&&Math.abs(b.x-(x+sx*1.16))<b.w/2+.15&&Math.abs(b.z-z)<b.d/2&&Math.abs(b.y-y)<b.h/2))continue
   if([...Object.values(m.nodes),...m.posts,...m.points,...m.auslagen,m.start].some(p=>p&&Math.abs((p.y||0)-r.y)<2&&Math.abs(x-p.x)<1.5&&Math.abs(z-p.z)<1))continue
   teile.push({x,y,z,w:2.08,h:2.06,d:.105,kind:'planke142',mat:'wood',raum142:name,
    planke142:teile.length,damageId:'holz142/'+teile.length,penetrable:true})
   break
  }
 }
 // Zuletzt ergänzen, damit frühere IDs und beschädigte Wände in alten
 // Spielständen unverändert bleiben. Unter dem Fenster steht eine Kommode.
 for(const planke of teile.slice()){
  const r=m.rooms.find(r=>r.name===planke.raum142),y=r.y+.525
  for(const sx of [-1,1]){
   const x=r.x+sx*(r.w/2-1.32),z=r.z+Math.sign(r.z-planke.z)*(r.d/2-.56)
   if(imWeg(m,x,r.y,z)&&m.n!==4)continue
   if([...m.solids,...teile].some(b=>Math.abs(b.y-y)<b.h/2+.48&&Math.abs(b.x-x)<b.w/2+1.12&&Math.abs(b.z-z)<b.d/2+.44))continue
   if([...Object.values(m.nodes),...m.posts,...m.points,...m.auslagen,m.start].some(p=>p&&Math.abs((p.y||0)-r.y)<2&&Math.abs(x-p.x)<1.85&&Math.abs(z-p.z)<1.38))continue
   teile.push({x,y,z,w:1.72,h:1.05,d:.56,kind:'planke142',schrank53:true,mat:'wood',raum142:r.name,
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
  const rest=holzreste53(s,b)
  if(!rest)continue
  if(rest.innen){
   for(const q of rest.innen)put(bits,q.x,q.y,q.z,q.w-.003,q.h-.003,q.d,[0xa6784b,0xb48351,0x996445,0x8f6542][q.ort53%4])
   continue
  }
  if(b.schrank53){
   put(bits,b.x,b.y,b.z,b.w,b.h,b.d,0x603f28)
   put(bits,b.x,b.y+.51,b.z,b.w+.038,.044,b.d+.042,0xc29759)
   for(const i of [-1,1])for(const j of [-1,0,1])for(const k of [-1,1]){
    put(bits,b.x+.422*i,b.y+.315*j,b.z+k*.29,.812,.297,.03,j?0x93623c:0x986741)
    put(bits,b.x+.422*i,b.y+.044+.315*j,b.z+k*.32,.162,.037,.04,0x42332a)
   }
   continue
  }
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
