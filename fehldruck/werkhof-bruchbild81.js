import {glasbild} from './swiss-glas.js'
import {werkhof} from './werkhof-plan.js'

// Je eine Charge für die Scheiben und das Holz, unabhängig von der Anzahl
// der Bretter. Der Grundriss bleibt auch nach einem Neustart unverändert.
export function bruchbild(k){
 const bewegt=[],scheiben=werkhof.bruch.filter(b=>b.kind==='sglass')
 glasbild(k,{solids:[],glasteile:[],scheiben},bewegt)
 const gruppe=k.begin(),bereiche=[]
 gruppe.name='Werkhof · Tore, Zäune und Transportkisten'
 let anzahl=0
 for(const b of werkhof.bruch)if(b.hofHolz){
  const {x,z,w,d,h,art}=b,quer=w>d,breite=Math.max(w,d),tiefe=Math.min(w,d)
  const tuer=art==='holztuer',kiste=art==='kiste',beginn=anzahl
  const farbe=tuer?0x38736d:kiste?0xbe915b:0x946147
  function latte(u,y,v,l,a,t,c,neigung=0){
   k.box(x+(quer?u:v),y,z+(quer?v:u),quer?l:t,a,quer?t:l,c,6,quer?0:-neigung,0,quer?neigung:0)
   anzahl++
  }
  const n=Math.ceil(breite/(tuer?.29:.21)),abstand=breite/n
  latte(0,h/2,0,breite-.025,h-.025,tiefe-.04,0x49372b)
  for(const seite of [-1,1]){
   const v=seite*tiefe/2
   for(let i=0;i<n;i++)
    latte((i-(n-1)/2)*abstand,h/2,v,abstand-.012,h-.034,.043,i%3?farbe:farbe-0x090909)
   for(const a of [.14,.86])latte(0,h*a,v*1.01+seite*.046,breite-.02,.13,.069,tuer?0x243841:0x71452c)
   const span=breite-.25,steig=h*.65
   latte(0,h*.5,v+seite*.052,Math.hypot(span,steig),.115,.068,tuer?0x30554f:0x986839,Math.atan2(steig,span))
   // Gelbe Doppelschrägen markieren alle durchbrechbaren Holzflächen.
   const links=-breite*.5+.35
   for(const a of [-.09,.09])latte(links+a,h*.77,seite*(tiefe*.5+.099),.09,.24,.018,0xffbc41,.45)
   if(tuer){
    const griff=b.damageId.endsWith('rechts')?-1:1
    latte(griff*(breite/2-.22),1.24,v+seite*.085,.11,.42,.088,0xe7af3e)
   }
   if(kiste)latte(-.48,.82,v+seite*.09,.35,.25,.018,0xeee7ca)
  }
  const riss=anzahl
  for(const seite of [-1,1])for(let j=0;j<3;j++)
   latte(-.22+j*.18,h*.5+.12*j,seite*(tiefe/2+.102),.31,.041,.013,0x30251e,j%2?-.21:1.1)
  bereiche.push({id:b.damageId,beginn,riss,ende:anzahl,zustand:-1})
 }
 k.end()
 let original
 return s=>{
  for(const update of bewegt)update(s)
  const mesh=gruppe.children[0]
  if(!mesh?.instanceMatrix)return
  const daten=mesh.instanceMatrix.array
  original??=daten.slice()
  let neu=false
  for(const r of bereiche){
   const q=s.damage[r.id],zustand=q?.level?2:q?1:0
   if(zustand===r.zustand)continue
   const ende=zustand===2?r.beginn:zustand===1?r.ende:r.riss
   daten.set(original.subarray(r.beginn*16,ende*16),r.beginn*16)
   for(let i=ende;i<r.ende;i++)daten.fill(0,i*16,i*16+12)
   r.zustand=zustand;neu=true
  }
  if(neu)mesh.instanceMatrix.needsUpdate=true
 }
}
