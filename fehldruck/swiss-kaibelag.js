// Ein zusammenhängender Boden pro Ausschnitt. Keine zweite Tiefenprobe
// für Asphalt, Farbe, Rollspuren, Landezeichen oder die Werkstattböden.
const ausschnitte=[
 [1050,1308,174,435,2048,2048],[1308,2050,413,432,2048,64],[2050,2320,278,435,2048,1024]
]
const css=c=>'#'+c.toString(16).padStart(6,'0')
function felder(decks,L,R,T,B){
 const achse=(index,min,max)=>[...new Set([min,max,...decks.flatMap(a=>a.slice(index,index+2))
  .filter(t=>min<t&&t<max)])].sort((a,b)=>a-b)
 const xs=achse(0,L,R),zs=achse(2,T,B),ausgabe=[]
 for(let j=1;j<zs.length;j++){
  const t=zs[j-1],b=zs[j]
  for(let i=1;i<xs.length;i++){
   const l=xs[i-1],r=xs[i]
   if(decks.some(([x,X,z,Z])=>x<=l&&X>=r&&z<=t&&Z>=b))ausgabe.push([l,r,t,b])
  }
 }
 return ausgabe
}
function druckbild(m,formen,[l,r,t,b,w,h]){
 if(typeof document==='undefined')return null
 const blatt=document.createElement('canvas')
 blatt.width=w;blatt.height=h
 const ctx=blatt.getContext('2d')
 ctx.scale(w/(r-l),h/(b-t));ctx.translate(-l,-t)
 ctx.fillStyle='#596063';ctx.fillRect(l,t,r-l,b-t)
 for(const a of m.trottoirs)if(a.hafen){
  ctx.fillStyle=css(a.farbe);ctx.fillRect(a.x-a.w/2,a.z-a.d/2,a.w,a.d)
 }
 for(const {x,z,w,d,c,kreis,ry,art} of formen){
  ctx.save();ctx.translate(x,z);ctx.rotate(-ry)
  ctx.fillStyle=css(c)
  if(art===13)ctx.globalAlpha=.095
  if(kreis){ctx.beginPath();ctx.arc(0,0,w/2,0,2*Math.PI);ctx.fill()}
  else ctx.fillRect(-w/2,-d/2,w,d)
  ctx.restore()
 }
 const T=globalThis.THREE,karte=new T.CanvasTexture(blatt)
 karte.flipY=false;karte.anisotropy=4;karte.minFilter=T.LinearMipmapLinearFilter
 return karte
}
function decke(root,m,formen,c,feld){
 const T=globalThis.THREE,[L,R,U,V]=feld,position=[],uv=[]
 const flaechen=felder([...m.hafenDecks],L,R,U,V)
 for(const [l,r,t,b] of flaechen){
  for(const [x,z] of [[l,t],[l,b],[r,b],[r,b],[r,t],[l,t]]){
   position.push(x,0,z);uv.push((x-L)/(R-L),(z-U)/(V-U))
  }
 }
 const g=new T.BufferGeometry(),karte=druckbild(m,formen,feld)
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mat=new T.ShaderMaterial({
  uniforms:{druck:{value:karte},nebel:{value:new T.Vector3(c.fog>>16,c.fog>>8&255,c.fog&255).multiplyScalar(1/255)},weite:{value:c.weite}},
  vertexShader:`
   varying vec2 feld;
   varying vec3 ort;
   void main(){
    feld=uv;ort=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 feld;
   varying vec3 ort;
   uniform sampler2D druck;
   uniform vec3 nebel;
   uniform float weite;
   void main(){
    vec3 kaiID=texture2D(druck,feld).rgb;
    float d=distance(cameraPosition,ort);
    vec2 q=ort.xz*.125;
    vec2 r=abs(fract(q+.5)-.5)/max(fwidth(q),vec2(.00001));
    float fuge=1.-smoothstep(0.,.9,min(r.x,r.y));
    float beton=1.-.094*fuge*(1.-smoothstep(.07,.32,length(fwidth(q))));
    gl_FragColor=vec4(mix(kaiID*beton,nebel,.989*smoothstep(weite*.081,weite,d)),1.);
   }`
 })
 mat.addEventListener('dispose',()=>karte?.dispose())
 const mesh=new T.Mesh(g,mat)
 mesh.name='Hafendecke';mesh.userData.felder=flaechen;root.add(mesh)
}
export function kaibelag(k,m,c){
 const formen=[]
 function feld(x,y,z,w,d,farbe,art=0,ry=0,kreis=false){
  formen.push({x,y,z,w,d,c:farbe,art,ry,kreis})
 }
 function bauen(){
  const root=k.begin();k.end()
  // Strassen unter Randstreifen, darüber Markierungen, zuletzt Lichtflecken.
  formen.sort((a,b)=>a.y-b.y)
  for(const ausschnitt of ausschnitte)decke(root,m,formen,c,ausschnitt)
 }
 return {feld,bauen}
}
