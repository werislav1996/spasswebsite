import {granatwerfer} from './werkstatt-klassen.js'
import {ids98} from './werkstatt-98.js'
import {doppel128} from './arms-128-daten.js'
import {detailAnker} from './arms-kit32.js'
import {kitIds,kitStufe} from './werkstatt-kits.js'
import {PI,K,iron,steel,coal,nickel,brass,red,group,box,cyl,ring,barrel,bevel,screw,wear,legend,facette,bake,rod} from './arms-mesh.js';
import {brueckenSitz93,g28Sitz,laserOffset,seitenSitz,suppressorLength,suppressorSize} from './arms-punkte.js';
import {ist29a} from './werkstatt-29a.js'
import {baueZubehoer29,zeigeZubehoer29} from './arms-zubehoer29.js'
import {mitLaser,mitLicht} from './werkstatt-teile.js';
import {groups,capacity} from './ausruestung.js';
import {seitlich53,stufe53} from './umbau53.js'
const T=globalThis.THREE;
const rails={
 steinwaechter:[-100,65],gletscher:[-77,56],metalstorm:[-82,70],alpenblick:[-66,58],
 murmeltier:[-97,161],gotthard:[-86,68],
 chronos:[-62,40],gaemse:[-66,73],javelin:[-67,153],intervention:[-110,66],tomahawk:[-56,30],billard:[-78,65],hornisse:[-108,137],m2:[-95,78],
 luchs:[-44,70],nitro:[-34,41],rsh12:[-74,54],judge:[-64,43],alien:[-61,34],axe:[-53,31],af2011:[-52,30],snake:[-74,64],
 cop357:[-80,38],lemat:[-116,49],gyrojet:[-88,38],calico:[-195,82],
 martini:[-181,42],tkb059:[-86,56],gm94:[-34,78],fg42:[-80,51],
 ash12:[-94,73],piat:[-83,72],f2000:[-81,79],neostead:[-61,73],
 w1897:[-95,48],striker:[-97,97],mosin:[-96,45],m1919:[-110,65],lewis:[47,92],chauchat:[-49,57],
 bren:[-45,73],dp27:[51,95],m1918:[-62,61],rpd:[-111,65],
 saa:[-95,31],p08:[-75,37],vp9:[-94,33],ppsh:[-86,46],thompson:[-155,50],mac10:[-45,48],vz61:[-63,37],
 w1887:[-68,37],hs10:[-48,87],mp40:[-39,40],stg44:[-75,45],garand:[-239,37],mg34:[-99,64],
 m1911:[-9,31],m92:[-6,34],p210:[-12,26],wa2000:[-64,54],benelli:[-60,50],shockwave:[-65,36],six12:[-47,48],rhino:[-85,43],fal:[-86,39],an94:[-87,39],sg553:[-75,50],mag58:[-99,61],g3:[-81,40],m95:[-73,61],
 s18:[-59,59],xm25:[-34,91],fmg9:[-84,60],svd:[-75,41],m14ebr:[-87,51],g28:[-82,51],
 sg550sn:[-82,41],sks:[12,40],k31:[12,40],stgw57:[-77,53],mp9:[-88,48],ksg:[-73,61],
 g11:[54,68],sw500:[-58,46],pkm:[-92,66],c96:[-22,31],
 g18:[-19,31],b93:[-23,34],p90:[-230,78],vector:[-55,44],mp7:[-49,43],bizon:[-32,43],
 scar:[-49,46],aug:[-54,82],famas:[-65,87],g36c:[-59,73],vss:[-42,39],spas:[-35,42],aa12:[-64,53],
 m60:[-156,68],mg42:[-142,69],harpoon:[-59,53],quad:[-51,187],gatling:[-47,131],
 eagle:[-135,45],rotation:[-72,57],sechser:[-35,66],rifle:[-48,38],m82:[-65,56],bow:[-37,38],
 gl:[-47,64],rocket:[-43,109],flare:[-66,58],taser:[-35,45],shield:[-23,35],rivet:[-78,54],
 fern:[-82,51],nail:[-38,49],flamer:[-32,42],double:[-24,38],pistol:[-18,31],compact:[-19,31],revolver:[-99,35],mp:[-67,37],mp5:[-95,43],uzi:[-96,45],
 sg550:[-68,46],akm:[-36,48],carbine:[-51,37],pump:[-61,35],lever:[-74,38],lmg:[-73,65]
};
const fenster=new T.PlaneGeometry(1,1);
const vertexShader=`varying vec2 p;
void main(){
 p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
// Ein Reflexvisier zeigt den Leuchtpunkt nur im physischen Fenster.
// Sein Ort ist der Schnitt des mittleren Sehstrahls mit dem Glas, auch
// wenn sich der Rahmen durch den Verschluss oder einen Schuss verschiebt.
function glas(g,w,h,ringpunkt){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{viewport:{value:new T.Vector2(1,1)},holo:{value:+ringpunkt},lit:{value:0}},
  vertexShader,fragmentShader:`varying vec2 p;uniform vec2 viewport;uniform float holo,lit;
   void main(){
    float border=max(abs(p.x),abs(p.y));
    vec2 d=gl_FragCoord.xy-.5*viewport;
    float r=length(d),k=clamp(min(viewport.x,viewport.y)/680.,.86,2.);
    float glow=1.-smoothstep(1.15*k,2.45*k,r);
    float annulus=1.-smoothstep(.32*k,1.7*k,abs(r-9.*k));
    float crossbar=(1.-smoothstep(.35*k,1.4*k,min(abs(d.x),abs(d.y))))*step(8.*k,r)*(1.-step(14.*k,r));
    float pair=1.-smoothstep(1.25*k,2.4*k,length(vec2(abs(d.x)-5.*k,d.y)));
    float light=lit*(holo>1.5?pair:max(glow,holo*max(annulus,crossbar)));
    if(holo==3.){
     if(abs(p.x)+max(0.,p.y)*.26>1.)discard;
     vec2 u=d/k;
     float x=abs(u.x);
     float chevron=(1.-smoothstep(.75,2.,abs(u.y+x*.77)))*(1.-smoothstep(6.,8.,x));
     float bars=(1.-smoothstep(.5,1.55,abs(u.y)))*step(13.,x)*(1.-step(24.,x));
     light=lit*max(chevron,bars);
    }
    vec3 ink=mix(vec3(.14,.47,.51),vec3(.94,.91,.75),smoothstep(.56,1.,p.y-p.x*.42));
    vec3 led=mix(vec3(1.,.095,.02),vec3(1.,.88,.61),1.-smoothstep(.1,1.3*k,r));
    gl_FragColor=vec4(mix(ink,led,light),max(.11+.1*border,light));
   }`});
 const mesh=new T.Mesh(fenster,material);mesh.scale.set(w,h,1);mesh.name='Visierglas';mesh.renderOrder=4;g.add(mesh);
 return mesh;
}
// Die Visierachse bleibt für alle Gehäuse auf derselben Höhe. Unter
// niedrigeren Umbauten reicht der Montagesockel bis in die Schiene.
const sockelTiefe={
 rocket:38,sechser:31,bow:27,gatling:20,benelli:23,gl:35,taser:21,cop357:10,martini:21,tkb059:14,lemat:15,gyrojet:13,gm94:17,fg42:21,
 ash12:16,piat:26,calico:57,f2000:12,neostead:14,saa:14,mg42:14,w1897:19,striker:24,chauchat:28,m1918:31,mosin:24,p08:22,ppsh:20,thompson:23,mac10:23,vz61:16,rhino:23,c96:17,garand:23,mp40:22,stg44:21,w1887:16,wa2000:20,m95:18,g3:13,sg553:28,g36c:44,famas:27,rotation:25,aa12:23,m82:23,g11:23,harpoon:38,
 lmg:19,akm:19,sg550:19,scar:18,rivet:18,stgw57:18,ksg:18,mp5:16,uzi:16,
 vector:16,bizon:15,mp7:15,nail:14,mp9:14,spas:13,sw500:12}
const reflexSockel=new Set(['cop357','lemat','gyrojet','calico','gl','sg550','lmg','mp5','ksg','rotation','aa12','b93','vector','mp7','mp9','scar','rifle','w1897','double','pump','lever','mp40','saa','m1911','revolver'])
const hoherSockel=new Set(['m1919','lewis','chauchat','bren','dp27','m1918','rpd','striker','sks','w1887','hs10','p90','p08','vp9','ppsh','thompson','mac10','vz61','c96','m92','rhino'])
const seitenversatz={bren:-64,lewis:-43,dp27:-44}
function sockel(g,a,hoehe,laenge){
 if(!a.id||a.id==='quad')return;
 const seitlich=seitenversatz[a.id]
 if(seitlich){
  // Der Schacht bleibt nach oben frei. Der Steg greift hinter dem Teller an.
  const h=g.position.y-hoehe-25
  g.position.x=seitlich
  bevel(g,iron,-seitlich/2,-hoehe-5,0,28-seitlich,12,laenge,3)
  bevel(g,coal,-seitlich,-hoehe-h/2,0,25,h,laenge-3,4)
  for(const s of [-1,1])screw(g,-seitlich-14,-hoehe-h*.6,s*10,3)
  return
 }
 const tiefe=sockelTiefe[a.id]??10;
 bevel(g,coal,0,-hoehe-tiefe/2,0,27,tiefe,laenge,3);
 if(tiefe>14){
  bevel(g,iron,0,-hoehe-6,0,33,7,laenge+3,3);
  for(const i of [-1,1])screw(g,17*i,-hoehe-6,0,3);
 }
}
function reflex(a,k,y,z,klein){
 const holo=k==='holo',w=holo?74:klein?40:53,h=holo?47:klein?28:38,d=holo?55:klein?30:42;
 const g=group(a.optik);g.name=k==='twin'?'Doppelpunkt':holo?'Holo':klein?'Mikro-Rotpunkt':'Rotpunkt';
 const sitz=y+h/2+11;
 g.position.set(0,sitz,z);
 const b=-h/2;
 sockel(g,a,sitz-y,klein?28:46);
 bevel(g,iron,0,b-6,-3,w+12,15,d+13,5);
 bevel(g,K,0,b-12,0,33,7,d+21,3);
 for(const i of [-1,1]){
  const x=i*(w/2+3);
  box(g,coal,x,0,0,6,h+8,d);
  box(g,steel,x,0,d/2,6.5,h+5,2);
  box(g,holo?brass:red,x,b+12,d/2+2,4,8,2);
  box(g,iron,x,0,-d/2,7,h+1,4);
  screw(g,x+i*4,b-5,1,3);
  if(holo){
   box(g,K,x+5*i,b+6,-5,12,16,d+5);
   for(let j=0;j<3;j++)box(g,steel,x+11*i,b+8,-18+j*13,3,8,6);
   box(g,nickel,x,h/2+1,d/2,9,5,3,0,0,-i*.6);
  }
 }
 bevel(g,coal,0,h/2+3,0,w+12,8,d,3);
 box(g,steel,0,h/2+6,1,w-8,3,d-7);
 box(g,K,0,b-4,d/2+3,w-4,9,12);
 box(g,red,0,b-4,d/2+9,5,2,2);
 if(holo)legend(g,'RASTER',-w/2-7,b+17,2,39,8,-PI/2);
 const lens=glas(g,w+.5,h+.6,k==='twin'?2:+holo);
 return {g,lens,y:sitz};
}
function panorama(a,y,z){
 const klein=['cop357','lemat','gyrojet','calico','pistol','compact','revolver','eagle','sw500','g18','b93','c96','mp9','m1911','p08','p210','mac10','vz61'].includes(a.id);
 const b=klein?27:44,h=klein?16:24,sitz=y+h+11;
 const g=group(a.optik,0,sitz,z);g.name='Panoramavisier';
 sockel(g,a,sitz-y,klein?31:48);
 bevel(g,coal,0,-h-8,0,b*2+10,14,klein?38:57,5);
 bevel(g,iron,0,-h-2,-2,b*2+14,8,klein?28:43,3);
 for(const i of [-1,1]){
  const x=i*(b+2);
  // Offener, nach oben verjüngter Rahmen. Keine Querstrebe im Blickfeld.
  bevel(g,coal,x,-h*.55,0,9,h+6,21,3);
  rod(g,steel,[x,-h,9],[x,0,9],2.9);
  rod(g,iron,[x,0,9],[x-i*9,h,9],3.3);
  rod(g,steel,[x-i*9,h,9],[x-i*17,h,9],2.4);
  box(g,brass,x,-h,12,4,5,2);
  screw(g,i*(b+6),-h-4,0,3);
 }
 bevel(g,K,0,-h-2,14,26,7,14,3);
 box(g,red,0,-h+1,19,6,2,3);
 const lens=glas(g,2*b,2*h,3);
 lens.position.z=8;
 return {g,lens,y:sitz};
}
function wechselglas(a,y,z){
 const sitz=y+39,g=group(a.optik,0,sitz,z);
 g.name='Wechselglas 1–6×';
 sockel(g,a,sitz-y,79);
 // Offene Innenröhre, zwei Montageringe und ein beweglicher Zoomring.
 // Die Kontur verjüngt sich von beiden Linsen zur Mitte des Glases.
 function mantel(p,c,profil){
  const kreis=(i,r,z)=>[Math.cos(i*PI/10)*r,Math.sin(i*PI/10)*r,z];
  for(let j=1;j<profil.length;j++){
   const [r,v]=profil[j-1],[s,w]=profil[j];
   for(let i=0;i<20;i++)facette(p,c,kreis(i,r,v),kreis(i+1,r,v),kreis(i+1,s,w),kreis(i,s,w));
  }
 }
 mantel(g,coal,[[25,-109],[25,-77],[19,-62],[19,36],[26,53],[26,97]]);
 mantel(g,K,[[22,97],[15,36],[15,-62],[21,-109]]);
 for(const [v,r,c] of [[-108,23,steel],[-101,25,iron],[-79,24,brass],[55,25,steel],[89,26,iron],[97,24,K]])
  ring(g,c,0,0,v,r,3.1);
 for(const t of [-43,24]){
  bevel(g,K,0,-32,t,39,18,24,5);
  ring(g,iron,0,0,t,21,5);
  for(const i of [-1,1]){
   bevel(g,iron,22*i,0,t,14,11,15,3);
   screw(g,29*i,0,t,3);
   screw(g,20*i,-33,t,4);
  }
 }
 bevel(g,iron,0,-39,-9,45,8,108,3);
 cyl(g,iron,0,23,-9,14,19);cyl(g,K,0,33,-9,16,8);
 cyl(g,steel,0,37,-9,12,2);
 const zoomring=group(g,0,0,71);zoomring.name='Zoomring';
 mantel(zoomring,iron,[[26,-10],[29,-8],[29,8],[26,10]]);
 for(let j=0;j<24;j++){
  const t=j*PI/12;
  box(zoomring,j===0?brass:coal,29*Math.sin(t),29*Math.cos(t),0,4,3,14,0,0,-t);
 }
 bevel(zoomring,brass,0,33,0,8,13,12,2);
 return {g,zoomring,y:sitz};
}
// Erst anlegen, wenn das Glas zur Vorschau, Montage oder ins Spiel kommt.
export function visierTeil(a,k){
 const o=a.sights?.[k];
 if(!o?.bauen)return o;
 const neu=o.bauen();
 bake(neu.g);
 // Eine Gehäusefassung kann das Glas erst nach der Sichtwahl anlegen.
 // Sichtbar wird es ausschliesslich durch einrichten oder die Montage.
 neu.g.visible=false;
 a.sights[k]=neu;
 return neu;
}
function prisma(a,y,z){
 const g=group(a.optik,0,y+38,z);g.name='Prisma 4×';
 sockel(g,a,38,67);
 for(const k of [-58,-52,-42,-39,-24,-12,5,17,33,41,49,53]){
  ring(g,k===41?brass:k===53?nickel:coal,0,0,k,29,5.8);
 }
 for(let i=0;i<12;i++){
  const t=i*PI/6;box(g,iron,31*Math.sin(t),31*Math.cos(t),0,19,7,86,0,0,-t);
 }
 bevel(g,K,0,-33,0,36,16,78,5);
 bevel(g,iron,0,-40,0,46,9,86,4);
 for(const i of [-1,1]){
  cyl(g,coal,i*34,0,0,10,21,0,0,PI/2);screw(g,i*45,0,0,6);
  box(g,nickel,-i*5,-1,43,14,1.2,1,0,0,i*.57);
 }
 cyl(g,K,0,37,0,11,13);barrel(g,red,2,44,1.8,3);
 return {g,y:y+38};
}
function leiter(a,z){
 const y=a.ironY+10;
 const stufe=group(a.optik,0,y,z);stufe.name='Klapprahmen';
 // Die Unterkante bleibt am Drehpunkt. Nur die Leiter über der
 // Aufnahme wird kürzer, damit beim Klappen kein Spalt entsteht.
 const kurz=granatwerfer.includes(a.id),dx=kurz?26:a.id==='flare'?23:33;
 const oben=kurz?16:33,stufen=kurz?1:2,innen=kurz?16:9;
 for(const side of [-1,1]){
  box(stufe,coal,dx*side,(oben-27)/2,0,5,oben+34,11);
  box(stufe,steel,dx*side,(oben-15)/2,6,2,oben+12,1);
  screw(stufe,(dx+2)*side,-23,0,5);
  for(let k=-stufen;k<=stufen;k++)box(stufe,k===0?brass:nickel,side*(dx+innen+1)/2,10*k,0,dx-innen,2,4);
 }
 bevel(stufe,iron,0,-29,0,2*dx+11,10,17,4);
 const basis=({rocket:68,sechser:27,gl:22})[a.id];
 if(basis)bevel(stufe,coal,0,(basis-y-30)/2,0,31,y-30-basis,23,4);
 if(a.id==='piat')bevel(stufe,coal,0,-47,0,32,38,27,5);
 box(stufe,coal,0,oben,0,2*dx+5,6,12);
 box(stufe,red,0,-6,0,3.5,11,4);
 return {g:stufe,y,dx,oben,kurz};
}
// Die Stirnplatte sitzt knapp hinter der berechneten Austrittsöffnung.
function rund(g,id,l,r){
 const kompakt=l<140,band=id==='rifle'?brass:id==='mp5'||id==='mp7'?nickel:red;
 barrel(g,coal,0,-l*.5,r-2,l-4);
 // Der hintere Ring schliesst auch an glatten Wechselrohren bündig ab.
 barrel(g,iron,0,-20,r-1,40);
 for(let i=0;i<6;i++)barrel(g,i===2?band:steel,0,-6-6*i,r,2);
 for(let i=0;i<3;i++)barrel(g,i===1?nickel:iron,0,-l+4+i*7,r-1,4);
 barrel(g,K,0,-l+1,r*.62,4);
 ring(g,steel,0,0,-l+1,r*.64,1.1);
 wear(g,-r+1.75,0,-l*.55,l*.43,197,iron,steel);
 for(const i of [-1,1])legend(g,kompakt?'KURZ':'FLÜSTER',(r-1.7)*i,0,-l*.55,Math.min(64,l*.41),11,i*PI/2);
}
// Der breite Aufsatz sitzt am Kipplauf. Beide Auslässe folgen den Läufen
// auch beim Öffnen, bei der Inspektion und beim Einlegen der Patronen.
function doppellauf(g,l,{width:w,height:h,offsetY:y}){
 const farbe=0x494749;
 bevel(g,farbe,0,y,-l/2-4,w-4,h-3,l-17,10);
 for(const z of [-21,-l+14])bevel(g,coal,0,y,z,w,h,23,10);
 bevel(g,iron,0,y,-l+4,w-2,h-2,6,10);
 for(const seite of [-1,1]){
  const x=seite*16;
  barrel(g,iron,0,-7,15.5,20,x);
  barrel(g,K,0,-l+1,12.9,5,x);
  ring(g,nickel,x,0,-l+1,13.4,1.45);
  box(g,brass,seite*(w/2+.1),y,-22,1.1,19,4);
  for(let i=0;i<6;i++)box(g,coal,seite*(w/2-1.8),y,-49-i*16,1.8,21,5,.21);
  for(const z of [-15,-29,-l+12])screw(g,seite*w/2,y,z,2.6);
  box(g,iron,seite*16,13,-l/2,6,11,l-46);
 }
 legend(g,'II   /   12',0,18,-l*.56,21,8,0,-PI/2,'#ecd5b1');
}
// Die beiden Röhren bilden einen zweiten, gleich langen Wechselsatz.
function farbringe(g,l){
 for(const s of [-1,1]){
  const x=16*s,farbe=s<0?0xe64632:0xffbd58;
  barrel(g,iron,0,-l/2,16,l,x);
  for(const z of [-14,-l+17])barrel(g,coal,0,z,18,24,x);
  for(const z of [-24,-l+21,-l+12])barrel(g,farbe,0,z,18.5,4,x);
  for(let j=0;j<6;j++)barrel(g,steel,0,-43-j*17,16.6,2,x);
  barrel(g,K,0,1-l,12,3,x);
  ring(g,farbe,x,0,1-l,13,1.6);
 }
 for(const z of [-34,-l+36]){
  bevel(g,coal,0,-15,z,68,13,11,4);
  for(const s of [-1,1])screw(g,s*34,-15,z,3);
 }
}
function kantig(g,id,l,{width:w,height:h,offsetY:y}){
 const gross=id==='m82',eagle=id==='eagle',kurz=id==='revolver',gurt=['lmg','m60','mg42','mg34'].includes(id);
 const material=gurt?(id==='m60'?0x4d5549:id==='mg42'?0x4a4d4d:0x39443e):gross?0x454a50:eagle?0x272b34:kurz?0x514b46:0x373c42;
 const z=-l*.5-5,beize=gross?0xd7a35c:eagle?0x9eb8c0:kurz?brass:0xc47142;
 const achshoehe=h+2*y,k=Math.min(w*.22,h*.205);
 // Gewinde und Öffnung liegen weiter auf der Achse, auch während der Montage.
 barrel(g,iron,0,-8,achshoehe*.48,18);
 bevel(g,material,0,y,z,w-4,h-3,l-21,k);
 bevel(g,coal,0,y,-23,w,h,27,k);
 bevel(g,iron,0,y,-l+13,w,h,17,k);
 bevel(g,coal,0,y,-l+5,w-5,h-5,5,k*.79);
 barrel(g,K,0,-l+1,achshoehe*.30,3);
 ring(g,steel,0,0,-l+1,achshoehe*.29,1.3);
 const n=gurt?9:gross?8:kurz?3:eagle?5:6;
  if(gurt){
   for(const k of [39,46,l-32])bevel(g,iron,0,y,-k,w-1,h-1,3,8);
   const marke=id==='lmg'?'MINIMI':id==='m60'?'M 60':id==='mg34'?'MG 34':'MG 42';
   legend(g,marke,0,y+h*.5+.35,z,w*.52,8,0,-PI*.5);
  }
 for(const side of [-1,1]){
  for(let j=0;j<n;j++){
   const zz=-45-j*(l-67)/n;
   box(g,coal,(w/2-1.8)*side,y,zz,1.6,h*.47,5,gross?.37:-.24);
   box(g,steel,(w/2-1.3)*side,y,zz-2.9,.9,h*.46,1.1,gross?.37:-.24);
  }
  box(g,beize,w*side*.5,y,-21,1.1,h*.47,4);
  for(const zz of [-16,-30,-l+12])screw(g,side*w/2,y,zz,2.8);
  if(gross)box(g,K,w*.31*side,y+h*.47,z-6,4,3,l-45);
 }
 box(g,beize,0,y+h*.5,-31,w*.44,1.4,3);
 box(g,K,0,y+h*.5-1,z-6,w*.33,2,l*.48);
 if(gross||eagle||kurz)legend(g,gross?'M82A1':eagle?'DE  /  50':'MODEL 29',0,y+h*.5+.3,z-7,w*.55,8,0,-PI*.5);
}
// Die Skalen sitzen auf der Rückseite der jeweiligen Fassung. Jeder
// Teilstrich hat dieselbe Indexzahl. Der sichtbare Bereich kann deshalb
// unabhängig von der Geometrie des Rahmens wechseln.
function messreihe(g,name,n,zeichnen){
 const q=group(g);q.name=name;
 for(let j=0;j<n;j++){
  zeichnen(q,j);
  if(j===0)q.userData.indices=q.userData.build.i.length;
 }
 return q;
}
function temperaturvisier(a,y,z){
 const sitz=y+38,g=group(a.optik,0,sitz,z);g.name='Reflexrahmen';
 sockel(g,a,38,42);
 bevel(g,iron,0,-33,0,62,16,47,4);
 ring(g,coal,0,0,0,30,9);ring(g,iron,0,0,-6,29,5);
 ring(g,K,0,0,6,30,5);ring(g,nickel,0,0,6,24,1.8);
 const teil=(q,j,c,d)=>{
  const phi=(j/11-.5)*PI*1.52;
  box(q,c,30*Math.sin(phi),30*Math.cos(phi),d,9,7,3,0,0,-phi);
 };
 for(let j=0;j<12;j++)teil(g,j>9?0x761c1c:iron,10);
 const hitze=messreihe(g,'Hitzering',12,(q,j)=>teil(q,j,j<7?0x64f2ca:j<10?0xffbf39:red,12));
 const heiss=group(g,0,-31,25);heiss.name='Hitzewarnung';
 for(const i of [-1,1])box(heiss,red,i*13,0,0,19,6,3,0,0,-i*.32);
 return {g,y:sitz,lens:glas(g,37,37,true),hitze,heiss};
}
function schutzscheibe(a,y,z){
 const sitz=y+55,g=group(a.optik,0,sitz,z);g.name='Schutzscheibe';
 bevel(g,iron,0,-49,0,91,14,35,5);
 for(const i of [-1,1]){
  box(g,coal,0,43*i,0,149,7,11);
  box(g,steel,0,44*i,6,128,2,2);
  bevel(g,coal,i*71,0,0,13,92,15,4);
  for(const j of [-1,1])barrel(g,brass,j*36,9,3,3,71*i);
 }
 // Klare Schutzscheibe ohne projizierten Leuchtpunkt.
 glas(g,132,80,false);
 for(let j=0;j<5;j++)box(g,0xffb02c,71,23-j*11,8,10,5,2,0,0,.42);
 bevel(g,K,-65,0,8,21,69,6,3);
 for(let j=0;j<10;j++)box(g,iron,-65,-27+j*6,12,14,4,2);
 const tank=messreihe(g,'Tankfüllstand',10,(q,j)=>box(q,j<2?red:j<4?brass:0x60eac6,-65,-27+j*6,14,14,4,3));
 return {g,y:sitz,tank};
}
function zielrahmen(a,z){
 const y=a.ironY,g=group(a.optik,0,y,z);g.name='Zielrahmen';
 // Offene Mitte für die Zielsuche. Die vier vorhandenen Rohrleuchten
 // bleiben unterhalb und seitlich des Rahmens einzeln ablesbar.
 for(const i of [-1,1]){
  box(g,coal,0,i*31,-87,105,8,14);
  box(g,iron,i*49,0,-87,8,66,15);
  box(g,steel,i*49,0,-79,4,49,2);
  for(const j of [-1,1]){
   box(g,0xffbf39,i*22,j*16,-79,11,3,3);
   box(g,0xffbf39,i*26,j*12,-79,3,11,3);
   box(g,K,i*35,j*16,-82,21,5,4);
  }
  screw(g,i*54,-31,-87,6);
 }
 bevel(g,iron,0,-37,-87,111,13,29,4);
 for(const i of [-1,1])bevel(g,coal,41*i,-51,-87,21,25,25,4);
 return {g,y};
}
// Zwei offene Endringe und die seitlichen Stege lassen zwischen den
// Verstärkungen Fenster frei. Der doppelwandige Mantel reicht bis in
// die Ringe. Der mittlere Sehstrahl trifft nur das Visierglas.
function tragrohr(g,radius,laenge){
 const punkt=(j,r,s)=>[r*Math.cos(j*PI/12),r*Math.sin(j*PI/12),s*laenge*.5];
 for(let i=0;i<24;i++){
  const a=punkt(i,radius+1,-1),b=punkt(i+1,radius+1,-1);
  const c=punkt(i+1,radius+1,1),d=punkt(i,radius+1,1);
  const e=punkt(i,radius-4,-1),f=punkt(i+1,radius-4,-1);
  const h=punkt(i+1,radius-4,1),k=punkt(i,radius-4,1);
  facette(g,coal,a,b,c,d);facette(g,K,k,h,f,e);
  facette(g,iron,b,a,e,f);facette(g,iron,d,c,h,k);
 }
}
// Die A1-Optik sitzt als schlankes, durchgehendes Rohr auf dem Träger.
// Beim P90 schliesst die kürzere Fassung am vorderen Magazinsteg ab.
// Lage der Visierachse und Retikel bleiben auch mit anderen Rahmen gleich.
function serienoptik(a,k,y,z){
 const aug=a.id==='aug',sitz=y+(aug?38:28),r=aug?22:19,l=aug?188:98;
 const g=group(a.optik,0,sitz,z);
 g.name=aug?'Tragegriffoptik':'Reflexrahmen';
 tragrohr(g,r,l);
 for(const i of [-1,1]){
  ring(g,coal,0,0,i*l/2,r,4);
  ring(g,iron,0,0,i*(l/2-8),r,2);
 }
 if(aug){
  // Der untere Mantel geht im Bogen bis an den Träger. Der
  // Durchgriff sitzt wie beim Vorbild zwischen den beiden Pfeilern.
  bevel(g,coal,0,-26,0,31,21,141,6);
  bevel(g,iron,0,-37,0,32,9,133,4);
  for(const i of [-1,1]){
   ring(g,coal,0,0,i*67,r,2);
   screw(g,16*i,-29,50,4);
  }
  box(g,iron,0,22,0,11,4,158);
  cyl(g,coal,0,25,-14,10,7);
 }else{
  bevel(g,coal,0,-24,0,42,16,l,5);
  bevel(g,iron,0,-32,0,33,12,72,4);
  for(const i of [-1,1]){
   bevel(g,coal,i*19,1,0,7,26,l-8,3);
   screw(g,22*i,0,21,4);
  }
 }
 const durchmesser=(aug?28:21)*1.46;
 return {g,y:sitz,lens:glas(g,durchmesser,durchmesser,k!=='carryDot')};
}
function sonderoptik(a,k,y,z){
 if(a.id==='aug'&&(k==='carry'||k==='carryDot')||a.id==='p90'&&k==='reflex')return serienoptik(a,k,y,z);
 if(k==='diopter'||k==='diopterGold'){
  const g=group(a.optik);g.name='Lochkimme';
  bevel(g,iron,0,43,z,31,21,14,4);
  ring(g,coal,0,64,z,12,5);ring(g,k==='diopterGold'?brass:nickel,0,64,z+3,9,1);
  box(g,coal,0,43,-553,5,40,13);box(g,brass,0,61,-546,3,5,2);
  return {g,y:64};
 }
 if(a.id==='famas'&&k==='carry'){
  const g=group(a.optik);
  g.name='Diopter im Tragebügel';
  bevel(g,K,0,79,56,25,11,12,3);
  ring(g,coal,0,92,56,10,3.2);
  ring(g,iron,0,92,58,9,1);
  box(g,K,0,81,-237,5,18,9);
  box(g,0xfcecb9,0,89,-232,2.8,4,1);
  return {g,y:92};
 }
 if(k==='reflex'&&a.id==='gatling')return temperaturvisier(a,y,z);
 if(k==='screen')return schutzscheibe(a,y,z);
 if(k==='frame')return zielrahmen(a,z);
 const punkt=k==='carryDot'
 if(punkt)k='carry'
 if(['thermal','carry','scope','reflex','ring'].includes(k)){
  const kurz=k==='ring'||k==='reflex',sitz=y+(kurz?28:38),radius=kurz?21:28;
  const g=group(a.optik,0,sitz,z);
  g.name=({thermal:'Wärmebild',carry:'Tragegriffoptik',scope:'Zielglas',reflex:'Reflexrahmen',ring:'Ringvisier'})[k];
  if(k==='thermal'||k==='ring'&&a.id==='harpoon'||k==='scope'&&a.id==='rocket'||
     k==='reflex'&&(reflexSockel.has(a.id)||['bizon','g11','uzi','spas','six12','sg553','an94','benelli'].includes(a.id))||hoherSockel.has(a.id))
   sockel(g,a,sitz-y,kurz?30:76);
  const dicke=kurz?19:k==='carry'?121:98;
  if(k==='carry')tragrohr(g,radius,dicke);
  for(const t of [-1,1]){
   ring(g,coal,0,0,t*dicke/2,radius,5);ring(g,k==='thermal'?0x63dab9:steel,0,0,t*(dicke/2+3),radius-1,2);
   if(!kurz)box(g,iron,t*radius,0,0,9,31,dicke);
  }
  bevel(g,K,0,-radius-5,0,40,15,dicke+4,4);
  if(!kurz){box(g,iron,0,radius,0,39,9,dicke);cyl(g,coal,0,radius+9,3,11,13);}
  if(k==='thermal')for(let i=0;i<5;i++)box(g,i===3?red:steel,-34,0,16-i*10,6,12,6);
  return {g,y:sitz,lens:glas(g,radius*1.46,radius*1.46,k==='ring'||k==='reflex'||k==='carry'&&!punkt&&a.id==='aug')};
 }
 if(k==='hybrid'){
  const o=reflex(a,k,y,z-28,false);o.g.name='Hybrid';
  const f=o.lupe=group(o.g,-26,-10,61);f.name='Klappvergrösserung';
  // Fester Längssteg und beide Lagerschalen tragen die seitlich
  // ausschwenkende Lupe. Die Drehachse bleibt im Lager.
  bevel(o.g,coal,0,-30,44,37,11,89,4);
  for(const s of [-1,1]){
   const ort=61+22*s;
   rod(o.g,iron,[-12,-29,ort],[-26,-10,ort],6);
   barrel(o.g,steel,-10,ort,9,10,-26);
   rod(f,iron,[0,0,22*s],[8,-4,22*s],5);
  }
  barrel(f,iron,0,0,7,64);
  for(const t of [-23,-18,-9,0,9,19,24])ring(f,t===24?brass:coal,26,10,t,24,4.6);
  return o;
 }
 if(k==='side'){
  const o=prisma(a,y,z);o.g.name='Haupt- und Seitenvisier';
  const m=reflex({optik:o.g},'dot',0,0,true),sitz=seitenSitz(a.id);
  m.g.position.set(sitz,sitz-o.y,17);m.g.rotation.z=-Math.PI/4;
  // Der Steg verbindet die Prismabasis mit dem geneigten Fuss des
  // Mikrovisiers. Seine Neigung hängt von der Höhe der Schiene ab.
  const fuss=sitz-(m.y+1)*Math.SQRT1_2,dx=fuss-16,dy=fuss-o.y+40;
  box(o.g,iron,16+dx/2,-40+dy/2,17,Math.hypot(dx,dy),8,32,0,0,Math.atan2(dy,dx));
  o.seite=m.g;o.lens=m.lens;return o;
 }
}
export function optikWechsel(a,g,w,t,aim){
 const active=a.sights?.[g.optic];
 if(!active||g.akimbo||g.under?.active)return;
 const skala=active.hitze||active.tank;
 if(skala){
  const warm=!!active.hitze,zahl=warm?12:10;
  const anteil=warm?g.temp||0:g.mag/capacity(g);
  const n=Math.ceil(Math.max(0,Math.min(1,anteil)*zahl-1e-8));
  skala.visible=n>0;
  skala.children[0].geometry.setDrawRange(0,n*skala.userData.indices);
  if(active.heiss)active.heiss.visible=!!g.hot;
 }
 const k=Math.max(0,Math.min(1,(t-(w.optikAb??-1))/.19)),phase=k*k*(3-2*k);
 const wechsel=g.zoom?phase:1-phase;
 if(active.zoomring)active.zoomring.rotation.z=-1.31*(stufe53(g)?g.bau53?.zoom??wechsel:wechsel);
 if(active.lupe)active.lupe.rotation.z=1.73*(1-wechsel);
 if(active.seite){
  const {x,y}=active.seite.position;
  const winkel=Math.atan2(x,active.y+y)*wechsel;
  const hoch=Math.hypot(x,active.y+y);
  a.body.rotation.z+=winkel*aim;
  a.body.position.y-=(hoch-active.y)*wechsel*aim;
  if(!g.zoom)active.lens.material.uniforms.lit.value=0;
 }
}
export function railsOn(a){
 const {id,body:b}=a;
 const angebot=groups(kitIds.includes(id)?{id,gehaeuse:'kittaktik'}:{id}),optics=angebot.find(f=>f.key==='optic')?.options||(id==='xm25'||a.neu?.hundert&&a.scope?[{value:'scope'}]:[]);
 const [z,y]=rails[id]||[-58,a.sight];
 a.scopeY=a.sight;
 a.mechanik??=a.body.getObjectByName('Offene Visierung');
 a.ironY=a.neu?.ironY||({vss:58,rifle:54,bow:58,m82:81,fern:74})[id]||a.sight;
 if(optics.length){
  // Bei Gurtwaffen schwenkt die komplette Aufnahme mit dem Gurtdeckel.
  // Die optischen Bezugspunkte gelten weiterhin für das geschlossene Modell.
  const deckel=a.lid||a.gurtDeckel||a.neu?.deckel;
  // Die kleine Optik sitzt am Verschluss. Der Laser bleibt am Rahmen.
  const gleitet=['m1911','m92','p210'].includes(id);
  const sitz=id==='cop357'?a.neu.block:id==='neostead'?a.neu.rohrlager:deckel?group(deckel):gleitet?a.slide:b;
  if(deckel)sitz.position.copy(deckel.position).negate();
  a.optik=group(sitz);a.optik.name='Visieraufnahme';
  // Die flachen HS-Gehäuse brauchen einen eigenen Steg statt des Bügels.
  if(id==='hs10'){
   const steg=a.visierSteg=group(a.optik);
   for(const t of [-82,-14])bevel(steg,iron,0,59,t,18,48,13,4);
   bevel(steg,coal,0,78,-48,33,13,91,5);
  }
  a.sights={};
  for(const {value:k} of optics)if(k!=='iron'){
   if(id==='p210'&&k==='reflex'){
    // Der Rotpunkt fährt auf dem Schlitten. Die Sportbrücke steht am Rahmen.
    const fix=a.sport29=group(b);fix.name='Visieraufnahme';
    const steg=group(fix);steg.name='Feste Visierbrücke';
    const o=sonderoptik({id,optik:steg},k,y,z);
    for(const seite of [-1,1]){
     bevel(o.g,iron,seite*23,-43,0,8,48,29,3);
     bevel(o.g,steel,seite*18,-27,0,13,7,28,2);
     screw(o.g,seite*27,-58,0,4);
    }
    a.sights[k]=o;
   }else if(k==='panorama'||k==='variable'){
    a.sights[k]={bauen:()=>k==='panorama'?panorama(a,y,z):wechselglas(a,y,z)};
   }else if(k==='scope'&&a.scope){
    a.optik.add(a.scope);a.sights[k]={g:a.scope,y:a.scopeY};
   }else a.sights[k]=sonderoptik(a,k,y,z)??(k==='ladder'?leiter(a,z):k==='prism'?prisma(a,y,z):reflex(a,k,y,z,gleitet||['cop357','lemat','gyrojet','calico','p08','saa','c96','rhino','vz61','mac10','mp9','sw500','fmg9','pistol','compact','revolver','eagle','taser','shield','g18','b93'].includes(id)));
  }
 }
 if(suppressorLength(id)){
  const g=a.can=group(id==='cop357'?a.neu.block:a.break||b),l=suppressorLength(id),mass=suppressorSize(id);
  g.name='Schalldämpfer';g.visible=false;
  if(id==='double'){
   doppellauf(g,l,mass);
   const paar=group(a.break);
   paar.name='Doppeldämpfer · Farbringe';paar.visible=false;
   farbringe(paar,l);
   a.koepfe={duplex:paar};
  }
  else if(doppel128[id]||id==='cop357'||id==='tkb059'){
   const vier=id==='cop357'
   bevel(g,iron,0,0,-2,mass.width-6,mass.height-6,15,4)
   bevel(g,coal,0,0,-l*.5,mass.width-2,mass.height-3,l-14,6)
   for(const z of [9,l*.7,l-11])bevel(g,iron,0,0,-z,mass.width,mass.height,5,5)
   for(const x of doppel128[id]?[-doppel128[id],doppel128[id]]:vier?[-10,10]:[-25,0,25])for(const y of vier?[-10,10]:[0]){
    barrel(g,steel,y,-l+4,vier||id==='af2011'?9:12,8,x)
    barrel(g,K,y,-l+.5,vier?5:7,1,x)
   }
  }
  else if(mass.faceted)kantig(g,id,l,mass);
  else rund(g,id,l,mass.width/2);
 }
 if(id!=='shield'&&angebot.some(f=>f.key==='laser')){
  // Beim Kipplauf bleiben Anbau und Auslässe am selben Gelenk.
  const achse=id==='cop357'||id==='neostead'?null:a.break??a.hinge;
  const sitz=id==='cop357'?a.neu.block:id==='neostead'?a.neu.rohrlager:achse?group(achse):b;
  if(achse)sitz.position.copy(achse.position).negate();
  // Am Javelin bleibt das Modul an der Manschette des Wechselrohrs.
  const laser=a.laser=group(id==='javelin'?a.neu.traeger:sitz);laser.name='Laser';
  const v=laserOffset({id},a.side<0?'L':'R');
  laser.position.set(v.right*1000,a.height+v.up*1000,-a.front+v.back*1000);
  const pumpe=a.pump||a.neu?.pumpe;
  if(pumpe)a.pumplicht={teil:pumpe,start:pumpe.position.z,z:laser.position.z};
  bevel(laser,coal,0,0,29,23,21,52,4);
  if(v.right){
   const breite=({gaemse:45,lmg:43,g36c:35,murmeltier:66,s18:47,ksg:46,m60:47,cop357:25,martini:34,fg42:30,tkb059:33,ash12:32,gm94:52,neostead:36,piat:38,f2000:32,calico:34,lemat:28})[id]??(kitIds.includes(id)||id==='svd'?34:16);
   // Die Kartusche des Tasers wird links entnommen, die Leuchte sitzt
   // rechts. Der Steg reicht jeweils von der Leuchte nach innen.
   box(laser,iron,-(2+breite/2)*Math.sign(v.right),1,32,breite,22,32);
   // Die Distanzstücke greifen um den bestehenden Steg. Der geriffelte
   // Spannschuh bleibt auf der Aussenseite, auch am linken Paarmodell.
   if(['mp9','aa12','rotation','g36c'].includes(id)){
    const fuss=a.bruecke93=group(laser)
    fuss.name='Schienenbrücke'
    const seite=-Math.sign(v.right),l=id==='mp9'?32:43
    bevel(fuss,coal,seite*l/2,1,33,l,26,29,4)
    for(const y of [-11,13]){
     bevel(fuss,steel,seite*(l-12),y,33,23,6,39,3)
     for(let j=-1;j<=1;j++)box(fuss,iron,seite*(l-12),y*1.25,33+j*10,18,3,5)
    }
    for(const z of [21,45])screw(fuss,seite*13,0,z,3)
   }
  }
  else if(id==='gyrojet'){
   bevel(laser,iron,0,24,25,22,31,42,5)
   for(const x of [-1,1])screw(laser,x*11,28,31,3)
  }else if(id==='pistol'){
   // Langer Blockrahmen der P226 mit tieferer Schiene.
   bevel(laser,iron,0,17,25,20,24,39,3);
  }else box(laser,iron,0,13,25,20,14,39);
  for(const i of [-1,1])screw(laser,i*12,0,36);
  if(ids98.includes(id)){
   // Der Fuss greift auf den bisherigen Auflagepunkt zurück. Die kurze
   // Schwalbenschwanzführung dreht mit der Schiene, auch am linken Modell.
   const steg=a.sattel98=group(laser,0,0,31)
   steg.name='Modulaufnahme · Distanzschuh'
   bevel(steg,iron,0,0,0,32,16,30,3)
   for(const y of [-8,8]){
    box(steg,steel,0,y,0,29,3,23)
    for(const z of [-8,0,8])box(steg,coal,0,y*1.23,z,24,2,3)
   }
   screw(steg,0,0,15,4)
  }
  const led=a.led=group(laser);led.name='Laserdiode';
  barrel(led,iron,0,9,9,15);barrel(led,K,0,0,7,3);
  barrel(led,red,0,-2,5,3);box(led,red,-11*a.side,2,23,4,4,10);
  const licht=a.leuchte=group(laser);
  licht.name='Taschenlampe';
  if(id==='hs10'){
   // Der lange Lichtschacht verschwindet seitlich in der Frontschale.
   bevel(licht,0x444448,8*a.side,0,33,39,37,96,9);
   for(let j=0;j<5;j++)box(licht,iron,-12*a.side,0,19+11*j,4,24,4,.22);
  }else bevel(licht,coal,0,0,23,28,27,64,6);
  for(const z of [-9,-5,0])barrel(licht,steel,0,z,15,3);
  barrel(licht,K,0,-12,15,5);barrel(licht,0xffedc2,0,-15,12,3);
  ring(licht,nickel,0,0,-16,12,1.8);barrel(licht,0xfffdf5,0,-17,7,2);
  const bruecke=a.kombi=group(laser);
  bruecke.name='Kombimodul';
  bevel(bruecke,iron,0,-13,21,24,18,39,4);
  for(const i of [-1,1])box(bruecke,brass,i*12,-13,27,2,6,12);
 }
 a.points={};
 baueZubehoer29(a);
 for(const [name,key] of Object.entries({zubehoer:'Zubehör',beschlag:'Beschlag',schaft:'Schaft',geklappt:'Scharnier',optic:'Visier',silencer:'Mündung',laser:'Laser',fireMode:'Wahlhebel',akimbo:'Führung',zoom:'Optikturm',magazine:'Vorrat',load:'Munition',underLoad:'Unterlaufmunition',grip:'Griff',support:'Stütze',extra:'Ausbau',gehaeuse:'Gehäuse',vorderschaft:'Vorderschaft'})){
  const punkt=a.points[name]=group(b);punkt.name='Anker · '+key;punkt.userData.teil=name;
 }
 detailAnker(a)
 for(const [name,key] of Object.entries({muzzle:'Mündungsaufsatz',slide:'Schlitten',barrel:'Lauf',carrier:'Träger'})){
  const punkt=a.points[name]=group(name==='carrier'&&a.guard?a.guard:b);punkt.name='Anker · '+key;punkt.userData.teil=name;
 }
}
// Beim Ein- und Ausbau wechselt die sichtbare Aufnahme bereits während
// der Übergabe. Die feste Brücke bleibt vom Schlitten unabhängig.
export function visierSitz(a,teil){
 if(a.sport29){
  a.sport29.visible=!!teil&&teil===a.sights.reflex;
  a.optik.visible=!a.sport29.visible;
  if(a.sport29.visible)return a.sport29;
 }
 return a.optik;
}
export function einrichten(a,g,variant,view){
 // Bei den Kits und der MP9 sind im Paar beide Aufnahmen sichtbar.
 // Das Zielbild bleibt im Akimbo-Modus weiterhin deaktiviert.
 const {id}=a,haube=id==='mp9'&&ist29a(g.gehaeuse)&&g.optic==='dot';
 const active=g.akimbo&&!haube&&!kitStufe(g)?null:visierTeil(a,g.optic);
 const sight=!g.akimbo&&active?.y||a.ironY;
 a.sight=sight;
 a.sichtX=active?seitenversatz[id]||0:0;
 if(a.visierSteg)a.visierSteg.visible=!!active&&['kurzrahmen','kurzheck'].includes(g.gehaeuse);
 if(a.mechanik)a.mechanik.visible=!active;
 if(a.korn)a.korn.visible=!active;
 if(a.messing)a.messing.visible=variant==='prisma';
 if(a.optik){
  visierSitz(a,active);
  for(const optic of Object.values(a.sights))if(optic.g)optic.g.visible=optic===active;
  if(active?.lens){
   const u=active.lens.material.uniforms;
   u.viewport.value.set(view.width||1,view.height||1);
   u.lit.value=g.akimbo||view.menu||g.under?.active?0:Math.max(0,Math.min(1,(view.aim-.65)*3));
  }
 }
 if(a.laser){
  a.led.visible=mitLaser(g.laser);
  a.leuchte.visible=mitLicht(g.laser);
  a.laser.visible=a.led.visible||a.leuchte.visible;
  a.kombi.visible=g.laser==='combo';
  // Bei diesen Zweibeinen durchläuft der Stützfuss beim Ausschwenken
  // die untere Lichtachse. Nur die Brücke um die Laserachse wenden.
  const oben=a.kombi.visible&&g.support==='bipod'&&lichtOben.has(id);
  a.kombi.rotation.z=oben?PI:0;
  a.leuchte.position.y=a.kombi.visible?(oben?27:-27):0;
  a.laser.name=a.led.visible?'Laser':'Lichtmodul';
  if(id==='g28')a.laser.position.z=-a.front+g28Sitz(g);
  if(a.laser.visible){
   const v=laserOffset(g,a.side<0?'L':'R',variant);
   if(a.sattel98){
    const q=a.sattel98,dx=-(v.quer98||0),dy=v.tief98||0
    q.visible=!!(dx||dy)
    if(q.visible){
     const l=Math.hypot(dx,dy),reichweite=dx?Math.max(33,Math.abs(v.right*1000)-Math.abs(dx)-6):28
     const mitte=.5*(1+(reichweite-6)/l)
     q.position.set(dx*mitte,dy*mitte,31)
     q.rotation.z=Math.atan2(dy,dx)
     q.scale.x=(l+reichweite+6)/32
    }
   }
   if(a.bruecke93)a.bruecke93.visible=!!brueckenSitz93(g);
   a.laser.position.x=v.right*1000;
   a.laser.position.y=a.height+v.up*1000;
  }
 }
 zeigeZubehoer29(a,g);
 const z=rails[id]?.[0]??-68;
 a.points.optic.position.set(a.sichtX-3,sight,g.optic==='scope'?z+53:g.optic==='frame'?z-87:z);
 if(active?.zoomring)a.points.zoom.position.set(0,sight+32,z+71);
 else a.points.zoom.position.set(0,sight+44,id==='bow'?-36:variant==='prisma'?-110:id==='fern'?-82:-57);
 a.points.akimbo.position.set(-8,-42,31);
 if(a.messer)a.points.grip.position.set(id==='blade'?-18:-11,a.height,-17);
 else if(id==='quad'&&g.grip==='carry')a.points.grip.position.set(-74,245,-258);
 else a.points.grip.position.set(-18,id==='bar'?-62:-92,id==='bar'?-135:12);
 a.points.fireMode.position.copy(a.selector?.position||{x:-17,y:-17,z:-57});
 a.points.laser.position.copy(a.laser?.position||{x:0,y:0,z:-a.front*.74});
}
const lichtOben=new Set(['carbine','sg550','lmg','scar','m60','rifle','vss','svd']);
export function fernblick(scene){
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,transparent:true,
  uniforms:{aspect:{value:1},blend:{value:0},kind:{value:0},zoom:{value:0}},
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 p;uniform float aspect,blend,kind,zoom;
  void main(){
   vec2 q=p*vec2(max(aspect,1.),max(1./aspect,1.))/.836;
   float r=length(q),f=max(fwidth(r),.0008);
   vec3 ink=vec3(.029,.035,.04);
   if(r>=1.){
    float gloss=.065+.071*q.x-.047*q.y;
    float band=step(1.014,r)*(1.-step(1.051,r));
    float shine=step(1.043,r)*(1.-step(1.052,r));
    vec3 rim=kind==2.?vec3(.74):kind==3.?vec3(.85,.68,.43):vec3(.46,.49,.47);
    gl_FragColor=vec4(ink+vec3(band*gloss)+shine*rim,blend*.98);return;
   }
   vec2 a=abs(q);
   float tick=abs(fract((q.y+.05)*10.)-.5)*.1;
   float line=min(a.x,a.y);
   float mark=(1.-smoothstep(.0018,.003+f,line))*step(.018,r);
   mark=max(mark,step(.64,r)*(1.-smoothstep(.008,.008+f,line)));
   float led=1.-smoothstep(.005,.007+f,r);
   if(kind==1.||kind==2.){
    float angle=abs(q.y-a.x*.65);
    led=max(led,(1.-smoothstep(.003,.004+f,angle))*(1.-step(.076,a.x)));
    mark*=step(.168,a.x)+step(q.y,-.08);
    if(kind==2.)led=max(led,(1.-smoothstep(.003,.004+f,abs(r-.126)))*step(-.077,q.y));
   }
   if(kind==3.||kind==1.||kind==2.){
    mark=max(mark,(1.-smoothstep(.0014,.002+f,tick))*step(a.x,.059-.032*a.y)*step(.064,-q.y)*step(-.81,q.y));
    if(kind==3.)mark=max(mark,step(abs(fract(q.x*10.+.5)-.5),.021)*step(a.y,.024)*step(.07,a.x)*step(a.x,.6));
   }
   if(kind==5.){
    mark=(1.-smoothstep(.0008,.0013+f,line))*step(.012,r);
    mark=max(mark,(1.-smoothstep(.0007,.0013+f,tick))*step(a.x,.024)*step(.07,a.y)*step(a.y,.71));
    led=1.-smoothstep(.002,.004+f,r);
   }
   if(kind==6.){
    // Freies Zentrum und zwei Reihen seitlicher Haltemarken am langen Glas.
    mark=(1.-smoothstep(.0008,.0016+f,line))*step(.024,r);
    float hf=abs(fract((q.x+.05)*10.)-.5)*.1;
    mark=max(mark,(1.-smoothstep(.001,.002+f,hf))*step(a.y,.021)*step(.065,a.x)*step(a.x,.72));
    mark=max(mark,(1.-smoothstep(.001,.002+f,tick))*step(a.x,.027+(1.-zoom)*.04)*step(q.y,-.08)*step(-.67,q.y));
    led=1.-smoothstep(.0028,.004+f,r);
   }
   if(kind==8.){
    // Bei 1× ein offener Leuchtring, bei 6× eine feine Skala mit
    // versetzten Haltemarken. Der Bezugspunkt bleibt in der Bildmitte.
    float arc=(1.-smoothstep(.008,.011+f,abs(r-.163)))*step(-.093,q.y);
    float dash=(1.-smoothstep(.007,.01+f,a.y))*step(.215,a.x)*step(a.x,.31);
    float grid=(1.-smoothstep(.001,.002+f,line))*step(.019,r);
    float tier=floor(.5-q.y*10.);
    float width=.035+tier*.022;
    float ladder=(1.-smoothstep(.001,.002+f,tick))*step(a.x,width)*step(.08,-q.y)*step(-.63,q.y);
    float wind=abs(fract(q.x*10.+.5)-.5)*.1;
    float ticks=(1.-smoothstep(.001,.002+f,wind))*step(a.y,.024)*step(.08,a.x)*step(a.x,.56);
    mark=mix(mark*step(.38,r)*step(q.y,.01),max(grid,max(ticks,ladder)),zoom);
    led=max(led,(1.-zoom)*max(arc,dash));
   }
   if(kind==7.){mark=0.;led=0.;}
   if(kind==4.)mark=max(mark,(1.-smoothstep(.002,.003+f,abs(r-.155)))*step(-.14,q.y));
   float tint=.041+.55*smoothstep(.78,1.,r)+.053*zoom;
   vec3 rgb=mix(vec3(.12,.22,.24),ink,mark);
   rgb=mix(rgb,kind==2.?vec3(1.):vec3(1.,.163,.047),led);
   gl_FragColor=vec4(rgb,max(tint,max(led,mark))*blend);
  }`});
 const lens=new T.Mesh(new T.PlaneGeometry(2,2),material);
 lens.name='Okular';lens.visible=false;lens.frustumCulled=false;lens.renderOrder=51;scene.add(lens);
 return (g,variant,ratio,aim,stufe=g.zoom)=>{
  const blur=Math.max(0,Math.min(1,(aim-.74)/.23));
  lens.visible=blur>0&&!seitlich53(g)&&!g.under?.active&&!g.akimbo&&(g.optic==='scope'||g.optic==='variable'||g.optic==='prism'||g.optic==='thermal'||g.optic==='hybrid'&&g.zoom||g.optic==='side'&&!g.zoom);
  if(!lens.visible)return false;
  const u=material.uniforms;
  u.kind.value=g.id==='xm25'&&g.optic==='scope'?7:g.optic==='variable'?8:g.optic==='thermal'?2:g.optic==='prism'||g.optic==='side'||g.optic==='hybrid'?1:variant==='prisma'?(g.extra==='fine'?5:2):g.id==='m82'?3:g.id==='bow'?4:g.id==='fern'?6:0;
  u.aspect.value=ratio;u.blend.value=blur*blur*(3-2*blur);u.zoom.value=g.optic==='variable'?stufe:+!!g.zoom;
  return blur>=.43;
 };
}
