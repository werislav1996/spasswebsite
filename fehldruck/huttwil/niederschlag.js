// Regen und Schnee folgen der Welt. Dieselbe Höhenkarte schützt den
// offenen Perron unter seinem Dach, die Hallen und die beiden Passagen.
// Kamera der Höhenkarte senkrecht nach unten, Bildoberkante nach Norden.
const raster=512,breite=64
const dachwerte=`
 uniform sampler2D falldach;
 uniform vec3 fallort;
 uniform vec4 fallmenge;
 uniform vec4 fallklima;
 vec2 fallfeld(vec2 p){return (p-fallort.xy)/64.+.5;}
 float oberkanteNiederschlag(vec2 uv){
   return fallort.z-400.*texture2D(falldach,vec2(uv.x,1.-uv.y)).r;
 }
`

export const niederdruck=dachwerte+`
 uniform sampler2D fallspuren;
 // Spiegelstrahl über dem feuchten Boden. Die Höhenkarte liefert örtliche
 // Silhouetten von Häusern, Baumkronen und Fahrzeugen vor dem Wolkenhimmel.
 float himmelsspiegel(vec3 p,vec3 r){
   float anteil=1.;
   for(int i=1;i<=6;i++){
     float l=.28*float(i*i)+float(i)*.43;
     vec2 uv=fallfeld(p.xz+r.xz*l);
     vec2 a=abs(uv-.5);
     if(max(a.x,a.y)>.495)break;
     float h=oberkanteNiederschlag(uv)-p.y-r.y*l;
     anteil=min(anteil,1.-smoothstep(.14,.45+l*.067,h));
   }
   return anteil;
 }
 vec3 witterung(vec3 c,vec3 p,vec3 n,float m,float d){
   float regen=fallmenge.x,nass=fallmenge.z,decke=fallmenge.w;
   // Blattwerk behält seine Farbgruppen. Im Winter wird die Schattenseite
   // kühler, überstehende Teile der Krone tragen eine eigene Schneekante.
   bool laub=m==32.||m==48.;
   if(laub&&decke>.001){
     float grau=dot(c,vec3(.29,.54,.17));
     c=mix(c,vec3(.72,.84,.89)*grau,.62*decke);
   }
   if(nass+decke<.002||m==1.||m==8.||m==16.||m==34.||m==36.||
      m==55.||(m>=44.&&m<=46.)||n.y<.085)return c;
   vec2 ort=fallfeld(p.xz);
   vec2 e=abs(ort-.5);
   float lokal=1.-smoothstep(.304,.38,max(e.x,e.y));
   float offen=1.;
   if(lokal>0.){
     float hoehe=oberkanteNiederschlag(ort)-p.y;
     offen-=lokal*smoothstep(.14,.33,hoehe)*(laub?.53:1.);
     if(offen<.003)return c;
   }
   vec2 q=p.xz;
   bool fahrbahn=m==4.||m==47.;
   bool boden=fahrbahn||m==5.||m==3.||m==39.||m==40.||m==41.||m==43.||m==51.||m==53.;
   float wolkig=belag(q*.73+3.91);
   float korn=hash(floor(q*72.))-.5;
   float nah=1.-smoothstep(10.,32.,d);
   if(nass>.001){
     float wasser=offen*nass*smoothstep(.08,.63,n.y);
     c*=1.-(fahrbahn?.34:boden?.25:.12)*wasser;
     if(boden&&nah>.001&&nass>.21){
       // Auf geneigten Flächen fliesst der Regen ab. Flache Stellen
       // behalten noch während des Abtrocknens einzelne Restpfützen.
       float senke=.65*wolkig+.26*belag(q*2.43)+.09*belag(q*8.4);
       float see=smoothstep(.815-.208*nass,.86-.208*nass,senke)*smoothstep(.984,.9997,n.y);
       vec3 r=reflect(normalize(p-cameraPosition),n);
       float rand=pow(clamp(1.-r.y,0.,1.),3.);
       vec2 z=q*2.27;
       float t=fract(hash(floor(z))*17.+fallklima.x*2.29);
       float ring=length(fract(z)-.5);
       float sprung=(1.-smoothstep(.008,.062,abs(ring-t*.42)))*(1.-t)*regen;
       float blick=himmelsspiegel(p,r);
       vec3 spiegel=mix(vec3(.105,.142,.171),vec3(.736,.806,.844),blick);
       spiegel+=.15*sprung+.04*korn;
       float glanz=(fahrbahn?.79:.41)*wasser*nah*smoothstep(.21,.37,nass);
       c=mix(c,spiegel,glanz*(.054+.24*rand+see*.57));
       c+=(.021+.16*see)*sprung*glanz;
     }
   }
   if(decke>.001){
     float lage=.56*wolkig+.44*belag(q*.29)+.061*korn*nah;
     float haftung=laub?smoothstep(.09,.58,n.y+.42*(lage-.42)):smoothstep(.29,.76,n.y);
     float menge=1.;
     if(fahrbahn||m==12.){
       // Am Rand sammelt sich der geräumte Schnee. Dunkle Radspuren
       // folgen den gemessenen Strassenachsen auch in engen Kurven.
       vec2 rad=texture2D(fallspuren,ort).rg*lokal;
       menge=clamp(.24+.24*lage+.71*rad.r-.36*rad.g,0.,1.);
       if(m==12.)menge*=.57;
     }else if(boden)menge=.58+.34*lage;
     else if(laub)menge=.76+.21*lage;
     float weiss=smoothstep(.06,.8,decke*1.02+lage*.54-.28);
     vec3 firn=mix(vec3(.734,.806,.854),vec3(.979,.972,.913),.22+.72*lage);
     firn+=.064*korn*nah;
     c=mix(c,firn,haftung*menge*weiss*.956*offen);
   }
   return c;
 }
`

// Ein 40 m breiter, periodischer Raum. Alle Flocken haben ihre eigene
// Fallgeschwindigkeit, die seitliche Bewegung verläuft parallel zum Wind.
// Die Tropfenlänge im Bild folgt der projizierten Bewegungsrichtung.
const fallpunkt=dachwerte+`
 uniform float fallfokus;
 varying vec4 fallform;
 varying vec2 fallmasse;
 void main(){
   float t=fallklima.x,wind=fallklima.y;
   float k=fract(position.x*17.31+position.y*23.71);
   float f=step(.53,position.z);
   float stark=mix(fallmenge.x,fallmenge.y,f);
   if(stark<.002){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
   float v=mix(7.7+2.8*k,.91+.72*k,f);
   vec2 drift=vec2(.73,-.68)*fallklima.w;
   float phase=position.x*127.+t*(1.02+.72*k);
   vec2 taumeln=vec2(sin(phase),cos(phase*.805))*f*(.24+.17*k);
   vec3 feld=vec3(40.,24.,40.);
   vec3 weg=vec3(drift.x+taumeln.x,-t*v,drift.y+taumeln.y);
   vec3 p=mod(position*feld+weg-cameraPosition+.5*feld,feld)-.5*feld;
   // Zufallszahl für die Sorte getrennt von der räumlichen Verteilung.
   p.z=mod(fract(position.z*23.62)*40.+weg.z-cameraPosition.z+20.,40.)-20.;
   vec3 welt=cameraPosition+p;
   vec3 auge=mat3(viewMatrix)*p;
   float tiefe=-auge.z;
   float d=length(p);
   float sicht=stark*smoothstep(.42,1.76,d)*(1.-smoothstep(12.2,19.65,d));
   sicht*=1.-smoothstep(9.5,12.,abs(p.y));
   if(sicht<.006||tiefe<.19||welt.y<oberkanteNiederschlag(fallfeld(welt.xz))+.123){
     gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
   }
   vec3 speed=mat3(viewMatrix)*vec3(.73*wind*4.2,-v,-.68*wind*4.2);
   vec2 achse=speed.xy+auge.xy*(speed.z/tiefe);
   float l=length(achse);
   vec2 richtung=l>.0001?achse/l:vec2(0.,-1.);
   float skala=fallfokus/tiefe;
   float laenge=clamp(l*skala*.0215,3.7,28.);
   float flocke=clamp((.034+.051*k)*skala,1.55,10.);
   float groesse=mix(laenge,flocke,f);
   gl_PointSize=groesse;
   gl_Position=projectionMatrix*vec4(auge,1.);
   fallform=vec4(richtung,groesse,f);
   fallmasse=vec2(sicht,k);
 }
`
const fallfarbe=`
 uniform vec4 fallklima;
 varying vec4 fallform;
 varying vec2 fallmasse;
 void main(){
   vec2 q=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
   float quer=abs(dot(q,vec2(fallform.y,-fallform.x)))*fallform.z;
   float hoch=dot(q,fallform.xy);
   float strich=(1.-smoothstep(.19,.84,quer))*(1.-smoothstep(.21,.5,abs(hoch)))*(.91+hoch*.43);
   float flocke=1.-smoothstep(.24,.5,length(q));
   float f=fallform.w;
   float stufe=mix(.44*strich,.94*flocke,f)*fallmasse.x*(.58+.42*fallmasse.y);
   vec3 farbe=mix(vec3(.775,.855,.896),vec3(.996,.986,.942),f);
   gl_FragColor=vec4(farbe*(1.-.31*fallklima.z),stufe);
 }
`

// Für die Akustik ist nur die Spielerposition nötig. Die Dreiecke der
// swissBUILDINGS3D-Dachflächen sind auch über offenen Tankinseln und
// Perrons vorhanden. So ist kein synchrones Auslesen der GPU nötig.
export function regenschutz(buildings){
 const karte=new Map(),key=(x,z)=>Math.floor(x/32)*8192+Math.floor(z/32)
 for(const {roofs} of buildings){
   let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
   for(let i=0;i<roofs.length;i+=3){
     l=Math.min(l,roofs[i]);r=Math.max(r,roofs[i])
     t=Math.min(t,roofs[i+2]);b=Math.max(b,roofs[i+2])
   }
   for(let x=Math.floor(l/32);x<=Math.floor(r/32);x++)for(let z=Math.floor(t/32);z<=Math.floor(b/32);z++){
     const id=x*8192+z
     if(!karte.has(id))karte.set(id,[])
     karte.get(id).push(roofs)
   }
 }
 return (x,y,z)=>{
   if(y< -3.12&&z< -239&&z> -262){
     const u=x+183.09,v=z+261.615
     const l=.999724*u+.0235*v,d=.999724*v-.0235*u
     if(Math.abs(l)<2.28&&d>0&&d<18.46)return true
     const w=x+326,a=z+258.9
     const s=.999712*w+.024*a,h=.999712*a-.024*w
     if(Math.abs(s)<3.23&&h> -1.46&&h<17.47)return true
   }
   const liste=karte.get(key(x,z))
   if(!liste)return false
   for(const a of liste)for(let i=0;i<a.length;i+=9){
     const u=x-a[i],v=z-a[i+2],X=a[i+3]-a[i],Z=a[i+5]-a[i+2]
     const p=a[i+6]-a[i],q=a[i+8]-a[i+2],det=X*q-Z*p
     if(Math.abs(det)<1e-8)continue
     const m=(u*q-v*p)/det,n=(v*X-u*Z)/det
     if(m<0||n<0||m+n>1)continue
     if(a[i+1]+m*(a[i+4]-a[i+1])+n*(a[i+7]-a[i+1])>y+.03)return true
   }
   return false
 }
}

const begrenzt=x=>Math.max(0,Math.min(1,x))
// Die schmale und die grosse Strasse erhalten dieselben Achsen wie der
// Untergrund in strassenbelag.js. Überlappende Räumspuren werden vereinigt.
function winterdienst(data,spuren,cx,cz){
 const rate=raster/breite,x0=cx-breite/2,z0=cz-breite/2
 data.fill(0)
 for(const {x,z,dx,dz,mitte,b,len} of spuren){
   const l=len*.5+.51,w=b*.5+.66
   if(Math.abs(x-cx)>breite/2+l+w||Math.abs(z-cz)>breite/2+l+w)continue
   const X=x-dz*mitte,Z=z+dx*mitte
   const u=Math.abs(dx*l)+Math.abs(dz*w),v=Math.abs(dz*l)+Math.abs(dx*w)
   const von=Math.max(0,Math.floor((X-x0-u)*rate)),bis=Math.min(raster,Math.ceil((X-x0+u)*rate))
   const start=Math.max(0,Math.floor((Z-z0-v)*rate)),ende=Math.min(raster,Math.ceil((Z-z0+v)*rate))
   for(let j=start;j<ende;j++)for(let i=von;i<bis;i++){
     const p=x0+(i+.5)/rate-X,q=z0+(j+.5)/rate-Z
     const s=Math.abs(p*dx+q*dz),d=Math.abs(q*dx-p*dz)
     if(s>l||d>w)continue
     const f=begrenzt((l-s)*2.15)
     const achse=b>5.22?b*.25:0
     const spur=Math.abs(Math.abs(d-achse)-Math.min(.732,b*.234))
     const k=4*(j*raster+i)
     data[k]=Math.max(data[k],Math.round(255*f*begrenzt((d-b*.5+.66)*1.71)))
     data[k+1]=Math.max(data[k+1],Math.round(255*f*begrenzt((.32-spur)*6.2)))
   }
 }
}

export function niederschlag(T,renderer,scene){
 const dach=new T.WebGLRenderTarget(raster,raster)
 dach.depthTexture=new T.DepthTexture(raster,raster)
 const vonOben=new T.OrthographicCamera(-32,32,32,-32,1,401)
 vonOben.up.set(0,0,-1)
 // Layer 0 enthält auch die Hallendecken, Unterführungen und den Boden.
 // Layer 1 mit Himmel und Flocken bleibt aus der Dachkarte ausgeschlossen.
 vonOben.layers.enable(2)
 const tiefe=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 const data=new Uint8Array(raster*raster*4)
 const strasse=new T.DataTexture(data,raster,raster,T.RGBAFormat)
 strasse.minFilter=strasse.magFilter=T.LinearFilter
 const ort=new T.Vector3(),menge=new T.Vector4(0,0,0,0),klima=new T.Vector4(0,0,0,0)
 const uniforms={falldach:{value:dach.depthTexture},fallort:{value:ort},
   fallmenge:{value:menge},fallklima:{value:klima},fallspuren:{value:strasse}}
 const fokus={value:1}
 const material=new T.ShaderMaterial({uniforms:{...uniforms,fallfokus:fokus},
   transparent:true,depthWrite:false,vertexShader:fallpunkt,fragmentShader:fallfarbe})
 const geo=new T.BufferGeometry(),punkte=new Float32Array(10920*3)
 let seed=872134
 for(let i=0;i<punkte.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   punkte[i]=seed/4294967296
 }
 geo.setAttribute('position',new T.BufferAttribute(punkte,3))
 const feld=new T.Points(geo,material)
 feld.name='Niederschlag'
 feld.visible=false
 feld.layers.set(1)
 feld.frustumCulled=false
 feld.renderOrder=9
 scene.add(feld)
 let abschnitte=[],dachprobe=()=>false,vorher,versatz=0,bereit=false
 function strassen(ways,buildings=[]){
   abschnitte=ways.belag?.spuren??[]
   dachprobe=regenschutz(buildings)
   bereit=false
 }
 function update(camera,state,player){
   const {x,y,z}=camera.position
   const {regen=0,schnee=0,nass=regen,decke=schnee,wind=0,nacht=0,blitz=0}=state
   const t=state.bildzeit??(state.ruhig?12:state.zeit??0)
   if(!state.ruhig&&vorher!==undefined)versatz+=Math.max(0,Math.min(.3,t-vorher))*wind*4.2
   vorher=t
   menge.set(regen,schnee,nass,decke)
   klima.set(t,state.ruhig?.45:wind,nacht*(1-blitz),state.ruhig?0:versatz)
   fokus.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5
   feld.visible=!player.air&&regen+schnee>.002
   const cx=16*Math.round(x/16),cz=16*Math.round(z/16)
   if((nass+decke>.001||feld.visible)&&(!bereit||ort.x!==cx||ort.y!==cz)){
     ort.set(cx,cz,y+200)
     winterdienst(data,abschnitte,cx,cz)
     strasse.needsUpdate=true
     vonOben.position.set(cx,y+201,cz)
     vonOben.lookAt(cx,y,cz)
     const ziel=renderer.getRenderTarget(),original=scene.overrideMaterial
     try{
       scene.overrideMaterial=tiefe
       renderer.setRenderTarget(dach)
       renderer.render(scene,vonOben)
       bereit=true
     }finally{
       renderer.setRenderTarget(ziel)
       scene.overrideMaterial=original
     }
   }
   return !player.air&&dachprobe(x,y,z)
 }
 return {uniforms,update,strassen}
}
