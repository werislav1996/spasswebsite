// Each track blends postures already solved by the rig. Time is in seconds.
// Keys after the base pose add head pitch, yaw, roll, eyelid closure and independent ear swivel.
export const sequences={
  rise:['Aufstehen',[[0,'lie'],[.34,'stretch',.15],[.73,'arch',-.09],[1.16,'stand']]],
  settle:['Hinsetzen',[[0,'stand'],[.26,'crouch',.09],[.69,'sit',-.11],[1.06,'sit']]],
  fold:['Hinlegen',[[0,'sit'],[.43,'stretch',.15],[.85,'lie',.07],[1.24,'lie',-.04,0,.03,.19]]],
  stroll:['Langsam gehen',[[0,'walk',.06,-.22],[1.2,'walk',.13,.28],[2.4,'walk',.06,-.22]],true],
  glance:['Seitlich schauen',[[0,'sit'],[.27,'sit',0,.63],[1.9,'sit',.07,.66,-.13],[2.5,'sit']]],
  listen:['Ein Ohr zum Geräusch',[[0,'stand'],[.17,'stand',0,0,0,0,.49],[.48,'stand',0,.42,.08,0,.6],[1.4,'stand',-.07,.32],[2,'stand']]],
  bellyUp:['Auf den Rücken rollen',[[0,'lie'],[.63,'side'],[1.32,'backSleep',-.25,.28,0,-.74],[2.44,'backSleep',-.2,0,.09,-.85],[3.1,'backSleep',-.2,0,.09,-.85]]],
  coil:['Eingerollt schlafen',[[0,'lie'],[.54,'curlPaws',.1,-.43],[1.31,'sleep',.03,-.86,.22],[3,'sleep',.01,-.77,.21]]],
  pawPillow:['Kopf auf die Pfoten',[[0,'lie'],[.53,'lie',.13,0,.12,.44],[1.27,'nap',.05,.07,.1],[2,'nap',.02,.07,.05]]],
  dreamTail:['Schwanzzucken im Schlaf',[[0,'sleep'],[.4,'dream',.01,0,0,0,.14],[.67,'sleep'],[.91,'sleep',0,0,.04,0,-.19],[2.9,'sleep']],true],
  openEyes:['Augen langsam öffnen',[[0,'sleep'],[.6,'nap',-.06,0,-.05,-.18],[1.27,'lie',0,0,-.06,.51],[2.75,'lie',-.04]]],
  turnSleep:['Schlafposition wechseln',[[0,'sleep'],[.55,'dream',-.11],[1.29,'sideSleep',0,.2,.17],[2.1,'sideSleep']]],
  track:['Spielzeug fixieren',[[0,'stand'],[.46,'crouch',-.11,-.31],[1.01,'crouch',-.04,.39],[1.67,'wiggle',-.07,-.09],[2.26,'crouch']]],
  pounce:['Sprung vorbereiten',[[0,'stand'],[.17,'crouch',-.2],[.36,'wiggle',-.15],[.55,'crouch',-.07]]],
  ascend:['Auf ein Möbel springen',[[0,'crouch',-.26],[.2,'stand',-.31],[.46,'stand',.11],[.65,'crouch',.21],[.95,'stand']]],
  descend:['Von einem Möbel springen',[[0,'creep',.26],[.22,'stand',.39],[.56,'stand',.1],[.73,'crouch',.18],[1.04,'stand']]],
  feather:['Nach der Feder greifen',[[0,'crouch',-.29],[.21,'catch',-.32,.2],[.49,'catch',-.14,-.3],[.75,'paw',.21],[1.08,'stand']]],
  tunnelRun:['Durch den Tunnel',[[0,'creep',.16],[.31,'run',.06],[.81,'run',.14],[1.38,'creep',.11],[1.68,'stand']]],
  foodSniff:['Am Napf schnuppern',[[0,'stand'],[.4,'sniff',.13,.08],[.66,'sniff',.19,-.12],[.92,'sniff',.12,.04],[1.25,'sniff',.09]]],
  nuzzle:['Gegen den Finger drücken',[[0,'sit'],[.35,'rub',-.14,.12,-.12,.42],[1.17,'cheek',-.22,-.14,.16,.61],[1.8,'sit',-.14,0,0,.21]]],
  handSniff:['Hand beschnuppern',[[0,'sit'],[.46,'stand',-.18,-.21],[.85,'sniff',-.32,.09],[1.35,'sniff',-.26,-.12],[1.98,'stand',-.11]]]
};
export const sequenceNames=Object.fromEntries(Object.entries(sequences).map(([id,[name]])=>[id,name]));
export function sample(id,t){
  const seq=sequences[id];if(!seq)return null;
  const [,keys,loop]=seq;
  const end=keys.at(-1)[0];t=loop?t%end:Math.min(t,end);
  let i=1;while(i<keys.length-1&&t>keys[i][0])i++;
  const a=keys[i-1],b=keys[i];
  const u=Math.max(0,(t-a[0])/(b[0]-a[0])),k=u*u*(3-2*u);
  const track=j=>(a[j]||0)*(1-k)+(b[j]||0)*k;
  return {a:a[1],b:b[1],k,pitch:track(2),yaw:track(3),roll:track(4),lid:track(5),ear:track(6)};
}

// Smooth opening and closing of a single gesture. The two ramps may have
// different durations, as the return is usually slower than the reach.
export function ease(t,a,b){
  const k=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return k*k*(3-2*k);
}
export function pawCare(time,washing){
  const t=time%2.42;
  // Two short licks before a pass in front of the ear, then back to the floor.
  const pulse=(at,len)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(t-at)/len)))**2;
  const lift=ease(t,.04,.47)*(1-ease(t,1.49+.44*washing,1.99+.38*washing));
  const up=ease(t,.99,1.42),down=ease(t,1.48,1.94);
  const wipe=up*(1-down)*washing;
  const wet=ease(t,.32,.45)*(1-ease(t,.95,1.13)*washing)*(1-ease(t,1.34,1.49));
  const lick=pulse(.43,.206)+pulse(.747,.192)+(1-washing)*pulse(1.09,.21);
  return {lift,wet,wipe,lick,outward:4*up*(1-up)*washing,pass:4*down*(1-down)*washing};
}

// A local jump belongs to the takeoff, even if the next action starts in the air.
// Route jumps are already integrated in world space by the actor.
export function jumpMotion(){
  let elapsed=2,height=0,start=0,duration=0,reach=0;
  return (action,changed,dt,route)=>{
    if(changed&&elapsed>=start+duration&&!route&&['jump','highJump','ascend','descend'].includes(action)){
      height=action==='highJump'?.57:action==='jump'?.28:.38;
      start=action==='ascend'||action==='descend'?.1:.16;
      duration=height>.4?.72:.635;elapsed=0;
    }
    if(route)elapsed=2;
    elapsed+=dt;
    const f=Math.max(0,Math.min(1,(elapsed-start)/duration||0));
    const arc=4*f*(1-f);
    const settle=elapsed-start-duration;
    const load=elapsed<start?Math.sin(Math.PI*elapsed/start)**2:0;
    const absorb=settle>0?ease(settle,0,.075)*(1-ease(settle,.075,.26)):0;
    reach=arc*(.87+.13*Math.sin(Math.PI*f));
    return {y:height*arc,load,absorb,reach,progress:f};
  };
}
