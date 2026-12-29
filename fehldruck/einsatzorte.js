// Die Wegweiser beziehen sich auf die gleichen örtlichen Masse wie die
// Kollisionskörper. Zusatzmobiliar steht ausserhalb aller Fahrzeugprofile.
export const endhalt=46/.78
export const dachweg=[[54,40],[51,40],[51,27],[37.5,27],[37.5,18],[29,18],[29,10]]
export const beratung=[32,44,55,66,77]
export const matten=beratung.map(z=>[103.25,0,z,4.5,2.58])
export function einsatzOrte(id,m){
 const tisch=(typ,x,z,w,h,d,mat='metal')=>m.block('ortsdetail',x,0,z,w,h,d,mat,{typ})
 if(id==='port')tisch('zoll',83,2.87,3.08,.97,1.09,'wood')
 if(id==='depot')tisch('pause',47.25,9.5,2.54,.82,.92,'wood')
 if(id==='tunnel'){
  tisch('schreiber',101,9,3.74,2.07,1.36)
  m.kontakte=postKontakte(m)
 }
}

// Kontakte vor dem Abzweig, dem Bogen und der letzten Querung. Zeitachse des
// Wagens statt Weltzeit, damit ein Halt an der Lichtschranke den Takt stoppt.
export function postKontakte(m){
 return [3,5,7].map(i=>{
  const e=m.delivery.route[i],vor=e.start+e.distance-10
  return {zeit:vor/m.delivery.speed,ort:[e.X,1.28,e.Z]}
 })
}
export function postSignal(m,s,vorher,emit){
 if(!s.flags.carriage){
  for(const q of m.kontakte)for(const t of [q.zeit,q.zeit+.28]){
   if(vorher<t&&s.lineTime>=t)emit({type:'sound',name:'railPoints',pos:q.ort})
  }
 }
}
