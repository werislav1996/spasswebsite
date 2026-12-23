// Farben folgen den tatsächlichen Patronen. Im Wechsel existieren zwei
// getrennte Ladungen, auch wenn die gewählte Sorte bereits umgestellt wurde.
import {group,barrel,box,ring,oval} from './arms-mesh.js';
import {loadTypes,reserveOf} from './munition.js';
const farbe={normal:0xc39a54,fire:0xff621c,explosive:0xe62738,slug:0x6fc5f2,dragon:0xffa81f,
 flash:0xfaf9e5,gas:0x82d963,hard:0x272536,soft:0x7244c9};
export const menge=g=>reserveOf(g,g.selected??'normal');
export function behalten(r,left=false){
 const n=(left?r?.initialLeft:r?.initial)||0;
 const data=r?.ammo,vorher=left?data?.leftRounds:data?.rounds;
 if(!n||!data?.selected)return n;
 return (vorher?vorher.some(k=>k!==data.selected):data.selected!=='normal')?0:n;
}
// Auf dem Kasten und unter dem Magazinfenster lässt sich die Ladung
// zusätzlich ohne Farbe lesen. X = Stern, Brand = Flamme, Hartkern = Spitze.
export function zeichen(q,k){
 const c=['normal','slug','dragon','gas','flash'].includes(k)?0x20262b:0xfff8df;
 box(q,0x111318,0,0,0,22,18,2);
 box(q,farbe[k],0,0,1.3,20,16,1.4);
 const strich=(x,y,len,winkel)=>box(q,c,x,y,2.3,2.1,len,1,0,0,winkel);
 switch(k){
  case 'explosive':case 'flash':
   for(let i=0;i<4;i++)strich(0,0,i%2?10:13,i*Math.PI/4);break;
  case 'fire':
   oval(q,c,0,-1,2.4,4.7,4.3,.85);
   strich(-1.6,2,8,.42);strich(2,1,7,-.51);break;
  case 'dragon':
   for(let i=-1;i<2;i++)strich(4*i,0,11,-.42*i);break;
  case 'hard':strich(2,1,10,.45);strich(-2,1,10,-.45);break;
  case 'soft':strich(0,5,10,Math.PI/2);strich(0,0,13,-.69);strich(0,-5,10,Math.PI/2);break;
  case 'slug':box(q,c,0,0,2.2,5,10,1);break;
  default:ring(q,c,0,0,2.2,4,1.3);
 }
}
export function kennfarben(a){
 const typen=loadTypes(a.id).filter(k=>farbe[k]);
 if(typen.length<2)return;
 const colours=a.farben=[];
 function binde(teil,art,r,z,ix=0){
  if(!teil)return;
  for(const k of typen){
   const band=group(teil);band.name='Markierung · '+k;
   if(art==='kammer')box(band,farbe[k],0,31,z,14,4,28);
   else if(!r)zeichen(band,k);
   else{
    barrel(band,farbe[k],0,z,r,a.id==='bow'?24:Math.min(9,r*1.25));
    if(a.id==='bow')barrel(band,farbe[k],0,-151,6,19);
   }
   if(art==='mag')band.userData.ladung=k;
   colours.push({band,k,art,ix});
   band.visible=false;
  }
 }
 function plakette(parent,art,x,y,z,angle,size=1){
  const q=group(parent,x,y,z);q.rotation.y=angle;q.scale.setScalar(size);
  binde(q,art,0,0);
 }
 if(a.id==='sechser'){
  a.slots.forEach(({mark},i)=>binde(mark,'kammer',0,31,i));
  binde(a.wurf,'neu',21,-22);
 }else if(a.id==='bow')binde(a.arrow,'bolzen',9,-579);
 else if(a.id==='gl')binde(a.payload,'wurf',27,22);
 else if(a.id==='double'){
  a.incoming.forEach(p=>binde(p,'neu',11.8,32));
  a.shells.forEach(({shell},i)=>binde(shell,'lauf',11.7,4,i));
 }else if(a.id==='pump')binde(a.shell,'neu',11.8,13);
 else if(a.id==='lever')binde(a.cartridge,'neu',7.2,8);
 else if(a.id==='revolver'){
  a.primers.forEach((p,i)=>binde(p,'lauf',5,1,i));
  a.loaderRounds.forEach(p=>binde(p,'neu',6.6,-16));
 }else if(a.id==='lmg'){
  a.belt.forEach((p,i)=>binde(p,'gurt',6.6,19,i));
  plakette(a.bin,'kasten',11,-22,56,0,1.36);
 }else if(a.id==='gatling'){
  a.ammoBelt.forEach((p,i)=>binde(p,'gurt',7.4,17,i));
  plakette(a.case.g,'altkasten',0,-30,92,0,1.92);
  plakette(a.nextCase.g,'neu',0,-30,92,0,1.92);
 }
 if(a.chamber)binde(a.chamber,'lager',5.8,8);
 for(const part of a.mag?.children||[])if(part.userData.magazine){
  const top=part.getObjectByName('Zubringerpatrone'),fenster=part.getObjectByName('Sichtpatronen')?.parent;
  binde(top,'mag',a.id==='rotation'?10:6.6,7);
  if(!fenster)continue;
  if(part.userData.plakette){
   plakette(part,'mag',...part.userData.plakette,.82);
  }else if(fenster===part){
   plakette(part,'mag',0,part.userData.magazine==='long'?-159:-127,70,0,1.35);
  }else{
   // Jede Magazinvariante hat ihr eigenes, nach aussen gerichtetes Fenster.
   const span=fenster.userData.span;
   if(span)plakette(fenster,'mag',-4,-span+9,0,-Math.PI/2,.91);
  }
 }
}
export function markiereErsatz(a){
 if(!a.farben)return;
 a.spare.traverse(band=>{
  const k=band.userData.ladung;
  if(k)a.farben.push({band,k,art:'ersatz',ix:0});
 });
}
export function zeigeLadung(a,g,r,rp){
 if(!a.farben)return;
 const links=a.side<0,folge=links?g.leftRounds:g.rounds,n=links?g.left:g.mag;
 const alt=links?r?.ammo?.leftRounds:r?.ammo?.rounds;
 const vorher=(links?r?.initialLeft:r?.initial)?alt?.[0]??'normal':null;
 const vorn=n?folge?.[0]??'normal':null,neu=g.selected??'normal';
 const getauscht=!!r&&rp>=.69;
 for(const {band,art,k,ix} of a.farben){
  let ladung=neu;
  switch(art){
   case 'kammer':ladung=g.chamberLoads?.[ix];break;
   case 'lager':ladung=vorn;break;
   case 'mag':ladung=r&&!getauscht?vorher:vorn;break;
   case 'ersatz':ladung=getauscht?vorher:neu;break;
   case 'lauf':ladung=ix<n?folge?.[ix]??'normal':null;break;
   case 'altkasten':ladung=r&&rp<.80?vorher:vorn;break;
   case 'kasten':ladung=r&&rp>.389&&rp<.76?neu:vorn;break;
   case 'gurt':{
    const neuAb=a.id==='gatling'?.60:.389;
    const lock=a.id==='gatling'?.80:.76;
    ladung=r&&rp>=neuAb&&rp<lock?neu:folge?.[ix]??'normal';break;
   }
   case 'wurf':if(!r||rp<.34)ladung=vorn;break;
   case 'bolzen':if(!r||rp<.48)ladung=vorn;break;
  }
  band.visible=k===ladung;
 }
}
