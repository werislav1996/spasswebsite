// Messung, Richtzeit und ballistische Gegenwehr am besetzten Fahrzeug.
// Ein Beobachter speichert nur zwei aufeinander folgende Sichtproben.
// Das Geschoss kennt nach dem Abfeuern weder den Kurs noch den nächsten Wegpunkt.
import {notice} from './combat.js'
import {add,angle,clear,clamp,dist,face,len,sound,vec,wall} from './space.js'
import {eigeneFahrt,fahrzeugMasse,fahrzeugSchaden,aufFahrzeug} from './swiss-fuhrpark.js'

// Reichweite, Geschossgeschwindigkeit, Kraft, Richtzeit, Nachladezeit, Schwenken.
const serien={
 boat:[265,339,11,1.17,3.72,1.8],
 heli:[255,445,9,1.19,3.78,2.46],
 snow:[211,367,17,1.37,4.11,1.62],
 tank:[207,325,47,1.49,5.05,.92],
 apc:[171,385,22,1.36,4.19,1.29]
}
const punkt=({x,y,z})=>({x,y,z})
const sichereZahl=(x,b)=>Number.isFinite(x)&&Math.abs(x)<=b
const valide=p=>p&&sichereZahl(p.x,9000)&&sichereZahl(p.y,1700)&&sichereZahl(p.z,9000)
const vorhanden=(s,v)=>v.sitze.some(k=>s.enemies[k]?.board===v.id&&s.enemies[k].hp>0)
export function abwehrGueltig(s){
 if(!Array.isArray(s.sw.konvoi)||s.sw.konvoi.some(v=>!v||typeof v.id!=='string'))return false
 const a=s.sw.ride.beschuss
 if(a!==undefined){
  if(!Array.isArray(a)||a.length>12)return false
  const ids=new Set()
  for(const q of a){
   const v=s.sw.konvoi.find(v=>v.id===q?.id),profil=v&&serien[v.kind]
   if(!profil||ids.has(q.id)||!valide(q.start)||!valide(q.dir)||
    !Number.isFinite(q.weg)||q.weg<0||q.weg>profil[0]+36||q.t!==v.ausgeloest||!v.salven||
    len(q.start,v)>6+(s.t-q.t)*(v.tempo+25)||
    Math.abs(Math.hypot(q.dir.x,q.dir.y,q.dir.z)-1)>1e-6||!sichereZahl(q.t,s.t+.001)||q.t<0||
    Math.abs((s.t-q.t)*profil[1]-q.weg)>.1)return false
   ids.add(q.id)
  }
 }
 for(const v of s.sw.konvoi){
  if(v.salven!=null&&(!serien[v.kind]||!Number.isSafeInteger(v.salven)||v.salven<1||v.ausgeloest==null))return false
  if(v.laden!=null&&(!sichereZahl(v.laden,s.t+5.06)||v.laden<0))return false
  if(!sichereZahl(v.warnung,s.t+1.51)||v.warnung<0)return false
  if(v.zielt!=null&&(typeof v.zielt!=='boolean'||v.zielt&&(!v.sichtung||!v.vorhalt||!sichereZahl(v.warnung,s.t+1.51))))return false
  if((v.sichtung!=null)!==(v.vorhalt!=null))return false
  if(v.sichtung!=null&&(!serien[v.kind]||!valide(v.sichtung)||!sichereZahl(v.sichtung.t,s.t+.001)||v.sichtung.t<0))return false
  if(v.vorhalt!=null&&(!valide(v.vorhalt)||!v.sichtung||len(v.vorhalt,v.sichtung)>56))return false
  if(v.ausgeloest!=null&&(!v.salven||!sichereZahl(v.ausgeloest,s.t+.001)||v.ausgeloest<0))return false
 }
 return true
}
export function verloren(v){if(v.sichtung){delete v.sichtung;delete v.vorhalt;v.zielt=false}}
export function bordziel(s,v,src,dt,emit,log){
 const ziel=eigeneFahrt(s),profil=serien[v.kind]
 if(!ziel||!profil||!['heli','tank'].includes(ziel.kind)||ziel.state!=='fahrt'||!ziel.hp){
  verloren(v);return false
 }
 const [reichweite,tempo,,dauer,intervall,drehen]=profil
 const werk=ziel.kind==='tank',stufe=werk?({easy:-1,normal:0,hard:1})[s.difficulty]||0:0
 const p={x:ziel.x,y:ziel.y+(ziel.kind==='heli'?1.59:1.46),z:ziel.z}
 const d=len(src,p)
 // Der Begleitheli hat sein Geschütz auf der Martin zugewandten Seite.
 // Bei der gegenläufigen Kurve schirmt der eigene Rumpf das Ziel ab.
 const rueckseite=v.kind==='heli'&&Math.abs(angle(face(src,p)-v.yaw+Math.PI/2))>1.46
 // Eine Warnung darf nur aus dem durch die rechte Tür bestreichbaren
 // Sektor kommen. Die abschliessende Schussprobe prüft ihn erneut.
 const seitlich=angle(face(ziel,src)-ziel.yaw-Math.PI/2)
 const hoch=Math.atan2(src.y-p.y,dist(ziel,src))
 const blind=ziel.kind==='heli'&&(seitlich< -1.33||seitlich>1.28||hoch< -1.29||hoch>.47)
 if(blind||d>reichweite||d<5||rueckseite||v.zustand==='abdrehen'||!vorhanden(s,v)){verloren(v);return true}
 const t=s.t
 if(!v.sichtung||t-v.sichtung.t>=.073||werk&&v.zielt){
  if(!clear(s,src,p)){verloren(v);return true}
  const alt=v.sichtung,seit=alt?t-alt.t:0
  const q=punkt(p)
  // Der Schütze führt nur im kurzen Fenster vor. Ein Richtungswechsel
  // oder Bremsen nach dem Mündungsblitz lässt die Salve vorbeigehen.
  if(alt&&seit>0&&seit<.19){
   const vorlauf=d/tempo+seit*.47
   for(const k of ['x','y','z'])q[k]+=clamp((p[k]-alt[k])/seit,-33,33)*vorlauf
  }
  v.sichtung={...p,t};v.vorhalt=q
 }
 const q=v.vorhalt,delta=angle(face(src,q)-v.turret)
 v.turret=angle(v.turret+clamp(delta,-drehen*dt,drehen*dt))
 v.pitch=Math.atan2(q.y-src.y,dist(src,q))
 if(t<(v.laden??0)||Math.abs(delta)>.17||!v.sichtung)return true
 if(!v.zielt){
  v.zielt=true;v.warnung=t+Math.min(1.5,dauer-(werk?.16:0)-stufe*.16)
  sound(emit,'heavyWarn',src,'lmg')
  log(s,v.id,'Aufgeschaltet',src)
  return true
 }
 if(t<v.warnung||Math.abs(delta)>.038)return true
 // Nur die tatsächlich ausgerichtete Waffe kann feuern. Die Streuung
 // hängt von der Fahrzeugbewegung ab und ist nach einem Laden identisch.
 const panzer=v.kind==='tank',phase=(v.salven||0)*2.39996+v.sitze[1]*1.53
 const streuung=(panzer?.006:.011)+Math.min(.008,Math.abs(v.speed)*.00038)
 const richtung=vec(v.turret+Math.sin(phase)*streuung,v.pitch+Math.cos(3*phase)*streuung*.78)
 const mündung=add(src,richtung,panzer?4.34:v.kind==='apc'?3.93:.66)
 if(!clear(s,src,mündung)||!clear(s,mündung,p)){verloren(v);return true}
 const salve=s.sw.ride.beschuss??=[]
 salve.push({id:v.id,t,start:mündung,dir:richtung,weg:0})
 v.ausgeloest=t;v.laden=t+intervall-(stufe>0?.25:0);v.zielt=false;v.salven=(v.salven||0)+1
 log(s,v.id,'Bordschuss',mündung)
 notice(s,mündung,panzer?175:111,false,'shot',v.sitze[1])
 emit({type:'hostile',flight:true,id:panzer?'m82':'lmg',pos:mündung,time:t,attacker:v.sitze[1]})
 return true
}
export function gegenflug(s,dt,emit,log){
 const liste=s.sw.ride?.beschuss
 if(!liste?.length)return
 const v=eigeneFahrt(s)
 for(let j=liste.length-1;j>=0;j--){
  const q=liste[j],von=s.sw.konvoi.find(v=>v.id===q.id)
  const [reichweite,tempo,kraft]=serien[von.kind]
  const start=add(q.start,q.dir,q.weg),d=dt*tempo
  const h=wall(s,start,q.dir,d)
  if(v?.hp&&aufFahrzeug(v,start,q.dir,h.d)<h.d){
   const faktor=v.kind!=='heli'?1:s.difficulty==='easy'?.60:s.difficulty==='hard'?1.06:.84
   fahrzeugSchaden(s,v,kraft*faktor,emit)
   log(s,q.id,'Treffer · '+v.id,v)
   sound(emit,'metal',punkt(v))
   liste.splice(j,1)
  }else if(h.body||q.weg+d>reichweite+36){
   if(h.body)emit({type:'impact',mat:h.body.mat,pos:h.at,force:5})
   liste.splice(j,1)
  }else q.weg+=d
 }
}
