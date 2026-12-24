// Die ursprünglichen Laufnummern und Höhen bleiben in jedem Kern erhalten.
// Nur verlegte Läufe abbilden. Ein altes Save vor dem Personalportal darf
// nie in der Werkstatt landen, auch wenn dort ein Punkt näher liegen sollte.
import {untergrund} from './swiss-karte.js'
import {stand} from './space.js'

const alt=[
 // Start x, z, Höhe, Laufversatz, Lauflänge und Höhe des letzten Austritts.
 ['Treppenfuss',-68,75.5,10,-1.2,-7.1,18],
 ['Verteiler West',-53,56,18,-1.35,-7.6,26],
 ['Wartungsschleuse',42,8.5,36,0,5.3,26]
]
function versetzen(s,m,p){
 const passt=q=>Math.abs(untergrund(m,q.x,q.z,q.y)-q.y)<.19&&stand(s,q.x,q.y,q.z,.34,1.85)
 const platz=q=>{
  if(!passt(q))return false
  Object.assign(p,{x:q.x,y:q.y,z:q.z})
  if(p===s.p)Object.assign(p,{vy:0,ground:true})
  return true
 }
 for(const [name,x,z,y,versatz,dz,Y] of alt){
  const n=Y<y?3:2,richtung=Math.sign(dz),l=Math.abs(dz),u=(p.z-z)*richtung
  if(u<-.08||u>n*l+(n-1)*1.8+.08||Math.abs(p.x-x)>2.75)continue
  if(n===3&&!s.sw.adlerauge.zug?.gesichert)return false
  const i=Math.min(n-1,Math.max(0,Math.floor((u+.9)/(l+1.8))))
  const t=Math.min(1,Math.max(0,(u-i*(l+1.8))/l))
  if(Math.abs(p.y-y-(Y-y)*(i+t)/n)>.28)continue
  const a=m.nodes[name+' · Lauf '+(i+1)],b=m.nodes[name+' · Austritt '+(i+1)]
  const seite=Math.max(-.7,Math.min(.7,p.x-x-(i%2?versatz:0)))
  return platz({x:a.x+seite,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})||platz(t<.5?a:b)
 }
 if(passt(p))return true
 // Zusätzliche Laibungen am Hof und an der Werkstatt. Seiten der jeweiligen
 // Schleuse beibehalten. Die nächste freie Standfläche wird radial gesucht.
 const hof=p.y===10&&p.x>=-62&&p.x<=-39&&p.z>=86&&p.z<=101
 const rueck=s.sw.adlerauge.zug?.gesichert&&p.x>=39.4&&p.z>=3&&p.z<=81
 const innen=p.x>=-80&&p.x<30&&p.z>8&&p.z<97
 if(!hof&&!rueck&&!innen)return true
 for(let j=1;j<=40;j++)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,x=p.x+j*.1*Math.cos(a),z=p.z+j*.1*Math.sin(a)
  if(hof&&(z-97)*(p.z-97)<0||rueck&&x<39.4||!rueck&&x>=39)continue
  if(platz({x,y:p.y,z}))return true
 }
 return false
}

export function migriereSonnrain(s,m){
 if(m.n!==13)return true
 const a=s.sw.adlerauge
 if(!a||a.bunker!==undefined)return a?.bunker===1
 if(!Array.isArray(s.enemies)||!Array.isArray(s.sw.doors)||s.sw.doors.length!==6)return false
 // Der unveränderte Boden hinter dem Personalportal ist für einen
 // Altstand ohne Evakuierung ebenso wenig ein gültiger Einstieg.
 if(!a.zug?.gesichert&&s.p.x>=39.4&&s.p.z>=3&&s.p.z<=81)return false
 if(!versetzen(s,m,s.p))return false
 for(const e of s.enemies){
  if(e.id>=10)continue
  if(e.sw.herkunft==='Unteres Aussenpodest')e.sw.herkunft='Verteilerpodest'
  if(e.hp>0&&!versetzen(s,m,e))return false
  e.route=[]
 }
 a.bunker=1
 return true
}
