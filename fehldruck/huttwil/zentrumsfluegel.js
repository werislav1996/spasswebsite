// Nordwestansicht ab Kreisel und Ostseite ab Bahnhofplatz.
// https://www.vba.ch/images/content/projekte/1628_huttwil_bahnhofstrasse/00.jpg
// https://www.hrs.ch/de/projekte/einkaufszentrum-coop
// Von den Fotos übernommen sind die Hauptachsen und der Wechsel von
// Loggien, weissen Blenden und roten Stoffstoren. Einbautiefen, Belegung
// und der Anschluss am verdeckten Hofende sind im Spiel angenähert.
import {wohnglas} from './windowstyles.js'
import {roofOverBox} from './eaves.js'

const kalk=0xebe7dc,schatten=0x303239,rahmen=0x656664,blech=0xaba9a6
const textil=[0x864e4b,0x744446,0x694344]

export function zentrumsfenster(box,u,y,w,h,key,stand,loge=false){
 box(u,y,.062,w+.164,h+.177,.171,kalk)
 box(u,y,.144,w+.057,h+.063,.062,schatten)
 if(loge){
   // Schattenfuge mit seitlicher Laibung, Geländer und Milchglas.
   box(u,y,.176,w,h,.036,0x363943)
   box(u-.108*w,y-.056,.196,w*.716,h-.14,.026,0x39484c,wohnglas(key,3,true))
   box(u-w*.18,y,.22,.042,h-.064,.03,blech)
   box(u,y-.5*h+.495,.35,w-.017,.972,.036,0x89969a,34)
   for(const v of [.066,.958])box(u,y-.5*h+v,.365,w,.05,.056,rahmen,6)
   for(const a of [-1,1])box(u+a*(w/2-.029),y,.251,.069,h,.232,0xbbbcb7)
   box(u,y+.5*h-.061,.238,w,.128,.208,0x777978)
 }else{
   box(u,y,.177,w,h,.034,0x3f515a,wohnglas(key,3,true))
   box(u,y,.201,.067,h,.049,rahmen)
   for(const a of [-1,1])box(u+a*(w/2-.018),y,.192,.044,h,.087,blech,6)
   const l=Math.max(.06,Math.min(h-.024,stand))
   box(u,y+h/2-l/2,.243,w-.06,l,.027,textil[key%3],35)
   box(u,y+h/2-l,.262,w-.043,.052,.043,rahmen,6)
 }
 box(u,y-h*.5-.056,.175,w+.19,.088,loge?.409:.27,blech,6)
}

// Die Wand wird entlang der in swissBUILDINGS enthaltenen Knicke
// parametrisiert. Bei der Ostseite kommt u von der hinteren Ecke.
export function zentrumsfluegel(model,faces,dach){
 const k=model.kit
 const west=faces.filter(f=>f.dx<-.54&&f.dz>.8&&f.x< -382)
 const ost=faces.filter(f=>f.dz<-.96&&f.dx>.17)
 for(const [seite,kanten] of [west,ost].entries()){
   if(!kanten.length)continue
   let ende=0
   const abschnitte=kanten.map(f=>{
     const start=ende
     ende+=f.len
     return {f,start}
   })
   if(ende<45)continue
   for(const f of kanten)f.pitch=0
   function lokal(b){
     let i=abschnitte.length-1
     while(i>0&&abschnitte[i].start>b)i--
     const {f,start}=abschnitte[i]
     const {x,z,dx,dz}=f,a=Math.atan2(-dz,dx)
     const p=(u,y,v)=>[x+dx*(u-start)-dz*v,y,z+dz*(u-start)+dx*v]
     const box=(u,y,v,w,h,d,c,m)=>k.box(...p(u,y,v),w,h,d,c,m,0,a)
     const at=u=>{const [x,,z]=p(u,0,.15);return model.height(x,z)}
     return {f,p,box,at}
   }
   const band=2.528
   for(const {f,start} of abschnitte){
     const u=start+f.len/2,{box,at}=lokal(u)
     const tief=Math.min(at(start),at(start+f.len),at(u))-.29
     box(u,band,.074,f.len,.124,.215,kalk)
     box(u,(tief+band)/2,.016,f.len,band-tief,.077,0x848581,37)
     box(u,tief+.351,.042,f.len,.681,.081,0xa8a7a3,37)
   }
   const paare=seite?8:7
   const schritt=(ende-(seite?0:4.1))/paare
   for(let j=0;j<2;j++)for(let i=0;i<=paare;i++){
     const einzeln=i===paare
     if(einzeln&&seite)continue
     const mitte=einzeln?ende-2.55:(i+.5)*schritt
     const y=4.35+j*3.12,h=2.393
     const {box}=lokal(mitte)
     if(!einzeln)box(mitte,y,.061,schritt*.76,h+.165,.153,kalk)
     for(const a of einzeln?[0]:[-1,1]){
       const u=mitte+a*schritt*.244
       const {p,box,f}=lokal(u),[x,,z]=p(u,0,0)
       const w=einzeln?1.58:schritt*(a>0?.308:.265)
       if(roofOverBox(dach,x,z,f.dx,f.dz,w+.19,.384)<y+h/2+.12)continue
       const key=seite*46+j*19+i*2+a+1
       const loge=einzeln||(!seite?i===0&&a<0||[1,2,5,6].includes(i)&&a>0&&!j:
         [1,4,7].includes(i)&&a>0)
       zentrumsfenster(box,u,y,w,h,key+191751391,[2.37,.21,1.19,2.36,2.37,.54,2.36,.12][key%8],loge)
     }
   }
   // Glasband um die Ecke, dahinter die quer zu den Scheiben
   // endenden Regale. Auf der Ostseite verbleibt eine massive Wand.
   const rand=seite?ende-12.2:0,anzahl=seite?2:8
   for(let i=0;i<anzahl;i++){
     const w=seite?1.11:1.582,u=rand+w*(i+.5)
     const {box,at}=lokal(u)
     const unten=at(u)+.182,h=band-unten-.14,y=unten+h/2
     box(u,y,.068,w,h,.104,schatten)
     box(u,y,.116,w-.08,h-.08,.064,0x354d56,34)
     if(!seite){
       // Die tiefen Querregale laufen zur Ecke aus. Über den niedrigen
       // Abteilen bleiben Deckenleuchten und die hintere Reihe sichtbar.
       const reihen=[2,3,2,4,4,2,3,3][i]
       for(let j=0;j<reihen;j++){
         const fach=unten+.254+j*.525
         box(u,fach,.176,w-.08,.087,.164,0x8d8e84)
         box(u,fach,.26,w-.093,.036,.028,0xdccdad)
         const anzahl=4+(i*2+j)%4,b=(w-.163)/anzahl
         for(let r=0;r<anzahl;r++){
           const n=(Math.floor(r/2)+i*3+j)%6,hoch=.242+.037*n
           const x=u+b*(r-(anzahl-1)*.5)
           box(x,fach+.043+hoch/2,.194,b-.024,hoch,.118,
             [0xb76131,0xb8b090,0x707b4b,0xa03037,0x957451,0x53625d][n])
           box(x,fach+.086+hoch*.43,.26,b*.771,.091,.021,n===1?0x815438:kalk)
         }
       }
       box(u,band-.35,.188,w-.2,.044,.081,0xf9edd2,12)
       box(u,band-.838,.281,w,.059,.12,schatten)
       if([1,2,5].includes(i)){
         const hoehe=band-1.45
         for(const a of [-1,1])box(u+a*.225,band-.684,.21,.015,1.09,.018,blech)
         box(u,hoehe,.225,.742,.52,.065,kalk)
         box(u,hoehe+.152,.268,.742,.173,.031,i===5?0x859944:0xd46a29)
         for(const v of [-.125,-.036])box(u,hoehe+v,.268,.55,.035,.031,0x5b595b)
       }
     }
     box(u,y,.291,w-.056,h,.023,0x7e9bab,8)
     for(const a of [-1,1])box(u+a*(w-.04)*.5,y,.204,.043,h,.305,schatten)
     for(const v of [unten,band-.141])box(u,v,.209,w,.121,.327,schatten)
   }
   const ein=seite?8.4:ende*.733
   const {box,at}=lokal(ein),top=at(ein)
   box(ein,(band+top)/2,.063,3.075,band-top,.11,0x3e4141)
   box(ein-.412,top+1.163,.115,1.419,2.326,.084,0x292f30)
   box(ein-.412,top+1.151,.154,1.29,2.208,.047,0x454849)
   box(ein+.078,top+1.082,.201,.038,.538,.083,blech)
   for(let i=0;i<9;i++)box(ein+.817,top+1.746+i*.063,.147,.728,.031,.168,schatten)
 }
}
