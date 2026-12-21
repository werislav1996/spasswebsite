// Recoil angles are in game-camera degrees. A beat is [right, up].
// The raw mouse / stick aim stays under player control, even during recovery.
(function(root){
'use strict';
const profiles=[];
function feel(id,label,aimMs,peakMs,restMs,brace,hook,beats){
  if(profiles[id]||!beats.length||!(restMs>peakMs&&peakMs>0&&aimMs>0&&brace>0&&brace<=1))
    throw Error('Invalid Rex handling '+id);
  profiles[id]=Object.freeze({label,aimMs,aimRate:Math.LN10*1000/aimMs,
    peak:peakMs/1000,rest:restMs/1000,brace,hook,beats:Object.freeze(beats.map(Object.freeze))});
}
// Kino. The knock, sweep or echo belongs to the prop, even on an empty stage.
feel(0,'Wechselnder Handstoss',132,24,246,.59,-.11,[[.29,1.04],[-.35,.85]]);
feel(1,'Langsamer Bogen',218,62,572,.67,.38,[[-.16,1.72]]);
feel(2,'Kurzer Doppelklick',107,13,142,.62,-.04,[[.22,.34],[-.12,.29],[.13,.62]]);
feel(3,'Seitlicher Spulenzug',167,34,291,.54,-.22,[[-.39,.38],[-.33,.41],[-.16,.48],[.44,.25],[.51,.29]]);
feel(4,'Weiches Ausgleiten',181,46,327,.42,.07,[[.05,.34],[-.12,.41],[-.04,.29]]);
feel(5,'Tiefer Bassschlag',204,28,438,.76,0,[[0,1.73],[0,1.44]]);
feel(6,'Halbmond nach rechts',158,51,363,.55,.53,[[.54,.65],[.24,.8]]);
feel(7,'Schwerer Lichtkegel',243,73,495,.58,-.51,[[-.46,1.37]]);
feel(8,'Springender Dreiertakt',121,19,208,.66,.15,[[.38,.54],[-.45,.42],[.12,.83]]);
feel(9,'Nachhall nach links',174,27,406,.48,-.24,[[-.41,.91]]);
feel(10,'Flache Flügelschläge',99,12,126,.46,.03,[[.24,.14],[-.24,.14],[.39,.12],[-.39,.12]]);
feel(11,'Gezackter Aufstieg',126,16,205,.65,.07,[[.33,.61],[-.51,.35],[.57,.48],[-.19,.37]]);
feel(12,'Gerader Lichtimpuls',227,31,229,.32,0,[[0,.82]]);
feel(13,'Doppelter Glockenschlag',250,54,603,.64,.19,[[.14,1.81]]);
feel(14,'Teds Pfotenschlag',149,33,384,.71,-.48,[[-.51,.76],[.46,.83]]);
feel(15,'Druckwelle mit Gegenschlag',192,20,461,.89,.08,[[.04,2.14]]);
feel(16,'Federnder Auswurf',203,68,509,.74,.29,[[.33,1.19]]);
feel(17,'Schwebender Rücklauf',232,88,550,.61,-.35,[[-.57,.47]]);
// Handguns. A quick tap after recovery always starts at the opening beat.
feel(18,'Klarer Hochschlag',127,24,245,.60,-.16,[[-.17,1.42],[-.11,1.13],[.23,1.29]]);
feel(30,'Breiter, weicher Rücklauf',145,33,287,.51,.23,[[.19,.89],[-.13,.81]]);
feel(20,'Wuchtiger Rechtsschlag',184,41,431,.63,.25,[[.49,2.64],[.32,2.31],[-.24,2.49]]);
feel(31,'Kurzes Zurückschnellen',103,17,158,.49,-.075,[[.12,.71],[-.15,.53],[.19,.48]]);
feel(32,'Steil ansteigende Serie',112,15,226,.71,.10,[[.06,.51],[.21,.78],[.33,.95],[-.17,1.08],[-.29,1.13]]);
// Machine pistols. Keep the P90 level and let the Vector settle downwards.
feel(21,'Beschleunigender Linkszug',111,17,191,.64,-.13,[[-.09,.43],[-.16,.55],[-.27,.73],[-.34,.78],[.08,.61]]);
feel(22,'Zwei getrennte Anschläge',147,23,226,.59,.13,[[.32,.96],[-.41,.67]]);
feel(33,'Flache Links-rechts-Serie',118,15,156,.43,.025,[[-.29,.34],[.38,.29],[-.23,.32],[.32,.38],[-.13,.29],[.08,.27]]);
feel(24,'Kurzes Abtauchen',128,14,134,.49,0,[[.05,.57],[-.04,-.46],[.02,.23],[-.03,-.27]]);
feel(34,'Schneller Seitensprung',96,12,203,.73,.14,[[.46,.6],[.53,.72],[-.21,.45],[-.61,.61],[-.33,.72],[.17,.88]]);
// Rifles. Paired and three-round actions are indexed by their actual beat.
feel(23,'Drei Stösse, dann stabil',156,23,236,.53,.045,[[.04,.72],[.13,.84],[.18,.77],[.02,.51],[-.11,.42],[-.09,.47]]);
feel(35,'Schwerer Zug nach rechts',201,39,353,.62,.24,[[.29,1.36],[.46,1.12],[.49,1.17],[.02,1.24],[-.11,1.04]]);
feel(36,'Ruhiger kurzer Rückweg',148,21,174,.42,-.045,[[-.09,.48],[.07,.39],[.11,.37],[-.08,.43]]);
feel(37,'Betonter dritter Stoss',161,22,218,.64,.08,[[-.07,.38],[.14,.57],[.39,1.38]]);
feel(25,'Gleichmässige Dreierfolge',182,26,201,.47,-.035,[[-.13,.68],[.02,.63],[.14,.65]]);
feel(38,'Steiler Bogen nach rechts',188,32,392,.68,.22,[[.13,1.21],[.41,1.46],[.61,1.55],[.53,1.39],[-.12,1.15],[-.51,1.27],[-.33,1.33]]);
feel(28,'Gerader Einzelimpuls',197,29,294,.44,-.055,[[.03,1.68],[-.09,1.36]]);
feel(39,'Seitliches Einrollen',152,27,247,.54,-.25,[[-.33,.62],[-.4,.57],[-.19,.54],[.31,.75],[.16,.56]]);
// Shotguns and machine guns.
feel(19,'Hochschlag mit Pumpbewegung',189,46,493,.69,-.33,[[-.21,2.34]]);
feel(40,'Schweres gleichmässiges Stampfen',225,48,411,.74,.1,[[.11,1.32],[-.09,1.41],[.12,1.33]]);
feel(27,'Erster Stoss breit, zweiter hoch',205,39,365,.71,-.17,[[-.5,1.38],[.32,2.09]]);
feel(41,'Weit ausholender Hebel',171,58,553,.6,.49,[[.43,2.57]]);
feel(26,'Mit der Hitze stärker',236,44,394,.65,-.14,[[-.19,.88],[-.48,.96],[.13,1.08],[.35,1.22],[.27,.97],[-.06,1.08]]);
feel(42,'Kurzes Einpendeln',211,32,277,.41,.07,[[-.16,.91],[.16,.69],[.08,.48],[-.11,.43],[.04,.47]]);
feel(29,'Schweres Seitenpendel',267,51,453,.67,-.27,[[-.46,1.11],[-.54,.99],[-.22,.93],[.24,1.04],[.59,1.12],[.37,.91]]);
feel(43,'Steter vertikaler Druck',231,36,345,.54,.025,[[.03,.69],[-.08,.82],[.12,.91],[-.05,.93],[.02,.98]]);
// Precision optics use a lower angular gain, especially at full magnification.
feel(44,'Hoch, dann Repetierpause',296,49,655,.43,-.34,[[.23,2.73]]);
feel(45,'Langer Rücklauf nach links',324,61,756,.53,-.27,[[-.51,2.91],[-.32,2.45]]);
feel(46,'Gedämpftes Zurückfedern',257,37,397,.34,.21,[[.24,1.25],[-.17,1.04]]);
feel(47,'Flotte, gerade Folgeschüsse',226,28,317,.37,-.04,[[.035,1.03],[-.08,.86],[.09,.91]]);
Object.freeze(profiles);

const rad=Math.PI/180;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
class Recoil{
  constructor(){this.shots=[];this.clear()}
  clear(){
    this.shots.length=0;this.yaw=this.pitch=0;
    this.last=-Infinity;this.index=this.series=0;
  }
  add(g,item,at,aim,beat,grip){
    const p=profiles[g.id],count=p.beats.length;
    const rule=g.levels[item.level],gap=at-this.last;
    if(gap>Math.max(.24,rule.interval*1.45))this.index=0;
    // Tracers count the actual scheduled discharges, even in catch-up frames.
    this.series=rule.single||gap>Math.max(.23,rule.interval*1.6)?1:this.series+1;
    if(g.burst)this.index=beat-1;
    if(g.id===0&&item.plus)this.index=(item.turn-1)%2;
    let i=this.index++;
    // An automatic rifle has an opening group, then repeats its sustained rhythm.
    const loop=g.id===23||g.id===42?3:g.id===21||g.id===32||g.id===38?2:0;
    if(i>=count)i=loop+(i-loop)%(count-loop);
    if(g.id===2)i=item.turn%[5,5,4,3][item.level]===0?count-1:(item.turn-1)%2;
    const [right,up]=p.beats[i];
    const heat=g.id===26?.78+.57*item.heat:1;
    const strength=heat*Math.sqrt(grip)*(1-.045*item.level);
    const scale=strength*(1-aim*(1-p.brace));
    const stroke={at,id:g.id,right:right*scale,up:up*scale,curve:p.hook*scale,
      drive:clamp((.59+.41*Math.abs(up))*strength,.52,1.56),side:Math.sign(right)};
    // Normal play keeps at most a few impulses. Cap the queue even if a
    // rehearsal deliberately removes the cooldown and repeats a timestamp.
    if(this.shots.length===16)this.shots.shift();
    this.shots.push(stroke);this.last=at;
    return stroke;
  }
  // Finite, time-based envelopes. One sample is taken before a shot for its ray,
  // then another at the end of the simulation step for the player's sight.
  sample(time){
    if(!this.shots.length)return;
    let horizontal=0,vertical=0,remaining=0;
    for(const q of this.shots){
      const p=profiles[q.id],age=Math.max(0,time-q.at);
      if(age>=p.rest)continue;
      this.shots[remaining++]=q;
      const u=Math.max(0,(age-p.peak)/(p.rest-p.peak));
      const impulse=age<p.peak?Math.sin(age/p.peak*Math.PI/2):(1-u)**2*(1+u);
      // A delayed echo, the pump stroke and the bass membrane have their own beat.
      let pull=impulse;
      if(q.id===9||q.id===13||q.id===5||q.id===15||q.id===19||q.id===16){
        const delay=q.id===9?.65:q.id===13?.49:q.id===19?.38:.24;
        const echo=Math.sin(Math.PI*clamp((u-delay)/.31,0,1))**2;
        pull+=echo*(q.id===9?.53:q.id===13?.42:q.id===5?.31:-.36);
      }
      horizontal+=q.right*impulse+q.curve*4*u*(1-u);
      vertical+=q.up*pull;
    }
    this.shots.length=remaining;
    this.yaw=rad*1.9*Math.tanh(horizontal/1.9);
    this.pitch=rad*3.65*Math.tanh(vertical/3.65);
  }
}
root.RexHandling={profiles,Recoil};
})(typeof window==='undefined'?module.exports:window);
