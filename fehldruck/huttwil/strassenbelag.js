// Achsen und Fahrbahnrand kommen aus dem Strassenverzeichnis und der AV.
// Reparaturen, abgeriebene Spuren und Schächte sind eigene Spielgrafik.
// Alle Muster hängen an Weltkoordinaten, auch am Rand einer Geländekachel.
const haupt=new Set(['Bernstrasse','Bahnhofstrasse','Luzernstrasse','Langenthalstrasse','Eriswilstrasse','Marktgasse','Hofmattstrasse'])
const natur=new Set(['forest','field','crop','grove'])
const seed=(x,z)=>(Math.imul(Math.round(100*x),214013)^Math.imul(Math.round(100*z),7302019))>>>0
function reihe(n){
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
function rand(x,z,dx,dz,cover){
 // Die Achse kann im Bogen seitlich versetzt sein. An beiden Seiten
 // getrennt bis zur ersten fremden Fläche messen.
 let r=.45
 while(r<4.55&&cover(x+dx*r,z+dz*r)==='road')r+=.55
 return {r:r-.29,feld:natur.has(cover(x+dx*(r+.27),z+dz*(r+.27)))}
}

export function fahrspuren({land,cover}){
 const spuren=[],deckel=[]
 for(const {name,lines} of land?.streets??[])for(const line of lines){
   const main=haupt.has(name)
   const wuerfel=reihe(seed(line[0],line[1]))
   let naht=wuerfel()*14,kanal=8+wuerfel()*27,dist=0
   for(let i=2;i<line.length;i+=2){
     const X=line[i-2],Z=line[i-1],p=line[i]-X,q=line[i+1]-Z
     const l=Math.hypot(p,q)
     if(l<.12)continue
     const dx=p/l,dz=q/l
     const n=Math.ceil(l/8),len=l/n
     for(let j=0;j<n;j++,dist+=len){
       const x=X+(j+.5)*p/n,z=Z+(j+.5)*q/n
       if(cover(x,z)!=='road')continue
       const left=rand(x,z,dz,-dx,cover),right=rand(x,z,-dz,dx,cover)
       const b=left.r+right.r,mitte=(right.r-left.r)/2
       if(b<1.39)continue
       const seed0=seed(x,z),a=Math.atan2(dz,dx)
       const landweg=b<4.8&&left.feld&&right.feld
       const typ=landweg?'feld':main?'gross':'ort'
       const s={x,z,dx,dz,a,name,typ,len,b,mitte,seed:seed0}
       if(dist>=naht&&len>1.3){
         s.art=landweg?'kies':(seed0>>>3)%7<3?'riss':(seed0>>>11)%5<2?'graben':'flick'
         naht=dist+9+wuerfel()*(main?26:19)
       }
       spuren.push(s)
       // Keine Schachtdeckel an Feldrändern, auf dem Kreisel, an
       // Bahnübergängen, auf der Brücke oder in der Unterführung.
       if(dist<kanal||b<3.04||landweg||left.feld&&right.feld||
          Math.hypot(x+396.1,z+225.7)<20||
          x>1183&&x<1267&&z> -276&&z< -236||
          x> -853&&x< -798&&z> -392&&z< -341)continue
       const v=mitte+(seed0%2?1:-1)*Math.min(b*.203,1.34)
       const u=x-v*dz,t=z+v*dx
       if(cover(u,t)!=='road'||deckel.some(p=>(p.x-u)**2+(p.z-t)**2<18**2))continue
       let frei=true
       for(let i=0;i<12;i++){
         const w=i*Math.PI/6
         if(cover(u+.73*Math.cos(w),t+.73*Math.sin(w))!=='road'){frei=false;break}
       }
       if(!frei)continue
       deckel.push({x:u,z:t,dx,dz,name,stil:(seed0>>>5)%3})
       kanal=dist+34+wuerfel()*41
     }
   }
 }
 return {spuren,deckel}
}

// Die Trasse wird unter dem gesamten Farbauftrag der Verkehrszeichen
// gedruckt. Auch im Gefälle kann kein aufgesetzter Riss darüberstehen.
export function strassendruck(ctx,spuren,pixels){
 ctx.lineJoin='round'
 ctx.lineCap='round'
 for(const {x,z,a,b,len,mitte,seed,art,typ} of spuren){
   const rnd=reihe(seed)
   ctx.save()
   ctx.translate(x,z)
   ctx.rotate(a)
   ctx.translate(0,mitte)
   const halb=len*.5
   function flaeche(p,farbe,rand,b=0){
     ctx.beginPath()
     ctx.moveTo(...p[0])
     for(let i=1;i<p.length;i++)ctx.lineTo(...p[i])
     if(farbe){ctx.closePath();ctx.fillStyle=farbe;ctx.fill()}
     if(rand){ctx.lineWidth=b;ctx.strokeStyle=rand;ctx.stroke()}
   }
   if(pixels>=512){
     // Matt geriebene Radspuren, auf breiten Strassen je ein Paar
     // pro Richtung. Keine aufgemalten Fahrstreifen auf Quartierwegen.
     const feld=typ==='feld'
     const g=ctx.createLinearGradient(-halb-.55,0,halb+.55,0)
     // Auf den Feldwegen wechseln staubige und weniger befahrene
     // Strecken allmählich. Das Muster läuft über Achsenstücke hinweg.
     const staub=.5+.25*Math.sin(x*.073+z*.041)+.25*Math.cos(z*.086-x*.027)
     const farbe=feld?'rgba(192,173,141,'+(.073+.118*staub)+')':typ==='gross'?'#bcbbbb18':'#aab2ab11'
     g.addColorStop(0,'#bbbbbb00');g.addColorStop(.18,farbe)
     g.addColorStop(.82,farbe);g.addColorStop(1,'#bbbbbb00')
     const achsen=b>5.22?[-b*.25,b*.25]:[0]
     for(const m of achsen)for(const r of [-1,1]){
       const d=m+r*Math.min(b*.234,.732)
       ctx.beginPath()
       ctx.moveTo(-halb-.54,d-.043)
       ctx.quadraticCurveTo(0,d+(rnd()-.5)*.157,halb+.54,d+.043)
       ctx.lineWidth=feld?.422+.153*staub:.346+rnd()*.146;ctx.strokeStyle=g;ctx.stroke()
       ctx.lineWidth=.174;ctx.stroke()
     }
   }
   if(art){
     const s=seed%2?1:-1,seite=s*b*(.09+.185*rnd())
     const l=Math.min(len*.441,.565+1.83*rnd())
     if(art==='flick'||art==='graben'){
       const l1=art==='graben'?.289+rnd()*.31:l
       const d=art==='graben'?0:seite
       const w=art==='graben'?Math.min(b*.439,3.2):Math.min(.331+.72*rnd(),b*.5-Math.abs(d)-.163)
       const R=l1-.15-rnd()*.32
       const p=[[-l1,d-w+.084],[-l1+.095,d-w],[R,d-w],[R,d-w*.366],
         [l1,d-w*.366],[l1-.036,d+w-.103],[l1-.135,d+w],[-l1+.064,d+w]]
       flaeche(p,['#30363cdb','#666a6dab','#54595ff0','#2d3239b9','#67696b99'][seed%5],'#252a2cb5',.073)
       if(pixels>512){
         flaeche(p.slice(0,3),null,'#d0c2a964',.038)
         flaeche(p.slice(4,7),null,'#1b202776',.081)
       }
     }else if(art==='riss'&&pixels>=512){
       // Rissversiegelung mit kleinen Seitenästen. Der Verlauf ist an
       // jedem Ort reproduzierbar, auch wenn ein Nachbarstück ausblendet.
       const punkte=[]
       for(let j=0;j<=13;j++)punkte.push([l*(j*2/13-1),seite+(rnd()-.5)*.372+.12*Math.sin(j*.69)])
       flaeche(punkte,null,'#807c755a',.126)
       flaeche(punkte,null,'#181b20c1',.055)
       for(const i of [3,9]){
         const [u,d]=punkte[i],v=s*(rnd()>.5?1:-1)
         flaeche([[u,d],[u+.21,d+.216*v],[u+.22,d+.382*v],[u+.474,d+.59*v]],null,'#1e242991',.039)
       }
     }else if(art==='kies'&&pixels>=512){
       for(let i=0;i<32;i++){
         const u=(rnd()-.5)*len,v=s*b*(.272+.219*rnd())
         ctx.fillStyle=i%3?'#b5a48b96':'#766d62a8'
         ctx.fillRect(u,v,.059+rnd()*.215,.049+rnd()*.084)
       }
     }
   }
   ctx.restore()
 }
}

// Die Prüfung nutzt das Dreiecksnetz der fertigen Beschriftungen,
// einschliesslich der auf der Belagsmaske zugeschnittenen Linien.
export function freieDeckel(deckel,root,base,standing){
 const blocked=new Set(),cells=new Map(),id=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8)
 for(const p of deckel){
   const {x,z}=p
   if(Math.abs(base(x,z)-standing(x,z))>.003){blocked.add(p);continue}
   // Ein Dreieck der Strassenfarbe reicht höchstens 1 m über seinen
   // Mittelpunkt hinaus. Bei Zellgrenzen beide Seiten mit einbeziehen.
   for(const a of new Set([Math.floor((x-1.6)/8),Math.floor((x+1.6)/8)]))
     for(const b of new Set([Math.floor((z-1.6)/8),Math.floor((z+1.6)/8)])){
       const key=a*1024+b
       if(!cells.has(key))cells.set(key,[])
       cells.get(key).push(p)
     }
 }
 for(const mesh of root.children)if(mesh.name==='Strassenmarkierung'){
   const xyz=mesh.geometry.attributes.position.array
   for(let i=0;i<xyz.length;i+=9){
     const x=xyz[i],z=xyz[i+2],a=xyz[i+3],b=xyz[i+5],u=xyz[i+6],v=xyz[i+8]
     // Projektionsdreiecke sind an allen Meterlinien getrennt.
     const ort=cells.get(id((x+a+u)/3,(z+b+v)/3))
     if(!ort)continue
     for(const p of ort){
       if(p.x+.58<Math.min(x,a,u)||p.x-.58>Math.max(x,a,u)||
          p.z+.58<Math.min(z,b,v)||p.z-.58>Math.max(z,b,v))continue
       blocked.add(p)
     }
   }
 }
 return deckel.filter(p=>!blocked.has(p))
}

// Fassung, Ring, Gussdeckel und eingelassene Griffe folgen denselben
// Geländedreiecken wie der Laufboden. Die Oberseite bleibt unter 2 cm.
export function gussdeckel(out,{x,z,dx,dz,stil},base,tile,quad){
 const p=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx]
 const q=(j,r)=>p(r*Math.cos(j*Math.PI/12),r*Math.sin(j*Math.PI/12))
 const stempel=(ziel,h,P)=>tile(P,ziel,(u,v)=>base(u,v)+h)
 const balken=(ziel,h,u,v,w,d)=>stempel(ziel,h,[p(u-w,v-d),p(u+w,v-d),p(u+w,v+d),p(u-w,v+d)])
 const r=stil===0?.302:.341
 for(let i=0;i<24;i++){
   const feld=(ziel,y,a,b)=>stempel(ziel,y,[q(i,a),q(i,b),q(i+1,b),q(i+1,a)])
   // Beide sichtbaren Stirnflächen reichen in die Fahrbahn hinein.
   // Auf einer Kuppe bleibt dadurch kein offener Spalt unter dem Ring.
   for(const [radius,h] of [[r+.125,.006],[r+.067,.011]]){
     const [a,b]=q(i,radius),[u,v]=q(i+1,radius)
     const ya=base(a,b),yb=base(u,v)
     quad(out.drain,[a,ya+h,b],[u,yb+h,v],[u,yb-.04,v],[a,ya-.04,b])
   }
   feld(out.side,.006,r+.067,r+.125)
   feld(out.drain,.011,r,r+.067)
   feld(out.gutter,.014,r+.018,r+.033)
   stempel(out.side,.011,[p(0,0),q(i,r),q(i+1,r)])
   if(stil===1)feld(out.drain,.014,.178,.195)
   if(stil===2&&i%2===0)feld(out.drain,.014,.141,.246)
 }
 if(stil!==2){
   for(let i=-3;i<=3;i++){
     const u=i*.069,v=Math.sqrt((r-.047)**2-u*u)
     if(stil===0)balken(out.drain,.014,u,0,.015,v)
     else for(let j=-3;j<=3;j++)if(Math.abs(j*.068)<v-.022){
       const d=j*.068,radius=Math.hypot(u,d)
       if(radius<.142||radius>.226)balken(out.drain,.014,u,d,.019,.019)
     }
   }
 }
 for(const s of [-1,1])balken(out.drain,.017,0,s*(r-.066),.044,.026)
 for(let j=0;j<8;j++)stempel(out.side,.017,[q(j*3-.18,r+.047),q(j*3+.18,r+.047),q(j*3+.18,r+.061),q(j*3-.18,r+.061)])
}
