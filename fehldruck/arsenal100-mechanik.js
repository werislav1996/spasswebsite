// Die Weltuhr entscheidet über jede Buchung und jeden Auswurf. Bei einem
// Waffenpaar läuft nur ein Ladevorgang, die beiden Seiten haben eigene Marken.
import {arsenal63} from './arsenal63-profile.js'

export const art100=id=>arsenal63[id]?.art
// B bleibt für Fokus, Laufwahl, Feuerwahl und Trommelaktionen frei.
export const handtaste=id=>art100(id)&&!['rsh12','judge','chronos','lemat','ppsh','thompson'].includes(id)
export const einzeln100=id=>['lever','tube','pump','cylinder'].includes(art100(id))
export const huelsen100=id=>id==='billard'||id==='martini'||['cylinder','cassette'].includes(art100(id))
export const handgriff100=id=>id==='luchs'||id==='martini'||['lever','pump','bolt','manual','strip','cylinder','cassette'].includes(art100(id))

export function einzelPlan(g,spec,bedarf,haende,marks){
 const art=art100(g.id),trommel=art==='cylinder'
 const erste=trommel?.41:.28
 const schnell=g.zubehoer==='speedloader'
 const zeit=g.extra==='speedloader'?.16:Math.max(.2,(spec.empty-erste-.32)/spec.cap)
 // Beide Seiten belegen in der Handkamera gleich lange Abschnitte.
 // Die kürzere Folge bekommt etwas mehr Zeit für den Griffwechsel.
 const n=haende.length,max=Math.max(...bedarf)
 const dauer=schnell?1.52:erste+zeit*max+.32
 haende.forEach((h,j)=>{
  const start=dauer*j
  marks.push([start+.1,'open',h],[start+.27,'grip',h])
  if(huelsen100(g.id))marks.push([start+.31,'eject',h])
  for(let i=1;i<=bedarf[j];i++)marks.push([start+(schnell?.94+(i-1)*.006:erste+zeit*max*i/bedarf[j]),'shell',h])
  marks.push([start+dauer-.14,'latch',h])
 })
 return dauer*n
}

// Geplante Geräusche und Hülsen bleiben an der feuernden Hand, auch
// nachdem die andere Hand schon wieder schiessen kann.
export function zyklus100(id,rate,last,plan){
 const art=art100(id)
 if(['gletscher','alpenblick','metalstorm','murmeltier','gotthard','gaemse','billard','hornisse','javelin','sticky','saw','tvrocket','mortar','blade','throwing','compound'].includes(id))return
 if(id==='piat'||id==='gyrojet'||id==='martini'||id==='cop357')return
 if(id==='luchs'){plan(.17*rate,'lever');plan(.79*rate,'lock');return}
 if(id==='tkb059'){
  for(let i=0;i<3;i++)plan(.022+i*.013,'eject')
  if(last)plan(.068,'slide')
 }else if(art==='lever'){
  plan(.28*rate,'lever');plan(.481*rate,'eject');plan(.8*rate,'latch')
 }else if(art==='pump'){
  plan(.28*rate,'pumpBack');plan(.49*rate,'eject');plan(.78*rate,'pumpForward')
 }else if(['bolt','manual','strip'].includes(art)){
  if(art!=='manual')plan(.18*rate,'boltLift')
  plan(.38*rate,'boltBack');plan(.46*rate,'eject');plan(.68*rate,'boltForward')
  if(art!=='manual')plan(.9*rate,'boltClose')
 }else if(huelsen100(id)){
  if(!last)plan(Math.min(.18,rate*.6),id==='saa'?'cock':'index')
 }else if(art==='belt'){
  plan(.02,'eject');plan(.054,'belt')
 }else if(id==='p08'){
  plan(.015,'boltBack');plan(.024,'eject')
  if(!last)plan(.085,'boltForward')
 }else{
  plan(.016,'eject')
  if(last)plan(id==='garand'?.062:.048,id==='garand'?'ping':'slide')
 }
}
