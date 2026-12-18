const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const html = readFileSync(join(__dirname,'../corporate-ladder/index.html'),'utf8');
const ctx = {};
runInNewContext(html.split('<script id="economy-engine">')[1].split('</script>')[0],ctx);
const E = ctx.OfficeEngine;
const reload = s => E.validateSave(JSON.parse(JSON.stringify(s)));
const tick = (s,t=1) => E.tick(s,t,{events:false,automation:false});
function office(n=5) {
  const s=E.freshState(81);
  E.credit(s,1e6,'event');
  assert.ok(E.buyStaff(s,'intern',n));
  for(const id of ['keyboard','templates','mouse','lamp'])assert.ok(E.buyUpgrade(s,id),id);
  assert.ok(E.buyProject(s,'filing'));
  return reload(s);
}
test('30 different briefs, all 90 chapters playable in sequence with all three routes',()=>{
  for(const mode of ['active','team','rush']){
    let s=office(20);
    const briefs=new Set();
    for(const {id} of E.CUSTOMERS){
      const {tasks,activeSeconds,teamSeconds,sequence,minCrew,share,premium}=E.customerTerms(id,0);
      briefs.add([tasks,activeSeconds,teamSeconds,sequence,minCrew,share,premium].join('/'));
      for(let i=0;i<3;i++){
        const quote=E.customerQuote(s,id,mode);
        if(mode==='rush')assert.ok(quote.reward>E.customerQuote(s,id,'team').reward);
        assert.equal(E.acceptCustomer(s,id,mode),true,id);
        s=reload(s);
        for(let frame=0;frame<1600&&!E.customerReady(s);frame++){
          if(mode==='active')E.work(s);
          tick(s,.25);
        }
        assert.ok(E.customerReady(s),id+' '+mode+' '+i);
        assert.equal(E.rushCrew(s),0);
        assert.equal(E.claimCustomer(s),quote.reward);
        assert.equal(E.claimCustomer(s),0);
        assert.equal(s.customerArchive[id],i+1);
      }
    }
    assert.equal(briefs.size,30);
    assert.equal(E.campaignStories(reload(s)),30);
    assert.equal(s.personal.manualCustomers,90);
  }
});
test('Work sequence is enforced only on new contracts. Legacy snapshots keep both parallel goals',()=>{
  let s=office();
  E.acceptCustomer(s,'bakery','active');tick(s);
  assert.equal(s.clientOrder.passiveDone,0);
  E.cancelCustomer(s);E.acceptCustomer(s,'pixel','active');E.work(s);
  assert.equal(s.clientOrder.tasksDone,0);
  s.clientOrder={id:'bakery',stage:0,mode:'active',tasksTarget:24,tasksDone:7,passiveTarget:1234,passiveDone:123,reward:640,teamFactor:1,taskFactor:1};
  s=reload(s);tick(s);E.work(s);
  assert.ok(s.clientOrder.passiveDone>123);
  assert.equal(s.clientOrder.tasksDone,8);
  assert.equal(s.clientOrder.reward,640);
  assert.equal(s.clientOrder.tasksTarget,24);
});
test('Capacity is reserved once, remains separate from payroll, freezes offline and releases on cancellation',()=>{
  let s=office();
  const before=E.production(s);
  E.customerQuote(s,'bakery','rush');
  assert.equal(E.rushCrew(s),0);
  assert.ok(E.acceptCustomer(s,'bakery','rush'));
  assert.equal(E.rushCrew(s),5);
  assert.equal(E.totalStaff(s),5);
  assert.equal(E.acceptCustomer(s,'pixel','rush'),false);
  assert.equal(E.production(s).passive,before.salary);
  assert.equal(E.production(s).task,before.task);
  assert.equal(E.production(s).stable,before.stable);
  tick(s,.75);s=reload(s);
  assert.equal(E.rushCrew(s),5);
  E.applyOffline(s,300);
  assert.equal(s.clientOrder.passiveDone,.75);
  assert.equal(E.cancelCustomer(s),true);
  assert.equal(E.cancelCustomer(s),false);
  assert.equal(E.rushCrew(s),0);
  assert.equal(s.customers.bakery,0);
  assert.equal(E.production(s).passive,E.production({...s,clientOrder:null}).passive);
  assert.equal(E.totalStaff(s),5);
  const tiny=E.freshState();tiny.upgrades.keyboard=4;
  assert.equal(E.acceptCustomer(tiny,'pixel','rush'),false);
  assert.equal(tiny.clientOrder,null);
});
test('Prestige releases old staff. The same job waits for sufficient new staff and pays exactly once',()=>{
  let s=office();
  E.credit(s,3e6,'event');assert.ok(E.acceptCustomer(s,'bakery','rush'));
  tick(s,.25);const {reward,passiveTarget}=s.clientOrder;
  assert.ok(E.confirmCareerReset(s,E.careerResetQuote(s,'career')).ok);
  s=reload(s);assert.equal(E.rushCrew(s),0);assert.equal(E.totalStaff(s),0);
  assert.ok(E.startRun(s));tick(s);assert.equal(s.clientOrder.passiveDone,.25);
  assert.equal(E.rushCrew(s),0);
  E.credit(s,1e4,'event');assert.ok(E.buyStaff(s,'intern',3));
  assert.equal(E.rushCrew(s),5);
  for(let i=0;i<passiveTarget-1;i++)tick(s);
  const prev=s.cash,busy=E.production(s).passive;
  tick(s);
  assert.equal(E.rushCrew(s),0);
  assert.ok(Math.abs(s.cash-prev-.75*busy-.25*E.production(s).passive)<1e-7);
  s=reload(s);
  assert.equal(E.claimCustomer(s),reward);
  assert.equal(E.claimCustomer(s),0);
  assert.equal(s.customers.bakery,1);
  assert.equal(E.totalStaff(s),5);
});
test('Import rejects invalid rush durations, contract versions and premature approvals',()=>{
  const s=office();E.acceptCustomer(s,'bakery','rush');
  s.clientOrder.passiveTarget=1;assert.throws(()=>reload(s));
  E.cancelCustomer(s);E.acceptCustomer(s,'bakery','active');
  s.clientOrder.terms=10;assert.throws(()=>reload(s));
  s.clientOrder.terms=2;s.clientOrder.passiveDone=1;assert.throws(()=>reload(s));
});
