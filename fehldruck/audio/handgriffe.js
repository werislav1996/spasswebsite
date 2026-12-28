// Kurze Nahgeräusche. Die Hüllkurven folgen der Handbewegung, keine
// Verschluss- oder Magazinaufnahme wird beim blossen Anschlagen ausgelöst.
export const wechselgruppe=id=>['pistol','compact','revolver','eagle','taser'].includes(id)?0:
 ['mp','mp5','uzi','bar','nail'].includes(id)?1:
 ['m82','lmg','flamer','rocket','quad','gatling','gl','sechser','shield'].includes(id)?3:2

// Grundton, Gehäuseresonanz, Dämpfung, zweiter Kontakt der Bodenplatte.
const fall={
 kompakt:[432,1840,39,.026],blech:[257,1180,23,.042],
 kunststoff:[316,865,58,.033],schwer:[139,785,29,.055],trommel:[104,544,21,.076]
}
export function fallklang({id,drum}){
 if(drum||['lewis','dp27','six12','rpd'].includes(id))return 'trommel'
 if(['xm25','s18','m82','rocket','aa12','rotation','m95','mg34','mag58','m1919'].includes(id))return 'schwer'
 if(['p90','g11','aug','g36c','famas','taser','vector','mp7','sg553','an94'].includes(id))return 'kunststoff'
 return ['pistol','compact','shield','b93','g18','eagle','mp9','fmg9','uzi','m1911','m92','p08','p210','vp9','mac10','vz61'].includes(id)?'kompakt':'blech'
}

export function handgriffe(ctx,clips){
 const hz=32000,tau=2*Math.PI
 let seed=1978
 const rauschen=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 function baue(name,dauer,fn){
  const b=ctx.createBuffer(1,Math.round(hz*dauer),hz),v=b.getChannelData(0)
  let tief=0,mitte=0
  for(let j=0;j<v.length;j++){
   const t=j/hz,n=rauschen()
   tief+=(n-tief)*.065;mitte+=(n-mitte)*.34
   v[j]=Math.tanh(fn(t,n,tief,mitte))*Math.min(1,j/25,(v.length-j)/160)
  }
  clips.set(name,b)
 }
 for(let i=0;i<4;i++){
  const f=1+i*.048,d=.162+i*.009
  // Erst verdichtet sich der Belag unter der Ferse, dann rollt der Ballen ab.
  for(const [art,gewicht,koerner] of [['snow',.19,.84],['earth',.33,.39],['asphalt',.5,.19]]){
   baue(art+'Step'+i,d+.065,(t,n,tief,mitte)=>{
    const last=Math.sin(Math.PI*Math.min(1,t/d))**2
    const tritt=Math.exp(-42*t)*Math.sin(tau*(122*f*t-226*t*t))
    const reiben=1+.36*Math.sin(361*t*f)+.31*Math.sin(587*t)
    return gewicht*(tritt+(tief*3+mitte)*Math.exp(-24*t))+
      koerner*last*reiben*(1.24*tief+.36*mitte+.054*n)
   })
  }
  const masse=[.72,.87,1,1.28][i],ton=[345,277,195,122][i]
  baue('riemen'+i,.149*masse,(t,n,tief,mitte)=>{
   const streich=Math.sin(Math.min(1,t/(.133*masse))*Math.PI)**2
   return streich*(mitte*.57+tief*1.32+n*.038)*(.75+.25*Math.cos(171*t))
  })
  baue('fassen'+i,.115*masse,(t,n,tief,mitte)=>{
   const u=Math.max(0,t-.021*masse)
   return Math.exp(-85*t)*(mitte*1.13+tief*2)+Math.exp(-39*u)*Math.sin(tau*ton*u)*.44+
     (i===1?.2*n*Math.exp(-220*u)*(u>0):0)+.11*Math.sin(tau*ton*2.81*t)*Math.exp(-75*t)
  })
  baue('anlage'+i,.145*masse,(t,n,tief,mitte)=>Math.exp(-33*t)*
    (.41*Math.sin(tau*ton*.63*t)+1.44*tief+.21*mitte)*masse)
 }
 const ping=(t,f,d)=>Math.sin(t*tau*f)*Math.exp(-d*t)
 baue('erfassung',.093,t=>.49*ping(t,1170,8)+.11*ping(t,2340,11))
 baue('raketenstart',.3,t=>.52*ping(t,1660,13)+(t>.12?.56*ping(t-.12,1870,12):0))
 baue('flares',.43,(t,n,tief,mitte)=>(n*.61+mitte*.46+tief)*Math.exp(-7*t))
 baue('flugtreffer',.36,(t,n,tief)=>Math.exp(-10*t)*(tief*3+n*.25+Math.sin(tau*(122*t-125*t*t))*.68))
 baue('bord_abpraller',.108,(t,n)=>.4*ping(t,2861,38)+n*.69*Math.exp(-67*t))
 baue('bord_treffer',.089,(t,n)=>.48*ping(t,911,42)+.24*ping(t,1362,28)+n*.43*Math.exp(-90*t))
 for(const [art,f] of [['geschuetz',612],['antrieb',476],['zerstoert',265]]){
  baue('bord_'+art,.278,(t,n,tief)=>.58*ping(t,812,36)+.55*(t>.055?ping(t-.055,f,13):0)+tief*Math.exp(-18*t))
 }
 const splitter=Array.from({length:12},(_,j)=>[.028+j*.021+rauschen()*.009,2700+1550*rauschen(),.23-j*.012])
 baue('nachklirren',.41,(t,n)=>{
  let a=0
  for(const [ab,f,v] of splitter)if(t>ab)a+=v*(ping(t-ab,f,33)+.68*ping(t-ab,f*1.34,42)+n*Math.exp(-158*(t-ab)))
  return a
 })
 // Kurzer Stoss, schwingende Wand und das spätere Aufsetzen der Kante.
 // Das Rasseln der Restpatronen hat einen eigenen, leisen Kanal.
 for(const [typ,[f,h,d,ab]] of Object.entries(fall)){
  for(let j=0;j<4;j++){
   const k=1+(j-1.5)*.026
   baue('fall_'+typ+j,.32,(t,n,tief,mitte)=>{
    const u=t-ab*k
    const schlag=z=>(n*.31+mitte*.87+2*tief)*Math.exp(-123*z)+
      .59*ping(z,f*k,d)+.32*ping(z,h*k,d*1.3)+.18*ping(z,h*1.73,d*2.4)
    return schlag(t)+(u>0?.47*schlag(u):0)
   })
  }
 }
 baue('fall_rest',.185,(t,n)=>{
  let r=0
  for(const ab of [.014,.036,.049,.083]){
   const u=t-ab
   if(u>0)r+=(.51*ping(u,2030+ab*5800,73)+n*.54*Math.exp(-185*u))*(1-6*ab)
  }
  return r
 })
}
