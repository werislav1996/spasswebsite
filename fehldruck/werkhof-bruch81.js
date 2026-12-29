// Nur der Grundriss ist gemeinsam. Die Schäden gehören zur jeweiligen Partie.
// Ortsfeste IDs überleben eine andere Reihenfolge der Bauteile im Bauplan.
export function bruchbau(solids,teil){
 const teile=[]
 for(const b of solids)if(b.art==='glas'){
  Object.assign(b,{kind:'sglass',damageId:'hof-glas-'+b.x+'_'+b.z,farbe:0x92c4d5})
  teile.push(b)
 }
 for(const b of solids)if(b.neu83){
  Object.assign(b,{hofBruch:true,damageId:'hof-'+b.art+'-'+b.x+'_'+b.z+'_'+Math.round(100*b.y)})
  teile.push(b)
 }
 // Die vier Hofleuchten, zwei Schaltkästen und Betonriegel waren
 // schon vor dem Umbau Deckung. Alle Fahrgassen bleiben gleich breit.
 for(const b of solids){
  const {art,x,z}=b
  if(art==='sperre'||art==='mast'&&Math.abs(z)<30||art==='trafo'&&x===110&&(z===9||z===-31)){
   const feste=art==='mast'?150:art==='trafo'?260:320
   Object.assign(b,{hofBruch:true,feste,damageId:'hof-'+art+'-'+x+'_'+z})
   teile.push(b)
  }
 }
 function holz(art,id,x,z,w,d,h,feste){
  const b=teil(art,x,z,w,d,h,0,'wood')
  Object.assign(b,{kind:'hofHolz',hofHolz:true,feste,damageId:'hof-'+id})
  teile.push(b)
 }
 // Das Tor der Spedition lässt sich auch nur einseitig öffnen.
 holz('holztuer','spedition-links',-59.5,43,3,.19,2.8,120)
 holz('holztuer','spedition-rechts',-56.5,43,3,.19,2.8,120)
 teil('wand',-58,43,6,.4,2.2,2.8)
 holz('holztuer','lager',38,5.5,.19,3,2.8,120)
 // Die Zaunfelder schliessen die Lücken zwischen zwei Frachtreihen.
 holz('zaun','zaun-west',-51,-51,2,.16,1.84,55)
 for(let i=0;i<2;i++)holz('zaun','zaun-ost-'+i,44.5+3*i,-50,3,.16,1.84,55)
 for(const [x,z] of [[-25,-6],[31,8],[-50,-32],[46,-32],[-22,47],[33,25]])
  holz('kiste','kiste-'+x+'_'+z,x,z,2.1,1.25,1.38,85)
 return teile
}

// Kleine Treffer brechen zuerst die Bretter an. Für den endgültigen Bruch
// übernimmt impact() den gemeinsamen Auswurf, lose Bolzen und Treffermarken.
export function haeltBauteil(s,b,a){
 const bisher=s.damage[b.damageId]?.verschleiss||0
 const kraft=a.staerke>=2||a.id==='grenade'?b.feste:
  a.staerke===1?45:Math.max(1,Math.round(a.damage??(a.id==='bar'?65:28)))
 const verschleiss=bisher+(b.hofBruch&&a.staerke===2?125:kraft)
 if(verschleiss>=b.feste)return false
 s.damage[b.damageId]={level:0,at:s.t,from:1,verschleiss}
 return true
}
