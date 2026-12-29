// Neue synthetisierte Klänge ohne externe Tonbank oder Audiogerät prüfen.
import assert from 'node:assert/strict'
import {ladeKlang100,griff100} from '../audio/arsenal100.js'
import {mischeEigenklang} from '../audio/nahklang.js'
import {schuss29d,griff29d} from '../audio/werkstatt29d.js'
import {schuss32} from '../audio/werkstatt32.js'
import {neu128} from '../arsenal128.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {muendungen} from '../werkstatt-teile.js'
const ctx={createBuffer(c,n,sampleRate){
 assert.equal(c,1)
 assert.equal(sampleRate,32000)
 const x=new Float32Array(n)
 return {sampleRate,getChannelData:()=>x}
}}
const clips=new Map(),takes=new Set(),griffe=new Set()
const lese=key=>{assert(clips.has(key),key);return clips.get(key).getChannelData(0)}
const energie=x=>x.reduce((r,v)=>r+v*v,0)

for(const id of neu128){
 ladeKlang100(ctx,clips,id)
 for(const art of ['kitmodern','kittaktik']){
  const p=entwurf(id,null,art),g=current(schiessstand(id,{[id]:p}).w)
  for(let i=0;i<4;i++){
   const name=id+i
   mischeEigenklang(clips.get(name),id,false)
   const kit=schuss29d(ctx,clips,name,g,false)
   assert.notEqual(kit,name)
   const plus=schuss32(ctx,clips,kit,g,false)
   if(art==='kittaktik')assert.notEqual(kit,plus)
   const pcm=lese(plus)
   assert(energie(pcm)>1,id)
   takes.add(pcm.slice(512,704).join())
   if(muendungen(id).includes('suppressor'))
    assert(energie(lese(id+'Quiet'+i))<energie(lese(name))*.69,id)
   if(['snake','nitro','judge'].includes(id)){
    const paar=id+(id==='judge'?'Buck':'Both')
    assert.notDeepEqual(lese(paar+i),lese(name))
    if(paar!=='judgeBuck')assert(energie(lese(paar+'Quiet'+i))<energie(lese(paar+i))*.69)
   }
  }
  for(const typ of ['reload','inspect','shot']){
   const f=vorfuehrung(g,p,typ)
   for(const e of f.ablauf().marken){
    const action=e.art
    const event={id,action,inspection:typ==='inspect'}
    const ton=griff29d(ctx,clips,event,g,griff100(ctx,clips,event))
    if(ton){assert(energie(lese(ton.clip))>.1);griffe.add(ton.clip)}
   }
  }
  for(const action of ['insert','grip','dry','lock','shell']){
   const ton=griff100(ctx,clips,{id,action})
   assert(energie(lese(ton.clip))>.1)
   griffe.add(ton.clip)
  }
 }
}
for(const [k,b] of clips){
 const pcm=b.getChannelData(0)
 assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=1.001),k)
}
assert.equal(takes.size,64)
console.log(takes.size,'Schussvarianten,',griffe.size,'Handgriffe und',clips.size,'Audiopuffer geprüft')
