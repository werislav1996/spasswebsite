'use strict';
// The same chapter IDs drive the flight plan, resume button and mission report.
window.createItinerary=function({$,chapters,current,replay,available}){
  const map=$('itinerary'),section=$('destinations');
  const viewer=$('planView'),image=document.createElement('img'),toggle=document.createElement('button');
  image.alt='';image.id='fieldPhoto';viewer.append(image);
  toggle.id='mapSwitch';toggle.type='button';
  toggle.onclick=()=>{
    const photo=viewer.classList.toggle('showPhoto');
    toggle.textContent=photo?'Karte':'Vorschau';
    toggle.setAttribute('aria-pressed',String(photo));
  };
  toggle.textContent='Vorschau';$('closeFlightPlan').before(toggle);
  const points=[[365,308],[248,292],[434,202],[89,91],[152,178],[310,131],[455,80],[544,80]];
  const notes=[
    'General Ted wartet in der Ankunftshalle. Am Check-in beginnt die Suche nach seinem Bordpass.',
    'Begleite die Reisenden zum Ausgang. Bei Schalter 03 wartet noch jemand auf Hilfe.',
    'Ein Ersatzpass aus der Lounge oder ein Umweg durch die Shops? Die Crew merkt sich, wer ihr hilft.',
    'Fahr mit Ted auf den Tower. Orte die Drohnen, aktiviere den Notstrom und verfolge Koffer 141.',
    'Am Band 02 laufen drei Spuren zusammen. Sortiere neun Koffer und starte das blockierte Band neu.',
    'Zurück an Gate B7. Entriegle die Brücke und rufe die letzten Passagiere aus.',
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
  const plan=$('planView').querySelector('svg').cloneNode(true);
  const track=plan.querySelector('polyline');
  track.setAttribute('points','375,301 308,301 308,189 224,189 160,189 160,111 89,111 89,189 160,189 308,189 308,87 418,87 482,80 540,80');
  track.setAttribute('stroke-linejoin','round');track.removeAttribute('id');track.setAttribute('pathLength','1');
  plan.querySelector('pattern').id='intelGrid';
  plan.querySelector('[fill="url(#squares)"]').setAttribute('fill','url(#intelGrid)');
  $('intelMap').append(plan);
  const buttons=chapters.map((name,i)=>{
    const button=document.createElement('button');
    button.innerHTML='<svg viewBox="0 -1 48 28" aria-hidden="true"><path d="'+art[i]+'"/></svg><span>0'+(i+1)+' · '+name+'</span>';
    button.onclick=()=>{show(i);if(!viewer.classList.contains('showPhoto'))toggle.click();};section.append(button);
    const dot=document.createElement('button');dot.className='flightDot';dot.textContent=String(i+1);
    dot.style.left=100*points[i][0]/620+'%';dot.style.top=100*points[i][1]/370+'%';
    dot.setAttribute('aria-label',name);dot.onclick=()=>{show(i);if(!viewer.classList.contains('showPhoto'))toggle.click();};$('planView').append(dot);
    return [button,dot];
  });
  function show(i){
    buttons.forEach((pair,k)=>pair.forEach(b=>b.setAttribute('aria-pressed',String(k===i))));
    $('placeName').textContent='0'+(i+1)+'   /   '+chapters[i];
    $('placeNote').textContent=notes[i];
    image.src='previews/'+(i+1)+'.jpg?v=4.0';
    image.alt='Vorschau · '+chapters[i];
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
      image.animate([{opacity:.2,transform:'scale(1.045)'},{opacity:1,transform:'scale(1)'}],{duration:420});
    }
    $('practice').hidden=!available(i);
    $('practice').onclick=()=>{map.close();replay(i);};
  }
  $('itineraryOpen').onclick=()=>{if(viewer.classList.contains('showPhoto'))toggle.click();show(current());map.showModal();};
  $('closeFlightPlan').onclick=()=>map.close();
};
