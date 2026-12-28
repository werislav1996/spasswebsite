// Der Schlitten bewegt sich als Einheit. Die offene Visierung bleibt am
// bisherigen Elternknoten. Lauf und Anbauteile haben eigene, feste Lager.
import {K,coal,iron,steel,nickel,group,barrel,box,bevel,streak} from './arms-mesh.js';
import {schlitten} from './werkstatt-teile.js';
import {laufDelta} from './arms-punkte.js';

// Halbbreite, Achshöhe, Vorderkante und Hinterkante in mm.
const masse={
 m1911:[18,15,157,37],
 pistol:[22,9,179,35],compact:[20,9,135,31],g18:[21,10,148,28],
 b93:[21,10,191,28],shield:[22.5,12,152,34],eagle:[27,14,122,40]
};
const seiten=[-1,1];
function leicht(p,id,w,y,v,h){
 const offen=id==='b93',kantig=id==='g18',farbe=kantig?coal:0x586573;
 const von=52,bis=v-17,teilung=(bis-von)/3;
 // Durchgehende untere Führung, drei Fenster und echte Stege. Der Lauf
 // scheint zwischen den Innenwangen durch, auch bei zurückgezogenem Schlitten.
 bevel(p,farbe,0,y,(h-von)/2,2*w,34,h+von,kantig?3:6);
 bevel(p,farbe,0,y,8.5-v,2*w,34,17,kantig?3:6);
 box(p,coal,0,y-13,-(von+bis)/2,2*w-2,8,bis-von);
 if(!offen)box(p,iron,0,y+14,-(von+bis)/2,14,5,bis-von);
 for(const s of seiten){
  box(p,farbe,s*(w-4),y+12,-(von+bis)/2,8,7,bis-von);
  box(p,nickel,s*(w-4),y+15.6,-(von+bis)/2,5,1,bis-von);
  for(let j=1;j<3;j++){
   const z=-von-j*teilung;
   box(p,farbe,s*(w-3.5),y,z,7,23,7,-.22);
   box(p,steel,s*(w-6),y,z+3.5,3,20,1.2,-.22);
  }
  for(let j=0;j<7;j++)box(p,K,s*w,y,h-9-j*5,2,20,2,-.23);
 }
 barrel(p,K,y,h+1,8,3);barrel(p,steel,y,h+3,4,2);
}
function flanken(p,k,id,w,y,v,h){
 const offen=id==='b93',adler=id==='eagle',l=v+h-11,z=(h-v)/2;
 for(const s of seiten){
  if(k==='match'){
   bevel(p,0x72808c,s*(w-2),y+6,z,10,23,l,4.8);
   box(p,nickel,s*(w+1),y+14,z,2,2,l-4,0,0,s*.72);
   for(let j=0;j<12;j++)box(p,K,s*(w+3),y+4,h-10-j*4,1.5,16,1.6,-.29);
   if(!offen)box(p,steel,s*(w-9),y+17,z,5,2,l-7);
  }else if(k==='heavy'){
   bevel(p,0x394652,s*(w-2),y+2,z,18,43,l,6);
   box(p,nickel,s*(w+7),y+12,z,2,4,l-11);
   for(let j=0;j<6;j++)box(p,K,s*(w+7),y,h-20-j*10,2,18,5,-.19);
  }else if(k==='tactical'){
   bevel(p,coal,s*(w-1),y,z,8,adler?34:28,l,3);
   for(const start of [h-13,50-v])for(let j=0;j<5;j++)
    box(p,0x74787a,s*(w+3),y,start-j*9,5,24,5,-.24);
   box(p,steel,s*(w+3),y+8,z,1.2,2,l*.27);
  }else if(k==='stainless'){
   // Eigene silberne Facetten und feine Bürstspuren im lokalen Farbpass.
   // Die gemeinsam genutzten Materialien und das Visier bleiben unverändert.
   const hoehe=adler?43:31;
   bevel(p,0xd9dfe0,s*(w-2),y,z,7,hoehe,l+9,3);
   box(p,0xf1f3ed,s*(w-5),y+hoehe*.5,z,6,4,l+8,0,0,-s*.66);
   for(let j=0;j<12;j++)streak(p,j%2?nickel:steel,s*(w+1.6),y+9-j*1.6,z+Math.sin(j)*9,l*.83,.69);
   for(let j=0;j<8;j++)box(p,iron,s*(w+1.6),y,h-10-j*5,2,22,2,-.22);
  }
 }
 if(k==='stainless'){
  if(!offen)box(p,0xc5cdd0,0,y+(adler?25:17),z,adler?34:27,3,l+4);
  bevel(p,0xbac2c9,0,y,h,2*w-4,adler?37:29,4,6);
  barrel(p,coal,y,h+2.3,8,2);barrel(p,nickel,y,h+4,4,2);
 }
}
export function schlittenBau(a){
 const id=a.id==='dual'?'pistol':a.id,auswahl=schlitten(id);
 if(!a.slide||auswahl.length<2)return;
 const [w,y,v,h]=masse[id],teile=a.schlittenTeile={};
 const original=a.schlittenSerie=group(a.slide);
 original.name='Serienschlitten';
 original.userData.build=a.slide.userData.build;
 delete a.slide.userData.build;
 a.schlittenGravur=a.slide.children.filter(child=>child.isMesh);
 for(const child of a.schlittenGravur)original.add(child);
 for(const k of auswahl){
  if(k==='standard')continue;
  const p=teile[k]=group(a.slide);
  p.name='Schlitten · '+k;p.visible=false;
  if(k==='light'){
   leicht(p,id,w,y,v,h);
   if(id==='g18'||id==='shield'||id==='m1911'){
    const innen=a.schlittenInnenlauf=group(a.body);
    innen.name='Lauf im Fenster';innen.visible=false;
    barrel(innen,steel,a.height,-v*.54,10,v*.91);
   }
  }else if(k==='extended'){
   const d=laufDelta({id,barrel:'long'}),mitte=-v-d/2;
   // Die durchgehende Schale wächst schon mit dem Lauf. Extended ergänzt nur das Profil.
   bevel(p,coal,0,y+16,mitte,23,4,d-5,2);
   for(const s of seiten){
    box(p,steel,s*w,y+7,mitte,3,3,d-3);
    for(let j=0;j<3;j++)box(p,K,w*s,y,mitte+9-j*9,2,18,4,-.22);
   }
  }else flanken(p,k,id,w,y,v,h);
 }
}
export function schlittenBild(a,g){
 if(!a.schlittenTeile)return;
 const k=g.slide??'standard';
 a.schlittenSerie.visible=k!=='light';
 // Die aufgedruckte Werkskennung würde eine breitere Seitenwange schneiden.
 for(const platte of a.schlittenGravur)platte.visible=k==='standard'||k==='extended';
 if(a.schlittenInnenlauf)a.schlittenInnenlauf.visible=k==='light';
 for(const [name,p] of Object.entries(a.schlittenTeile))p.visible=k===name;
}
