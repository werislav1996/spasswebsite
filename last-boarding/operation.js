'use strict';
// All three sets use terminal coordinates and the same input, clock and checkpoints.
// Their origins are farther apart than the camera's far plane.
window.boardingOperation=(()=>{
  const base={tower:-300,hall:-600,apron:-900};
  const beats={
    tower:[
      ['Mit Ted ans Towerpult',0,-.65,1.32,.45,'power'],
      ['Notstrom an der linken Wand einschalten',-4.08,1.28,1.12,.76,'storm'],
      ['Ortung am Fenster übernehmen',0,-.66,1.36,.83,'signal'],
      ['Zurück zum Aufzug',0,4.42,1.02,.3,'belt']
    ],
    hall:[
      ['Links an den Förderbändern entlang',-5.29,5.28,1.04,0],
      ['Den markierten Frachtkoffer prüfen',0,5.3,1.13,.64,'empty'],
      ['Rechts zum Wartungsgang',5.25,5.35,1.05,0,'jam'],
      ['Bandstopp am Wandpult aufheben',5.28,-10.7,1.25,.67,'outside'],
      ['Durch die Frachtschleuse',5.24,-17.8,1.23,.31]
    ],
    apron:[
      ['Ted bis zum Tankwagen folgen',-7.9,4.05,1.63,0,'jet'],
      ['Zwischen den Frachtpaletten hindurch',3.12,4.1,1.33,0],
      ['Zum Bodenpersonal an der Maschine',3.1,-7.9,1.41,0,'ramp'],
      ['Über die Servicetreppe zu B7',-3.82,-15.65,1.43,.35]
    ]
  };
  const start={tower:[0,4.73,0],hall:[-5.28,-10.2,Math.PI],apron:[-7.9,13.3,0]};
  const limits={tower:[-4.73,4.73,-1.13,5.38],hall:[-5.98,5.98,-18.6,6.38],apron:[-13.8,13.8,-17.3,15.1]};
  const cargo=[[-1,9,7,3],[-10,-2,5,4],[-1,-2,4.6,5],[9,1,5,6],[9,-11,4,3],[-8,-12,5,3]];
  const bounds=k=>{const [l,r,a,b]=limits[k];return [l,r,base[k]+a,base[k]+b];};
  function open(k,x,z){
    const [l,r,a,b]=limits[k];z-=base[k];
    if(x<l||x>r||z<a||z>b)return false;
    if(k==='tower')return z<2.62||Math.abs(x)<1.42;
    if(k==='hall')return z>4.4||Math.abs(x)>4.53;
    if(Math.abs(x+12.5)<1.49&&z>5.31&&z<13.52)return false;
    return !cargo.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.29&&Math.abs(z-v)<d/2+.29);
  }
  function task(s){
    const [label,x,z,r,hold,voice]=beats[s.sector][s.beat];
    return [label,x,z+base[s.sector],r,hold,voice];
  }
  function valid(s){
    return !s.sector||(Object.hasOwn(beats,s.sector)&&Number.isInteger(s.beat)&&!!beats[s.sector][s.beat]);
  }
  return {base,start,beats,task,bounds,open,valid,cargo};
})();
