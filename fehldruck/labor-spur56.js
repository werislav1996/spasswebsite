// Eine Marke bezeichnet ein Ereignis UND eine Figur. Mehrere Treffer im
// selben Bild teilen sich zwar die Zeit, aber nicht ihren Kamerafokus.
export function spruenge56(film){
 return film.flatMap((f,bild)=>f.marken.map((text,i)=>({
  key:bild+'-'+i,bild,marke:i,text,ziel:f.ziele[i],t:f.t
 })))
}
export function befund56(film,bild,ziel,s,sprung=null){
 const f=film[bild]
 if(ziel==null)return f.text?'Ziel '+(f.fokus+1)+' · '+f.text:'Übungshof'
 const e=s.enemies[ziel],lp=Math.ceil(e.vorKo55??e.hp)+' LP'
 for(let i=bild;i>=0;i--){
  const q=film[i],j=sprung?.bild===i&&sprung.ziel===ziel?sprung.marke:q.ziele.lastIndexOf(ziel)
  if(j===-1)continue
  const text=q.marken[j]
  return text.endsWith(' LP')?text.replace(/[0-9]+ LP$/,lp):text+' · '+lp
 }
 return 'Ziel '+(ziel+1)+' · '+lp
}
const hilfe={rescue:'Bergung',treat:'Erste Hilfe',bandaged:'Verband',selfCare:'Selbsthilfe',sheltered:'In Sicherheit',quench:'Löschhilfe',doused:'Gelöscht'}
export function hilfemarke56(a){
 if(a.type==='watch'&&Object.hasOwn(hilfe,a.action))
  return {ziel:a.action==='doused'?a.attacker:a.partner??a.attacker,text:hilfe[a.action]}
}
// Nur aktuell sichtbare Vorgänge halten die Aufnahme offen. Kein
// vorausberechnetes Fortschreiben bei unterbrochener oder gelöschter Flamme.
function brandphase(e,t){
 if(e.burn||e.glow?.bisFlamme>t)return 2
 if(e.glow?.until>t)return e.glow.bisFlamme==null?3:1
 return 0
}
export function nachlauf56(){
 const vorher=new WeakMap()
 return (s,melden)=>{
  let aktiv=false
  for(const e of s.enemies){
   const phase=brandphase(e,s.t)
   const alt=vorher.get(e)||0
   if(alt!==phase){
    if(alt===2)melden('Flammen aus',e.id)
    if(alt===1&&!phase)melden('Glut erloschen',e.id)
    if(alt===3&&!phase)melden('Dampf verflogen',e.id)
    vorher.set(e,phase)
   }
   if(phase||e.blut51?.bis>=s.t||e.versorgungSeit!=null||e.behandlung!=null||
      e.rescuedBy!=null||e.impact?.rollUntil>s.t||e.bodyFall?.nodes||
      e.zeug51?.some(q=>q.glutBis52>s.t||q.rauchBis53>s.t))aktiv=true
  }
  return aktiv
 }
}

// Nach Zeitsprüngen nur die letzten bleibenden Abdrücke nachführen.
// Das gewählte Bild rendert seine eigenen Treffer schon regulär.
export function rueckblick56(film,index,o){
 if(o.blutmenge===0||!['full','extreme','uncut'].includes(o.gore))return []
 let frei=o.low||o.mobile?8:24
 const reihe=[]
 for(let j=index-1;j>=0&&frei>0;j--){
  const f=film[j],alter=film[index].t-f.t
  if(alter>15)break
  const treffer=f.ereignisse.filter(a=>a.at&&!a.thermal&&!a.ko&&!a.neutral&&!a.abgefangen&&
    (a.type==='blood'||a.type==='nachstoss'&&o.gore!=='full'&&!a.losesTeil52)).slice(-frei)
  if(treffer.length){
   reihe.push({f,alter,treffer})
   frei-=treffer.length
  }
 }
 return reihe.reverse()
}
