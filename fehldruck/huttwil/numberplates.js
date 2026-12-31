import {ridgeDoors} from './ridgeBuildings.js'
import {valleyDoors} from './valleyBuildings.js'
// Hausnummern aus dem amtlichen Gebäudeadressverzeichnis ©swisstopo.
// Gestaltung und Befestigung der Schilder sind eigene FEHLDRUCK-Motive.
function enamel(k,nr){
 const ratio=nr.length===3?1.78:1.29
 return k.stamp('Huttwil Nummer '+nr,ratio,(g,w,h)=>{
   g.fillStyle='#253748'
   g.fillRect(0,0,w,h)
   g.lineWidth=1.45
   g.strokeStyle='#f7eed6'
   g.strokeRect(2.5,2.5,w-5,h-5)
   g.fillStyle='#fff3dc'
   g.textAlign='center'
   g.textBaseline='middle'
   g.font='bold '+Math.round(h*.82)+'px Arial, sans-serif'
   g.fillText(nr,w/2,h*.55,w*.79)
   for(const x of [6,w-6])g.fillRect(x-1,h/2-1,2,2)
 },52)
}

export function plateRange(id){
 // Langenthalstrasse 33 trägt die Hausnummer am Giebel. Der
 // gedeckte Eingang liegt an der Seitenwand in der Einfahrt.
 if(id===1441343)return 4.25
 if(id===191968325)return 7
 if(id===3071728)return 3.52
 return (valleyDoors[id]??ridgeDoors[id])?.[2]??2.52
}

// Bei Mehrfamilienhäusern die tatsächlich zugehörige Türe suchen. Eine
// Adresse darf nicht an zwei Fassaden oder am Nachbarhaus auftauchen.
export function setNumber(s,id,u,y,w,wallBox=false,depth=.124,zugang){
 const {f,model,box,poster}=s,addresses=model.ways?.land?.addresses?.get(id)
 if(!addresses?.length)return
 const used=model.numbers??=new Map()
 const [x,,z]=s.p(u,y,0)
 // Am Pappelweg 16 liegt der Adresspunkt am Vorbau vor der Ostwand.
 // Kammernwaldstrasse 2 liegt 6.67 m innerhalb der Halle. Nur hier
 // die senkrechte Projektion auf die Hofwand als Haustür zulassen.
 const court=id===191968325&&Math.abs(u-17.309)<.04&&Math.abs(f.x-1399.78)<.1
 const site=valleyDoors[id]??ridgeDoors[id]
 const fitted=site&&Math.hypot(x-site[0],z-site[1])<.04
 let nearest=court||fitted||id===3071728?plateRange(id):2.52,entry
 for(const e of addresses){
   const d=Math.hypot(x-e.x,z-e.z)
   if(d<nearest){entry=e;nearest=d}
 }
 if(!entry||used.has(entry))return
 const b=entry.nr.length===3?.34:.254,h=.193
 const start=w*.5+.171+b*.5
 let m=[u+start,u-start].find(v=>v>b/2+.041&&v<f.len-b/2-.041&&s.free(v,.32,.119))
 if(m===undefined)return
 const high=y+1.744
 box(m,high,depth,b+.019,h+.017,.072,0xe1d6bc)
 poster(enamel(s.k,entry.nr),m,high,depth+.038,b,h)
 // Bei einer versetzten Nummer das Schild auf der Schauseite
 // belassen. Kamera, Weg und Freihaltebereich folgen der echten Tür.
 const achse={id,x,z,dx:f.dx,dz:f.dz,wallBox}
 if(zugang){
   const {f:wand,mitte}=zugang
   achse.x=wand.x+wand.dx*mitte
   achse.z=wand.z+wand.dz*mitte
   achse.dx=wand.dx
   achse.dz=wand.dz
 }
 used.set(entry,achse)
}
