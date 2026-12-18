const icons={
 crate:'M3 5h18v4H3zM5 9v11h14V9M10 13h4',
 shop:'M3 10l2-6h14l2 6q-2 4-4.5 0-2 4-4.5 0-2 4-4.5 0Q5 14 3 10ZM5 12v8h14v-8M10 20v-5h4v5',
 move:'M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3M12 3v18m-3-3 3 3 3-3M9 6l3-3 3 3',
 undo:'M4 4v7h7m-7 0q8-11 15-3a7 7 0 0 1-7 11h-2',
 touch:'M9 14V5a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2a1.6 1.6 0 0 1 3.1 0v1a1.4 1.4 0 0 1 2.8 0v3q0 6-6 6h-2q-3 0-5-3l-4-5q-1-3 2-2l3 3M5 6Q5 3 7 2',
 menu:'M4 6h16M4 12h16M4 18h16',
 paw:'M7 14q5-8 10 0c5 7-2 6-5 5s-10 3-5-5ZM3 8a2 2 0 1 0 1 4 2 2 0 1 0-1-4M8 3a2 2.5 0 1 0 .1 5A2 2.5 0 1 0 8 3m8 0a2 2.5 0 1 0 .1 5A2 2.5 0 1 0 16 3m5 5a2 2 0 1 0-1 4 2 2 0 1 0 1-4',
 home:'M3 11 12 3l9 8v9h-6v-6H9v6H3Z',
 camera:'M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2Zm9 2a4.3 4.3 0 1 0 .01 8.6A4.3 4.3 0 1 0 12 9',
 play:'M12 2a10 10 0 1 0 .01 20A10 10 0 1 0 12 2M4 7q8 1 7 15M13 2q-1 9 8 10M4 18 18 4',
 feed:'M3 11q1 10 9 10t9-10ZM6 11a4 4 0 0 1 3-5 4 4 0 0 1 7-.4q4 0 3 5',
 brush:'M5 14 2 11l9-9 6 6-9 9Zm5 1 6 6q2 2 4 0t0-4l-6-6M5 8l3 3m0-6 3 3',
 call:'M4 5q9 2 8 7t-8 7M16 8q4 4 0 8m3-12q7 8 0 16M5 11h3',
 hide:'M3 8q9 12 18 0M6 12l-3 4m7-2-1 5m5-5 1 5m3-7 3 4',
 album:'M2 4h20v16H2ZM3 17l5-6 4 4 3-3 6 6M16 7a1.5 1.5 0 1 0 .01 3A1.5 1.5 0 1 0 16 7',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z',
 settings:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M9 4v4h4V4ZM14 10v4h4v-4ZM6 16v4h4v-4Z',
 left:'M20 12H4m7-7-7 7 7 7',
 right:'M5 12h14m-6-6 6 6-6 6',
 moon:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12Z',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 room:'M4 21V4l12-2v19Zm12-16h4v16h-4M12 12v1',
 eye:'M2 12q10-15 20 0-10 15-20 0Zm10-4a4 4 0 1 0 .01 8A4 4 0 1 0 12 8',
 check:'m4 12 5 5L20 6',
 save:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
 pause:'M8 5v14m8-14v14', resume:'M6 3v18l14-9Z',
 close:'M5 5l14 14m0-14L5 19',
 view:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6M12 8a4 4 0 1 0 .1 8A4 4 0 1 0 12 8'
};
export function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[id]||icons.paw)+'"/></svg>';}
export function button(id,label,symbol='',cls='',value=''){
  return '<button class="'+cls+'" data-do="'+id+'" data-value="'+value+'" aria-label="'+label+'" title="'+label+'">'+
    (symbol?icon(symbol):'')+(cls.includes('iconOnly')?'':'<span>'+label+'</span>')+'</button>';
}
