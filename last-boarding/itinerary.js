'use strict';
// The same chapter IDs drive the flight plan, resume button and mission report.
window.createItinerary=function({$,chapters,current,replay,available}){
  const map=$('itinerary'),section=$('destinations');
  const points=[[365,308],[248,292],[434,202],[89,91],[152,178],[310,131],[455,80],[544,80]];
  const notes=[
    'General Ted wartet in der Ankunftshalle. Am Check-in beginnt die Suche nach seinem Bordpass.',
    'Begleite die Reisenden zum Ausgang. Bei Schalter 03 wartet noch jemand auf Hilfe.',
    'Ein Ersatzpass aus der Lounge oder ein Umweg durch die Shops? Die Crew merkt sich, wer ihr hilft.',
    'Fahr mit Ted auf den Tower. Finde die Gepäckdrohnen und verfolge Koffer 141 auf dem Vorfeld.',
    'Am Band 02 laufen drei Spuren zusammen. Lies das Etikett und schicke das Gepäck zum richtigen Flug.',
    'Zurück an Gate B7. Halte durch, während Ted die Fluggastbrücke andockt.',
    'Geh an Bord von TED 141. Hinter dem Vorhang beginnt die Business Class.',
    'Diana hat den Futterkoffer im Cockpit versteckt. Bring ihn zurück zu General Ted.'
  ];
  const art=[
    'M3 24H45M9 24V8H39V24M14 14H23V20H14ZM29 14H34M29 18H34',
    'M4 22H44L38 15H10ZM14 15L18 5H30L34 15M24 0V3M7 6L12 10M41 6L36 10',
    'M3 7H30L44 13L30 19H3ZM23 7V2M23 19V26M8 12H24',
    'M10 4H38L33 13H15ZM19 13L17 25H31L29 13M24 4V0M12 8H36',
    'M2 18H46V24H2ZM12 18V6H34V18M20 6V2H26V6M8 21H10M20 21H22M32 21H34',
    'M7 25V4H41V25M24 4V25M2 25H46M15 13H20M28 13H33',
    'M2 15L18 10L11 2H17L28 9H39Q50 10 44 14L29 16L18 25H12L18 16L2 18Z',
    'M5 8H43V24H5ZM17 8V3H31V8M13 8V24M35 8V24M21 14H27V18H21Z'
  ];
  const route=points.map(p=>p.join(',')).join(' ');
  $('flightLine').setAttribute('points',route);
  const buttons=chapters.map((name,i)=>{
    const button=document.createElement('button');
    button.innerHTML='<svg viewBox="0 -1 48 28" aria-hidden="true"><path d="'+art[i]+'"/></svg><span>0'+(i+1)+' · '+name+'</span>';
    button.onclick=()=>show(i);section.append(button);
    const dot=document.createElement('button');dot.className='flightDot';dot.textContent=String(i+1);
    dot.style.left=100*points[i][0]/620+'%';dot.style.top=100*points[i][1]/370+'%';
    dot.setAttribute('aria-label',name);dot.onclick=()=>show(i);$('planView').append(dot);
    return [button,dot];
  });
  function show(i){
    buttons.forEach((pair,k)=>pair.forEach(b=>b.setAttribute('aria-pressed',String(k===i))));
    $('placeName').textContent='0'+(i+1)+'   /   '+chapters[i];
    $('placeNote').textContent=notes[i];
    $('practice').hidden=!available(i);
    $('practice').onclick=()=>{map.close();replay(i);};
  }
  $('itineraryOpen').onclick=()=>{show(current());map.showModal();};
  $('closeFlightPlan').onclick=()=>map.close();
};
