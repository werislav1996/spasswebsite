// Die Markierungen hängen an der realen Patrone. Bei Trommel und
// Einzelladern verbleibt die bisherige Farbe bis zum jeweiligen Handgriff.
import {group,barrel,box} from './arms-mesh.js';
import {loadTypes,reserveOf} from './munition.js';
const farbe={fire:0xff5d1c,explosive:0xea282d,slug:0x6fc5f2,dragon:0xff9b14,
 flash:0xfaf9e5,gas:0x82d963,hard:0x272536,soft:0xe755bf};
export const menge=g=>reserveOf(g,g.selected??'normal');
export function behalten(r,left=false){
 const n=(left?r?.initialLeft:r?.initial)||0;
 const data=r?.ammo,vorher=left?data?.leftRounds:data?.rounds;
 if(!n||!data?.selected)return n;
 return (vorher?vorher.some(k=>k!==data.selected):data.selected!=='normal')?0:n;
}
export function kennfarben(a){
 const typen=loadTypes(a.id).filter(k=>farbe[k]);
 if(!typen.length)return;
 const colours=a.farben=[];
 function binde(teil,art,r,z,ix=0){
  if(!teil)return;
  for(const k of typen){
   const band=group(teil);band.name='Markierung · '+k;
   if(art==='kammer')box(band,farbe[k],0,31,z,14,4,28);
   else{
    barrel(band,farbe[k],0,z,r,a.id==='bow'?24:9);
    if(a.id==='bow')barrel(band,farbe[k],0,-151,6,19);
   }
   colours.push({band,k,art,ix});
   band.visible=false;
  }
 }
 if(a.id==='sechser'){
  a.slots.forEach(({mark},i)=>binde(mark,'kammer',0,31,i));
  binde(a.wurf,'neu',21,-22);
 }else if(a.id==='bow')binde(a.arrow,'bolzen',9,-579);
 else if(a.id==='gl')binde(a.payload,'wurf',27,22);
 else if(a.id==='double')a.incoming.forEach(p=>binde(p,'neu',11.8,32));
 else if(a.id==='pump')binde(a.shell,'neu',11.8,13);
 if(a.chamber)binde(a.chamber,'lager',5.8,8);
}
export function zeigeLadung(a,g,r,rp){
 if(!a.farben)return;
 const vorn=(a.side<0?g.leftRounds:g.rounds)?.[0]??'normal';
 for(const {band,art,k,ix} of a.farben){
  const ladung=art==='kammer'?g.chamberLoads?.[ix]:art==='lager'?vorn:
   art==='wurf'&&(!r||rp<.34)||art==='bolzen'&&(!r||rp<.48)?vorn:g.selected;
  band.visible=k===ladung;
 }
}
