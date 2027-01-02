/* Stable IDs keep records independent of display order. The old integer counted
   completed lessons. "wohnung" was directly accessible in that version. */
(function(TD){
  'use strict';
  const {LESSONS,LEVELS}=TD, STAGES=TD.STAGES.concat(TD.workshop);
  function record(l,r) {
    if (!r || !Number.isInteger(r.saved) || r.saved<0 || r.saved>l.total ||
        !Number.isFinite(r.time) || r.time<0 || r.time>l.duration) return null;
    return {saved:r.saved,time:r.time,bonus:r.bonus===1?1:0};
  }
  function unlocked(save,l) {
    if (!l) return false;
    if (l.workshop || !l.world || l===LEVELS[0] || l.apartment && save.legacy) return true;
    const prev=LEVELS[LEVELS.indexOf(l)-1];
    return save.best[prev.id]?.saved>=prev.target;
  }
  function load(raw,oldBest){
    const old=Number.isInteger(raw)&&raw>=0&&raw<=LESSONS.length;
    const classic=LEVELS.find(l=>l.apartment);
    const v2=raw?.version===2;
    const save={version:2,legacy:v2?raw.legacy===true:old||!!record(classic,oldBest),best:{},last:LESSONS[0].id};
    for(const l of STAGES) {
      const r=record(l,v2?raw.best?.[l.id]:l.apartment?oldBest:null);
      if(r)save.best[l.id]=r;
    }
    save.learned=v2?Math.max(0,Math.min(3,Number.isInteger(raw.learned)?raw.learned:0)):old?raw:0;
    const last=v2?STAGES.find(l=>l.id===raw.last):STAGES[save.learned];
    if(unlocked(save,last))save.last=last.id;
    return save;
  }
  function complete(save,l,e){
    const next={saved:e.saved,time:e.time,bonus:e.bonusCollected};
    const prev=save.best[l.id];
    if(!prev || next.saved>prev.saved || next.saved===prev.saved &&
       (next.bonus>prev.bonus || next.bonus===prev.bonus && next.time<prev.time)) save.best[l.id]=next;
    if(!l.world && next.saved===l.total)save.learned=Math.max(save.learned,LESSONS.indexOf(l)+1);
    return save.best[l.id];
  }
  TD.Campaign={load,unlocked,complete};
})(globalThis.TD);
