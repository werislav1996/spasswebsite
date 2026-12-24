// Ein Ziel und eine Vorwarnung pro Angriff. Ein Sitzplatz bleibt seiner
// Person zugeordnet, auch wenn der Nachbarsitz leer ist.
import {angle,clamp,clear,eyes,face,len,smokeFree,sound,wall} from './space.js'
import {achse} from './swiss-fahrzeugrahmen.js'
import {techniker,wagen,bilanz} from './swiss-adlerauge-zug.js'
import {drohneZurueck} from './swiss-adlerauge-drohnen.js'

export const gescheitert='Einsatz gescheitert – Alle Zivilisten sind tot'
export function niederlage(s,emit){
 const a=s.sw.adlerauge,q=a.zug
 if(q.verloren||s.mode!=='play')return
 q.verloren=true;q.angriff=null;q.alarm=null;q.v=0
 a.warnung=null
 for(const e of s.enemies.slice(10)){e.wind=0;e.aim=null;e.schaltet=false}
 for(const v of s.sw.konvoi)v.angriff=false
 s.mode='dead';s.died=s.t
 drohneZurueck(s,emit)
 a.drohnen.angriff=null
 emit({type:'hint',text:gescheitert,duration:4})
 emit({type:'dead',grund:gescheitert})
}

export function gefahrText(q){
 const a=q.angriff
 if(!a)return ''
 const ort=['West','Viadukt','Ost'][q.phase]
 const ziel=a.art==='perron'?'Perron · Schütze':
  'Wagen '+(a.ziel+1)+' · '+(a.art==='ladung'?'Sprengladung':a.quelle.endsWith('heliAngriff')?'Heli':'Panzer')
 return ort+' · '+ziel+' · '+Math.ceil(Math.max(0,a.bis-q.zeit))+' s'
}
const besetzt=(q,j)=>q.personen.some(p=>p.wagen===j&&p.status==='an Bord')
function sicht(s,q,a,perron){
 if(a.art==='perron'){
  if(q.phase||!perron.includes(a.quelle)||q.passagiere[a.ziel]>=.89||
     q.personen[a.ziel].status!=='unterwegs')return
  const von=eyes(s.enemies[a.quelle]),p=techniker(q,a.ziel)
  const ziel={x:p.x,y:p.y+(q.personen[a.ziel].deckung?.93:1.24),z:p.z}
  if(clear(s,von,ziel)&&smokeFree(s,von,ziel))return {von,ziel}
  return
 }
 // Die Besatzung muss das Signal noch bedienen bzw. das Geschütz noch
 // ausrichten können. Der tatsächliche erste Strahlkontakt entscheidet,
 // welcher Wagen getroffen wird. Das Portal schirmt den eingefahrenen Zug ab.
 if(!q.alarm?.quellen.includes(a.quelle)||!besetzt(q,a.ziel))return
 const kfz=typeof a.quelle==='string'
 const v=kfz&&s.sw.konvoi.find(v=>v.id===a.quelle)
 if(kfz?!v?.angriff:q.alarm.rest>0||!s.enemies[a.quelle]?.schaltet)return
 const von=kfz?(v.kind==='heli'?achse(v,0,0,-.14):achse({...v,yaw:v.turret},0,-2.96,2.78)):eyes(s.enemies[a.quelle])
 const w=wagen(q,a.ziel)
 for(const x of [w.x,w.x+4,w.x-4]){
  const p={x,y:w.y+.32,z:w.z},d=len(von,p)
  const u={x:(x-von.x)/d,y:(p.y-von.y)/d,z:(p.z-von.z)/d}
  const hit=wall(s,von,u,d,undefined,false,null,null,v?.id)
  if(hit.body?.kind==='werksbahn'&&hit.body.x===w.x&&smokeFree(s,von,hit.at))return {von,ziel:hit.at}
 }
}

function* kandidaten(q,perron){
 // Am Westperron bleiben die Nachzügler am längsten ungeschützt.
 if(q.phase===0)for(const quelle of perron){
  for(let ziel=7;ziel>=0;ziel--)if(q.passagiere[ziel]>.04)yield {art:'perron',quelle,ziel}
 }
 if(!q.alarm)return
 for(const quelle of q.alarm.quellen){
  const art=typeof quelle==='string'?'geschuetz':'ladung'
  if(art==='ladung'&&q.alarm.rest>0)continue
  for(const ziel of [0,1])if(besetzt(q,ziel))yield {art,quelle,ziel}
 }
}
function vorwarnen(s,q,perron,emit){
 if(q.zeit<q.nachladen||q.zeit<9)return
 for(const a of kandidaten(q,perron)){
  const treffer=sicht(s,q,a,perron)
  if(!treffer)continue
  const dauer={easy:11,normal:9,hard:7.5}[s.difficulty]??9
  q.angriff={...a,ab:q.zeit,bis:q.zeit+dauer}
  if(a.art==='perron')q.personen[a.ziel].deckung=1.85
  sound(emit,a.art==='perron'?'scopeWarn':'heavyWarn',treffer.von,a.art==='perron'?'rifle':'lmg')
  emit({type:'hint',text:gefahrText(q),duration:2.6})
  return
 }
}

export function angriffSchritt(s,q,emit,perron,dt){
 const a=q.angriff
 if(!a)return vorwarnen(s,q,perron,emit)
 const hit=sicht(s,q,a,perron)
 if(!hit){
  if(a.art==='perron')q.personen[a.ziel].deckung=0
  q.angriff=null
  return
 }
 const {von,ziel}=hit
 if(a.art==='perron'){
  const e=s.enemies[a.quelle]
  e.yaw+=clamp(angle(face(von,ziel)-e.yaw),-4.8*dt,4.8*dt)
 }
 if(q.zeit<a.bis)return
 q.angriff=null;q.nachladen=q.zeit+1.95
 const fuss=a.art==='perron'
 emit({type:'hostile',pos:von,end:ziel,time:s.t,id:fuss?'rifle':'lmg',
  attacker:typeof a.quelle==='number'?a.quelle:s.sw.konvoi.find(v=>v.id===a.quelle).sitze[1]})
 if(!fuss){
  emit({type:'boom',pos:ziel,klasse:1,ball:.72,mat:'metal'})
  sound(emit,'explode',ziel,{klasse:1,ball:.72})
  if(q.schutz[a.ziel]>0){
   const rest=--q.schutz[a.ziel]
   emit({type:'hint',text:'Wagen '+(a.ziel+1)+' · Schutz '+rest+'/2',duration:2.4})
   return
  }
 }
 const p=fuss?q.personen[a.ziel]:q.personen.find(p=>p.wagen===a.ziel&&p.status==='an Bord')
 if(!p||p.status==='tot'||p.status==='gerettet')return
 p.status='tot';p.deckung=0
 const {leben}=bilanz(q)
 if(!leben)return niederlage(s,emit)
 emit({type:'hint',text:'Techniker verloren · Am Leben '+leben+'/8',duration:2.7})
}
