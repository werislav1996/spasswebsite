// Ein Druckbogen für Korrektur, Falz, Versand, Verkauf und die Verladung.
// y ist die Auflagefläche, a die Y-Drehung des Falzes. Satz und Foto liegen
// in einer einzigen Atlas-Kachel, auch auf dem bewegten Förderband.
export function ausgabe(k,x,y,z,w=.52,d=.37,a=0,paket=0){
 const uv=k.stamp('ZH / Morgenrot / Nachtausgabe',1.41,(g,W,H)=>{
  const rot='#a12728',schwarz='#222d34',papier='#f3edda'
  g.save();g.scale(W/210,H/149)
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const zeile=(text,x,y,h,max,c=schwarz)=>{
   g.fillStyle=c;g.font='bold '+h+'px Georgia, serif';g.fillText(text,x,y,max)
  }
  block(0,0,210,149,papier)
  block(6,5,198,31,rot);zeile('MORGENROT',10,31,30,190,papier)
  zeile('ZÜRICH    /    NACHTAUSGABE',7,44,7,132)
  zeile('R 17',175,44,7,26,rot)
  block(6,47,198,1,schwarz);zeile('Die Stadt bleibt wach',6,67,20,196)
  block(6,72,112,55,'#567583');block(6,111,112,16,'#283c43')
  block(88,78,11,11,'#efbe6b')
  for(let j=0;j<12;j++){
   const h=[17,23,14,36,22,16,23][j%7],u=6+j*9
   block(u,114-h,8,h,'#26353e')
   for(let i=0;i<3;i++)block(u+2,118-h+i*4,3,1.6,(i+j)%3?'#b58159':'#fbe2a9')
  }
  for(let i=0;i<9;i++)block(8+i*12,115+i%3,9,2,'#d8c288')
  block(124,72,78,5,rot)
  for(let j=0;j<2;j++)for(let i=0;i<16;i++)block(124+41*j,80+i*3.8,36-i%5,1.65,schwarz)
  for(let i=0;i<3;i++)block(6,132+i*3.8,110-i*6,1.65,schwarz)
  g.restore()
 },121)
 const deck=y+paket
 if(paket){
  k.box(x,y+paket/2,z,w,paket,d,0xd3cbb6,14,0,a)
  k.box(x,y+paket*.55,z,w+.003,.009,d+.003,0xb1a893,0,0,a)
 }
 k.poster(uv,x,deck+.003,z,w,d,a,0,-Math.PI/2)
 if(paket)for(const i of [-1,1]){
  const u=i*w*.315
  k.box(x+u*Math.cos(a),y+paket/2+.005,z-u*Math.sin(a),w*.055,paket+.01,d+.009,0x28615c,0,0,a)
 }
}
