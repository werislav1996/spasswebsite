// Amtliche Strassenachsen ©swisstopo, Distanz ab dem Brunnenplatz.
// Kurven, Abzweige und unterbrochene Segmente bleiben getrennte Linien.
import {ansicht} from './standorte.js'
import {rueckweg} from './rueckweg.js'
const centre=[199.1,-126.2]
const length=(x,z)=>Math.hypot(x-centre[0],z-centre[1])
const clamp=t=>Math.max(0,Math.min(1,t))
function project({x,z,dx,dz,len},X,Z){
 const u=len*clamp(((X-x)*dx+(Z-z)*dz)/len)
 return Math.hypot(X-x-dx*u,Z-z-dz*u)
}

// Die ersten Achsabschnitte verlaufen hier teils mehrere hundert
// Meter über freies Feld. Die Runde setzt bei den ersten Höfen bzw.
// den ausgearbeiteten Werkhallen ein. Die Sortierung nach Entfernung
// und die vollständigen Linien im Ortsplan bleiben dabei unverändert.
const einstieg=new Map([
 ['Lindenstrasse',[688.5,-597.02,1.91]],
 ['Ettishäusern',[518.7,-1542.17,.332]],
 ['Industriestrasse',[1154.78,124.28,.98]],
 ['Ziegelbachstrasse',[1344.36,105.53,2.45]],
 ['Weierhaus',[1202.27,-1438.42,-.615]]
])

export function streets(ways,floor,height){
 const edges=[],list=[]
 for(const {name,lines} of ways.land.streets){
   let distance=Infinity
   const chain=[]
   for(const line of lines){
     const forward=length(line[0],line[1])<=length(line.at(-2),line.at(-1))
     let along=0
     for(let i=forward?0:line.length-2;i>=0&&i<line.length-1;i+=forward?2:-2){
       const j=i+(forward?2:-2)
       if(j<0||j>=line.length)break
       const x=line[i],z=line[i+1],a=line[j]-x,b=line[j+1]-z,len=Math.hypot(a,b)
       if(len<.02)continue
       const edge={name,x,z,dx:a/len,dz:b/len,len,along}
       distance=Math.min(distance,project(edge,...centre))
       chain.push(edge);edges.push(edge)
       along+=len
     }
   }
   const candidates=[]
   for(const {x,z,dx,dz,len,along} of chain){
     const n=Math.max(1,Math.ceil(len/9))
     for(let j=0;j<n;j++){
       const t=len*(j+.5)/n,X=x+dx*t,Z=z+dz*t
       if(!floor.inside(X,Z))continue
       let visible=0
       for(const d of [2,5,9,16,23,32]){
         if(floor.occupied(X+dx*d,Z+dz*d,.58))break
         visible=d
       }
       const kind=ways.cover(X,Z)
       const street=kind==='road'||kind==='path'||kind==='walk'
       // Freie Sicht ins Feld oder über einen Zaun ist keine Sicht
       // entlang der Strasse. Insbesondere an kurzen Kurven bleibt der
       // Fahrbahnverlauf im Bild, inkl. Inseln und schmalen Wegen.
       const folgt=[7,10,13].every(a=>['road','island','walk','path'].includes(ways.cover(X+dx*a,Z+dz*a)))
       const score=length(X,Z)*.19+Math.max(0,18-along-t)*.85-visible*.88+(street?0:180)+(folgt?0:19)
       candidates.push({x:X,z:Z,dx,dz,score})
     }
   }
   candidates.sort((a,b)=>a.score-b.score)
   let site
   for(const offset of [0,1,-1,2,-2,3,-3]){
     const c=candidates.find(({x,z,dx,dz})=>floor.valid(x-offset*dz,z+offset*dx))
     if(!c)continue
     const x=c.x-offset*c.dz,z=c.z+offset*c.dx
     const slope=height?Math.atan2(height(x+c.dx*12,z+c.dz*12)-height(x,z),12):0
     site={x,z,yaw:Math.atan2(c.dx,-c.dz),pitch:.046+Math.max(-.16,Math.min(.16,slope))}
     break
   }
   const blick=einstieg.get(name)
   if(blick){
     const [u,v,yaw]=blick
     const nahe=candidates.find(c=>Math.hypot(c.x-u,c.z-v)<.02&&floor.valid(c.x,c.z))
     if(nahe){
       const {x,z,dx,dz}=nahe
       const pitch=height ? .046+Math.atan2(height(x+dx*9,z+dz*9)-height(x,z),9) : .046
       site={x,z,yaw,pitch}
     }
   }
   if(site)list.push({name,lines,site,distance,candidates,chain})
 }
 list.sort((a,b)=>a.distance-b.distance||a.name.localeCompare(b.name,'de-CH'))
 // Nächster Strassenname auch zwischen zwei Sprungpunkten.
 function nearest(x,z){
   let best=21,name=''
   for(const edge of edges){
     if(Math.abs(x-edge.x)>edge.len+best||Math.abs(z-edge.z)>edge.len+best)continue
     const d=project(edge,x,z)
     if(d<best){best=d;name=edge.name}
   }
   return name
 }
 return {list,nearest}
}

export function streetSigns({ground,kit:k,height,ways},list){
 const posts=[],axes=list.flatMap(s=>s.chain)
 // An der ersten Einmündung vom Brunnenplatz her. Die Kameraposition
 // bleibt unabhängig vom Standort der Tafel in der freien Sichtachse.
 for(const {name,lines,candidates,site} of list){
   if(['Brunnenplatz','Bahnhofstrasse','Marktgasse','Dornackerweg'].includes(name))continue
   let gate,closest=Infinity
   for(const line of lines)for(const i of [0,line.length-2]){
     const x=line[i],z=line[i+1],d=length(x,z)
     if(d>=closest||!axes.some(e=>e.name!==name&&Math.abs(e.x-x)<e.len+5&&
         Math.abs(e.z-z)<e.len+5&&project(e,x,z)<5))continue
     closest=d
     gate={x,z}
   }
   const score=c=>Math.abs(6.25-Math.hypot(c.x-gate.x,c.z-gate.z))
   const ordered=gate?[...candidates].sort((a,b)=>score(a)-score(b)):candidates
   let found=false
   for(const c of ordered){
     if(found)break
     const {x,z,dx,dz}=c
     if(ways.cover(x,z)!=='road')continue
     for(const side of [1,-1]){
       for(let v=1.6;v<8.4;v+=.28){
         const X=x-side*dz*v,Z=z+side*dx*v
         const cover=ways.cover(X,Z)
         if(cover==='road'||cover==='island')continue
         if(!['walk','garden','field','paved','yard'].includes(cover))break
         if(v<2.5||ground.occupied(X,Z,.76)||posts.some(p=>Math.hypot(p.x-X,p.z-Z)<12))continue
         if(Math.hypot(X-site.x,Z-site.z)<1.8)continue
         const a=-Math.atan2(dz,dx),w=Math.min(2.46,.24+.104*name.length),y=height(X,Z)
         k.cyl(X,y+1.32,Z,.067,2.72,.067,0x676862)
         k.cyl(X,y+.17,Z,.138,.42,.138,0x394341)
         k.box(X,y+2.48,Z,w,.334,.085,0xf9f4d9,0,0,a)
         for(const sign of [-1,1])k.sign(name,X-sign*.05*dz,y+2.48,Z+sign*.05*dx,
           w-.045,.292,a+(sign<0?Math.PI:0),0xfff6e4,0x203e5d)
         posts.push({name,x:X,z:Z,gate})
         ground.post(X,Z,.075)
         found=true;break
       }
       if(found)break
     }
   }
 }
 return posts
}

// Wo die Eingangstür auf der Bergseite liegt, die Terrassen von der
// Talseite zeigen. Bei Sitzplätzen am Pool vom Garten her blicken.
const views=new Map([
 ['Tannenweg 4',[-1152,-489,.487,.195]],
 ['Silostrasse 9',[-1023,37,.266,.139]],
 ['Lochmühleweg 10c',[-1092.843,-530.469,.644,.188]],
 ['Lochmühleweg 15',[-1170.071,-514.524,.278,.181]],
 ['Widisberg 11a',[-1874.928,-716.023,-.842,.247]],
 ['Rotbachweg 15',[-1239.972,-547.883,-2.097,.130]],
 ['Wiesenstrasse 8',[-1087.853,-307.043,-2.629,.122]],
 ['Neuhausstrasse 3',[-1292.844,353.94,-2.061,.312]],
 ['Fiechtenmühle 6d',[-1586.65,-30.81,-.437,-.057]],
 ['Bäch 3',[-1355,50,-.614,.021]],
 ['Rotbachweg 11',[-1307.43,-478.83,.973,-.121]],
 ['Ziegelbachstrasse 4',[1357.87,110.92,2.81,.202]],
 ['Kammernwaldstrasse 2',[1380.5,10,2.176,.221]],
 ['Fiechtenstrasse 13c',[-870,-233,-.65,.135]],
 ['Weierhausstrasse 11',[1133,-484,.67,-.35]],
 ['Weierhaus 52',[1333,-1757,-.58,.323]],
 ['Ahornweg 4',[852,-495,.39,.32]],
 ['Ahornweg 5',[887.4,-518,-.10,.34]],
 ['Eichenweg 3',[875.2,101,.61,.24]],
 ['Eichenweg 5',[882.08,120,1.296,.31]],
 ['Eichenweg 7',[889.5,143.2,1.70,.392]],
 ['Dählenweg 14a',[766.93,-566.08,.627,.17]],
 ['Dählenweg 16b',[795.05,-551.44,.58,.21]],
 ['Burgstrasse 15',[1096,-561,1.93,-.22]],
 ['Friloweg 7',[-795,-380,-.55,.25]],
 ['Friloweg 9',[-758,-384,-2.13,.27]],
 ['Friloweg 11',[-761.36,-361.13,1.148,.307]],
 ['Bergstrasse 8a',[799.47,-167.2,-.085,.2]],
 ['Weidweg 4',[-95,32,.155,.24]],
 ['Blumenweg 3a',[191,247,0,.17]],
 ['Pappelweg 16',[119.13,-374.21,.678,.231]],
 ['Mühleweg 13a',[77.31,-286.60,.541,.321]],
 ['Mühleweg 13b',[77.57,-287.9,-.096,.321]],
 // Am Hang vom eigenen Podest auf die Tür blicken. Bei 9b endet die
 // Sichtachse innerhalb der überdeckten Zufahrt, vor der Nachbarfassade.
 ['Eriswilstrasse 9b',[418.4307,-105.8871,.0922,-.049]],
 // Blick von der Zufahrt oder vom Podest in die Nische. Am
 // Roggenweg vor dem Nachbarbau, in der Wiesenstrasse alle fünf Tore.
 ['Ibachstrasse 4',[1198.24715,-326.77865,-2.91293,0.081]],
 ['Ibachstrasse 9a',[1229.2437,-455.68383,-1.18604,-0.456]],
 ['Haldenstrasse 51',[-870.0049,-592.7915,-3.0115,-.0443]],
 ['Bubenbergstrasse 10a',[-433.08627,-598.94692,-0.98064,0.119]],
 ['Rotbachweg 23',[-1222.09497,-631.47297,-2.4264,-0.044]],
 ['Langenthalstrasse 27',[-822.43809,-349.23409,-2.6887,-0.065]],
 ['Langenthalstrasse 33',[-876.61751,-373.76772,-1.68946,-0.106]],
 ['Blumenweg 4a',[187.83901,200.2638,-0.07774,-0.096]],
 ['Blumenweg 9',[94.34738,226.94036,3.07461,-0.071]],
 ['Häbernbadstrasse 15',[-1279.98034,-321.01651,-2.42899,-0.077]],
 ['Silostrasse 7',[-1058.87075,-46.65864,1.08565,-0.429]],
 ['Roggenweg 6',[-949.90266,-123.36466,1.72966,-0.096]],
 ['Wiesenstrasse 18a',[-1097.31173,-453.34416,1.27057,-0.106]],
 ['Dornackerweg 16a',[530.6387,197.772,-2.6292,.056]],
 ['Dornackerweg 16b',[513.2502,216.6126,-2.8506,.0502]],
 ['Dornackerweg 16c',[500.4531,239.825,-2.2801,.0957]],
 ['Dornackerweg 16d',[517.0907,244.5329,-2.6679,.0291]],
 ['Dornackerweg 16e',[532.0856,251.5643,-2.6567,.185]],
 ['Mühleweg 13c',[74.85,-291.01,-.369,.321]]
])

// Baumstämme und hohe Büsche zählen beim Gehen nicht als Mauer.
// Für die Kamerawahl werden sie in einem separaten Raster berücksichtigt.
function foliage({ways,trees=[]}){
 const cells=new Map(),key=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6)
 function add(x,z,h,r){
   if(h<.94)return
   const id=key(x,z)
   if(!cells.has(id))cells.set(id,[])
   cells.get(id).push({x,z,h,r})
 }
 for(const [x,z,h] of ways.land.shrubs)add(x/4,z/4,h/10,.999)
 for(const [x,z,h] of trees)add(x/4,z/4,h/4,.64)
 for(const [x,z,h] of ways.land.crowns)add(x/4,z/4,h/4,.64)
 return (x,z)=>{
   let top=0
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
     const row=cells.get(key(x,z)+a*4096+b)
     if(row)for(const p of row)if((x-p.x)**2+(z-p.z)**2<p.r*p.r)top=Math.max(top,p.h)
   }
   return top
 }
}

function homeView({ground,height,ways},name,{x,z,dx,dz},leaves){
 const focus=views.get(name)
 if(focus&&ground.valid(focus[0],focus[1])){
   const [X,Z,yaw,pitch]=focus
   return {x:X,z:Z,yaw,pitch}
 }
 // Den Zugang mit Vorgarten zeigen. Standorte hinter Mauern, im Wasser
 // oder auf Gleisen werden ausgelassen, ebenso zu steile Blickwinkel.
 const base=height(x-dz*.34,z+dx*.34)+3.1
 let second
 for(const v of [9,7,11,5,3.6,2.4,1.55,1.02]){
   for(const ratio of [0,.28,-.28,.54,-.54,.92,-.92]){
     const a=v*(dx*ratio-dz),b=v*(dz*ratio+dx),X=x+a,Z=z+b
     if(!ground.valid(X,Z)||['water','rail','island'].includes(ways.cover(X,Z)))continue
     let clear=true,green=leaves(X,Z)>1.19
     const eye=height(X,Z)+1.68
     for(let k=.53/v;k<1;k+=.34/v){
       const u=x+a*k,w=z+b*k
       const rise=base+(eye-base)*k-height(u,w)
       if(ground.occupied(u,w,.104)||rise<.75){clear=false;break}
       if(!green&&leaves(u,w)>rise-.63)green=true
     }
     if(!clear)continue
     const site={x:X,z:Z,yaw:Math.atan2(-a,b),pitch:Math.atan2(base-eye,Math.hypot(a,b))}
     if(!green)return site
     if(!second&&leaves(X,Z)<1.19)second=site
   }
 }
 return second
}

export function homeVisits(model){
 const homes=new Map(),leaves=foliage(model)
 for(const [address,door] of model.numbers??[]){
   const {street,nr}=address,name=street+' '+nr
   const site=homeView(model,name,door,leaves)
   if(!site)continue
   if(!homes.has(street))homes.set(street,[])
   homes.get(street).push({nr,name,site,axis:{...door,width:1.57}})
 }
 // Der Registerpunkt der sieben Terrassenhäuser liegt im Hausinneren.
 // Für den Rundgang die freie Sicht auf die Talseite suchen. Der
 // Registerpunkt bleibt unangetastet, es entsteht keine zweite Tür.
 for(const {id,rings} of model.buildings){
   if(id<191674026||id>191674032||rings[0]?.length!==8)continue
   const entry=model.ways.land.addresses.get(id)?.[0]
   if(!entry)continue
   const {street,nr}=entry,name=street+' '+nr
   if(homes.get(street)?.some(h=>h.name===name))continue
   const [x,z,a,b]=rings[0],width=Math.hypot(a-x,b-z),dx=(a-x)/width,dz=(b-z)/width
   const axis={x:(x+a)/2,z:(z+b)/2,dx,dz,width}
   let site
   for(const v of [14,12,10,8,6]){
     for(const u of [0,-3,3,-6,6,-8,8]){
       const X=axis.x+u*dx-v*dz,Z=axis.z+u*dz+v*dx
       if(!model.ground.valid(X,Z)||leaves(X,Z)>1.12)continue
       let clear=true
       for(let t=.054;t<1;t+=.024){
         const q=axis.x+(X-axis.x)*t,r=axis.z+(Z-axis.z)*t
         if(model.ground.occupied(q,r,.16)||leaves(q,r)>2.44){clear=false;break}
       }
       if(!clear)continue
       const rise=model.height(axis.x,axis.z)+3.45-model.height(X,Z)
       site={x:X,z:Z,yaw:Math.atan2(axis.x-X,Z-axis.z),pitch:Math.atan2(rise,Math.hypot(u,v)+3)}
       break
     }
     if(site)break
   }
   if(!site)continue
   if(!homes.has(street))homes.set(street,[])
   homes.get(street).push({nr,name,site,axis})
 }
 for(const row of homes.values())row.sort((a,b)=>a.nr.localeCompare(b.nr,'de-CH',{numeric:true}))
 return homes
}

export function streetWalk(controls,list,plan,go,homes,punkte){
 const select=controls.querySelector('#street'),house=controls.querySelector('#house')
 const back=controls.querySelector('[data-back]'),next=controls.querySelector('[data-next]')
 const destination=controls.querySelector('[data-visit]')
 for(const [i,{name}] of list.entries()){
   select.append(new Option(String(i+1).padStart(2,'0')+' · '+name,String(i)))
 }
 const current=()=>list[select.selectedIndex]
 const blick=()=>/^blick[0-4][ab]$/.test(house.value)
 const chosen=()=>blick()?null:homes.get(current().name)?.[house.selectedIndex-2]
 function sicht(){
   if(!blick())return house.value==='rueckweg'?rueckweg(current().name):current().site
   const p=punkte(current())[Number(house.value[5])]
   return p?ansicht(p,house.value.endsWith('b')):current().site
 }
 let visited=false
 function resetNumbers(){
   const group=homes.get(current().name)
   house.replaceChildren(new Option('Start',''),new Option('Rückweg','rueckweg'))
   if(group){
     const nummern=document.createElement('optgroup')
     nummern.label='Hausnummern'
     for(const {nr} of group)nummern.append(new Option(nr,nr))
     house.append(nummern)
   }
   const stellen=document.createElement('optgroup')
   stellen.label='Fünf Standorte'
   for(let i=0;i<5;i++){
     const buchstabe='ABCDE'[i]
     stellen.append(new Option(buchstabe+' hin','blick'+i+'a'),new Option(buchstabe+' retour','blick'+i+'b'))
   }
   house.append(stellen)
   destination.textContent='Zur Strasse'
 }
 function jump(){
   visited=true
   const home=chosen(),p=home?.site??sicht()
   go(p.x,p.z,p,home?.name??current().name)
 }
 function show(){
   const {name,lines}=current(),home=chosen(),site=sicht()
   destination.textContent=home?'Zum Haus':'Zur Strasse'
   if(home)plan.showFront(home.axis,home.name.toUpperCase(),jump)
   else plan.showFront({...site,lines,width:0,dx:0,dz:0},name.toUpperCase(),jump)
 }
 function cycle(n,instant){
   if(instant&&!visited&&n>0)return jump()
   select.selectedIndex=(select.selectedIndex+n+list.length)%list.length
   resetNumbers()
   if(instant)jump()
   else show()
 }
 back.onclick=()=>cycle(-1,false)
 next.onclick=()=>cycle(1,false)
 select.onchange=()=>{resetNumbers();show()}
 house.onchange=show
 destination.onclick=jump
 resetNumbers()
 return n=>{
   if(n)return cycle(n,true)
   if(blick())house.value=house.value.slice(0,-1)+(house.value.endsWith('a')?'b':'a')
   else house.value=house.value==='rueckweg'?'':'rueckweg'
   destination.textContent='Zur Strasse'
   jump()
 }
}
