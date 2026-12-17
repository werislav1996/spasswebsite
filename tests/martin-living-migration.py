"""Erzeugt Spielstände mit dem bisherigen Spielcode in einem temporären Ordner."""
from io import BytesIO
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
revision = "7677bb4cac58cf9651293a611436914b50c77093"
probe = r"""
const assert=require('node:assert/strict');
const old=require(process.argv[1]).MC,MC=require('./martin-city/game.js').MC;
for(const scenario of ['story','call','night','town']){
  const g=new old.Game(),s=g.start(scenario!=='story');
  s.cash=10000;s.time=180;
  for(const [room,title] of [['market','Burgerfiliale'],['loft','Wohnung'],['garage','Rallye GT kaufen']]){
    const o=old.Extra.stock(g,room).find(o=>o.label.startsWith(title));
    assert.ok(o,title);assert.equal(old.Extra.transaction(g,o,()=>true),'')
  }
  s.time+=400;s.assets.cityLife.runs[1]=2;s.assets.cityLife.rep[3]=8;
  if(scenario==='call')assert.ok(old.Calls.start(g,2));
  if(scenario==='night'){Object.assign(s.player,old.Night.stops[0]);assert.ok(old.Night.act(g))}
  if(scenario==='town'){Object.assign(s.player,old.Altstadt.gates[0].main);assert.ok(old.District.cross(g))}
  const data=g.snapshot(),raw=JSON.stringify(data),n=new MC.Game();
  assert.equal(data.assets.cityLife.runs.length,10);assert.equal(data.assets.career,undefined);
  assert.ok(n.restore(data));assert.equal(JSON.stringify(data),raw);
  assert.ok(n.restore(n.snapshot()));assert.deepEqual(n.s.assets.homes,data.assets.homes);
  assert.equal(n.s.freePlay,data.freePlay);assert.equal(n.s.mission.phase,data.mission.phase);
  assert.deepEqual(n.s.assets.cars,data.assets.cars);assert.equal(n.s.cash,s.cash);
  assert.deepEqual(n.s.assets.cityLife.rep,data.assets.cityLife.rep);
  assert.deepEqual(n.s.assets.cityLife.runs,[...data.assets.cityLife.runs,...Array(20).fill(0)]);
  assert.equal(MC.Career.account(n.s,MC.Career.byId('burger')).balance,360);
  assert.equal(n.s.cars.filter(v=>v.id==='fleet-33').length,1);
  assert.equal(n.s.cars.filter(v=>v.id==='fleet-34').length,1);
  if(scenario==='call')assert.equal(n.s.call.id,2);
  if(scenario==='night'){
    n.fail('Probe');assert.ok(MC.Night.retry(n));assert.equal(n.s.night.active.id,'frequency');
    assert.equal(n.s.assets.cityLife.runs.length,30)
  }
  if(scenario==='town'){
    assert.ok(n.s.oldTown);n.s.scene=null;Object.assign(n.s.player,MC.Altstadt.gates[0].old);
    assert.ok(MC.District.cross(n));assert.ok(n.s.cars.find(v=>v.id==='fleet-33').active)
  }
  n.update(1/60);assert.ok(n.restore(n.snapshot()));console.log('OK',scenario)
}
"""
archive = check_output(["git", "archive", "--format=zip", revision, "martin-city"], cwd=root)
with TemporaryDirectory(prefix="mc20-compat-") as temp, ZipFile(BytesIO(archive)) as zipped:
    for name in zipped.namelist():
        if name.endswith(".js"):
            zipped.extract(name, temp)
    run(["node", "-e", probe, str(Path(temp) / "martin-city" / "game.js")], cwd=root, check=True)
