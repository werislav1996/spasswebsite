"use strict";
// Hand-lettered 7 × 9 glyphs. Render the marquee at native pixel resolution.
(() => {
  const glyphs={
    D:[124,126,103,99,99,99,103,126,124],
    O:[62,127,99,99,99,99,99,127,62],
    N:[99,115,115,123,127,111,103,103,99],
    K:[99,103,110,124,120,124,110,103,99],
    E:[127,127,96,126,126,96,96,127,127],
    Y:[99,99,99,119,62,28,28,28,28],
    T:[127,127,28,28,28,28,28,28,28]
  };
  const canvas=document.getElementById("logo"),ctx=canvas.getContext("2d");
  function block(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function title(text,top,unit,colors){
    const shape=[],x0=Math.floor((canvas.width-(text.length*8-1)*unit)/2);
    for(let j=0;j<text.length;j++)for(let y=0;y<9;y++)for(let x=0;x<7;x++){
      if(glyphs[text[j]][y]&(64>>x))shape.push([x0+(j*8+x)*unit,top+y*unit,y]);
    }
    for(const [x,y] of shape)block(x-1,y-1,unit+3,unit+6,"#060418");
    for(const [x,y] of shape)block(x+1,y+3,unit,unit+2,colors[5]);
    for(const [x,y] of shape)block(x,y+2,unit,unit+1,colors[4]);
    for(const [x,y,row] of shape){
      block(x,y,unit,unit,colors[row<4?1:row<6?2:3]);
      if(!shape.some(([a,b])=>a===x&&b===y-unit))block(x,y,unit,1,colors[0]);
      if(!shape.some(([a,b])=>a===x-unit&&b===y))block(x,y,1,unit,colors[0]);
    }
  }
  title("DONKEY",1,3,["#fffbb6","#ffdf27","#ffad17","#ff7728","#e93431","#95143e"]);
  title("TED",34,3,["#ffffff","#fffde5","#ffeaa5","#ffca5a","#ff5d24","#af1841"]);
  for(const x of [10,124]){
    const rows=["  11  11  ","  11  11  ","1        1","11  11  11","11 1111 11","  111111  "," 11111111 "," 11111111 ","  11  11  "];
    for(let i=0;i<rows.length;i++)for(let j=0;j<10;j++)if(rows[i][j]==="1"){
      block(x+j*2,42+i*2,2,3,"#8d143f");block(x+j*2,41+i*2,2,2,i<5?"#ff6652":"#f43d51");
    }
  }
})();
