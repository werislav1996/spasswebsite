// Lichtquellen aus den bereits modellierten Leuchtflächen. Auch Schaufenster,
// Vordächer und die tief liegenden Röhren der PU haben eine eigene Höhe.
// Farbe und Reichweite sind Gestaltungswerte in Metern, keine Lampenvermessung.
const zellen=96,breite=2,seite=zellen*breite,spalten=512
const strasse=0,laden=1,haus=2,bahn=3,weg=4

function kennung(form,w,h,t,c){
 if(c===0xffe8b2||c===0xffe5a7||c===0xffe0a1||c===0xfff2c1)return [laden,4.1,true]
 if(c===0xf6e4ba)return [haus,3.55,true]
 if(c===0xf4dda7||c===0xffdf9e||c===0xf1d676)return [weg,1.72,true]
 // Fahrzeugscheinwerfer, Velolampen, Displays und kleine Signale werfen
 // keinen Lichtkegel auf den Boden. Die Signalfarbe selbst bleibt sichtbar.
 if(c===0xece2b9||Math.max(w,h,t)<.166||h>.53||(c>>16)<199)return
 if(c===0xecead7||c===0xe0e6df)return [strasse,form==='cyl'?7.9:t>.5?12.78:10.82,c!==0xe0e6df]
 if(c===0xf5e7bf||h>.386)return [strasse,6.97,true]
 if(form==='cyl'&&w>=.4||h>.055&&t>.251&&w>.209)return [strasse,10.78,c!==0xfffdf3]
 if(form==='cyl')return [haus,4.44,true]
 return [bahn,Math.max(w,t)>1.95?5.82:4.99,false]
}

// In jeder 2-m-Zelle liegen nur die Leuchten, deren Reichweite sie berührt.
// Die ersten 96 Spalten enthalten die Verweise auf die jeweilige Liste.
// Bei dicht übereinanderliegenden Perrons und Unterführungen entfällt so
// das abrupte Abschneiden der weniger nahen Lampen an der Zellgrenze.
export function lichtnetz(T){
 const ecke=new T.Vector2(-1e5,-1e5)
 const daten=new Float32Array(spalten*zellen*4)
 const raster=Array.from({length:zellen*zellen},()=>[])
 const karte=new T.DataTexture(daten,spalten,zellen,T.RGBAFormat,T.FloatType)
 karte.minFilter=karte.magFilter=T.NearestFilter
 const nacht=new T.Vector4()
 const uniforms={lichtZellen:{value:karte},lichtUrsprung:{value:ecke},lichtUhr:{value:nacht}}
 const quellen=[]
 function erfasse(kit){
   for(const typ of ['box','cyl','ell']){
     const bauen=kit[typ]
     kit[typ]=function(x,y,z,w,h,t,c,m){
       if(m===12){
         const art=kennung(typ,w,h,t,c)
         if(art){
           const [gruppe,r,warm]=art,code=(warm?-1:1)*(32*gruppe+r)
           // Eine breite Lichtleiste bekommt mehrere räumlich getrennte
           // Punkte, in derselben Drehung wie ihre Schaufensterfront.
           const a=arguments[9]||0,n=gruppe===laden?Math.ceil(w/2.8):1
           for(let i=0;i<n;i++){
             const u=((i+.5)/n-.5)*w
             quellen.push({x:x+u*Math.cos(a),y,z:z-u*Math.sin(a),r,code,gruppe})
           }
         }
       }
       return bauen.apply(kit,arguments)
     }
   }
 }
 function verteile(q){
   const {x,z,r}=q
   const start=(a,b)=>Math.max(0,Math.floor((a-b-r)/breite))
   const ende=(a,b)=>Math.min(zellen,Math.ceil((a-b+r)/breite))
   const l=start(x,ecke.x),t=start(z,ecke.y),rechts=ende(x,ecke.x),unten=ende(z,ecke.y)
   for(let v=t;v<unten;v++)for(let u=l;u<rechts;u++){
     const dx=Math.max(0,Math.abs((u+.5)*breite+ecke.x-x)-breite/2)
     const dz=Math.max(0,Math.abs((v+.5)*breite+ecke.y-z)-breite/2)
     if(dx*dx+dz*dz<r*r)raster[v*zellen+u].push(q)
   }
 }
 function eintragen(){
   let spalte=zellen,zeile=0
   for(let i=0;i<raster.length;i++){
     const liste=raster[i],k=4*(Math.floor(i/zellen)*spalten+i%zellen)
     if(spalte+liste.length>spalten){zeile++;spalte=zellen}
     daten[k]=(spalte+.5)/spalten
     daten[k+1]=(zeile+.5)/zellen
     daten[k+2]=liste.length
     for(const q of liste){
       const o=4*(zeile*spalten+spalte++)
       daten[o]=q.x;daten[o+1]=q.y;daten[o+2]=q.z;daten[o+3]=q.code
     }
     liste.length=0
   }
   karte.needsUpdate=true
 }
 function update(x,z,stunde,dunkel){
   const an=(a,b)=>Math.min(1,Math.max(0,(stunde-a)/(b-a)))
   // Um Mitternacht werden die belegten Stuben nach und nach dunkel.
   // Nachts bleiben einige Auslagen an, der Bahnhof bleibt beleuchtet.
   const abend=an(17,19)-an(21,24),morgen=an(4.7,7)-an(8,10)
   nacht.set(dunkel,.133+.413*abend+.251*morgen,.61+.39*(an(5,7)-an(21,24)),.57+.43*(an(5.5,7)-an(22,24)))
   if(dunkel<=0)return
   const l=Math.round(x/16)*16-seite/2,t=Math.round(z/16)*16-seite/2
   if(l===ecke.x&&t===ecke.y)return
   ecke.set(l,t)
   for(const q of quellen){
     if(q.x<l-q.r||q.x>l+seite+q.r||q.z<t-q.r||q.z>t+seite+q.r)continue
     verteile(q)
   }
   eintragen()
 }
 return {uniforms,erfasse,update,quellen}
}

export const nachtlicht=`
 uniform sampler2D lichtZellen;
 uniform vec2 lichtUrsprung;
 uniform vec4 lichtUhr;
 vec3 fensterlicht=vec3(0.);
 // Dieselbe Wohnung behält bei einem Kameraschwenk ihre Farbe und ihren
 // Feierabend. Die Belegung hängt nur von Fensterkennung und Spieluhr ab.
 void raumglanz(vec2 uv,float seed,float profil,float d,bool wohnung,bool pfosten){
   if(lichtUhr.x<=0.||d>=206.)return;
   float wert=fract(seed*139.37+.27);
   float belegung=wohnung?lichtUhr.y:.139+.111*lichtUhr.z;
   float an=1.-smoothstep(belegung-.026,belegung+.026,wert);
   if(an<=0.)return;
   vec2 e=min(uv,1.-uv);
   if(e.x<.033||e.y<.021)return;
   float rand=fract(seed*13.21);
   float art=fract(seed*31.73);
   if(pfosten)art=.239+.623*art;
   if(!pfosten){
     float steg=profil>2.5?.31:profil>1.5?(rand>.43?.41:.62):.5;
     if(abs(uv.x-steg)<.018||(profil>2.5&&abs(uv.x-.69)<.014)||
        (profil<1.5&&abs(uv.y-.693)<.014)||(profil<.5&&abs(uv.y-.344)<.012))return;
   }
   if(art<.22||art>.87){
     float tiefe=art>.87?.75+.22*rand:.13+rand*.37;
     if(uv.y>1.-tiefe)an*=.107;
   }
   vec3 birne=mix(vec3(1.,.597,.259),vec3(1.,.858,.614),fract(seed*62.));
   if(rand>.894||!wohnung)birne=vec3(.732,.849,.88);
   float hof=length((uv-vec2(.21+.58*rand,.74))*vec2(1.,1.25));
   fensterlicht=birne*an*(.44+.41*(1.-smoothstep(.02,.81,hof)))*(1.-smoothstep(112.,206.,d));
 }

 vec3 kunstlicht(vec3 farbe,float modus,vec3 normalR,float distanz,float nass){
   float nacht=lichtUhr.x;
   if(nacht<=0.)return vec3(0.);
   // Das Zimmer bleibt in seinen eigenen Farben und Schraffuren lesbar.
   vec3 licht=fensterlicht*(.55+.56*farbe);
   if(modus==12.)licht+=farbe*.803;
   if(distanz>=87.)return licht*nacht;
   vec2 feld=floor((world.xz-lichtUrsprung)/${breite}.);
   vec3 liste=texture2D(lichtZellen,(feld+.5)/vec2(${spalten}.,${zellen}.)).xyz;
   vec3 einfall=vec3(0.),spiegel=vec3(0.);
   vec3 auge=cameraPosition-world;
   for(int i=0;i<int(liste.z);i++){
     vec4 quelle=texture2D(lichtZellen,liste.xy+vec2(float(i)/${spalten}.,0.));
     float typ=floor(abs(quelle.w)/32.),radius=abs(quelle.w)-32.*typ;
     vec3 s=quelle.xyz-world;
     float oben=typ==1.?1.37:typ==2.?.61:.345;
     // Ruhiger Anschnitt am Vordach. Kein Lichtstreifen auf dem Dach
     // der Unterführung oder auf einer anderen Etage über der Quelle.
     if(s.y< -oben||s.y>radius)continue;
     float d2=dot(s.xz,s.xz);
     float rand=1.-d2/(radius*radius);
     if(rand<=0.)continue;
     float e=rand*rand*smoothstep(-oben,.055,s.y)*(1.-smoothstep(.67,1.,s.y/radius));
     float richtung=max(0.,dot(normalR,s)*inversesqrt(dot(s,s)+.002));
     vec3 ton=quelle.w<0.?vec3(1.,.728,.409):vec3(.865,.927,.965);
     float staerke=typ==0.?.922:typ==1.?1.27*lichtUhr.z:typ==2.?.91*lichtUhr.w:typ==3.?.816:.621*lichtUhr.w;
     float auf=typ==1.?.691:.257;
     if(modus==1.)auf=.693; // Ausleger, Leuchtkästen und Bahnhofstafeln
     einfall+=ton*e*staerke*mix(auf,1.,richtung);
     if(nass>.015&&normalR.y>.86&&s.y>.055&&auge.y>.035){
       // Der Reflex wandert in Blickrichtung über den nassen Belag.
       vec2 streifen=auge.xz*s.y+s.xz*auge.y;
       float breit=.038*distanz*s.y+.271;
       float glanz=breit*breit/(dot(streifen,streifen)+breit*breit);
       spiegel+=ton*nass*staerke*e*glanz;
     }
   }
   vec3 weich=einfall/(1.+.577*einfall);
   vec3 ort=weich*(farbe*.974+vec3(.169))+.5*spiegel;
   return nacht*(licht+ort*(1.-smoothstep(66.,87.,distanz)));
 }
`
