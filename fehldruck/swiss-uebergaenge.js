// Erfasst werden nur automatisch geschnittene Durchgänge. Fest geplante
// Innenkerne, Tore, Rampen und Schiebetüren behalten ihren eigenen Ausbau.
const betreut=/^(Kellerflur|Café|Zeitungsverkauf|Abonnementsbüro|Geräteausgabe|Motorenprüfung|Schleusengang|Personalkontrolle|Pausenraum Crew|Werkzeugraum|Tauwerk|Segelmacherei|Packerei|Stationszimmer|Skikeller|Pausenraum|Requisite|Setzerei|Zeitungsbüro|Schaltraum|Presselounge|Maske)$/
export function durchlass(m,r,seite,mitte,breite,gegenueber){
 const quer='NS'.includes(seite),l=quer?r.w:r.d
 if(m.n===6&&r.name==='Flughalle'&&seite==='N')return 7.2
 // Am Kellerflur liegt das Blatt der Waschküche bereits in derselben Wand.
 if(gegenueber.door!=null&&Math.abs(Math.abs(quer?gegenueber.z-r.z:gegenueber.x-r.x)-(quer?r.d:r.w)*.5)<.01)return Math.min(l,Math.max(3.6,r.portal||0))
 const klein=!r.portal&&betreut.test(r.name)&&Math.abs(gegenueber.y-r.y)<.01
 // Breite am Wanddurchtritt abgleichen. Eine schräge Passage behält ihre
 // projizierte Breite. Die Schutzprofile sitzen ausserhalb dieses Lichtraums.
 const last=m.n===6||/Werk|Motor|Requisite/.test(r.name)
 const w=klein?Math.min(3.6,Math.max(last?3:2.22,breite)):Math.max(3.6,r.portal||0)
 const h=klein?Math.min(last?3.27:2.69,r.h-.2):r.h
 if(klein&&Math.abs(mitte-(quer?r.x:r.z))+w/2+.15<l/2){
  const sign='NW'.includes(seite)?-1:1
  const q={r,seite,quer,w,h,last,x:quer?mitte:r.x+sign*r.w/2,z:quer?r.z+sign*r.d/2:mitte}
  ;(m.portale??=[]).push(q)
  return w
 }
 return Math.min(l,Math.max(3.6,r.portal||0))
}
export function stuerze(m){
 const portale=m.portale??[]
 // Wenn sich Öffnungen überlagern, ist dies ein gemeinsamer Hallenzugang.
 m.portale=portale.filter(p=>{
  const {r,seite,quer,x,z,w}=p,mitte=quer?x:z
  return r.sides[seite].filter(([a,b])=>a<mitte+w/2-.001&&b>mitte-w/2+.001).length===1
 })
 for(const {r,x,z,quer,w,h} of m.portale){
  const d=r.h-h
  m.solids.push({kind:'swall',x,z,y:r.y+h+d/2,w:quer?w:.15,h:d,d:quer?.15:w,mat:'concrete',sturz:true})
 }
}
export function portalBild(k,m){
 for(const {r,x,z,quer,w,h,last} of m.portale){
  const teil=(v,H,b,a,d,c,t=6)=>k.box(x+(quer?v:0),r.y+H,z+(quer?0:v),quer?b:d,a,quer?d:b,c,t)
  const rahmen=m.n===1?0x614a3a:m.n===2?0x224669:m.n===6?0x29645e:0x485458
  for(const j of [-1,1]){
   const a=j*(w/2+.056)
   teil(a,h*.5,.112,h,.258,rahmen)
   if(last||m.n===2){
    teil(a,.472,.139,.944,.298,0x2a333b)
    for(const v of [.34,.68])teil(a,v,.144,.133,.302,0xe6ae42,11)
   }
   if(m.n===6)teil(a,h*.5,.056,h,.315,0x8d9a9c)
  }
  teil(0,h+.06,w+.228,.12,.275,rahmen)
  teil(0,.007,w,.014,last?.47:.246,0x787874,last?7:6)
  if(m.n===6){
   teil(0,h+.23,w+.26,.218,.341,0x374344)
   teil(0,.017,w*.98,.019,.277,0x3c4644,7)
   for(let i=-7;i<=7;i++)teil(i*w/16,.029,.046,.011,.212,0x172228)
  }
  if(m.n===2)teil(0,h+.068,w*.66,.045,.282,0xc9efff,12)
 }
}
