(() => {
  "use strict";
  const art = {
    pen:'<path fill="#ffcf54" d="m3 21 1-6L16 3q1-1.5 3 .2l2 2q1 1-1 3L9 20Z"/><path fill="#fff2dc" d="m3 21 1-6 5 5Z"/><path d="m14 5 5 5m-3.7-2L7 17M4 19l1 1"/>',
    line:'<path d="M4 19 20 5"/><g fill="#d4edff"><rect x="2" y="17" width="5" height="5" rx="1"/><rect x="17" y="2" width="5" height="5" rx="1"/></g>',
    curve:'<path d="M3 19Q12 -9 21 19"/><circle fill="#ffcb56" cx="12" cy="5" r="3"/><circle fill="white" cx="3" cy="19" r="2"/><circle fill="white" cx="21" cy="19" r="2"/>',
    erase:'<path fill="#ffabb5" d="M3 16q-1-1 0-2L14 3q1-1 2 0l6 6-11 12H7Z"/><path fill="#faf8f2" d="m7 10 8 7-4 4H7l-5-5Z"/><path d="M10 21h11"/>',
    pan:'<path fill="#ffdda4" d="M7 20c-2-2-4-6-5-9-1-3 2-3 3-1l2 3-1-8c0-2 3-2 3 0l1 6V3q1-3 3 0l.5 7 1-6q1-2 3 0l-.4 7 1.6-4c1-2 3-1 2.8 1l-1 7c-1 7-6 8-13.5 5Z"/>',
    select:'<path stroke-dasharray="2 3" d="M5 17H2V3h15v4"/><path fill="#eef3fb" d="m8 8 14 6-6 1 4 6-3 1-4-6-4 4Z"/>',
    start:'<path fill="#ffce55" d="m3 7 12-5 6 5v7L9 22Z"/><circle cx="16.2" cy="7.2" r="1.4" fill="white"/><path d="M18 6q5-6 5-2M9 15q0-4 3-2l2 2-4 2Z"/><path d="M7 13h.1m1-3h.1m3-1h.1" stroke-width="2.3"/>',
    objects:'<path fill="#f7c585" d="M3 7 12 3l9 4v11l-9 4-9-4Z"/><path d="M3 7l9 4 9-4m-9 4v11"/><path fill="#fff3c2" d="m7 5 9 4v5l2-1V8L10 4Z"/>',
    reverse:'<path d="M2 8h19l-5-5M22 16H3l5 5"/>',
    trash:'<path d="M3 6h18M9 5V2h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    fresh:'<path fill="white" d="M5 2h10l5 5v15H5Z"/><path d="M15 2v6h5"/><path stroke="#2266df" stroke-width="2.4" d="M9 15h7m-3.5-3.5v7"/>',
    folder:'<path fill="#f6c15c" d="M2 19V5q0-1 2-1h5l3 3h9v11Z"/><path fill="#ffdb7c" d="M2 20 5 10h17l-3 10Z"/>',
    settings:'<path d="m10 2 4 .1.6 3 2 .9 2.7-1.4 2 3.1-2.1 2.3.2 2.3 2.6 2-1.6 3.2-3.1-.5-1.8 1.5-.3 3.1-4.3.5-1.1-3.1-2-1-3 .9L2 14.8l2.5-2.2v-2L2.4 8.2 4.2 5l3.3.9 2-1Z"/><circle cx="12" cy="12" r="3.7"/>',
    fold:'<path d="m5 15 7-7 7 7"/>', minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
    fit:'<path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M6 12q3-6 6 0t6 0"/>',
    cat:'<path fill="#c5cbd6" d="M3 12 4 3l6 4h5l5-4 1 9c4 12-22 12-18 0Z"/><path d="m7 12 2 .5m8-.5-2 .5m-4 3h2m-9 0-3 1m19-1 3 1"/>',
    restart:'<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
    play:'<path fill="currentColor" d="M6 3q0-2 2-1l13 9q1 1 0 2L8 22q-2 1-2-1Z"/>',
    pause:'<path stroke-width="5" d="M7 4v16M17 4v16"/>',
    stop:'<rect x="4.5" y="4.5" width="15" height="15" rx="2" fill="#ff7767"/>',
    flag:'<path fill="#ffc33f" d="M5 5c6-6 10 4 16-1l-1 10c-5 4-9-6-15 0Z"/><path d="M5 3v18M2 21h7"/>',
    resume:'<path d="M4 3v18M9 5l12 7-12 7Z" fill="#ffc33f"/>',
    replay:'<path d="M4 9a9 9 0 1 1 .5 8M4 4v5h5"/><path fill="currentColor" d="m11 9 5 3-5 3Z"/>',
    undo:'<path d="M4 10c9-6 18 0 16 9M9 4l-6 7 8 2"/>',
    redo:'<path d="M20 10C11 4 2 10 4 19M15 4l6 7-8 2"/>',
    full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9c0-4 7-4 6 0 0 2-3 2-3 5m0 3v.1"/>',
    back:'<path d="M5 4v16M19 4 9 12l10 8Z" fill="currentColor"/>',
    next:'<path d="M19 4v16M5 4l10 8-10 8Z" fill="currentColor"/>',
    close:'<path d="M5 5l14 14M5 19 19 5"/>'
  };
  FR.colors = {blue:'#69c2ff',red:'#ff7866',green:'#63dfb2'};
  // Dunklere Stiftmuster auf der hellen Werkzeugleiste.
  for (const [name,color] of Object.entries({blue:'#1973d7',red:'#e74236',green:'#129363'}))
    art[name] = '<path stroke="'+color+'" stroke-width="4" d="M3 16Q9 9 12 12t9-4"/>';
  FR.icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none">'+art[name]+'</svg>';
  FR.button = (action, label, icon = action) => '<button data-do="'+action+'" title="'+label+'" aria-label="'+label+'">'+FR.icon(icon)+'</button>';
  const tools = [['pen','Freihand (P)'],['line','Gerade (L)'],['curve','Kurve (K)'],['erase','Radierer (E)'],['select','Auswählen (V)'],['pan','Blatt verschieben (H)'],['start','Startpunkt (S)'],['objects','Gegenstände (O)'],null,['blue','Fahrbahn (1)'],['red','Beschleunigung (2)'],['green','Dekoration (3)']];
  document.querySelector('#pens').innerHTML=tools.map(t=>t?FR.button(...t):'<i></i>').join('');
  for (const button of document.querySelectorAll('[data-icon]')) {
    button.insertAdjacentHTML('afterbegin', FR.icon(button.dataset.icon));
    button.setAttribute('aria-label',button.title);
  }
})();
