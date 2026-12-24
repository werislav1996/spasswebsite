// Vom Maschinenkai über die Uferstrasse zur Slipbucht. Die bestehenden
// Flugkurse bleiben unverändert. Nur die beiden Strassenaufträge gehen
// jenseits ihrer früheren Haltepunkte weiter.
const kaidamm=[[2319,309],[2340,313],[2398,310],[2461,291],[2477,279],[2518,233],
 [2538,211],[2568,176],[2588,148],[2614,113],[2638,105],[2666,105],[2705,111],
 [2734,102],[2770,96],[2809,95],[2822,91],[2830,83],[2835,70],[2835,49],[2835,34]]
export const zulauf={
 rampe:[[2266,325],[2280,317],[2304,316],...kaidamm,[2835,20]],
 streife:[[2308,302],...kaidamm.slice(0,-2),[2836,54],[2840,33],[2840,19]]
}
export const kennfarbe=0xe88129
export const werkverkehr=id=>id==='swiss06/rampe'||id==='swiss06/streife'

// Die tragenden Uferblöcke stehen in beiden Kartenebenen, der beladene
// Laster kann bis unter den Kran fahren. Der offene See bleibt schiffbar.
export function werftdamm(m,boden){
 const punkte=kaidamm.map(([x,z])=>({name:'Uferstrasse',x,y:0,z,phase:2}))
 // Die Rundungen an den Knicken und der Unterbau teilen sich mit der
 // Boden-, Schuss- und Radprobe dieselbe Achse. Keine zusätzliche Patrouille.
 m.uferachsen=punkte.slice(1).map((b,i)=>({a:punkte[i],b,w:13.2,kind:'road',ast:'ufer',belag:'concrete'}))
 boden('Laderampe am Slip',2823.3,2847,12.9,56,0x737d79)
 boden('Kranbahn',2808.3,2824,13,41.2,0x737d79)
}

export function uferstrasse(k){
 const {box:B,sign:S}=k
 for(let j=1;j<kaidamm.length;j++){
  const [x,z]=kaidamm[j-1],[X,Z]=kaidamm[j],d=Math.hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z)
  const punkt=(t,v,h)=>[x+(X-x)*t+(Z-z)*v/d,h,z+(Z-z)*t-(X-x)*v/d]
  B(...punkt(.5,0,-1.47),13.2,2.94,d,0x485458,5,0,a)
  k.cyl(x,-1.488,z,13.2,2.94,13.2,0x485458,5)
  for(const v of [-5.96,5.96])B(...punkt(.5,v,.036),1.22,.073,d+.36,0x777972,17,0,a)
  for(const v of [-4.95,4.95])B(...punkt(.5,v,.026),.17,.011,d+.64,0xd9d8bf,0,0,a)
  const n=Math.ceil(d/8)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n
   B(...punkt(t,0,.028),.132,.016,d/n*.48,0xd9d8bf,0,0,a)
   if(z<56&&Z<56)continue
   for(const v of [-5.76,5.76]){
    B(...punkt(t,v,.35),.33,.56,.47,0x777f78,17,0,a)
    B(...punkt(t,v,.56),.37,.126,.51,0xdadbc8,0,0,a)
   }
  }
 }
 B(2835.15,-.82,34.45,23.69,1.64,42.78,0x737d79,17)
 B(2816.15,-.829,27.1,15.5,1.65,28.2,0x737d79,17)
 for(const x of [2835,2840]){
  for(const j of [-1,1])B(x+j*1.72,.026,24.65,.104,.037,19.31,0xf1e6c7)
  B(x,.026,15,3.59,.039,.25,kennfarbe)
 }
 for(const s of [-1,1])B(2830,.031,25+s*2.72,6.19,.04,.18,kennfarbe)
 B(2830,.046,25,5.1,.058,4.7,0x525450,7)
 for(let j=0;j<13;j++)B(2827.6+j*.4,.097,25,.218,.076,4.19,0x98a6a9,6)
 B(2845.7,2.46,25.36,.27,4.92,.27,0x48565c,6)
 B(2845.7,4.8,25.36,.29,1.44,6.21,0x263d3d,6)
 S('R 17  /  SCHÖLLENEN',2845.52,4.82,25.36,5.7,.88,-Math.PI/2,0xffead1,0x263d3d)
}

// Nur überlebende, tatsächlich abgestellte Transporte erhalten den
// Marschbefehl. Sitznummer und ursprünglicher Personenname bleiben erhalten.
const fahrten={
 'swiss06/rampe':{kind:'truck',hp:230,phase:'B',nummer:50,rollen:['watch','foreman']},
 'swiss06/streife':{kind:'car',hp:137,phase:'C',nummer:56,rollen:['watch','patrol']}
}
export function passauftrag(s){
 const liste=[]
 for(const v of s.sw.konvoi){
  if(!werkverkehr(v.id)||v.defekt||!v.hp||v.zustand!=='Posten'||v.fahrt!==v.kurs.length)continue
  const [x,z]=zulauf[v.id.split('/')[1]].at(-1)
  if(Math.hypot(v.x-x,v.y,v.z-z)>.01)continue
  const sitze=v.sitze.map(i=>s.enemies[i]).filter(e=>e.hp>0&&!e.escaped&&e.board===v.id)
   .map(e=>({sitz:e.seat,person:e.posten,rolle:e.sw.rolle,hp:e.hp,helm:!!e.helmetOff,entwaffnet:!!e.disarmed}))
  if(sitze[0]?.sitz===0)liste.push({id:v.id,kind:v.kind,hp:v.hp,sitze})
 }
 return liste
}
export function passliste(liste){
 if(!Array.isArray(liste)||liste.length>2||new Set(liste.map(v=>v?.id)).size!==liste.length)return false
 return liste.every(v=>{
  if(!v||!werkverkehr(v.id))return false
  const p=fahrten[v.id]
  return v.kind===p.kind&&Number.isFinite(v.hp)&&v.hp>0&&v.hp<=p.hp&&
   Array.isArray(v.sitze)&&v.sitze.length>=1&&v.sitze.length<=2&&v.sitze.every((e,i)=>
    e&&e.sitz===i&&e.person==='swiss06/'+p.phase+'/'+(p.nummer+i)&&e.rolle===p.rollen[i]&&
    Number.isFinite(e.hp)&&e.hp>0&&e.hp<=85&&typeof e.helm==='boolean'&&typeof e.entwaffnet==='boolean')
 })
}

// Die beiden Passkurse benutzen dieselben Fahrbahnmitten und die echten
// Gefällsknicke der Kehre. Erst vor dem Portal trennen sich die Stellplätze.
export function passkurs(id){
 const wagen=id==='swiss06/rampe'
 return [[wagen?89:68,36,16.875],[116,36,16.875],[122,36,17.4],[125,36,18.7],[129.05263157894737,36,24.375],
  [148,42,52.5],[149.8,42,53.8],[152.5,42,54.1],[155,42,54.1],[157.6,42,53.7],
  [160.32558139534885,42,53],[216.06976744186048,51,-17.5],[221,51,-25],
  [230.04545454545453,51,-32.5],[324,65,-124.15],[328.2,65,-132.6],[331,65,-135.23],
  [339,65,-131.4],[348,65,-130.5],[362,65,-134.25],[378,65,wagen?-138:-130],
  [wagen?397:389,65,wagen?-138:-130]].map(([x,y,z])=>({x,y,z}))
}
export const passplan={anlass:'passstrasse',bleiben:true,tempo:5.65}
// Aus dem Stollen bereits in die Wartebucht auf der Brücke eingerückt.
// Nach dem Freigabefenster fährt die Kolonne auch ohne Spielerkontakt.
export function abfahrtszeit(s,v){
 const frueh=torwarnung(s)
 return (frueh?112:137)+(v.kind==='car'?2.9:0)
}
export function torwarnung(s){
 const funk=s.sw.funk
 return !!(funk.A||funk.B||funk.C||funk.D)
}
export function passstand(v){
 const kurs=passkurs(v.id),gleich=(a,b)=>a.x===b.x&&a.y===b.y&&a.z===b.z
 return gleich(kurs[0],v.ursprung)&&kurs.length===v.kurs.length+1&&v.kurs.every((p,i)=>gleich(p,kurs[i+1]))
}
