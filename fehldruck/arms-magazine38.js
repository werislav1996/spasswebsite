// Die Snake entriegelt zwei einzelne Zuführungen. Bei der AF2011
// verbindet ein gemeinsamer Fuss beide Schächte zu einer Baugruppe.
import {PI,K,coal,iron,steel,nickel,brass,box,barrel,ring,bevel} from './arms-mesh.js'
import {teil} from './arms-serie.js'
const seiten=[-1,1]

// Trommelachse parallel zum jeweiligen Lauf. Die vorstehenden Rippen
// und Nabendeckel sind Teil des bewegten Magazins.
function trommel(parent,x,y,z,r,tiefe,speichen){
 const p=teil(parent,x<0?'Doppeltrommel · links':'Doppeltrommel · rechts',x,y,z)
 barrel(p,coal,0,0,r,tiefe)
 barrel(p,iron,0,0,r-5,tiefe+4)
 for(const s of seiten){
  const deckel=s*(tiefe/2+2)
  ring(p,steel,0,0,deckel,r-8,2.4)
  for(let j=0;j<speichen;j++){
   const winkel=j*2*PI/speichen,abstand=r*.55
   box(p,coal,Math.cos(winkel)*abstand,Math.sin(winkel)*abstand,deckel,
    r*.58,5,4,0,0,winkel)
  }
  barrel(p,steel,0,deckel,r*.32,7)
  barrel(p,K,0,deckel+s*4,r*.22,4)
  barrel(p,nickel,0,deckel+s*6,r*.105,3)
 }
}

export function snakeMagazin(parent,n,witness,k){
 const kompakt=k==='compactDrum',r=kompakt?38:k==='drum'?50:0
 const h=kompakt?80:r?119:k==='long'?232:161,fenster=h-r
 for(const s of seiten){
  const b=teil(parent,s<0?'Zuführung links':'Zuführung rechts',s*24,0,0)
  bevel(b,k==='clear'?0x425d66:iron,0,-h/2,0,35,h,69,6)
  for(const t of seiten)for(const z of [-22,22])box(b,coal,t*17,-h/2,z,4,h-25,8)
  if(r){
   bevel(b,steel,0,-fenster,0,41,10,75,4)
   trommel(b,s*(r-19),-h,0,r,kompakt?73:82,kompakt?5:8)
  }else bevel(b,coal,0,-h,0,41,12,75,4)
  const m=teil(b,'Vorrat',s*18,0,0)
  box(b,K,s*18,-fenster*.5,0,2,fenster-12,22)
  box(m,brass,1.4*s,-(fenster-14)*.5,0,2,fenster-14,17)
  const stufen=r?4:9
  for(let i=1;i<stufen;i++)box(b,coal,s*20,-fenster*i/stufen,0,2,2,21)
  barrel(teil(b,'Zubringer'),brass,4,0,6,54)
  // Das Fenster für die Gesamtladung folgt dem linken Schacht. Die
  // äusseren Skalen zeigen den tatsächlichen Vorrat der jeweiligen Seite.
  if(s<0){
   const top=teil(b,'Zubringerpatrone'),felder=Math.min(10,n/2,Math.floor((fenster-12)/5))
   witness(top,felder,-16,-5,33,fenster-12,4).userData.felder=felder
  }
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
 const felder=Math.min(10,n/2)
 witness(p,felder,-22,-3,6,fuss-8,klar?25:14,false,44).userData.felder=felder
 return [paar?-36:-22,-h*.73,6]
}
