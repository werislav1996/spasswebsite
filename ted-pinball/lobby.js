// Pixel emblems for the illuminated table keys, in table order.
(() => {
  const motifs = [
    [
      '##.........##',
      '###.......###',
      '####..#..####',
      '#WW#######WW#',
      '#W#########W#',
      '#############',
      '##YY#####YY##',
      '##YY#####YY##',
      '######P######',
      '#####PPP#####',
      '..###...###..',
    ],
    [
      '....YYYYY....',
      '..YYWYWWYYY..',
      '.YYWYYYYYWYY.',
      'YYYYYYYYYYYYY',
      '..GGGGGGGGG..',
      'GGRRRGGGRRRGG',
      '.RRRRRRRRRRR.',
      'BBBBBYYYBBBBB',
      '.BBBBBYBBBBB.',
      'YYYYYYYYYYYYY',
      '.YYYYYYYYYYY.',
    ],
    [
      '.WWWWWWWWWWW.',
      '.WRRRRRRRRRW.',
      '.WRWWWWWWRRW.',
      '.WWW...WRRW..',
      '......WRRW...',
      '.....WRRW....',
      '....WRRRW....',
      '...WRRRW.....',
      '...WRRRW.....',
      '..WRRRRW.....',
      '..WWWWWW.....',
    ],
    [
      '......Y......',
      '.....YYY.....',
      'Y....YYY....Y',
      'YY..YYYYY..YY',
      'YYY.YYWYY.YYY',
      'YYYYYWWWYYYYY',
      '.YPYYYWYYYPY.',
      '.YPYYYYYYYPY.',
      '.YYYYYYYYYYY.',
      '.............',
      '.YYYYYYYYYYY.',
    ],
    [
      '....WWWWW....',
      '...WWWWWWW...',
      '..WWWWWWWWW..',
      '.WWWWWWWWWWW.',
      '.WW..WWW..WW.',
      '.WW..WWW..WW.',
      '.WWWWWWWWWWW.',
      '.WWWWRRRWWWW.',
      '.WWWWWWWWWWW.',
      '.WWW.WWW.WWW.',
      '.WW...W...WW.',
    ],
    [
      '.....WWW.....',
      '....WW###....',
      '...WWW####...',
      '..WW#######.Y',
      '..W#######YY.',
      '..######YY#..',
      '..###YYY###..',
      '.YYYY#####...',
      'YY..#####....',
      '.....###.....',
      '............Y',
    ],
  ];
  const rack = document.querySelector('.rack');
  const buttons = motifs.map((rows, i) => {
    const key = document.createElement('button');
    key.title = tables[i]?.name || 'Automat ' + (i + 1);
    key.setAttribute('aria-label', key.title);
    const icon = document.createElement('canvas');
    icon.width = 15;
    icon.height = 13;
    const pen = icon.getContext('2d');
    const palette = {
      '#': tables[i]?.a || '#6cf',
      W: '#fff5de',
      Y: '#ffcb45',
      R: '#fa4a59',
      P: '#ff62b4',
      G: '#7fde6a',
      B: '#a96439',
    };
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v !== '.') {
          pen.fillStyle = palette[v];
          pen.fillRect(x + 1, y + 1, 1, 1);
        }
      }),
    );
    key.append(icon);
    key.onclick = () => {
      if (!playing && !$('prev').disabled) select(i);
    };
    rack.append(key);
    return key;
  });
  function sync() {
    buttons.forEach((b, i) => {
      b.disabled = $('prev').disabled;
      b.setAttribute('aria-pressed', String(index === i));
    });
  }
  new MutationObserver(sync).observe($('tableNum'), { childList: true });
  sync();
  // A cabinet tick uses the player's saved sound level.
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#prev,#next,.rack button') || playing) return;
    audioStart();
    tone(840, 0.035, 'triangle', 0.24, 250);
    noise(0.04, 0.13);
  });
})();
