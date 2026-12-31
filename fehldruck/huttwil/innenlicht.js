import {raster} from '../druckbogen.js'

// Nur der nahe Eingang wird aus Wand, Schaufenster, Sockel und Geländemodell
// gemeinsam ausgespart. Alle übrigen Fassaden behalten ihr Fernmodell.
export function portal(T){
 const feld=()=>({value:new T.Vector4(0,0,0,0)})
 return {bezug:feld(),tuer:feld(),halle:feld(),anbau:feld(),neben:feld(),fluegel:feld(),
   traufhoehen:feld(),aufbau:feld(),mittelbau:feld(),dachraum:feld(),grenzen:feld(),
   stockmax:{value:0},unterbau:feld(),sohle:{value:0}}
}

const lage=`
uniform vec4 bezug,tuer,halle,anbau;
vec2 lokal(vec3 p){
 vec2 v=p.xz-bezug.xy;
 return vec2(dot(v,bezug.zw),dot(v,vec2(bezug.w,-bezug.z)));
}
`
export const durchgang=lage+`
uniform vec4 aufbau,neben,fluegel,unterbau,traufhoehen,mittelbau,dachraum,grenzen;
uniform float stockmax,sohle;
bool raumteil(vec2 p,vec4 r){
 return p.x>r.x&&p.x<r.y&&p.y>max(r.z,.075)&&p.y<r.w;
}
bool ausgespart(vec3 p){
 float y=p.y-tuer.x;
 if(tuer.y==0.||y<sohle-.05||y>max(tuer.w,stockmax))return false;
 vec2 q=lokal(p);
 if(y<-.05)return raumteil(q,unterbau);
 // Ein niedriges Nebendach bleibt auch dann sichtbar, wenn im
 // Haupttrakt das Treppenhaus noch mehrere Stockwerke höher reicht.
 if(y<=stockmax&&y>grenzen.x){
   vec4 stockwerk=y>grenzen.z?dachraum:(y>grenzen.y?mittelbau:aufbau);
   if(raumteil(q,stockwerk))return true;
 }
 if(abs(q.x)<tuer.y&&q.y>-.74&&q.y<.42&&y<tuer.z)return true;
 return (y<=traufhoehen.x&&raumteil(q,halle))||(y<=traufhoehen.y&&raumteil(q,anbau))
   ||(y<=traufhoehen.z&&raumteil(q,neben))||(y<=traufhoehen.w&&raumteil(q,fluegel));
}
`

// Eine kleine Abstandskarte pro Raum hält die Schatten unter Gestellen,
// Sitzmöbeln und Maschinen fest, auch wenn das Haus die Sonne abdeckt.
export function bodenschatten(T,r){
 const dichte=6,x0=Math.floor(r.links)-1,d0=-1
 const nx=Math.ceil((r.rechts-x0+1)*dichte),nz=Math.ceil((r.t-d0+1)*dichte)
 const boeden=[r,...r.etagen]
 const data=new Uint8Array(nx*nz*boeden.length).fill(255)
 const ix=x=>Math.max(0,Math.min(nx,Math.round((x-x0)*dichte)))
 const iz=d=>Math.max(0,Math.min(nz,Math.round((d-d0)*dichte)))
 for(const [nr,raum] of boeden.entries())for(const {x,d,w,t,c,s} of raum.moebel){
   const u=Math.abs(c)*w+Math.abs(s)*t+.78,v=Math.abs(c)*t+Math.abs(s)*w+.78
   for(let z=iz(d-v);z<iz(d+v);z++)for(let i=ix(x-u);i<ix(x+u);i++){
     const a=(i+.5)/dichte+x0-x,b=(z+.5)/dichte+d0-d
     const dx=Math.max(0,Math.abs(c*a+s*b)-w),dz=Math.max(0,Math.abs(c*b-s*a)-t)
     const f=Math.sqrt(dx*dx+dz*dz),k=(nr*nz+z)*nx+i
     data[k]=Math.min(data[k],Math.round(255-116*Math.max(0,1-f/.77)**2))
   }
 }
 const tex=new T.DataTexture(data,nx,nz*boeden.length,T.RedFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return {tex,feld:new T.Vector4(x0,d0,dichte/nx,dichte/nz)}
}

// Das gedruckte Korn und die Schraffur bleiben im Raum erhalten. Der
// Lichteinfall nimmt von der Schwelle bis unter die Deckenfelder ab.
export const innenfarbe=`
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
uniform sampler2D sheet,schatten;
uniform vec4 schattenfeld,etagen;
uniform float sohle;
${raster}
${lage}
// Kurze Bogenstücke in gedrehten Feldern. Gleiche Koordinaten auf
// Eis und Linien, damit die Spuren über die Spielfeldmarken laufen.
float kufen(vec2 p){
 vec2 q=fract(p)-.5;
 float k=hash(floor(p));
 float dist=abs(length(q-vec2(.45,-.67))-.57-.48*k);
 float breite=clamp(fwidth(dist),.001,.23);
 return (1.-smoothstep(.002,.005+breite,dist))*min(1.,.008/breite)
   *(1.-smoothstep(.29,.5,max(abs(q.x),abs(q.y))));
}
vec3 eis(vec2 p,vec3 c,float y,float d){
 vec2 q=p-vec2(-4.,35.);
 vec2 blick=p-lokal(cameraPosition);
 vec2 oben=q+blick*(10.-y)/max(.27,cameraPosition.y-tuer.x-y);
 // Die vier Lampenreihen erscheinen als weiche Spiegelung.
 float mitte=abs(abs(abs(oben.x)-8.5)-3.5);
 float feld=abs(mod(oben.y+3.5,7.)-3.5);
 float lampe=(1.-smoothstep(.28,2.55,mitte))*(1.-smoothstep(.25,3.,feld));
 lampe*=1.-smoothstep(26.,33.,abs(oben.y));
 float wolke=belag(p*.68)-.5;
 float rille=kufen(mat2(.68,.73,-.73,.68)*p*.43)
     +kufen(mat2(-.89,.46,-.46,-.89)*p*.78)
     +kufen(mat2(.31,.95,-.95,.31)*p*.27);
 float rand=smoothstep(11.5,15.6,abs(q.x))+smoothstep(26.,31.,abs(q.y));
 c*=.965+.044*wolke-.109*rand+.027*cos(q.x*1.825);
 c+=.022*(hash(floor(p*90.))-.5);
 c=mix(c,vec3(.98,1.,1.),.35*lampe+.25*rille*(1.-smoothstep(6.,17.,d)));
 return c;
}
void main(){
 float mode=floor(dye.a+.5);
 vec3 c=dye.rgb;
 if(mode==1.){
   vec4 marke=texture2D(sheet,printUV.xy);
   if(marke.a<.43)discard;
   gl_FragColor=vec4(marke.rgb,1.);
   return;
 }
 vec3 n=normalize(norm);
 vec2 p=lokal(world);
 float y=world.y-tuer.x;
 float alpha=1.;
 float d=length(cameraPosition-world);
 if(mode==62.){
   gl_FragColor=vec4(eis(p,c,y,d),1.);
   return;
 }
 float fade=1.-smoothstep(9.,37.,d);
 vec2 uv=abs(n.y)>.72?p:vec2(dot(p,vec2(-bezug.w*n.x+bezug.z*n.z,bezug.z*n.x+bezug.w*n.z)),y);
 float k=dot(n,vec3(-.38,.76,.48));
 float licht=k<-.55?.72:k<-.08?.785:k<.28?.87:k<.64?.96:1.;
 float stock=dot(step(etagen.xyz,vec3(y+.005)),vec3(1.));
 if(sohle<-.1&&y<-.22){
   stock=etagen.w-1.;
   y-=sohle;
 }else if(stock>0.)y-=stock<1.5?etagen.x:stock<2.5?etagen.y:etagen.z;
 if(mode==8.){
   if(!gl_FrontFacing)discard;
   float band=rule((uv.x-.33*y)*.8,.048);
   alpha=.15+.12*band+.23*pow(1.-abs(dot(normalize(world-cameraPosition),n)),2.);
   c+=.24*band;
 }else if(mode==60.||mode==61.){
   vec2 q=p/(mode==60.?.59:3.86);
   c*=.97+.045*hash(floor(q));
   c*=1.-(mode==60.?.18:.14)*max(rule(q.x,.004),rule(q.y,.002));
   c+=.036*(belag(p*1.4)-.5);
 }else if(mode==64.){
   // Getupfter Wollteppich in den Zimmergeschossen des Guten Hirten.
   vec2 f=abs(fract(p*5.)-.5);
   c=mix(c,vec3(.88,.77,.5),.61*fade*(1.-smoothstep(.024,.074,max(f.x,f.y))));
   c*=.96+.07*belag(p*32.);
 }else if(mode==68.){
   float lage=uv.y*67.+sin(uv.x*7.)*.66;
   c*=.949+.098*belag(uv*112.)+.055*fade*cos(lage)*max(0.,1.-fwidth(lage)*.5);
 }else if(mode>=65.&&mode<=67.){
   // Versetzte Tapetenbahnen. Blätter und Blüten werden mit wachsendem
   // Abstand ausgeblendet, damit feine Linien beim Gehen ruhig bleiben.
   vec2 a=uv*vec2(3.18,2.88);
   a.x+=.5*mod(floor(a.y),2.);
   vec2 b=fract(a)-.5;
   b.x*=mod(floor(a.x),2.)==0.?1.:-1.;
   float stiel=1.-smoothstep(.013,.039,abs(b.x-.127*sin(b.y*6.283)));
   float blatt=length(vec2((b.x+.17+b.y*.44)*4.71,(b.y-.054)*9.1));
   float muster=stiel+.91*(1.-smoothstep(.76,1.,blatt));
   vec2 knospe=b-vec2(.123,.19);
   float rand=.126+.049*cos(5.*atan(knospe.y,knospe.x));
   if(mode==65.)muster+=1.-smoothstep(rand-.02,rand,length(knospe));
   if(mode==67.)muster=1.-smoothstep(.012,.04,abs(abs(b.x)+abs(b.y)-.42));
   c=mix(c,vec3(1.,.96,.84),.686-.36*fade*min(1.,muster));
 }else if(mode==63.){
   vec2 q=p*vec2(5.3,.66);
   q.y+=hash(vec2(floor(q.x),3.));
   c*=.965+.072*hash(floor(q));
   c*=1.-.098*max(rule(q.x,.008),rule(q.y,.002));
   c+=.041*(belag(p*vec2(57.,1.9))-.5);
 }else if(mode==19.){
   c*=.94+.13*belag(uv*vec2(1.5,49.))+.08*rule(uv.y*46.,.015);
 }else if(mode==6.){
   c*=1.-.19*rule(uv.y*5.,.025);
 }
 if(mode==12.)licht=1.;
 else{
   vec2 e=min(rim,1.-rim)/max(vec2(.000001),fwidth(rim));
   c*=.53+.47*smoothstep(.0,1.11,min(e.x,e.y));
   if(y<.78&&p.y>.0){
     vec2 st=(p-schattenfeld.xy)*schattenfeld.zw;
     st.y=(stock+st.y)/etagen.w;
     float a=texture2D(schatten,st).r;
     licht*=mix(a,1.,smoothstep(0.,.78,y));
   }
   if(mode==60.||mode==61.){
     vec2 aussen=p.y<halle.z?anbau.xy:halle.xy;
     float bord=min(min(p.x-aussen.x,aussen.y-p.x),halle.w-p.y);
     if(bord>0.&&stock==0.)licht*=.73+.27*smoothstep(.0,.55,bord);
   }
   float entree=1.-smoothstep(.0,5.,length(p*vec2(1.35,1.)));
   licht+=.104*entree+.036*cos(p.x*1.6)*cos(p.y*1.22);
   float hatch=clamp((1.08-licht)*1.86,0.,1.)*fade;
   c*=1.-.42*hatch*rule((uv.x+uv.y)*12.5,.089)-.27*hatch*hatch*rule((uv.x-uv.y)*15.3,.045);
   c+=.038*(hash(floor(uv*114.))-.48)*fade;
 }
 gl_FragColor=vec4(c*licht,alpha);
}
`
