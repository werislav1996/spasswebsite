// Arrange untouched browser frames on a contact sheet. No game code is loaded here.
async ({title,rows,all})=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const width=450,height=253,pad=26,gap=all?26:10,columns=all?4:6;
  const stride=height+62;
  canvas.width=pad*2+(width+gap)*columns-gap;
  canvas.height=(all?103:136)+Math.ceil(rows.length/(all?columns:1))*stride+pad;
  ctx.fillStyle='#0d181c';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#ffcc63';ctx.fillRect(0,0,canvas.width,5);
  function text(content,x,y,style,colour='#e8eede'){
    ctx.font=style;ctx.fillStyle=colour;ctx.fillText(content,x,y);
  }
  text('TED AIRWAYS    /    LAST BOARDING     +     TERMINAL B7',pad,39,'bold 18px Consolas','#ffcc63');
  text(title,pad,85,'38px Impact');
  if(!all)['SEITENANSICHT','EGO','ZIELEN','LADEN    /    28 %','LADEN    /    54 %','LADEN    /    82 %'].forEach((v,i)=>{
    text(v,pad+i*(width+gap),122,'bold 18px Consolas','#96b1bb');
  });
  for(const [i,row] of rows.entries()){
    const x0=pad+(all?i%columns:0)*(width+gap),y=(all?103:136)+(all?Math.floor(i/columns):i)*stride;
    text(String(row.id).padStart(2,'0')+'    '+row.name,x0,y+29,'bold 21px Consolas','#ffce68');
    const label=all?row.model:row.model+'     /     '+row.label;
    ctx.textAlign='right';text(label,x0+(all?width:columns*(width+gap)-gap),y+29,'17px Consolas','#d3e0df');
    ctx.textAlign='left';
    for(const [j,src] of row.frames.entries()){
      const x=x0+j*(width+gap),top=y+43,pic=new Image();pic.src=src;await pic.decode();
      if(j===0){
        const g=ctx.createRadialGradient(x+224,top+110,3,x+224,top+110,279);
        g.addColorStop(0,'#85999b');g.addColorStop(1,'#35484e');
        ctx.fillStyle=g;ctx.fillRect(x,top,width,height);
      }
      const h=j===0?width*pic.height/pic.width:height;
      ctx.drawImage(pic,x,top+(height-h)/2,width,h);
    }
  }
  return canvas.toDataURL('image/webp',.92).split(',')[1];
}
