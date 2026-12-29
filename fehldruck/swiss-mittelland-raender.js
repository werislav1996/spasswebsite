import {achse} from './swiss-mittelland-achse.js'

const weiss=0xeeeede,stahl=0x8b969a,dunkel=0x324043,orange=0xffae49
// Eine Öffnung bezeichnet die Innenseite einer Einmündung. Die äussere
// Markierung und ihre Reflektoren laufen bis hinter das ganze Dreieck.
function luecken(name,a,seite){
 const d=a.L,km=a.km
 switch(name){
 case 'rampe':return seite===1?[[48,100]]:[]
 case 'oben':return seite===1?[[0,51]]:[[d-111,d]]
 case 'ufer':return seite===-1?[[0,51],[d-58,d]]:[[km('Haltebucht')-24,km('Haltebucht')+24]]
 case 'hang':return seite===1?[[d-61,d]]:[]
 case 'abfahrt':return [[d-43,d]]
 case 'anlauf':return [[0,21]]
 case 'land':return seite===1?[[0,54],[km('Bäckerei')-5,km('Bäckerei')+60],[km('Dorfende')-49,km('Dorfende')+6],[d-57,d]]:[]
 case 'obst':return seite===-1?[[0,54],[km('Obstweide')-10,km('Obstweide')+66],
  [km('Hofausfahrt Ost')-48,km('Hofausfahrt Ost')+5],[d-57,d]]:[]
 // Die rechte Randlinie und die Leitpfosten enden vor der Holzverladebucht.
 case 'schluss':return seite===1?[[km('Forstweg')-39,km('Forstweg')+26],[d-17,d]]:[[d-17,d]]
 case 'spange':case 'hof':return [[0,42],[d-41,d]]
 default:return []
 }
}
const strassenbreite={rampe:21,oben:21,tunnel:21,hang:21,ufer:18,abfahrt:21,anlauf:22,land:18,obst:16,spange:10,hof:10,schluss:18}
export function raender(k,m){
 for(const [name,weg] of Object.entries(m.mittellandWege)){
  const a=achse(k,weg),{L,km,band,B}=a
  const dorf=t=>name==='land'&&t>km('Dorfeingang')&&t<km('Dorfende')+26
  const most=t=>name==='obst'&&t>=km('Hofeinfahrt')&&t<km('Hofausfahrt Ost')
  const breit=t=>most(t)?6.5:strassenbreite[name]/2
  const seitlich=['hof','spange'].includes(name)
  const schnell=['rampe','oben','tunnel','hang','abfahrt','anlauf'].includes(name)
  if(!seitlich)for(let t=5;t<L-2;t+=schnell?9:7){
   band(t,0,.009,schnell?4:2.75,.016,.148,weiss)
   if(schnell&&name!=='tunnel'&&t>35&&t<L-32)for(const s of [-1,1])band(t,s*5.65,.01,2,.017,.115,weiss)
  }
  for(const s of [-1,1]){
   const frei=luecken(name,a,s)
   const offen=t=>frei.some(([i,j])=>t>=i&&t<=j)
   // Eine lange Gerade darf teilweise offen sein, etwa rechts neben der
   // Pannenbucht oder an der Abfahrt vor dem Tankstellendach.
   const stuecke=a.seg.flatMap(e=>{
    const ende=e.t+e.L
    const grenzen=[e.t,...frei.flat().filter(t=>t>e.t&&t<ende),ende]
    return grenzen.slice(1).map((t,j)=>({t:grenzen[j],L:t-grenzen[j]}))
   })
   for(const e of stuecke){
    const t=e.t+e.L/2,b=breit(t),ort=dorf(t)
    const r=b-(ort?2.13:schnell?.48:seitlich?.41:1.12)
    // Die Böschung läuft unter der Tragschicht aus. Am Viadukt und
    // über dem Hafen bleiben die Pfeiler nach unten frei.
    const bruecke=name==='oben'&&t>km('Westkurve')||name==='ufer'&&Math.abs(t-km('Hafenbrücke'))<37
    const wasser=name==='ufer'&&s>0&&t>km('Badeplatz')-28&&t<km('Haltebucht')+47||
     name==='land'&&s<0&&t>km('Dorfende')
    if(!bruecke&&!wasser&&name!=='tunnel'){
     const tiefe=offen(t)||seitlich?3:16
     band(t,s*(b+tiefe/2),-8.26,e.L,tiefe===3?15.15:16,tiefe,ort?0x6a6e46:name==='obst'?0x4d6234:0x40583b,23)
    }
    if(offen(t))continue
    band(t,s*r,.014,e.L,.019,.135,weiss)
    if(name==='tunnel')continue
    if(ort){
     band(t,s*(b-1),.047,e.L,.142,1.91,0xa39d8e,5)
     band(t,s*(b-1.98),.083,e.L,.14,.16,0xd1c6ae,17)
    }else{
     if(!schnell&&!seitlich)band(t,s*(b-.53),.001,e.L,.02,.92,0x736957,5)
     if(schnell||bruecke||name==='land'&&s<0&&t>km('Dorfende')){
      band(t,s*(b-.09),.56,e.L,.27,.19,stahl,6)
      for(let j=e.t+1.8;j<e.t+e.L;j+=7.6)B(j,s*(b-.04),.31,.15,.69,.14,dunkel)
     }
    }
   }
   if(name==='tunnel')continue
   for(let t=6;t<L-3;t+=seitlich?22:14){
    if(offen(t)||dorf(t))continue
    const r=(breit(t)-.19)*s
    B(t,r,.42,.15,.85,.13,weiss)
    B(t,r,.71,.16,.16,.145,dunkel)
    B(t,r,.74,.17,.075,.15,s>0?orange:weiss,12)
   }
   for(let t=27;t<L-24;t+=name==='land'?48:59){
    if(offen(t)||s>0||seitlich||name==='obst'||name==='schluss'||name==='ufer'&&t<km('Hafenbrücke')-45)continue
    const r=-breit(t)-.4,h=dorf(t)?5.86:7.77
    k.cyl(...a.ort(t,r,h/2),.17,h+.31,.17,dunkel)
    B(t,r+1.83,h,.2,.17,3.82,dunkel)
    B(t,r+3.1,h-.12,.46,.13,1.21,0xffdc95,12)
    band(t,r+4,.024,6.5,.009,6,0xeab876,13)
   }
  }
 }
}
