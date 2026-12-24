// Wirkungen ohne Sprengschaden werden vor dem allgemeinen Kontakt abgefangen.
// Sie betätigen weder Schalter noch Missionsobjekte und öffnen keine Tore.
import {imSee,seespiegel} from './swiss-seeprofil.js'
import {vorOrt} from './swiss-fahrzeugrahmen.js'
import {karte} from './swiss-karte.js'
import {len,sound} from './space.js'
const kopie=({x,y,z})=>({x,y,z})
const spezial=new Set(['smoke','signal','emp','buoy'])
export const wirkungOhneSchaden=k=>spezial.has(k)

function pegel(s,hit){
 const {x,y,z}=hit.at
 if(!hit.body?.floor||y>.05)return null
 if(s.sw?.n===6&&imSee(karte(s.op),hit.at))return seespiegel
 if(s.sw?.n===11&&((x>=-502&&x< -136&&z>=-310&&z<=400)||(x>=-136&&x<0&&z>=68&&z<=424)))return -.23
 if(s.sw?.n===5&&((x>=-202&&x<=61&&z>=-15&&z<=-3)||(x>=-235&&x< -210&&z>=-136&&z<=-77)))return -.58
 return hit.body.mat==='wet'?y:null
}
function emp(s,hit,emit){
 const id=hit.body?.fahrzeug
 const v=id&&s.sw?.konvoi?.find(v=>v.id===id)
 const aktiv=vorOrt(v)&&v.hp>0&&!v.waffenausfall&&v.schuetze!==null&&(v.schuetze!=null||['tank','apc','boat','heli','snow'].includes(v.kind)||hit.body.station)
 if(aktiv){
  // Alle drei Typen von Bordwaffen prüfen diese Uhr vor der Freigabe.
  // Ein ohnehin laufender längerer Ladevorgang wird nie verkürzt.
  v.laden=Math.max(v.laden??0,s.t+4)
  v.empBis=s.t+4
 }
 emit({type:'hint',text:aktiv?'EMP · Bordwaffe für 4 s gesperrt':'EMP · Kein aktives Bordgeschütz getroffen'})
}
export function spezialKontakt(s,hit,a,emit){
 const k=a.load
 if(!wirkungOhneSchaden(k))return false
 const p=kopie(hit.side??hit.at)
 if(k==='smoke'){
  if(s.clouds.length>=8){
   // Den missionsgebundenen Dampf im Werkstunnel bestehen lassen.
   const i=s.clouds.findIndex(q=>!q.works)
   if(i<0)return true
   s.clouds.splice(i,1)
  }
  s.clouds.push({...p,until:s.t+5,rauch:true})
 }else if(k==='emp'){
  emp(s,hit,emit)
 }else{
  if(k==='buoy'){
   const h=pegel(s,hit)
   if(h===null){
    emit({type:'hint',text:'Leuchtboje · Wasserfläche anvisieren'})
    sound(emit,'metal',p)
    return true
   }
   p.y=h+.18
  }
  s.beacon={...p,until:s.t+7,...(k==='buoy'?{boje:true}:{})}
 }
 emit({type:'ladung',pos:p,load:k})
 sound(emit,k==='emp'?'shortCircuit':'hiss',p)
 return true
}
export function harpunenFund(s,hit,a){
 if(a.id!=='harpoon'||a.load!=='reel'||hit.victim||hit.panel||!hit.body||hit.body.fahrzeug||
    hit.body.dynamic||hit.body.gate||hit.body.requires||hit.body.mat==='glass')return false
 const fund=s.harpunen??=[]
 if(fund.length>=6)fund.shift()
 const p=kopie(hit.side??hit.at)
 // Ein lose am Boden liegender Armbrustbolzen kann zusammen mit der
 // Leine herangezogen werden. Feste und getragene Gegenstände bleiben frei.
 const bolzen=s.bolts?.find(b=>!b.anchor&&b.ny===1&&len(b,p)<.44)
 fund.push({...p,bis:s.t+30,nr:a.serial,...(bolzen?{bolzen:kopie(bolzen)}:{})})
 return true
}
export function pruefeSpezial(s,inMap){
 if(s.w?.einholZeit!==undefined&&(!Number.isFinite(s.w.einholZeit)||s.w.einholZeit<0||s.w.einholZeit>s.t+.001))return false
 if(s.harpunen!==undefined){
  if(!Array.isArray(s.harpunen)||s.harpunen.length>6)return false
  const nummern=new Set()
  for(const q of s.harpunen){
   if(!q||![q.x,q.y,q.z,q.bis].every(Number.isFinite)||!inMap(s,q)||q.bis<0||q.bis>s.t+30.001||
      !Number.isSafeInteger(q.nr)||q.nr<1||q.nr>s.w.serial||nummern.has(q.nr))return false
   if(q.bolzen!==undefined&&(!q.bolzen||!Number.isFinite(len(q.bolzen,q))||len(q.bolzen,q)>.45))return false
   nummern.add(q.nr)
  }
 }
 if(s.sw?.konvoi!==undefined&&!Array.isArray(s.sw.konvoi))return false
 for(const v of s.sw?.konvoi??[])if(v?.empBis!==undefined&&(!Number.isFinite(v.empBis)||v.empBis<0||v.empBis>s.t+4.001||
   v.empBis>s.t&&(!Number.isFinite(v.laden)||v.laden<v.empBis)))return false
 if(s.beacon?.boje!==undefined&&(s.beacon.boje!==true||!Number.isFinite(s.beacon.until)||s.beacon.until>s.t+7.001||!inMap(s,s.beacon)))return false
 return Array.isArray(s.clouds??[])&&(s.clouds??[]).every(c=>c?.rauch===undefined||c.rauch===true&&c.until<=s.t+5.001)
}
