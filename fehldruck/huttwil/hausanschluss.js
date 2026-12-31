// Verbindungen von der Schwelle zum sichtbaren Umschwung. Die örtliche
// u-Achse folgt der Fassade, v zeigt nach draussen. Die Vermessung
// begrenzt die Breite. Fugen, Matten und Ablaufrinnen sind Entwürfe.
import {aufgangBelag} from './hausaufgaenge.js'

export function hausanschluss(id,at,sample){
 const teile=[]
 const feld=(l,v,r,t)=>teile.push([...at(l,v),...at(r,v),...at(r,t),...at(l,t)])
 function bisStrasse(b){
   // Jeder Rand endet an seiner eigenen Schnittstelle mit der Strasse.
   const ende=u=>{
     let v=0
     while(v<8&&sample(u,v)!=='road')v+=.05
     for(let schritt=.025;schritt>.0001;schritt*=.5)
       if(sample(u,v-schritt)==='road')v-=schritt
     return at(u,v)
   }
   teile.push([...at(-b,0),...at(b,0),...ende(b),...ende(-b)])
 }
 const stufen=aufgangBelag(id)
 if(stufen)teile.push(stufen)
 switch(id){
   case 1440947:feld(-.928,0,.884,1.368);break // Ibachstrasse 4
   case 1440980:bisStrasse(.662);break // Ibachstrasse 9a
   case 1441087: // Haldenstrasse 51
     feld(-.922,0,.922,1.521)
     bisStrasse(.591)
     break
   case 1441122: // Bubenbergstrasse 10a, seitlich auf die Zufahrt
     feld(3.272,-.954,4.783,.642)
     break
   case 1441287: // Rotbachweg 23, entlang der Hauswand bis zum Kiesplatz
     feld(2.348,.068,5.219,1.331)
     feld(4.143,-1.023,5.219,.613)
     break
   case 1441340: // Langenthalstrasse 27, zwischen Tür und offenem Tor
     feld(-.666,0,.626,3.68)
     break
   case 1441343: // Langenthalstrasse 33, Seitenvordach an der Einfahrt
     feld(-1.194,0,1.157,1.513)
     break
   case 1441642: // Blumenweg 4a, zurückversetzte Vorhalle
     feld(-1.599,0,1.581,1.499)
     feld(-.692,1.386,.692,2.77)
     break
   case 1441649:feld(-.978,0,.987,1.286);break // Blumenweg 9
   case 1441766:bisStrasse(.775);break // Häbernbadstrasse 15
   case 9017486: // Silostrasse 7, am oberen Absatz um die Ecke
     feld(-.783,6.691,3.391,7.874)
     feld(2.173,7.729,3.391,9.273)
     break
   case 191632886: // Roggenweg 6, durch den Spalt zum Nachbarbau
     feld(-.916,0,3.935,1.336)
     feld(2.722,1.215,3.935,3.428)
     break
   case 502116493:feld(-7.204,0,7.212,1.352);break // Wiesenstrasse 18a, alle fünf Tore
 }
 return teile
}

export function bodendetails({height,kit:k},door){
 const {x,z,dx,dz,id}=door
 const winkel=-Math.atan2(dz,dx),ort=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const h=(u,v)=>height(...ort(u,v))
 // Kurze Elemente statt einer schwebenden langen Platte auf die
 // schrägen Dreiecke setzen. Nuten liegen knapp über dem Stein.
 const box=(u,v,a,w,d,t,c,m=0)=>{
   const [X,Z]=ort(u,v)
   k.box(X,h(u,v)+a-t/2,Z,w,t,d,c,m,0,winkel)
 }
 if(id===502116493){
   for(let i=0;i<80;i++){
     const u=(i-39.5)*.176
     box(u,.872,.014,.176,.158,.076,0x525352)
     for(const d of [-.052,0,.052])box(u+d,.872,.021,.018,.134,.035,0x9b9992,6)
   }
 }else if(id===1441642||id===1441343||id===1440947||id===1441087||id===1441649||id===191632886){
   const braun=id===1441343||id===1441649||id===191632886
   for(let i=0;i<11;i++){
     const u=(i-5)*.086
     for(let j=0;j<5;j++){
       const v=.384+j*.081
       box(u,v,.023,.087,.082,.063,0x3b3b37)
       box(u,v,.032,.074,.066,.044,braun?0x895d41:0x58645c)
     }
   }
 }
}
