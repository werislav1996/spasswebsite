"""Ein echter, mit tools/simulate.js gespielter Lauf als reproduzierbare Bildserie."""
from browser import web,sync_playwright,OUT,ROOT
import subprocess,json
JS="""
import {simulate} from './tools/simulate.js'
const targets=[1,5,10,20,30,40,50]
import {research} from './progress.js'
for(const run of [96]){
  const pictures={},best={}
  const result=simulate(run,20261218,50,1,s=>{
    s.silent=false // Echte Schuss- und Trefferbilder mitführen.
    if(targets.includes(s.wave)&&s.phase==='fight'){
      if(s.wave%10){
        if(s.elapsed>10&&!pictures[s.wave])pictures[s.wave]=structuredClone(s)
      }else{
        const boss=s.enemies.find(e=>e.boss!=null)
        if(boss&&Math.round(s.time*30)%8===0){
          const score=Math.hypot(s.hero.x,s.hero.y)*.85+Math.hypot(boss.x-s.hero.x,boss.y-s.hero.y)+Math.abs(boss.y-s.hero.y)*.58
          if(score<(best[s.wave]??Infinity)){
            best[s.wave]=score
            pictures[s.wave]=structuredClone(s)
          }
        }
      }
    }
    if(s.phase==='win')pictures.win=structuredClone(s)
  })
  if(!result.won||Object.keys(pictures).length!==8)throw Error('Kampagne unvollständig')
  const long=simulate(18,20261218,100,0,s=>{
    s.silent=false
    if(s.wave===100&&s.phase==='fight'&&(s.enemies.filter(e=>e.boss!=null).length===2||s.elapsed>15)&&!pictures[100])pictures[100]=structuredClone(s)
    if(s.completed===100&&!pictures[100])pictures[100]=structuredClone(s)
  },research.map(n=>n.id))
  if(long.completed!==100)throw Error('Endloslauf nicht beendet')
  console.log(JSON.stringify({run,result,pictures}))
}
"""
if __name__=='__main__':
    data=json.loads(subprocess.check_output(['node','--input-type=module','-e',JS],cwd=ROOT/'the-last-can'))
    result=data['result']
    print(data['run'],result['seed'],result['seconds'],result['kills'],result['bosses'])
    assert result['won'] and result['bosses']==5 and result['completed']==50
    with web() as base, sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        page=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(base+'the-last-can/index.html?debug=1')
        page.wait_for_function('!!window.lab')
        page.add_style_tag(content='#dev{display:none}')
        page.evaluate('document.fonts.ready')
        for wave,s in data['pictures'].items():
            page.evaluate('s=>{lab.view.fast=0;lab.restore(s)}',s)
            page.wait_for_timeout(300)
            page.screenshot(path=OUT/('lauf-'+wave+'.jpg'),quality=92)
        assert not errors,errors
        assert page.locator('[data-do=endless]').is_visible()
        page.locator('[data-do=endless]').click()
        assert page.evaluate('lab.get().wave')==51
        b.close()