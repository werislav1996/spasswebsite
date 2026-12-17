;(() => {
  const paths = {
    new: '<path fill="#ba5732" d="M12 27V14Q12 4 24 8Q36 4 36 14V27Z"/><rect x="3" y="21" width="42" height="20" rx="6" fill="#f78626"/><rect x="8" y="10" width="32" height="35" rx="8" fill="#13838b"/><rect x="11" y="26" width="26" height="15" rx="5" fill="#fb8630"/><path fill="#3db4a9" d="M7 14Q24 6 41 14L39 21Q24 30 9 21Z"/><path d="M21 20h6v8h-6z" fill="#ffd63d"/>',
    continue:
      '<path fill="#ecaa55" d="M8 20L24 6l16 14v22H8Z"/><path fill="#ff4f35" d="M2 21L24 2l22 19-4 5L24 11 6 26Z"/><path d="M17 43V28q7-8 14 0v15Z" fill="#008f94"/><circle cx="25" cy="19" r="3.3" fill="#fff394"/>',
    saves:
      '<path fill="#ed6b36" d="M7 5h34v39H7Q3 38 7 5Z"/><path d="M10 39h31v5H10Z" fill="white"/><path d="M13 5v33"/><path fill="#fff6ce" d="M17 13l18-3 3 18-18 3Z"/><path d="M20 24l5-7 4 4 2-2 4 5-13 2" fill="#1aaca2" stroke-width="1.5"/>',
    collection:
      '<path fill="#c76323" d="M3 20Q3 8 13 8H35Q45 8 45 19V40H3Z"/><path fill="#ffcc2d" d="M7 8h6v32H7zM35 8h6v32h-6z"/><path fill="#ffc12b" d="M2 20h44v6H2z"/><rect x="18" y="20" width="12" height="12" rx="2" fill="#ffe761"/><circle cx="24" cy="26" r="1.5"/>',
    worlds:
      '<path fill="#9b5125" d="M21 4h6v41h-6Z"/><path fill="#1ca999" d="M4 8h34l7 6-7 6H4Z"/><path fill="#fc7735" d="M43 24H10l-7 6 7 6h33Z"/>',
    options:
      '<path fill="#a0e2ee" d="M8 2l8 8 5-5Q30 12 23 21l20 17-6 7-19-20Q0 28 3 9l6 6 5-2Z"/><path fill="#ffb32b" d="M5 37l16-16 6 6-16 17q-8 1-6-7Z"/><path fill="#fff3ce" d="M22 20L37 5l6-2-2 7-15 14Z"/>',
    back: '<path fill="#fff7cd" d="M3 24L23 6v11h19v14H23v11Z"/>',
    sound:
      '<path fill="#ffdf67" d="M3 17h9L25 6v36L12 31H3Z"/><path fill="none" stroke="#fff" stroke-width="4" d="M31 16q7 8 0 16M37 9q14 15 0 30"/>',
    mute: '<path fill="#ffdf67" d="M3 17h9L25 6v36L12 31H3Z"/><path stroke="#fff" stroke-width="4" d="M32 17l12 14M32 31l12-14"/>',
    play: '<path fill="currentColor" stroke="none" d="M6 2l36 22L6 46Z"/>',
    pause: '<path fill="#fff8dc" d="M10 6h10v36H10zm18 0h10v36H28z"/>',
    fish: '<path fill="#ff9b28" d="M2 11l12 7Q30 0 46 24 30 48 14 30L2 37Z"/><circle cx="34" cy="21" r="2.2"/>',
    can: '<path fill="#f8a31c" d="M4 13v22q20 14 40 0V13Z"/><ellipse cx="24" cy="13" rx="20" ry="8" fill="#ffe43d"/><path d="M5 33q19 11 38 0" stroke="#ffe472"/><ellipse cx="24" cy="12" rx="7" ry="3" fill="#ffc028"/><path d="M17 27q7-10 14 0-7 10-14 0Z" stroke="none" fill="#fff4ae"/>',
    burger:
      '<rect x="4" y="26" width="40" height="15" rx="7" fill="#f89a35"/><rect x="2" y="22" width="44" height="12" rx="6" fill="#9d421e"/><path d="M4 21l18 10 20-9" fill="#ffd92a"/><path d="M4 22q4 4 10 0t10 0t10 0t10 0" stroke="#7cbd2b" stroke-width="6"/><path fill="#ffbb45" d="M3 20C4 0 44 0 45 20Z"/>',
    relic:
      '<path fill="#ff6262" d="M5 16h38v27H5Z"/><path fill="#ffdb31" d="M20 16h8v27h-8zM3 15h42v8H3Z"/><path d="M24 15C-3 10 14-8 24 15 34-8 51 10 24 15" fill="#ffdb31"/>',
    cat: '<path fill="#9094a5" d="M6 22L5 5l14 8h10l14-8-1 17Q52 42 24 44-4 42 6 22Z"/><path d="M11 25h7m12 0h7M22 31h4" stroke-width="4"/>',
    portrait:
      '<path fill="#ffbf41" d="M3 5h42v39H3z"/><circle cx="24" cy="19" r="10" fill="#ffede0"/><path d="M9 40q15-26 30 0Z" fill="#268c99"/>',
    post: '<path fill="#fff3ce" d="M3 10h42v30H3z"/><path fill="#ed6e49" d="M3 10l21 18 21-18Z"/><circle cx="24" cy="26" r="5" fill="#ffcb32"/>',
    heart:
      '<path fill="#f54856" d="M24 43C-16 15 12-4 24 12 36-4 64 15 24 43Z"/><path fill="#fff" d="M21 16h6v6h6v6h-6v6h-6v-6h-6v-6h6z"/>',
    secret:
      '<path fill="#4ee7d6" d="M3 22L14 6h20l11 16-21 22Z"/><path fill="none" d="M4 22h40M14 6l10 37L34 6"/>',
  }
  function icon(name) {
    return (
      '<svg viewBox="0 0 48 48" fill="#1f3553" stroke="#382335" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths[name === 'pack' ? 'new' : name] +
      '</svg>'
    )
  }
  const $ = (id) => document.getElementById(id)
  const actions = { saves: 'Spielstände', collection: 'Sammlung', worlds: 'Welten', options: 'Optionen' }
  $('tools').innerHTML = Object.entries(actions)
    .map(
      ([key, title]) =>
        '<button data-do="' +
        key +
        '"><i data-icon="' +
        key +
        '"></i><small>' +
        title +
        '</small></button>',
    )
    .join('')
  for (const i of document.querySelectorAll('[data-icon]')) i.innerHTML = icon(i.dataset.icon)
  for (const e of document.querySelectorAll('.title'))
    e.innerHTML = Array.from(e.textContent, (c) => '<i data-t="' + c + '">' + c + '</i>').join('')
  document.querySelector('.second b').dataset.t = '&'
  Object.assign(MT, { $, icon })
})()
