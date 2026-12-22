// --sichern erzeugt mit Node ab 22.15 die Altstände für die Kloten-Tests.
// Auch die inzwischen geänderten Zürcher Module kommen dafür aus PR #19.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {fileURLToPath} from 'node:url'
import {relative,sep} from 'node:path'
import {tmpdir} from 'node:os'
import {writeFileSync,readFileSync} from 'node:fs'
const base='7df27531db8c9d82750d2200b7fd6476bebbcb37'
const dir=fileURLToPath(new URL('../',import.meta.url))
const datei=(weg,phase)=>tmpdir()+'/kloten-02-'+weg+'-kp'+phase+'.json'
if(process.argv.includes('--sichern')){
 const alt=new Set(execFileSync('git',['diff','--relative','--name-only','--diff-filter=M',base,'--','*.js','*.mjs'],
  {cwd:dir,encoding:'utf8'}).trim().split(/\r?\n/))
 registerHooks({load(url,ctx,next){
  const name=url.startsWith('file:')&&relative(dir,fileURLToPath(url)).split(sep).join('/')
  if(alt.has(name)){
   return {shortCircuit:true,format:'module',source:execFileSync('git',['show',base+':fehldruck/'+name],{cwd:dir,encoding:'utf8'})}
  }
  return next(url,ctx)
 }})
 await import('./kloten-altstand.mjs')
 await import('./kloten-funde.mjs')
 const {spielen}=await import('./swiss-weg.mjs'),{fresh}=await import('../progress.js')
 for(const i of [0,1]){
  const s=fresh('swiss02')
  spielen(s,i,e=>{
   if(e.type==='swissSave')writeFileSync(datei(i,s.stage),JSON.stringify(s))
  })
 }
}
const {lesen}=await import('../swiss-lauf.js'),{stand}=await import('../space.js')
const {karte,untergrund}=await import('../swiss-karte.js'),m=karte('swiss02')
let fehler=0
for(const i of [0,1])for(const ph of [2,3,4,5]){
 const raw=readFileSync(datei(i,ph),'utf8'),q=lesen(raw)
 const {x,y,z}=JSON.parse(raw).p,h=untergrund(m,x,z,y)
 const gut=q&&stand(q,x,h,z)&&Math.abs(h-y)<.02
 console.log(i,ph,[x,y,z,h].map(v=>v.toFixed(2)),gut?'ok':'prüfen')
 if(!gut)fehler++
}
assert.equal(fehler,0)
