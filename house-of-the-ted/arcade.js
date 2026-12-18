'use strict';
// The profile stores weapon IDs, never rewritten copies of the balance table.
House.mods=[
  ['Wachposten','10 Schüsse · längere Schusspause',{cap:10,rate:.235},0x6ed7f4],
  ['Zwillinge','Höhere Kadenz · nur 12 Schüsse',{cap:12,rate:.105},0xffc34d],
  ['Engpass','Engere Streuung · langsameres Repetieren',{spread:.042,rate:.76,cycle:.692},0xe78341],
  ['Langschicht','40 Schüsse · längerer Magazinwechsel',{cap:40,load:1.96},0x7cffa9],
  ['Schnellzug','Schnellerer Abzug · weniger Schaden',{damage:4,rate:.354,cycle:.32},0xff745e],
  ['Hochspannung','Stärkerer Strahl · längerer Zellentausch',{damage:2.75,load:2.23},0x95acff],
  ['Schredder','Fünf Projektile · längere Schusspause',{pellets:5,damage:2.2,rate:.405,cycle:.368},0xe3ff6c]
].map(([name,detail,stats,trim],i)=>({...House.guns[i],...stats,name,detail,trim,variant:true,
  goal:i?'Werksmarke in Kapitel 0'+i:'10 Treffer in Folge'}));

House.arcade=function(g,audio){
  const stages={5:'five',10:'ten',20:'twenty',25:'quarter',50:'fifty',100:'hundred'};
  const multiplier=count=>Math.min(5,1+Math.floor(count/5));
  const summary=()=>({combat:0,head:0,kills:0,actions:0,secrets:0});
  function credit(p,key,amount){
    const delta=Math.max(-p.score,amount);
    p.score+=delta;p.points[key]+=delta;
    return delta;
  }
  function breakChain(p){
    if(p.combo>=3){
      p.broken={count:p.combo,at:g.time};
      audio.tone(226,.163,.04,'triangle',.37,0,p.i?.47:-.47);
    }
    p.combo=0;
  }
  function unlock(id){
    if(!g.discover?.(id))return;
    g.unlocked={id,at:g.time};
    audio.clip('bell',.46,1.25);
    audio.call('unlock',3);
  }
  function strike(p,shot,a,zone,crit){
    if(!shot.counted){
      shot.counted=true;p.combo++;p.broken=null;p.lastHit=g.time;
      p.top=Math.max(p.combo,p.top);p.bestHere=Math.max(p.combo,p.bestHere);
      p.hit=.19;p.crit=crit;
      const points=credit(p,'combat',(crit?110:60)*multiplier(p.combo));
      g.labels.push({x:p.x,y:p.y,points,life:.54,color:crit?'#ffdf64':p.color});
      if(stages[p.combo]){
        p.streakAt=g.time;
        audio.tone(446+multiplier(p.combo)*87,.16,.064,'triangle',1.53,0,p.i?.42:-.42);
        audio.call(stages[p.combo],2);
      }
      if(p.combo===10)unlock(0);
    }
    // A scatter shot can strike a shoulder before it reaches a head. Credit
    // that head once per trigger pull, even across several enemies.
    if(!shot.head&&a.role==='enemy'&&!a.boss&&zone==='head'){
      shot.head=true;p.headshots++;
      const bonus=credit(p,'head',150*multiplier(p.combo));
      p.headTag={bonus,x:p.x,y:p.y,at:g.time};
      audio.tone(1180,.122,.076,'triangle',1.33);
      if(!stages[p.combo])audio.call('head',1);
    }
  }
  function collect(p){
    p.marks++;credit(p,'secrets',2500);unlock(g.c+1);
    audio.call('secret',2);
  }
  function totals(){
    const out={score:0,shots:0,hits:0,headshots:0,kills:0,marks:0,best:0,points:summary()};
    for(const p of g.players){
      for(const k of ['score','shots','hits','headshots','kills','marks'])out[k]+=p[k];
      for(const k in out.points)out.points[k]+=p.points[k];
      out.best=Math.max(out.best,p.bestHere);
    }
    return out;
  }
  function grade(){
    const b=g.baseline,now=totals();
    for(const k of ['score','shots','hits','headshots','kills','marks'])now[k]-=b[k];
    for(const k in now.points)now.points[k]-=b.points[k];
    const accuracy=Math.round(100*now.hits/Math.max(1,now.shots)),saved=!!g.flags.saved;
    const rank=Number(accuracy>=45)+Number(accuracy>=75)+Number(now.hits>=(g.rush?10:25))+Number(g.rush?accuracy>=90:saved);
    g.grades.push({...now,chapter:g.c,accuracy,saved,grade:'DCBAS'[rank]});
    g.tallied=-1;
  }
  // The tally only reads the finished chapter. Skipping, pausing or redrawing
  // it must never award a second copy of the points.
  function count(time){
    const index=Math.min(5,Math.floor(time/.32));
    if(index<=g.tallied)return;
    g.tallied=index;
    if(index===5){
      const s=g.grades.at(-1);
      audio.call(s.grade==='S'?'rank':'clear',2);
      audio.clip('bell',.54,1.26);
    }else audio.tone(368+index*102,.116,.078,'square',1.25);
  }
  return {summary,credit,breakChain,strike,collect,totals,grade,count,multiplier};
};
