// O caminho liga a base do desenho à bandeira. A mesma cena ganha luz de lua no tema escuro.
const groves = [
  [103,342,.42], [122,346,.61], [149,352,.38], [173,357,.32],
  [306,295,.24], [335,287,.18], [344,286,.31], [361,275,.41], [382,268,.18],
  [436,233,.13], [450,226,.19], [463,225,.12],
  [593,233,.29], [611,244,.42], [637,249,.67], [663,255,.5], [689,269,.82], [730,280,.6],
];
const foreground = [
  [140,420,.78], [174,423,1.31], [194,417,1], [218,405,.57], [252,402,.29], [279,410,.49],
  [598,373,.55], [632,365,.41], [653,359,.84], [694,351,1.82], [719,354,1.12], [751,337,2.32],
];
function Trees({ trees }: { trees: number[][] }) {
  return trees.map(([x,y,s]) => <use key={x} href="#pine" transform={`translate(${x} ${y}) scale(${s})`} />);
}

export default function DeskArt() {
  return <svg className="desk-art" aria-hidden="true" viewBox="0 0 760 440" preserveAspectRatio="none">
    <defs>
      <linearGradient id="dawn" x2="0" y2="1">
        <stop stopColor="var(--sky)"/><stop offset=".59" stopColor="var(--glow)"/>
      </linearGradient>
      <radialGradient id="corona">
        <stop stopColor="var(--sun-glow)" stopOpacity=".97"/>
        <stop offset="1" stopColor="var(--sun-glow)" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="sunlight" x2="0" y2="1">
        <stop stopColor="#fff3bd"/><stop offset="1" stopColor="#ffae71"/>
      </linearGradient>
      <linearGradient id="cliff" x2=".24" y2="1">
        <stop stopColor="var(--heather)"/><stop offset="1" stopColor="var(--valley)"/>
      </linearGradient>
      <linearGradient id="trail" x1=".5" y1=".15" x2=".32" y2="1">
        <stop stopColor="#fff0bc"/><stop offset=".5" stopColor="#ffc994"/><stop offset="1" stopColor="#ff965c"/>
      </linearGradient>
      <path id="pine" d="M0-99 -10-64 -6-65 -15-46 -10-48 -20-25 -12-28 -25-5 -3-10 -2 2 2 2 3-10 24-5 12-29 20-26 9-49 14-47 5-65 9-64Z"/>
      <path id="star" d="M0-9 Q1-1 8 0Q1 1 0 9Q-1 1-8 0Q-1-1 0-9"/>
      <filter id="print" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    </defs>

    <path fill="url(#dawn)" d="M0 0H760V440H0z"/>
    <ellipse fill="url(#corona)" cx="414" cy="160" rx="338" ry="247"/>
    <g className="daylight">
      <circle cx="414" cy="150" r="93" fill="#fff5dd" opacity=".21"/>
      <circle cx="414" cy="150" r="71" fill="url(#sunlight)"/>
    </g>
    <g className="moonlight" fill="#fff4d7">
      <path d="M442 82a69 69 0 1 0 41 97 72 72 0 0 1-41-97"/>
      {Array.from({length:53}, (_,i) => <circle key={i} cx={137 + ((i*277)%610)} cy={10+(i*i*3)%150} r={i%3===1?1.5:.88}/>)}
    </g>
    <g fill="var(--cloud)">
      <path d="M72 157c24-4 40-9 53-22 12-13 25-16 45-10 17-27 35-35 62-34 23 1 44 15 52 36 24-4 30 9 42 14 18 7 53 6 64 16Z"/>
      <path d="M462 124c20-7 49-4 58-17 11-16 25-19 41-16 15-24 33-30 53-20 21-29 62-38 90-21 20 10 24 23 27 34l29-6v46Z"/>
      <path d="M131 64c15-6 29-4 41-15 13-12 39-7 45 5 14-1 21 4 26 10Z"/>
      <path d="M250 169h94l-41 4h-72zm180-37h103l-59 4h-61z"/>
    </g>
    <g fill="#fff5ce"><use href="#star" x="292" y="51"/><use href="#star" x="629" y="29"/><use href="#star" x="344" y="104" transform="translate(100 30) scale(.7)"/></g>
    <g stroke="var(--wing)" strokeWidth="2.8" strokeLinecap="round" fill="none">
      <path d="M263 104q12-3 19 5 3-11 17-15m-1-16q8-1 13 5 4-9 12-10m-6 46q6-2 11 3 3-6 10-8"/>
    </g>
    <path fill="var(--summit)" d="M0 211 145 143 187 172 244 122 283 162 293 158 340 195 377 172 402 189 466 132 528 195 592 150 617 161 665 93 724 128 760 101V330H0Z"/>
    <path fill="var(--snow)" d="M195 165 244 122 283 162 255 147 259 159 236 143 230 155 226 149ZM412 180 466 132 501 166 476 153 482 165 458 149 435 171 441 160ZM614 165 665 93 711 120 678 108 688 122 665 111 649 135 650 119Z"/>
    <path fill="var(--far)" d="m0 214 131-33 25 9 26-12 76 55 76-68 31 22 13-4 61 49 90-66 23 16 54-49 27 24 27-15 14 5 49-62 37 28V376H0Z"/>
    <path fill="var(--sun-face)" d="M249 243 334 165 307 211 315 201 309 219ZM538 200 606 133 582 176 629 164 597 211ZM659 173 723 85 704 143 719 132 685 188Z"/>
    <path fill="var(--middle)" d="M0 176C149 172 221 210 294 248c44-7 78-28 113-35l67 24 54-4 125-55 55 10 52-43v197H0Z"/>
    <path fill="var(--mist)" d="M163 223q26-12 118 2l90 16h-85l40 12 34 18-93-19-140-8Zm462-23 135-41v34l-88 20 15-11Z"/>
    <path fill="var(--back-hill)" d="M0 222Q119 199 278 277T495 311Q620 239 760 174V440H0Z"/>
    <g fill="var(--evergreen)" opacity=".5">
      <Trees trees={[[169,250,.35],[185,258,.49],[202,264,.32],[214,269,.25],[272,289,.25],[291,295,.31]]}/>
    </g>
    {/* O marco da trilha */}
    <g stroke="#33275c" strokeWidth="4" strokeLinecap="round"><path d="M525 205V91"/></g>
    <circle cx="525" cy="88" r="5" fill="#ff964d"/>
    <path fill="#e4573d" d="M525 97C552 83 568 112 602 96l-11 24 11 17c-36 20-50-15-77 3Z"/>
    <path fill="#ff9046" d="M525 97C552 83 568 112 602 96l-12 23 3 7c-27 7-41-16-68-4Z"/>
    <path d="m546 107-8 7 8 7m14-14-8 19m15-12 8 8-8 6" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>

    <path fill="url(#cliff)" d="M0 327C113 270 225 319 325 284S475 196 527 199C604 201 658 292 760 283V440H0Z"/>
    <path fill="var(--grass)" d="M316 288c102-33 169-99 226-87-41 6-64 43-135 62l32-17-54 24Z"/>
    <path fill="var(--evergreen)" d="M760 198C689 207 654 262 558 285S339 294 240 334C165 315 62 282 0 306V440H760Z"/>
    <g fill="var(--evergreen)"><Trees trees={groves}/></g>
    <path fill="var(--heather)" d="M0 327C92 288 181 306 290 343c108 36 195-51 309-45 70 4 130 18 161 37v105H0Z"/>
    <path fill="var(--valley)" d="M0 306C189 264 282 384 439 363S685 276 760 275V440H0Z"/>
    <path fill="url(#trail)" d="M527 201C480 219 586 222 511 244S393 275 495 287 575 317 452 332C281 352 298 391 395 440H558C397 386 392 377 492 357 608 335 642 295 505 279 428 270 465 263 524 246 594 223 491 218 531 201Z"/>
    <path d="M457 440C328 383 361 364 475 345S605 299 499 284C414 272 440 262 515 246" fill="none" stroke="#fff4d6" strokeWidth="3" opacity=".62"/>
    <g fill="var(--near)">
      <Trees trees={foreground}/>
      <path d="M0 313Q63 297 172 379C249 382 294 384 365 440H0ZM504 440C567 389 606 369 631 367C663 326 721 293 760 298V440Z"/>
    </g>
    <g fill="var(--shade)">
      <path d="M713 375 739 334 760 333V440H565L610 414l29-2 31-32Z M67 405l69-9 32 17h52l22 27H0Z"/>
      <use href="#pine" transform="translate(58 398) scale(1.8)"/>
      <use href="#pine" transform="translate(737 404) scale(1.22)"/>
    </g>
    <g fill="#ffba77">
      <path d="m598 390-9-21 14 15 4-23 4 24 13-9-9 13zm-358-14-9-17 12 11 4-16 3 15 9-4-7 12zM651 399l-6-23 10 14 8-23 1 31z"/>
      <circle cx="627" cy="405" r="4"/><circle cx="574" cy="409" r="3"/><circle cx="278" cy="389" r="3"/><circle cx="660" cy="343" r="3"/>
    </g>
    <path fill="#fff" opacity=".095" filter="url(#print)" d="M0 0H760V440H0Z"/>
  </svg>;
}
