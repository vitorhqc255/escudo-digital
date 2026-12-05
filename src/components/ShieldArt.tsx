export function ShieldArt() {
  return <svg className="shield-art" viewBox="0 0 420 280" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="rim" x1="0" y1="0" x2=".85" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#f6fcff"/><stop offset=".38" stopColor="#b4ddff"/><stop offset=".62" stopColor="#91c9ff"/><stop offset="1" stopColor="#5c93ed"/></linearGradient>
      <linearGradient id="face" x2=".8" y2="1"><stop stopColor="#8fc5ff"/><stop offset=".48" stopColor="#579afb"/><stop offset="1" stopColor="#2a66dc"/></linearGradient>
      <linearGradient id="tile" x2="1" y2="1"><stop stopColor="#f2faff"/><stop offset="1" stopColor="#99c4ff"/></linearGradient>
      <filter id="shade" x="-45%" y="-40%" width="200%" height="200%"><feDropShadow dx="2" dy="10" stdDeviation="9" floodColor="#061a71" floodOpacity=".48"/></filter>
      <path id="shield" d="M213 40c25 16 52 23 81 25v61c0 41-28 78-81 105-51-25-80-58-80-103V67c28-3 56-12 80-27Z"/>
    </defs>
    <g fill="none" stroke="#a6c5ff"><circle cx="210" cy="139" r="113" opacity=".17"/><circle cx="210" cy="139" r="139" strokeDasharray="3 7" opacity=".32"/><ellipse cx="213" cy="144" rx="190" ry="70" transform="rotate(-24 213 144)" opacity=".22"/></g>
    <g transform="rotate(9 213 136)" filter="url(#shade)">
      <use href="#shield" transform="translate(7 4)" fill="#346acc" stroke="#5299ef" strokeWidth="2"/>
      <use href="#shield" fill="url(#rim)" stroke="#dbf1ff" strokeWidth="2"/>
      <path d="M213 55c22 13 46 20 66 22v49c0 35-22 65-66 90-41-21-65-50-65-88V78c23-4 46-11 65-23Z" fill="url(#face)" stroke="#85b6fc" strokeWidth="2"/>
      <path d="M213 57v156c41-24 63-54 64-88V79c-22-2-43-10-64-22Z" fill="#2a6ceb" opacity=".37"/>
      <path d="m181 136 21 20 42-49" fill="none" stroke="#2964ca" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="m179 131 22 21 42-49" fill="none" stroke="#f4fcff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <g transform="translate(306 42) rotate(12 25 25)" filter="url(#shade)"><rect width="52" height="50" rx="14" fill="url(#tile)"/><path d="M13 14h26v19H24l-7 5v-5h-4Z" fill="none" stroke="#2859bc" strokeWidth="2.8" strokeLinejoin="round"/><path d="M19 21h14m-14 5h9" stroke="#2859bc" strokeWidth="2.4" strokeLinecap="round"/></g>
    <g transform="translate(65 166) rotate(-13 27 27)" filter="url(#shade)"><rect width="54" height="54" rx="15" fill="url(#tile)"/><rect x="15" y="24" width="24" height="18" rx="4" fill="#356acc"/><path d="M20 24v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#356acc" strokeWidth="3.5"/><circle cx="27" cy="32" r="2.3" fill="#fff"/></g>
    <g fill="#d4eaff"><path d="m115 46 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm205 136 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/><circle cx="73" cy="99" r="2.8"/><circle cx="299" cy="224" r="2.6"/></g>
  </svg>
}
