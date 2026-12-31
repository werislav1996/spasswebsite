// Industriestrasse und Ziegelbachstrasse. Masse jeweils längs der
// vermessenen Wand. Hallenbelegung und bewegliches Lagergut sind Entwurf.
import {surface} from './werkhallen.js'

const graphit=0x323b40,stahl=0x889699,zink=0xb5b8ae,weiss=0xf7f0db
const gruen=0x48685b,gelb=0xe6ae3c,rot=0xad3631
const paar=[-1,1]
const hof=new Map([
 // EGID, Wand, Achse des Hauseingangs, Beschriftung, Farbe
 [9010562,[5,2.58,'KIBAG',0x284c80]],
 [502116908,[3,5.35,'',0x456071]],
 [502116907,[3,3.18,'',0x51616d]],
 [502116906,[3,6.87,'',0x405661]],
 [1441990,[5,1.27,'',0x47625b]],
 [502116903,[11,26.58,'',0x834231]],
 [9010563,[3,30.39,'AC-PROFIL',0x345a49]],
 [502116900,[3,4.47,'',0x6e4937]],
 [9010564,[19,71.09,'BIGLA',0x91352c]],
 [9081551,[10,2.28,'Woodwork',0x4f5b41]],
 [160015100,[0,6.9,'Werkhof',rot]],
 [502116897,[2,15.16,'',0x4b5559]],
 [190845389,[0,14.2,'',0x374d5d]],
 [192002585,[2,12.56,'',0x895b35]],
 [502116909,[3,10.58,'',0x38556a]],
 [191990499,[0,14.78,'biofarm',0x735039]]
])

function schild(w,text,u,y,v,b,h,grund,farbe=weiss){
 const {box,k,p,f}=w
 box(u,y,v,b+.125,h+.12,.125,graphit)
 box(u,y,v+.063,b+.076,h+.076,.054,grund)
 k.sign(text,...p(u,y,v+.098),b,h,-Math.atan2(f.dz,f.dx),farbe,grund)
}
function leuchte(w,u,y,b=.82,v=.24){
 w.box(u,y,v,b,.13,.258,graphit)
 w.box(u,y-.031,v+.089,b-.094,.128,.164,0xffefb7)
 for(const a of paar)w.box(u+a*b*.329,y,.5*v,.053,.079,v,zink,6)
}

// Zusammenhängender Fussabdruck mit bündigen Stützen. Keine Stapel auf
// Gartenflächen, Fahrbahnen, Gehwegen oder schräg über einer Belagskante.
function stellplatz(w,u,v,b,t,art){
 const {base,at,ground,model}=w
 const rand=[...at(u-b/2,v-t/2),...at(u+b/2,v-t/2),...at(u+b/2,v+t/2),...at(u-b/2,v+t/2)]
 let unten=Infinity,oben=-Infinity
 for(const a of [-.5,0,.5])for(const d of [-.5,0,.5]){
   const m=u+a*b,n=v+d*t,[x,z]=at(m,n)
   if(ground.occupied(x,z,.089)||!['paved','yard','parking'].includes(model.ways.cover(x,z)))return
   const y=base(m,n)
   unten=Math.min(unten,y);oben=Math.max(oben,y)
 }
 if(oben-unten>.123||Math.abs(u-w.eingang)<b*.5+1.42)return
 ground.block(rand)
 w.protokoll.inventar.push({art,rand,unten,oben})
 return oben
}

function lager(w,u,art){
 const {box,k,p,base}=w
 const rohr=art==='Rohre',profil=art==='Profile',b=profil?4.91:rohr?3.38:2.93
 const y=stellplatz(w,u,1.02,b,1.13,art)
 if(y===undefined)return
 const farbe=rohr?0x476065:profil?0x446654:0x3b5056
 for(const sign of paar){
   const m=u+sign*(b/2-.235),boden=base(m,1.02)-.137
   box(m,(boden+y+2.53)*.5,.56,.108,2.53+y-boden,.118,farbe,6)
   box(m,boden+.127,1.02,.14,.213,1.084,graphit)
   for(let j=0;j<3;j++){
     const h=y+.175+j*.779
     box(m,h,1.036,.089,.115,1.031,farbe)
     box(m,h+.087,1.517,.084,.163,.084,gelb)
     k.wire(...p(m,h-.17,.576),...p(m,h,.942),.058,farbe,'box')
   }
 }
 for(let j=0;j<3;j++){
   const h=y+.235+j*.779
   if(rohr){
     for(let i=0;i<3;i++)for(let l=0;l<2;l++){
       const z=.754+i*.254+l*.123,r=h+.116+l*.21
       const links=u-b*.5+.06,rechts=u+b*.5-.065-(j+i*2)%3*.069
       k.wire(...p(links,r,z),...p(rechts,r,z),.227,j===1?0xa86236:stahl)
       for(const m of [links,rechts])k.wire(...p(m-.012,r,z),...p(m+.012,r,z),.157,graphit)
     }
   }else{
     const n=profil?5:4
     for(let i=0;i<n;i++)box(u,h+.057+i*.113,1.013,b-.042-(i+2*j)%3*.081,.104,.798,
       (profil?[0xd9d6cb,0xaab7b6,0x74848a]:[0xca9258,0xaf713b,0xdeac6a])[(i+j)%3],profil?6:19)
     for(const sign of paar)box(u+sign*b*.257,h+n*.055,1.014,.061,n*.114,.819,farbe)
   }
 }
 box(u,y+2.578,.891,b+.093,.114,1.624,farbe,6)
 box(u,y+2.584,1.676,b+.136,.156,.104,zink,6)
}

function palette(w,u,v,n,farbe){
 const {box}=w
 const y=stellplatz(w,u,v,1.204,.868,'Palette')
 if(y===undefined)return
 for(let i=0;i<n;i++){
   const h=y+i*.534
   for(let j=-1;j<=1;j++)box(u+j*.497,h+.038,v,.143,.154,.799,0x9f7249,19)
   box(u,h+.128,v,1.199,.05,.828,0xce9f69,19)
   for(const sign of paar){
     const m=u+sign*.29
     box(m,h+.328,v,.561,.343,.77,farbe)
     box(m,h+.491,v,.572,.075,.786,graphit)
     box(m,h+.34,v+.389,.19,.085,.022,weiss)
   }
 }
}

function torrahmen(w,u,b,nummer,farbe,hub=0){
 const {base,box,f}=w
 const y=Math.max(...[-.5,0,.5].map(t=>base(u+b*t)))
 const h=Math.min(hub?hub+3.05:3.69,f.clear(u,b*.5+.36)-y-.196)
 if(h<2.87)return
 for(const sign of paar){
   const m=u+sign*(b*.5+.165)
   box(m,y+h*.5,.153,.25,h+.24,.32,farbe,6)
   box(m,y+.502,.231,.28,1.104,.414,graphit)
   for(const t of [.39,.808])box(m,y+t,.242,.304,.178,.435,gelb)
 }
 box(u,y+h+.05,.218,b+.57,.199,.429,farbe,6)
 leuchte(w,u,y+h-.05,1.187,.412)
 schild(w,String(nummer).padStart(2,'0'),u-b/2+.31,y+h-.38,hub?.602:.312,.42,.312,graphit)
 // Bedienung und Verriegelung an der Aussenseite der Laufschiene
 const m=u+b/2+.377
 box(m,y+1.194,.162,.164,.349,.225,stahl)
 for(const s of paar)box(m,y+1.209+s*.082,.282,.071,.062,.041,s>0?0x539456:rot)
}

// Die Fotos der Ladeneröffnung zeigen helle Stützen, die dunkle
// Sitzbank, niedrige Pflanzgefässe und die Holzregale mit Vorratsgläsern.
function laden(w){
 const {box,base,k,p}=w
 const holz=0xbf915f
 for(const u of [3.49,8.57,13.3,16.07,22.17,28.42]){
   const y=base(u,2.78)
   box(u,(y+42.79)*.5,2.78,.176,42.79-y,.176,0xc0b79c,6)
   box(u,(42.716+y)*.5,2.78,.245,.115,.245,0xa19b86)
   box(u,42.66,1.47,.125,.184,2.97,holz,19)
 }
 box(16.04,42.974,3.13,26.63,.214,.094,holz,19)
 for(let i=0;i<18;i++)box(16.04,42.745,.164*i+.083,26.38,.049,.154,
   [0xb28355,0xc59864,0xc7a171][i%3],19)
 for(const u of [6.1,10.68,14.7,18.89,24.87]){
   box(u,42.692,1.45,1.171,.083,.164,graphit)
   box(u,42.646,1.45,1.094,.039,.141,0xffe7af)
 }
 // Holzlaibung und beidseitiges Schaufenster. Nur die vorderste
 // Regalreihe ist modelliert, die Durchgangsbreite bleibt unverändert.
 for(const m of [12.989,16.185]){
   box(m,40.913,.227,.399,3.565,.297,holz,19)
   for(const s of paar)box(m+s*.138,40.913,.373,.025,3.56,.033,0x92683d)
 }
 schild(w,'Bio-Laden',14.78,42.332,.289,1.928,.433,gruen)
 const farben=[0xc9a658,0x8d4931,0xf2dfaf,0xb39053,0xb75132,0x92733e]
 for(const [i,u] of [9.333,10.869,17.603,19.12,20.64].entries()){
   box(u,40.419,.269,1.421,1.918,.095,0x352920)
   for(const a of paar)box(u+a*.685,40.415,.358,.072,1.939,.257,holz,19)
   for(let j=0;j<=4;j++){
     const y=39.519+j*.45
     box(u,y,.369,1.409,.067,.261,holz,19)
     if(j===4)break
     for(let m=0;m<6;m++){
       const c=farben[(i*2+j+Math.floor(m/3))%farben.length],x=u+(m-2.5)*.195
       const h=.23+.066*((i+j)%3)
       if(j===2||j===1&&i%2){
         k.cyl(...p(x,y+.16,.386),.142,.239,.142,c)
         k.cyl(...p(x,y+.281,.386),.131,.047,.131,0xe5b763)
       }else box(x,y+h/2+.04,.393,.162,h,.146,c)
       box(x,y+.16,.467,.111,.081,.013,0xffedb6)
     }
   }
   box(u,40.395,.517,1.443,1.979,.026,0x9cb6b5,8)
 }
 const u=17.93,v=1.248,y=stellplatz(w,u,v,2.063,.685,'Bank')
 if(y!==undefined){
   for(const s of paar){
     const m=u+s*.788
     for(const t of paar)box(m,y+.169,v+t*.203,.077,.511,.081,graphit)
     box(m,y+.67,v-.218,.065,.631,.075,gruen)
     box(m,y+.385,v,.088,.086,.552,graphit)
   }
   for(let j=0;j<5;j++)box(u,y+.454,v-.172+j*.106,2.06,.071,.098,gruen,19)
   for(let j=0;j<3;j++)box(u,y+.652+j*.129,v-.207,2.06,.118,.067,gruen,19)
 }
 for(const [m,n] of [[12.21,1.2],[20.48,1.07],[23.67,2.21]]){
   const t=stellplatz(w,m,n,.591,.583,'Kübel')
   if(t===undefined)continue
   k.cyl(...p(m,t+.195,n),.493,.442,.493,0xc6b296)
   k.cyl(...p(m,t+.399,n),.556,.11,.556,0x996446)
   k.cyl(...p(m,t+.461,n),.49,.029,.49,0x583b28)
   for(let j=0;j<11;j++){
     const a=Math.cos(j*2.4)*.193,b=Math.sin(j*2.4)*.201,h=t+.624+.053*(j%4)
     k.wire(...p(m,t+.397,n),...p(m+a,h,n+b),.03,0x50662f)
     k.ell(...p(m+a,h,n+b),.143,.185,.169,j%2?0x7c9442:0x506e42,23)
     if(j%3)k.ell(...p(m+a,h+.092,n+b),.079,.076,.071,j%2?0xf3bc42:0xb4442b)
   }
 }
 for(const s of paar){
   box(25.42,51.58+s*.747,.279,5.68,.059,.045,weiss)
   box(25.42+s*2.82,51.58,.279,.063,1.52,.045,weiss)
 }
}

// Werkhof. Der dunkle Spalt hinter der Laibung ist nur eine kurze
// Kulisse. Diese Halle hat eine geschlossene und drei offene Buchten.
function buchten(w){
 const {base,box,f,k,p}=w
 for(const [j,u] of [3.912,10.162,20.35,26.659].entries()){
   const b=5.814,h=Math.min(3.972,f.clear(u,b/2+.104)-base(u)-.32),y=base(u)
   if(h<3.08)continue
   if(j===0){
     w.gate(u,b)
     torrahmen(w,u,b,1,graphit)
     continue
   }
   box(u,y+h/2,.083,b+.289,h+.286,.235,0x232627)
   box(u,y+.104,.283,b,.213,.562,0x57574e)
   for(const sign of paar){
     box(u+sign*b*.5,y+h*.5,.233,.251,h+.214,.521,0x626769,6)
     box(u+sign*(b/2-.143),y+h*.5,.337,.045,h+.02,.15,stahl)
   }
   box(u,y+h,.276,b+.322,.29,.583,graphit,6)
   for(let i=0;i<3;i++)box(u,y+h-.071-.139*i,.426,b-.33,.146,.128,stahl,6)
   leuchte(w,u,y+h+.032,1.548,.538)
   const farbe=j===1?0xc07c49:j===2?0x697671:0x547451
   for(const a of [-1,0,1]){
     const m=u+a*1.687
     box(m-.817,y+1.392,.285,.083,2.537,.173,gruen)
     for(let l=0;l<3;l++){
       const z=y+.248+l*.829
       box(m,z,.319,1.749,.124,.265,farbe)
       for(let i=-1;i<2;i++){
         const x=m+.494*i,c=[0xc89043,0x838475,0x405664,0x73412d][(i+3+j+l+a)%4]
         if(j===3&&a!==0){
           k.cyl(...p(x,z+.275,.31),.384,.191,.384,c,6,Math.PI/2,-Math.atan2(f.dz,f.dx))
           k.cyl(...p(x,z+.275,.408),.146,.039,.146,graphit,0,Math.PI/2,-Math.atan2(f.dz,f.dx))
         }else{
           box(x,z+.255,.319,.46,.398,.214,c)
           box(x,z+.293,.432,.162,.066,.025,weiss)
         }
       }
     }
     box(m,y+2.725,.327,1.721,.156,.237,stahl)
     box(m,y+3.055,.331,1.653,.464,.166,0x4e4234,19)
   }
   for(const l of [2.78,3.222])box(u,y+l,.461,b-.31,.051,.061,rot)
   for(let i=-3;i<=3;i++)box(u+i*.837,y+2.933,.46,.049,.635,.051,rot)
   // Unsichtbare Innenseite der offenen Tore auf die Regalfront legen.
   w.ground.block([...w.at(u-2.81,.02),...w.at(u+2.81,.02),...w.at(u+2.81,.48),...w.at(u-2.81,.48)])
   w.protokoll.buchten.push({u,h,b})
 }
}

// Warenannahme und Musterwand beim Holzhandel. Die Brettbreiten und die
// Höhe des unteren Metallprofils wechseln zwischen den Materialfeldern.
function muster(w){
 const {base,box}=w
 for(let j=0;j<4;j++){
   const m=9.71+j*1.997,y=base(m)
   const farbe=[0x724531,0xb27c47,0x82634a,0xc19869][j]
   box(m,y+1.402,.087,1.925,2.46,.178,graphit)
   const n=9+j
   for(let i=0;i<n;i++){
     const u=m+((i+.5)/n-.5)*1.821
     box(u,y+1.43,.196,1.821/n-.014,2.251-.047*j,.133,farbe+(i%3)*0x040303,19)
   }
   box(m,y+.208,.228,1.94,.128,.126,zink,6)
   box(m,y+2.604,.195,1.954,.091,.397,graphit,6)
   box(m+.769,y+.349,.268,.225,.099,.027,weiss)
 }
}
function schaltkasten(w,u){
 const {box,base}=w,y=base(u)
 box(u,y+1.25,.155,.564,.831,.309,graphit)
 box(u,y+1.25,.304,.497,.765,.051,zink,6)
 for(let j=0;j<4;j++)box(u,y+1.46+j*.041,.342,.229,.019,.047,stahl)
 box(u+.15,y+1.194,.349,.049,.195,.074,graphit)
 for(const s of paar)box(u+s*.104,y+.427,.109,.04,.987,.041,stahl,6)
}
function eingang(w,name,c,id){
 const {box,f,base,eingang:u}=w,y=base(u),hoch=f.clear(u,1.037)-y
 const gross=[9010562,9010563,9010564,9081551].includes(id)
 const t=gross?1.157:.844
 const oben=Math.min(hoch-.263,gross?3.25:2.48)
 for(const sign of paar)box(u+t*sign,y+oben*.5,.058,.136,oben,.158,c,6)
 if(id===160015100){
   // Rot gerahmte verglaste Tür mit zweizeiliger Aufschrift.
   box(u,y+1.153,.248,1.283,2.327,.133,rot)
   box(u,y+1.188,.319,1.088,2.063,.063,0x374951,34)
   for(const h of [.911,1.73])box(u,y+h,.36,1.111,.033,.046,stahl)
   for(const [i,text] of ['Werkhof','Quartieramt'].entries())
     schild(w,text,u,y+1.478-.28*i,.361,.663+i*.194,.131,graphit)
   box(u+.482,y+1.016,.386,.069,.193,.084,zink)
   box(u+.42,y+1.081,.44,.221,.038,.05,zink)
   schild(w,'IBH',u-2.225,y+2.195,.143,1.578,.621,0x335170)
   return
 }
 if(gross){
   const tiefe=id===9010562?1.403:id===9010563?1.704:1.62
   if(id===9010562)w.canopy(u,y+2.755,3.69,tiefe)
   const level=id===9010563?34.5:id===9010562?y+2.755:y+3.03
   box(u,level-.089,tiefe*.5,3.224,.068,tiefe,0xa88356,19)
   box(u,level-.144,tiefe*.52,1.14,.057,.153,0xffeab2)
   schild(w,name,u,level+.14,tiefe+.133,id===9010562?2.463:3.191,.581,c)
   for(const s of paar)w.k.wire(...w.p(u+s*1.18,level-.71,.093),...w.p(u+s*1.18,level-.083,tiefe-.19),.069,graphit,'box')
 }else if(id===1441990||id===502116907||id===502116900){
   leuchte(w,u,y+2.426,.567)
 }else{
   const profil=id===502116908||id===502116909||id===502116903||id===190845389
   if(profil){
     const z=y+2.972
     w.canopy(u,z,3.164,1.378)
     for(const s of paar)w.k.wire(...w.p(u+s*1.216,z+.636,.102),...w.p(u+s*1.216,z+.106,1.235),.047,stahl)
     box(u,z-.078,.672,3.115,.091,1.261,0xba8a57,19)
   }
   leuchte(w,u,y+2.502)
   if(id!==192002585&&id!==502116909)schaltkasten(w,u+1.649)
 }
}

function lueftung(w,u,b,h){
 const {box,base}=w,y=base(u)+h
 if(y+.536>w.f.clear(u,b/2+.049))return
 box(u,y,.049,b+.133,1.019,.171,graphit)
 for(let j=-4;j<=4;j++)box(u,y+j*.102,.146,b,.057,.105,j%2?0x86908d:0x929a92,6)
 box(u,y+.498,.134,b+.244,.07,.295,zink)
}

function hauspost(w,u){
 const {box}=w,y=w.base(u)
 box(u,y+1.212,.182,.401,.554,.281,graphit)
 box(u,y+1.219,.327,.362,.516,.039,zink,6)
 box(u,y+1.361,.361,.315,.049,.036,graphit)
 box(u,y+1.27,.351,.234,.051,.017,weiss)
}
function ablauf(w,u){
 const {base,f,k,p,box}=w
 const y=base(u)-.16,oben=f.clear(u,.13)-.17
 if(!Number.isFinite(oben)||oben-y<2.73)return
 k.cyl(...p(u,(y+oben)*.5,.181),.151,oben-y,.151,stahl,6)
 box(u,oben,.156,.273,.234,.315,graphit)
 for(const d of [y+.41,y+1.812,oben-.258])box(u,d,.156,.194,.052,.218,graphit)
}

export function hallenhof(model,id,faces){
 if(!hof.has(id))return
 const [index,u,name,c]=hof.get(id)
 const protokoll={id,inventar:[],buchten:[]}
 const seite=j=>({...surface(model,id,faces[j]),model,protokoll,eingang:j===index?u:-10})
 const w=seite(index)
 ;(model.hallen??=[]).push({...protokoll,achse:w.at(u,0),vorplatz:w.at(u,1.15)})
 if(id===191990499){
   laden(w)
   torrahmen(seite(2),2.47,3.26,1,graphit,.91)
   torrahmen(seite(4),1.87,2.79,2,graphit,.946)
   torrahmen(seite(5),7.07,4.26,3,graphit,.878)
   palette(seite(5),3.57,1.267,2,0x758555)
   return
 }
 eingang(w,name,c,id)
 if(id===9010562){
   const a=seite(0)
   torrahmen(a,8.17,7.956,1,c)
   torrahmen(a,42.05,6.421,2,c)
   lager(a,17.52,'Rohre')
   palette(a,31.32,1.683,1,stahl)
   palette(a,32.67,1.658,3,0x47566b)
 }else if(id===9010563){
   torrahmen(w,37.44,6.838,1,c)
   torrahmen(w,46.02,6.858,2,c)
   const a=seite(2)
   for(const [i,m] of [9,22.39,34.77].entries())torrahmen(a,m,5.05,3+i,c,.91)
   lager(a,15.618,'Profile')
   lager(w,54.963,'Profile')
   schaltkasten(w,32.834)
   for(const m of [4.7,14.2,23.7])for(const y of [32.15,35.25,38.46]){
     w.box(m,y+2.08,.356,8.651,.093,.594,zink,6)
     for(const s of paar)w.box(m+s*4.297,y+1.038,.248,.094,2.156,.393,gruen,6)
   }
 }else if(id===9010564){
   const b=w.len/Math.ceil(w.len/9.42)
   for(const [i,j] of [2,6,10].entries())torrahmen(w,(j+.5)*b,4.77,i+1,c)
   for(const m of [55.643,79.119,111.36])lager(w,m,'Profile')
   for(const m of [65.86,64.437,100.949])palette(w,m,1.425,2,m>65?0x8e7561:stahl)
   schild(w,'Anlieferung',61.898,w.base(61.898)+2.024,.121,2.798,.529,graphit)
   for(const m of [39.119,66.42,90.34,115.46])leuchte(w,m,w.base(m)+2.552,1.203)
 }else if(id===9081551){
   const a=seite(9)
   muster(a)
   lager(a,5.226,'Holz')
   for(const m of [5.16,10.664,16.228])lager(seite(13),m,'Holz')
   schild(a,'Ausstellung',14.165,a.base(14.165)+2.882,.169,2.711,.45,0x5a4636)
 }else if(id===502116897)buchten(w)
 else if(id===190845389){
   lager(w,8.81,'Rohre')
   lager(w,20.154,'Holz')
   palette(w,23.738,1.556,2,gruen)
 }else if(id===160015100){
   lager(w,16.913,'Rohre')
   schaltkasten(w,4.488)
   ablauf(w,8.995)
   leuchte(w,u,w.base(u)+2.549)
 }else if(id===192002585){
   for(const [i,j] of [0,1,3,4].entries())torrahmen(w,(j+.5)*w.len/5,4.25,i+1,graphit)
 }else if(id===502116903){
   lager(w,19.091,'Holz')
   palette(w,30.82,1.117,2,0x6c6e59)
   ablauf(w,23.478)
 }else if(id===502116909){
   lueftung(w,10.58,2.543,5.727)
   ablauf(w,15.641)
   lager(w,5.637,'Profile')
   palette(w,15.291,1.095,2,0x495b61)
 }else if(id===502116908){
   lueftung(w,5.353,2.033,4.501)
   ablauf(w,.473)
   ablauf(w,10.337)
   lager(w,2.171,'Holz')
   palette(w,8.302,1.349,3,gruen)
 }else if(id===502116906){
   palette(w,10.166,1.394,2,0x4f6552)
   ablauf(w,5.004)
   lueftung(w,2.568,2.177,5.483)
 }else if(id===502116907){
   ablauf(w,.322)
   hauspost(w,4.877)
 }else if(id===502116900){
   ablauf(w,6.062)
   hauspost(w,5.654)
 }else if(id===1441990){
   hauspost(w,.256)
 }
}
