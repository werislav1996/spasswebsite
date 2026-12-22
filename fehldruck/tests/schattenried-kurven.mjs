// Hüllkurven aus dem laufenden Spiel. Trennachsen des gedrehten Wagens
// und der Hindernisse, einschliesslich der übrigen Fahrzeuge und Wracks.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {achse,fahrzeugMasse,fuhrparkSperre} from '../swiss-fuhrpark.js'
import {obstacle,stand,dist} from '../space.js'

const {w,h,d}=fahrzeugMasse('van')
function kontakt(a,b){
 const dx=b.x-a.x,dz=b.z-a.z
 const winkel=a.yaw-(b.yaw||0)
 const c=Math.abs(Math.cos(winkel)),s=Math.abs(Math.sin(winkel))
 const quer=t=>Math.abs(dx*Math.cos(t)+dz*Math.sin(t))
 const tief=t=>Math.abs(dz*Math.cos(t)-dx*Math.sin(t))
 return quer(a.yaw)*2<w+c*b.w+s*b.d&&tief(a.yaw)*2<d+s*b.w+c*b.d&&
  quer(b.yaw||0)*2<b.w+c*w+s*d&&tief(b.yaw||0)*2<b.d+s*w+c*d
}
export function fahrprobe(m){
 const fest=m.solids.filter(b=>!b.floor&&b.high>.23&&b.low<h&&b.right>-71&&b.left< -27&&b.front>-14&&b.back<112)
 const spur=[]
 let letzte=-1
 function pruefe(s){
  const f=s.sw.flugplatz,v=f.wagen
  if(v.strecke===letzte)return
  letzte=v.strecke
  for(const x of [-.94,0,.94]){
   const q=achse(v,x,-2.64)
   assert(stand(s,q.x,0,q.z,.16,2.42,b=>b.fahrzeug===v.id),'Vorderachse '+JSON.stringify(q))
  }
  for(const b of fest){
   const k=obstacle(s,b)
   if(k&&k.low<h&&k.high>.23&&kontakt(v,k))assert.fail('Karosserie '+JSON.stringify(v)+' in '+JSON.stringify(k))
  }
  for(const b of fuhrparkSperre(s,false)){
   if(b.fahrzeug===v.id||b.low>=h||b.high<=.23)continue
   const auto=s.sw.konvoi.find(q=>q.id===b.fahrzeug)
   if(auto)assert(!kontakt(v,{...auto,...fahrzeugMasse(auto.kind)}),'Zusammenstoss '+auto.id+' bei '+v.strecke)
  }
  if(!spur.length||dist(spur.at(-1),v)>.16||Math.abs(v.z+10.5)<.001)spur.push({x:v.x,z:v.z,yaw:v.yaw})
 }
 return {pruefe,spur}
}
export function zeichnen(m,a,b){
 const r=x=>+x.toFixed(2)
 const punkt=p=>r(p.x)+','+r(p.z)
 const kurve=({spur},farbe)=>{
  assert(spur.length>500&&Math.abs(spur.at(-1).z+10.5)<.01)
  return '<g fill="'+farbe+'" stroke="'+farbe+'">'+
   spur.filter((_,i)=>i%3===0).map(p=>'<polygon fill-opacity=".09" stroke="none" points="'+
    [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>punkt(achse(p,x*w/2,z*d/2))).join(' ')+'"/>').join('\n')+
   '<polyline fill="none" stroke-width=".38" points="'+spur.map(punkt).join(' ')+'"/></g>'
 }
 const hindernis=m.solids.filter(q=>q.kind==='swall'&&q.high>.23&&q.low<h&&q.x>=-81&&q.x<=-20&&q.z>-17&&q.z<111)
 const bild=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-89 -27 84 147" width="672" height="1176">
 <rect x="-89" y="-27" width="84" height="147" fill="#13222e"/>
 <g font-family="system-ui" font-size="2.3" fill="#e9eff3">
 <text x="-85" y="-21" font-size="3.3" font-weight="bold">SCHATTENRIED / DIENSTWAGEN</text>
 <text x="-85" y="-16.8">Hüllkurven · 2,18 × 5,70 m · 120 Hz</text>
 <text x="-62" y="-9">Werkbucht</text>
 <text x="-83" y="54" fill="#ffc75a">Rollweg</text>
 <text x="-68" y="23" fill="#75dfd0">Schutzspur</text>
 <text x="-26" y="61">Knoten 60</text>
 <text x="-23" y="76">Halt 75</text>
 <text x="-25" y="109">Vorfeld</text>
 <text x="-84" y="112">10 m</text>
 <path stroke="#e9eff3" stroke-width=".4" d="M-84 107 h10 M-84 106 v2 M-74 106 v2"/>
 </g>
 <g fill="#768ba1">${hindernis.map(q=>'<rect x="'+r(q.left)+'" y="'+r(q.back)+'" width="'+q.w+'" height="'+q.d+'"/>').join('')}</g>
 ${kurve(a,'#ffc75a')}${kurve(b,'#75dfd0')}
 <g stroke="#fff" stroke-width=".4"><path d="M-35 72.15 h8"/><circle fill="none" cx="-31" cy="60" r="1.5"/><circle fill="#fff" cx="-31" cy="75" r=".6"/></g>
</svg>\n`
 const ziel=new URL('../previews/schattenried-11/',import.meta.url)
 mkdirSync(ziel,{recursive:true})
 writeFileSync(new URL('dienstwagen.svg',ziel),bild)
}
