// Decorative drawing. All route names and case information are available as live text.
export default function DeskArt({ label, tag = 'GET' }: { label: string; tag?: string }) {
  return <svg className="desk-art" viewBox="0 0 500 320" fill="none" aria-hidden="true">
    <defs>
      <pattern id="mesh" width="70" height="40" patternUnits="userSpaceOnUse">
        <path d="M0 0 70 40 M0 40 70 0" stroke="#86ddcb" strokeOpacity=".19" strokeWidth=".8"/>
      </pattern>
      <radialGradient id="wash">
        <stop stopColor="#3bc2a2" stopOpacity=".35"/><stop offset="1" stopColor="#237f6d" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="mesh-opacity"><stop stopColor="white" stopOpacity="0"/><stop offset=".55" stopColor="white"/></linearGradient>
      <mask id="mesh-mask"><path fill="url(#mesh-opacity)" d="M0 0h500v320H0z"/></mask>
      <linearGradient id="glass" x2=".9" y2=".6">
        <stop stopColor="#cfffe9"/><stop offset=".55" stopColor="#7fe7c7"/><stop offset="1" stopColor="#35bd9f"/>
      </linearGradient>
      <linearGradient id="left-edge"><stop stopColor="#216d63"/><stop offset="1" stopColor="#0d514b"/></linearGradient>
      <linearGradient id="right-edge"><stop stopColor="#093a38"/><stop offset="1" stopColor="#19675e"/></linearGradient>
      <linearGradient id="paper" x2=".3" y2=".95"><stop stopColor="#faffdb"/><stop offset="1" stopColor="#d5ef81"/></linearGradient>
      <g id="wire-node"><circle r="6" fill="#143e38" stroke="#6edcbe"/><circle r="2.6" fill="#cbffbf"/></g>
      <g id="rack" strokeWidth="1.15" strokeLinejoin="round">
        <path d="M-93 0 0 52 93 0v21q0 4-4 6L5 75q-5 3-10 0l-84-48q-4-2-4-6z" fill="url(#right-edge)" stroke="#53c9ad"/>
        <path d="M-93 0 0 52v24l-89-49q-4-2-4-6z" fill="url(#left-edge)" stroke="#6fdfc1"/>
        <path d="M-89-5 -6-52Q0-55 6-52L89-5Q97 0 89 5L6 52Q0 55-6 52L-89 5Q-97 0-89-5Z" fill="#2b796d" stroke="#8ce5ca" />
        <path d="m-84 17 28 16" stroke="#092e2b" strokeWidth="5" strokeLinecap="round"/>
        <path d="m-84 17 19 11" stroke="#95f8ce" strokeWidth="2.4" strokeLinecap="round"/>
        {[-29,-22,-15].map(x => <ellipse key={x} cx={x} cy={64 + x * .56} rx="1.8" ry="2.25" fill="#ddf590"/>)}
        {[17,23,29,35,41,47,53,59,65,71,77].map(x => <path key={x} d={'M'+x+' '+(60-x*.56)+'v8'} stroke="#052f2c" strokeWidth="2"/>)}
      </g>
    </defs>
    <ellipse cx="288" cy="166" rx="225" ry="176" fill="url(#wash)"/>
    <g mask="url(#mesh-mask)">
      <path fill="url(#mesh)" d="M0 0h500v320H0z"/>
      <g stroke="#5ac6aa" strokeWidth="1.25" strokeLinejoin="round">
        <path d="m0 190 73 42 60-34 47 27 100-57 118 67 116-66M140 336l54-31 18 10 107-61 87 50 100-57M206-12l-90 52 138 79 178-102 76 43"/>
        <path d="m57 301 108-62 56 32 165-94 42 24 83-47M110 91l95 54 167-95 56 32 120-68M423 339l-66-38 154-88" strokeDasharray="6 6" stroke="#d7f880"/>
        <path d="M139 240v-62M419 212v-59M347 60V28" strokeDasharray="4 4"/>
      </g>
      <use href="#wire-node" x="139" y="240"/><use href="#wire-node" x="419" y="212"/>
      <use href="#wire-node" x="398" y="235"/><use href="#wire-node" x="116" y="40"/>
      <use href="#wire-node" x="194" y="305"/><use href="#wire-node" x="432" y="17"/>
    </g>
    <g transform="translate(277 137)">
      <path d="M-117 81 0 14 117 81 0 148Z" fill="#021f20" fillOpacity=".47" stroke="#65d0b3" strokeDasharray="4 5"/>
      <use href="#rack" y="55"/><use href="#rack" y="22"/><use href="#rack" y="-11"/>
      <path d="M-89-16 -6-63Q0-66 6-63L89-16Q97-11 89-6L6 41Q0 44-6 41L-89-6Q-97-11-89-16Z" fill="url(#glass)" stroke="#b6ffe3" strokeWidth="1.6"/>
      <path d="m-77-11 77-44 77 44-77 44Z" stroke="#ecfff3" opacity=".75"/>
      <g transform="matrix(.9 .51 -.9 .51 0 -11)" stroke="#0d6257" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="m-15-14-15 14 15 14m30-28L30 0 15 14M6-22-6 22"/>
      </g>
    </g>
    <g transform="translate(94 97) skewY(29)">
      <rect x="14" y="-16" width="84" height="60" rx="7" fill="#113c37" stroke="#68e1c5"/>
      <rect x="7" y="-8" width="84" height="60" rx="7" fill="#358275" stroke="#89e7ca"/>
      <rect width="84" height="60" rx="7" fill="url(#paper)" stroke="#f4ffc2"/>
      <text x="11" y="26" fontFamily="var(--station-code)" fill="#1e5345" fontSize="19" fontWeight="bold">{label}</text>
      <path d="M13 37h58M13 46h36" stroke="#558353" strokeWidth="3.5" strokeLinecap="round"/>
    </g>
    <g transform="translate(380 128) skewY(-29)">
      <rect x="-4" y="-5" width="71" height="40" rx="9" fill="#176055" stroke="#66dcb9"/>
      <rect width="71" height="40" rx="9" fill="#0e3f39" stroke="#a1f6d5" strokeWidth="1.35"/>
      <text x="15" y="27" fontFamily="var(--station-code)" fontSize="22" fill="#abeed0">{tag}</text>
    </g>
    <g stroke="#dcf895" strokeWidth="1.75" strokeLinecap="round">
      <path d="M196 46h12m-6-6v12M444 255h12m-6-6v12M112 263h7m-3.5-3.5v7M363 75h9m-4.5-4.5v9"/>
    </g>
  </svg>;
}
