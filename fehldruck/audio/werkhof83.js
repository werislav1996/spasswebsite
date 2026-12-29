// Die Posten nutzen die geladenen Geräuschquellen. Pro Signal liegen
// Zeitpunkt, Tonhöhe, Pegel und Länge jedes mechanischen Teils fest.
export const werkhofKlang={
  hofAufbau:[['chainLoad',0,1.24,.41],['metal1',.14,.89,.42],['latch',.29,1.17,.54]],
  hofAusbau:[['airValve',0,.76,.58],['roller',.18,.61,.42],['stamp',.56,.66,.45],['chainLoad',.8,.88,.3],['metal1',1.29,.88,.49]],
  hofGenerator:[['van',0,.63,.36,.88],['roller',.14,.83,.31,.55],['latch',.48,.73,.39]],
  hofRadar:[['click',0,1.34,.24],['erfassung',.06,1.41,.29,.16]],
  hofMG:[['stamp',0,1.24,.74,.21],['explode',0,2.29,.32,.17],['chainLoad',.018,1.8,.24,.11]],
  hofFlak:[['explode',0,1.6,.52,.43],['chainLoad',.03,1.22,.44],['stamp',.1,1.36,.52]],
  hofGranate:[['airValve',0,.74,.53],['stamp',.04,.86,.55],['metal1',.19,.94,.26]],
  hofSanitaet:[['airValve',0,1.48,.32,.21],['erfassung',.14,1.85,.24,.13]],
  hofSeil:[['roller',0,1.56,.36,.35],['airValve',.04,.98,.29,.48],['metal1',.39,1.36,.32]],
  hofDrohne:[['gatlingMotor',0,1.83,.38,.48],['roller',.08,2.07,.31,.5]],
  hofHacker:[['erfassung',0,1.35,.33,.15],['erfassung',.16,.71,.32,.24]],
  hofBoss:[['stamp',0,.64,.55],['afterShock',.09,.64,.49],['erfassung',.31,.53,.36,.49]],
  hofAlarm1:[['click',0,1,.33],['erfassung',.04,.92,.23,.12]],
  hofAlarm2:[['erfassung',0,1.05,.31,.13],['erfassung',.17,1.05,.31,.13]],
  hofAlarm3:[0,.16,.32].map(t=>['erfassung',t,1.3,.38,.12])
}
