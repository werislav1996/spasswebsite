// Gleise in der Personenstation und im nördlichen Gleisfeld nach
// MOPUBE © Amt für Geoinformation des Kantons Bern. In diesem Abschnitt
// wachsen die Ostkoordinaten der einzelnen Stränge monoton.
const cache=new WeakMap()
const clip=t=>Math.max(0,Math.min(1,t))
const punkt=(x,z)=>x.toFixed(2)+'/'+z.toFixed(2)
function achse(line){
 const ost=line[0]<line.at(-2)
 const pts=[]
 for(let j=0;j<line.length;j+=2){
   const i=ost?j:line.length-j-2
   pts.push([line[i],line[i+1]])
 }
 const l=pts[0][0],r=pts.at(-1)[0]
 function bei(x){
   for(let i=1;i<pts.length;i++){
     const [a,b]=pts[i-1],[u,v]=pts[i]
     if(x>u||x<a||u-a<.001)continue
     const s=(v-b)/(u-a),dx=1/Math.hypot(1,s)
     return {x,z:b+s*(x-a),dx,dz:dx*s,yaw:-Math.atan(s)}
   }
 }
 return {line,pts,l,r,bei}
}

// Wo an einem Knoten zwei Linien in dieselbe Richtung abgehen,
// durchgehenden Strang und Zweig aus den drei Tangenten ermitteln.
// Am Abstellgleis kann die Abzweigung mitten in der Linie liegen.
function verzweigungen(achsen){
 const knoten=new Map()
 for(const bahn of achsen)for(const [x,z] of bahn.pts){
   if(x< -525||x>45)continue
   const k=punkt(x,z)
   if(!knoten.has(k))knoten.set(k,{x,z,links:[],rechts:[]})
   const q=knoten.get(k)
   if(x>bahn.l)q.links.push(bahn)
   if(x<bahn.r)q.rechts.push(bahn)
 }
 const weichen=[]
 for(const {x,z,links,rechts} of knoten.values()){
   if(links.length+rechts.length!==3)continue
   const dir=links.length===2?-1:1
   const [ein]=dir===1?links:rechts,zwei=dir===1?rechts:links
   if(!ein||zwei.length!==2)continue
   const k=ein.bei(x-dir*2)
   if(!k)continue
   function vergleich(b){
     const a=b.bei(x+dir*7)
     return a?Math.abs(a.z-z-7*dir*k.dz/k.dx):Infinity
   }
   let [stamm,ast]=zwei.sort((a,b)=>vergleich(a)-vergleich(b))
   // Zwei ineinander laufende Weichen im Abstellbereich. Die mittlere
   // Schiene wird in der Vermessung am zweiten Abzweig nochmals geteilt.
   const e=dir>0?stamm.pts.at(-1):stamm.pts[0]
   if(Math.abs(e[0]-x)<14){
     const weiter=knoten.get(punkt(...e))
     const anschluss=(dir>0?weiter?.rechts:weiter?.links)??[]
     const ab=anschluss.filter(g=>g.bei(e[0]+dir*6)).sort((a,b)=>
       Math.abs(a.bei(e[0]+dir*6).z-e[1])-Math.abs(b.bei(e[0]+dir*6).z-e[1]))[0]
     if(ab){
       const erster=stamm
       stamm={line:erster.line,weiter:ab.line,bei:t=>erster.bei(t)??ab.bei(t)}
     }
   }
   const abstand=x=>{
     const a=stamm.bei(x),b=ast.bei(x)
     return a&&b?(b.z-a.z)*a.dx:undefined
   }
   function stelle(w){
     // Abstand der beiden Mittellinien quer zum Stammgleis.
     let a=0
     for(let s=.5;s<86;s+=.5){
       const v=abstand(x+s*dir)
       if(v===undefined)return
       if(Math.abs(v)<w){a=s;continue}
       let b=s
       for(let j=0;j<12;j++){
         const t=(a+b)/2
         if(Math.abs(abstand(x+t*dir))<w)a=t
         else b=t
       }
       return x+dir*(a+b)/2
     }
   }
   const kreuz=stelle(1.51)
   if(kreuz===undefined)continue
   const seite=Math.sign(abstand(kreuz))
   weichen.push({x,z,dir,seite,stamm,ast,kreuz,anfang:stelle(.077),
     ende:stelle(2.84)??kreuz+dir*5,abstand})
 }
 return weichen
}

export function gleisplan(ways){
 if(cache.has(ways))return cache.get(ways)
 const achsen=ways.tracks.filter(t=>t.some((v,i)=>!(i%2)&&v> -570&&v<45&&t[i+1]> -296&&t[i+1]< -206)).map(achse)
 const gleise=achsen.filter(b=>b.l< -398&&b.r> -210)
   .sort((a,b)=>b.bei(-326).z-a.bei(-326).z)
 const weichen=verzweigungen(achsen),zweige=new Map()
 for(const w of weichen)for(const a of [w.stamm,w.ast]){
   for(const t of [a.line,a.weiter])if(t){
     if(!zweige.has(t))zweige.set(t,[])
     zweige.get(t).push(w)
   }
 }
 const plan={achsen,gleise,weichen,zweige}
 cache.set(ways,plan)
 return plan
}

// Beide Schienen eines Gleises liegen auf derselben Schwelle. Zwischen
// den beiden Unterführungen ist das 1-m-DGM im Gleisbett verrauscht.
// Die Höhe des westlichen Brückendecks gilt dort als Bezug für Räder,
// Schotter und Schiene. Die Übergänge laufen an beiden Enden aus.
export const oberkante=-2.386+.146
export function bettanteil(x,z){
 if(x< -408||x> -210||z< -268||z> -243)return 0
 const t=z-.024*(x+326)
 return clip((x+408)/21)*clip((-210-x)/26)*clip((t+268)/2)*clip((-245.5-t)/2)
}
export function bahnbett(ways,edits,hoehe){
 const {gleise}=gleisplan(ways)
 for(const g of gleise)for(let a=-407;a< -210;a++){
   const p=g.bei(a)
   if(!p)continue
   for(let b=Math.ceil(p.z-1.62);b<=p.z+1.62;b++){
     const gewicht=bettanteil(a,b)*clip((1.62-Math.abs(b-p.z))/.47)
     if(!gewicht||ways.cover(a,b)!=='rail')continue
     const key=a*8192+b,vorher=edits.get(key),h=hoehe(a,b)
     const y=vorher?h+(vorher.target-h)*vorher.weight:h
     if(Math.abs(y+2.386)<.38)edits.set(key,{a,b,weight:1,target:y+(-2.386-y)*gewicht})
   }
 }
}
