// Einsatzbefehle und Erfassung der Luchs-Köpfe. Die Bilder sind immer
// echte Kamerastandorte. Beim Speichern genügen Pose und Restlaufzeit.
import {clear,len,dist} from './space.js'
import {aktiv} from './schwer.js'
import {bauGueltig53} from './steg53.js'
import {schnittGueltig53} from './schnitt53.js'

export const bauart=['Deckung','Rampe','Brücke','Tür versiegeln']
export const hakenart=['Zug','Pendeln','Fassade']
export const winde=['Aus','Sanft','Normal','Stark']
export const koepfe=['Serie','Kamera','Seil','Geräuschsensor']
const feuer=['Direkt','Brennstoff']
const wahl=(key,text,liste,idx=0)=>['welt'+key,text+' · '+liste[idx]+' → '+liste[(idx+1)%liste.length]]
export function befehle(s,g){
 switch(g.id){
 case 'gletscher':return [wahl('Bau','Form',bauart,s.bau53),...(s.siegel53?.length?[['weltAb','Türsiegel lösen']]:[])]
 case 'gaemse':return [wahl('Zug','Haken',hakenart,s.zug53)]
 case 'harpoon':return [wahl('Kraft','Winde',winde,s.kraft53??2),...(s.band138||s.haken138?[['weltFrei','Leine lösen']]:[])]
 case 'flamer':return [wahl('Film','Strahl',feuer,+!!s.kalt53),...(s.film53?.length?[['weltZuenden','Zündimpuls am Film']]:[])]
 case 'luchs':return [wahl('Kopf','Bolzen',koepfe,s.w.bolzen138),...(s.linse138?[['weltBild','Livebild öffnen · '+(1+(s.kameras53?.length||0))],...(s.kameras53?.length?[['weltWechsel','Nächste Kamera']]:[])]:[])]
 default:return []
 }
}
const hinweis=(emit,text)=>emit({type:'hint',text,duration:1.7})
export function wechseln53(s){
 if(!s.linse138||!s.kameras53?.length)return
 s.kameras53.push(s.linse138)
 s.linse138=s.kameras53.shift()
}
export function befehl(s,g,key,emit){
 if(!befehle(s,g).some(q=>q[0]===key))return false
 const sag=text=>hinweis(emit,text)
 switch(key){
 case 'weltBau':
  s.bau53=((s.bau53||0)+1)%bauart.length
  sag('Gletscher · '+bauart[s.bau53]);break
 case 'weltAb':delete s.siegel53;sag('Türsiegel gelöst');break
 case 'weltZug':
  s.zug53=((s.zug53||0)+1)%hakenart.length
  sag('Gämse · '+hakenart[s.zug53]+(s.zug53?' · erhöhten Anker treffen':''));break
 case 'weltKraft':
  s.kraft53=((s.kraft53??2)+1)%winde.length
  sag('Seilwinde · '+winde[s.kraft53]);break
 case 'weltFrei':delete s.band138;delete s.haken138;sag('Leine gelöst');break
 case 'weltFilm':s.kalt53=!s.kalt53;sag(s.kalt53?'Brennstoff · Boden besprühen':'Strahl · Direkt');break
 case 'weltZuenden':{
  const n=s.film53.find(q=>q.zund==null)
  if(n){n.zund=s.t+.35;sag('Film · Zündung läuft')}
  break
 }
 case 'weltKopf':
  s.w.bolzen138=((s.w.bolzen138||0)+1)%koepfe.length
  sag('Luchs · '+koepfe[s.w.bolzen138]+' · Normalbolzen');break
 case 'weltWechsel':wechseln53(s)
 // Auf einen anderen Standort umzuschalten öffnet dessen Bild.
 case 'weltBild':
  s.w.bolzen138=1;s.monitor138=true;s.w.buffer=-1;break
 }
 return true
}

export function bolzenort53(s,k,sensor,emit){
 k.bis=s.t+(sensor?35:50)
 k.nr=s.w.serial
 if(sensor){
  const liste=s.sensoren53??=[]
  if(liste.length===3)liste.shift()
  liste.push(k)
  hinweis(emit,'Geräuschsensor aktiv · 35 s')
 }else{
  const liste=s.kameras53??=[]
  if(s.linse138){
   if(liste.length>=2)liste.shift()
   liste.push({...s.linse138,bis:s.linse138.bis??s.t+50})
  }
  s.linse138=k
  hinweis(emit,'Kamera · '+(1+liste.length)+' aktiv · B Livebild')
 }
}
export function hoeren53(s,ort,radius){
 if(!s.sensoren53?.length||!radius||!ort)return
 for(const f of s.sensoren53){
  if(f.bis<=s.t||len(f,ort)>Math.min(13,radius)||!clear(s,f,ort,.12))continue
  f.ton=s.t
 }
}
export function auswertung53(s,emit){
 if(s.kameras53?.length)s.kameras53=s.kameras53.filter(k=>k.bis>s.t)
 if(s.linse138?.bis<=s.t){
  if(s.kameras53?.length)s.linse138=s.kameras53.shift()
  else{delete s.linse138;delete s.monitor138}
 }
 if(!s.sensoren53?.length)return
 if(s.sensoren53.some(f=>f.bis<=s.t))s.sensoren53=s.sensoren53.filter(f=>f.bis>s.t)
 for(const f of s.sensoren53){
  if(f.pruef>s.t)continue
  f.pruef=s.t+.17
  // Die eigene Schrittanimation der Wache ist auch bei stummem Ton gültig.
  if(s.enemies.some(e=>e.hp>0&&e.walk>.12&&aktiv(s,e)&&dist(f,e)<6&&Math.abs(f.y-e.y)<3.4&&clear(s,f,{x:e.x,y:e.y+.86,z:e.z},.1)))f.ton=s.t
  if(f.ton>s.t-.25&&!(f.warn>s.t)){
   f.warn=s.t+2.5
   hinweis(emit,'Sensor '+(s.sensoren53.indexOf(f)+1)+' · Geräusch · '+Math.round(dist(s.p,f))+' m')
   emit({type:'mechanic',id:'luchs',time:s.t,action:'lock',hand:'R'})
  }
 }
}
const wert=(n,min,max)=>Number.isFinite(n)&&min<=n&&n<=max
const ort=p=>p&&[p.x,p.y,p.z].every(n=>wert(n,-9000,9000))
const opt=(n,d)=>n===undefined||Number.isInteger(n)&&n>=0&&n<d
export function gueltig(s){
 const t=s.t,uhr=(n,d)=>wert(n,0,t+d+.001)
 const kopf=k=>ort(k)&&Number.isFinite(k.yaw)&&wert(k.pitch,-1.5,1.5)&&uhr(k.bis,50)&&
  (k.ton===undefined||uhr(k.ton,0))&&(k.warn===undefined||uhr(k.warn,2.5))&&(k.pruef===undefined||uhr(k.pruef,.17))
 const liste=(l,n,ok)=>l===undefined||Array.isArray(l)&&l.length<=n&&l.every(ok)
 return opt(s.zug53,3)&&opt(s.kraft53,4)&&opt(s.bau53,4)&&(s.kalt53===undefined||typeof s.kalt53==='boolean')&&
  liste(s.sensoren53,3,kopf)&&liste(s.kameras53,2,kopf)&&(s.linse138?.bis===undefined||kopf(s.linse138))&&
  liste(s.film53,28,q=>ort(q)&&uhr(q.bis,14)&&uhr(q.von,0)&&(q.zund===undefined||uhr(q.zund,.42))&&
   Number.isSafeInteger(q.serial)&&q.serial>=0&&q.serial<=s.w.serial&&wert(q.winkel,-3.15,3.15))&&
  bauGueltig53(s)&&schnittGueltig53(s)
}
