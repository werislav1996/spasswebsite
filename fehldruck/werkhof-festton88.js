import {klang88} from './werkhof-posten88.js'
// Kurze Impulse für die Schnellfeuerwaffen, längere Druck- und
// Verschlussgeräusche bei den Einzelladern.
const schuss=(ton,r,pegel,dauer)=>[['stamp',0,r*1.16,.36,dauer*.72],['explode',.006,r,pegel,dauer],[ton,.056,r*.84,.23,dauer*.84]]
const schwer=(ton,r,pegel)=>[['explode',0,r,pegel,.59],['afterShock',.08,r*1.38,.41,.57],[ton,.18,r*1.6,.4,.77],['coupler',.46,r*1.1,.24]]
const rakete=(r,d)=>[['airValve',0,1.05*r,.38,.39],['raketenstart',.052,r,.68,d],['hiss',.25,r*1.22,.31,.46]]
const effekt={
 mk19:schuss('coupler',1.14,.56,.38),ags30:schuss('hook',1.41,.47,.32),
 vulcan:schuss('gatlingMotor',1.86,.33,.15),oerlikon:schuss('belt',1.12,.52,.34),
 l118:schwer('hook',.805,.66),m777:schwer('gateStop',.66,.79),m109:schwer('chainLoad',.7,.71),caesar:schwer('insert',.79,.68),
 phalanx:schuss('gatlingMotor',1.68,.41,.18),nasams:rakete(1.14,.61),patriot:rakete(.68,.76),iris:rakete(.92,.69),
 abrams:schwer('metal1',.69,.78),leopard:schwer('gateStop',.744,.77),bradley:schuss('belt',1.29,.51,.26),stryker:schuss('latch',1.51,.45,.23),
 fahrzeugdepot:[['chainLoad',0,1.02,.42,.33],['belt',.29,.86,.49,.55],['latch',.52,.91,.36]],
 drohnenhangar:[['airValve',0,1.27,.39,.31],['gatlingMotor',.09,1.63,.35,.57],['bell',.62,1.84,.28]],
 kran:[['hook',0,1.03,.54],['winchWheel',.07,.89,.41,.62],['coupler',.71,1.11,.49]],
 umspann:[['breakerOff',0,.77,.33],['shortCircuit',.12,1.21,.33,.36]],
 drehbruecke:[['winchWheel',0,.82,.36,.45],['airValve',.22,.65,.4,.43],['gateStop',.62,.76,.4]],
 schutzwand:[['gateOpen',0,.92,.36,.39],['gateStop',.57,.8,.42]],
 wachtturm:[['squelch',0,.91,.32,.26],['erfassung',.12,1.61,.28,.21]],
 unterstand:[['concreteStep2',0,.74,.36],['insert',.12,.76,.39],['grip',.43,.92,.35]]
}
export const festton88={
 ...Object.fromEntries(Object.entries(effekt).map(([art,e])=>[klang88(art),e])),
 hofLaden88:[['chainLoad',0,.94,.43,.48],['insert',.38,.84,.4],['latch',.58,.78,.4]],
 hofNotlicht88:[['breakerOff',0,.92,.31],['gateWarn',.08,1.57,.36,.17],['gateWarn',.41,1.57,.36,.17]],
 hofSanitaet88:[['bell',0,1.64,.28],['grip',.08,1.32,.34],['bell',.24,1.94,.26]],
 hofWagenhalle88:[['coupler',0,.71,.38],['van',.22,1.21,.41,.72]],
 hofAufzug88:[['winchWheel',0,1.9,.32,.56],['hook',.53,1.26,.42],['belt',.56,.91,.42,.34]]
}
