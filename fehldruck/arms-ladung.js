import {wechselMarken} from './arms-zeit.js';
// Farben folgen den tatsächlichen Patronen. Im Wechsel existieren zwei
// getrennte Ladungen, auch wenn die gewählte Sorte bereits umgestellt wurde.
import {group,barrel,box,ring,oval} from './arms-mesh.js';
import {loadTypes,reserveOf} from './munition.js';
export const farbe={match:0x298e79,subsonic:0x4252a3,tracer:0xe43d29,bird:0xe6ce71,smoke:0x8191a6,signal:0xff733a,armor:0x4f745f,emp:0x3666cf,marker:0x23a084,impulse:0xa15fd2,heavy:0x933530,reel:0x16778b,buoy:0xe39a21,normal:0xc39a54,fire:0xff621c,explosive:0xe62738,slug:0x6fc5f2,dragon:0xffa81f,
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
  case 'smoke':for(const x of [-5,0,5]){strich(x-1,2,6,-.4);strich(x+1,-2,6,.4)}break;
  case 'signal':case 'marker':ring(q,c,0,0,2.3,5,.9);strich(0,0,14,0);strich(0,0,14,Math.PI/2);break;
  case 'armor':case 'heavy':strich(0,5,11,Math.PI/2);strich(-4,0,10,-.37);strich(4,0,10,.37);break;
  case 'emp':case 'impulse':strich(0,3,9,-.72);strich(0,0,8,Math.PI/2);strich(0,-3,9,-.72);break;
  case 'buoy':strich(0,2,11,0);strich(0,-4,13,Math.PI/2);break;
  case 'reel':ring(q,c,0,0,2.3,5,.9);ring(q,c,0,0,2.3,2,.9);break;
  case 'explosive':case 'flash':
   for(let i=0;i<4;i++)strich(0,0,i%2?10:13,i*Math.PI/4);break;
  case 'fire':
   oval(q,c,0,-1,2.4,4.7,4.3,.85);
   strich(-1.6,2,8,.42);strich(2,1,7,-.51);break;
  case 'dragon':
   for(let i=-1;i<2;i++)strich(4*i,0,11,-.42*i);break;
  case 'match':ring(q,c,0,0,2.2,5,1);box(q,c,0,0,2.3,2,2,1);break;
  case 'subsonic':for(const y of [-3,3])strich(0,y,12,Math.PI/2);break;
  case 'tracer':strich(0,0,14,-.95);box(q,c,6,4,2.3,4,4,1);break;
  case 'bird':for(const x of [-5,0,5])for(const y of [-3,3])box(q,0x222520,x,y,2.3,3,3,1);break;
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
   if(art==='kammer'){
    box(band,farbe[k],0,31,z,14,4,28);
    const q=group(band,0,0,90);q.scale.setScalar(1.14);zeichen(q,k);
   }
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
 if(a.neu?.patrone)binde(a.neu.patrone,'neu',a.neu.walze&&a.id!=='striker'?7:12,a.id==='ksg'?16:12);
 else if(a.id==='sw500'){
  a.neu.plaetze.forEach(({h,neu},i)=>{binde(h,'trommel',9,19,i);binde(neu,'neu',9,-8)});
 }else if(a.neu?.streifen){
  for(const q of a.neu.serie)binde(q,'neu',5.7,8);
 }else if(a.neu?.glieder){
  a.neu.glieder.forEach((q,i)=>binde(q,'gurt',7.3,17,i));
 }else if(a.id==='sechser'){
  a.slots.forEach(({mark},i)=>binde(mark,'kammer',0,31,i));
  binde(a.wurf,'neu',21,-22);
 }else if(a.id==='quad'){
  for(const [i,p] of a.bores.entries()){
   const q=group(p.indicator,0,0,2);q.scale.setScalar(.75);binde(q,'rohr',0,0,i);
   binde(p.round,'rohr',21,-22,i);
   const hinten=group(a.block.rounds[i],0,0,15);hinten.scale.setScalar(1.48);binde(hinten,'rohr',0,0,i);
   const neu=group(a.nextBlock.rounds[i],0,0,15);neu.scale.setScalar(1.48);binde(neu,'neu',0,0,i);
  }
 }else if(a.id==='rocket')plakette(a.payload,'wurf',-49,0,-46,-Math.PI/2,1.87);
 else if(a.id==='harpoon')plakette(a.harpune,'bolzen',-8,31,-472,-Math.PI/2,.91);
 else if(a.id==='nail'){
  box(a.body,0x28282a,-39,8,-69,14,22,28);
  plakette(a.body,'lager',-45,8,-69,-Math.PI/2,1.12);
 }
 else if(a.id==='flare')plakette(a.signalRound,'wurf',-14,0,-7,-Math.PI/2,.86);
 else if(a.id==='bow')binde(a.arrow,'bolzen',9,-579);
 else if(a.id==='gl')binde(a.payload,'wurf',27,22);
 else if(a.id==='double'){
  a.incoming.forEach(p=>binde(p,'neu',11.8,32));
  a.shells.forEach(({shell},i)=>binde(shell,'lauf',11.7,4,i));
 }else if(a.id==='pump'||a.id==='spas')binde(a.shell,'neu',11.8,13);
 else if(a.id==='lever')binde(a.cartridge,'neu',7.2,8);
 else if(a.id==='revolver'){
  a.primers.forEach((p,i)=>binde(p,'lauf',5,1,i));
  a.loaderRounds.forEach(p=>binde(p,'neu',6.6,-16));
 }else if(a.id==='lmg'){
  a.belt.forEach((p,i)=>binde(p,'gurt',6.6,19,i));
  plakette(a.kasten,'kasten',11,-22,56,0,1.36);
  plakette(a.gurtrolle,'kasten',...a.gurtrolle.userData.plakette,.82);
 }else if(a.id==='gatling'){
  a.ammoBelt.forEach((p,i)=>binde(p,'gurt',7.4,17,i));
  plakette(a.case.g,'altkasten',0,-30,92,0,1.92);
  plakette(a.nextCase.g,'neu',0,-30,92,0,1.92);
 }
 if(a.chamber)binde(a.chamber,'lager',a.pruefradius142?a.pruefradius142+.45:5.8,a.pruefradius142?4:8);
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
   if(span){
    // Der Sockel überbrückt den Abstand zum Fenster auch dann, wenn
    // bei einem langen Magazin die letzten Patronen bereits fehlen.
    box(fenster,0x111318,-2,-span+9,0,3,15,18);
    plakette(fenster,'mag',-4,-span+9,0,-Math.PI/2,.91);
   }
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
 const getauscht=!!r&&rp>=(a.neu?wechselMarken(a.id).lock:a.gurtDeckel?.76:.69);
 for(const {band,art,k,ix} of a.farben){
  let ladung=neu;
  switch(art){
   case 'rohr':ladung=r&&rp<.78?vorher:vorn;break;
   case 'trommel':
   case 'kammer':ladung=g.chamberLoads?.[ix];break;
   case 'lager':ladung=vorn;break;
   case 'mag':ladung=r&&!getauscht?vorher:vorn;break;
   case 'ersatz':ladung=getauscht?vorher:neu;break;
   case 'lauf':ladung=ix<n?folge?.[a.id==='double'?n-1-ix:ix]??'normal':null;break;
   case 'altkasten':ladung=r&&rp<.80?vorher:vorn;break;
   case 'kasten':ladung=r&&rp>.389&&rp<.76?neu:vorn;break;
   case 'gurt':{
    const neuAb=a.neu?.glieder?wechselMarken(a.id).insert:a.id==='gatling'?.60:.389;
    const lock=a.id==='gatling'?.80:.76;
    ladung=r&&rp>=neuAb&&rp<lock?neu:folge?.[ix]??'normal';break;
   }
   case 'wurf':if(!r||rp<.34)ladung=vorn;break;
   case 'bolzen':if(!r||rp<.48)ladung=vorn;break;
  }
  band.visible=k===ladung;
 }
}
