// Nur kleine, reproduzierbare Aufträge speichern. Meshes, Kameraeffekte
// und Renderer bleiben ausserhalb von Inventar und Simulationszustand.
const stoff=new WeakMap()
const maxSchichten=4, maxTraeger=96, maxZeit=155
export function auftraege53(key){
 const a=key&&stoff.get(key)
 if(a&&a.generation===key.generation)return a.spuren
 if(a)stoff.delete(key)
}
export function auftragen53(key,spur){
 let spuren=auftraege53(key)
 if(!spuren)stoff.set(key,{generation:key.generation,spuren:spuren=[]})
 if(spuren.length===maxSchichten)spuren.shift()
 spuren.push(spur)
}
export function abgeben53(e,gun){
 // Das Inventarstück wechselt den Besitzer, die ursprüngliche Uniform bleibt.
 if(!gun||auftraege53(gun))return
 for(const q of auftraege53(e)||[])auftragen53(gun,{...q})
}
export function auswaschen53(key,menge){
 const a=auftraege53(key)
 if(!a)return
 for(let i=a.length-1;i>=0;i--){
  a[i].menge-=menge
  if(a[i].menge<=0)a.splice(i,1)
 }
 if(!a.length)stoff.delete(key)
}
export function ablauf53(key,t,dauer){
 const a=auftraege53(key)
 if(!a)return
 while(a.length&&a[0].at<=t-dauer)a.shift()
 if(!a.length)stoff.delete(key)
 else return a
}
function traeger(s){
 const m=new Map()
 function ein(k,v){if(v)m.set(k,v)}
 ein('p',s.p)
 s.w.slots.forEach((g,i)=>ein('w'+i,g))
 for(const e of s.enemies){
  ein('e'+e.id,e)
  ein('d'+e.id,e.drop?.gun)
  ein('s'+e.id,e.sideDrop?.gun)
  ein('r'+e.id,e.rearm?.gun)
 }
 s.abgelegt142?.forEach((q,i)=>ein('a'+i,q.gun))
 for(const [k,g] of Object.entries(s.items||{}))if(g?.id)ein('i'+k,g)
 return m
}
export function stand53(s){
 const spritzer53=[]
 for(const [k,key] of traeger(s)){
  const spuren=auftraege53(key)?.filter(q=>q.at<=s.t&&s.t-q.at<maxZeit)
  if(!spuren?.length)continue
  spritzer53.push([k,spuren.map(q=>[q.at,q.menge,q.x,q.y,q.z,q.seed])])
  if(spritzer53.length===maxTraeger)break
 }
 return JSON.stringify(spritzer53.length?{...s,spritzer53}:s)
}
export function laden53(s){
 const daten=s.spritzer53
 if(daten===undefined)return true
 if(!Array.isArray(daten)||daten.length>maxTraeger)return false
 const m=traeger(s)
 for(const eintrag of daten){
  if(!Array.isArray(eintrag)||eintrag.length!==2)return false
  const [k,a]=eintrag,key=m.get(k)
  if(!key||!Array.isArray(a)||!a.length||a.length>maxSchichten)return false
  m.delete(k)
  let ab=0
  for(const q of a){
   if(!Array.isArray(q)||q.length!==6||!q.every(Number.isFinite))return false
   const [at,menge,x,y,z,seed]=q
   if(at<ab||at>s.t||s.t-at>=maxZeit||menge<=0||menge>1||Math.abs(Math.hypot(x,y,z)-1)>.002||
      !Number.isInteger(seed)||seed<0||seed>4294967295)return false
   ab=at
   auftragen53(key,{at,menge,x,y,z,seed})
  }
 }
 delete s.spritzer53
 return true
}

// Auch der flüchtige Kontrollpunkt benutzt eigene Aufträge. Ein späterer
// Waschgang im laufenden Spiel darf den früheren Stand nicht verändern.
export function kopie53(s){
 const kopie=structuredClone(s),neu=traeger(kopie)
 for(const [k,key] of traeger(s)){
  const a=auftraege53(key)
  if(a)for(const q of a)auftragen53(neu.get(k),{...q})
 }
 return kopie
}
