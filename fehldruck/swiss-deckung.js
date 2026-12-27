import {gefahr,geschuetzt} from './dienst-schutz.js'
// Die Kanten gehören zum konkreten Baukörper, nicht zum Zellmittelpunkt.
// Nur dessen unbewegliche Form wird wiederverwendet. Sicht, Standfläche,
// freie Flanke und Belegung hängen von der laufenden Partie ab.
import {karte,indexiere} from './swiss-karte.js'
import {clear,dist,eyes,stand,add,face,vec} from './space.js'
import {floorAt} from './layout.js'

const kanten=new WeakMap()
function vorbereiten(m){
 const liste=[]
 for(const b of m.solids){
  if(!['swall','sbau','sprop','sflug'].includes(b.kind)||b.h<.84||b.mat==='glass'||b.floor||b.strahl)continue
  for(const gedreht of [false,true]){
   const r=(gedreht?b.d:b.w)*.5,t=(gedreht?b.w:b.d)*.5
   if(r<.46||t>4.5)continue
   for(const a of [-1,1])for(const u of [-1,1]){
    const seite=(t+.57)*a,ende=(r-Math.min(.68,r*.81))*u
    const p=(x,z)=>({x:b.x+(gedreht?z:x),z:b.z+(gedreht?x:z)})
    const cover=p(ende,seite)
    // Bis zur Ecke in Deckung bleiben, dann an der Stirnseite vorbeigehen.
    // Auch ein Weg längs einer breiten Theke beginnt an einer ihrer Kanten.
    liste.push({b,cover,entry:p((r+.64)*u,seite),exit:p((r+.64)*u,-seite),
     back:p(ende,seite+a*1.23),nx:gedreht?a:0,nz:gedreht?0:a})
   }
  }
 }
 const umkreis=indexiere(liste,({cover:q})=>[q.x-7,q.x+7,q.z-7,q.z+7],8)
 kanten.set(m,umkreis)
 return umkreis
}
function gerade(s,e,q){
 const d=dist(e,q),n=Math.ceil(d/.37)
 for(let i=n;i>=1;i--){
  const x=e.x+(q.x-e.x)*i/n,z=e.z+(q.z-e.z)*i/n
  if(!stand(s,x,e.y,z,.335)||Math.abs(floorAt(x,z,e.y,s)-e.y)>.24)return false
 }
 return true
}
export function deckung(s,e,reserved,threat,retreat=false){
 const m=karte(s.op),nah=kanten.get(m)||vorbereiten(m)
 const y=e.y,grenze=retreat?3.55:threat?4.9:7,ziel=threat||e.goal||e.sw.blick
 const angriff=threat||e.visible&&eyes(s.p)
 const treffer=[]
 for(const k of nah(e.x,e.z)){
  const {b,cover:q,nx,nz}=k
  if(b.y+b.h*.5<y+1.07||b.y-b.h*.5>y+.84)continue
  const d=dist(e,q)
  if(d>grenze||d<.32)continue
  if(angriff&&((angriff.x-q.x)*nx+(angriff.z-q.z)*nz>-.32||
     retreat&&dist(angriff,q)<dist(angriff,e)-.25))continue
  const seitlich=(q.z-e.z)*(ziel.x-e.x)-(q.x-e.x)*(ziel.z-e.z)
  const wert=d+(seitlich*e.direction<0?.29:0)+(b.kind==='swall'?.15:0)
  treffer.push({k,wert})
 }
 treffer.sort((a,b)=>a.wert-b.wert)
 let beste,kosten=Infinity
 for(const {k,wert} of treffer){
  if(wert>=kosten)break
  const cover={...k.cover,y}
  if(gefahr(s,cover)||!gerade(s,e,cover)||reserved(s,e,cover))continue
  // Der Körper muss tatsächlich geschützt sein, auch nach einer Zerstörung.
  if(angriff&&!geschuetzt(s,angriff,cover))continue
  if(threat){
   // Ein naher Rand kann eine Schulter oder den Kopf freilassen. Nur
   // Orte testen, die den bisher besten noch übertreffen können.
   const quer=vec(face(cover,threat)+Math.PI/2)
   let preis=wert
   for(const r of [-.23,.23])if(!geschuetzt(s,threat,add(cover,quer,r)))preis+=1.24
   if(clear(s,threat,{...cover,y:y+1.44},.03,true))preis+=.69
   if(!retreat&&reserved(s,e,{...k.entry,y}))preis+=.38
   if(preis<kosten){beste=cover;kosten=preis}
   continue
  }
  const entry={...k.entry,y},exit={...k.exit,y},back={...k.back,y}
  if(gefahr(s,entry)||gefahr(s,exit)||!gerade(s,cover,entry)||!gerade(s,entry,exit)||reserved(s,e,entry)||reserved(s,e,exit))continue
  return {name:k.b.type||k.b.id||'Mauerecke',cover,entry,exit,back:!gefahr(s,back)&&gerade(s,cover,back)?back:cover}
 }
 return beste
}

// Nur die letzte bestätigte Position darf den Blick um die Ecke bestimmen.
// Beide Seiten testen, bevor der Trupp die Deckung ganz aufgibt.
export function ausblick(s,e,reserved){
 if(!e.goal||!e.cover||dist(e,e.cover)>.47)return
 const blick=eyes(e.goal),richtung=face(e,e.goal)
 for(const d of [.83,1.44,2.11])for(const seite of [e.direction,-e.direction]){
  const p=add({x:e.x,y:e.y,z:e.z},vec(richtung+seite*1.53),d)
  if(!gefahr(s,p)&&gerade(s,e,p)&&clear(s,eyes(p),blick)&&!reserved(s,e,p))return p
 }
}
