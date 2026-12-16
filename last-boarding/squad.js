'use strict';
// Optional conversations run only during gaps in mission dialogue.
// Save just the cue and its time so a restore cannot replay a whole exchange.
window.boardingExchange=function(s,stage,p,t,idle){
  function exchange(a,b){
    const first='team_'+a,answer='team_'+b;
    if(!s[first]){s[first]=t;return a;}
    if(!s[answer]&&t-s[first]<8){s[answer]=t;return b;}
  }
  if(stage<2||stage>=7||s.lastCall||s.gate&&s.hold<2)return;
  if(p.hp<34||s.team_worry&&!s.team_breath&&t-s.team_worry<5){
    const warning=exchange('worry','breath');
    if(warning)return warning;
  }
  if(stage===5&&s.team_gateHold&&p.z>-23)return exchange('gateHold','farewell');
  if(stage!==4)return;
  if(s.sector==='tower'&&s.beat===2&&idle>3)return exchange('towerHold','lightWait');
  if(s.sector==='hall'&&s.beat<2&&s.towerStart&&s.hallStart-s.towerStart<24)
    return exchange('quickHall','hallReply');
  if(s.sector)return;
  if(s.gate&&s.hold>=5.5)return exchange('gateHold','farewell');
  if(s.pass&&!s.towerDone){
    if(s.team_twice&&!s.team_kitten&&t-s.team_twice<5)return exchange('twice','kitten');
    if(p.x<3&&p.x>-19){
      if(!s.team_ready){s.team_ready=t;return 'ready';}
      if(s.doorGreen&&!s.team_clear){s.team_clear=t;return 'clear';}
    }
    if(p.x>4&&s.rescued)return exchange('twice','kitten');
    return;
  }
  if(s.pass)return;
  if(!s.route||s.route==='shop'){
    if(s.team_wait||idle>7.5)return exchange('wait','guide');
    if(s.team_rush||s.evacuatedAt&&t-s.evacuatedAt<17&&p.x>3)return exchange('rush','fast');
  }
};
