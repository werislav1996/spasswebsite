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

// Bei Mehrfamilienhäusern die tatsächlich zugehörige Türe suchen. Eine
// Adresse darf nicht an zwei Fassaden oder am Nachbarhaus auftauchen.
export function setNumber(s,id,u,y,w,wallBox=false){
 const {f,model,box,poster}=s,addresses=model.ways?.land?.addresses?.get(id)
 if(!addresses?.length)return
 const used=model.numbers??=new Map()
 const [x,,z]=s.p(u,y,0)
 // Am Pappelweg 16 liegt der Adresspunkt am Vorbau vor der Ostwand.
 let nearest=id===3071728?3.52:2.52,entry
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
 box(m,high,.124,b+.019,h+.017,.072,0xe1d6bc)
 poster(enamel(s.k,entry.nr),m,high,.162,b,h)
 used.set(entry,{id,x,z,dx:f.dx,dz:f.dz,wallBox})
}
