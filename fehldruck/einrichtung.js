// Gemeinsame Geometrie für den Werksschutz, kurze und lange Schussstrahlen,
// Bewegungsprüfung und Darstellung. Keine Abhängigkeit vom Rendergerät.
export const kippt=b=>b.kind==='kipptisch'||b.kind==='kippakte'||b.kind==='chair'
export const bedienbar=b=>kippt(b)&&b.kind!=='chair'||b.kind==='fuellung'||b.kind==='loescher'
export const auswurf=b=>['brause','loescher','papierschacht','farbwalze'].includes(b.kind)
export const scharnier=(s,b)=>!!(s.flags?.['quiet_'+b.damageId]||s.flags?.['fast_'+b.damageId])
export function klappZeit(s,b){
 return b.kind==='fuellung'?(s.flags['quiet_'+b.damageId]?.79:.225):b.kind==='kipptisch'?.34:.52
}
export function klappKoerper(s,b,phase){
 const id=b.damageId
 if(phase==null){
  const hit=s.damage?.[id]
  if(!hit?.level)return b
  if(b.kind==='fuellung'&&!scharnier(s,b))return null
  phase=Math.max(0,Math.min(1,(s.t-hit.at)/klappZeit(s,b)))
 }
 const wide=b.w>b.d,fall=b.fall||1,door=b.kind==='fuellung'
 const rest=phase*phase*(3-2*phase),a=(door?rest:phase*phase)*Math.PI*.5
 const c=Math.cos(a),r=Math.sin(a),width=wide?b.w:b.d,depth=wide?b.d:b.w
 const l=door?width*c+depth*r:width,q=depth*c+(door?width:b.h)*r
 const h=door?b.h:b.h*c+depth*r
 const along=door?(c-1)*width*.5:0
 const age=s.t-(s.damage?.[id]?.at??s.t)
 const slide=b.kind==='chair'?(s.damage?.[id]?.slide??0)*Math.max(0,Math.min(1,(age-.4)/.39)):0
 const across=fall*((door?width*r:depth*(1-c)+b.h*r)*.5+slide)
 const x=b.x+(wide?along:across),z=b.z+(wide?across:along),low=b.y-b.h*.5
 const w=wide?l:q,d=wide?q:l
 return {...b,x,y:low+h/2,z,w,h,d,high:low+h,low,left:x-w/2,right:x+w/2,back:z-d/2,front:z+d/2,
  angle:door?(wide?-fall:fall)*a:(wide?fall:-fall)*a}
}

// Die Positionen beziehen sich auf gebaute Arbeitsflächen. Die beiden kleinen
// Körper am Tisch werden durch dessen ID freigegeben, auch bei Handbedienung.
export const kleinteil=b=>b.kind==='can'||b.kind==='flask'
export const anbruch=b=>b.kind==='pane'||b.kind==='fuellung'||b.kind==='sdoor'||b.kind==='shelf'||!!b.bruchgut||b.kind==='kipptisch'
export function raumInventar(id,solids){
 const schutz=b=>{
  if(b.damageId)return
  if(b.kind==='shutter'||b.kind==='cabin'||b.gate==='hotelLift')return 'Lift'
  if(b.gate==='entry'||b.kind==='tramDoor')return 'Einstieg'
  if(['started','dispatch','staff','side','service','emilWeg','laraWeg','presseWeg'].includes(b.gate))return 'Fluchtweg'
  if(b.gate)return 'Zugang'
  if(b.dynamic||['mailVan','car','cab','courier','truck','freight','gantry','vessel'].includes(b.kind))return 'Fahrbetrieb'
  if(b.key||b.requires||['console','button','supply','screen','slot','kiosk'].includes(b.kind))return 'Auftrag'
  if(['wall','brick','rim','glass'].includes(b.kind))return 'Begrenzung'
  if(['guardBar','mullion','sill','lintel','pier'].includes(b.kind))return 'Bauwerk'
 }
 const platz=(kind,key,x,low,z,attrs={})=>{
  const [w,h,d,mat]=kind==='chair'?[.58,.94,.47,'wood']:kind==='flask'?[.124,.345,.124,'glass']:[.133,.211,.133,'metal']
  solids.push({kind,mat,damageId:key,x,y:low+h/2,z,w,h,d,...attrs})
 }
 for(const b of solids){
  if(b.kind==='schirm'&&!b.key){
   b.mat='glass'
   b.damageId='monitor-'+b.x+'-'+Math.round(b.y*1000)+'-'+b.z
  }
  if(b.kind==='shelf'&&!b.fach&&!b.dynamic&&(
   id==='tower'&&b.x===42.54||id==='port'&&b.x===11||
   id==='villa'&&b.x===36||id==='tunnel'&&b.x===12&&b.z===71)){
   b.damageId='regal-'+b.x+'-'+Math.round(b.y*1000)+'-'+b.z
  }
  const protectedBy=schutz(b)
  if(protectedBy)b.protectedBy=protectedBy
 }
 for(const b of solids.filter(b=>b.kind==='kipptisch')){
  const y=b.y+b.h/2,attr={support:b.damageId,sweepX:4,sweepZ:4}
  platz('can',b.damageId+'-dose',b.x+.29*b.w,y,b.z-.098,attr)
  platz('flask',b.damageId+'-flasche',b.x+.18*b.w,y,b.z+.127,attr)
 }
 // Abseits der Pflichtwege. Die Rückenlehne fällt jeweils zum Möbel oder zur Wand.
 if(id==='druck')platz('chair','redaktionStuhl',97.345,5,20.96,{fall:1})
 if(id==='port')platz('chair','zollStuhl',4.1,0,59.51,{fall:1})
 // Werkbank, Frachtannahme und Schreibtische der beiden Schichten.
 const platzwahl={
  depot:[8,72],port:[6,62],tunnel:[7,66],vault:[40,79],bahnhof:[19,69],hotel:[38,47],
  server:[6,41],zug:[.88,34],sturm:[15,65],villa:[48,54]
 }[id]
 if(!platzwahl)return
 const [x,z]=platzwahl,b=solids.find(o=>o.x===x&&o.z===z&&['desk','crate'].includes(o.kind)&&!o.dynamic)
 if(!b)return
 const y=b.y+b.h/2
 platz('can',id+'-dose',x-b.w*.37,y,z+b.d*.31,{sweepX:4,sweepZ:4})
 platz('flask',id+'-flasche',x-b.w*.28,y,z+b.d*.24)
}

// Zustände der Kleinteile werden nur während der Bewegung fortgeschrieben.
// Das ruhende Blech liegt quer. Die Flasche verschwindet erst beim Aufschlag.
export function kleinkoerper(s,b){
 const h=s.damage?.[b.damageId]
 // Alte Kontrollpunkte kannten diese Auflagen noch nicht. Bei bereits
 // gefallenem Tisch dürfen sie nicht in der ursprünglichen Höhe erscheinen.
 if(!h)return b.support&&s.damage?.[b.support]?.level?null:b
 if(h.level===2)return null
 const fall=b.kind==='can'?Math.min(1,Math.max(0,(s.t-h.at)/.145)):0
 const a=fall*Math.PI/2,c=Math.cos(a),r=Math.sin(a)
 const w=b.w,d=b.d*c+b.h*r,H=b.h*c+b.d*r
 const {x,y,z}=h
 return {...b,x,y,z,w,h:H,d,left:x-w/2,right:x+w/2,back:z-d/2,front:z+d/2,low:y-H/2,high:y+H/2,tilt:a,spin:h.spin}
}

// Ein Kontrollpunkt darf keine frei erfundene Deckung einführen. Dieselbe
// Prüfung läuft vor dem Einstieg in die Schicht und in die Schweizer Kampagne.
const inGrenzen=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
export function schadenGueltig(s,fixtures){
 if(!s.damage||typeof s.damage!=='object'||Array.isArray(s.damage))return false
 for(const [id,h] of Object.entries(s.damage)){
  const b=fixtures.get(id)
  if(!b||b.protectedBy||!h||!Number.isInteger(h.level)||!inGrenzen(h.at,0,s.t)||
   !inGrenzen(h.from,b.kind==='roll'?.46:1,1))return false
  const extras=Object.keys(h).filter(k=>!['from','level','at'].includes(k))
  if(h.level===0){
   if(!anbruch(b)||extras.length!==2||!inGrenzen(h.u,-.5,.5)||!inGrenzen(h.v,-.5,.5))return false
  }else if(kleinteil(b)&&h.level===1){
   if(extras.length!==8||!inGrenzen(h.x,b.x-4.3,b.x+4.3)||!inGrenzen(h.z,b.z-4.3,b.z+4.3)||
      !inGrenzen(h.y,0,b.y+.45)||!inGrenzen(h.vy,-24,5)||!inGrenzen(h.spin,0,70)||
      !inGrenzen(Math.hypot(h.vx,h.vz),0,5.21)||!Number.isFinite(h.vx)||!Number.isFinite(h.vz)||
      typeof h.rest!=='boolean'||h.rest&&(h.vx||h.vy||h.vz))return false
  }else if(b.kind==='chair'){
   if(h.level!==1||extras.length!==1||!inGrenzen(h.slide,0,.65))return false
  }else{
   if(extras.length||h.level<1||h.level>(b.brand||b.kind==='roll'||b.kind==='flask'?2:1))return false
   if(b.kind==='sdoor'){
    const q=s.sw?.doors[b.door]
    if(!q?.used||q.open!==1||q.ziel!==1)return false
   }
  }
 }
 if(!Array.isArray(s.bolts))return false
 for(const b of s.bolts)if(b?.loose!==undefined){
  const q=b.loose
  if(!q||fixtures.get(q.id)?.mat!=='wood'||!s.damage[q.id]?.level||
    !inGrenzen(q.time,0,s.t)||!inGrenzen(q.v,0,32))return false
 }
 return true
}
