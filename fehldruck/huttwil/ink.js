// Dieselbe Schraffur, derselbe Stempelatlas und dieselben sRGB-Farben wie im Druckhaus.
// Für die gemessenen Dreiecke gibt es zusätzlich lokale Fassadenkoordinaten.
import {durchgang,portal} from './innenlicht.js'
import {gebrauch} from './gebrauch.js'
import {materialtinte} from './baustoffe.js'
import {zimmereinblick} from './zimmereinblick.js'
import {lichtwerte,tageslicht,himmelskuppel,uhrwerk} from './atmosphaere.js'
import {lichtnetz,nachtlicht} from './nachtlicht.js'
import {niederdruck} from './niederschlag.js'
import {windGLSL,windWelt,windFarbe,windBogen} from './wind.js'
import {waterInk} from './water.js'
import {druckbogen,raster} from '../druckbogen.js'
const T=globalThis.THREE
const vertex=`
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
#ifdef FUHRPARK
 attribute vec4 lack;
#endif
#ifdef WALD
 attribute vec4 laub;
#endif
#ifdef BAU
 attribute float ueberBoden;
 varying float mauerhoehe;
 attribute vec4 pigment;
 attribute vec4 panel;
 attribute vec2 treatment;
#else
 uniform vec4 tint;
#endif
${windGLSL}
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 norm=mat3(modelMatrix)*normal;
 rim=vec2(.5);
 #ifdef BAU
   mauerhoehe=ueberBoden;
   dye=pigment;
   printUV=panel;
   rim=treatment;
 #elif defined(FUHRPARK)
   dye=vec4(lack.rgb,floor(lack.a*255.+.5));
   printUV=vec4(0.);
 #elif defined(WALD)
   dye=vec4(laub.rgb,floor(laub.a*255.+.5));
   printUV=vec4(0.);
 #else
   dye=tint;
   printUV=vec4(0.);
 #endif
 ${windWelt}
 world=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`
const fragment=`
uniform sampler2D sheet;
uniform sampler2D buildingsDepth;
uniform mat4 shadowView;
uniform float sunBias;
uniform float waterTime;
#ifdef BAU
 uniform sampler2D windowLimits;
 uniform float windowRows;
#endif
varying vec3 world,norm;
varying vec4 dye,printUV;
varying vec2 rim;
${raster}
${lichtwerte}
${nachtlicht}
${niederdruck}
${durchgang}
float shadow(vec3 n) {
 vec3 t=(shadowView*vec4(world+n*(sunBias*230.),1.)).xyz*.5+.5;
 vec2 bounds=abs(t.xy-.5);
 if(max(bounds.x,bounds.y)>.499)return 0.;
 float v=0.;
 float bias=sunBias*(.5+.68*(1.-max(dot(n,sonnenstrahl),0.)));
 for(int x=0;x<2;x++)for(int y=0;y<2;y++){
  vec2 d=vec2(float(x)-.5,float(y)-.5)*sunBias;
  v+=step(texture2D(buildingsDepth,t.xy+d).r+bias,t.z);
 }
 return v*.25*(1.-smoothstep(.4,.499,max(bounds.x,bounds.y)));
}
${zimmereinblick}
// Die lokale Fensterkoordinate läuft von 0 bis 1. Rahmenform,
// Querstreben und Stoff gehören zum Raum und wechseln nie mit der Kamera.
vec3 pane(vec3 c,vec2 uv,float seed,float profile,float d,bool wohnung,bool pfosten){
 float mood=fract(seed*31.73);
 float trim=fract(seed*13.21);
 if(pfosten)mood=.239+.623*mood;
 if(wohnung&&d<53.&&mood<.87)c=einblick(c,uv,seed,profile,d);
 vec2 edge=min(uv,1.-uv);
 vec3 paint=mix(vec3(.902,.876,.793),vec3(.331,.235,.176),step(.794,trim));
 if(profile>2.5)paint=vec3(.75,.76,.715);
 vec3 textile=mix(vec3(.84,.762,.59),vec3(.64,.735,.71),step(.41,trim));
 if(mood<.22||mood>.87){
   float blind=mood>.87?.75+.22*trim:.13+trim*.37;
   if(uv.y>1.-blind){
     c=mix(textile,vec3(.429,.39,.32),.23);
     c*=.78+.14*step(.48,fract(uv.y*39.))+.078*rule(uv.y*39.,.135);
     if(uv.y<1.018-blind)c*=.47;
   }
 }else if(mood<.7){
   float drape=.061+.184*trim+.087*abs(uv.y-.46);
   if(edge.x<drape||mood<.34&&uv.y<.37){
     float pleat=.88+.084*sin(uv.x*81.+uv.y*3.4);
     c=mix(c,textile*pleat,.69);
   }
 }else if(mood<.778)c=mix(c,vec3(.94,.752,.45),.58);
 c+=.047*rule((uv.x-uv.y*.33)*.93+.25,.054);
 float bar=profile>2.5?.31:.5;
 if(profile>1.5&&profile<2.5)bar=trim>.43?.41:.62;
 if(!pfosten&&(profile>2.5&&abs(uv.x-.69)<.014||abs(uv.x-bar)<.018||
    (profile<1.5&&abs(uv.y-.693)<.014)||
    (profile<.5&&abs(uv.y-.344)<.012)))c=paint;
 if(edge.x<.033||edge.y<.021)c=paint*.91;
 raumglanz(uv,seed,profile,d,wohnung,pfosten);
 return c;
}

// Anbauten und Gewerbehallen mit Sektionaltoren, Oberlicht und
// senkrechter Verkleidung. Die Traufe bestimmt die Torhöhe.
vec3 workshop(vec3 wall,vec2 p,vec2 dim,float seed){
 float col=floor(p.x/dim.x);
 float x=abs(fract(p.x/dim.x)-.5);
 float bay=hash(vec2(col,seed));
 vec3 c=wall*(.92+.047*rule(p.x*4.5,.042));
 if(x>.466)c*=.81;
 if(p.y<.32)c*=.71;
 if(p.y<dim.y*.792&&x<.398&&bay<.77&&dim.x>2.6){
   vec3 door=mix(vec3(.35,.423,.399),vec3(.50,.338,.254),step(.55,seed));
   c=door*(.91+.09*bay);
   c*=1.-.41*rule(p.y*2.55,.022);
   if(p.y>.52*dim.y&&p.y<.52*dim.y+.31&&x<.355){
     c=vec3(.155,.226,.27)+.061*bay;
     if(fract(x*dim.x*1.51)<.051)c=wall;
   }
   if(x>.371||p.y>dim.y*.792-.13||p.y<.05)c=vec3(.178,.163,.145);
 }else if(p.y>.45){
   float y=abs(fract(p.y/dim.y)-.61);
   if(y<.153&&x<.368)c=vec3(.13,.165,.179);
   if(y<.128&&x<.346)c=mix(vec3(.194,.286,.321),wall*.86,rule(p.x*1.16,.038));
 }
 return c;
}

${waterInk}
${materialtinte}
${gebrauch}
vec3 haus(vec3 base,vec4 f,float d){
 vec2 p=f.xy;
 vec3 farbe=base*(.985+.024*hash(floor(p*9.)));
 // Die drei Eckpunkte tragen denselben ganzzahligen Fassadencode.
 // Interpolationsfehler würden sonst je Pixel andere Läden und Vorhänge wählen.
 float daten=floor(rim.x+.5);
 float art=floor(daten/8192.);
 float code=mod(daten,8192.)/1024.;
 float profile=floor(code),id=fract(code);
 float sockel=1.-smoothstep(.31,.43,p.y);
 farbe=art<.5?mix(farbe,farbe*.69,sockel):mauer(farbe,p,art,d);
 #ifdef BAU
   farbe=putzspur(farbe,p,mauerhoehe,art,id,normalize(norm),d);
 #endif
 if(f.z<.1||f.w<.01||d>215.)return farbe;
 vec2 grid=vec2(f.z,f.w);
 vec2 index=floor(p/grid);
 float span=1.;
 #ifdef BAU
   float idCell=floor(rim.y+.5)+index.x;
   vec2 lookup=(vec2(mod(idCell,512.),floor(idCell/512.))+.5)/vec2(512.,windowRows);
   vec2 limits=floor(texture2D(windowLimits,lookup).rg*255.+.5);
   span=limits.g;
   if(index.y<0.||index.x< -1.||index.x>span+1.||index.y>=limits.r)return farbe;
 #endif
 // Bei Nebengebäuden übernimmt das räumliche Modell das Tor nur
 // auf der befahrbaren Seite. Die Rückseite erhält hohe Lichtbänder.
 if(profile>3.5&&art>.5){
   vec2 teil=fract(p/grid);
   if(p.y<1.17||abs(teil.y-.678)>.098||abs(teil.x-.5)>.307)return farbe;
   vec3 glas=vec3(.219,.31,.348)*(.87+.27*hash(index+id));
   float rand=max(step(.082,abs(teil.y-.678)),step(.292,abs(teil.x-.5)));
   return mix(mix(glas,farbe*.42,max(rand,rule(teil.x*5.,.026))),farbe,smoothstep(80.,152.,d));
 }
 if(profile>3.5)return mix(workshop(farbe,p,grid,id),farbe,smoothstep(118.,215.,d));
 if(art<.5&&profile>1.5&&profile<2.5&&p.y>f.w){
   farbe=mix(farbe,vec3(.43,.272,.173),.53+.21*id);
   farbe*=1.-.23*rule(p.x*5.7,.034);
 }
 if(p.y<.42)return farbe;
 float row=index.y;
 float col=index.x;

 float room=hash(vec2(col+id*93.,row+id*55.));
 float axis=hash(vec2(col+7.,id*32.));
 bool stair=span>=5.&&mod(col+floor(id*5.),6.)==2.;
 bool small=stair||(span>=4.&&axis<.19);
 bool broad=(profile>2.5||art==4.||art==5.)&&!small;
 if(row<.5&&axis>.85&&span>4.)return farbe;
 vec2 delta=(fract(p/grid)-.5)*grid;
 float w=min(f.z*.32,small?.383:broad?.803:profile>1.5?.56:.603);
 float h=min(f.w*.285,small?.61:broad?.736:.886);
 if(small)delta.y-=.19;
 vec2 e=abs(delta);
 vec3 c=farbe;
 vec3 shutter=mix(vec3(.121,.27,.238),vec3(.398,.196,.142),step(.4,id));
 if(id>.74)shutter=vec3(.184,.257,.336);
 if(e.x<w+.114&&e.y<h+.104)c=mix(farbe*.68,vec3(.726,.674,.564),id);
 if(e.x<w+.044&&e.y<h+.042)c=vec3(.121,.104,.093);
 if(e.x<w-.026&&e.y<h-.032){
    vec2 uv=delta/(2.*vec2(w-.026,h-.032))+.5;
    vec3 glass=mix(vec3(.114,.157,.183),vec3(.307,.397,.441),room);
    c=pane(glass,uv,room,profile,d,!small&&art<5.5,false);
    if(stair)c=mix(c,vec3(.538,.619,.606),.33);
    if(!small&&!broad&&room<.119){
      float side=step(.049,room);
      if(abs(uv.x-side)<.52){fensterlicht=vec3(0.);c=shutter*(.81+.19*step(.5,fract(p.y*20.)));}
    }
 }else if(!broad&&!small&&e.x>w+.075&&e.x<min(f.z*.467,w+.524)&&e.y<h&&f.z>2.22){
    bool open=room>=.119||(delta.x>0.&&room<.049)||(delta.x<0.&&room>=.049);
    if(open)c=shutter*(.86+.14*step(.52,fract(p.y*14.)));
 }
 if(e.x<w+.135&&abs(delta.y+h+.137)<.048)c=vec3(.68,.62,.537);
 return mix(c,farbe,smoothstep(114.,211.,d));
}
void main(){
 vec3 c=dye.rgb; float mode=floor(dye.a+.5);
 if(ausgespart(world))discard;
 // Oberflaechen
 vec3 n=normalize(norm);
 if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n);
 float d=distance(cameraPosition,world);
 vec2 uv=a.y>.69?world.xz:(a.x>.72?world.zy:world.xy);
 float fade=1.-smoothstep(20.,66.,d);
 float grain=hash(floor(uv*115.));
 float alpha=1.;
 bool zifferblatt=mode==76.;
 if(zifferblatt)mode=1.;
 float key=dot(n,sonnenstrahl);
 float light=key<-.49?.54:key<-.1?.68:key<.3?.81:key<.62?.94:1.;
 if(mode==1.){
   vec4 ink=texture2D(sheet,printUV.xy);
   if(ink.a<.43) discard;
   c=ink.rgb;
 }else if(mode>=44.&&mode<=46.){
   c=waterColour(world.xz,normalize(cameraPosition-world),c,mode,d);
   light=1.;
 }else if(mode==54.||mode==55.
   #ifdef FUHRPARK
   ||mode>=64.
   #endif
 ){
   // Eine harte Lichtkante auf gefalztem Blech und die Spiegelung
   // der Umgebung in den Scheiben. Schraffur und Schatten wie am Haus.
   vec3 v=normalize(world-cameraPosition);
   vec3 r=reflect(v,n);
   float horizon=smoothstep(-.03,.115,r.y+.053*sin(r.x*9.+r.z*6.));
   float band=1.-smoothstep(.015,.076,abs(r.y-.16-.052*r.z));
   float edge=pow(1.-abs(dot(v,n)),3.);
   if(mode==55.){
     c=mix(c*.69,vec3(.56,.68,.725),.62*horizon)+.115*band;
     alpha=.49+.29*edge+.15*band;
   }else{
     c=c*(.9+.115*horizon)+vec3(.073,.086,.09)*(horizon*.63+band+edge);
     #ifdef FUHRPARK
     // Matter Strassenstaub am Schweller, nach oben läuft er am Lack aus.
     if(mode>=64.&&fade>0.){
       float tief=clamp((dye.a-64.)/159.,0.,1.);
       float flocken=belag(uv*vec2(8.,15.))+.48*hash(floor(uv*68.));
       float staub=smoothstep(.22,.79,tief*flocken)*fade;
       c=mix(c,vec3(.42,.365,.283)+.105*(grain-.5),staub*.56);
     }
     #endif
   }
 }else if(mode==4.){
   c*=.93+.10*grain*fade+.08*belag(world.xz*vec2(.44,2.6));
   c+=.026*hash(floor(uv*1.9))*fade;
 }else if(mode==5.||mode==3.){
   vec2 q=world.xz*(mode==3.?vec2(2.5,4.):vec2(.78,.78));
   if(mode==3.)q.x+=.5*mod(floor(q.y),2.);
   c*=.92+.08*hash(floor(q))*fade;
   c*=1.-.145*max(rule(q.x,.009),rule(q.y,.009));
 }else if(mode==6.||mode==57.){
   c*=1.-.31*rule(uv.y*5.,.025);
   if(mode==57.&&max(c.r,max(c.g,c.b))<.34)c=gusseisen(c,uv,d,grain);
 }else if(mode==78.){
   c=gusseisen(c,uv,d,grain);
 }else if(mode==79.){
   c=steinspur(c,uv,n,d,grain);
 }else if(mode==8.){
   // Scheiben sind geschlossene Körper. Die zweite Grenzfläche soll
   // dieselbe Auslage nicht ein zweites Mal abdunkeln.
   if(!gl_FrontFacing)discard;
   float glare=rule((uv.x-.3*uv.y)*.5,.056);
   alpha=.17+.15*glare+.15*pow(1.-abs(dot(normalize(world-cameraPosition),n)),2.);
   c+=.17*glare;
 }else if(mode==19.){
   #ifdef WALD
   // Senkrechte Rindenfurchen. Nur die helle Birke trägt quer
   // versetzte dunkle Narben. Im Abstand verblasst der feine Druck.
   vec2 r=uv;
   r.x+=.028*sin(r.y*2.7)+.013*sin(r.y*6.1);
   float bark=hash(floor(r*vec2(17.,1.36)));
   float crack=hash(floor(r*vec2(41.,3.4)));
   float scar=hash(floor((uv+vec2(0.,.009*sin(uv.x*13.)))*vec2(7.1,29.)));
   float birch=step(.648,c.r);
   c*=1.+fade*((.265-.16*birch)*(bark-.5)+.14*(crack-.5)
      -.218*step(.86,crack)*(1.-birch)-.574*step(.87,scar)*birch);
   #else
   c*=.91+.12*hash(floor(uv*vec2(.14,7.)))*fade;
   c*=1.-.47*rule(uv.y*7.,.027);
   #endif
 }else if(mode==38.){
   // Frisch gemähter Rasen. Zwei gedämpfte Grüntöne zwischen den Bahnen.
   vec2 q=world.xz;
   float strip=dot(q,vec2(.798,.301))+.14*belag(q*.34);
   c*=.86+.12*belag(q*.089)+.055*belag(q*1.2)+.052*smoothstep(-.17,.17,sin(strip*3.14));
   c*=1.+.15*(grain-.5)*fade-.058*rule((q.x+.37*q.y)*12.,.073)*fade;
 }else if(mode==39.||mode==40.){
   // Versetzte Gartenplatten bzw. kleinteiliges Pflaster für die Vorplätze.
   vec2 q=world.xz*(mode==39.?vec2(2.22,2.86):vec2(3.8,6.1));
   q.x+=.5*mod(floor(q.y),2.);
   c*=.94+(.104*hash(floor(q))+.063*(grain-.5))*fade;
   c*=1.-.185*max(rule(q.x,.016),rule(q.y,.02))*fade;
 }else if(mode==42.){
   vec2 q=world.xz;
   float strip=q.x<363.?dot(q,vec2(.988,-.156)):dot(q,vec2(.886,.463));
   c*=.94+.067*belag(q*.28)+.073*smoothstep(-.14,.14,sin(strip*.709))+.156*(grain-.5)*fade;
 }else if(mode==43.){
   c*=.95+.07*belag(world.xz*.66)+.135*(grain-.5)*fade;
 }else if(mode==47.){
   // Feine Zuschläge, abgeriebene Bindeschicht und dunklere Reparaturstellen.
   vec2 q=world.xz;
   float chips=hash(floor(q*vec2(27.,29.)));
   float patina=belag(q*.18)+.43*belag(q*2.3);
   c*=.91+.127*patina+(.24*(chips-.5)+.139*(grain-.5))*fade;
   c*=1.-.089*smoothstep(.866,1.09,patina);
 }else if(mode==49.){
   // Unregelmässige Sandkörner, feine Spuren und eingewalzte Steinchen.
   vec2 q=world.xz;
   float humus=belag(q*.67)+.57*belag(q*3.1);
   vec2 p=mat2(.8,.6,-.6,.8)*q*vec2(12.,15.);
   vec2 id=floor(p);
   float chip=hash(id);
   vec2 centre=.27+.46*vec2(hash(id+37.),hash(id-22.));
   float grit=1.-smoothstep(.12,.28,length(fract(p)-centre));
   c*=.857+.18*humus+(.19*(grain-.5)+.15*(hash(floor(q*39.))-.5))*fade;
   c+=vec3(.28,.29,.275)*(chip-.41)*grit*fade*(1.-smoothstep(4.,16.,d));
 }else if(mode==52.||mode==53.){
   vec2 p=world.xz+vec2(326.,258.9);
   vec2 q=mat2(.999712,-.024,.024,.999712)*p;
   float stripe=.5+.5*cos(2.005*(q.y-.21));
   if(mode==52.){
     vec2 face=a.y>.7?q:vec2(a.x>.7?q.y:q.x,world.y+5.935);
     vec2 form=face/vec2(2.69,1.197);
     c*=.94+.11*belag(face*.82)+.09*(grain-.5)*fade;
     c*=1.-.139*max(rule(form.x,.0023),rule(form.y,.0042));
     float tie=length((fract(form*vec2(3.,2.))-.5)*vec2(.897,.598));
     c*=1.-.294*(1.-smoothstep(.009,.026,tie))*fade;
   }else{
     vec2 f=q/vec2(.628,.467);
     c*=.94+.095*hash(floor(f))+.13*(grain-.5)*fade;
     c*=1.-.22*max(rule(f.x,.0053),rule(f.y,.0075));
   }
   if(abs(q.x)<3.23&&q.y> -1.46&&q.y<17.47&&world.y< -3.12){
     float beam=1.-smoothstep(.0,1.45,abs(abs(q.x-.15)-1.625));
     float edge=smoothstep(2.,2.69,abs(q.x-.15))*(1.-smoothstep(-5.94,-5.26,world.y));
     light=.83+.107*stripe+.12*beam-.229*edge;
   }
 }else if(mode==50.||mode==51.){
   // Ortbeton und Boden im Einschnitt. Das Lichtband an der Decke
   // folgt der lokalen Längsachse der PU Ost.
   vec2 p=world.xz+vec2(183.09,261.615);
   vec2 q=mat2(.999724,-.0235,.0235,.999724)*p;
   float stain=belag(uv*1.12);
   c*=.91+.158*stain+(.162*(grain-.5)+.064*(hash(floor(uv*24.))-.5))*fade;
   if(mode==50.&&a.y<.2){
     vec2 form=vec2(a.x>.74?q.y:q.x,world.y);
     vec2 field=form/vec2(2.36,1.18);
     c*=1.-.108*max(rule(field.x,.0037),rule(field.y,.0047));
     c*=.975+.048*hash(floor(field));
     float tie=length((fract(field*2.)-.5)*vec2(1.18,.59));
     c*=1.-.32*(1.-smoothstep(.011,.028,tie))*fade;
   }
   if(abs(q.x)<2.28&&q.y>0.&&q.y<18.46&&world.y< -3.49){
     float w=smoothstep(0.,2.4,min(q.y,18.46-q.y));
     float band=.5+.5*cos((q.y-1.57)*2.04891);
     float wall=smoothstep(1.42,2.24,abs(q.x));
     float pool=(1.-wall)*(.13+.11*band)+wall*(.19*band+.16*smoothstep(-6.8,-4.2,world.y));
     float ground=-7.83+.07076*(q.y+1.385);
     float contact=wall*(1.-smoothstep(.0,.54,world.y-ground));
     if(mode==51.)contact=smoothstep(1.77,2.24,abs(q.x));
     light=mix(light,.784+pool-.22*contact,w);
   }
 }else if(mode==41.){
   float stones=hash(floor(world.xz*vec2(19.,24.)));
   c*=.97+.068*belag(world.xz*.8)+.24*(stones-.5)*fade;
 }else if(mode==23.){
   vec2 q=world.xz;
   c*=.89+.16*belag(q*.054)+.075*belag(q*.58)+.086*(grain-.5)*fade;
   c*=1.-.17*rule((uv.x-.64*uv.y)*6.1,.08)*fade;
 }else if(mode==30.){
   c=haus(c,printUV,d);
 }else if(mode==31.){
   // Waagerechte Ziegelreihen laufen in Richtung der örtlichen Traufe.
   vec2 q=a.y>.995?world.xz:vec2(dot(world.xz,normalize(vec2(n.z,-n.x))),world.y/max(.38,length(n.xz)));
   q*=vec2(4.25,3.84);
   q.x+=.5*mod(floor(q.y),2.);
   c*=.93+.1*hash(floor(q))*fade;
   c=ziegelspur(c,world,n,d);
   if(a.y<.995)c*=1.-.37*max(rule(q.x,.035),rule(q.y,.055));
 }else if(mode==33.){
   // Gerundete Biberschwanzziegel am Bahnhof, vom Sockel bis zur Traufe.
   float lateral=dot(world.xz,normalize(vec2(n.z,-n.x)+vec2(.00001)));
   vec2 q=vec2(lateral*5.3,world.y*6.55/max(.37,length(n.xz)));
   q.x+=.5*mod(floor(q.y),2.);
   float edge=abs(fract(q.x)-.5);
   float scallop=.247*(1.-sqrt(max(0.,1.-edge*edge*4.)));
   c*=.91+.16*hash(floor(q))*fade;
   c*=1.-.44*max(rule(q.y-scallop,.031),rule(q.x,.018));
   c+=.048*rule(q.y-scallop-.097,.034);
 }else if(mode==34.||mode==36.){
   vec3 r=reflect(normalize(world-cameraPosition),n);
   float horizon=.25+.15*sin(7.*r.x+4.*r.z);
   c=mix(c*.58,c*1.14+vec3(.116,.138,.147),smoothstep(-.36,horizon,r.y));
   c+=.093*step(.815,fract(.94*(rim.x-rim.y*.32)+.3*r.x+.14));
   vec2 edge=min(rim,1.-rim);
   if(mode==36.){
     float code=floor(fract(dye.a)*32768.+.5);
     float slot=floor(code*.25),flags=mod(code,4.);
     c=pane(c,rim,mod(slot,1024.)/1024.,floor(slot/1024.),d,mod(flags,2.)>.5,flags>2.5);
   }else c*=.64+.36*smoothstep(.005,.04,min(edge.x,edge.y));
 }else if(mode==35.){
   vec2 edge=min(rim,1.-rim);
   if(edge.x>.15&&edge.y>.065&&abs(rim.y-.48)>.027){
     c*=1.-.5*rule(rim.y*23.,.055);
     c*=.84+.22*fract(rim.y*23.);
   }else c*=1.13;
 }else if(mode==37.){
   c=steinspur(c,uv,n,d,grain);
   vec2 q=uv*vec2(.83,1.69);
   q.x+=.5*mod(floor(q.y),2.);
   c*=.925+.084*hash(floor(q))+.075*(grain-.5)*fade;
   c*=1.-.195*max(rule(q.x,.004),rule(q.y,.009));
 }else if(mode==32.){
   #ifdef WALD
   // Kleine versetzte Blattspitzen auf den gedruckten Farbflächen.
   // Die grossen Schattengruppen bleiben auch aus der Ferne lesbar.
   vec2 q=uv*vec2(7.2,10.);
   q.x+=.43*floor(q.y);
   float s=hash(floor(q));
   vec2 p=fract(q)-.5;
   p.y+=(s-.5)*p.x*1.18;
   float leaf=1.-smoothstep(.24,.44,abs(p.y)+abs(p.x)*.92);
   c*=1.+fade*(.175*(hash(floor(uv*2.28))-.5)+.13*(s-.5)+leaf*(.29*s-.16));
   c+=vec3(.129,.135,.042)*leaf*step(.786,s)*fade;
   #else
   // Unterschiedlich grosse Blattgruppen mit kleinen hellen Blattkanten.
   float leaves=hash(floor(uv*vec2(9.,13.))+floor(world.y*4.));
   c*=.974+(.14*(hash(floor(uv*1.6))-.5)+.097*(leaves-.5))*fade;
   c+=vec3(.059,.061,.016)*step(.93,leaves)*fade;
   #endif
 }
 #ifdef MARKIERUNG
   c=farbabrieb(c,world.xz,d);
 #endif
 c=witterung(c,world,n,mode,d);
 if(mode==12.||mode==1.)light=1.;
 else{
   if(mode<50.||mode>53.)light=mix(.89,light,.27+.73*daemmerung.z);
   if(daemmerung.z>.001&&d<161.&&key>.12&&mode!=51.&&mode!=53.)light*=1.-.28*shadow(n)*daemmerung.z;
   float hatch=clamp((1.08-light)*1.8,0.,1.)*fade;
   if(a.y>.87)hatch*=.64;
   c*=1.-.42*hatch*rule((uv.x+uv.y)*12.5,.089)-.27*hatch*hatch*rule((uv.x-uv.y)*15.3,.045);
   c+=vec3(.029)*(grain-.47)*fade;
   if(mode<8.||mode==19.||mode==17.){
    vec2 edge=min(rim,1.-rim)/max(vec2(.000001),fwidth(rim));
    c*=.45+.55*smoothstep(.0,1.1,min(edge.x,edge.y));
   }
 }
 float nebel=luftlage.y;
 float weite=d*(1.+2.12*nebel+7.6*nebel*nebel*nebel);
 float fog=.4*smoothstep(45.,485.,weite)+.6*smoothstep(300.,1190.,weite);
 vec3 druck=c*light*tagton;
 // Perron- und Turmuhr haben beleuchtete Ziffern. Farbaufdrucke
 // verwenden am Tag dieselbe Tinte wie Lampen, strahlen aber nie.
 float art=mode;
 #ifdef MARKIERUNG
   art=77.;
 #endif
 druck+=kunstlicht(c,art,n,d,luftlage.z);
 if(zifferblatt||(mode>=72.&&mode<=75.))druck=mix(druck,c*.9,daemmerung.x*.94);
 gl_FragColor=vec4(mix(druck,luftfarbe,fog),alpha);
}
`

// Die schlanken Schäfte tragen die Lampenköpfe auch auf kleinen
// Bildschirmen. Nur die Druckbreite in der Fernsicht verändert sich.
// Nahaufnahme, Kollisionsradius und das Tiefenbild der Sonne verwenden
// den tatsächlichen Durchmesser. Andere Druckbögen bleiben unbeeinflusst.
const mastkontur={
 deklaration:'uniform float bildhoehe; uniform vec3 zeiger;'+windGLSL,
 faerbung:windFarbe,
 projektion:`
  ${windBogen}
  ${uhrwerk}
  if(pigment.a==57.){
    float tiefe=max(0.,-(viewMatrix*p).z);
    float breite=length(m[0].xyz);
    float strich=min(.86,2.36*tiefe/(projectionMatrix[1][1]*max(bildhoehe,1.)));
    p.xyz+=(m[0].xyz*position.x+m[2].xyz*position.z)*max(0.,strich/breite-1.);
  }`
}

export function printWorld(renderer,scene,detail,fall){
 const licht=tageslicht(T),lichter=lichtnetz(T)
 himmelskuppel(T,scene,licht.uniforms)
 const small=matchMedia('(max-width: 850px)').matches
 const n=small?1024:1536
 const shadow=new T.WebGLRenderTarget(n,n)
 shadow.depthTexture=new T.DepthTexture(n,n)
 const matrix=new T.Matrix4()
 const sun=new T.OrthographicCamera(-116,116,116,-116,2,710)
 sun.layers.set(2) // Nur Häuser, Bäume und Ausstattung werfen Schatten.
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 const shared={...portal(T),...licht.uniforms,...lichter.uniforms,...fall.uniforms,
   luftzug:{value:new T.Vector2()},waterTime:{value:0},buildingsDepth:{value:shadow.depthTexture},shadowView:{value:matrix},sunBias:{value:1/n}}
 const kit=druckbogen(detail,()=>fragment,[],{...shared,bildhoehe:{value:1}},mastkontur)
 lichter.erfasse(kit)
 const materials=new Map()
 function material(hex,style=0){
   const k=hex+'.'+style
   if(!materials.has(k)){
     const tint=new T.Vector4(((hex>>16)&255)/255,((hex>>8)&255)/255,(hex&255)/255,style)
     const uniforms={...shared,tint:{value:tint},sheet:{value:null}}
     materials.set(k,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,
       side:T.DoubleSide,transparent:style===55,depthWrite:style!==55,defines:style===54||style===55?{FUHRPARK:1}:style===30?{BAU:1}:style===48?{WALD:1}:style===12?{MARKIERUNG:1}:{}}))
   }
   return materials.get(k)
 }
 // Ein Schattenpass für die Häuser und Bäume der unmittelbaren Umgebung.
 // Auf gleicher Position bleibt das Tiefenbild beim Umschauen erhalten.
 let cx=Infinity,cz=Infinity,az=Infinity,h=Infinity
 function shade(x,y,z,s,station,ctx){
   kit.uniforms.bildhoehe.value=renderer.domElement.height
   licht.setze(s)
   lichter.update(x,z,s.stunde,s.nacht)
   shared.luftzug.value.set(s.bildzeit,s.ruhig?0:s.wind)
   shared.waterTime.value=s.bildzeit
   // Auch im Stand folgt die Schattenkarte dem wechselnden Sonnenstand.
   // Der Shader liest diesen lokalen Schatten nur bis 161 m Kameradistanz.
   // Im hohen Orbit entfällt der zweite Weltdurchlauf für jeden Schwenk.
   if(s.direkt<.001||station&&(ctx?.camera.position.y??station.optik.y)-y>240)return
   const winkel=Math.atan2(s.ost,s.sued)
   if(Math.hypot(cx-x,cz-z)<32&&Math.abs(az-winkel)<.008&&Math.abs(h-s.hoch)<.004)return
   cx=x;cz=z;az=winkel;h=s.hoch
   sun.position.set(x+s.ost*320,y+Math.max(.055,h)*320,z+s.sued*320)
   sun.lookAt(x,y,z)
   sun.updateMatrixWorld()
   matrix.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
   const before=renderer.getRenderTarget(),original=scene.overrideMaterial
   try{
     scene.overrideMaterial=depth
     renderer.setRenderTarget(shadow)
     renderer.render(scene,sun)
     shared.buildingsDepth.value=shadow.depthTexture
   }finally{
     renderer.setRenderTarget(before)
     scene.overrideMaterial=original
   }
 }
 // Nach einem wiederhergestellten WebGL-Kontext ist die Tiefentextur
 // leer, selbst wenn Kamera und Uhrzeit exakt gleich geblieben sind.
 shade.invalidate=()=>{
   cx=cz=az=h=Infinity
   // Im hohen Orbit findet der nächste Schattenpass erst bei der
   // Rückkehr statt. Bis dahin darf der Shader keine alte Karte lesen.
   shared.buildingsDepth.value=null
   matrix.makeScale(0,0,0).setPosition(2,2,2)
 }
 shade.dispose=()=>{
   shade.invalidate()
   shadow.dispose()
   depth.dispose()
 }
 return {kit,material,shade}
}
