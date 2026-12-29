import {bezirke84,haeuser86,imBesitz,ausbau86} from './werkhof-felder85.js'
import {module82,deckungNeu,bauplan,bauen,bauPause} from './werkhof-basis82.js'
import {vorrat86} from './werkhof-posten86.js'
import {ort87} from './werkhof-abwehr87.js'
import {active} from './combat.js'
import {sound,dist,eyes,clear} from './space.js'
import {schaden86} from './werkhof-treffer86.js'
import {buche} from './werkhof-kasse.js'

export const lager88=h=>h.lager88??=Array.from({length:5},()=>({munition:0,material:0}))
export function einlagern88(h,w){
 const q=lager88(h)[w.rueck?4:w.bezirk],st=w.stufe-4
 q.munition=Math.min(60,q.munition+st*(w.bezirk===0?3:1))
 q.material=Math.min(60,q.material+st*(w.bezirk===1?3:1))
}
// Die Besatzung lässt sich einmal pro Fahrt per Funk bergen.
// Daneben können Soldaten den LKW vor Ort kostenlos instand setzen.
export function bergen88(h,id,emit){
 const w=h.konvoi87?.find(w=>w.bezirk===id&&!w.hp&&!w.fertig)
 if(!w||w.gerettet88||!buche(h,-450,'LKW bergen','reparatur',null,id))return false
 w.hp=w.maxHp;w.gerettet88=true;w.ankunft=h.zeit+1.5
 sound(emit,'hofRettung88',w)
 return true
}
export function feldhilfe88(h,id,emit,auto=false){
 const q=lager88(h)[id]
 if(!q||id!==4&&!imBesitz(h,bezirke84[id]))return 0
 let n=0,bau=false
 for(const b of h.versorgung.bauten||[]){
  if((b.revier85??4)!==id)continue
  const m=module82[b.art],max=vorrat86(b),p=ort87(b)
  if(m.mobil&&p!==b&&p.hp<p.max&&q.material){
   p.hp=Math.min(p.max,p.hp+300);q.material--;n++
  }
  const art=m.höhe?'material':'munition'
  if(q[art]&&b.rest<max&&(!auto||b.rest<max*.35)){
   b.rest=Math.min(max,b.rest+Math.ceil(max*.5));q[art]--;n++;bau||=!!m.höhe
   if(auto)break
  }
 }
 const ort=id===4?{x:0,z:7}:bezirke84[id]
 for(const e of h.soldaten87){
  if(!q.munition)break
  if(!e.hp||dist(ort,e)>18||e.reserve88>=4&&e.mag===e.magMax||auto&&e.reserve88>1&&e.mag)continue
  e.mag=e.magMax;e.reserve88=4;e.reload=0;q.munition--;n++
 }
 if(bau)deckungNeu(h)
 if(n){h.bauNr=(h.bauNr||0)+1;sound(emit,'hofLieferung86')}
 return n
}
// Die Garage stellt die Fahrzeuge im regionalen Baufeld bereit.
// Auch Bestellungen aus der Ferne belegen einen regulären Platz.
export function feldgarage88(s,id,art,emit){
 const h=s.hof,r=bezirke84[id],q=haeuser86[id]
 if(!r||!imBesitz(h,r)||ausbau86(h.versorgung,id)<8||!module82[art]?.mobil||!bauPause(s))
  return {sperre:'Fahrzeuggarage ab Stufe 8 in der Baupause'}
 const punkte=[]
 for(let d=4;d<=10;d+=3)for(const a of [-1,1])for(const x of [0,-3,3,-6,6]){
  const p={x:q.x+x,y:0,z:q.z+d*a,yaw:a<0?0:Math.PI}
  if(Math.abs(p.x-r.x)<=18&&Math.abs(p.z-r.z)<=15)punkte.push(p)
 }
 for(const p of punkte){
  const angebot=bauplan(s,art,p)
  if(angebot.teil?.revier85!==id||angebot.sperre)continue
  if(emit){
   if(!bauen(s,art,p))return {sperre:'Stellplatz belegt'}
   sound(emit,'hofMotor87',p)
  }
  return angebot
 }
 return {sperre:'Stellplätze, Guthaben und Freigabe prüfen'}
}
export function standort88(s,emit){
 const h=s.hof
 if(h.phase!=='welle')return
 if(h.plan.blockade88){
  if(!h.blockiert88){h.blockiert88=true;sound(emit,'hofBlockade88')}
  return
 }
 if(!h.reviere84||h.dienst88>h.zeit)return
 h.dienst88=h.zeit+2
 for(const r of bezirke84){
  const id=r.id,st=ausbau86(h.versorgung,id)
  if(st<8||!imBesitz(h,r))continue
  const q=lager88(h)[id]
  if(id===1&&q.material&&!(h.garage88>h.zeit)){
   // Die Westwerkstatt baut zerstörte Fahrwerke aus Material neu auf.
   for(const b of h.versorgung.bauten||[])if(module82[b.art].mobil&&b.revier85===id){
    const v=ort87(b)
    if(v!==b&&v.hp===0){
     v.hp=v.max;q.material--;h.garage88=h.zeit+12;sound(emit,'hofRettung88',v);break
    }
   }
  }
  if(st<9)continue
  feldhilfe88(h,id,emit,true)
  const letzte=h.luftwache88?.[id]
  if(!q.munition||letzte&&h.zeit-letzte.ab<12)continue
  const p=haeuser86[id],start={x:p.x,y:19,z:p.z}
  const ziel=s.enemies.find(e=>active(s,e)&&!e.escaped&&dist(e,r)<28&&clear(s,start,eyes(e),.2))
  if(!ziel)continue
  const end=eyes(ziel)
  ;(h.luftwache88??=[])[id]={ab:h.zeit,start,end}
  q.munition--;sound(emit,'hofAbwurf88',start)
  schaden86({bezirk:id},s,ziel,st===10?230:160,end,'steinwaechter',emit,{owner:'player',direct:true,hofWaffe:'drohne88',source:start})
  emit({type:'trace',id:'m2',start,end,load:'tracer'})
 }
}
