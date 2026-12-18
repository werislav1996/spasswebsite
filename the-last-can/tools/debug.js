// Wird nur bei ?debug=1 dynamisch geladen. Das Profil lebt ausschliesslich im Speicher.
import {create,launch,levelUp,tick,choose,nextXP} from '../engine.js'
import {profile,crew,difficulties} from '../progress.js'
import {maps} from '../maps.js'
import {weapons,buildings,take,build,power,improve} from '../combat.js'
import {spawn,enemies,bosses} from '../director.js'
import {sounds} from '../audio.js'
import {fx,animate} from '../common.js'
import {icon} from '../renderer.js'
const anims=['idle','walk','run','fire','reload','swap','skill','hit','heal','collect','build','repair','level','win','loss','dodge']
const effects=['blast','spark','heal','ring','shield','death','hit','build','level','text']
const options=(k,items)=>`<select id="d-${k}" aria-label="${k}">${items.map((item,i)=>`<option value="${i}">${item.name||item}</option>`).join('')}</select>`
const action=(id,name)=>`<button data-id="${id}">${name}</button>`
export function install({renderer,view:v,audio,get,set,show,sync,toast}){
  const panel=document.createElement('details')
  panel.id='dev'
  panel.innerHTML=`<summary>TEST · <span id="fps"></span></summary>
    <div>${options('char',crew)}${options('map',maps)}${options('diff',difficulties)}
    <label>Welle <input id="d-wave" type="number" min="1" value="1"></label><label>Seed <input id="d-seed" type="number" value="20261218"></label>${action('start','Laden')}</div>
    <div>${options('boss',bosses)}${action('boss','Boss')}${options('enemy',enemies)}<input id="d-count" type="number" value="25">${action('enemy','Gruppe')}</div>
    <div>${options('weapon',weapons)}${action('weapon','Waffe')}${action('evo','Evolution')}${options('building',buildings)}${action('building','Bauen')}</div>
    <div>${action('resources','Ressourcen')}${action('god','Schutz umschalten')}${action('level','Level')}${action('speed','Tempo ×1/3/10')}</div>
    <div>${options('anim',anims)}${action('anim','Pose')}${options('fx',effects)}${action('fx','Effekt')}${options('sound',sounds)}${action('sound','Ton')}</div>`
  document.body.append(panel)
  const val=k=>+document.getElementById('d-'+k).value
  document.getElementById('d-diff').value='1'
  const pos=[[12,0,-128],[2,-128,0],[2,128,0],[6,128,-128],[5,-128,128],[8,-128,-128],[12,0,192],[13,64,128],[0,-64,128],[1,0,128],[7,192,64],[4,-192,-64],[17,64,-192],[3,192,-64],[12,-192,64],[11,0,-192],[14,256,0],[9,-256,0]]
  function load({char=0,map=0,diff=1,wave=1,seed=20261218,fort=false,god=true,begin=true}={}){
    const s=create({debug:true,char,map,diff,seed},profile())
    Object.assign(v,{char,map,diff,weapon:s.weapons[0].type})
    s.mods.artillery=s.mods.hangar=1
    s.wave=Math.max(1,Math.floor(wave));s.completed=s.wave-1;s.god=god
    if(fort){
      s.scrap=50000
      const l=1+[5,15,27,39].filter(w=>s.wave>=w).length
      for(let i=1;i<l;i++)improve(s,s.core)
      for(const [type,x,y] of pos.slice(0,Math.min(pos.length,Math.floor(s.wave*.42)))){
        const b=build(s,type,x,y)
        if(b){b.ready=0;for(let i=1;i<Math.min(l,4);i++)improve(s,b)}
      }
      power(s)
      s.fx=[];s.scrap=135+s.wave*4
    }
    if(begin)launch(s)
    set(s)
    return s
  }
  function group(n,type){
    const s=get()
    for(let i=0;i<Math.min(n,1200);i++){
      const a=i*2.39996323,r=165+(i*71)%360
      const e=spawn(s,type??i%24,r*Math.cos(a),r*Math.sin(a))
      if(e)e.summoned=true
    }
  }
  function weapon(type,evolved=false){
    const s=get()
    s.weapons=[{type,level:8,evolved:false,cd:0}]
    s.hero.weapon=type;s.hero.evolved=false
    if(evolved){
      s.passives=[];take(s,{kind:'passive',type,rarity:2})
      s.cores++;take(s,{kind:'evo',type,rarity:4})
    }
    sync()
  }
  function preview(type){
    const s=get()
    weapon(type);s.passives=[]
    take(s,{kind:'passive',type,rarity:2})
    s.cores++;s.xp=nextXP(s);levelUp(s);sync()
  }
  function command(id){
    const s=get()
    if(id==='start')load({char:val('char'),map:val('map'),wave:val('wave'),seed:val('seed'),diff:val('diff')})
    else if(id==='sound'){audio.unlock({});audio.play(s,sounds[val('sound')],s?.hero,val('weapon'))}
    else if(!s)toast('Zuerst Testlauf laden.')
    else if(id==='boss')spawn(s,0,260,36,false,val('boss'))
    else if(id==='enemy')group(val('count'),val('enemy'))
    else if(id==='weapon'||id==='evo')weapon(val('weapon'),id==='evo')
    else if(id==='building'){
      s.scrap+=1500
      for(const [,x,y] of pos)if(build(s,val('building'),x,y))break
    }else if(id==='resources'){s.scrap+=2000;s.cores+=6;s.gold+=100}
    else if(id==='god'){s.god=!s.god;toast('Schutz '+(s.god?'ein':'aus'))}
    else if(id==='speed'){v.fast=v.fast===1?3:v.fast===3?10:1;toast('Tempo ×'+v.fast)}
    else if(id==='level'){s.xp=nextXP(s);levelUp(s);sync()}
    else if(id==='anim')animate(s,anims[val('anim')],3)
    else if(id==='fx')fx(s,effects[val('fx')],s.hero.x,s.hero.y,{life:1.5,color:'#ffaf48',r:82,text:'123'})
  }
  panel.onclick=e=>{if(e.target.dataset.id)command(e.target.dataset.id)}
  window.lab={load,get,restore:s=>{s.debug=true;set(s)},show,sync,group,weapon,preview,renderer,spawn,tick,choose,build,improve,power,icon,view:v,command}
  return {fps:n=>document.getElementById('fps').textContent=n+' FPS'}
}