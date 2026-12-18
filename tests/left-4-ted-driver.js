'use strict';
// In Node und in der Browserprüfung gleich. Nur der Läufer liest die Karte
// und den Zustand. In die Simulation gelangen ganz normale Eingaben.
function routeDriver(game, useRelay=false) {
  const {state:s,map,nav}=game,p=s.heroes[0];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
  let point=null,next=0,use=false,prev=-1;
  return function sample(step) {
    const task=map.tasks[s.stage],optional=useRelay&&s.relay?.ready&&task?.relay;
    const goal=s.rescue?.target || s.relay?.target || optional || task || map.exit;
    const dist=distance(p,goal);
    if (!point || distance(p,point)<.15 || next<=s.time || prev!==goal) {
      point=nav.next(p,goal); next=s.time+.21; prev=goal;
    }
    let nearby=s.enemies.filter(e=>!e.dead && e.kind!=='trauernde' && distance(e,p)<19 && nav.sight(p,e))
      .sort((a,b)=>distance(a,p)-distance(b,p))[0];
    const yaw=nearby ? bearing(p,nearby) : point ? bearing(p,point) : p.yaw;
    const pitch=nearby ? Math.atan2(nearby.y+(nearby.kind==='koloss'?1.88:1.34)-p.y-p.eye,distance(p,nearby)) : 0;
    const steer=point?bearing(p,point)-yaw:0;
    // Bei der zweiten Winde kann man innerhalb des Verteidigungsradius
    // hinter dem Gehäuse stehen. Um die Ecke bis zur Bedienseite laufen.
    const holdPosition=s.defend && dist<1.5 && (!s.relay?.target || nav.sight(p,goal));
    const walk=point && dist>.52 && !holdPosition;
    // Der Vergleichslauf auf der alten Simulation kennt noch kein useKind.
    const hold=p.useKind==null?p.prompt.includes('aufhelfen'):p.useKind==='task'&&p.prompt.includes(goal.label)||p.useKind==='revive';
    // Beim Laufen kann zwischen Anzeige und Tastendruck ein MG in Reichweite
    // kommen. Wie beim manuellen Spielen mit einem neuen Druck aussteigen.
    const useNow = hold || !use && (p.mounted!=null || p.prompt.includes('Tür öffnen') || p.prompt.includes(goal.label) ||
      p.prompt.includes('Munition') || p.prompt.includes('Versorg') || p.prompt.includes('Sturmgewehr'));
    const input={
      yaw,pitch,forward:walk?Math.cos(steer):0,right:walk?Math.sin(steer):0,
      use:useNow,fire:!!nearby && (p.slot===1 || step%2===0),shove:nearby && distance(nearby,p)<1.2 && step%20===0,
      slot:!p.stock && !p.loaded?2:1,reload:!p.mag || (!nearby && p.mag<12)
    };
    use=useNow;
    return {input,nearby,point,yaw};
  };
}
if(typeof module!=='undefined')module.exports=routeDriver;
