// Alle Wege werden aus gespeichertem Startzeitpunkt und Aktionsphase
// rekonstruiert. Dasselbe Bild gilt nach Pause, Laden und Handwechsel.
import {menge,behalten} from './arms-ladung.js';
import {capacity} from './ausruestung.js';
const PI=Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const ramp=(t,a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)};
const pulse=(u,a,b,c,d)=>ramp(u,a,b)*(1-ramp(u,c,d));
const ansichten={
 // Länge beim Präsentieren, Höhe, Drehung, Akzent beim Ablegen, Kippung
 g18:[255,9,.74,-.32,.61],b93:[293,7,.94,-.44,.42],mp7:[337,9,.91,.32,-.45],vector:[408,4,.84,.37,-.81],
 p90:[406,37,.91,-.28,-.63],bizon:[526,14,.76,-.35,.69],scar:[557,10,1.06,.59,-.51],aug:[521,15,.81,.39,.54],
 famas:[540,26,.79,.47,-.53],g36c:[537,7,.99,.52,.5],vss:[555,17,.91,-.47,.28],spas:[585,31,1.04,.51,-.95],
 aa12:[590,20,.76,.35,.56],m60:[716,27,.86,.61,-.47],mg42:[769,31,.84,.73,-.37],harpoon:[610,12,1.07,.38,.76]
};
export function bewegungen(carry,poses,strikes){
 for(const [id,[l,h,r,k,roll]] of Object.entries(ansichten)){
  carry[id]=[l*.19,.14+l*.00049,k];
  poses[id]=[[l*.236,-h,-l,.141,1.219,.074],[l*.217,13-h,-l*.975,-.021,r,roll]];
  strikes[id]=[[176,-158,-l*.72,-.174,.34,k*.42],[118,-53,-l*.79-148,.168,1.231,roll*.69]];
 }
}
export function sonderWechsel(a,g,r,p,zeigen){
 const {mag,spare,id,magHome:[x,y,z]}=a;
 if(r?.kind==='koppeln'){
  // Der volle Anschlag liegt bei .69. Die beiden Körper verlassen die
  // Aufnahme gemeinsam, wechseln erst ausserhalb seitlich den Platz.
  const hub=pulse(p,.094,.34,.48,.69),schub=ramp(p,.32,.501),ein=p<.69;
  const seite=r.initialZweitAktiv?-1:1;
  mag.visible=true;spare.visible=false;
  mag.position.set(x+49*seite*(ein?schub:schub-1),y-99*hub,z+17*hub);
  mag.rotation.set(.13*hub,.08*hub,-.18*seite*hub);
  zeigen(a.feeder,g.mag,g);return true;
 }
 if(!r||id!=='p90'&&id!=='bizon'&&id!=='m60'&&id!=='mg42')return false;
 const oben=id==='p90',schnecke=id==='bizon',gurt=!oben&&!schnecke;
 const verriegelt=gurt?.76:.69,vorher=p<verriegelt;
 const side=a.side,initial=side<0?r.initialLeft:r.initial;
 const abwurf=!gurt&&(!initial||r.fast);
 const raus=ramp(p,gurt?.232:.145,abwurf?.32:.359),rein=1-ramp(p,gurt?.399:.389,gurt?.56:verriegelt);
 mag.visible=p<(abwurf?.32:.36)||!vorher;spare.visible=p>.386&&vorher;
 for(const [teil,q] of [[mag,vorher?raus:0],[spare,rein]]){
  const los=abwurf&&teil===mag
  const frei=gurt?q:ramp(q,.18,.84)*(los?(oben?.39:.21):1),bogen=Math.sin(PI*frei),quer=teil===spare?-1:1;
  if(oben){
   // Über die feste Führung heben, dann links am Gehäuse vorbeiführen.
   teil.position.set(x-side*298*frei,y+77*ramp(q,0,.225)+42*bogen-386*ramp(q,.51,1),z+42*frei);
   teil.rotation.set(.07*bogen,-side*.27*frei,side*.36*quer*bogen);
  }else if(schnecke){
   teil.position.set(x-side*186*frei,y-65*q-211*frei,z+35*frei-42*bogen);
   teil.rotation.set(.31*bogen,side*.24*frei,side*.47*quer*bogen);
  }else{
   teil.position.set(x-167*frei,y-102*q-353*frei,z+67*frei);
   teil.rotation.set(.19*frei,-.28*bogen,.23*quer*bogen);
  }
 }
 zeigen(a.feeder,vorher?initial:side<0?g.left:g.mag,g);
 if(spare.visible)zeigen(a.spareFeeder,Math.min(capacity(g),(r.fast?0:behalten(r,side<0))+menge(g)),g);
 return true;
}
export function bewegteSerie(a,g,v,hitze){
 const {rp,age,weight,u,view,loading,reload}=v,{id,body}=a;
 if(!(id in ansichten))return;
 const pruefen=v.pruefen;
 if(a.selector)a.selector.rotation.x=({pump:-.61,auto:.59,single:-.35,burst:.09})[g.fireMode]??0;
 if(a.marteau)a.marteau.rotation.x=-.39+.83*pulse(age,0,.019,.024,.081);
 if(a.schlittengewicht){
  a.schlittengewicht.position.y=-34-52*pulse(age,.003,.024,.031,.056)+7*pulse(age,.056,.073,.082,.125);
  body.rotation.z+=.037*view.amount*pulse(age,0,.024,.039,.084);
 }
 if(a.pump){
  // Die SPAS lädt Patronen einzeln. Die linke Hand bleibt am Ladefenster.
  a.charger.position.z=a.slide.position.z;
 }else if(a.charger){
  // Beim Gurt zuerst den Deckel verriegeln, dann den Hebel bis
  // boltBack zurückziehen und zusammen mit dem Verschluss freigeben.
  const spann=v.leer?(a.gurtDeckel?pulse(rp,.842,.89,.899,.938):pulse(rp,.774,.823,.84,.9)):0;
  a.charger.position.z=55*spann+16*pruefen;
  if(spann&&a.slide)a.slide.position.z=Math.max(a.slide.position.z,55*spann);
 }
 if(a.gurtDeckel){
  // Auch beim Umbau in der Werkstatt muss der Gurt aus der Führung,
  // bevor die Hand zum Behälter unter dem Deckel greifen kann.
  const montage=view.install,einbau=montage&&montage.before.magazine!==montage.after.magazine;
  const t=einbau?montage.phase:rp,wechsel=reload||einbau;
  const neu=wechsel&&t>=.53&&t<(einbau?.69:.76),alt=wechsel&&t<.53;
  const bestand=!neu?g.mag:einbau?Math.min(capacity({id,...montage.after}),montage.initial):Math.min(capacity(g),menge(g)+behalten(reload));
  const band=neu?1-ramp(t,.56,.633):0,weg=alt?ramp(t,.19,.34):0;
  a.gurtDeckel.rotation.x=-1.36*Math.max(pruefen*.73,pulse(t,.07,.188,.636,.76));
  for(const [j,p] of a.patronen.entries()){
   p.visible=(!alt||t<.34)&&j<bestand;
   const last=Math.max(0,j-6);
   p.position.set(-21-Math.min(6,j)*13-91*(band+weg)+13*pulse(age,0,.012,.023,.057),36-last*14+59*(band+weg),-172);
  }
  if(a.temperatur){a.temperatur.visible=hitze>.03;a.temperatur.scale.z=Math.max(.02,hitze);}
  body.position.z-=83*loading+58*view.run;body.rotation.y+=.22*loading;
 }
 if(id==='p90'){
  body.rotation.z+=a.side*.78*loading;body.position.y-=83*loading;
  body.position.z-=57*loading;
  if(!reload)a.mag.position.y+=24*pruefen;
 }
 if(!reload&&a.mag&&!view.install&&id!=='p90'&&!a.gurtDeckel){
  if(id==='bizon')a.mag.position.z+=22*pruefen;
  else if(!['scar','vss','g18','b93'].includes(id))a.mag.position.y-=17*pruefen;
 }
 if(id==='aug'||id==='famas'){
  // Beim Bullpup weicht die Schulter aus. Das Magazin läuft hinter der Hand.
  body.position.z-=(id==='aug'?142:151)*loading;body.rotation.y+=(id==='aug'?.49:.43)*loading;
  body.position.x-=57*loading;body.rotation.z-=.19*loading;
 }
 if(id==='spas'&&g.fireMode==='single')body.rotation.x+=.028*pulse(age,.023,.051,.09,.19);
 if(a.harpune){
  const ein=1-ramp(rp,.42,.77),aus=ramp(rp,.11,.32);
  const alt=reload&&reload.initial>0&&rp<.32;
  const weg=reload?(alt?aus:ein):0;
  a.harpune.visible=reload?!!alt||rp>=.41:!!g.mag;
  a.harpune.position.set(-136*weg,79*weg+29*Math.sin(PI*weg),155*weg);
  a.harpune.rotation.set(.08*weg,-.335*weg,.16*weg);
  a.ladehebel.rotation.x=-.91*Math.max(pruefen*.6,pulse(rp,.129,.32,.354,.51));
  body.rotation.z+=.63*loading;body.position.z-=64*loading;
 }
}
export function serienHand(a,g,v,off,track){
 if(v.view.menu||v.view.strike)return;
 const montage=v.view.install,einbau=montage&&a.gurtDeckel&&montage.before.magazine!==montage.after.magazine;
 if(montage?!einbau:!v.reload)return;
 const t=einbau?montage.phase:v.rp,wechsel=pulse(t,.073,.17,.706,.804);
 if(a.gurtDeckel){
  const neu=t>=.38&&t<(einbau?.69:.76);
  const magazin=einbau?(t<.38?montage.before:montage.after).magazine:g.magazine;
  const ort=magazin==='drum'?a.holds.drum:[-49,-72,0];
  track(off.g,a.gurtDeckel,-27,18,219,.13,.35,.39,Math.max(pulse(t,.02,.074,.19,.256),pulse(t,.621,.69,.764,.861)));
  track(off.g,neu?a.spare:a.mag,...ort,.06,.31,.74,pulse(t,.167,.25,.588,.648));
  track(off.g,a.patronen[4],-18,6,0,.04,.31,1.23,pulse(t,.535,.604,.63,.699));
  if(einbau)return;
 }
 if(v.reload.kind==='koppeln'){
  const richtung=v.reload.initialZweitAktiv?-1:1;
  // Der Anschlag wechselt im selben Bild die Bezugsseite um 49 mm.
  track(off.g,a.mag,-19+(t>=.69?richtung*49:0),-87,21,.19,.14,.43,wechsel);return;
 }
 if(a.harpune){
  track(off.g,a.ladehebel,-19,-51,-68,.04,.17,1.33,pulse(t,.032,.124,.34,.44));
  track(off.g,a.harpune,-19,21,-153,.14,.33,1.18,pulse(t,.402,.47,.77,.893));return;
 }
 if(a.id==='p90'||a.id==='bizon'){
  const oben=a.id==='p90',bereit=ramp(t,.316,.41);
  const fassen=(teil,gewicht)=>track(off.g,teil,-a.side*22,oben?16:-21,25,.06,.241,oben?-1.39:1.26,gewicht);
  fassen(a.mag,wechsel);
  if(t<.69&&bereit)fassen(a.spare,wechsel*bereit);
  const halten=pulse(t,.113,.17,.319,.365)+pulse(t,.381,.412,.69,.753);
  off.thumb.rotation.x-=.39*halten;
  off.finger.rotation.x+=.39*wechsel-.58*halten;
 }
 if(a.spannpunkt&&!a.pump&&v.leer){
  const griff=a.gurtDeckel?pulse(t,.76,.842,.938,1):pulse(t,.698,.774,.90,.985);
  track(off.g,a.charger,...a.spannpunkt,.13,.18,.87,griff);
 }
}
