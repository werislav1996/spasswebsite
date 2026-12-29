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
 // Alle Metall- und Betonteile teilen denselben Instanzpuffer wie die
 // Bretter. Nur ein geänderter Zustand lädt die Matrizen neu hoch.
 for(const b of werkhof.bruch)if(b.hofBruch&&!b.neu83&&!b.neu84){
  const {x,z,w,d,h,art}=b,beginn=anzahl
  function teil(u,y,v,l,a,t,c,dreh=0,m=6){
   k.box(x+u,y,z+v,l,a,t,c,m,0,0,dreh);anzahl++
  }
  if(art==='mast'){
   teil(0,.54,0,w,1.08,d,0xf7ad3c)
   teil(0,h/2,0,.15,h,.15,0x6e8493)
   teil(0,h-.09,0,2.2,.16,.31,0x33444d)
   for(const a of [-1,1])teil(a*.81,h-.21,0,.73,.11,.3,0xffe3a6,0,12)
  }else if(art==='sperre'){
   teil(0,h/2,0,w,h,d,0x949da2,0,5)
   teil(0,.92,0,w+.02,.27,d+.02,0xb04330)
   for(const a of [-1,1])teil(a*w*.37,.92,0,.52,.28,d+.03,0xffcd63)
  }else{
   teil(0,1.6,0,w,3.2,d,0x385457)
   for(let i=-4;i<=4;i++)teil(0,1.6,i*.65,w+.07,2.45,.18,0x253440)
   for(const a of [-1,1]){
    teil(0,1.6,a*d/2,1.25,.8,.03,0xfec44c)
    for(let j=-1;j<=1;j++)teil(a*1.4,3.33,1.64*j,.4,.46,.4,0xf9eac9)
   }
  }
  const riss=anzahl
  for(const a of [-1,1])for(let j=-1;j<=1;j++)
   teil(w*j*.12,.58+j*.11,a*(d*.5+.027),w*.18,.05,.03,0x2a211d,j*.72)
  const schutt=anzahl
  if(art==='mast'){
   teil(0,.086,0,.13,.14,h,0x384048)
   teil(0,.077,3.4,2.15,.14,.3,0x303136)
  }else for(let j=0;j<10;j++)
   teil(w*(j/10-.45),.065,(j%3-1)*d*.46,.46,.16,.43,j%2?0x535359:0x393c43,Math.sin(j)*.29)
  bereiche.push({id:b.damageId,beginn,riss,schutt,ende:anzahl,zustand:-1})
 }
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
   const ende=zustand===2?r.beginn:zustand===1?r.schutt??r.ende:r.riss
   daten.set(original.subarray(r.beginn*16,ende*16),r.beginn*16)
   for(let i=ende;i<r.ende;i++)daten.fill(0,i*16,i*16+12)
   if(zustand===2&&r.schutt!=null)daten.set(original.subarray(r.schutt*16,r.ende*16),r.schutt*16)
   r.zustand=zustand;neu=true
  }
  if(neu)mesh.instanceMatrix.needsUpdate=true
 }
}
