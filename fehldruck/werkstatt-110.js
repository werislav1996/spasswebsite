// Die beiden Mörsergehäuse sind voneinander unabhängige Werkstattteile.
export const rahmen110={
 mortar:{
  offen110:['Offener Rohrrahmen','Zwei schmale Holme tragen das freiliegende Rohr zwischen den Schellen.'],
  schulter110:['Schultergehäuse','Kompakter Kasten mit hoher Wangenauflage und breitem Schaftansatz.']
 },
 snake:{duplex110:['Geteiltes Gehäuse','Zwei getrennte, durchbrochene Laufmäntel treffen über den Magazinschächten zusammen.']},
 af2011:{zwilling110:['Doppelkarabiner','Ein durchgehender Karabinerrahmen mit hohem Visiersteg fasst beide Läufe ein.']},
 metalstorm:{matrix110:['Offener Laufkäfig','Ein eckiger Käfig legt die vier Rohre zwischen den Querrahmen frei.']},
 gotthard:{kurzbogen110:['Kurzgehäuse','Eine kurze, gestufte Haube endet direkt vor dem Zellenschacht. Der Beschleuniger liegt frei.']},
 steinwaechter:{kompakt110:['Kompaktwiege','Ein tiefer, kurzer Geschützkörper mit schrägen Wangen und vorderem Tragring.']}
}
export const vorderteile110={
 kufe110:['Gleitkufen','Zwei offene Kufen steigen zum vorderen Anschlag des Pumpgriffs an.'],
 kerbe110:['Kerbgriff','Tiefer Griff mit schrägen Querrillen und ausgeprägtem Handballenanschlag.']
}
export const vorne110={gm94:Object.keys(vorderteile110),neostead:Object.keys(vorderteile110)}
export const ids110=[...Object.keys(rahmen110),...Object.keys(vorne110)]

const filme={}
function film(id,key110,teil110,name,art,ort,ziel,hoehe,yaw,pitch,schwenk){
 const liste=filme[id]??=[],pumpe=key110==='vorderschaft'
 liste.push({key110,teil110,name,art,ort,hoehe,yaw,pitch,kamera:'detail',fahrt86:{ziel,schwenk,anker:key110},
  wechsel:art==='shot'&&!pumpe?'zeitlupe':art==='reload'?'leer':undefined,tempo:pumpe?.55:art==='shot'?.26:.65})
}
// Die normale Schussdauer zeigt auch den Rückweg der beiden Pumpgriffe.
// Gehäuse in Modellkoordinaten, Griffe im mitfahrenden Pumpenschlitten.
film('mortar','gehaeuse','offen110','Handmörser · Durch den Rohrrahmen zur Ladeklappe','reload',[0,0,-346],[0,55,-145],247,1.19,.52,.91)
film('mortar','gehaeuse','schulter110','Handmörser · Von der Schulter zum Rohr','shot',[0,3,24],[0,12,-196],247,-2.08,.19,.76)
film('snake','gehaeuse','duplex110','Gilboa Snake · Die Laufmäntel entlang','shot',[0,22,-363],[0,22,-109],176,2.53,.69,-.89)
film('af2011','gehaeuse','zwilling110','AF2011 · Unter dem Visiersteg','shot',[0,15,22],[0,18,-134],139,-1.24,.1,-.79)
film('metalstorm','gehaeuse','matrix110','Metal Storm · Durch die Querrahmen','reload',[0,16,-380],[0,1,-76],235,1.96,.42,-.93)
film('gotthard','gehaeuse','kurzbogen110','Gotthard · Übergang zum Beschleuniger','inspect',[0,22,-89],[0,18,-340],196,-1.12,.47,-.73)
film('steinwaechter','gehaeuse','kompakt110','Steinwächter · Von der Wiege zum Tragring','shot',[0,-36,-87],[0,-7,-339],273,-1.23,-.48,-.66)
film('gm94','vorderschaft','kufe110','GM-94 · Die Kufen im Vorlauf','shot',[0,-12,32],[0,-7,-44],162,1.08,-.44,.91)
film('gm94','vorderschaft','kerbe110','GM-94 · Am Handballenanschlag','shot',[0,-8,-27],[0,-14,46],171,-2.17,-.25,.65)
film('neostead','vorderschaft','kufe110','Neostead 2000 · Unter den Kufen','shot',[0,-3,-43],[0,-17,35],167,-1.18,-.65,-.79)
film('neostead','vorderschaft','kerbe110','Neostead 2000 · Die Querrillen im Hub','shot',[0,-13,44],[0,-6,-36],153,2.02,-.37,-.86)
export const titel110=id=>(filme[id]??[]).map(p=>p.name)
export const proben110=g=>g.akimbo?[]:(filme[g.id]??[]).filter(p=>g[p.key110]===p.teil110)
