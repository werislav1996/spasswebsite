export function gardenObject(a,f,g,key,w,d,h){
  const {round,oval,cube,tube}=a
  switch(key){
    case 'apple':
      tube(g,0x7a4b36,0,1.07,0,.144,2.14,.244)
      for(let j=0;j<7;j++){
        const x=Math.cos(j*2.4)*.582,z=Math.sin(j*2.4)*.605,y=2.37+.3*Math.cos(j*3.25)
        tube(g,0x865138,x*.504,1.96,z*.5,.071,.974,.13).rotation.set(z,0,-x)
        oval(g,[0x5d9155,0x86a658,0x94b65d][j%3],x,y,z,1.49,1.48,1.52)
        for(let k=0;k<4;k++)oval(g,k%2?0xb94a32:0xe19036,x+.52*Math.sin(k*2),y-.41,z+.414*Math.cos(k*2),.136,.119,.14)
      }
      break
    case 'bench':
      f.seat(g,w,d,h,0xe4b263)
      for(const s of [-1,1])cube(g,0x774734,s*.911,.758,.356,.087,.878,.095)
      for(let j=0;j<4;j++)round(g,0xb97e50,0,.698+.139*j,.322,w,.119,.083,.026)
      break
    case 'shed':
      for(let k=0;k<14;k++)cube(g,k%2?0x7d9c89:0x7c9481,0,.063+.129*k,0,w,.121,d)
      cube(g,0x81523d,0,1.722,0,w*.97,.327,d*.994)
      for(const s of [-1,1]){
        cube(g,0xc46b50,s*.541,1.978,0,1.237,.118,d+.311).rotation.z=-s*.322
        cube(g,0xffe2bb,s*.381,.815,d*.5+.047,.074,1.634,.132)
        cube(g,0xbc7d4d,s*.187,.783,d*.5+.035,.352,1.563,.066)
        cube(g,0x744630,0,.862,d*.5+.127,.712,.072,.047).rotation.z=s*.982
      }
      cube(g,0xffe2bb,0,1.57,d*.5+.048,.844,.143,.134)
      break
    case 'flowers':
      round(g,0x986144,0,.108,0,w,.216,d)
      for(let i=0;i<31;i++){
        const x=Math.sin(i*7)*.191,z=(i-15)*.098,y=.526+.132*Math.cos(i*2.4)
        tube(g,0x447542,x,y/2,z,.018,y,.018,5)
        for(let j=0;j<5;j++)oval(g,[0xfad073,0xf19b78,0xf4ece1,0x9e83b8][i%4],x+.071*Math.cos(j*1.257),y+.055*Math.sin(j*1.257),z,.089,.082,.07)
        oval(g,0xc29034,x,y,z,.07,.099,.081)
      }
      break
    case 'bush':for(let j=0;j<5;j++)oval(g,j%2?0x518763:0x80a260,Math.cos(j*1.3)*.22,.24+j*.062,Math.sin(j*1.3)*.17,.642,.597,.636);break
  }
}
export function outside(a,room){
  const {group,oval,cube,merge}=a
  const g=group(room.root)
  for(let i=0;i<8;i++)oval(g,i%2?0xd4c09c:0xbba485,.163*Math.sin(i)+i*.199,.002,-2.78+i*.492,.658,.042,.451).rotation.y=Math.cos(i)*.482
  for(let j=0;j<18;j++)oval(g,j%2?0xd88446:0xefbe53,Math.cos(j*2.4)*1.792,.027,Math.sin(j*2.4)*1.572,.182,.011,.088).rotation.y=j*7.5
  merge(g)
  const fly=group(room.root),bird=group(room.root),leaf=group(room.root)
  for(const s of [-1,1]){
    oval(fly,0xe29b4e,s*.07,0,0,.134,.024,.178)
    oval(fly,0xffeba1,s*.053,.009,.067,.091,.022,.081)
  }
  oval(fly,0x412a1b,0,0,0,.027,.032,.155)
  oval(bird,0x4d726e,0,0,0,.18,.19,.319)
  oval(bird,0x496966,0,.101,.085,.144,.122,.13)
  cube(bird,0xf9af4e,0,.093,.17,.04,.026,.056)
  for(const s of [-1,1])oval(bird,0x557065,s*.131,.036,0,.21,.063,.153)
  oval(leaf,0xe4a045,0,0,0,.23,.023,.126)
  return t=>{
    fly.position.set(1.91+.46*Math.cos(1.97*t),.659+.142*Math.sin(3.54*t),.77+.442*Math.sin(.93*t))
    fly.rotation.y=t*.47
    for(let j=0;j<4;j++)fly.children[j].rotation.z=(j<2?-1:1)*Math.sin(16*t)*.82
    bird.position.set(.68+Math.sin(.663*t)*2.22,2.21+Math.sin(1.711*t)*.522,-1.61+.44*Math.sin(1.151*t))
    bird.rotation.y=Math.sin(.579*t)*2.73
    for(const s of [-1,1])bird.children[s===-1?3:4].rotation.z=s*Math.sin(14*t)*.845
    leaf.position.set(-1.13+Math.sin(t)*.565,.098+.072*Math.sin(2*t),.26+.406*Math.cos(t*.7))
    leaf.rotation.y=-t
  }
}
