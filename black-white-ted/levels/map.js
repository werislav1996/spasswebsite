import {levels} from './data.js';

// Handgezeichneter Netzplan des fiktiven Senders, kein Strassenverzeichnis.
const districts=[
  [104,305,'HB','M-30 20V-9Q-30-23-17-23H17Q30-23 30-9V20ZM-23-11H23V6H-23ZM-13-23L0-34L13-23M-17 20L-27 31M17 20L27 31M-22 13H-12M12 13H22'],
  [105,144,'WERK 13','M-32 23V-5L-13-17V-4L6-17V-4L18-11L20-28H28L32 23ZM-23 6H-16V13H-23ZM-5 6H2V13H-5ZM13 6H20V13H13Z'],
  [234,84,'A1','M-24 27L-8-27H8L24 27ZM0-18V-8M0-1V10M0 17V27M-32-8H32M-27-8V2M27-8V2'],
  [343,174,'SHOPPING','M-28-7L-22-23H22L28-7ZM-23-7V24H23V-7M-14-7V-22M0-7V-22M14-7V-22M-12 24V5H0V24M8 5H16V12H8Z'],
  [509,98,'LUNAPARK','M0-24A24 24 0 1 0 .1-24ZM0-24V23M-24 0H24M-17-17L17 17M-17 17L17-17M-19 30L0 0L19 30M-26 30H26'],
  [553,247,'BLOCK 9','M-31-26H-14V-16H-31ZM14-26H31V-16H14ZM-27-16V22H27V-16M-18-16V-4H18V-16M-10-4V22M0-4V22M10-4V22'],
  [438,347,'DOSEN','M-24-17Q0-29 24-17V19Q0 31-24 19ZM-24-17Q0-4 24-17M-11 11V-5L-4 0H4L11-5V11L0 16Z'],
  [257,280,'STUDIO','M-24 25V-17H-9V-28H9V-17H24V25ZM0-28V-35M-12-6H12M-12 3H12M-12 12H12M-5 24V17H5V24'],
];
const css=`
.zplan{position:relative;color:#000;background:white;width:min(100%,46vw,93vh);aspect-ratio:650/465;isolation:isolate;container-type:inline-size;flex-shrink:0;clip-path:polygon(1% 0,36% 1%,37% .2%,100% 2%,99% 86%,100% 98%,12% 100%,13% 99%,0 98%);transform:rotate(-1deg)}
.zplan>svg{display:block;width:100%;height:100%}
.zplan .pin{position:absolute;display:grid;place-items:center;width:19%;height:25%;background:transparent;transform:translate(-50%,-50%);padding:0;line-height:1;gap:0;overflow:visible}
.zplan .pin:hover,.zplan .pin:focus-visible{background:transparent;color:#000;outline:0;transform:translate(-50%,-50%) scale(1.1);z-index:2}
.zplan .pin svg{width:63%;pointer-events:none;overflow:visible;filter:drop-shadow(2px 2px 0 white)}
.zplan .pin i{position:absolute;left:6%;top:8%;font:normal 4cqw/1 Headline,Impact,sans-serif;transform:rotate(-8deg);color:white;background:#000;border:1px solid white;padding:2% 6%;pointer-events:none}
.zplan .pin b{background:#000;color:white;font:normal 3.2cqw/1 Block,Impact,sans-serif;padding:2% 6%;transform:rotate(-3deg);white-space:nowrap;pointer-events:none}
.zplan .pin.locked svg{opacity:.72}
.zplan .pin.locked b{background:#444}
.zplan .pin[aria-pressed=true] :is(b,i),.zplan .pin:is(:hover,:focus-visible) :is(b,i){background:#d40000}
.zplan .pin[aria-pressed=true] svg,.zplan .pin:is(:hover,:focus-visible) svg{color:#d40000;opacity:1}
.zplan .pin[aria-pressed=true]::before,.zplan .pin:focus-visible::before{content:'';position:absolute;inset:3% 4%;border:3px solid #d40000;transform:rotate(-13deg);border-radius:49% 42% 56% 41%;z-index:-1;background:#fff9}
@media(orientation:portrait){.zplan{width:min(100%,90vw)}}
`;

export function cityMap(selectedIndex,unlockedCount){
  const roads='M-5 107L149 82L207 154L285 184L452 126L500 62L660 34 M0 242L197 239L246 124L335 101L398 149L543 213L657 218 M-11 386L160 309L220 365L330 397L482 306L643 334 M214 475L172 313L200 168L185 1M560 475L590 306L619 126L583 0M22 0L70 170L3 279';
  const course='M104 305 L124 257 L74 210 L105 144 L153 143 L234 84 L273 123 L343 174 L435 148 L509 98 L540 114 L576 170 L553 247 L512 281 L438 347 L371 313 L257 280';
  return `<div class="zplan" role="group" aria-label="Bezirke von Zürich">
  <style>${css}</style>
  <svg aria-hidden="true" viewBox="0 0 650 465">
    <defs>
      <pattern id="zh-raster" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2" cy="2" r="1.3" fill="#999"/></pattern>
      <pattern id="zh-block" width="81" height="59" patternUnits="userSpaceOnUse" patternTransform="rotate(-19)">
        <path fill="#ccc" d="M0 0H36V13H0ZM41 0H78V30H67V14H41ZM0 18H14V52H0ZM27 23H49V39H27ZM55 37H79V53H55ZM17 46H47V53H17Z"/>
      </pattern>
      <pattern id="zh-welle" width="31" height="13" patternUnits="userSpaceOnUse"><path d="M0 4Q6 0 14 5T31 4" fill="none" stroke="#000" stroke-width="2"/></pattern>
    </defs>
    <rect width="650" height="465" fill="url(#zh-block)"/>
    <path d="M-4 88L94 51L152 65L251 21L401 36L446 83L617-4H-4ZM0 398L92 366L211 470H0ZM519 470L596 338L665 317V468Z" fill="url(#zh-raster)"/>
    <g fill="none" stroke-linecap="round"><path d="${roads}" stroke="#555" stroke-width="13"/><path d="${roads}" stroke="white" stroke-width="10"/>
      <path d="M-12 153 C138 160 144 235 249 225 S361 270 368 341" stroke="black" stroke-width="24"/>
      <path d="M-12 153 C138 160 144 235 249 225 S361 270 368 341" stroke="#fff" stroke-width="18"/>
    </g>
    <path d="M372 316Q334 344 301 357L249 396Q238 407 240 477H460L410 403L401 367Z" fill="white" stroke="black" stroke-width="4"/>
    <path d="M372 316Q334 344 301 357L249 396Q238 407 240 477H460L410 403L401 367Z" fill="url(#zh-welle)"/>
    <g fill="none" stroke="#000" stroke-width="3"><path d="M141 172L108 220M189 195L164 249M232 199L242 250M320 218L290 258M346 274L390 250"/>
      <path d="M10 453L70 394L86 411L113 372L153 420L166 407L203 455Z" fill="white"/>
      <path d="M70 394L48 436L80 419L86 411M113 372L99 413L120 397L156 436L132 412Z" fill="#000"/>
    </g>
    <g fill="none" stroke-linejoin="round"><path d="${course}" stroke="white" stroke-width="11"/><path d="${course}" stroke="#d40000" stroke-width="5" stroke-dasharray="10 4"/></g>
    <g transform="translate(14 13) rotate(-2)"><rect width="133" height="38"/><text x="14" y="29" font-family="Headline,Impact" font-size="32" fill="white">ZÜRI / 13</text></g>
    <path d="M611 395L627 443L611 432L595 443Z"/><text x="611" y="390" text-anchor="middle" font-family="Block,Impact" font-size="19">N</text>
  </svg>
  ${districts.map(([x,y,name,path],i)=>`<button class="pin${i>=unlockedCount?' locked':''}" style="left:${x/6.5}%;top:${y/4.65}%" data-go="level" data-i="${i}" aria-pressed="${i===selectedIndex}" aria-label="${levels[i]?.name||name}${i>=unlockedCount?' · noch gesperrt':''}"><svg viewBox="-39 -39 78 78" aria-hidden="true"><path d="${path}" stroke="currentColor" fill="white" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg><i>${i+1}</i><b>${name}</b></button>`).join('')}
  </div>`;
}
