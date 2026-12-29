// Messung, Richtzeit und ballistische Gegenwehr am besetzten Fahrzeug.
// Ein Beobachter speichert nur zwei aufeinander folgende Sichtproben.
// Das Geschoss kennt nach dem Abfeuern weder den Kurs noch den nächsten Wegpunkt.
import {notice} from './combat.js'
import {add,angle,clear,clamp,dist,face,len,sound,vec,wall} from './space.js'
import {freieSicht,freieRichtung} from './dienst-sicht.js'
import {eigeneFahrt,fahrzeugMasse,panzerTreffer,aufFahrzeug} from './swiss-fuhrpark.js'
import {bewaffnet} from './swiss-eskorte.js'
import {dachAchse,dachProbe} from './swiss-dachstation.js'

// Reichweite, Geschossgeschwindigkeit, Kraft, Richtzeit, Nachladezeit, Schwenken.
const serien={
 boat:[265,339,11,1.17,3.72,1.8],
 heli:[255,445,9,1.19,3.78,2.46],
 snow:[211,367,17,1.37,4.11,1.62],
 tank:[207,325,47,1.49,5.05,.92],
 apc:[171,385,22,1.36,4.19,1.29]
}
// Absichtlich kein allgemeines Profil für Autos. Die Freigabe verlangt
// einen konkreten Dienstwagen, den Fahrer und seinen zweiten Sitz.
const begleitung=[124,366,5,1.13,8.36,2.17]
const werft=[176,366,7,1.31,4.67,2.17]
// Die kleinen, offenen Bootsgeschütze haben einen kürzeren wirksamen
// Bereich als die alte Einzelpatrouille. Das gilt auch für den Vorhalt.
const see=[185,339,7,1.27,4.16,1.8]
const daten=v=>bewaffnet(v)?begleitung:
 v.schuetze!=null&&v.id==='swiss06/streife'?werft:
 v.schuetze!=null&&(v.kind==='boat'||v.kind==='ferry')?see:serien[v.kind]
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
   const v=s.sw.konvoi.find(v=>v.id===q?.id),profil=v&&daten(v),auto=profil===begleitung
   const key=auto?q.id+'/'+q.nr:q?.id
   if(!profil||ids.has(key)||!valide(q.start)||!valide(q.dir)||
    !Number.isFinite(q.weg)||q.weg<0||q.weg>profil[0]+36||!v.salven||
    (auto?s.sw.n!==3||!Number.isSafeInteger(q.nr)||q.nr<1||q.nr>v.salven||q.nr<v.salven-2||
     q.schuetze!==v.sitze[1]||q.t>v.ausgeloest||(q.nr===v.salven)!==(q.t===v.ausgeloest)||
     v.ausgeloest-q.t<(v.salven-q.nr)*.14:q.t!==v.ausgeloest)||
    len(q.start,v)>6+(s.t-q.t)*(v.tempo+25)||
    Math.abs(Math.hypot(q.dir.x,q.dir.y,q.dir.z)-1)>1e-6||!sichereZahl(q.t,s.t+.001)||q.t<0||
    Math.abs((s.t-q.t)*profil[1]-q.weg)>.1)return false
   ids.add(key)
  }
 }
 for(const v of s.sw.konvoi){
  if(v.salven!=null&&(!daten(v)||!Number.isSafeInteger(v.salven)||v.salven<1||v.ausgeloest==null))return false
  if(v.folgeschuss!=null&&(!bewaffnet(v)||!v.salven||![1,2].includes(v.folgeschuss)||!v.sichtung))return false
  if(v.laden!=null&&(!sichereZahl(v.laden,s.t+(bewaffnet(v)?begleitung[4]+.66:5.06))||v.laden<0))return false
  if(!sichereZahl(v.warnung,s.t+1.51)||v.warnung<0)return false
  if(v.zielt!=null&&(typeof v.zielt!=='boolean'||v.zielt&&(!v.sichtung||!v.vorhalt||!sichereZahl(v.warnung,s.t+1.51))))return false
  if((v.sichtung!=null)!==(v.vorhalt!=null))return false
  if(v.sichtung!=null&&(!daten(v)||!valide(v.sichtung)||!sichereZahl(v.sichtung.t,s.t+.001)||v.sichtung.t<0))return false
  if(v.vorhalt!=null&&(!valide(v.vorhalt)||!v.sichtung||len(v.vorhalt,v.sichtung)>56))return false
  if(v.ausgeloest!=null&&(!v.salven||!sichereZahl(v.ausgeloest,s.t+.001)||v.ausgeloest<0))return false
 }
 return true
}
export function verloren(v){
 if(v.sichtung){delete v.sichtung;delete v.vorhalt;v.zielt=false}
 delete v.folgeschuss
}
export function bordziel(s,v,src,dt,emit,log){
 const ziel=eigeneFahrt(s),profil=daten(v),auto=profil===begleitung
 const land=v.anlass==='landjagd'||v.id==='swiss03/vorhut'
 const passend=auto||land?s.sw.n===3&&ziel?.id===(land?'car2':'car1'):['heli','tank'].includes(ziel?.kind)
 if(!profil||!passend||ziel.state!=='fahrt'||!ziel.hp){
  verloren(v);return false
 }
 const [reichweite,tempo,,dauer,intervall,drehen]=profil
 // Die Verstärkung sichert ihre Zufahrt. Hinter der Flanke übernehmen
 // die nächsten Stellungen, statt quer durch den eigenen Hof zu feuern.
 if(v.anlass==='werk'&&Math.abs(angle(face(v,ziel)-v.yaw))>1.76){
  verloren(v);return true
 }
 if(ziel.pave){
  const e=s.enemies[v.schuetze]
  if(v.schuetze==null||!v.hp||v.defekt||v.escaped||v.zustand==='abgesetzt'||
   !e?.hp||e.board!==v.id||e.stun>s.t||e.disarmed||e.burn){verloren(v);return true}
 }
 // Der Ursprung liegt innerhalb des eigenen Drehkranzes.
 const eigen=auto||ziel.pave||v.kind==='tank'||v.kind==='apc'?v.id:null
 const werk=ziel.kind==='tank',stufe=werk||auto?({easy:-1,normal:0,hard:1})[s.difficulty]||0:0
 const p={x:ziel.x,y:ziel.y+(auto?1.18:ziel.kind==='heli'?1.59:1.46),z:ziel.z}
 const d=len(src,p)
 // Der Begleitheli hat sein Geschütz auf der Martin zugewandten Seite.
 // Bei der gegenläufigen Kurve schirmt der eigene Rumpf das Ziel ab.
 const rueckseite=v.kind==='heli'&&Math.abs(angle(face(src,p)-v.yaw+Math.PI/2))>1.46
 // Eine Warnung darf nur aus dem durch die rechte Tür bestreichbaren
 // Sektor kommen. Die abschliessende Schussprobe prüft ihn erneut.
 const seitlich=angle(face(ziel,src)-ziel.yaw-Math.PI/2)
 const hoch=Math.atan2(src.y-p.y,dist(ziel,src))
 const front=ziel.pave?.station==='bug'
 const blind=front?Math.abs(angle(face(ziel,src)-ziel.yaw))>.90||hoch<-.86||hoch>.22:
  ziel.kind==='heli'&&(seitlich< -1.33||seitlich>1.28||hoch< -1.29||hoch>.47)
 // Flacher Sockel an Deck. Über dem Anschlag des Bootsgeschützes
 // kann auch ein bereits erfasstes Ziel nicht weiter beschossen werden.
 if(blind||profil===see&&hoch<-.22||d>reichweite||d<5||rueckseite||v.zustand==='abdrehen'||!vorhanden(s,v)){verloren(v);return true}
 const t=s.t
 if(!v.sichtung||t-v.sichtung.t>=.073||werk&&v.zielt||auto&&v.zielt){
  if(!freieSicht(s,src,p,false,eigen)){verloren(v);return true}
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
 const pitch=Math.atan2(q.y-src.y,dist(src,q))
 v.pitch=auto?clamp(v.pitch+clamp(pitch-v.pitch,-dt,dt),-.17,.45):pitch
 // Beim Vorbeiziehen dreht die Station bereits. Nur nach dem Spurwechsel
 // im rückwärtigen Sektor und mit fahrbereitem Geschütz gibt es eine Salve.
 if(auto&&(v.geleit.absicht!=='voraus'||v.speed<4||d<10||Math.abs(angle(face(src,p)-v.yaw))<2.37||
   v.waffenausfall||v.defekt||v.door||Math.abs(pitch-v.pitch)>.07)){
  v.zielt=false;delete v.folgeschuss;return true
 }
 // Sichtverlust löscht die vorbereitete Folge. Nach einer vollständigen
 // Salve bleibt dem Fahrer eine längere Pause bis zur nächsten Warnung.
 if(t<(v.laden??0)||Math.abs(delta)>.17||!v.sichtung)return true
 if(!v.zielt&&!v.folgeschuss){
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
 const rohr=auto&&dachAchse(v)
 const richtung=auto?rohr.richtung:vec(v.turret+Math.sin(phase)*streuung,v.pitch+Math.cos(3*phase)*streuung*.78)
 const mündung=auto?rohr.start:add(src,richtung,panzer?4.34:v.kind==='apc'?3.93:.66)
 if((auto?dachProbe(s,v).body:!clear(s,src,mündung,.03,false,eigen))||!freieSicht(s,mündung,p,false,eigen)||
   !freieRichtung(s,s.enemies[v.sitze[1]],mündung,richtung,len(mündung,q))){verloren(v);return true}
 const salve=s.sw.ride.beschuss??=[]
 const schuss={id:v.id,t,start:mündung,dir:richtung,weg:0}
 salve.push(schuss)
 v.ausgeloest=t;v.laden=t+intervall-(stufe>0?.25:0);v.zielt=false;v.salven=(v.salven||0)+1
 if(auto){
  schuss.nr=v.salven;schuss.schuetze=v.sitze[1]
  v.folgeschuss=(v.folgeschuss??3)-1
  if(v.folgeschuss)v.laden=t+.158
  else{delete v.folgeschuss;v.laden=t+intervall-stufe*.65}
 }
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
  const [reichweite,tempo,kraft]=daten(von)
  const start=add(q.start,q.dir,q.weg),d=dt*tempo
  const h=wall(s,start,q.dir,d)
  const kontakt=v?.hp?aufFahrzeug(v,start,q.dir,h.d):Infinity
  if(kontakt<h.d){
   const faktor=v.kind!=='heli'?1:s.difficulty==='easy'?.60:s.difficulty==='hard'?1.06:.84
   panzerTreffer(s,v,kraft*faktor*(v.pave?.72:1),q.dir,emit)
   const ort=add(start,q.dir,kontakt)
   log(s,q.id,'Treffer · '+v.id,bewaffnet(von)?ort:v)
   if(bewaffnet(von))emit({type:'impact',mat:'metal',pos:ort,force:5})
   sound(emit,'metal',punkt(v))
   liste.splice(j,1)
  }else if(h.body||q.weg+d>reichweite+36){
   if(h.body)emit({type:'impact',mat:h.body.mat,pos:h.at,force:5})
   liste.splice(j,1)
  }else q.weg+=d
 }
}
