// Drei freiwillige Funde. Das Blatt auf dem Tisch und die Leseansicht
// benutzen dieselbe Druckvorlage. Auch nach dem Fund bleibt das Blatt liegen.
export const documents={
 abzug:{pos:[73.45,6.077,14.81],title:'Kopierprotokoll',id:'K–04',time:'03.12',angle:-.08},
 nachtrag:{pos:[77.26,5.906,20.52],title:'Korrekturfahne',id:'R–17',time:'03.36',angle:.14},
 archiv:{pos:[86.487,6.36,8.72],title:'Registerauszug',id:'A–09',time:'04.02',angle:Math.PI/2}
}
export const found=s=>Object.keys(documents).filter(key=>s.flags[key]).length
export function files(scene,photo){
 const T=globalThis.THREE,papers={}
 for(const [key,q] of Object.entries(documents)){
  const canvas=document.createElement('canvas'),ink='#171819',red='#b51b25',cream='#fcf6e5'
  canvas.width=1200;canvas.height=640
  const g=canvas.getContext('2d'),rect=(x,y,w,h,col=ink)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const type=(text,x,y,h,col=ink,width=1084,font='Block')=>{
   g.fillStyle=col;g.font=h+'px '+font;g.fillText(text,x,y,width)
  }
  rect(0,0,1200,640,cream);rect(0,0,22,640,red)
  for(let y=28;y<640;y+=22)rect(33,y,1155,1,'#b7a88548')
  type('MORGENROT',56,65,55);type('NACHTREDAKTION     /     19.12.26',359,60,27,ink,548,'monospace')
  rect(957,0,243,82,ink);type(q.id+'  '+q.time,978,55,36,cream,195,'monospace')
  rect(56,85,1098,6)
  type(q.title.toUpperCase(),54,186,96,ink,855)
  g.save();g.translate(899,166);g.rotate(-.13)
  g.strokeStyle=red;g.lineWidth=5;g.strokeRect(0,-50,248,69);type('INTERN',26,4,59,red,200);g.restore()
  rect(56,210,1098,3)
  if(key==='abzug'){
   type('01   EINZUG',58,273,43,red)
   type('Martins letzter Stundenzettel',58,320,37,ink,700,'Georgia')
   type('02   AUSSCHNITT',58,390,43,red)
   type('Nur die Unterschrift.  Zwölf Kopien.',58,438,37,ink,700,'Georgia')
   g.save();g.translate(779,250);g.rotate(-.058)
   rect(5,4,344,219,ink);rect(0,0,344,219,'#fff')
   for(let i=0;i<5;i++)rect(13,34+i*29,316,1,'#888')
   type('FREIGABE NR. 12',19,26,20,ink,312,'monospace')
   type('Martin',59,152,76,ink,245,'cursive')
   g.setLineDash([15,7]);g.strokeRect(29,66,279,117);g.restore()
  }else if(key==='nachtrag'){
   g.save();g.beginPath();g.rect(56,228,421,267);g.clip();g.drawImage(photo,185,38,546,503,56,228,421,267);g.restore()
   rect(428,228,6,267,red)
   type('NEGATIV 09',505,288,57,red)
   type('«Schneidet rechts alles weg.',505,350,41,ink,639,'Georgia')
   type('Der Chef darf nicht aufs Bild.»',505,402,41,ink,639,'Georgia')
   type('gez.  Leitung Werkschutz',505,468,29,ink,631,'monospace')
  }else{
   type('KORREKTOR AG',58,298,71)
   type('Einzelunterschrift',58,360,37,ink,700,'Georgia')
   type('Leiter Werkschutz, Verlag Morgenrot',58,415,39,ink,711,'Georgia')
   type('RENTENKASSE  /  KOSTENSTELLE 09',58,477,30,red,685,'monospace')
   g.save();g.translate(950,362);g.rotate(-.21);g.strokeStyle=red;g.lineWidth=7
   for(const r of [119,132]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
   type('GEBUCHT',-105,-5,55,red,214);type('3 480 000.–',-99,43,30,red,200,'monospace');g.restore()
  }
  rect(56,514,1098,6);rect(56,537,31,61,red)
  type(({abzug:'Die Freigabe wurde aus dem Stundenzettel montiert.',nachtrag:'Das ganze Negativ liegt auf Laras Leuchttisch.',archiv:'Der Chef hat das Geld an seine eigene Firma überwiesen.'})[key],102,585,45,ink,1051)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const width=key==='abzug'?.406:.77
  const sheet=new T.Mesh(new T.PlaneGeometry(width,width*640/1200),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  sheet.position.set(...q.pos)
  if(key==='archiv')sheet.rotation.y=q.angle
  else sheet.rotation.set(-Math.PI/2,0,q.angle)
  scene.add(sheet);papers[key]=canvas
 }
 return papers
}
