// Bei der Rohrpost werden die beiden Ventile nacheinander eingeregelt.
// Der Druck wird erst beim Loslassen übernommen. Lesen hat kein Zeitlimit.
const targets=[.64,.4]
export function prime(s,key){
 if(key==='pressure'){s.gauge=0;s.settle=0;s.falling=false}
 if(key==='compare'){s.mistake=null;s.entry=0}
}
export function adjust(s,i,dt,emit){
 const click=name=>emit({type:'sound',name})
 if(s.lockTarget==='compare'){
  if(i.choose!=null)s.entry=i.choose
  if(i.row)s.entry=(s.entry+i.row+3)%3
  if(!i.use&&i.choose==null)return false
  if(s.entry!==1){s.mistake=s.entry;click('dry');return false}
  return true
 }
 const movement=(i.drag||0)+(i.x||0)*dt*.52+(i.hold?(s.falling?-1:1)*dt*.4:0)
 s.dial=Math.min(1,Math.max(0,s.dial+movement))
 if(s.dial>=1)s.falling=true
 if(s.dial<=0)s.falling=false
 const correct=Math.abs(s.dial-targets[s.gauge])<=.062
 s.settle=correct&&!movement?s.settle+dt:0
 if(s.settle<.28)return false
 click('click')
 if(s.gauge===1)return true
 s.gauge=1;s.dial=0;s.settle=0;s.falling=false
 return false
}
const ink='#111417',paper='#f6efd8',red='#be2725',mint='#8dedcf'
export function gauges(g,s){
 g.fillStyle=ink;g.fillRect(0,0,1200,640)
 g.font='38px Block';g.fillStyle=paper;g.fillText('R 17    /    SIHLPOST      •      DRUCKPRÜFUNG',58,73)
 g.fillStyle=mint;g.fillText('0'+(s.gauge+1)+'  /  02',987,73)
 for(const n of [0,1]){
  const x=313+n*574,v=n<s.gauge?targets[n]:n===s.gauge?s.dial:0
  const target=targets[n],valid=Math.abs(v-target)<=.062
  g.save();g.translate(x,340)
  const arc=(r,w,c,a,b)=>{
   g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(0,0,r,a,b);g.stroke()
  }
  const angle=v=>Math.PI*(.8+1.4*v)
  arc(110,218,paper,0,Math.PI*2)
  arc(221,8,n===s.gauge?mint:'#576269',0,Math.PI*2)
  arc(176,38,'#157260',angle(target-.062),angle(target+.062))
  for(let j=0;j<=25;j++){
   g.save();g.rotate(angle(j/25));g.fillStyle=ink;g.fillRect(173,-2,j%5?13:28,4);g.restore()
  }
  g.textAlign='center';g.fillStyle=ink;g.font='bold 26px monospace'
  g.fillText(n?'OST · ABLUFT':'WEST · ZULUFT',0,-63)
  g.save();g.rotate(angle(v));g.fillStyle=red
  g.beginPath();g.moveTo(-32,-10);g.lineTo(163,0);g.lineTo(-32,10);g.fill();g.restore()
  arc(11,21,ink,0,Math.PI*2)
  g.fillStyle=valid?'#106358':ink;g.font='61px Block';g.fillText((v*2.5).toFixed(2).replace('.',',')+' bar',0,99)
  g.fillStyle=n>s.gauge?'#8b9394':mint;g.font='34px Block'
  g.fillText(n<s.gauge?'VERRIEGELT':valid?'LOSLASSEN':n?'SOLL  1,0 bar':'SOLL  1,6 bar',0,274)
  g.restore()
 }
}
