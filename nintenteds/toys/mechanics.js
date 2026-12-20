// Alle Längen in Metern, Geschwindigkeiten in m/s. Höhen liegen über dem Parkett.
export const toyNames = [
  'Wollknäuel', 'Kleiner Ball', 'Tennisball', 'Federangel', 'Spielzeugmaus',
  'Raschelball', 'Karton', 'Katzentunnel', 'Spielzeugkäfer', 'Spielzeugfisch',
  'Stofftier', 'Leckerli-Puzzle', 'Spielkissen', 'Klingelball', 'Spielzeugring',
  'Kratzbrett', 'Hängefeder', 'Lichtpunkt', 'Springball', 'Fummelteppich',
];
export const gameNames = [
  'Federjagd', 'Ballspiel', 'Kartonversteck', 'Leckerli-Suche',
  'Hindernisparcours', 'Seifenblasen', 'Tricktraining', 'Fotomissionen',
];
export const trickNames = [
  'Sitz', 'Platz', 'Pfote geben', 'Andere Pfote', 'Umdrehen', 'Aufrichten',
  'Reifensprung', 'Kissensprung', 'Ball bringen', 'Rolle', 'Herkommen', 'Zur Markierung',
];
export const missionNames = [
  'Beim Gähnen', 'Augen zu', 'Auf der Fensterbank', 'Mit dem Ball', 'Im Karton eingeschlafen',
];

// Stärke des Rückpralls, Rollwiderstand, Gewicht und die Vorliebe sind voneinander unabhängig.
// Bindung und gespeicherte Lieblingsstücke fliessen erst in die Entscheidung zum Anpirschen ein.
const rows = [
  // Radius, Masse (g), Rückprall, Reibung, Reiz, Klang, Reaktion, Handhabung
  [.080,  44, .19, 1.44, .84, 'rustle', 'bat', 'Wische, um die Wolle abzurollen.'],
  [.062,  35, .57,  .82, .85, 'ball', 'bat', 'Wirf den Ball mit einer Wischbewegung.'],
  [.070,  59, .72,  .62, .73, 'impact', 'bat', 'Wische für einen weiten Wurf.'],
  [.047,  13, .11,  .60, .98, 'feather', 'catch', 'Ziehe die Feder in kleinen Bögen an Ted vorbei.'],
  [.046,  28, .08, 2.54, .96, 'mouse', 'carry', 'Tippe für eine kurze Mäuseflucht.'],
  [.066,  17, .27, 2.37, .89, 'paper', 'kick', 'Wische, damit die Folie knistert.'],
  [.340, 320, .00, 8.00, .93, 'box', 'crouch', 'Tippe zum Verstecken und Hervorlocken.'],
  [.420, 580, .00, 8.00, .79, 'rustle', 'run', 'Tippe, um Ted durch den Tunnel zu locken.'],
  [.044,  62, .02, 1.02, .94, 'squeak', 'paw', 'Tippe, um den Käfer auf- oder abzuziehen.'],
  [.041,  50, .27, 1.95, .77, 'spring', 'kick', 'Tippe, damit der Fisch zappelt.'],
  [.088, 120, .05, 3.70, .61, 'toy', 'rub', 'Ziehe den Bären zu Ted zum Schmusen.'],
  [.200, 240, .00, 8.00, .97, 'click', 'paw', 'Tippe die Deckel an und finde das Leckerli.'],
  [.100, 155, .08, 4.90, .68, 'brush', 'knead', 'Ziehe das Kissen zum Milchtritt heran.'],
  [.064,  43, .44, 1.15, .88, 'bell', 'wave', 'Wische und lass das Glöckchen läuten.'],
  [.110,  51, .34,  .43, .82, 'ring', 'bat', 'Wische, um den Reifen auf der Kante zu rollen.'],
  [.210, 480, .00, 8.00, .69, 'scratch', 'scratch', 'Streiche mehrmals über das Sisal.'],
  [.043,  14, .12,  .90, .91, 'feather', 'rear', 'Ziehe die Feder seitwärts und lass los.'],
  [.024,   1, .00,  .04, .92, 'light', 'bat', 'Führe den Lichtpunkt über den Boden.'],
  [.067,  52, .89,  .72, .95, 'spring', 'catch', 'Tippe für einen hohen Sprung oder wirf den Ball.'],
  [.225, 340, .00, 8.00, .78, 'rustle', 'sniff', 'Wische durch die Stoffstreifen und suche drei Happen.'],
];
export const specs = rows.map(([r,mass,bounce,drag,appeal,sound,reaction,hint],id) =>
  ({id,r,mass,bounce,drag,appeal,sound,reaction,hint,name:toyNames[id]}));
export const clamp = (x,min,max) => Math.min(max, Math.max(min,x));
export const dist = (a,b) => Math.hypot(a.x-b.x, a.z-b.z);
export const still = id => [6,7,11,15,19].includes(id);
export const tether = id => id===3 || id===16 || id===17;

const gravity=9.81, stopSpeed=.024;
const soft=surface=>surface==='carpet' || surface==='grass';

// Der nächste Bodenkontakt begrenzt den Flugabschnitt. Die übrige Zeit gehört
// schon zum Rückprall oder zum Rollen. Kleine Wegstücke schützen Tischbeine.
export function advance(p,v,s,dt,world,roll,onImpact) {
  if(!Number.isFinite(dt) || dt<=0)return 0;
  let impact=0, material;
  p.y=Math.max(p.y,s.r);
  while(dt>0) {
    const flying=p.y>s.r || v.y!==0;
    const speed=Math.hypot(v.x,v.z);
    if(!flying && speed<=stopSpeed){v.x=v.z=0;break;}
    const surface=world.surface(p);
    const grip=soft(surface) ? 2.3 : surface==='tile' ? .73 : 1;
    const drag=flying ? .15 : s.drag*grip;
    const landing=flying?(v.y+Math.sqrt(v.y*v.y+2*gravity*(p.y-s.r)))/gravity:Infinity;
    const h=Math.min(dt,landing,.5*s.r/Math.max(.001,speed));
    dt-=h;

    // Exakte Strecke bei exponentiellem Widerstand, auch im letzten Teilstück
    // vor dem Stillstand. In der Luft dreht die Rollbewegung nicht weiter.
    const travel=flying?h:Math.min(h,Math.log(speed/stopSpeed)/drag);
    const distance=-Math.expm1(-drag*travel)/drag, damping=Math.exp(-drag*travel);
    const x=p.x,z=p.z;
    for(const axis of ['x','z']) {
      if(!v[axis])continue;
      const old=p[axis];
      p[axis]+=v[axis]*distance;
      v[axis]*=damping;
      if(!world.free(p,s.r+.015)) {
        p[axis]=old;
        if(Math.abs(v[axis])>impact){impact=Math.abs(v[axis]);material=surface;}
        v[axis]*=-(.22+.58*s.bounce);
      }
    }
    if(!flying) {
      if(travel<h)v.x=v.z=0;
      if(p.x!==x || p.z!==z)roll?.(p.x-x,p.z-z);
      continue;
    }
    p.y+=h*(v.y-.5*gravity*h);
    v.y-=gravity*h;
    if(h===landing) {
      p.y=s.r;
      const ground=world.surface(p);
      if(-v.y>impact){impact=-v.y;material=ground;}
      const bounce=soft(ground) ? .58 : 1;
      v.y=-v.y>.44 ? -v.y*s.bounce*bounce : 0;
    }
  }
  if(impact>0)onImpact?.(impact,material);
  return impact;
}

export function throwSpeed(s, speed) {
  // Tippen und Werfen nutzen denselben begrenzten Impuls.
  return clamp(speed * .0031 * Math.sqrt(45/s.mass),.48,4.6);
}

export const gestures = ['↓','↓↓','←','→','↻','↑','↑','↗','↙','↺','↓','→'];
export const gestureHelp = [
  'Wische kurz abwärts', 'Wische weit abwärts', 'Wische nach links', 'Wische nach rechts',
  'Zeichne einen Kreis im Uhrzeigersinn', 'Wische nach oben', 'Wische hoch durch den Reifen',
  'Wische schräg nach rechts oben', 'Wische schräg nach links unten',
  'Zeichne einen Kreis im Gegenuhrzeigersinn', 'Wische zu dir', 'Wische nach rechts zum Ziel',
];
export function matchesGesture(id,points) {
  if (points.length<2) return false;
  let area=0, path=0;
  const a=points[0], b=points.at(-1);
  const dx=b.x-a.x, dy=b.y-a.y;
  const width=Math.abs(dx), height=Math.abs(dy);
  for(let i=1;i<points.length;i++){
    const p=points[i-1], q=points[i];
    area+=(p.x-a.x)*(q.y-a.y)-(q.x-a.x)*(p.y-a.y);
    path+=Math.hypot(q.x-p.x,q.y-p.y);
  }
  if(id===4 || id===9) return path>106 && Math.hypot(dx,dy)<path*.35 &&
    (id===4?area:-area)>path*path*.053;
  if(Math.hypot(dx,dy)<30 || Math.hypot(dx,dy)<path*.55) return false;
  if(id===7) return dx>23 && dy<-23;
  if(id===8) return dx<-23 && dy>23;
  if(id===2) return dx<0 && width>height;
  if(id===3 || id===11) return dx>0 && width>height;
  if(height<width) return false;
  if(id===5 || id===6) return dy<0;
  return dy>0 && (id!==1 || height>=86);
}

export function aptitude(state,id,attempts) {
  const {energy,curiosity,play}=state.needs;
  const familiarity=Math.min(state.tricks[id]||0,3)/3;
  const attention=(.5*energy+.35*curiosity+.15*play)/100;
  // Wiederholen macht selbst eine schwierige Übung zuverlässig erlernbar.
  return clamp(.32+.38*attention+.13*state.trust/100+.19*familiarity+.19*attempts,.32,1);
}

export function missionMatches(id,{action,eyesClosed,spot,inFrame=true},withBall=false) {
  return inFrame && !![action==='yawn',eyesClosed,spot==='window',withBall,
    spot==='box' && action==='sleep'][id];
}
