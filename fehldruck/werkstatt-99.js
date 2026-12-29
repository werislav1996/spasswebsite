// Die beiden kompakten Schalen und die Kits haben eigene Blickachsen.
// Die Kamera benutzt die Zeiten des echten Wechsels bzw. Schussimpulses.
const katalog={}
function probe(id,name,art,ort,ziel,hoehe,yaw,pitch,schwenk,teil99='kittaktik',anker){
 const wahl=katalog[id]??={}
 wahl[teil99]={name,art,ort,hoehe,yaw,pitch,teil99,kamera:'detail',
  wechsel:art==='shot'?'zeitlupe':art==='reload'?'leer':undefined,
  tempo:art==='shot'?.25:.7,fahrt86:{ziel,schwenk,anker}}
}
probe('mp','UMP45 · Griffwechsel am breiten Schacht','reload',[0,-11,0],[0,-118,0],199,1.53,-.26,.56,'kittaktik','schacht')
probe('w1897','1897 · Auswurf über dem Pumpengestänge','shot',[0,22,-179],[0,18,-78],155,1.41,.28,.39)
probe('mac10','MAC-10 · Unter der Stufe entlangblicken','inspect',[0,-2,-158],[0,-47,-32],142,-1.31,-.37,-.67,'block80')
probe('mac10','MAC-10 · Rücklauf unter der Visierbrücke','shot',[0,24,-87],[0,23,11],127,1.33,.36,.51)
probe('vz61','Škorpion · Vom Mantelring zur Kornbasis','inspect',[0,0,-115],[0,18,-201],116,-2.22,.17,.78,'kern80')
probe('vz61','Škorpion · Bogenmagazin vor dem Bügel führen','reload',[0,-81,-19],[0,-17,0],158,1.38,-.32,.42,'kittaktik','schacht')
probe('garand','Garand · Ladesteg von oben bestücken','reload',[0,32,-177],[0,60,-104],186,-1.47,1.04,-.67)
probe('chronos','Chronos · Kasten aus der Griffhülse lösen','reload',[0,-56,3],[0,-137,2],147,1.86,-.18,-.52)
probe('gaemse','Gämse · Vom vorderen Haken zur Seilführung','inspect',[0,25,-325],[0,-7,-170],204,-1.87,.24,.64)
probe('javelin','Javelin · Auflage und Optikträger kontrollieren','inspect',[0,-27,98],[-92,49,-125],262,-1.27,-.21,-.74)
probe('intervention','Intervention · Den Kasten am Schacht verriegeln','reload',[0,-109,8],[0,-17,0],192,1.41,-.29,.43,'kittaktik','schacht')
probe('tomahawk','Tomahawk · Magazin an der Begleitpistole wechseln','reload',[0,-35,-7],[0,-96,8],185,-1.29,-.24,-.47)
probe('billard','Billard · Von der Mündung zur offenen Kammer','reload',[0,20,-306],[0,24,-110],239,1.93,.51,-.63)
probe('hornisse','Hornisse · Faltarme und Träger von unten prüfen','inspect',[0,-11,-231],[0,36,-61],238,1.41,-.62,.77)
probe('m2','M2 · Die Laufwurzel unter dem Wechselgriff','inspect',[0,21,-737],[0,37,-460],255,1.94,.38,-.69)

export const ids99=Object.keys(katalog)
export const titel99=id=>Object.values(katalog[id]??{}).map(p=>p.name)
export const probe99=g=>!g.akimbo&&katalog[g.id]?.[g.gehaeuse]
