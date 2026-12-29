import {einzeln100} from './arsenal100-mechanik.js'
// Handhaltung und Detailkamera wechseln auf demselben Takt. Bei
// ungleichen Restladungen können die zwei Griffe verschieden lang dauern.
export const wechselzeit=r=>r.dauern?.[0]??r.duration/(r.hands?.length||1)
export const ladeindex=(r,t)=>r.hands?.length>1&&t-r.start+1e-7>=wechselzeit(r)?1:0
// Schlüsselbilder der Modelle. Die Uhr der Spielaktion liefert die Eingangszeit
// in Sekunden, diese Zahlen sind ausschliesslich Ziele im lokalen Bewegungsablauf.
const magazin={grip:.1,unlatch:.2,out:.32,insert:.619,lock:.69,slide:.84};
const gurt={grip:.07,lid:.18,out:.34,insert:.53,belt:.63,lock:.76,boltBack:.89,boltForward:.938};
const kippen={grip:.1,open:.19,eject:.27,insert:.52,lock:.67,latch:.83};
const bild={
 g3:{...magazin,boltBack:.18,boltForward:.84},
 steinwaechter:gurt,m2:gurt,mg34:gurt,m1919:gurt,mag58:gurt,rpd:gurt,
 mp5:{...magazin,boltBack:.18,boltForward:.84},
 m82:{...magazin,boltBack:.817,boltForward:.92},
 pkm:gurt,lmg:gurt,m60:gurt,mg42:gurt,gl:kippen,flare:kippen,
 revolver:{grip:.1,open:.19,eject:.31,insert:.55,lock:.65,slide:.84},
 flamer:{grip:.09,unlatch:.17,out:.32,insert:.56,lock:.69,valve:.85},
 double:{grip:.09,open:.2,eject:.32,insert:.58,lock:.68,latch:.84},
 rocket:{grip:.09,unlatch:.18,out:.25,insert:.58,lock:.74,latch:.86},
 quad:{grip:.09,unlatch:.15,out:.35,insert:.60,lock:.78,latch:.90},
 gatling:{grip:.09,lid:.15,out:.36,insert:.58,belt:.69,lock:.8,latch:.9},
 nail:{grip:.08,open:.19,out:.31,insert:.58,lock:.7,valve:.845},
 harpoon:{grip:.11,string:.32,insert:.52,lock:.77},
 koppeln:{grip:.098,unlatch:.26,out:.39,insert:.59,lock:.69},
 werfer:{underOpen:.16,out:.34,underInsert:.70,underClose:.85},
 automatik:{underOpen:.16,out:.29,underMag:.69,underClose:.85}
};
export const wechselMarken=id=>bild[id]??magazin;
const eps=1e-7; // wie processReload und unterLaden
export function ladephase(r,id,sekunden,hand='R',start=0,dauer=r.duration){
 const lokal=Math.min(1,Math.max(0,(sekunden-start)/dauer));
 // Die Werkbank hat keine Tonspur. Bogen und Einzellader arbeiten in Sekunden.
 if(id==='snake'||id==='mosin'||einzeln100(id)||!r.marks?.length||r.fromCase||id==='bow'||['ksg','sw500','c96','sks','k31'].includes(id)||id==='pump'||id==='spas'||id==='lever'||id==='sechser'||id==='repetier')return lokal;
 const ziele=bild[r.kind==='koppeln'?'koppeln':id==='flamme'?'automatik':id]??magazin;
 let vorher=start,pose=0;
 for(const [zeit,name,seite='R'] of r.marks){
  const ziel=ziele[name];
  if(seite!==hand||ziel==null||zeit<=vorher||zeit>start+dauer+eps)continue;
  if(Math.abs(sekunden-zeit)<=eps)return ziel;
  if(sekunden<zeit)return pose+(ziel-pose)*Math.max(0,sekunden-vorher)/(zeit-vorher);
  vorher=zeit;pose=ziel;
 }
 return pose+(1-pose)*Math.min(1,Math.max(0,sekunden-vorher)/Math.max(eps,start+dauer-vorher));
}

// Nach dem Einsetzen bleibt die Hand kurz an der Ladeöffnung. Die folgende
// Patrone darf erst nach dem Rückweg erscheinen, auch nach übersprungenen Bildern.
export function einzelhub(r,t,beginn,hub){
 let von=beginn,n=0;
 let u=0,aktiv=false,ziel=0;
 if(r?.marks)for(const [bis,art] of r.marks){
  if(art!=='shell')continue;
  if(t+eps<bis){
   ziel=bis;
   u=Math.max(0,(t-von)/(bis-von));
   aktiv=!r.closing&&t+eps>=von&&(!n||u+eps>=.31);
   break;
  }
  von=bis;n++;
 }
 // Beim vorzeitigen Schliessen entfernt die Simulation die restlichen
 // Marken. Die leere Hand kehrt von der beim Abbruch erreichten Stelle
 // zurück. Der Spielstand und die bereits gebuchten Patronen bleiben unberührt.
 if(!r?.closing){
  hub.aktion=r;hub.ziel=ziel;
 }else if(hub.aktion===r&&hub.ziel>von){
  const abbruch=r.duration-(r.id==='lever'?.28:.32);
  u=Math.max(0,Math.min(1,(abbruch-von)/(hub.ziel-von)));
 }
 hub.erste=!n;hub.zweite=n===1;hub.u=u;hub.aktiv=aktiv;hub.seit=t-von;
 return hub;
}
