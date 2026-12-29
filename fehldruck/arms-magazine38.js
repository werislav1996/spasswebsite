// Die Snake entriegelt zwei einzelne Zuführungen. Bei der AF2011
// verbindet ein gemeinsamer Fuss beide Schächte zu einer Baugruppe.
import {PI,K,coal,iron,steel,nickel,brass,box,barrel,ring,bevel} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {spirale104} from './arms-spirale104.js'
import {fenster109} from './arms-magazin109.js'
const seiten=[-1,1]

// Trommelachse parallel zum jeweiligen Lauf. Die vorstehenden Rippen
// und Nabendeckel sind Teil des bewegten Magazins.
function trommel(parent,x,y,z,r,tiefe,speichen){
 const p=teil(parent,x<0?'Doppeltrommel · links':'Doppeltrommel · rechts',x,y,z)
 barrel(p,coal,0,0,r,tiefe)
 barrel(p,iron,0,0,r-5,tiefe+4)
 const deckel=-tiefe/2-2
 ring(p,steel,0,0,deckel,r-8,2.4)
 for(let j=0;j<speichen;j++){
  const winkel=j*2*PI/speichen,abstand=r*.55
  box(p,coal,Math.cos(winkel)*abstand,Math.sin(winkel)*abstand,deckel,
   r*.58,5,4,0,0,winkel)
 }
 barrel(p,steel,0,deckel,r*.32,7)
 barrel(p,K,0,deckel-4,r*.22,4)
 barrel(p,nickel,0,deckel-6,r*.105,3)
 return p
}

export function snakeMagazin(parent,n,witness,k){
 const kompakt=k==='compactDrum',r=kompakt?38:k==='drum'?50:0
 const h=kompakt?80:r?119:k==='long'?232:161,fenster=h-r
 for(const s of seiten){
  const b=teil(parent,s<0?'Zuführung links':'Zuführung rechts',s*24,0,0)
  bevel(b,k==='clear'?0x425d66:iron,0,-h/2,0,35,h,69,6)
  for(const t of seiten)for(const z of [-22,22])box(b,coal,t*17,-h/2,z,4,h-25,8)
  let patronen
  const m=teil(b,'Vorrat',s*18,0,0)
  if(r){
   bevel(b,steel,0,-fenster,0,41,10,75,4)
   const d=kompakt?73:82
   const rolle=trommel(b,s*(r-19),-h,0,r,d,kompakt?5:8)
   patronen=spirale104(rolle,n/2,r,d/2-4.5,0,0,false,s>0?'rechts':'links')
   box(b,K,s*18,-fenster*.5,0,2,fenster-12,22)
   box(m,brass,1.4*s,-(fenster-14)*.5,0,2,fenster-14,17)
   for(let i=1;i<4;i++)box(b,coal,s*20,-fenster*i/4,0,2,2,21)
  }else{
   bevel(b,coal,0,-h,0,41,12,75,4)
   patronen=fenster109(b,n/2,s*18,-6,0,h-14,26)
   box(m,brass,1.4*s,-(h-14)*.5,17,2,h-14,3)
  }
  if(s>0)patronen.name='Sichtpatronen · rechts'
  else patronen.userData.getrennt=true
  const oben=teil(b,'Zubringer',0,4,0)
  barrel(s<0?teil(oben,'Zubringerpatrone'):oben,brass,0,0,6,54)
 }
 return [-18,-h*.61,0]
}

export function afMagazin(parent,n,witness,k){
 const p=teil(parent,'Magazinkörper'),top=teil(p,'Zubringerpatrone')
 const klar=k==='clear',paar=k==='twin'
 const h=paar?76:k==='stick'?111:k==='long'?59:klar?49:33
 for(const s of seiten){
  const x=11*s
  if(klar){
   // Zwei offene Seitenfenster im schmalen, durchbrochenen Rahmen.
   for(const z of [-11,23])bevel(p,steel,x,-h/2,z,20,h,6,3)
   box(p,iron,s*4,-h/2,6,6,h,33)
   bevel(p,iron,x,-2,6,20,5,39,2)
  }else bevel(p,iron,x,-h/2,6,20,h,39,3)
  barrel(top,brass,0,6,5,28,x)
  box(p,coal,x,-h*.5,26,10,h-12,3)
  if(paar)trommel(p,s*36,-h,6,34,49,6)
  if(k==='stick'||k==='long'){
   for(let i=1;i<=(k==='stick'?6:3);i++)barrel(p,K,-i*14,27,3,3,x)
  }
 }
 const fuss=paar?40:h
 bevel(p,coal,0,-fuss,6,paar?61:50,11,47,4)
 box(p,nickel,0,-fuss+5,6,47,3,45)
 if(paar)bevel(p,steel,0,-h+8,6,20,34,47,4)
 if(paar){
  parent.userData.parallel109=true
  const deckel=teil(p,'Doppelantrieb',0,-h,6)
  spirale104(deckel,n,34,20,0,36)
 }else fenster109(p,n,-22,-3,6,fuss-8,klar?25:14,true)
 parent.userData.plakette=[0,-fuss+6,29,0]
 return [paar?-36:-22,-h*.73,6]
}
