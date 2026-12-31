// Huttwil, X nach Osten, Z nach Süden. Eine Böe läuft aus Südwest
// über die ganze Ortschaft. Die kleineren Wellen folgen den Böen und
// haben je nach Standort und Höhe eine leicht andere Phase.
export const windGLSL=`
uniform vec2 luftzug;
#ifdef WALD
 attribute float biegsam;
#endif
vec3 windWelle(vec3 ort,float weg,float stoff){
 float t=luftzug.x;
 vec2 richtung=vec2(.707107,-.707107);
 float front=dot(ort.xz,richtung);
 float feld=sin(.19*front-1.41*t+.27*sin(ort.z*.38));
 float puls=sin(.07*front-.84*t-.13*ort.x);
 float stoss=.49+.25*feld+.15*puls;
 float fein=sin(ort.y*.92+front*1.68-3.47*t+feld*.63);
 float falte=sin(ort.y*4.63-t*6.91+front*1.3);
 float druck=luftzug.y*weg*(stoss+fein*.084+stoff*falte*.16);
 vec2 versatz=druck*richtung+vec2(.707107)*luftzug.y*weg*(fein*.092+stoff*.156*falte);
 return vec3(versatz.x,druck*(.14*stoff-.043),versatz.y);
}
`

// Baumgruppen tragen einen normierten Biegewert pro Eckpunkt. Bei
// Gartenpflanzen gehört das erste freie Byte des Fensteratlasses dazu.
// Strauchfüsse, Halmwurzeln und die unteren Stammstücke bewegen sich nie.
export const windWelt=`
#if defined(WALD) || defined(BAU)
 if(luftzug.y>.001){
  #ifdef WALD
   float weg=.445*biegsam;
  #else
   float weg=dye.a==32. ? .000539*panel.x : 0.;
  #endif
  if(weg>.0001){
   float fern=1.-smoothstep(74.,200.,distance(p.xyz,cameraPosition));
   if(fern>0.)p.xyz+=windWelle(p.xyz,weg*fern,0.);
  }
 }
#endif
`

// Der Nachkommateil gibt an, wie tief der Mittelpunkt unter der
// Spannleine liegt. Damit bleiben die beidseitigen Drucke, das Tuch
// und die aufgenähten Bänder beim Flattern aneinander.
export const stoff=(abstand,druck=false,schraeg=false,seite=false)=>
 168+(druck?1:0)+(seite?4:schraeg?2:0)+abstand*.125

export const windBogen=`
 if(pigment.a>=168.&&pigment.a<174.&&luftzug.y>.001){
   float h=pigment.a>=172.?-position.x*length(m[0].xyz):pigment.a>=170.?position.y*length(m[1].xyz):p.y-m[3].y;
   float frei=max(.0,8.*fract(pigment.a)-h);
   float weg=.225*frei/(1.+.37*frei);
   p.xyz+=windWelle(p.xyz,weg,1.);
 }
`

export const windFarbe=`
 if(pigment.a>=168.&&pigment.a<174.)dye.a=mod(floor(pigment.a),2.);
`
