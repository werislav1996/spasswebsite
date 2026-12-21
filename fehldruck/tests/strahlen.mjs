import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {wall,stand,obstacle} from '../space.js'
import {editions} from '../extras.js'

// Ein Strahl mit Reichweite >1,5 m löst die vollständige Suche aus. Der
// gekürzte Strahl muss bis zu seinem Ende genau denselben Körper treffen.
let seed=19470728
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let count=0
for(const op of [null,...Object.keys(editions)]){
 const s=newGame(false,op),m=editions[op],bodies=m?.solids.filter(q=>q.dynamic)
 stand(s,s.p.x,s.p.y,s.p.z)
 for(let j=0;j<4000;j++){
  s.t=rnd()*18
  s.cartProgress=rnd();s.shuntTime=s.t;s.kranZeit=2.3*rnd()
  s.lineTime=rnd()*(m?.delivery?.duration||46/.78)
  const b=j%2&&bodies?.length?obstacle(s,bodies[Math.floor(rnd()*bodies.length)]):null
  const p=b?{x:b.x+(rnd()-.5)*(b.w+7),z:b.z+(rnd()-.5)*(b.d+7),y:b.y+rnd()*2}:
    {x:rnd()*(m?.width||110),z:rnd()*(m?.depth||88),y:rnd()*(op==='tower'?17:7)}
  const angle=rnd()*6.283,el=rnd()*3.14-1.57
  const v={x:Math.sin(angle)*Math.cos(el),y:Math.sin(el),z:Math.cos(angle)*Math.cos(el)}
  const limit=j%3===1?1.5:.2+1.3*rnd(),a=wall(s,p,v,limit),broad=wall(s,p,v,3)
  assert.equal(a.d,Math.min(limit,broad.d),op+' · '+JSON.stringify({p,v,limit}))
  if(a.d<limit)for(const key of ['kind','mat','floor','damageId'])assert.equal(a.body?.[key],broad.body?.[key])
  count++
 }
}
console.log(count,'kurze Sicht- und Mündungsstrahlen stimmen mit der vollständigen Suche überein.')
