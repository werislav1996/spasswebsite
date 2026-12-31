import {raster} from '../druckbogen.js'

// Ein Satz Lichtwerte für Himmel, Gelände, Glas und die gedruckten
// Instanzen. Die Horizontfarbe entspricht der Farbe in der Ferne.
export const lichtwerte=`
 uniform vec3 sonnenstrahl,luftfarbe,tagton;
 uniform vec4 daemmerung;
 uniform vec4 luftlage;
`
export function tageslicht(T){
 const neu=()=>({value:new T.Vector3()})
 const uniforms={sonnenstrahl:neu(),luftfarbe:neu(),tagton:neu(),zeiger:neu(),
   daemmerung:{value:new T.Vector4()},luftlage:{value:new T.Vector4()}}
 function setze(s){
   const {ost,hoch,sued,nacht,rot,direkt,wolken,dunst,blitz,nass,stunde,bildzeit,sturm}=s
   const ton=uniforms.tagton.value,luft=uniforms.luftfarbe.value
   uniforms.sonnenstrahl.value.set(ost,hoch,sued)
   const grau=.18*wolken+.16*sturm
   ton.set(1.018-grau+.072*rot,1.02-.85*grau-.134*rot,1.013-.5*grau-.245*rot)
   ton.multiplyScalar(1-nacht)
   ton.x+=.187*nacht+.43*blitz
   ton.y+=.252*nacht+.48*blitz
   ton.z+=.368*nacht+.56*blitz
   luft.set(.9-.24*wolken+.155*rot,.858-.155*wolken-.166*rot,.753-.018*wolken-.263*rot)
   luft.multiplyScalar((1-nacht)*(1-sturm*.31))
   luft.x+=.093*nacht+.41*blitz
   luft.y+=.143*nacht+.49*blitz
   luft.z+=.242*nacht+.56*blitz
   uniforms.daemmerung.value.set(nacht,rot,direkt,blitz)
   uniforms.luftlage.value.set(wolken,dunst,nass,bildzeit)
   const kreis=2*Math.PI
   uniforms.zeiger.value.set(kreis*(stunde%12)/12,kreis*(stunde%1),kreis*((stunde*60)%1))
 }
 return {uniforms,setze}
}

// Die räumlichen Zeiger laufen mit der Orts- oder Spielzeit. Beide
// Perronseiten drehen im lokalen System ihres jeweiligen Zifferblatts.
export const uhrwerk=`
 if(pigment.a>=72.&&pigment.a<=75.){
   float t=pigment.a==72.?zeiger.x:pigment.a==73.?zeiger.y:zeiger.z;
   float r=length(m[0].xyz);
   float versatz=r*(pigment.a==72.?.2055/.086:pigment.a==73.?.319/.064:pigment.a==74.?.257/.022:.703/.139);
   vec3 rechts=normalize(m[0].xyz),oben=vec3(0.,1.,0.);
   vec3 ort=p.xyz-m[3].xyz;
   float u=dot(rechts,ort),v=ort.y+versatz;
   p.xyz+=rechts*((cos(t)-1.)*u+sin(t)*v)+oben*((cos(t)-1.)*v-sin(t)*u);
 }
`

export function himmelskuppel(T,scene,uniforms){
 const sky=new T.Mesh(new T.SphereGeometry(1600,32,20),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms,
   vertexShader:`varying vec3 richtung;
     void main(){richtung=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
   fragmentShader:`varying vec3 richtung;
   ${lichtwerte}
   ${raster}
   void main(){
     vec3 v=normalize(richtung);
     float h=max(v.y,0.),t=sqrt(smoothstep(0.,.69,h));
     float nacht=daemmerung.x,rot=daemmerung.y,blitz=daemmerung.w;
     float wolken=luftlage.x,dunst=luftlage.y;
     float seite=max(0.,dot(v,sonnenstrahl));
     vec3 zenit=mix(vec3(.312,.51,.641),vec3(.326,.338,.479),rot);
     zenit=mix(zenit,vec3(.017,.032,.085),nacht);
     vec3 c=mix(luftfarbe,zenit,t);
     c+=vec3(.198,.086,.006)*rot*pow(seite,5.);
     c+=vec3(.205,.158,.093)*pow(seite,21.);
     c=mix(c,vec3(1.,.952,.742),smoothstep(.99955,.99982,seite));
     vec3 mond=normalize(-sonnenstrahl+vec3(.1,.13,.12));
     float bogen=length(v-mond);
     if(nacht>.01){
       vec2 feld=v.xz/(.3+h)*79.;
       vec2 id=floor(feld),p=fract(feld)-.5;
       float w=hash(id);
       p+=(vec2(hash(id+9.4),hash(id+4.))- .5)*.6;
       float sterne=step(.936,w)*(1.-smoothstep(.0,.17,length(p)));
       c+=nacht*(sterne*.64*smoothstep(.08,.45,h)+vec3(.17,.187,.21)*exp(-bogen*10.5));
       vec3 mondfarbe=vec3(.973,.926,.782)*(.899+.114*belag(v.xz*172.));
       c=mix(c,mondfarbe,nacht*(1.-smoothstep(.024,.027,bogen)));
     }
     // Grosse gestaffelte Druckflächen ziehen mit dem Südwestwind.
     vec2 q=v.xz/(h+.125)*1.19-vec2(1.,-1.)*mod(luftlage.w,72000.)*.0047;
     q.y*=1.48;
     float f=.55*belag(q)+.255*belag(2.3*q)+.13*belag(q*5.1)+.065*belag(q*12.3);
     float maske=smoothstep(.89-.69*wolken,.99-.69*wolken,f);
     float stufe=floor(6.*f)/6.;
     vec3 dampf=mix(vec3(1.,.96,.86),vec3(.4,.462,.544),clamp((stufe-.54)*.75+wolken*.83,0.,1.));
     dampf=mix(dampf,vec3(.965,.46,.214),.56*rot*seite);
     dampf=mix(dampf,vec3(.147,.189,.285)*(.98-stufe*.58),nacht);
     dampf+=vec3(.59,.699,.912)*blitz;
     c=mix(c,dampf,maske*smoothstep(.012,.23,h));
     c+=blitz*vec3(.35,.432,.55)*smoothstep(.05,.51,h);
     c=mix(c,luftfarbe,dunst*(.945-.22*t));
     // Feine, gebrochene Linien wie bei den Fassaden.
     c*=1.-.034*maske*rule((v.y*95.+v.x*19.+v.z*13.),.11);
     c+=.016*(hash(floor(gl_FragCoord.xy))-.5);
     gl_FragColor=vec4(c,1.);
   }`
 }))
 sky.frustumCulled=false
 sky.renderOrder=-10
 sky.layers.set(1)
 scene.add(sky)
}
