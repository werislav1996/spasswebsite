// Der Plan wird vor empore() aufgebaut. Die drei nördlichen Räume liegen
// nach dem Ausbau 3 m über dem Studio. Das Nordfenster gehört auf dieses Deck.
export function medienbau(m,solid){
 const {Glasbrücke:a,Bildtechnik:h,Dachterrasse:r}=m.nodes
 const z=a.z-a.d/2,y=a.y+3
 a.sides.N=[[a.x-a.w/2,a.x+a.w/2]]
 solid('swall',a.x,(a.y+y+.8)/2,z,a.w,y+.8-a.y,.15)
 solid('sglass',a.x,y+2.42,z,a.w,3.24,.12,'glass')
 solid('swall',a.x,(y+4.04+a.y+a.h)/2,z,a.w,a.y+a.h-y-4.04,.15)

 // Die Buchse liegt auf der freien Seite des Regiepults. Der Knoten
 // selbst bleibt sogar für den letzten Schritt der Kabelwache frei.
 const teil=(id,x,y,z,w,h,d,mat='metal')=>
  solid('sbau',x,y,z,w,h,d,mat,{id,bau:true,modell:true})
 teil('Regiepult',h.x,h.y+.515,h.z+1,2.46,1.03,.82)
 teil('Regiemonitor',h.x,h.y+1.68,h.z+1.22,1.96,1.16,.18)
 teil('Rednerpult',20.12,12.545,11.66,1.37,1.09,.61,'wood')
 teil('Garderobe',82.19,13.08,.95,6.74,2.16,.7,'wood')
 teil('Foyerschirm',96,16.44,13.3,.18,3.76,6.59)

 // Das Standardgeländer liefert dieselben Pfosten an Zeichner und Strahltest.
 // West- und Südtreppe schliessen mit ihrer vollen Breite an.
 const l=r.x-r.w/2+.09,o=r.x+r.w/2-.12,n=r.z-r.d/2+.09,s=r.z+r.d/2-.09
 for(const rand of [[l,n,o,n],[o,n,o,s],[l,n,l,r.z-2.5],[l,r.z+2.5,l,s],[l,s,r.x-2.5,s],[r.x+2.5,s,o,s]])
  m.rails.push([...rand,r.y])
}
