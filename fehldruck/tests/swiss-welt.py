"""Bild- und Ressourcenprobe der Karten ohne Gegner. Keine Missionsdurchläufe."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import Handler,GAME

setup="""async () => {
 const {buildSwiss}=await import('./swiss-welt.js'),{karte}=await import('./swiss-karte.js')
 const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const camera=new THREE.PerspectiveCamera(67,16/9,.048,196)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);document.body.appendChild(renderer.domElement)
 const {newGame}=await import('./mission.js')
 let map,world
 window.bild=(n,ort,angle=0,sendung=0)=>{
  const [standort,ziel]=ort.split('>')
  ort=standort
  if(n!==map?.n){
   if(world){
    world.dispose()
    if(scene.children.length||camera.far!==196||renderer.info.memory.textures||renderer.info.memory.geometries)
      throw Error('Ressourcen nach Ortswechsel '+JSON.stringify(renderer.info.memory))
   }
   map=karte('swiss'+String(n).padStart(2,'0'))
   world=buildSwiss(scene,map,{},camera)
  }
  let p=ort?map.nodes[ort]:map.start
  // Unmittelbar an der begehbaren Perronkante, damit der Fotograf
  // nicht zuerst auf seine eigene Bodenplatte schaut.
  if(n===9&&ort==='Bergperron'&&ziel==='Talperron')p={...p,x:p.x-p.w/2+.47}
  if(n===2&&ort==='Galerie Nord'&&ziel==='Schalter')p={...p,x:p.x-17.3,z:p.z+2.71}
  if(n===4&&ort==='Galerie'&&ziel==='Wohnzimmer')p={...p,x:7.29,z:6.86}
  if(n===10&&ort==='Fernstation'&&ziel==='Südhof')p={...p,z:p.z+2.44}
  if(n===9&&ort==='Hotelbar'&&ziel==='Terrasse')p={...p,x:p.x-5.6}
  if(!p)throw Error('Kein Ort '+ort)
  if(n===13){
   if(ort==='Westfenster'||ort==='Oststeg')p={...p,z:-1.45}
   if(ort==='Beobachtung')p={...p,z:-2.2}
   if(ort==='Werkzeugausgabe')p={...p,x:-66.3,z:94.4}
   if(ort==='Pumpenraum')p={...p,x:-17,z:61}
   if(ort==='Eingang Fahrzeughalle')p={...p,x:85.9}
   if(ort==='Pult')p={...p,z:3.19}
  }
  // R17 liest die Torschalter, die folgenden Karten auch den Konvoi und
  // die Besatzungen. Jede Ansicht erhält den vollständigen Spielzustand.
  const stand=newGame(false,map.id),sw=stand.sw
  Object.assign(stand.p,p)
  stand.t=n===13?(ort?9.4:1.24):4.32
  if(n!==13){
   sw.phase=p.phase
   for(const d of sw.doors)d.open=.275
   sw.signal=sendung>0?1:0
   if(sendung){sw.sendestart=4.32;sw.abzug=4.32}
  }
  const optionen={low:innerWidth<800,mobile:innerWidth<800}
  world.update(stand,1/60,optionen)
  if(sendung){stand.t+=sendung;world.update(stand,1/60,optionen)}
  camera.position.set(p.x,p.y+1.56,p.z)
  let pitch=-.092
  if(ziel){
   const q=map.nodes[ziel]
   if(!q)throw Error('Fehlendes Blickziel '+ziel)
   angle=Math.atan2(q.x-p.x,p.z-q.z)
   pitch=Math.atan2(q.y-p.y-.48,Math.hypot(q.x-p.x,q.z-p.z))
  }
  camera.rotation.set(pitch,-(angle+(ort?0:p.yaw)),0,'YXZ')
  camera.updateMatrixWorld()
  renderer.render(scene,camera)
  for(const b of map.props)if(!Number.isFinite(b.x+b.y+b.z+b.w+b.h+b.d))throw Error(b.type)
  return {ort:ort||p.name,n,ausstattung:map.props.length,geometrien:renderer.info.memory.geometries,
    texturen:renderer.info.memory.textures,drawcalls:renderer.info.render.calls}
 }
 window.ende=()=>{
  world.dispose()
  if(scene.children.length||camera.far!==196||renderer.info.memory.textures||renderer.info.memory.geometries)
   throw Error('Ressourcen am Ende '+JSON.stringify(renderer.info.memory))
  renderer.dispose()
 }
}"""
ton="""async () => {
 const {createAudio}=await import('./audio.js'),{newGame}=await import('./mission.js')
 const {aufnahme}=await import('./audio/swiss-aufnahme.js'),{platzfunk}=await import('./audio/platzfunk.js')
 const a=createAudio()
 if(!await a.unlock())throw Error('Web Audio liess sich nicht aktivieren')
 // Der Zürcher Auftakt lädt neben der Sammelaufnahme eine eigene Antwort.
 const vor=a.stats().files,soll=vor+Object.keys(aufnahme).length+1
 a.update(newGame(false,'swiss01'),1/60)
 // Das Dekodieren läuft asynchron. Bei parallelen Browserproben kann
 // ein vollständiger Satz erst nach mehreren Sekunden bereitstehen.
 const frist=performance.now()+20000
 while(!a.stats().failed&&a.stats().files<soll&&performance.now()<frist)
  await new Promise(resolve=>setTimeout(resolve,30))
 if(a.stats().files!==soll)throw Error('Fehlende SWISSMAN-Clips · '+a.stats().files+' von '+soll)
 const orte=[]
 for(let i=1;i<=13;i++){
  a.reset()
  const s=newGame(false,'swiss'+String(i).padStart(2,'0'))
  a.update(s,1/60)
  const q=a.stats()
  if(q.failed||!q.ready||q.state!=='running'||!q.loops)throw Error(JSON.stringify(q))
  if(i===10)for(const t of Object.values(platzfunk)){
   const vor=a.stats().voiceCount
   if(a.voice('Flugplatz',null,t)<.4||a.stats().voiceCount!==vor+1)throw Error('Fehlender Flugplatzfunk '+t)
   a.endSpeech()
  }
  orte.push([s.op,q.room,q.loops])
 }
 a.reset()
 if(a.stats().loops||a.stats().active)throw Error('Verwaiste Audioquelle')
 a.pause()
 return {orte,takes:a.stats().files-vor}
}"""
blicke={
 1:['Wohnzimmer','Marktplatz/1.57','Abonnementsbüro','Drucksaal/3.14'],
 2:['Personalkontrolle/3.14','Frachthangar','Flieger/-1.57'],
 3:['Parkfelder','Servicehalle','Ersatzteillager/1.57'],
 4:['Doppelgarage/3.14','Wohnzimmer/-1.57','Wohnküche/1.57','Bibliothek/3.14','Aufnahmeraum/1.57','Podest 5/3.14','Gartenhaus','Bootsanleger/-1.57'],
 5:['Bildwagen','Alte Markthalle/3.14','Konditorei'],
 6:['Hallensteg/3.14','Segelmacherei','Landefeld'],
 7:['Unterer Lauf/1.57','Steinbrücke/-1.57','Streckenposten','Festungstor/1.57'],
 8:['Wartungsbrücke/3.14','Stationszimmer','Lift oben/1.57'],
 9:['Bergrettung','Glasgang/1.57','Flugplatzrand/3.14'],
 10:['Westhangar','Fernstation/3.14','Druckvorstufe'],
 11:['Werkring/1.57','Glasdach/1.57','Malersaal'],
 12:['Rang/3.14','Bildtechnik','Presselounge','Dachterrasse/1.57','Dachterrasse/1.57/1','Dachterrasse/1.57/6']
}
# Gleiche Blickabsicht auf dem Vergleichsstand. Neue bauliche Räume werden
# separat geführt, damit eine fehlende Referenz nicht unbemerkt entfällt.
vergleich={
 1:['Treppenkopf','Absatz 2/3.14','Treppenfenster','EG · Briefkästen','Gemeinschaftshof/3.14','Garagenrampe','Tramhalt/1.57','Arkaden','Gewerbehof/1.57','Lieferhof/-1.57'],
 2:['Schalter/1.57','Abflughalle/1.57','Sortierband/1.57','Ankunftshalle/1.57','Fahrzeughalle/-1.57'],
 3:['Zubringer/1.57','Tunnelportal/1.97','Busbucht/3.14','Werkgrube','Waldrand/-1.57'],
 4:['Heckenweg/1.57','Wintergarten','Schnitt/3.14','Badesteg/-1.57'],
 5:['Bootssteg/1.57','Bäckergasse','Kornmarkt/3.14','Brückenkopf','Seehangar/-1.57'],
 6:['Flugstand/3.14','Startfeld/1.57','Aussentor/-1.57','Unterführung','Transporthof/-1.57'],
 7:['Bauhof/1.57','Stollen/3.14','Alte Strasse','Materiallager/-1.57','Brückenansatz/1.57'],
 8:['Werkstatt/1.57','Kantine','Servicetreppe','Wasserwerk','Regie/1.57','Bergportal/-1.57'],
 9:['Gasthaus/3.14','Talperron','Bergstation/1.57','Empfang/3.14','Helideck/1.57'],
 10:['Zaunweg/3.14','Werkbucht/1.57','Prüfplatz','Rollweg/-1.57','Fahrzeugausgang/-1.57'],
 11:['Umkleide/3.14','Werkzeug/1.57','Montage','Kulissenbau/1.57','Ausfalltor/-1.57'],
 12:['Ufertreppe/1.57','Passage/1.57','Setzerei/3.14','Hofeingang/1.57','Blick auf die Druckerei/1.57']
}
neu={1:['Loggia/3.14','Hofgang/1.57'],2:['Galerie Nord/3.14','Schleusengang/1.57','Motorenprüfung'],
 3:['Reifendienst/1.57'],5:['Backhof/1.57'],6:['Tauwerk/1.57'],7:['Messkanzel'],
 8:['Filterkammer','Schichtausgabe/1.57','Spülküche'],9:['Skikeller','Posthalt/1.57'],
 10:['Wehrsteg/3.14','Rolltor West/1.57'],11:['Kohlenkai/1.57'],12:['Zytbogen/1.57','Läuferbrunnen/1.57']}
achsen={int(n):v for n,v in {"2":["Parkdeck>Vorfahrt","Flügel>Frachthangar"],"3":["Gastraum>Parkfelder","Waldrand/1.57"],"4":["Heckenweg>Wohnzimmer","Kräuterbank>Spülplatz","Galerie>Wohnzimmer","Regie>Aufnahmeraum","Bootsanleger>Wohnzimmer"],"5":["Bäckergasse>Kornmarkt","Ufertreppe>Bildwagen","Ufergang>Brückenkopf"],"6":["Kaimauer>Landefeld","Hallensteg>Transporthof"],"7":["Unteres Portal>Kehre","Fensternische>Alte Strasse","Uferpfad>Steinbrücke","Grat>Unteres Portal"],"8":["Fahrzeughalle>Werkstatt","Schachtende>Wasserwerk","Pumpenraum>Wartungsbrücke"],"9":["Dorfplatz>Gasthaus","Bergperron>Talperron","Hotelbar>Helideck"],"10":["Entwässerung>Westhangar","Prüfplatz>Südhof","Hoftreppe>Südhof"],"11":["Uferweg>Montage","Montage>Vorführpanzer","Glasdach>Kulissenbau","Ostring>Brückenkurve"],"12":["Aareufer>Uferlift","Lauben>Marktgasse","Rang>Bühne","Kulissen>Bildtechnik","Dachterrasse>Blick auf die Druckerei"]}.items()}
achsen[9].append('Hotelbar>Terrasse')
achsen[10].append('Fernstation>Südhof')
neu[2].append('Galerie Nord>Schalter')
neu[8].append('Schichtausgabe>Kantine')
blicke[13]=['Werkzeugausgabe/-0.69','Unteres Aussenpodest/1.15','Oberes Aussenpodest>Westgalerie','Pumpenraum/-0.44','Gittersteg/-1.57','Pult','Eingang Fahrzeughalle/1.57']
vergleich[13]=['Pförtnerloge/0.32','Wartungsraum/1.39','Garderobe/3.14','Waschraum','Kabelkammer','Werkstattfenster/1.57']
achsen[13]=['Westfenster>Abfahrtssignal','Beobachtung>Brückensignal','Oststeg>Torantrieb','Quergang Mitte>Pult','Quergang Ost>Personalportal']
if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('nummer',nargs='*',type=int)
    parser.add_argument('--ort',action='append',default=[])
    parser.add_argument('--shots',type=Path)
    parser.add_argument('--ton',action='store_true',help='Web-Audio-Ladevorgang, Mischpult und Rücksetzen mitprüfen')
    parser.add_argument('--blicke',action='store_true',help='Innenräume, Nebenbauten, erhöhte Übergänge und Schlussbild')
    parser.add_argument('--achsen',action='store_true',help='Nur die gerichteten Blickbeziehungen der Abnahme')
    parser.add_argument('--referenz',action='store_true',help='Vergleichsstand ohne die neuen Räume')
    parser.add_argument('--touch',action='store_true')
    o=parser.parse_args()
    if o.shots:o.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio','--autoplay-policy=no-user-gesture-required'])
        page=browser.new_page(viewport={'width':740,'height':360} if o.touch else {'width':1440,'height':900} if o.nummer==[13] else {'width':960,'height':540},has_touch=o.touch,is_mobile=o.touch)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.route('**/fehldruck/welt-probe',lambda r:r.fulfill(content_type='text/html',body='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><body style="margin:0"><script src="../assets/cast/three.min.js"></script>'))
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/welt-probe')
        page.evaluate(setup)
        if o.ton:
            page.add_script_tag(url='/assets/audio/clips.js')
            print(page.evaluate(ton),flush=True)
            assert not errors,errors
        for n in o.nummer or range(1,14):
            ziele=achsen.get(n,[])+([] if o.referenz else [k for k in neu.get(n,[]) if '>' in k])
            extra=[] if o.referenz else [k for k in neu.get(n,[]) if '>' not in k]
            for ort in ziele if o.achsen else ['',*o.ort,*(blicke[n]+vergleich[n]+extra+ziele if o.blicke else [])]:
                name,_,view=ort.partition('/')
                angle,_,signal=view.partition('/')
                info=page.evaluate('([n,ort,winkel,signal])=>bild(n,ort,winkel,signal)',[n,name,float(angle or '0'),float(signal or '0')])
                print(info,flush=True)
                datei=name.replace('>', ' bis ')
                if o.shots:page.screenshot(path=o.shots/f"{n:02}-{datei or 'Start'}{angle}{'-Sendung'+signal if signal else ''}.jpg",quality=90)
                assert not errors,errors
        page.evaluate("ende()")
        browser.close()
        web.shutdown()
