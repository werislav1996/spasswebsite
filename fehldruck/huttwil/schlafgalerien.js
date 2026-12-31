// Vier Zimmer unter dem First der Krone. Aufgang, Treppenloch und
// Betten belegen oben und unten unterschiedliche Bereiche derselben Fläche.
export const schlafgalerien={
 l:-.68,r:3.68,v:.36,t:11.48,hub:2.46,h:2.22,
 antritt:3.46,austritt:.38,n:14,breite:1.055,
 zimmer:['Weites Land','Kornfeld','Morgenrot','Tannwald']
}

export function zimmertiefe(g){
 return (g.t-g.v)/g.zimmer.length
}

export function galerieziele(r){
 const ziele=[]
 for(const og of r.stock){
   const g=og.galerien
   if(!g)continue
   for(const [i,name] of g.zimmer.entries()){
     const d=g.v+i*zimmertiefe(g)+1.66
     const blick=r.sicht(-.11,d,1.475,-.29,og.nr)
     blick.ebene+=g.hub
     ziele.push({name,blick})
   }
 }
 return ziele
}

// Der letzte Stand entscheidet, ob man sich am Bett unter der Platte
// oder auf dem oberen Absatz befindet. Die seitlichen Wangen bleiben fest.
export function galeriestand(g,x,d,y,radius){
 const {l,r,v,t,hub,antritt,austritt,n,breite}=g
 if(d<v||d>t||x<l||x>r)return y>.3?null:undefined
 const tiefe=zimmertiefe(g),z=(d-v)%tiefe
 if(x>=austritt&&x<=antritt&&z<breite+radius){
   if(z<radius+.05||z>breite-radius-.05)return null
   const i=Math.min(n,1+Math.floor((antritt-x)*n/(antritt-austritt)))
   const stufe=i*hub/n
   return Math.abs(y-stufe)<.30?stufe:null
 }
 if(y<.3)return
 if(y<hub-.3||x<l+radius||x>r-radius||z<radius+.05||z>tiefe-radius-.05)return null
 if(z>breite-radius-.05&&x>austritt-radius&&z<breite+radius)return null
 if(z>=breite+radius&&x>.975-radius)return null
 return hub
}
