// Nur Wohnfenster. Im Nahbereich trifft der Blick durch die Leibung auf
// Seitenwände, Decke, Boden oder Rückwand. Regale, Lampe und Fensterbank
// liegen auf getrennten Tiefen. Die Ausstattung ist ein Spielentwurf.
// Die normale Schraffur und die Fassadenschatten folgen nach dem Glas.
export const zimmereinblick=`
vec3 einblick(vec3 glas,vec2 uv,float seed,float profil,float d){
 vec3 n=normalize(norm),blick=normalize(world-cameraPosition);
 float front=abs(dot(n,blick));
 if(front<.12||abs(n.y)>.14)return glas;
 // Die positive Fensterachse folgt wie in facade() der Wand nach rechts.
 vec2 richtung=vec2(dot(blick.xz,vec2(n.z,-n.x)),blick.y)/front;
 if(dot(n,blick)>0.)richtung.x=-richtung.x;
 vec2 mass=profil>2.5?vec2(1.79,1.49):vec2(1.25,1.63);
 vec2 p=(uv-.5)*mass;
 vec2 rand=abs(p+.137*richtung)-.5*mass;
 float u=fract(seed*47.),v=fract(seed*113.);
 vec3 holz=mix(vec3(.26,.17,.115),vec3(.56,.43,.31),v);
 vec3 wand=mix(vec3(.76,.686,.573),vec3(.392,.536,.516),step(.61,u));
 vec2 ecke=vec2(1.54+.58*v,1.336)-sign(richtung)*(p+vec2(.432*(u-.5),.186));
 vec2 treffer=ecke/max(abs(richtung),vec2(.0001));
 float hinten=2.85+1.03*u;
 float t=min(min(treffer.x,treffer.y),hinten);
 vec2 ort=p+t*richtung;
 vec3 c=wand*(.94-.093*t);
 if(t==treffer.y){
   c=richtung.y>0.?vec3(.59,.547,.46):holz*.65;
   if(profil<.5&&richtung.y>0.&&fract(t*1.36)<.116)c=holz*.65;
 }else{
   if(t==treffer.x)c*=.73;
   if(ort.y< -1.39)c=holz;
   // Wechselweise Bücherregal, Täfer oder gerahmter Landschaftsdruck.
   vec2 q=vec2(t==treffer.x?t-hinten*.54:ort.x+.85*(v-.5),ort.y);
   if(u<.35&&abs(q.x)<.81&&q.y<.61){
     vec2 a=vec2(q.x*13.,(q.y-.61)*2.86);
     float b=hash(floor(a)+seed);
     c=holz;
     if(abs(q.x)<.762&&fract(a.y)<.91){
       c=vec3(.163,.133,.11);
       if(fract(a.y)<.51+.34*b&&fract(a.x)<.87){
         c=mix(vec3(.61,.268,.151),vec3(.235,.474,.45),b);
         if(b>.77||abs(fract(a.y)-.18)<.024)c=vec3(.775,.707,.529);
       }
     }
   }else if(u>.75&&q.y< -.13)c=holz*(.82+.18*step(.051,fract(q.x*7.)));
   else if(abs(q.x)<.49&&abs(q.y-.25)<.34){
     vec2 bild=abs(q-vec2(0.,.25));
     c=holz*.67;
     if(bild.x<.452&&bild.y<.303)c=vec3(.791,.744,.628);
     if(bild.x<.387&&bild.y<.236)c=q.y<.36-.44*abs(q.x+.106)?vec3(.173,.314,.255):vec3(.44,.581,.65);
   }
 }
 // Beleuchtung an einer Schnur, je nach Wohnung in anderer Höhe.
 float a=1.22+.638*u;
 if(v>.39&&t>a){
   vec2 l=p+a*richtung-vec2((v-.69)*1.62,.38+.225*u);
   if(abs(l.x)<.01&&l.y>.06)c=vec3(.122);
   if(abs(l.x)<.19-.39*l.y&&abs(l.y)<.102)
     c=l.y<-.06?vec3(1.,.86,.51):mix(vec3(.76,.415,.205),vec3(.92,.807,.539),u);
 }
 // Topf und Blätter stehen dicht am Glas und bewegen sich beim
 // Vorbeigehen nur wenig gegenüber den weiter entfernten Möbeln.
 if(u>.485&&v<.72){
   vec2 b=p+.231*richtung+vec2((u>.753?1.:-1.)*(.153+.247*v),mass.y*.5);
   if(abs(b.x)<.142&&b.y<.54){
     vec2 blatt=vec2(abs(b.x)-.079,b.y-.308-.52*abs(b.x));
     if(dot(blatt,blatt)<.0058||length((b-vec2(0.,.361))*vec2(1.,.34))<.057)
       c=vec3(.224,.383,.153);
     if(abs(b.x)<.08+.163*b.y&&b.y<.207)
       c=b.y>.167?vec3(.793,.502,.314):vec3(.615,.28,.159);
   }
 }
 if(max(rand.x,rand.y)>.0)c=mix(holz,vec3(.198,.199,.18),.66);
 float anteil=(1.-smoothstep(21.,53.,d))*.855*smoothstep(.12,.88,front);
 return mix(glas,c,anteil);
}
`
