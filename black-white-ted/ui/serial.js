import {illustration} from './comics.js';

export const bossTips=[
 'Wenn der Stempel hochgeht, wechsle die Seite. Spring über die Glockenwelle.',
 'Rolle vom Magneten weg. Hinter dem Kranblech bist du vor der Schrottsalve sicher.',
 'Räume die Überholspur. Spring über die Druckwelle der Vollbremsung.',
 'Rolle seitlich an der Expresslieferung vorbei und greife von hinten an.',
 'Tritt beim Zirkussprung zur Seite. In der Konfettisalve bleibt eine Lücke.',
 'Wechsle beim Suchscheinwerfer die Seite. Nutze die Gitter als Deckung.',
 'Bleib ausserhalb der Sägeblätter. Nach dem Ansaugen ist die Maschine offen.',
 'Räume die schraffierten Sendestreifen. In der letzten Abstimmung laufen sie diagonal.'
];
export const finalPages=[
 ['Sendeschluss','Zum ersten Mal hört man im Studio die Menschen hinter den Kameras.','«Sind wir noch live?»'],
 ['88 Millionen','Der Koffer enthält die erste Rate. Die restlichen Dosen kommen per Güterzug.','«Ich habe fürs Parkhaus bezahlt», sagt Martin.'],
 ['Die Unterschrift','Der Vorstand verlangt eine beglaubigte Vollmacht. Ted nimmt das Stempelkissen.','Vier Zehen. Einstimmig angenommen.'],
 ['Zürich, 23.59 Uhr','Der neue Senderchef streicht sämtliche Werbepausen.','Ab morgen heissen sie Fütterungszeiten.']
];
const dispatches=[
 'Die letzte Verbindung fährt heute direkt in die Wartungshalle.',
 'Schichtwechsel. Der Vorarbeiter steckt noch in seiner Montagsrüstung.',
 'Auf der A1 beträgt die Wartezeit drei Kilometer und ein Räumkommando.',
 'Die Filialleitung erklärt den gesamten Parkplatz zur Selbstbedienungskasse.',
 'Der Ringmeister hat die Nieten aussortiert. Übrig sind nur Schleudersitze.',
 'Der Direktor bietet einen Tag Freigang. Rückgabe bis spätestens gestern.',
 'Die Qualitätskontrolle hat Teds Lieblingssorte für ungeniessbar erklärt.',
 'Die letzte Abstimmung findet unter Ausschluss sämtlicher Gegenstimmen statt.'
];
function mapPanel(g){
 const [l,r,b,f]=g.plan.bounds;
 const point=({x,z})=>[80+445*(x-l)/(r-l),44+312*(z-b)/(f-b)];
 const d=g.district;
 const spot=a=>point(a).join(',');
 const points=[d.backup,d.low,d.post,d.exit];
 const labels=['Sperre','Steg / Tunnel',d.name,'Boss'];
 const walls=g.plan.walls.map(([x,z,w,h])=>{
  const [a,c]=point({x:x-w/2,z:z-h/2});
  return '<rect x="'+a+'" y="'+c+'" width="'+w*445/(r-l)+'" height="'+h*312/(f-b)+'"/>';
 }).join('');
 const devices=g.props.filter(o=>o.trap).map(o=>`<path transform="translate(${spot(o)})" d="M-5 0L0 -5L5 0L0 5Z" fill="#c50718" stroke="#fff"/>`).join('');
 const stations=points.map((a,i)=>{
  const [x,y]=point(a),left=x>320,shift=left?-24:24;
  const anchor=left?'end':'start';
  return `<g transform="translate(${x},${y})">
   <path d="M0 0h${shift}" stroke="black" stroke-width="4"/>
   <circle r="16" fill="#161210" stroke="#fff" stroke-width="3"/>
   <text fill="#fff" y="7" font-size="20" text-anchor="middle">${i+1}</text>
   <text fill="black" stroke="#fff" stroke-width="6" paint-order="stroke" text-anchor="${anchor}" x="${shift}" y="7" font-size="20">${labels[i].toUpperCase()}</text></g>`;
 }).join('');
 const [x,X,z,Z]=g.floor.bridge,[u,v]=point({x,z});
 return `<div class="splashArt editorialMap"><svg viewBox="0 0 600 400" role="img" aria-label="Weg durch ${g.plan.name}" font-family="Block,sans-serif">
 <defs><pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" stroke="#b6b5af" fill="none"/></pattern>
 <pattern id="bars" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><path d="M0 0V7" stroke="#aaa" stroke-width="3"/></pattern></defs>
 <rect width="600" height="400" fill="url(#grid)"/><rect x="29" y="25" width="543" height="350" stroke="#111" stroke-width="2" fill="none"/>
 <rect x="${u}" y="${v}" width="${(X-x)*445/(r-l)}" height="${(Z-z)*312/(f-b)}" fill="url(#bars)" stroke="#222"/>
 <g fill="#191915">${walls}</g>${devices}
 <path stroke="white" stroke-width="13" fill="none" d="M${points.map(spot).join(' L')}"/>
 <path stroke="#dc1219" stroke-width="6" stroke-dasharray="11 4" fill="none" d="M${points.map(spot).join(' L')}"/>
 ${stations}<text x="55" y="56" font-size="14" fill="#ce0c14">◆ WURFZIEL</text>
 </svg><strong>ZH 13 / Einsatzplan 0${g.level+1}</strong></div>`;
}
export function itinerary(g){
 const d=g.district;
 return {title:d.name,line:dispatches[g.level],quote:'Wurf oder '+d.backup.label+'? Wähle danach deinen Weg · '+d.high.label+' oder '+d.low.label+'. Sichere zwei Stationen vor dem Tor.',art:mapPanel(g)};
}
export function credits(){
 return finalPages.map(([title,line,quote],i)=>({title,line,quote,art:illustration('finale',i,'splashArt')}));
}
