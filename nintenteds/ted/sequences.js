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
