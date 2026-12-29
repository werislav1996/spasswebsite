// Feinkorrekturen an den schon gesetzten Griffpunkten. Auch beim Spulen
// werden die Gelenke je Bild aus der Handpose und den Spielmarken gesetzt.
const weich=t=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)}
const hub=(t,a,b,c,d)=>weich((t-a)/(b-a))*(1-weich((t-c)/(d-c)))
const rohre=new Set(['pump','spas','benelli','w1887','w1897','shockwave','gm94','neostead','hs10','axe','lever','ksg'])
const neueFormen=new Set(['long','light','clear','drum','coil','box','stick','extra','beltDrum','cassette','pack','clearPair'])
const oben=new Set(['p90','bren','g11','calico','neostead','gm94'])
const schraeg=new Set(['mp5','carbine','sg550','akm','svd','vz61','an94','sg553'])

// Je Patrone nachsetzen. Das letzte Glied des Zeigefingers gibt etwas
// früher nach als der Daumen. Bei kurzen Intervallen bleibt der Ballen
// näher an der Ladeklappe, ohne die Patronenführung zu verschieben.
function nachsetzen(a,v,off){
 const {elapsed,reload,view}=v
 if(!reload.marks)return
 let vorher=0
 for(const [zeit,art] of reload.marks){
  if(art!=='shell')continue
  const dauer=Math.min(.46,zeit-vorher)
  vorher=zeit
  if(elapsed<zeit-dauer*.77||elapsed>zeit+dauer*.23||!dauer)continue
  const p=(elapsed-zeit)/dauer
  const greifen=view.amount*hub(p,-.77,-.43,-.31,-.13)
  const druck=view.amount*hub(p,-.32,-.024,.03,.23)
  const richtung=oben.has(a.id)?-1:1
  off.g.rotateX(richtung*(.068*greifen-.079*druck))
  off.daumen.rotation.x-=.32*druck
  off.daumen.rotation.y+=richtung*(.19*greifen-.22*druck)
  off.druck.rotation.y+=.23*greifen-.21*druck
  off.glieder[0].ende.rotation.y+=.13*greifen
  off.glieder[1].mitte.rotation.z-=richtung*.14*druck
  off.glieder[2].ende.rotation.y-=.19*greifen
  break
 }
}

export function griff91(a,v,main,off,m){
 const {view,waffe,weight,age}=v
 if(!view.amount||view.install||view.pair||view.menu||view.strike)return
 const g=waffe.slots[waffe.slot]
 if(!g||g.id!==a.id||g.akimbo)return
 const {id,magazine:key}=g
 const kraft=view.amount
 const [mittel,ring,klein]=off.glieder
 const quer=id==='s18'||id==='fg42'
 const obenliegend=oben.has(id),hinten=a.magHome?.[2]>80
 const breit=key==='drum'||key==='coil'||key==='beltDrum'||key==='pack'||key==='clearPair'||id==='rotation'&&key==='long'
 const tief=key==='stick'||key==='extra'||key==='long'
 if(!m){
  if(v.reload)return
  if(weight>0&&g.gehaeuse==='none'){
   // In der Drehung nacheinander mit den Kuppen abstützen. Bei
   // Überkopfmagazinen stützt der kleine Finger zuerst.
   const k=weight*kraft
   const halten=hub(v.u,.17,.34,.57,.81)*k
   const wenden=hub(v.u,.43,.59,.71,.9)*k
   off.daumen.rotation.y+=(quer?.18:-.13)*halten
   off.druck.rotation.y+=.11*wenden
   for(let i=0;i<3;i++){
    const versatz=(obenliegend?2-i:i)*.038
    off.glieder[i].ende.rotation.y+=k*(breit?.22:.13)*hub(v.u,.21+versatz,.38+versatz,.52+versatz,.69+versatz)
   }
   main.glieder[1].ende.rotation.y+=(hinten?.18:.1)*wenden
  }else if(v.mostRecent&&age<.23){
   // Beim Schuss halten Ringfinger und Daumen gegen. Das Handgelenk
   // bleibt unverändert, die Mündungs- und Laseranker ebenso.
   const last=breit||v.cap>40?.18:obenliegend?.13:.086
   const stoss=kraft*hub(age,.003,.024,.056,.16)
   const fangen=kraft*hub(age,.027,.052,.09,.218)
   main.daumen.rotation.x-=last*stoss
   main.glieder[2].ende.rotation.y+=last*(.55*stoss+.45*fangen)
   ring.ende.rotation.y+=last*fangen
   mittel.mitte.rotation.z+=(quer?1:-1)*.1*stoss
  }
  return
 }
 if(rohre.has(id))return nachsetzen(a,v,off)
 if(!neueFormen.has(key)||!m.out||!m.insert||!m.lock||v.reload.kind==='koppeln')return
 if(!a.mag&&id!=='nail'&&id!=='lmg'&&id!=='gatling')return
 const p=v.rp
 const loesen=kraft*hub(p,m.out-.15,m.out-.047,m.out+.012,m.out+.086)
 const bogen=kraft*hub(p,m.out,m.out+(m.insert-m.out)*.45,m.insert-.057,m.insert+.023)
 const druck=kraft*hub(p,m.insert-.089,m.insert,m.lock-.023,m.lock+.055)
 const abheben=kraft*hub(p,m.lock-.03,m.lock+.036,m.lock+.081,m.lock+.166)
 const seite=hinten?-1:1
 // Die breite Trommel trägt der Ballen, die gerade Stange der
 // Mittelfinger. Bei seitlichem Auszug kippt der Daumen nach unten.
 if(quer){
  off.g.rotateZ(.115*loesen-.167*bogen)
  off.daumen.rotation.x+=.22*bogen-.19*druck
  mittel.mitte.rotation.z-=.14*loesen
  klein.ende.rotation.y-=.27*abheben
 }else if(obenliegend){
  off.g.rotateX(.102*bogen-.065*druck)
  off.druck.rotation.y+=.25*loesen-.12*abheben
  ring.mitte.rotation.z+=.16*bogen
 }else if(m.belt){
  off.g.rotateY((breit?.102:-.069)*bogen)
  klein.mitte.rotation.z-=.16*loesen
  ring.ende.rotation.y+=.18*druck
 }else{
  off.g.rotateX((schraeg.has(id)&&tief?.14:breit?-.087:.052)*bogen)
  off.g.rotateZ(seite*((breit?.13:tief?-.097:.06)*bogen-.037*druck))
  off.daumen.rotation.y-=(breit?.27:.16)*bogen-.13*abheben
  mittel.mitte.rotation.z-=(breit?.16:.092)*loesen
 }
 const last=breit?.23:tief?.17:key==='clear'?.13:.09
 off.daumen.rotation.x-=last*druck
 off.druck.rotation.y+=last*(loesen-.54*abheben)
 mittel.ende.rotation.y+=last*(bogen+druck*.51)
 ring.ende.rotation.y+=last*(loesen+.74*druck)
 klein.mitte.rotation.z+=seite*last*(bogen-.62*abheben)
 klein.ende.rotation.y+=last*((v.reload.fast?0:1)*loesen-abheben)
}
