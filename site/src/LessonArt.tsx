// Miniaturas decorativas, sem texto ou dependência de imagens externas.
export default function LessonArt({index}: {index: number}) {
  return <svg aria-hidden="true" className="lesson-art" viewBox="0 0 84 80" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {index === 0 ? <g transform="rotate(-9 42 40)">
      <rect x="9" y="18" width="64" height="50" rx="10" fill="#4931a9"/>
      <rect x="12" y="14" width="64" height="50" rx="10" fill="#9583ff"/>
      <rect x="16" y="26" width="56" height="34" rx="6" fill="#453095"/>
      <path fill="#6144c6" d="M22 26h36L29 60h-7q-6 0-6-6V32q0-6 6-6"/>
      <g fill="#f5f3ff"><circle cx="22" cy="20" r="2"/><circle cx="29" cy="20" r="2"/><circle cx="36" cy="20" r="2"/></g>
      <path d="m28 36 9 7-9 7m15 0h12" stroke="white" strokeWidth="4"/>
    </g> : index === 1 ? <>
      <path fill="#b64b31" d="M35 27h25q14 0 14 14v10q0 8-8 11v9L54 63H35Q22 63 22 50V40q0-13 13-13"/>
      <path fill="#f48045" d="M39 23h24q14 0 14 14v10q0 9-8 12v10L56 60H39q-14 0-14-13V36q0-13 14-13"/>
      <g transform="rotate(-8 32 34)">
        <path fill="#e56a32" d="M21 15h25q15 0 15 15v12q0 15-15 15H28L14 66V55Q6 51 6 42V30q0-15 15-15"/>
        <path fill="#ffb669" d="M24 10h25q15 0 15 15v12q0 15-15 15H31L17 61V50Q9 46 9 37V25q0-15 15-15"/>
        {[23,36,49].map(x=><circle key={x} cx={x} cy="31" r="3.8" fill="#fff9e5"/>)}
      </g>
    </> : <>
      {['#186768','#239e97','#62d5bc'].map((color,i)=><g key={i} transform={`translate(0 ${28-i*14})`}>
        <path d="M8 24h68v8q0 3-4 5L46 49q-4 2-8 0L12 37q-4-2-4-5Z" fill={color}/>
        <path fill={['#2d918e','#43beb0','#92ebd2'][i]} d="M12 20 38 8q4-2 8 0l26 12q8 4 0 8L46 40q-4 2-8 0L12 28q-8-4 0-8"/>
      </g>)}
      <path d="m30 24 11 5 15-7" stroke="#157d76" strokeWidth="4"/>
    </>}
  </svg>;
}
