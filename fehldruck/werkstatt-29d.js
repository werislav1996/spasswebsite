// Die beiden Wechselgehäuse benutzen vorhandene Modell- und Profilkennungen.
// Die restlichen Teile lassen sich unabhängig vom Entwurf wieder ändern.
export const ids29d='stg44 garand stgw57 sks k31 mosin fal g3 lever mp40 ppsh thompson mac10 vz61 double w1887 w1897 hs10 pump mg34 mg42 m1919 m1918 dp27 bren lewis rpd pkm chauchat m1911 p08 c96 saa p210 revolver'.split(' ')
const traeger=['stg44','garand','stgw57','sks','fal','g3']
export const traeger29d=id=>traeger.includes(id)
export const kitStufe=g=>g?.gehaeuse==='kittaktik'?2:g?.gehaeuse==='kitmodern'?1:0

// Die Reihen oben auf dem Modell bleiben bei einem Stufenwechsel erhalten.
// Erst der taktische Aufbau bietet an sechs Gewehren die vier Wechselmodule.
const neu=(alt,mehr)=>mehr?[...new Set([...alt,...mehr.split(' ')])]:alt
const schulter={
 stg44:'skeleton',garand:'precision',stgw57:'skeleton',sks:'telescopic',k31:'skeleton',mosin:'precision',
 fal:'telescopic',g3:'skeleton',lever:'skeleton',mp40:'telescopic',ppsh:'skeleton',thompson:'telescopic',
 mac10:'skeleton',vz61:'telescopic',double:'skeleton',w1887:'skeleton',w1897:'telescopic',pump:'skeleton',
 mg34:'skeleton',mg42:'heavy',m1919:'heavy',m1918:'skeleton',dp27:'heavy',bren:'heavy',lewis:'heavy',
 rpd:'skeleton',pkm:'heavy',chauchat:'heavy'
}
export const kitSchaefte=(id,arten)=>neu(arten,schulter[id])
const stuetzen={
 k31:'bipod angled',mosin:'bipod angled',lever:'kurz angled',
 mp40:'kurz vertical angled schraeg',ppsh:'kurz vertical angled schraeg',thompson:'kurz angled schraeg',
 mac10:'kurz angled',vz61:'kurz angled',double:'angled',w1887:'angled',hs10:'angled',
 w1897:'kurz angled vertical',pump:'kurz angled vertical'
}
const mg=['mg34','mg42','m1919','m1918','dp27','bren','lewis','rpd','pkm','chauchat']
const kurz=['m1911','p08','c96','saa','p210','revolver']
const glas={
 stg44:'variable hybrid',garand:'variable holo',stgw57:'holo hybrid',sks:'dot hybrid',k31:'prism thermal',mosin:'dot thermal',
 fal:'hybrid thermal',g3:'hybrid thermal',lever:'reflex hybrid',
 mp40:'reflex panorama',ppsh:'holo panorama',thompson:'holo panorama',mac10:'holo panorama',vz61:'holo panorama',
 double:'reflex holo',w1887:'holo panorama',w1897:'reflex holo',hs10:'holo panorama',pump:'reflex hybrid',
 mg34:'holo variable',mg42:'dot prism',pkm:'holo hybrid',
 m1911:'reflex panorama',p08:'panorama holo',c96:'holo prism',saa:'dot reflex',p210:'panorama holo',revolver:'reflex holo'
}
export function kitTeile(id,fach,basis,stufe){
 if(!stufe||!ids29d.includes(id))return basis
 const voll=stufe===2
 switch(fach){
  case 'optic':{
   const optiken=glas[id]??'prism variable'
   return neu(basis,voll?optiken:optiken.split(' ')[0])
  }
  case 'support':
   if(traeger29d(id))return neu(basis,'vertical angled schraeg kurz bridge'+(voll?' werfer repetier automatik flamme':''))
   return neu(basis,mg.includes(id)?'kurz':stuetzen[id])
  case 'grip':return neu(basis,kurz.includes(id)?'rubber target skeleton':'steep contour')
  case 'schaft':return kitSchaefte(id,basis)
  default:return basis
 }
}

// Zwei fertige Startpunkte je Modell. Die Auswahl unter Gehäuse allein
// übernimmt weder das Zubehör noch die Munitionswahl dieser Entwürfe.
const paar=(name,text,modern,taktisch)=>({
 kitmodern:{name,text,teile:{gehaeuse:'kitmodern',grip:'struktur',laser:'light',...modern}},
 kittaktik:{name,text,teile:{gehaeuse:'kittaktik',grip:'steep',laser:'combo',...taktisch}}
})
export const kits29d={
 stg44:paar('Mantel 44','Der Lochmantel bleibt sichtbar. Das Taktik-Kit ergänzt den Werfer vor dem gebogenen Magazin.',
  {optic:'variable',support:'kurz',vorderschaft:'loch',magazine:'curve'},
  {optic:'hybrid',support:'werfer',schaft:'skeleton',magazine:'curve',barrel:'heavy',muzzle:'brake'}),
 garand:paar('Clipbrücke','Die Oberseite bleibt für den Laderahmen offen. Das helle Ping gehört weiter zum letzten Schuss.',
  {optic:'variable',support:'angled',vorderschaft:'holz',schaft:'pad'},
  {optic:'holo',support:'repetier',schaft:'precision',barrel:'precision',muzzle:'suppressor'}),
 stgw57:paar('Säntis','Vom Schweizer Diopter zum Wechselvisier. Der gerippte Vorderschaft trägt wahlweise Zweibein oder Modul.',
  {optic:'holo',support:'bipod',vorderschaft:'rippen',laser:'on'},
  {optic:'hybrid',support:'automatik',schaft:'skeleton',vorderschaft:'steg',barrel:'sleeve',magazine:'light'}),
 sks:paar('Streifenrahmen','Der lange Kasten bleibt am Gewehr. Beim Nachladen bleibt der Weg für den Ladestreifen frei.',
  {optic:'dot',support:'schraeg',vorderschaft:'sport',magazine:'long'},
  {optic:'hybrid',support:'werfer',magazine:'long',schaft:'telescopic',vorderschaft:'steg',muzzle:'suppressor'}),
 k31:paar('Geradzug','Der Geradezug bleibt sichtbar. Beide Entwürfe haben ein Zweibein, die taktische Variante eine Wärmebildoptik.',
  {optic:'prism',support:'bipod',schaft:'precision',vorderschaft:'holz',laser:'on'},
  {optic:'thermal',support:'bipod',schaft:'skeleton',barrel:'precision',vorderschaft:'sport',muzzle:'suppressor'}),
 mosin:paar('Winterglas','Das lange Holzprofil mit Rotpunkt wechselt beim Taktik-Kit zum Präzisionsschaft mit Wärmebild.',
  {optic:'dot',support:'angled',vorderschaft:'holz',grip:'leather'},
  {optic:'thermal',support:'bipod',schaft:'precision',muzzle:'suppressor'}),
 fal:paar('Wechselträger','Der Holzanschlag im ersten Entwurf weicht einer Einschubstütze. Das Taktik-Kit zeigt das experimentelle Flammenmodul.',
  {optic:'hybrid',support:'bridge',schaft:'wood',magazine:'clear',vorderschaft:'holz'},
  {optic:'thermal',support:'flamme',schaft:'telescopic',magazine:'long',barrel:'heavy',vorderschaft:'loch'}),
 g3:paar('Rollenschloss','Der gerippte Handschutz umrahmt die neue Front. Der Spannhebel bleibt beim Laden in Bewegung.',
  {optic:'hybrid',support:'schraeg',vorderschaft:'rippen',magazine:'clear'},
  {optic:'thermal',support:'repetier',schaft:'skeleton',magazine:'curve',muzzle:'suppressor'}),
 lever:paar('Westwind','Der Hebel arbeitet unter dem Griff. Das Taktik-Kit kombiniert offenen Schaft und langes Rohr.',
  {optic:'reflex',support:'angled',extra:'holder',vorderschaft:'holz'},
  {optic:'hybrid',support:'kurz',schaft:'skeleton',magazine:'long',extra:'lever',muzzle:'suppressor'}),
 mp40:paar('Draht und Stahl','Die Drahtstütze bleibt im ersten Entwurf klappbar. Das Taktik-Kit kombiniert Einschubschaft und Schräggriff.',
  {optic:'reflex',support:'kurz',magazine:'clear',grip:'rubber'},
  {optic:'panorama',support:'schraeg',schaft:'telescopic',magazine:'stick',muzzle:'suppressor'}),
 ppsh:paar('Rundmantel','Die Trommel prägt beide Seitenansichten. Beim Laden schwenkt die Stützhand an ihr vorbei.',
  {optic:'holo',support:'angled',magazine:'drum',grip:'wood'},
  {optic:'panorama',support:'vertical',schaft:'skeleton',magazine:'drum',muzzle:'suppressor'}),
 thompson:paar('Chicago','Holzgriff und Trommel treffen auf eine breite Optikbrücke. Das Taktik-Kit nutzt einen kürzeren Vordergriff.',
  {optic:'holo',support:'vertical',magazine:'drum',grip:'wood',vorderschaft:'holz'},
  {optic:'panorama',support:'kurz',magazine:'drum',schaft:'telescopic',muzzle:'suppressor'}),
 mac10:paar('Kurzblock','Vom schmalen Einzelmodell mit Handstopp zum gedämpften Paar mit getrennten Magazinen.',
  {optic:'holo',support:'angled',grip:'tape',magazine:'clear'},
  {optic:'panorama',akimbo:true,magazine:'stick',schaft:'none',muzzle:'suppressor'}),
 vz61:paar('Drahtbogen','Die Einzelwaffe trägt den kurzen Griff. Im Paar bleiben beide Bogenmagazine sichtbar.',
  {optic:'holo',support:'kurz',magazine:'long',grip:'rubber'},
  {optic:'panorama',akimbo:true,magazine:'curve',schaft:'none',muzzle:'suppressor'}),
 double:paar('Zwillingslauf','Beide Rohre und die Leuchte folgen dem Kipplauf. Vergleiche den breiten Mantel mit dem geteilten Doppeldämpfer.',
  {optic:'reflex',schaft:'walnut',muzzle:'suppressor',grip:'wood',extra:'holder'},
  {optic:'holo',support:'angled',schaft:'skeleton',muzzle:'duplex',extra:'holder'}),
 w1887:paar('Hebelpaar','Einzeln mit Handstopp oder als Paar mit langen Rohren. Der Bügel bewegt sich auf beiden Seiten.',
  {optic:'holo',support:'angled',schaft:'wood',vorderschaft:'holz'},
  {optic:'panorama',akimbo:true,magazine:'long',muzzle:'suppressor',grip:'leather'}),
 w1897:paar('Grabenlicht','Der Vordergriff folgt dem Pumpweg. Die Schulterstütze der taktischen Flinte lässt sich einschieben.',
  {optic:'reflex',support:'angled',vorderschaft:'holz',grip:'leather'},
  {optic:'holo',support:'kurz',schaft:'telescopic',muzzle:'suppressor'}),
 hs10:paar('Nachtbügel','Die integrierte Lampe sitzt im kompakten Vorderteil. Im Paar bleibt der Lichtkegel gleich hell.',
  {optic:'holo',support:'angled',vorderschaft:'rippen',grip:'rubber'},
  {optic:'panorama',akimbo:true,magazine:'long',muzzle:'suppressor'}),
 pump:paar('Schubgriff','Der Vordergriff läuft mit der Pumpe zurück. Das Taktik-Kit ergänzt den offenen Schaft und ein langes Rohr.',
  {optic:'reflex',support:'kurz',vorderschaft:'rippen',schaft:'telescopic'},
  {optic:'hybrid',support:'vertical',schaft:'skeleton',magazine:'long',vorderschaft:'sport',muzzle:'brake'}),
 mg34:paar('Gurtdeckel','Das Visier schwenkt mit dem Deckel hoch. Wechsle zwischen leichtem und grossem Gurtkasten.',
  {optic:'holo',support:'bipod',magazine:'light'},
  {optic:'variable',support:'bipod',magazine:'long',schaft:'skeleton',barrel:'heavy',muzzle:'suppressor'}),
 mg42:paar('Bandfenster','Rotpunkt und Kurzgriff halten den Blick auf den Mantel frei. Im Taktik-Kit folgt die Trommel dem Gurt.',
  {optic:'dot',support:'kurz',magazine:'long',vorderschaft:'loch'},
  {optic:'prism',support:'bipod',magazine:'drum',schaft:'heavy',barrel:'sleeve',vorderschaft:'steg'}),
 m1919:paar('Kastenwand','Die A6 behält ihren seitlichen Einlauf und die Schulterauflage. Das lange Band ist im Taktik-Kit sichtbar.',
  {optic:'prism',support:'kurz',grip:'tape'},
  {optic:'variable',support:'bipod',magazine:'long',schaft:'heavy'}),
 m1918:paar('Browning-Steg','Über dem Holzprofil sitzt das Prisma. Zum offenen Heck kommen Wechselglas und transparenter Kasten.',
  {optic:'prism',support:'kurz',vorderschaft:'holz',magazine:'curve'},
  {optic:'variable',support:'bipod',magazine:'clear',schaft:'skeleton',barrel:'heavy'}),
 dp27:paar('Tellerlicht','Die Optik steht neben dem breiten Tellermagazin. Die Front bleibt beim Magazinwechsel sichtbar.',
  {optic:'prism',support:'kurz',grip:'wood'},
  {optic:'variable',support:'bipod',schaft:'heavy'}),
 bren:paar('Seitenblick','Das Magazin ragt nach oben. Die Optik steht seitlich neben dem Schacht.',
  {optic:'prism',support:'kurz',magazine:'light'},
  {optic:'variable',support:'bipod',schaft:'heavy'}),
 lewis:paar('Kühlring','Das flache Tellermagazin bleibt von oben ablesbar. Das Taktik-Kit trägt die grössere Scheibe.',
  {optic:'prism',support:'kurz',grip:'leather'},
  {optic:'variable',support:'bipod',magazine:'drum',schaft:'heavy'}),
 rpd:paar('Gurtrad','Die runde Gurttrommel bleibt erhalten. Vorn wechselt der kurze Griff zum Zweibein.',
  {optic:'prism',support:'kurz',vorderschaft:'holz'},
  {optic:'variable',support:'bipod',schaft:'skeleton',muzzle:'suppressor'}),
 pkm:paar('Bandlicht','Die Lichtleiste ergänzt den leichten Kasten. Das Taktik-Kit verbindet die lange Box mit dem Zweibein.',
  {optic:'holo',support:'kurz',magazine:'light',vorderschaft:'rippen'},
  {optic:'hybrid',support:'bipod',magazine:'long',schaft:'heavy',barrel:'sleeve'}),
 chauchat:paar('Halbmond','Der offene Bogen bleibt im Seitenriss erkennbar. Über dem langen Mantel sitzt die wechselbare Optik.',
  {optic:'prism',support:'kurz',grip:'wood'},
  {optic:'variable',support:'bipod',schaft:'heavy'}),
 m1911:paar('Stahlpaar','Die Optik fährt mit dem Schlitten. Die Leuchte bleibt am Rahmen, auch beim Nachladen beider Seiten.',
  {optic:'reflex',slide:'stainless',grip:'wood',magazine:'long'},
  {optic:'panorama',slide:'tactical',grip:'rubber',akimbo:true,magazine:'stick',barrel:'long',muzzle:'suppressor'}),
 p08:paar('Kniegelenk','Der Verschluss klappt zwischen den Visierteilen hoch. Als Paar tragen beide Rahmen ein Kombimodul.',
  {optic:'panorama',grip:'target',barrel:'long'},
  {optic:'holo',grip:'skeleton',akimbo:true,magazine:'stick',muzzle:'suppressor'}),
 c96:paar('Kastenkarabiner','Der Holzanbau geht im zweiten Entwurf in eine schlanke Drahtstütze über. Der Ladespalt bleibt frei.',
  {optic:'holo',grip:'wood',schaft:'wood'},
  {optic:'prism',grip:'skeleton',schaft:'draht',magazine:'long',barrel:'long',muzzle:'suppressor'}),
 saa:paar('Sechskammer','Der Rotpunkt ergänzt die offene Visierung. Im Paar bleiben Hahn und Ladeklappe beider Revolver sichtbar.',
  {optic:'dot',grip:'leather',barrel:'long'},
  {optic:'reflex',grip:'target',akimbo:true,barrel:'short'}),
 p210:paar('Standlinie','Die feste Brücke bleibt beim Zurücklaufen des Schlittens stehen. Das Kombimodul folgt dem Rahmen.',
  {optic:'panorama',grip:'target',slide:'stainless',barrel:'precision'},
  {optic:'holo',grip:'skeleton',slide:'tactical',magazine:'stick',muzzle:'suppressor'}),
 revolver:paar('Trommelpaar','Die Trommel schwenkt unter der Optik heraus. Das Paar zeigt zwei kurze Läufe und getrennte Auswerfer.',
  {optic:'reflex',grip:'target',barrel:'heavy',extra:'speedloader'},
  {optic:'holo',grip:'skeleton',akimbo:true,barrel:'short',extra:'speedloader',muzzle:'brake'})
}
