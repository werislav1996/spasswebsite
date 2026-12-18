'use strict';
// node tests/ted-shooter-balance.cjs [lokaler HTML-Vergleichsstand] [angepasst]
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(process.argv[2] || path.join(__dirname,'../ted-shooter.html'),'utf8');
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('class TedGame'))[1];
const scope={};
new Function('window',source)(scope);
const {TedGame}=scope;
const adapted=process.argv[3]==='angepasst';
function steer(g,target,id) {
  let y=target?target.y+target.hitOffsetY-44:300;
  if(!adapted || !target)return y;
  const enemy=g.enemies.filter(e=>!e.dead&&e.x>320);
  if(id==='spread'&&target.kind==='drone'){
    const ys=enemy.filter(e=>e.formationId===target.formationId).map(e=>e.y-44);
    y=(Math.min(...ys)+Math.max(...ys))/2;
  }
  if(id==='bounce'){
    const wall=y<340 ? g.bounds.yMin+15 : g.bounds.yMax+75;
    const travel=Math.max(0,target.x-g.player.x-112)/760;
    const bank=2*wall-(y+44)+Math.sign(y+44-wall)*travel*(132+g.player.level*6)-44;
    if(bank>=g.bounds.yMin&&bank<=g.bounds.yMax)y=bank;
  }
  if(id==='arc'||id==='charge'){
    if(target.guarding){
      const open=enemy.find(e=>!e.guarding&&Math.abs(e.y-target.y)>68);
      if(open)y=open.y+open.hitOffsetY-44;
    }
    if(id==='charge'&&g.player.weaponCharge<.56)y+=g.player.y>340?65:-65;
  }
  if(id==='rockets')y+=Math.sin(g.time*3)*85;
  if(id==='wave')y+=Math.sin(g.time*9)*28;
  if(id==='pulse')y+=Math.cos(g.time*1.2)*12;
  if(id==='rail'&&target.kind!=='boss'){
    const line=enemy.find(e=>e.x>target.x&&Math.abs(e.y-target.y)<50);
    if(line)y=(y+line.y+line.hitOffsetY-44)/2;
  }
  return y;
}
for(const {id,label} of TedGame.WEAPON_FAMILIES) {
  let wins=0,kills=0,bosses=0;
  for(let seed=1;seed<=50;seed++){
    const g=new TedGame({seed});
    g.setWeapon(id);
    for(let i=0;i<10805 && g.status==='playing';i++){
      const target=g.enemies.filter(e=>!e.dead && e.x>320)
        .sort((a,b)=>(b.kind==='boss')-(a.kind==='boss') || a.x-b.x)[0];
      if(g.player.rage===100)g.activateRage();
      if(g.player.hp<=2 && g.threats.length>2)g.activateSpecial();
      g.update(1/60,{target:{x:210,y:steer(g,target,id)}});
    }
    wins+=Number(g.status==='won');bosses+=g.bossKills;kills+=g.kills;
  }
  console.log(label,wins,'/ 50, Bosse',bosses,'Abschüsse',kills);
}
