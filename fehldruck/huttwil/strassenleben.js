// Standorte entlang der amtlichen Strassenachsen und Hauszugänge.
// Die Möblierung selbst ist frei gestaltet. Ausserorts bleiben die
// Feld- und Waldwege dunkel. Im Zentrum haben die Ortsmodelle Vorrang.
import {byGarage} from './eichenweg.js'
import {keepClear} from './gardens.js'
import {freiraum} from './grundstuecke.js'
import {makeSurfaceIndex} from './landscape.js'

const pi=Math.PI
const fest=t=>t==='yard'||t==='paved'
const imKern=(x,z)=>x> -521&&x<500&&z> -312&&z< -85
const abstand=(a,x,z,d)=>a.some(p=>(p.x-x)**2+(p.z-z)**2<d*d)
function schluessel(x,z){
 const h=Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663)
 return Math.imul(h^(h>>>16),0x45d9f3b)>>>0
}
function kante(x,z,dx,dz){
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 return {x,z,dx,dz,at,seed:schluessel(x,z)}
}

// Zusätzliche Reserven für die Sicht zum Hauseingang, Ränder von
// Blumenbeeten und Einfahrten. Die vorhandenen Hindernisse wie Fassaden,
// Laternen, parkierte Fahrzeuge und Mauern sind bereits in ground.
function standort(model,guide,homes){
 const {height,ground,footEdge,ways}=model
 const frei=freiraum(model),schutz=new Map()
 // Auch modellierte Zufahrten (z. B. vom Bahnübergang zur Badi),
 // Parkfelder und Gehplatten gehören im Kataster zum befestigten Hof.
 // Das allgemeine Hofraster nutzt dieselben Farbtöne auch für die
 // seitlichen Plätze, an denen Hauskehricht abgestellt werden kann.
 const raster=new Set(ways.land.areas)
 const zufahrt=makeSurfaceIndex(ways.layers.filter(a=>a.type==='yard'&&!raster.has(a)&&
   ['drive','parkfeld','slabs'].includes(a.surface)))
 const key=(x,z)=>Math.floor(x/6)*2048+Math.floor(z/6)
 function sperren(x,z,r){
   const k=key(x,z)
   if(!schutz.has(k))schutz.set(k,[])
   schutz.get(k).push({x,z,r})
 }
 for(const {site,axis} of [...homes.values()].flat()){
   const a=axis.x-site.x,b=axis.z-site.z,n=Math.ceil(Math.hypot(a,b)/.6)
   for(let i=0;i<n;i++)sperren(site.x+a*i/n,site.z+b*i/n,.71)
 }
 for(const {x,z,dx,dz} of model.numbers.values()){
   for(let i=0;i<6;i++)sperren(x-.56*dz*i,z+.56*dx*i,.69)
 }
 for(const {site} of guide.list)sperren(site.x,site.z,2.6)
 for(const [x,z] of ways.land.beds)sperren(x,z,.53)
 for(const {x,z,dx,dz,len,bed,kind} of model.edges)if(bed||kind===1){
   const n=Math.ceil(len/.54)
   for(let i=0;i<=n;i++)sperren(x+dx*len*i/n-dz*.49,z+dz*len*i/n+dx*.49,kind===1?.78:.54)
 }
 return (axis,w,d,belag,limit,abstand)=>{
   const {x,z,at}=axis,r=Math.hypot(w,d)*.5
   if(zufahrt(x,z)||!ground.valid(x,z)||ground.occupied(x,z,r+.23)||footEdge(x,z,r+.24))return
   if(!frei(x,z,r+abstand)||byGarage(x,z,r+.41)||keepClear(x,z,r+.41))return
   const k=key(x,z)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const row=schutz.get(k+i*2048+j)
     if(row?.some(p=>(x-p.x)**2+(z-p.z)**2<(p.r+r)**2))return
   }
   const y=height(x,z)
   const ring=[at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)]
   for(const [u,v] of ring){
     if(zufahrt(u,v)||ways.cover(u,v)!==belag||ground.occupied(u,v,.21)||Math.abs(height(u,v)-y)>limit)return
   }
   return {x,z,dx:axis.dx,dz:axis.dz,seed:axis.seed,y,ring,belag}
 }
}

function vorzone(model,stand,items){
 const {ways,ground}=model
 const schonDa=new Set(model.porches.filter(p=>p.mail).map(p=>p.entry))
 const {briefkaesten,container}=items
 for(const [entry,{x,z,dx,dz,id,wallBox}] of model.numbers){
   if(imKern(x,z))continue
   const p=kante(x,z,dx,dz),side=p.seed%2?1:-1
   // Nur ein Kasten pro Adresse, auch bei bereits montierten
   // Mauerkästen und Gartenzugängen mit eigenem Namensschild.
   if(!wallBox&&!schonDa.has(entry)){
     suche:for(let v=1.38;v<8.4;v+=.39){
       const [X,Z]=p.at(0,v)
       if(ground.occupied(X,Z,.31)||!fest(ways.cover(X,Z)))continue
       for(const s of [side,-side]){
         for(let u=1.11;u<=2.65;u+=.21){
           const [a,b]=p.at(s*u,v)
           if(fest(ways.cover(a,b)))continue
           if(ways.cover(a,b)!=='garden'||abstand(briefkaesten,a,b,5))break
           const [c,d]=p.at(s*(u+.32),v)
           if(ways.cover(c,d)!=='garden')break
           const stelle=stand(kante(c,d,dx,dz),.556,.456,'garden',.09,.35)
           if(!stelle)break
           stelle.entry=entry
           stelle.art=(id>>>4)%3
           ground.block(stelle.ring.flat())
           briefkaesten.push(stelle)
           break suche
         }
       }
     }
   }
   if(p.seed%4!==0||abstand(container,x,z,23))continue
   // Die Container stehen auf befestigtem Boden neben dem Durchgang.
   // An der Seite der Räder bleibt genug Platz zum Herausrollen.
   suche:for(const s of [-side,side])for(const v of [2.02,3.71,5.38,6.98]){
     for(let u=2.12;u<=8;u+=.47){
       const [X,Z]=p.at(s*u,v),belag=ways.cover(X,Z)
       if(!fest(belag)||abstand(container,X,Z,23))continue
       if(!['garden',undefined].includes(ways.cover(...p.at(s*(u+.94),v)))&&
          !ground.occupied(...p.at(s*(u+1.45),v),.26))continue
       const gross=(p.seed&12)===4
       const stelle=stand(kante(X,Z,dx,dz),gross?1.439:.687,gross?.927:.827,belag,.038,.34)
       if(!stelle)continue
       if([-.5,0,.5].some(i=>{
         const q=p.at(s*u+i*(gross?1.35:.61),v+.854)
         return !fest(ways.cover(...q))||ground.occupied(...q,.32)
       }))continue
       stelle.art=gross?2:(p.seed>>>5)&1
       ground.block(stelle.ring.flat())
       container.push(stelle)
       break suche
     }
   }
 }
}

// In Richtung der Strassennormalen zuerst Fahrbahn und Trottoir
// überqueren. Der Mastfuss steht neben dem Gehbereich, nie darauf.
function rand(ways,x,z,dx,dz){
 if(ways.cover(x,z)!=='road')return
 for(let v=.44;v<=9;v+=.209){
   const [X,Z]=[x-dz*v,z+dx*v],belag=ways.cover(X,Z)
   if(belag==='road'||belag==='walk'||belag==='island')continue
   if(v<1.83||(!fest(belag)&&belag!=='garden'))return
   return {x:X,z:Z,belag}
 }
}

function kreuzungen(model,guide,stand,{spiegel}){
 const {ways,ground}=model
 const achsen=guide.list.flatMap(s=>s.chain)
 // Schräge Zufahrt gegenüber der Einmündung. Nur an einem T-Stoss
 // mit eingeschränkter seitlicher Sicht gibt es einen Spiegel.
 for(const {lines,name} of guide.list)for(const l of lines)for(const back of [true,false]){
   const i=back?l.length-2:0,j=i+(back?-2:2),x=l[i],z=l[i+1]
   if(imKern(x,z)||abstand(spiegel,x,z,79))continue
   const len=Math.hypot(l[j]-x,l[j+1]-z)
   if(len<.05)continue
   const nx=(l[j]-x)/len,nz=(l[j+1]-z)/len
   const kandidat=achsen.find(e=>{
     if(e.name===name||Math.abs(e.dx*nx+e.dz*nz)>.58)return false
     const dx=x-e.x,dz=z-e.z,t=dx*e.dx+dz*e.dz
     return t>-.6&&t<e.len+.6&&Math.abs(dx*e.dz-dz*e.dx)<1.4
   })
   if(!kandidat)continue
   const sign=kandidat.dx*nz-kandidat.dz*nx>0?-1:1
   const dx=kandidat.dx*sign,dz=kandidat.dz*sign
   if(ways.cover(x-dz*6,z+dx*6)==='road')continue
   for(const s of [-1,1]){
     const verdeckt=[5,8,11].some(u=>[4,7,10].some(v=>ground.occupied(x+s*dx*u+nx*v,z+s*dz*u+nz*v,.639)))
     if(!verdeckt)continue
     const e=rand(ways,x,z,dx,dz)
     if(!e)continue
     const d=.59+s*.19,U=e.x-dz*d,V=e.z+dx*d
     if(ways.cover(U,V)!==e.belag)continue
     const a=Math.atan2(dz,dx)+s*.62
     const stelle=stand(kante(U,V,Math.cos(a),Math.sin(a)),.352,.352,e.belag,.095,.934)
     if(!stelle)continue
     stelle.strasse=name
     ground.post(U,V,.132)
     spiegel.push(stelle)
     break
   }
 }
}

function leuchten(model,guide,stand,{laternen,spiegel}){
 const {ways,ground}=model
 const haeuser=[...ways.land.addresses.values()].flat()
 for(const {name,chain} of guide.list){
   const breit=['Bernstrasse','Luzernstrasse','Eriswilstrasse','Langenthalstrasse','Industriestrasse','Ziegelbachstrasse','Kammernwaldstrasse'].includes(name)
   const seite=name.length%2?-1:1
   for(const {x,z,dx,dz,len} of chain){
     const n=Math.ceil(len/6.4)
     for(let i=0;i<n;i++){
       const a=len*(i+.5)/n,X=x+dx*a,Z=z+dz*a
       if(imKern(X,Z)||abstand(laternen,X,Z,breit?37:33)||!abstand(haeuser,X,Z,33))continue
       if(ways.cover(X,Z)!=='road')continue
       for(const s of [seite,-seite]){
         const e=rand(ways,X,Z,s*dx,s*dz)
         if(!e)continue
         const u=e.x-s*dz*.503,v=e.z+s*dx*.503
         if(ways.cover(u,v)!==e.belag||abstand(spiegel,u,v,7)||abstand(laternen,u,v,31))continue
         const stelle=stand(kante(u,v,s*dx,s*dz),.316,.316,e.belag,.088,1.48)
         if(!stelle)continue
         stelle.strasse=name
         stelle.art=breit?2:name.endsWith('weg')?0:1
         ground.post(u,v,.137)
         laternen.push(stelle)
         break
       }
     }
   }
 }
}

const eisen=0x343d41,stahl=0x8a9292,alu=0xc1c4b9,dunkel=0x222927,glas=0xecead7
// Lokales Koordinatensystem der Grundstücksgrenze. Negative Tiefe
// zeigt auf die Zufahrt, positive Tiefe in den Garten.
function rahmen({kit:k,height},{x,z,y,dx,dz,seed}){
 const a=-Math.atan2(dz,dx)
 const p=(u,h,v)=>[x+dx*u-dz*v,y+h,z+dz*u+dx*v]
 const grund=(u,v)=>height(x+dx*u-dz*v,z+dz*u+dx*v)-y
 const box=(u,h,v,w,b,t,c,m=0,rx=0,rz=0)=>k.box(...p(u,h,v),w,b,t,c,m,rx,a,rz)
 const stab=(u,h,v,d,b,c,m=6)=>k.cyl(...p(u,h,v),d,b,d,c,m)
 const strebe=(start,ende,b,c)=>k.wire(...p(...start),...p(...ende),b,c)
 const tafel=(uv,u,h,v,w,b)=>k.poster(uv,...p(u,h,v),w,b,a+pi)
 return {p,a,k,grund,box,stab,strebe,tafel,seed}
}

function lampe({p,a,k,box,stab,strebe,seed},{art}){
 const hoch=art===2,alt=art===0
 const h=hoch?7.12:alt?4.21:5.84
 const c=alt?0x53605d:hoch?stahl:0x6f7876
 // Dreiteiliger Mast mit Flansch, Anschlussklappe und Klemmschellen.
 stab(0,.016,0,.307,.271,0x898980)
 stab(0,.387,0,.186,.637,eisen,57)
 stab(0,1.414,0,.141,1.667,c,57)
 stab(0,(2.18+h)/2,0,.096,h-2.18,c,57)
 for(const t of [.681,2.213,h-.129])stab(0,t,0,t<1?.205:.155,.056,alt?eisen:alu)
 box(0,1.024,-.058,.098,.361,.03,eisen)
 box(0,1.024,-.067,.083,.312,.028,c)
 box(0,1.151,-.084,.028,.032,.012,alu)
 if(alt){
   // Kurze Wohnwege mit runder Mastaufsatzleuchte.
   stab(0,h+.056,0,.188,.201,eisen)
   stab(0,h+.269,0,.346,.239,glas,12)
   for(const s of [-1,1])box(s*.17,h+.254,0,.024,.283,.03,c)
   stab(0,h+.386,0,.521,.064,c)
   k.ell(...p(0,h+.419,0),.504,.153,.504,c,6,0,a)
   return
 }
 const arm=hoch?1.264:.827
 strebe([0,h-.218,0],[0,h+.081,-.262],.074,c)
 strebe([0,h+.081,-.262],[0,h+.168,-arm],.073,c)
 if(hoch)strebe([0,h-.663,0],[0,h+.118,-arm*.76],.045,c)
 const u=-arm-.204
 // Gehäuse, Fassungsrand, opale Abdeckung und zwei Kühlrippen.
 const b=hoch?.394:.337,t=hoch?.814:.66
 box(0,h+.19,u,b,.099,t,eisen,6,.057)
 box(0,h+.253,u+.084,b*.786,.071,t*.64,c,6,.057)
 box(0,h+.126,u-.06,b*.868,.061,t*.681,seed%3?glas:0xe0e6df,12,.057)
 for(const i of [-1,1])box(i*.065,h+.292,u+.08,.025,.024,t*.59,c,6,.057)
}

function spiegel({p,a,k,box,stab,strebe}){
 const rot=0xcf3c32,h=2.658,r=.419
 stab(0,.017,0,.327,.242,0x878880)
 stab(0,h*.5,0,.085,h+.115,stahl)
 for(const t of [.208,h-.124,h+.124])stab(0,t,0,.116,.059,eisen)
 for(const s of [-1,1])strebe([0,h+.122*s,0],[0,h+.056*s,-.173],.05,eisen)
 // Konvexe, mit der Blickrichtung schimmernde Scheibe. Die rot-weisse
 // Umrandung besteht aus abwechselnd lackierten, massiven Segmenten.
 k.cyl(...p(0,h,-.185),2*r,.108,2*r,eisen,6,pi/2,a)
 for(let i=0;i<16;i++){
   const phi=i*pi/8
   box((r-.029)*Math.sin(phi),h+(r-.029)*Math.cos(phi),-.242,.161,.079,.046,
      i%2?rot:0xf8f1da,0,0,-phi)
 }
 k.ell(...p(0,h,-.246),.712,.712,.146,0x9aafb5,34,0,a)
}

function briefkasten({p,a,k,box,stab,strebe,seed},{entry,art}){
 const c=[0x5b6a61,0x814c39,0x364a59,0x393e40,0x8b8b7f,0x944536][seed%6]
 const z=art===1?alu:c
 // Betonstele, zwei verzinkte Rohre oder ein einzelner Holzpfosten.
 if(art===0){
   box(0,.315,0,.332,.991,.321,0xbcb39d,37)
   box(0,.792,0,.392,.066,.378,0x8c897f,37)
 }else if(art===1){
   for(const s of [-1,1]){
     stab(s*.154,.312,.054,.069,.932,stahl)
     stab(s*.154,.041,.054,.116,.199,eisen)
   }
   box(0,.752,.054,.404,.07,.076,eisen)
 }else{
   box(0,.298,.057,.115,.969,.132,0x73513d,19)
   box(0,.071,.057,.132,.319,.148,eisen)
   box(0,.744,0,.358,.052,.312,0x835f43,19)
   strebe([0,.516,.057],[0,.721,-.134],.036,eisen)
 }
 const h=art===0?.803:.773
 box(0,h+.212,0,.477,.436,.357,c,6)
 box(0,h+.137,-.187,.433,.237,.027,z,6)
 box(0,h+.271,-.186,.449,.018,.031,dunkel)
 box(0,h+.326,-.189,.412,.071,.025,dunkel)
 box(0,h+.347,-.203,.404,.059,.019,alu,6,-.16)
 box(.044,h+.169,-.205,.184,.048,.015,glas)
 box(-.149,h+.185,-.209,.039,.041,.024,stahl)
 box(-.149,h+.185,-.224,.007,.022,.01,dunkel)
 box(0,h+.451,0,.527,.045,.417,z,6,.025)
 // Nur die amtliche Hausnummer, keine erfundenen Personennamen.
 k.sign(entry.nr,...p(-.137,h+.074,-.204),.101,.057,a+pi,0xf6edd1,0x324854,0,0,36)
}

function abfall({p,a,k,grund,box,stab,strebe,seed},{art}){
 const gross=art===2,b=gross?1.255:art?.559:.476,d=gross?.735:art?.659:.571
 const h=gross?1.086:art?.997:.877
 const basis=[0x424949,0x255749,0x46584a,0x474a47,0x285845][seed%5]
 const kappe=[basis,0x326149,0x343d3e,0x415765,0x636b58][seed>>>5&7]??basis
 // Zwei grosse seitliche Räder oder vier kleine Lenkrollen.
 for(const s of [-1,1])for(const q of gross?[-1,1]:[1]){
   const u=s*(b/2-.037),v=q*(d/2-.057),r=gross?.072:.101
   const y=grund(u,v)+r-.004
   k.cyl(...p(u,y,v),2*r,.067,2*r,dunkel,0,0,a,pi/2)
   k.cyl(...p(u+s*.035,y,v),r,.025,r,stahl,6,0,a,pi/2)
   stab(u,y+.056,v,.056,.166,eisen)
 }
 if(!gross)box(0,.058,-d*.39,b*.77,.132,.075,basis)
 const tief=gross?.162:.116
 box(0,tief+.122,0,b-.119,.249,d-.076,basis)
 box(0,(tief+h+.161)/2,0,b-.044,h-tief-.221,d-.026,basis)
 for(const s of [-1,1]){
   box(s*b*.356,h*.587,-d*.5,.031,h*.592,.049,basis)
   if(gross){
     box(s*b*.494,h-.181,0,.055,.218,.131,eisen)
     k.cyl(...p(s*(b/2+.043),h-.138,0),.127,.112,.127,basis,0,0,a,pi/2)
   }
   strebe([s*b*.34,h-.087,d*.43],[s*b*.34,h-.052,d*.573],.042,eisen)
 }
 box(0,h-.087,0,b+.02,.069,d+.04,eisen)
 strebe([-b*.423,h-.052,d*.573],[b*.423,h-.052,d*.573],.045,basis)
 for(const t of gross?[-.25,.25]:[0]){
   const w=gross?b*.502:b+.026
   box(t*b,h-.015,0,w,.078,d+.052,kappe,6,.049)
   box(t*b,h+.034,0,w*.806,.042,d*.717,kappe,6,.049)
   box(t*b,h-.031,-d*.537,.226,.041,.076,kappe)
 }
 box(0,h*.729,-d/2,.155,.127,.028,0xe5e2cf)
 box(0,h*.756,-d/2-.016,.118,.025,.012,kappe)
 for(let j=0;j<3;j++)box(0,h*.722-j*.017,-d/2-.016,.105,.006,.012,eisen)
}

export function strassenleben(model,guide,homes){
 const items={laternen:[],spiegel:[],briefkaesten:[],container:[]}
 const stand=standort(model,guide,homes)
 kreuzungen(model,guide,stand,items)
 leuchten(model,guide,stand,items)
 vorzone(model,stand,items)
 for(const [name,zeichnen] of Object.entries({laternen:lampe,spiegel,briefkaesten:briefkasten,container:abfall})){
   for(const ort of items[name])zeichnen(rahmen(model,ort),ort)
 }
 return items
}
