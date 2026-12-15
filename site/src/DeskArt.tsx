import desk from './images/desk.webp';

export default function DeskArt() {
  return <div className="desk-art" aria-hidden="true">
    <svg viewBox="0 0 570 437" fill="currentColor">
      <path d="M70 311C43 256 77 192 132 168C205 135 205 36 330 36C458 36 522 140 507 223C496 283 552 325 477 368C414 406 281 400 202 390C131 381 94 361 70 311Z" />
      <defs><radialGradient id="desk-shadow">
        <stop stopColor="#134636" stopOpacity=".32"/><stop offset="1" stopColor="#134636" stopOpacity="0"/>
      </radialGradient></defs>
      <ellipse cx="270" cy="332" rx="267" ry="75" transform="rotate(7 270 332)" fill="url(#desk-shadow)" />
      <path fill="#ffac39" d="M135 32q5 29 26 30q-21 4-26 31q-4-27-25-31q20-2 25-30Z"/>
      <path fill="#12b589" d="M503 129q3 22 20 24q-17 3-20 24q-4-21-19-24q15-2 19-24Z"/>
      <path fill="#f5a639" d="M522 111q2 11 11 13q-9 2-11 13q-2-11-11-13q9-2 11-13Z"/>
      <path stroke="#19b28c" strokeWidth="6" strokeLinecap="round" fill="none" d="m43 191-20-8m28-6-11-16"/>
    </svg>
    <img src={desk} alt="" width="1140" height="874" fetchPriority="high" />
  </div>;
}
