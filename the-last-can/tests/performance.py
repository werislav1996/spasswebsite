"""Längere Chrome-Stichprobe mit drei Durchgängen und wechselnder Lastreihenfolge."""
from browser import web, sync_playwright, OUT
from statistics import median
import json

BENCH = """
async n=>{
  const s=lab.load({wave:49,fort:true})
  s.director.remaining=0
  s.director.boss=null
  s.weapons=[1,2,5,7,10,18].map(type=>({type,level:8,evolved:true,cd:0}))
  let start=0,peak=0,shots=0
  const times=[]
  for(let i=0;i<=144;i++){
    if(s.enemies.length<n)lab.group(n-s.enemies.length)
    peak=Math.max(peak,s.enemies.length)
    shots=Math.max(shots,s.shots.length)
    const t=await new Promise(requestAnimationFrame)
    if(i===24)start=s.time
    if(i>=24)times.push(t)
    if(s.phase!=='fight')throw Error('Kampf verlassen')
  }
  const ms=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
  return {n,peak,shots,frames:ms.length,steps:Math.round((s.time-start)*30),
    fps:+(120000/(times.at(-1)-times[0])).toFixed(2),p95ms:+ms[113].toFixed(2)}
}
"""
if __name__=='__main__':
    with web() as base, sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        p=b.new_page(viewport={'width':1366,'height':768},device_scale_factor=1,has_touch=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(base+'the-last-can/?debug=1')
        p.wait_for_function('!!window.lab')
        p.add_style_tag(content='#dev{display:none}')
        p.evaluate('document.fonts.ready')
        rows=[]
        for order in [[100,250,500,1000],[1000,500,250,100],[250,1000,100,500]]:
            for n in order:
                row=p.evaluate(BENCH,n)
                assert row['steps']>0 and row['peak']>=n and row['frames']==120 and row['shots']>0,row
                rows.append(row)
        assert not errors,errors
        report=dict(chrome=b.version,viewport=[1366,768],fpsMedian={n:median(r['fps'] for r in rows if r['n']==n) for n in order},rows=rows)
        (OUT/'langmessung.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
        print(report['chrome'],report['fpsMedian'])
        b.close()
