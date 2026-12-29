// Die drei Ausgaben teilen mit den bisherigen Waffen den Griffursprung.
// Patronen im Sechser bleiben an der zugehörigen Kammer, der Rotationsdruck
// erhält dagegen einen komplett austauschbaren Behälter.
import {PI,K,coal,iron,steel,nickel,white,brass,red,group,box,barrel,bevel,ring,oval,rod,cyl,screw,wear,legend} from './arms-mesh.js';
const tief=0x28343e,rauch=0x526475,sand=0xb8a066,gelb=0xffbd33,lack=0x4d604f,rot=0xdf3b29;
const seiten=[-1,1];
function teil(g,name,...pos){
 const p=group(g,...pos);p.name=name;return p;
}
function kennung(g,name,x,y,z,l,h,c=0xfff4d6){
 for(const k of seiten)legend(g,name,k*x,y,z,l,h,k*PI/2,0,c);
}
function gleitstueck(a,x,y,z,d){
 const g=a.slide=teil(a.body,'Verschluss');
 box(a.body,K,x,y,z-4,4,20,d+16);
 bevel(g,nickel,x+1,y,z,5,15,d,3);
 rod(g,steel,[x,y,z-d*.44],[x+26,y,z-d*.44],5);
 barrel(g,coal,y,z-d*.44,7,23,x+26);
 return g;
}
function eagle(a,{ironSights,witness}){
 const g=a.body;
 // Feststehender Lauf über dem schweren, abgeschrägten Schlitten.
 bevel(g,tief,0,-13,-60,50,34,180,8);
 bevel(g,iron,0,-11,-144,43,24,88,6);
 const b=a.lauf=teil(g,'Polygonlauf');
 bevel(b,steel,0,18,-163,50,51,145,11);
 bevel(b,iron,0,35,-157,37,16,158,5);
 barrel(b,coal,17,-230,17,24);barrel(b,K,17,-243,12,5);
 ring(b,nickel,0,17,-245,14,1.8);
 barrel(b,steel,-5,-187,13,94);barrel(b,iron,-5,-235,10,6);
 for(let i=0;i<7;i++)box(b,coal,0,43,-105-i*17,32,4,8);
 const s=a.slide=teil(g,'Schwerer Schlitten');
 bevel(s,nickel,0,14,-41,54,51,162,12);
 bevel(s,steel,0,32,-29,43,21,128,7);
 box(s,K,0,41,-66,21,5,44);
 bevel(s,tief,0,6,31,41,34,23,8);
 barrel(s,steel,13,43,10,6);barrel(s,K,13,47,5,3);
 const hammer=a.dog=teil(g,'Schlagstück',0,2,42);
 bevel(hammer,coal,0,4,8,17,27,15,4);
 for(let j=0;j<4;j++)box(hammer,steel,0,13+j*2.8,12+j*3,19,4,5);
 for(const k of seiten){
  bevel(g,tief,k*23,-20,-8,9,32,76,5);
  box(g,iron,k*27,-7,-14,5,8,54);
  for(const z of [-29,6])screw(g,k*27,-10,z,4);
  for(let i=0;i<9;i++)box(s,iron,k*27,14,30-i*6,3,26,3,-.26);
  box(s,tief,k*27,20,-36,4,9,53);
  box(s,red,k*29,20,-26,3,5,8);
  box(s,iron,k*27,7,-77,2,17,46);
  box(b,tief,k*25,16,-170,2,18,108);
  box(b,sand,k*26,30,-213,3,13,16,-.2);
  wear(s,27.1*k,-1,-26,99,741+k,steel,white);
 }
 box(s,K,27*a.side,15,-70,3,22,64);
 barrel(s,brass,13,-74,7,34,23*a.side);
 kennung(b,'D E    /    50',26.5,16,-170,92,14);
 // Die Kimme sitzt auf dem Schlitten. Das Korn bleibt vorn am festen Lauf.
 a.korn=ironSights(s,17,-210,59,b);
 const m=a.mag=teil(g,'Magazin',0,-110,16);
 bevel(m,iron,0,45,0,33,98,49,5);bevel(m,coal,0,-10,0,46,20,57,6);
 box(m,sand,0,-12,29,31,4,3);
 const r=teil(m,'Zubringerpatrone',0,98,0);
 barrel(r,brass,0,2,7,31);oval(r,0xc58238,0,0,-14,7,7,11);
 witness(m,7,-17.2*a.side,84,-2,78,21);
 Object.assign(a,{front:246,height:17,sight:59,off:[-32,-69,-17],magHome:[0,-110,16],magHold:[-17,-9,0]});
}
function sechser(a,{ironSights,stock}){
 const g=a.body;
 stock(g,'gl');bevel(g,lack,0,-5,-21,72,76,137,12);
 bevel(g,coal,0,46,-158,51,21,333,6);
 for(let j=0;j<19;j++)box(g,iron,0,60,-j*16,39,10,9);
 for(const k of seiten){
  bevel(g,iron,k*28,21,-143,9,26,211,5);
  rod(g,coal,[k*28,-2,-23],[k*34,-55,-65],9);
  box(g,gelb,k*36,-3,-36,4,7,53);screw(g,38*k,17,-63,8);
 }
 barrel(g,lack,8,-357,41,214);
 for(let j=0;j<9;j++)barrel(g,coal,8,-302-13*j,46,8);
 barrel(g,K,8,-471,44,18);barrel(g,iron,8,-482,31,6);barrel(g,K,8,-486,27,4);
 ring(g,nickel,0,8,-484,36,2.5);
 bevel(g,tief,0,-48,-343,51,55,82,9);
 for(let j=0;j<6;j++)box(g,iron,0,-44,-308-j*13,54,38,5,-.2);
 const arm=a.swingArm=teil(g,'Trommelarm',-28,-80,-260);
 barrel(g,steel,-80,-260,14,29,-28);
 rod(arm,steel,[0,0,0],[28,33,0],12);
 barrel(arm,coal,33,65,13,144,28);
 const z=a.trommel=teil(arm,'Sechsertrommel',28,33,92);
 barrel(z,coal,0,0,74,139);barrel(z,lack,0,0,80,111);
 for(const p of [-67,64]){barrel(z,tief,0,p,81,14);ring(z,steel,0,0,p,80,3.7);}
 barrel(z,steel,0,74,20,9);barrel(z,coal,0,83,14,12);
 a.slots=[];
 for(let i=0;i<6;i++){
  const alpha=i*PI/3,p=teil(z,'Kammer '+(i+1),55*Math.sin(alpha),55*Math.cos(alpha),0);
  p.rotation.z=-alpha;
  barrel(p,lack,0,0,28,144);barrel(p,K,0,74,23,7);
  ring(p,nickel,0,0,77,23,1.3);
  for(const zz of [-40,32])box(p,coal,0,27,zz,15,5,38);
  box(p,gelb,0,28,-6,14,5,19);
  for(let j=0;j<=i;j++)box(p,iron,-9+j*3.6,28,50,2,4,14);
  const shell=teil(p,'Hülsenboden',0,0,77);
  barrel(shell,brass,0,0,20,9);barrel(shell,coal,0,4,9,5);
  const live=teil(shell,'Geladen');
  barrel(live,nickel,0,8,6,5);barrel(live,gelb,0,11,3.4,3);
  const mark=teil(p,'Ladestreifen');
  box(mark,gelb,0,28,30,10,5,34);
  a.slots.push({p,shell,live,mark});
 }
 const round=a.wurf=teil(z,'Einzelladung');
 barrel(round,brass,0,0,20,80);barrel(round,nickel,0,39,21,11);
 barrel(round,coal,0,46,10,4);barrel(round,rot,0,-36,20.2,16);oval(round,gelb,0,0,-52,19,19,22);
 a.release=teil(g,'Trommelsperre',-37,20,-44);
 box(a.release,steel,-8,0,-23,15,12,56);box(a.release,rot,-12,0,-46,15,22,17);
 bevel(g,iron,0,50,-427,18,35,18);bevel(g,coal,0,49,21,36,36,17);
 bevel(g,iron,0,44,13,25,11,28,3);
 ironSights(g,19,-426,78);
 kennung(g,'06',37,0,9,27,21,0xffd036);
 Object.assign(a,{front:488,height:8,sight:78,off:[-22,-64,-343]});
}
function rotation(a,{ironSights,stock}){
 const g=a.body;
 stock(g,'rotation');
 bevel(g,rauch,0,-7,-79,70,91,234,13);
 bevel(g,tief,0,35,-121,56,23,328,9);
 bevel(g,iron,0,-19,-151,76,74,95,10);
 for(let j=0;j<18;j++)box(g,iron,0,49,20-j*15,42,9,9);
 a.lauf=group(g);
 barrel(a.lauf,iron,11,-363,22,354);barrel(a.lauf,coal,11,-535,26,49);
 barrel(a.lauf,K,11,-562,19,7);ring(a.lauf,nickel,0,11,-560,21,2);
 barrel(g,tief,-25,-319,15,232);
 bevel(g,coal,0,-3,-318,61,69,183,8);
 for(const k of seiten){
  box(g,iron,k*34,-6,-314,6,34,166);
  for(let i=0;i<10;i++)box(g,tief,k*37,3,-249-i*15,6,28,8,.27);
  for(const z of [17,-79,-188])screw(g,36*k,13,z,5);
  for(let j=0;j<4;j++)box(g,steel,k*34,16,-198-j*21,4,8,12);
  box(g,rot,k*36,-21,-81,4,12,36,-.26);
  wear(g,k*35,-26,-128,97,343+k);
 }
 gleitstueck(a,36,11,-81,93);
 bevel(g,iron,0,36,-486,19,57,19,6);
 bevel(g,tief,0,43,13,39,35,27,5);
 for(let j=0;j<4;j++)barrel(g,steel,11,-488+j*19,23,6);
 ironSights(g,14,-485,71);
 for(const k of seiten){
  // Abgesetzter Magazintrichter und zwei Schultern am langen Handschutz.
  bevel(g,tief,34*k,-42,-142,11,25,98,5);
  for(const z of [-188,-97])screw(g,40*k,-41,z,4);
  bevel(g,rauch,34*k,-27,-316,9,16,178,4);
  rod(g,iron,[k*18,-29,-405],[k*16,-8,-431],6);
 }
 for(const z of [-396,-243])bevel(g,coal,0,-1,z,75,79,12,10);
 ring(g,coal,0,64,-484,14,4);
 kennung(g,'ROTATION',36.4,0,-138,86,15);
 Object.assign(a,{front:565,height:11,sight:71,off:[-25,-45,-324],magHome:[0,-51,-139],magHold:[-54,-97,4]});
 a.mag=group(g,...a.magHome);
}
export const arsenal={eagle,sechser,rotation};

export function drum(g,n){
 const r=n===20?98:78,c=n===20?rauch:tief,y=-r-19;
 bevel(g,coal,0,-15,0,42,59,75,7);
 barrel(g,c,y,0,r,93);
 for(const z of [-46,46]){
  barrel(g,coal,y,z,r+3,9);barrel(g,c,y,z*1.13,r-8,8);ring(g,steel,0,y,z*1.18,r-13,3);
  barrel(g,iron,y,z*1.27,r*.39,10);barrel(g,coal,y,z*1.39,r*.31,8);
 }
 const round=teil(g,'Zubringerpatrone');barrel(round,rot,6,0,9,55);barrel(round,brass,6,29,10,10);
 const panel=teil(g,'Sichtpatronen');
 for(let i=0;i<n;i++){
  const a=2*PI*i/n,x=(r-23)*Math.sin(a),h=y+(r-23)*Math.cos(a);
  box(g,coal,Math.sin(a)*r,y+r*Math.cos(a),0,13,6,87,0,0,-a);
  barrel(g,K,h,56,10,6,x);
  barrel(panel,brass,h,59,7.7,6,x);barrel(panel,nickel,h,63,3.2,3,x);
  if(!i)panel.userData.indices=panel.userData.build.i.length;
 }
 legend(g,n+'',0,y,69,37,27,0,0,n===20?'#e4bc64':'#ff7254');
 for(const k of seiten)box(g,k>0?steel:rot,r*k,y,-10,7,33,38);
}
