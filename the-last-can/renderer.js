// Canvas projection. Only the combat simulation owns world coordinates or RNG.
// Sprite atlases and painted terrain are independent of the save snapshot.
import {ambience,sunlight} from './art/scenery.js'
import {climate} from './climate.js'
import {maps,blocked,heightAt} from './maps.js'
import {ink,steel,light,gold,cyan,red,tau,cos,sin,abs,max,min,floor,Y,local,box,oval,path,line,txt,grad,glow,shade,plate,post,cog,star,beam,lamp,canvas} from './art/paint.js'
import {paintedGround,prop} from './art/land.js'
import {hero,weapon,sidearms,drone,tints,castReady} from './art/actors.js'
import {machine,blitMachine} from './art/machines.js'
import {core,structure,tin} from './art/fort.js'
import {materialBadge} from './art/salvage.js'
import {atmosphere,drop,warning,crowdWarnings,effect,isField,shot} from './art/effects.js'
export {castReady}

const previews=new Map()
function mapPreview(id){
  if(previews.has(id))return previews.get(id)
  const map=maps[id],el=canvas(620,310),c=el.getContext('2d')
  c.lineCap='round';c.lineJoin='round'
  c.translate(310,166);c.scale(.556,.556)
  c.drawImage(paintedGround(map,id,true),-1200,-1200*Y,2400,2400*Y)
  for(const p of [...map.props,{kind:'core',x:0,y:0}].sort((a,b)=>a.y-b.y)){
    if(abs(p.x)>680||abs(p.y)>720)continue
    local(c,p.x,p.y*Y-heightAt(id,p.x,p.y),0)
    if(p.kind==='core')core(c,{level:1},.2)
    else prop(c,p,id,.8)
    c.restore()
  }
  c.setTransform(1,0,0,1,0,0)
  atmosphere(c,620,310,id,0,[0,.41,.04,.21,.34,.26][id],{},false,false)
  previews.set(id,el)
  return el
}
function badge(c,k,t){
  const col=tints[k%24],family=k%9
  cog(c,0,0,25,8+(k%4),ink,k*.63,col)
  oval(c,0,0,19,19,grad(c,-20,20,'#3b5060','#162633'),steel)
  if(family===0)for(let i=0;i<3;i++)oval(c,0,0,4+i*5,4+i*5,null,col,2)
  else if(family===1){for(let i=-1;i<=1;i++)path(c,[-12,i*7+1,0,i*7-5,12,i*7+1,12,i*7+5,0,i*7,-12,i*7+5],col)}
  else if(family===2){for(let i=-1;i<=1;i++){box(c,i*8-3,-9,6,18,col,ink);box(c,i*8-3,5,6,3,light)}}
  else if(family===3)path(c,[-11,-9,0,-14,11,-9,9,5,0,14,-9,5],col,ink)
  else if(family===4)star(c,0,0,15,col,5)
  else if(family===5){line(c,[-11,0,11,0],col,7);line(c,[0,-11,0,11],col,7)}
  else if(family===6)path(c,[-4,-14,8,-14,2,-2,13,-3,-7,15,-3,3,-11,3],col)
  else if(family===7){cog(c,0,0,15,7,col,t);oval(c,0,0,6,6,ink)}
  else {for(let j=0;j<3;j++)oval(c,0,0,15,6,null,col,2,j*1.05);lamp(c,0,0,col)}
  const n=1+floor(k/9)%5
  for(let j=0;j<n;j++)oval(c,(j-(n-1)*.5)*6,19,2,2,gold,ink,.8)
}
export function icon(el,kind,type,options={}){
  const c=el.getContext('2d'),w=el.width,h=el.height,k=+type||0,t=options.t||0
  c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round'
  if(kind==='map'){c.drawImage(mapPreview(k),0,0,w,h);return}
  const l=options.level||1
  const widths={hero:k===2?96:88,core:169,weapon:k===4?71:65,enemy:k===16||k===20?75:61,boss:160,building:k===3?115:k===18?93:101,passive:60}
  const z=min(w,h)/(widths[kind]||63)
  local(c,w*.5,h*.5,0,z)
  if(kind==='hero'){
    c.translate(k===2?-4:0,32)
    hero(c,k,{anim:options.anim||'idle',angle:options.angle??.16,weapon:options.weapon??[0,1,4,18][k],evolved:options.evolved,animTime:options.animTime??.5,reloadTime:1,moving:['walk','run'].includes(options.anim),special:options.anim==='skill'?1:0,recoil:options.anim==='fire'?.1:0},t)
    if(k===3){local(c,-29,-41+sin(t*3)*3,0,.67);drone(c,18,t);c.restore()}
  }else if(kind==='weapon'){
    c.rotate(-.32+sin(t*2)*.04);c.translate([16,17,18,19,20].includes(k)?-3:k===4?-13:-8,1)
    if(options.evolved)c.scale(.9,.9)
    weapon(c,k,options.evolved,t)
  }else if(kind==='building'){
    c.translate(k===18?0:k===3?-12:k===2?-9:-5,k===18?29:22)
    structure(c,{type:k,level:l,angle:-.35},t)
  }else if(kind==='core'){
    c.translate(0,45);core(c,{level:l},t,true)
  }else if(kind==='boss'||kind==='enemy'){
    c.translate(kind==='enemy'&&[16,20].includes(k)?-6:0,kind==='boss'?38:18)
    const phase=options.phase||1
    const guarded=kind==='boss'?k===5||k===6||k===9&&phase===1:k===4||k===20
    machine(c,{type:k,boss:kind==='boss'?k:null,phase,front:guarded?1:0},t)
  }else if(kind==='gold')tin(c,0,0,1.65)
  else if(kind==='passive'&&[16,44,45,50,84,85].includes(k))materialBadge(c,k,t)
  else badge(c,k,t)
  c.restore()
}
function footprint(c,map,p,r){
  c.beginPath()
  if(!maps[map].plateau)c.ellipse(p.x,p.y*Y,r,r*Y,0,0,tau)
  else{
    // Project the perimeter onto the ground on both sides of the cliff.
    for(let j=0;j<144;j++){
      const a=j*tau/144,x=p.x+cos(a)*r,y=p.y+sin(a)*r
      c.lineTo(x,y*Y-heightAt(map,x,y))
    }
    c.closePath()
  }
}
function guide(c,s,view,z){
  const g=view.ghost,p=g||view.selected
  const contrast=min(1.75,max(1,1/z))
  c.save()
  footprint(c,s.map,s.core,576)
  c.fillStyle='#0528433d';c.fill()
  c.strokeStyle='#a8eddfac';c.lineWidth=1.7*contrast;c.stroke()
  // Pre-mark every square overlapping an enemy once, including large bosses.
  // Ignore underground units, as the placement calculation does.
  const occupied=new Set()
  for(const e of s.enemies){
    if(e.hp<=0||e.underground)continue
    const r=min(88,30+e.r)
    if(abs(e.x)>576+r||abs(e.y)>576+r)continue
    for(let y=Math.ceil((e.y-r)/64);y<=(e.y+r)/64;y++){
      for(let x=Math.ceil((e.x-r)/64);x<=(e.x+r)/64;x++){
        if((e.x-64*x)**2+(e.y-64*y)**2<r*r)occupied.add(x+y*32)
      }
    }
  }
  for(let y=-576;y<=576;y+=64)for(let x=-576;x<=576;x+=64){
    if(x*x+y*y>576**2)continue
    const y0=y*Y-heightAt(s.map,x,y)
    const taken=s.buildings.some(o=>(o.x-x)**2+(o.y-y)**2<(o.r+30)**2)
    const invalid=taken||blocked(s,x,y,30)||x*x+y*y<(s.core.r+30)**2||
        (s.hero.x-x)**2+(s.hero.y-y)**2<(s.hero.r+30)**2||occupied.has((x+y*32)/64)
    if(invalid){
      box(c,x-30,y0-20,60,40,taken?'#1322347d':'#8b261c39',taken?'#ffd287af':'#ffab8c81',4,1.2)
      for(let j=-1;j<=1;j++)line(c,[x+j*15-8,y0+10,x+j*15+8,y0-10],'#ffd7ae78',2.1)
    }else{
      box(c,x-30,y0-20,60,40,'#58ffef10','#c6fff771',4,1.05)
      if(g)oval(c,x,y0,1.4*contrast,1.4*contrast,'#d6fff3b3')
    }
  }
  if(p?.range>0){
    const offline=!g&&p.powered===false&&!(p.ready>0)
    const tone=offline?'#f2ae72':p.type===18?'#85ffd8':cyan
    footprint(c,s.map,p,p.range)
    c.fillStyle=tone+'1a';c.fill()
    c.strokeStyle='#1021308f';c.lineWidth=4.5*contrast;c.stroke()
    c.strokeStyle=tone;c.lineWidth=2.1*contrast
    if(g||offline)c.setLineDash([11*contrast,6*contrast])
    c.stroke();c.setLineDash([])
  }
  c.restore()
}
function availableToStation(p,d){
  return p?.type===18&&!(p.powered===false&&!(p.ready>0))&&!d.pulling&&d.value>0&&
    (d.kind==='scrap'||d.kind==='xp')&&(d.x-p.x)**2+(d.y-p.y)**2<=p.range**2
}
function selection(c,s,view,z,t){
  const g=view.ghost,p=g||view.selected
  if(!p)return
  const invalid=g&&(g.valid===false||g.reason),col=g?(invalid?'#ff795d':cyan):gold
  const core=p===s.core||p.id===0,sw=core?76:32,sh=core?37:22
  const scale=min(1.8,max(1,1/z))
  // Die Vorschau lässt passende Beute auch hinter einem Baum erkennen.
  // Kisten, Dosen und bereits von der Figur angezogene Pakete bleiben unten.
  if(p.type===18)for(const d of s.drops)if(availableToStation(p,d)){
    oval(c,d.x,d.y*Y-heightAt(s.map,d.x,d.y),16,10,'#172a3b66',d.kind==='xp'?'#6cdbff':'#ffbe57',2)
    drop(c,d,t,true,s.map)
  }
  local(c,p.x,p.y*Y-heightAt(s.map,p.x,p.y),0)
  if(g){
    const conflict=s.buildings.some(b=>(b.x-g.x)**2+(b.y-g.y)**2<(b.r+30)**2)
    box(c,-31,-21,62,42,invalid?'#a32d2970':'#43fce839',col,5,1.6)
    c.globalAlpha=conflict?.2:invalid?.54:.9
    structure(c,{...g,level:1},t)
    c.globalAlpha=1
  }
  // Brackets stay legible even with the reduced zoom on a phone. Draw the
  // selected building normally so its status lamps and upgrade remain clear.
  for(const a of [-1,1])for(const b of [-1,1]){
    const arm=[a*(sw-12),b*sh,a*sw,b*sh,a*sw,b*(sh-9)]
    line(c,arm,ink,5*scale);line(c,arm,col,2.6*scale)
  }
  if(g){
    local(c,0,-66-7*(scale-1),0,scale)
    oval(c,0,0,10,10,ink,col,1.7)
    if(invalid){line(c,[-4,-4,4,4],col,2.9);line(c,[-4,4,4,-4],col,2.9)}
    else line(c,[-5,0,-1,4,5,-4],col,2.9)
    c.restore()
  }else{
    const y=core?-124:p.type===18?-76:-65
    path(c,[-8,y,8,y,0,y+8],gold,ink,2)
  }
  c.restore()
}
function links(c,s,g){
  const walls=s.buildings.filter(b=>b.type<2)
  if(g&&g.type<2)walls.push(g)
  const byCell=new Map(walls.map(b=>[b.x+','+b.y,b]))
  for(let a of walls)for(let [dx,dy] of [[64,0],[0,64]]){
    const b=byCell.get((a.x+dx)+','+(a.y+dy))
    if(!b)continue
    const pts=[a.x,a.y*Y-12-heightAt(s.map,a.x,a.y),b.x,b.y*Y-12-heightAt(s.map,b.x,b.y)]
    line(c,pts,ink,15);line(c,pts,g===a||g===b?cyan:a.level<2?'#975932':steel,11)
    line(c,[a.x,pts[1]-4,b.x,pts[3]-4],light,2)
  }
}
function groundMotion(c,s,t){
  if(s.map===2){
    const towers=s.props.filter(p=>p.kind==='cable').sort((a,b)=>a.x-b.x)
    for(let i=1;i<towers.length;i++){
      const a=towers[i-1],b=towers[i],u=(t*.09+i*.3)%1
      const v=a.y*Y-89-heightAt(2,a.x,a.y),w=b.y*Y-89-heightAt(2,b.x,b.y)
      line(c,[a.x,v,b.x,w],ink,1.5)
      const x=a.x+(b.x-a.x)*u,y=v+(w-v)*u
      line(c,[x,y,x,y+9],ink,2);plate(c,x,y+24,20,6,15,red,steel);box(c,x-11,y+14,16,6,ink)
    }
  }
  if(s.map===3)for(let lane of [-1,1]){
    const y=(lane<0?-174:162)*Y
    for(let i=-11;i<11;i++){
      const x=lane*(i*57-t*64%57)
      line(c,[x+7,y-11,x-5,y,x+7,y+11],'#ffc358a1',4)
    }
  }
  if(s.map===5){
    const p=maps[5].spawns[s.portal]
    if(p)oval(c,p[0],p[1]*Y,53+sin(t*4)*6,31,null,cyan,3)
  }
}
function camp(c,t){
  for(let a of [-1,1]){
    local(c,a*71,-57,sin(t*.6+a)*.42+a*.74)
    const g=grad(c,-244,0,'#fff8bc00','#fff8bc49')
    path(c,[-5,0,-56,-245,56,-245,5,0],g);c.restore()
  }
  local(c,83,73,0);glow(c,0,-9,61,'#ff923e',.65)
  for(let j=0;j<9;j++){
    oval(c,cos(j*2.1)*17,sin(j*2.1)*8,6,5,steel,ink)
    const x=sin(j*3.9)*9
    path(c,[x-5,0,x+sin(t*12+j)*5,-20-abs(sin(t*7+j))*18,x+8,-3],j%2?'#ff992e':'#ffdf65')
  }
  for(let i=0;i<8;i++){
    const z=(t*.63+i/8)%1
    c.globalAlpha=(1-z)*.35;oval(c,z*z*46,-22-z*88,4+z*13,5+z*13,'#d3d2c2')
  }c.restore()
}
function paintHero(c,s,t,settings){
  const h=s.hero
  oval(c,0,0,22,12,'#ffd46d44','#fff5ad',1.9)
  if(h.shield>0||h.invuln>0)oval(c,0,-24,30,38,'#51ffea10',cyan,1.5)
  if(h.dash>0)line(c,[0,-10,-cos(h.moveAngle)*48,-10-sin(h.moveAngle)*32],'#fffcaf91',7)
  sidearms(c,s,t,settings.flash!==false)
  hero(c,s.char,{...h,angle:h.recoil>0?h.angle:s.aim??h.angle,flashEnabled:settings.flash!==false,weapon:h.weapon??s.weapons[0]?.type,anim:s.phase==='win'||s.phase==='loss'?s.phase:h.anim},t,s.weapons.find(w=>w.type===h.weapon))
  if(s.aim!=null){const x=cos(s.aim),y=sin(s.aim)*Y
    line(c,[x*29,y*29-22,x*65,y*65-22],'#ffef97ad',2)
    oval(c,x*65,y*65-22,5,5,null,gold,2)
  }
}
// Keep one recent number per screen-sized cell and cap decorative bursts,
// never the damage areas themselves. This also keeps the player's feet visible.
function crowdEffects(c,s,t,settings,visible,seen,build){
  let shots=20,rings=5,bursts=18,labels=24,beams=24
  seen.clear()
  for(let i=s.fx.length-1;i>=0;i--){
    const f=s.fx[i],kind=f.kind
    if((build&&kind==='build')||(f.x2==null&&!visible(f,100)))continue
    if(kind==='text'){
      if(labels<=0||settings.numbers===false)continue
      const cell=floor(f.x/52)*128+floor(f.y/42)
      if(seen.has(cell))continue
      seen.add(cell);labels--
    }else if(kind==='ring'){
      if(rings--<=0)continue
    }else if(kind==='blast'||kind==='death'){
      if(bursts--<=0&&f.r<120)continue
    }else if(kind==='beam'){
      if(beams--<=0)continue
    }else if(kind==='shot'||kind==='hit'||kind==='plate'||kind==='shield'||kind==='spark'){
      if(shots--<=0)continue
    }
    effect(c,f,t,settings,true,s.map)
  }
}
export class Renderer {
  constructor(el){
    this.el=el;this.c=el.getContext('2d',{alpha:false});this.rows=[];this.seen=new Set();this.impacts=new Map()
    this.x=0;this.y=0;this.z=1;this.px=0;this.py=0;this.offsetX=0;this.offsetY=0
  }
  pan(dx,dy){
    this.offsetX=max(-480,min(480,this.offsetX-dx/this.z))
    this.offsetY=max(-520,min(520,this.offsetY-dy/(this.z*Y)))
  }
  world(clientX,clientY){
    const rect=this.el.getBoundingClientRect()
    const x=this.x+(clientX-rect.left-this.px)/this.z,base=this.y+(clientY-rect.top-this.py)/this.z/Y
    let y=base
    const plateau=maps[this.id]?.plateau
    if(plateau){
      // Invert y*Y - height on the continuous ramps, starting on the upper
      // surface if the north cliff hides a second point at the same pixel.
      y+=plateau.height/Y
      for(let i=0;i<11;i++)y=base+heightAt(this.id,x,y)/Y
    }
    return {x,y}
  }
  screen(x,y){return {x:(x-this.x)*this.z+this.px,y:((y-this.y)*Y-heightAt(this.id,x,y))*this.z+this.py}}
  draw(s,settings={},view={}){
    const c=this.c,el=this.el,w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight
    const auto=!settings.quality||settings.quality==='auto'
    const count=s.enemies.length
    this.compact=!view.menu&&count>(this.compact?118:140)
    const crowd=this.compact
    // Adaptive render resolution affects the canvas only. HTML HUD and input
    // continue in CSS pixels. Keep the tier until the group has thinned out.
    const desired=count>700?3:count>370?2:count>170?1:0
    if(!this.tier||desired>=this.tier||count<[0,140,300,600][this.tier])this.tier=desired
    this.simplify=this.slow>(this.simplify?3:18)
    const low=settings.quality==='low'||auto&&(this.tier>0||this.simplify)
    // Die Gruppensymbole hängen nur von der Gegnerzahl ab. Feste Profile
    // übernehmen weder die Detailreduktion noch das Bildraster der Automatik.
    const full=settings.quality==='high'||settings.quality==='ultra'
    const limit=full?2:low?[1,.94,.81,.7][this.tier]:1.5
    const dpi=min(devicePixelRatio||1,limit,Math.sqrt(3000000/(w*h)))
    const width=Math.round(w*dpi),height=Math.round(h*dpi)
    if(el.width!==width||el.height!==height){el.width=width;el.height=height}
    const menu=view.menu,build=view.build,t=menu?(view.t??s.time):s.time
    const heroTime=s.phase==='win'||s.phase==='loss'?(view.t??t):t
    const m=maps[s.map]
    if(this.id!==s.map){
      this.ground=paintedGround(m,s.map);this.id=s.map
    }
    const now=performance.now()
    c.setTransform(dpi,0,0,dpi,0,0);c.lineJoin='round';c.lineCap='round'
    this.z=menu?max(w/890,h/558):build?min(w/930,h/630):max(w/1400,h/850,min(w/1110,h/610))
    this.px=w*(menu&&!view.title?.68:.5);this.py=h*(menu?.48:build?.406:.53)
    const center=menu||build||view.overview
    if(!build)this.offsetX=this.offsetY=0
    // Clamp the camera before its frustum runs off the painted border.
    const limX=max(0,1160-w/(2*this.z)),limY=max(0,1160-h*.54/(this.z*Y))
    this.x=center?this.offsetX:max(-limX,min(limX,s.hero.x*.93))
    this.y=center?this.offsetY:max(-limY,min(limY,s.hero.y*.93))
    this.y-=heightAt(s.map,center?0:s.hero.x,center?0:s.hero.y)/Y
    const shake=settings.shake!==false&&!menu&&!build&&s.hitAt!=null?max(0,1-(s.time-s.hitAt)*6)*4:0
    c.fillStyle=['#466748','#213244','#658398','#392f35','#102e34','#201839'][s.map];c.fillRect(0,0,w,h)
    c.save()
    c.translate(this.px+shake*sin(t*84),this.py+shake*cos(t*59));c.scale(this.z,this.z);c.translate(-this.x,-this.y*Y)
    c.drawImage(this.ground,-1200,-1200*Y)
    const rx=w/this.z,ry=h/this.z/Y,left=this.x-this.px/this.z-100,top=this.y-this.py/this.z/Y-140
    const visible=(o,pad=0)=>o.x>left-pad&&o.x<left+rx+200+pad&&o.y>top-pad&&o.y<top+ry+370+pad
    const sky=climate(s.map,t,s.blizzard),night=menu?.54:sky.night
    if(s.map===2){
      // Snow squalls fade in and out without adding state to a run or save.
      const dt=t-(this.skyAt??-10)
      if(dt<0||dt>1)this.flurry=sky.snow
      this.flurry+=(sky.snow-this.flurry)*min(1,max(0,dt)*1.7)
      sky.snow=this.flurry;this.skyAt=t
    }else this.skyAt=undefined
    if(settings.weather===false)sky.wind=sky.rain=sky.snow=sky.fog=sky.storm=0
    sunlight(c,s,sky,visible,low)
    ambience(c,m,s.map,t,sky,visible,low)
    groundMotion(c,s,t)
    if(build)guide(c,s,view,this.z)
    for(const a of s.shots)if(isField(a)&&visible(a,a.r))shot(c,a,t,low,s.map)
    if(crowd)crowdWarnings(c,s,t)
    else for(const a of s.hazards)if(!a.projectile)warning(c,a,t,false,s.map)
    const stationPreview=build&&(view.ghost||view.selected)
    for(const d of s.drops)if(visible(d)&&!availableToStation(stationPreview,d))drop(c,d,t,low,s.map)
    links(c,s,view.ghost?.valid===false||view.ghost?.reason?null:view.ghost)
    const rows=this.rows;let n=0
    const add=(o,key)=>{
      if(!visible(o))return
      let row=rows[n]||(rows[n]={})
      row.y=o.y;row.z=heightAt(s.map,o.x,o.y);row.key=key;row.o=o;n++
    }
    for(let p of s.props)if(!(p.hp<=0))add(p,'map')
    for(let b of s.buildings)add(b,'tower')
    add(s.core,'core')
    for(let e of s.enemies)if(e.hp>0)add(e,'enemy')
    if(menu){
      camp(c,t)
      for(let j=0;j<4;j++){
        const a=t*.19+j*1.57
        add({x:cos(a)*184,y:sin(a)*207+9,id:j,angle:a+1.57,moveAngle:a+1.57,moving:true,anim:'walk'},'patrol')
      }
    }else if(!crowd)add(s.hero,'hero')
    rows.length=n;rows.sort((a,b)=>a.y-b.y)
    const bosses=s.enemies.filter(e=>e.boss!=null&&e.hp>0)
    // Ein Durchgang über den begrenzten Effektpuffer, auch bei grossen Gruppen.
    this.impacts.clear()
    for(const f of s.fx)if((f.kind==='plate'||f.kind==='hit')&&f.owner>0)this.impacts.set(f.owner,f)
    for(let row of rows){
      let o=row.o
      if(crowd&&row.key==='enemy'&&o.boss==null&&!o.part&&!o.underground&&!o.bounty){
        blitMachine(c,o,t,settings.flash!==false,row.z,this.impacts.get(o.id))
        continue
      }
      local(c,o.x,o.y*Y-row.z,0)
      const close=!menu&&o.y>s.hero.y&&o.y-s.hero.y<145&&abs(o.x-s.hero.x)<(o.r||35)+23
      if(row.key==='map'||row.key==='core'||row.key==='tower'){
        if(close||bosses.some(e=>o.y>e.y&&o.y-e.y<170&&abs(o.x-e.x)<(o.r||36)+52))c.globalAlpha=.4
        if(menu&&rows.some(r=>r.key==='patrol'&&o.y>r.y&&o.y-r.y<138&&abs(o.x-r.o.x)<(o.r||34)+13))c.globalAlpha=.57
      }
      switch(row.key){
        case 'map':prop(c,o,s.map,t,night,sky.wind);break
        case 'tower':structure(c,menu?{...o,angle:sin(t*.81+o.x)*2.6}:o,t);break
        case 'core':core(c,o,t,menu);break
        case 'enemy':machine(c,o,t,settings,low,this.impacts.get(o.id));break
        case 'patrol':hero(c,o.id,o,t);break
        case 'hero':paintHero(c,s,heroTime,settings);break
      }
      if(o.shield>0&&(row.key==='core'||row.key==='tower'))oval(c,0,-14,o.r+5,o.r*.94,'#7cfaff0e','#7cfaff96',2)
      c.restore()
    }
    if(menu)for(let j=0;j<3;j++){
      let a=t*.71+j*2.08
      local(c,cos(a)*199,sin(a)*58-108,0);drone(c,j===1?19:18,t,j===0);c.restore()
    }
    if(s.drones)for(let d of s.drones){local(c,d.x,d.y*Y-heightAt(s.map,d.x,d.y)-39+sin(t*5)*3,0);drone(c,d.type,t,d.evolved);c.restore()}
    for(let a of s.shots)if(!isField(a)&&visible(a))shot(c,a,t,low,s.map)
    for(let a of s.hazards)if(a.projectile&&visible(a))shot(c,a,t,low,s.map)
    if(crowd){
      crowdEffects(c,s,t,settings,visible,this.seen,build)
      local(c,s.hero.x,s.hero.y*Y-heightAt(s.map,s.hero.x,s.hero.y),0)
      paintHero(c,s,heroTime,settings)
      c.restore()
    }else for(const f of s.fx){
      // Das Bauzeichen steht sonst bei angehaltener Zeit auf der Anlage.
      if(build&&f.kind==='build')continue
      if(f.x2!=null||visible(f,120))effect(c,f,t,settings,low,s.map)
    }
    if(build)selection(c,s,view,this.z,t)
    c.restore()
    atmosphere(c,w,h,s.map,t,night,settings,low,s.blizzard,sky)
    if(menu){
      const halo=c.createRadialGradient(w*.67,h*.33,0,w*.67,h*.33,h*.63)
      halo.addColorStop(0,'#ffe2a724');halo.addColorStop(1,'#ffe2a700')
      c.fillStyle=halo;c.fillRect(0,0,w,h)
    }
    const cost=performance.now()-now
    this.slow=min(36,max(0,(this.slow||0)+(cost>15?3:-1)))
  }
}
