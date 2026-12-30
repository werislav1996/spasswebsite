// Gemeinsame Druckmotive an der Bahnhofstrasse und in der Marktgasse.
// Deutschland, Europa, Kanton Bern und Schweiz in der Reihenfolge bei Stöckli.
const pi=Math.PI
export function banner(k,n){
 return k.stamp('Marktgasse Fahne '+n,1,(c,w,h)=>{
   c.scale(w/100,h/100)
   c.fillStyle=['#dbb043','#2e4f99','#d52827','#dc2f29'][n]
   c.fillRect(0,0,100,100)
   if(n===0){
     c.fillStyle='#221e23';c.fillRect(0,0,100,33)
     c.fillStyle='#be2426';c.fillRect(0,33,100,34)
   }else if(n===1){
     c.fillStyle='#f8cf5e'
     for(let i=0;i<12;i++){
       c.save();c.translate(50+31*Math.cos(i*pi/6),50+31*Math.sin(i*pi/6))
       c.beginPath()
       for(let j=0;j<10;j++){
         const a=j*pi/5-pi/2,r=j%2?2.36:5.76
         c.lineTo(r*Math.cos(a),r*Math.sin(a))
       }
       c.closePath();c.fill();c.restore()
     }
   }else if(n===2){
     c.fillStyle='#efc757'
     c.beginPath();c.moveTo(0,0);c.lineTo(44,0);c.lineTo(100,56)
     c.lineTo(100,100);c.lineTo(56,100);c.lineTo(0,44);c.closePath();c.fill()
     c.translate(50,50);c.rotate(.69);c.fillStyle='#232223'
     for(const [x,y,r,b] of [[6,-6,23,13],[-17,-12,12,9],[-15,-20,4,4],[-27,-10,8,4],[26,-5,7,12]]){
       c.beginPath();c.ellipse(x,y,r,b,0,0,2*pi);c.fill()
     }
     for(const i of [-19,-5,16,29]){
       c.fillRect(i-4,-3,7,18);c.fillRect(i-9,12,11,5)
     }
   }else{
     c.fillStyle='#fff8ed';c.fillRect(19,41,62,18);c.fillRect(41,19,18,62)
   }
 },112)
}

export function flagStamp(k,blueField){
 return k.stamp('Fahne '+blueField,1,(g,W,H)=>{
   g.scale(W,H);g.fillStyle=blueField?'#347396':'#d4252a';g.fillRect(0,0,1,1)
   g.fillStyle='#fff8e9'
   if(blueField){
     // Gekreuzte Schlüssel und goldener Stern des Ortswappens.
     for(const i of [-1,1]){
       g.save();g.translate(.5,.52);g.rotate(i*.81)
       g.fillRect(-.031,-.42,.062,.76);g.fillRect(-.01,-.405,.16,.146)
       g.beginPath();g.arc(0,.33,.102,0,pi*2);g.lineWidth=.049;g.strokeStyle='#fff8e9';g.stroke()
       g.restore()
     }
     g.fillStyle='#edc44c'
     for(let i=0;i<3;i++){
      g.save();g.translate(.5,.195);g.rotate(i*pi/3);g.fillRect(-.024,-.107,.048,.214);g.restore()
     }
   }else{g.fillRect(.18,.405,.64,.19);g.fillRect(.405,.18,.19,.64)}
   g.fillStyle='#23150c26';g.fillRect(.56,0,.14,1)
 },144)
}
