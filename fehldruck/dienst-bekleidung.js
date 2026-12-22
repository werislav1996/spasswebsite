// Stoff, Ärmelband, Brustplatte, Kopfschutz. Das Material bleibt matt.
// Die Gruppen teilen sich einen Schnitt. Neue Kapitel brauchen weder
// eigene Skelettpools noch einen zusätzlichen Zeichenaufruf pro Körper.
const T=globalThis.THREE
export const schnitte=[
 [0x3c5268,0xc64336,0x2d3848,0x293648], // Objektschutz
 [0x465761,0xe6d26a,0xc0782c,0xe49b30], // Rollfeld, Verkehr und Hebezeug
 [0x34353e,0xa8834c,0x22262b,0x292932], // Personenschutz
 [0x74654a,0xd4833c,0x4f4738,0x827053], // Werkhalle und Garage
 [0x9faeae,0xd14335,0x596b79,0xc8d2d2], // Schnee
 [0x3d4844,0x737d68,0x2b322e,0x48574c], // Tarnanzug
 [0x353d47,0xb84535,0x262c35,0x272d31], // Eingriff
 [0x346263,0xe3a036,0x243f49,0x31484f], // Schiffsdienst
 [0x514d42,0xe5b45b,0x382e2a,0x322d2b]  // Kommando
]
const schicht=[0,0,0,3,2,0,7,3,5,4,5,3,0]
export function schnitt(e,s){
 if(!s.sw||!e.sw)return -1
 const rolle=e.sw.rolle
 if(e.sw.rang==='Kommandant')return 8
 if(['breach','shield','heavy'].includes(rolle))return 6
 if(s.sw.n===9)return 4
 if(['hunter','sniper'].includes(rolle))return 5
 if(e.sw.gerät==='kelle'||[2,3,6,7,10,11].includes(s.sw.n)&&
   (e.sw.dienst?.pose==='schrauben'||rolle==='melee'||rolle==='foreman'))return 1
 if(rolle==='escort'&&(s.sw.n===4||s.sw.n===12))return 2
 return schicht[s.sw.n]??0
}
// Uniformwechsel nur beim Zuteilen eines Poolmodells. Nahe und ferne
// Geometrie nutzen denselben Farbpuffer. Hände und Ausrüstung bleiben frei.
export function ankleiden(r,e,s){
 const art=schnitt(e,s)
 if(art===(r.schnitt??-1))return
 const serie=[r.stoff,0xa9322b,0x484d40]
 if(!r.stiche){
  const farben=serie.map(c=>new T.Color(c).toArray().map(Math.fround))
  r.stiche=[]
  for(const [,geo] of r.details){
   const attr=geo.attributes.color,a=attr.array
   for(let i=0;i<a.length;){
    let j=i+3
    while(j<a.length&&a[i]===a[j]&&a[i+1]===a[j+1]&&a[i+2]===a[j+2])j+=3
    const index=farben.findIndex(c=>a[i]===c[0]&&a[i+1]===c[1]&&a[i+2]===c[2])
    if(index>=0)r.stiche.push({attr,i,j,index})
    i=j
   }
  }
 }
 const stoff=(schnitte[art]||serie).map(c=>new T.Color(c))
 for(const {attr,i,j,index} of r.stiche){
  for(let k=i;k<j;k+=3)stoff[index].toArray(attr.array,k)
  attr.needsUpdate=true
 }
 r.schnitt=art
}
