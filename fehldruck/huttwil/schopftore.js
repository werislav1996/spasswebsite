// Zufahrten und Gartentüren für Nebengebäude des ursprünglichen
// Gebäudenetzes. Die Ergänzungsbauten in outbuilding.js haben eigene Tore.
import {abschluss} from './hausabschluss.js'
import {traufgrenze} from './leibungen.js'
import {facade} from './homes.js'
const hart=t=>t==='paved'||t==='yard'||t==='parking'||t==='road'
const eisen=0x343832,blech=0x8e928d,beton=0x948a7a,glas=0x3e515a

function platz(s,u,b,auto,dach,adresse){
 const {p,free,at,model}=s
 const {ways}=model
 let hoch=-Infinity,tief=Infinity
 for(const t of [-.5,-.25,0,.25,.5]){
   const a=u+b*t,h=at(a,.23)
   hoch=Math.max(hoch,h)
   tief=Math.min(tief,h)
   if(hoch-tief>(auto?.185:.21)||!free(a,.31,.173))return
   for(const d of auto?[.52,1,1.49,2.09,2.87,3.41]:[.5,1.02]){
     const [x,,z]=p(a,0,d),typ=ways.cover(x,z)
     if(!free(a,d,.174)||Math.abs(at(a,d)-h)>.083+.144*d)return
     if(!hart(typ)&&(auto||!['garden','path','field'].includes(typ)))return
   }
 }
 const grenze=traufgrenze(s,dach,u,b+.31,.219)
 const h=Math.min(auto?b>3.38?3.395:2.483:2.105,grenze-hoch-.208)
 if(!Number.isFinite(h)||h<(auto?1.97:1.75))return
 const [x,,z]=p(u,0,.23)
 const abstand=Math.hypot(x-adresse.x,z-adresse.z)
 return {s,u,b,h,hoch,tief,auto,x,z,wert:abstand-(auto?2.58:0)-b*.17}
}

const farben={
 Holztor:[0x805837,0x5d4838,0x744531,0x64634a,0x8a7152],
 Sektionaltor:[0x9a9b96,0xb1b3b4,0x586160,0x848582],
 Flügeltür:[0x4d594b,0x874939,0x726858,0x344957,0x736d55],
 Brettertür:[0x5a4e3d,0x755741,0x574635,0x756857,0x64432c],
 Lattentür:[0x786c58,0x866440,0x58473a,0x73503b,0x504d3e],
 Falttür:[0x75624b,0x6c754e,0x594633,0x975c3f,0x71726a]
}

function rahmen({s,u,b,h,hoch,tief,auto},typ,farbe){
 const {box}=s,oben=hoch+h,mitte=(hoch+oben)/2
 box(u,(oben+tief)/2,.024,b+.201,oben-tief+.168,.078,eisen)
 box(u,oben+.092,.079,b+.292,.129,.186,beton)
 box(u,oben+.17,.087,b+.287,.035,.222,blech)
 box(u,(hoch+tief)/2-.061,.079,b+.21,hoch-tief+.155,.209,beton)
 for(const f of [-1,1])box(u+f*(b*.5+.061),mitte,.074,.106,h+.056,.184,beton)
 if(typ==='Sektionaltor'){
   const n=Math.round(h/.406)
   for(let i=0;i<n;i++){
     const y=hoch+h*(i+.5)/n
     box(u,y,.081,b-.034,h/n-.022,.064,farbe)
     if(i!==n-2)continue
     const spalten=Math.round(b/.81)
     for(let a=0;a<spalten;a++){
       const x=u+b*((a+.5)/spalten-.5)
       box(x,y,.121,b/spalten-.092,h/n*.642,.026,eisen)
       box(x,y,.14,b/spalten-.157,h/n*.496,.019,glas,34)
     }
   }
   box(u-.253*b,hoch+.743,.136,.247,.052,.056,eisen)
   for(const f of [-1,1])box(u+f*b*.5,mitte,.141,.046,h,.06,blech)
 }else{
   const n=auto||b>1.462?2:1
   for(let i=0;i<n;i++){
     const m=u+b*((i+.5)/n-.5),weite=b/n-.031,anschlag=i?1:-1
     box(m,mitte,.081,weite,h-.046,.077,farbe,19)
     if(typ==='Lattentür'){
       const n=Math.max(4,Math.round(weite/.122))
       for(let j=0;j<n;j++)box(m+weite*((j+.5)/n-.5),mitte,.137,weite/n-.017,h-.068,.042,farbe)
       box(m,hoch+.127,.16,weite,.174,.046,blech)
       for(const sign of [-1,1])box(m+anschlag*weite*.405,mitte+sign*h*.318,.169,.122,.079,.031,eisen)
       continue
     }
     if(typ==='Falttür'){
       box(m,oben-.081,.139,weite,.134,.042,farbe)
       box(m,hoch+.096,.139,weite,.129,.042,farbe)
       for(const sign of [-1,1]){
         box(m+sign*weite*.386,oben-.034,.151,.064,.182,.034,eisen)
         box(m+sign*(weite*.5-.037),mitte,.143,.073,h-.093,.047,farbe)
       }
       box(m,mitte,.131,.018,h-.293,.029,eisen)
       for(const sign of [-1,1])box(m,mitte+sign*h*.295,.156,.093,.087,.053,eisen)
       box(m-anschlag*weite*.267,mitte,.159,.04,.353,.067,blech)
       continue
     }
     for(const e of [-1,1]){
       const y=mitte+e*(h*.5-.266)
       box(m,y,.141,weite,.125,.063,farbe)
       box(m+weite*anschlag*.357,y,.183,weite*.276,.058,.033,eisen)
     }
     if(typ==='Flügeltür'){
       box(m,oben-.619,.124,weite*.707,.423,.035,eisen)
       box(m,oben-.619,.148,weite*.654,.341,.023,glas,34)
       box(m,oben-.619,.171,.029,.379,.025,blech)
     }else{
       const [x,y,z]=s.p(m,mitte,.142)
       const l=weite-.156,v=h-.674
       s.k.box(x,y,z,Math.hypot(l,v),.109,.044,farbe,19,0,s.a,-anschlag*Math.atan2(v,l))
     }
   }
   if(typ==='Falttür'){
     box(u,oben+.025,.173,b+.28,.071,.053,eisen)
     return
   }
   const x=u+(n===2?.112:-.334*b)
   box(x,hoch+1.008,.163,.072,.243,.059,eisen)
   box(x+.067,hoch+1.051,.189,.18,.036,.042,blech)
 }
}

export function schopftor(model,id,faces,walls,roofs,entwurf){
 const adresse=model.ways.land.addresses.get(id)?.[0]
 if(!adresse||entwurf.flaeche>330)return
 let best
 for(const f of faces){
   if(f.len<1.88||f.belegt||!f.pitch||f.luzern||f.galerie)continue
   const s=facade(model,f,walls)
   const nahe=(adresse.x-f.x)*f.dx+(adresse.z-f.z)*f.dz
   for(const auto of [true,false]){
     const b=auto?Math.min(f.len-.632,f.len>6.24?3.644:2.704):Math.min(f.len-.62,entwurf.art===6?1.651:1.103)
     if(auto&&(b<2.329||entwurf.flaeche<13.4))continue
     const rand=b*.5+.287
     for(const u of new Set([Math.max(rand,Math.min(f.len-rand,nahe)),f.len/2])){
       const a=platz(s,u,b,auto,roofs,adresse)
       if(a&&(!best||a.wert<best.wert))best=a
     }
   }
 }
 if(!best)return
 const {s,u,b,h,hoch,auto,x,z}=best
 const holz=entwurf.art===2||entwurf.art===6||entwurf.art===7
 const seed=Math.imul(id,2654435761)>>>0
 const typ=auto?(holz?'Holztor':'Sektionaltor'):!holz?'Flügeltür':
   b>1.45?['Brettertür','Flügeltür','Falttür'][seed%3]:
   ['Flügeltür','Brettertür','Lattentür'][seed%3]
 const farbe=farben[typ][(seed>>>8)%farben[typ].length]
 // Die Wahl steht vor der Erzeugung des Fensterrasters fest.
 s.f.pitch=0
 s.f.belegt=true
 rahmen(best,typ,farbe)
 abschluss(s,id,roofs,[[u,b*.5+.18]])
 model.fassaden.tore.push({id,typ,farbe,b:b+.31,tiefe:.219,oberkante:hoch+h+.19,
   auto,x:x+s.f.dz*.23,z:z-s.f.dx*.23,dx:s.f.dx,dz:s.f.dz})
}
