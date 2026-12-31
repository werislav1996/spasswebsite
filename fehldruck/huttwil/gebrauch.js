// Gebrauchsspuren in Metern, fest an Fassade, Stein und Strassenfarbe.
// Für die Sockelhöhe gilt die Geländekante am jeweiligen Mauereck.
// Keine Alterung von Fensterbildern, Autos, Schriften oder Lampen.
export function mauerfuss(THREE,geometrie,height){
 const p=geometrie.getAttribute('position'),farbton=geometrie.getAttribute('pigment')
 const hoch=new Float32Array(p.count),ecken=new Map()
 for(let i=0;i<p.count;i++){
   if(farbton.getW(i)!==30)continue
   const x=p.getX(i),z=p.getZ(i)
   let r=ecken.get(x)
   if(!r)ecken.set(x,r=new Map())
   if(!r.has(z))r.set(z,height(x,z))
   hoch[i]=p.getY(i)-r.get(z)
 }
 geometrie.setAttribute('ueberBoden',new THREE.BufferAttribute(hoch,1))
}

export const gebrauch=`
#ifdef BAU
varying float mauerhoehe;
// Helle Auswaschungen und dunklere Spritzwasserzone. Durch die örtliche
// Höhe reicht der Saum nicht bis zu einer höher liegenden Ladentür.
vec3 putzspur(vec3 c,vec2 w,float h,float art,float hausID,vec3 richtung,float d){
 if(d>82.)return c;
 float nah=1.-smoothstep(19.,82.,d);
 float kuehl=clamp(.53-.44*richtung.z+.11*richtung.x,0.,1.);
 float alter=.43+.57*fract(hausID*31.139);
 if(art==4.||art==5.||art==8.)alter*=.62;
 vec2 f=vec2(w.x,world.y);
 float flocke=belag(f*.88+hausID);
 float rinnen=belag(f*vec2(6.65,.63)+.28*flocke);
 float laeufer=smoothstep(.707,.91,rinnen+.19*(flocke-.5));
 float wand=nah*alter;
 c*=1.+wand*(.122*(flocke-.5)-.107*laeufer);
 if(h<1.1){
   float poren=belag(f*9.)+.26*hash(floor(f*53.));
   float saum=.095+.27*flocke+.15*kuehl*poren;
   float spritz=1.-smoothstep(.045,.44+saum,h-.16*poren);
   float feucht=(1.-smoothstep(0.,saum,h))*.62+.38*spritz;
   c*=1.-wand*(.35*feucht+.091*spritz*(1.-rinnen));
   c=mix(c,vec3(.255,.286,.143),wand*kuehl*feucht*smoothstep(.63,1.04,poren)*.71);
   c+=vec3(.069,.056,.036)*wand*smoothstep(.77,.99,poren)*(1.-smoothstep(.02,.089,abs(h-saum)));
 }
 return c;
}
#endif
// Grünschleier und ausgebleichte Einzelstellen, auf der bergab
// weisenden Nordseite ausgeprägter. Fugen und Deckungsrichtung bleiben.
vec3 ziegelspur(vec3 c,vec3 p,vec3 n,float d){
 if(d>100.||n.y<.22)return c;
 float nah=1.-smoothstep(34.,100.,d);
 float schatten=clamp(.4-.71*n.z+.15*n.x,.095,1.);
 float insel=belag(p.xz*.59)+.38*belag(p.xz*3.5);
 float rand=hash(floor(p.xz*vec2(31.,27.)));
 float flechte=smoothstep(.878,1.18,insel+.26*(rand-.45));
 c*=1.+nah*(.126*(insel-.66)-.17*flechte);
 return mix(c,vec3(.255,.287,.163),nah*schatten*flechte*.66);
}
vec3 steinspur(vec3 c,vec2 q,vec3 n,float d,float korn){
 if(d>51.)return c;
 float nah=1.-smoothstep(13.,51.,d);
 float ecke=belag(q*1.7);
 float regen=belag(q*vec2(12.6,1.2)+.27*ecke);
 float poren=hash(floor(q*vec2(53.,41.)));
 float fett=smoothstep(.76,.94,.51*regen+.49*ecke+.14*(korn-.32));
 c*=1.+nah*(.21*(ecke-.48)+.096*(regen-.54)-.31*step(.956,poren)-.2*fett);
 float gruen=clamp(.36-.43*n.z+.37*n.y,.16,.94);
 return mix(c,vec3(.26,.29,.17),nah*gruen*fett*.72);
}
// Nur Gussrinnen und der dunkle Fuss der Kandelaber. Einzelne
// Rostnester brechen aus der Grundfarbe, blank geriebene Grate bleiben.
vec3 gusseisen(vec3 c,vec2 q,float d,float korn){
 if(d>24.)return c;
 float nah=1.-smoothstep(7.,24.,d);
 float oxyd=belag(q*9.4)+.38*belag(q*vec2(34.,47.))+.19*korn;
 float rost=smoothstep(1.01,1.29,oxyd);
 vec3 patina=mix(vec3(.29,.151,.082),vec3(.664,.332,.131),korn);
 c+=nah*(.079*(korn-.5)+.06*step(.91,korn));
 return mix(c,patina,rost*nah*.8);
}
// Ein ausgebrochener Teil lässt den Asphaltfarbton hervortreten.
// Die Oberfläche bleibt geschlossen, die dünnen Linien bleiben lesbar.
#ifdef MARKIERUNG
vec3 farbabrieb(vec3 c,vec2 p,float d){
 if(d>48.)return c;
 float nah=1.-smoothstep(11.,48.,d);
 float korn=hash(floor(p*53.));
 float rau=belag(p*7.8);
 float alt=belag(p*.56);
 float ausbruch=smoothstep(.906,1.122,.49*rau+.42*alt+.46*korn);
 vec3 grund=vec3(.225,.249,.285)*(.86+.26*korn);
 return mix(c,grund,nah*(.078*alt+.079*rau+.82*ausbruch));
}
#endif
`
