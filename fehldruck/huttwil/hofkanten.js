// Übergänge an den Parzellen. Die Rückseite der AV-Trottoirs und die
// Strassenränder der Quartiere geben die Richtung vor. Breite und Tiefe
// aus den Belagswechseln. Ausbildung der Fugen und Roste im Spiel ergänzt.
const fest=new Set(['yard','paved','parking'])
const ort=({x,z,dx,dz},s,t)=>[x+s*dx-t*dz,z+s*dz+t*dx]

// An einer Einmündung können die zwei Enden eines Randsteins verschiedenen
// Parzellen gegenüberliegen. Nur gerade, durchgehend befestigte Stücke
// zusammenfassen. Der erste und der letzte Stein liegen innerhalb der Öffnung.
export function hofkanten(ways,parts,margins,rise,lower,base,standing){
 const {cover}=ways,anschluesse=[]
 if(!cover||!ways.land?.streets)return anschluesse
 let lauf
 function ende(){
   const e=lauf
   lauf=null
   if(!e||e.len<1.12||e.len>10.9)return
   // Der Halbmeter-Raster des Umschwungs und die zentimetergenauen
   // AV-Kanten treffen am Ende der Einfahrt nicht immer im selben Punkt
   // zusammen. Bei einem schrägen Rand beidseits bis zum Belag kürzen.
   const a=(s,t)=>ort(e,s,t)
   const frei=s=>{
     for(const d of [.029,.061,.102,.15,.19,.25,.32,.405])if(!fest.has(cover(...a(s,d))))return false
     return true
   }
   while(e.len>=1.12&&(!frei(0)||!fest.has(cover(...a(.03,.05))))){
     e.x+=e.dx*.12;e.z+=e.dz*.12;e.len-=.12
   }
   while(e.len>=1.12&&(!frei(e.len)||!fest.has(cover(...a(e.len-.03,.05)))))e.len-=.12
   if(e.len<1.12)return
   const {len,trottoir}=e
   const n=Math.ceil(len/.074)
   let min=Infinity,max=0
   for(let i=0;i<=n;i++){
     const s=i*len/n
     if(!frei(s)||!fest.has(cover(...a(s,1.02)))||
       cover(...a(s,-.14))!==(trottoir?'walk':'road'))return
     // Überdeckte Hofstufen und steile Böschungen nicht als ebene
     // Garagenzufahrt behandeln. Die Abfrage prüft auch den Gegenhang.
     const x=a(s,.04),y=a(s,.41)
     if(standing(...x)!==base(...x)||standing(...y)!==base(...y)||
       Math.abs(base(...x)-base(...y))>.069||Math.abs(base(...a(s,.65))-base(...y))>.072)return
     if(!trottoir)continue
     // Beide Kanten einzeln verfolgen. Ein mündender Fussweg oder eine
     // Parkbucht gehört nicht zur gegenüberliegenden Fahrbahn.
     let w=.52
     while(w<3.7&&cover(...a(s,-w))==='walk')w+=.24
     if(w<1.2||w>=3.7||cover(...a(s,-w))!=='road'||cover(...a(s,-w-1.13))!=='road')return
     min=Math.min(min,w-.12);max=Math.max(max,w-.12)
   }
   // Das kurze Stück am Anfang und Ende des Belags liegt häufig
   // schräg in einem Grundstückszwickel. Das Mörtelbett muss auch dort
   // mit seiner vollen Breite auf der befestigten Seite bleiben.
   const randbreite=Math.min(.42,len/2)
   for(let d=.032;d<=randbreite;d+=.036){
     if(!frei(d)||!frei(len-d))return
   }
   const belag=cover(...a(len/2,.64),true)
   e.fuss=len<2.24||belag==='slabs'
   e.kies=belag==='gravel'||belag==='grit'
   e.rost=!e.fuss&&!e.kies&&Math.abs(base(...a(len/2,1.35))-base(...a(len/2,.05)))>.045
   if(trottoir){
     if(max-min>.5)return
     const breite=(min+max)/2
     e.breite=breite
     // Nur zusätzliche Absenkungen, wenn der hintere Absatz noch hoch
     // ist. Die vordere Kante bleibt an schmalen Hauswegen deutlicher.
     const alt=rise(...a(len/2,0))
     // In langen Kurven kann die AV einen durchgehenden Vorplatz in
     // viele kurze Geraden aufteilen. Dort nur das Steinband fortsetzen.
     const rand=s=>!fest.has(cover(...a(s,.62)))||!fest.has(cover(...a(s,1.37)))
     if(alt>.046&&(rand(-.74)||rand(len+.74)||len>=3.45)){
       lower(...a(.19,0),...a(len-.19,0),.012,.67,1.43)
       lower(...a(.23,-breite),...a(len-.23,-breite),e.fuss?.056:.031,.43,1.59)
       e.absatz=alt
     }
   }
   anschluesse.push(e)
 }
 function stueck(x,z,u,v,trottoir,name){
   const len=Math.hypot(u-x,v-z)
   if(len<.035)return
   const dx=(u-x)/len,dz=(v-z)/len,n=Math.ceil(len/.435)
   for(let i=0;i<n;i++){
     const X=x+dx*len*i/n,Z=z+dz*len*i/n
     const a=X+dx*len/(2*n),b=Z+dz*len/(2*n)
     // Die Ladenpassagen und der Busbahnhof sowie die Rinne an der
     // Einfahrt zum Oberdorfparkplatz haben eigene Vorplätze.
     // Stützmauer an der Luzernstrasse, Hecke in Schwarzenbach,
     // AV-Mauer vor der Bahn und die Treppe bei der Migros freihalten.
     if(a>763&&a<805&&Math.abs(b+161.43+.193*(a-763.78))<1.4||
        a> -1328&&a< -1305&&Math.abs(b-402.18+1.475*(a+1306.55))<2||
        a> -432&&a< -428&&b> -231&&b< -228||
        a> -538&&a< -527&&b> -126&&b< -121||
        a> -406&&a<287&&b> -247&&b< -148+.36*Math.max(0,a-130)||
        a>215&&a<226&&b>68&&b<74||a< -2194||a>1794||b< -1394||b>1394||
        !fest.has(cover(a-.32*dz,b+.32*dx))||!fest.has(cover(a-1.41*dz,b+1.41*dx))){
       ende()
       continue
     }
     if(lauf){
       const [cx,cz]=ort(lauf,lauf.len,0)
       if(Math.hypot(cx-X,cz-Z)>.025||dx*lauf.dx+dz*lauf.dz<.99986)ende()
     }
     if(!lauf)lauf={x:X,z:Z,dx,dz,trottoir,name,len:0}
     lauf.len+=len/n
   }
 }
 for(const {r,kind,front} of parts){
   if(kind!=='walk')continue
   for(let i=0;i<r.length;i+=2){
     if(front[i/2]){ende();continue}
     const j=(i+2)%r.length
     stueck(r[i],r[i+1],r[j],r[j+1],true)
   }
   ende()
 }
 for(const {x,z,u,v,drive,name} of margins){
   if(drive)stueck(x,z,u,v,false,name)
   else ende()
 }
 ende()
 return anschluesse
}

// Erst nach dem Aufbau der Mauern, Hecken und Fahrzeuge steht fest,
// ob der Zugang tatsächlich offen ist. Bei breiten Plätzen kann neben
// dem geparkten Auto ein freier Gang liegen.
export function durchgang(e,ground){
 const n=Math.ceil((e.len-.64)/.22)
 for(let i=0;i<=n;i++){
   const s=.32+i*(e.len-.64)/n
   let frei=true
   for(let t=-.4-(e.breite??0);t<.81;t+=.11){
     if(!ground.valid(...ort(e,s,t))){frei=false;break}
   }
   if(frei)return s
 }
}

// Platten, Schlitz und Stege an den Dreiecken des Höhenrasters teilen.
// Die Vorderkante bleibt ausserhalb von Fahrbahnmarkierung und Randstein.
export function hofband(out,e,base,tile,quad){
 const {len,fuss,rost,kies}=e
 const p=(s,t)=>ort(e,s,t)
 const platte=(ziel,l,r,a,b,h)=>{
   tile([p(l,a),p(r,a),p(r,b),p(l,b)],ziel,(x,z)=>base(x,z)+h)
 }
 // Massives Mörtelbett unter den beiden Steinreihen. Auch seine
 // Stirnseiten folgen den Schnitten des Geländerasters. Dadurch fällt
 // der Blick bei Hangzufahrten nicht unter die Auflage.
 const hinten=rost?.403:.391
 tile([p(.028,.045),p(len-.028,.045),p(len-.028,hinten),p(.028,hinten)],poly=>{
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [a,b]=poly[j],[u,v]=poly[i]
     const s=(a+u)/2-e.x,t=(b+v)/2-e.z
     const quer=t*e.dx-s*e.dz,laengs=s*e.dx+t*e.dz
     if(quer>.04501&&quer<hinten-.00001&&laengs>.02801&&laengs<len-.02801)continue
     const h=base(a,b),k=base(u,v)
     quad(out.side,[a,h+.004,b],[u,k+.004,v],[u,k-.047,v],[a,h-.047,b])
   }
   return out.side
 },(x,z)=>base(x,z)+.004)
 const rand=.049
 const farbe=kies?out.grit:fuss?out.lip:out.gutter
 const n=Math.ceil((len-.06)/(fuss?.348:.535)),w=(len-.06)/n
 for(let j=0;j<n;j++){
   const l=.03+j*w,r=l+w
   platte(farbe,l+.006,r-.006,rand,rand+.136,.008)
   if(!rost){
     // Versetzte Stossfugen im Anschluss an den Vorplatz.
     if(!j)platte(out.gutter,l+.006,l+w/2-.006,.2,.386,.008)
     platte(out.gutter,l+w/2+.006,Math.min(r+w/2,len-.03)-.006,.2,.386,.008)
   }
 }
 if(!rost)return
 // Die längs eingelegte Gussrinne besitzt abschnittsweise getrennte
 // Rahmen. Die Schlitzstege verlaufen quer zur Rinne.
 const anzahl=Math.ceil((len-.08)/.945),mass=(len-.08)/anzahl
 for(let j=0;j<anzahl;j++){
   const l=.04+j*mass,r=l+mass
   platte(out.side,l+.005,r-.005,.19,.398,.009)
   platte(out.drain,l+.032,r-.032,.219,.369,.012)
   const stege=Math.ceil((mass-.064)/.079)
   for(let i=1;i<stege;i++){
     const t=l+.032+i*(mass-.064)/stege
     platte(out.gutter,t-.013,t+.013,.216,.372,.015)
   }
 }
}
