export const sports = [
  [
    'bowling',
    'Bowling',
    '3–15 Min.',
    'Mit Drall in die Gasse',
    ['3 Frames', '10 Frames'],
    ['Freies Spiel', 'Spare-Training'],
    'Pfeile versetzen die Figur. Quer ziehen zum Zielen. Dann zurückziehen und nach vorn wischen.',
    'Gerade durchziehen für einen geraden Wurf. Ein Bogen am Ende gibt Drall.',
  ],
  [
    'tennis',
    'Tennis',
    '2–8 Min.',
    'Aufschlag und Volley',
    ['Kurzspiel', 'Auf 2 Siege', 'Auf 3 Siege'],
    ['Ballmaschine'],
    'Zum Gegner oder nach oben aufschlagen. Beim grünen Ring in deiner Zone zum Gegner wischen.',
    'Schräg wischen zum Platzieren. Lang nach oben für Lob, abwärts für Slice.',
  ],
  [
    'golf',
    'Golf',
    '5–25 Min.',
    'Vom Abschlag ins Grün',
    ['3 Löcher', '9 Löcher'],
    ['Driving Range', 'Putten'],
    'Quer ziehen, loslassen und neu ansetzen. Zum Schlag ausholen und nach vorn wischen.',
    'Kurze Bewegungen für den Putt. Bei Wasser oder Aus kommt ein Strafschlag dazu.',
  ],
  [
    'baseball',
    'Baseball',
    '4–18 Min.',
    'Wirf präzis, schlag weit',
    ['1 Inning', '3 Innings'],
    ['Schlagtraining', 'Home Runs'],
    'Links das Wurfziel antippen, dann wischen. Rechts bei Grün in die gewünschte Richtung schlagen.',
    'Drei Strikes ergeben ein Aus. Nach drei Aus wechseln die Seiten.',
  ],
  [
    'boxing',
    'Boxen',
    '1–4 Min.',
    'Deckung, Konter und Timing',
    ['3 × 60 Sekunden'],
    ['Boxsack', 'Reaktion'],
    'In deiner Hälfte links oder rechts tippen. Halten deckt. Nach oben wischen für einen Aufwärtshaken.',
    'Seitlich zur Mitte für einen Haken, nach aussen zum Ausweichen. Nach einem Niederschlag rasch tippen.',
  ],
].map(([key, name, time, desc, options, training, how, tip]) => ({
  key,
  name,
  time,
  desc,
  options,
  training,
  how,
  tip,
}))
const shapes = {
  bowling:
    '<path fill="#fff" d="M31 47Q27 37 32 27T34 11Q33 3 40 3T46 12Q44 20 48 28T49 47Z"/><path stroke="#ed4e4d" stroke-width="5" d="M34 18H46"/><g class="roll"><circle fill="#694ee0" cx="21" cy="37" r="18"/><path stroke="#fff" stroke-width="4" d="M15 30h.1m6 -3h.1m-1 8h.1"/></g>',
  tennis:
    '<path stroke="#fff" stroke-width="7" d="m8 53 18-20"/><ellipse fill="#1db99a" stroke="#fff" stroke-width="4" cx="35" cy="21" rx="14" ry="20" transform="rotate(39 35 21)"/><path stroke="#c0ffec" stroke-width="2" d="M24 15l17 15m-12-20 16 14M24 26l15-17m-9 23 15-17"/><circle class="rally" fill="#d2f438" cx="45" cy="44" r="11"/>',
  golf: '<path fill="#5cce48" d="M2 41Q5 30 30 33T58 45Q52 56 17 54Q0 52 2 41"/><ellipse fill="#005770" cx="25" cy="43" rx="7" ry="3"/><path stroke="white" stroke-width="3" d="M25 43V4"/><path fill="#ff5545" d="M26 3 53 12 26 22Z"/><circle class="putt" fill="#fff" cx="42" cy="47" r="7"/>',
  baseball:
    '<path stroke="#f7b454" stroke-width="9" d="M8 51 48 9"/><path stroke="#ffe49c" stroke-width="14" d="M31 27 49 8"/><g class="fly"><circle fill="#fff" cx="39" cy="40" r="17"/><path stroke="#e04949" stroke-width="3" fill="none" d="M28 27Q39 41 28 52M49 27Q38 41 49 52"/></g>',
  boxing:
    '<path fill="#ff594c" d="M14 41Q1 36 6 22T26 4Q48 0 48 22Q59 22 54 33L39 47Z"/><path fill="white" d="m13 36 28 7-4 13-28-7Z"/><path stroke="#b82a41" stroke-width="4" fill="none" d="M48 21Q35 17 34 33L23 28"/>',
  cup: '<path fill="none" stroke="#ffcd3c" stroke-width="5" d="M17 11H4Q4 32 21 30M43 11H56Q56 32 39 30M30 31V50M17 52H43"/><path fill="#ffcd3c" d="M13 5H47Q48 37 30 38Q12 37 13 5"/>',
  stats:
    '<path fill="none" stroke="currentColor" stroke-width="9" d="M12 49V32M30 49V10M48 49V22"/>',
  gear: '<path stroke="currentColor" fill="none" stroke-width="6" d="M8 18H52M8 42H52"/><circle fill="currentColor" cx="20" cy="18" r="9"/><circle fill="currentColor" cx="39" cy="42" r="9"/>',
  play: '<path fill="currentColor" d="M13 7Q13 3 18 6L52 27Q57 30 52 33L18 54Q13 57 13 53Z"/>',
  back: '<path fill="none" stroke="currentColor" stroke-width="7" d="M38 10 17 30 38 50"/>',
  pause: '<path stroke="currentColor" stroke-width="11" d="M18 10V50M42 10V50"/>',
  sound:
    '<path fill="currentColor" d="M3 21H14L30 8V52L14 39H3Z"/><path fill="none" stroke="currentColor" stroke-width="5" d="M38 20Q46 30 38 40M45 12Q62 30 45 48"/>',
  mute: '<path fill="currentColor" d="M3 21H14L30 8V52L14 39H3Z"/><path stroke="currentColor" stroke-width="5" d="m39 22 15 16m0-16L39 38"/>',
  full: '<path stroke="currentColor" stroke-width="6" fill="none" d="M7 23V8H22M38 8H53V23M53 37V52H38M22 52H7V37"/>',
  paw: '<g fill="currentColor"><ellipse cx="10" cy="26" rx="7" ry="10" transform="rotate(-22 10 26)"/><ellipse cx="23" cy="14" rx="7" ry="10"/><ellipse cx="39" cy="14" rx="7" ry="10"/><ellipse cx="51" cy="27" rx="7" ry="10" transform="rotate(22 51 27)"/><path d="M30 26C20 26 4 46 13 53Q18 57 30 53Q43 57 48 53C57 45 40 26 30 26"/></g>',
}
export const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 60 60" stroke-linecap="round" stroke-linejoin="round">${shapes[k]}</svg>`
export const logo = `<div class="logo" aria-label="Nassfutter Sports"><div class="mark"><i></i>${icon('paw')}<i></i></div><strong>Nassfutter</strong><b>Sports</b></div>`
