import {roofLimit,roofOverBox} from './eaves.js'
import {wohnglas} from './windowstyles.js'

const linksRechts=[-1,1],dunkel=0x292d2d,stein=0xb7ae99,hell=0xe2ddca
const tuch=[0xa9804e,0x808a77,0x9b6047,0x506971,0xc3b99a,0x77746a]

// Die Leibung deckt den gezeichneten Öffnungsumriss ab. Die Scheibe
// sitzt zwischen den Pfosten, dahinter bleibt der Vorhang des Raums.
function fenster(s,u,y,h,r,n,b,id){
 const {box,f,model}=s,{art,ton,rahmen}=f.ausbau
 const neu=art===4||art===5
 const w=neu?Math.min(1.76,b-.24):Math.min(1.19,b-.284)
 const stock=neu?.058:.073
 const paar=neu&&n%5===0
 const fluegel=paar?3:2
 const farbe=neu?rahmen:n%7<5?hell:rahmen
 const sturz=neu?0x827f77:stein
 const key=Math.round(f.x*503+f.z*213+u*127+y*211)
 const oben=y+h,unten=y-h
 // Schattenfuge, Umrandung und schräge Abdeckung mit Tropfkante.
 box(u,y,.016,b,h*2+.318,.047,art===2&&r?0x8d6242:art===3&&r?0x875e41:ton)
 box(u,y,.045,w+.122,h*2+.12,.036,dunkel)
 box(u,y,.065,w-.061,h*2-.087,.032,0x485864,wohnglas(key,paar?3:neu?1:art-1,true))
 for(const sign of linksRechts){
   box(u+sign*w*.5,y,.094,stock,h*2+.11,.112,farbe)
   box(u+sign*(w*.5+.077),y,.063,.084,h*2+.162,.123,sturz)
   box(u,y+sign*h,.094,w+.076,stock,.112,farbe)
 }
 for(let i=1;i<fluegel;i++)box(u+w*((paar?i/fluegel:neu?.379:.5)-.5),y,.104,.047,h*2,.065,farbe)
 if(!neu&&(art===1||n%3===0))box(u,y+h*.469,.096,w,.038,.053,farbe)
 box(u,unten-.105,.134,w+.317,.098,.277,sturz,0,.047)
 box(u,unten-.164,.238,w+.28,.036,.043,0x726858)
 box(u,oben+.088,.093,w+.277,.109,.199,sturz)
 let motiv='Steinrahmen'
 if(neu){
   // Führungsschienen, Kasten und unterer Abschluss der Rafflamellen.
   const l=(n%8)*.188+.034
   box(u,oben+.085,.172,w+.23,.147,.112,rahmen)
   for(const sign of linksRechts)box(u+sign*(w*.5+.012),y,.18,.032,h*2,.038,rahmen)
   if(l>.1)box(u,oben-l*.5,.181,w-.023,l,.027,tuch[(n>>>3)%tuch.length],35)
   box(u,oben-l,.186,w+.01,.043,.046,rahmen)
   motiv='Raffstore'
 }else{
   const breite=(b-w-.304)*.5
   if(breite>.218){
     for(const sign of linksRechts){
       const t=u+sign*(w*.5+.137+breite/2)
       box(t,y,.083,breite,2*h+.038,.106,rahmen,art===3?19:35)
       for(const e of linksRechts){
         box(t,y+e*(h-.064),.142,breite,.107,.048,rahmen)
         box(t-sign*breite*.228,y+e*(h-.193),.153,breite*.628,.034,.041,dunkel)
       }
       box(t+sign*breite*.386,y,.145,.047,2*h,.044,rahmen)
     }
     motiv='Klappläden'
   }
 }
 if(art===1){
   box(u,oben+.159,.136,w+.343,.054,.252,0xd3c6ae)
   box(u,oben+.107,.192,.176,.155,.119,stein)
 }
 // Blumenkästen mit Boden, Haltebügeln und einzelnen Pflanzen.
 if(!neu&&n%5===0){
   const breite=w-.064
   box(u,unten+.011,.216,breite,.174,.189,n%3?0x8f482e:0x5d4c43,19)
   box(u,unten+.096,.216,breite+.028,.023,.208,0x583c31)
   for(const sign of linksRechts)box(u+sign*.36*breite,unten+.019,.31,.039,.211,.032,0x534f45)
   for(let j=-2;j<=2;j++){
     const t=u+j*breite*.189,v=.219+.026*(j%2),p=unten+.146+.041*Math.sin(n+j)
     s.k.ell(...s.p(t,p,v),.261,.148,.206,j%2?0x4d6b34:0x607635,23)
     s.k.ell(...s.p(t+.036,p+.051,v+.052),.111,.089,.102,n%2?0xc83334:0xe5c5ac)
   }
 }
 model.fassaden.fenster.push({id,motiv,reihe:r,profil:art,oberkante:oben+.19,
   ...lage(s,u,b,.34)})
}

function lage(s,u,b,tiefe){
 const {dx,dz}=s.f,[x,,z]=s.p(u,0,0)
 return {x,z,dx,dz,b,tiefe}
}

// Bei geneigten Anbauten kann die Dachunterseite vor der Wand tiefer
// sein als an der Mauer. Über die Breite und die Tiefe kontrollieren.
export function traufgrenze(s,dach,u,b,tiefe){
 const [x,,z]=s.p(u,0,0)
 let ende=Math.min(s.clear(u,b*.5),roofOverBox(dach,x,z,s.f.dx,s.f.dz,b,tiefe)-.024)
 const n=Math.ceil(b/.073)
 for(let j=0;j<=n&&Number.isFinite(ende);j++){
   const a=u+b*(j/n-.5)
   for(const d of [.004,.057,.099,tiefe*.56,tiefe*.79,tiefe]){
     const [x,,z]=s.p(a,0,d)
     ende=Math.min(ende,roofLimit(dach,x,z)-.024)
   }
 }
 return ende
}

export function wohnseite(s,id,dach,seed,balkon){
 const {f,box,model}=s,{art,rahmen}=f.ausbau
 const first=f.pitch*.5-(f.shift??0),h=Math.min(.886,f.floor*.285)
 const b=Math.min(2.34,f.pitch*.955)
 if(b<1.992)return
 for(let j=0,u=first;u<f.len-.78;j++,u+=f.pitch){
   if(!f.windowRows?.[j]||u<b/2+.044||u>f.len-b/2-.044)continue
   const stellen=[u-b*.5,u,u+b*.5]
   if(!stellen.every(t=>s.free(t,.36,.2)))continue
   const grenze=traufgrenze(s,dach,u,b,.34)
   const boden=Math.max(...stellen.map(t=>s.at(t,.19)))
   for(let r=0;r<Math.min(5,f.windowRows[j]);r++){
     const y=f.h+f.floor*(r+.5)
     if(y+h+.19>grenze||y-h<boden+.34)continue
     if(!r&&s.doors.some(d=>Math.abs(d.u-u)<b/2+1.08))continue
     if(balkon&&r===1&&Math.abs(balkon.u-u)<b/2+.66)continue
     if(s.balconyDoors?.some(d=>Math.abs(u-d.u)<b/2+.76&&Math.abs(y-d.y-1.4)<1.95))continue
     fenster(s,u,y,h,r,(seed+j*43+r*139+Math.round(f.x*301))>>>0,b,id)
   }
 }
 // Flache Lüftungsöffnung im fensterfreien Bereich unter dem First.
 // Zuerst die Lage der höchsten freien Stelle im gezeichneten Giebel suchen.
 if(art>3||f.len<5.4||f.len>24)return
 let oben=-Infinity,m
 for(let t=.9;t<f.len-.89;t+=.23){
   const k=s.clear(t,.46)
   if(k>oben){oben=k;m=t}
 }
 if(!m||!s.free(m,.34,.19)||oben<f.h+3.4||
    !(oben-s.clear(.5,.24)>1.2&&oben-s.clear(f.len-.5,.24)>1.2))return
 const y=Math.min(oben,traufgrenze(s,dach,m,.922,.19))-.478
 if(y<f.h+2.85||!Number.isFinite(y))return
 for(let i=-1;i<f.windowRows.length;i++){
   if(Math.abs(first+i*f.pitch-m)>1.67)continue
   if(f.windowRows[i]&&f.h+f.floor*(f.windowRows[i]-.5)+h+.59>y)return
 }
 box(m,y,.061,.907,.538,.155,rahmen)
 box(m,y,.133,.763,.427,.047,dunkel)
 for(let j=-2;j<=2;j++)box(m,y+j*.081,.149,.77,.051,.078,0xa39a81,0,.29)
 model.fassaden.bauteile.push({id,oberkante:y+.272,...lage(s,m,.922,.19)})
}
