// Shared brand motif for referral and account pages.
export function currents(page) {
  const lines = Array.from(
    { length: 24 },
    (_, i) =>
      `<path d="M-60 ${210 + i * 10} C210 ${415 + i * 7} 332 ${660 - i * 11} 649 ${322 + i * 7} S1090 ${50 + i * 16} 1270 ${20 + i * 14}"/>`,
  )
  return `<svg class="vx-scene currents" data-scene="${page}" aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1"><g>${lines.join('')}</g></svg>`
}

export function passArt() {
  return `<svg class="passArt" viewBox="0 0 380 206" width="380" height="206" fill="none" aria-hidden="true">
 <defs>
 <linearGradient id="passFront" x1=".2" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#c2e5ff"/></linearGradient>
 <linearGradient id="passEdge" x2="1" y2=".2"><stop stop-color="#77ffe5"/><stop offset="1" stop-color="#5495ff"/></linearGradient>
 <linearGradient id="passDot" x2=".7" y2=".9"><stop stop-color="#5da7ff"/><stop offset="1" stop-color="#1442ce"/></linearGradient></defs>
 <g transform="translate(91 26) rotate(9 110 68)">
 <rect width="218" height="136" rx="16" fill="url(#passEdge)" stroke="#c2faff"/>
 <path d="M0 31H218" stroke="#123584" stroke-width="19" opacity=".35"/></g>
 <g transform="translate(66 39) rotate(-8 110 68)">
 <rect y="5" width="222" height="136" rx="16" fill="#8cb8e8"/>
 <rect width="222" height="136" rx="16" fill="url(#passFront)" stroke="white"/>
 <path d="M20 20h8l7 13 7-13h8L39 41h-8Z" fill="url(#passDot)"/>
 <rect x="145" y="24" width="54" height="7" rx="3.5" fill="#accdf5"/>
 <circle cx="51" cy="85" r="27" fill="#c6ddff"/>
 <circle cx="51" cy="78" r="9" fill="url(#passDot)"/>
 <path d="M33 100c3-16 33-16 36 0q-18 21-36 0" fill="url(#passDot)"/>
 <path d="M98 76h76" stroke="#316ad2" stroke-width="8" stroke-linecap="round"/>
 <path d="M98 94h45" stroke="#a1bde6" stroke-width="7" stroke-linecap="round"/>
 </g>
 <g class="passCheck">
 <circle cx="282" cy="147" r="29" fill="#e6fff9"/><circle cx="282" cy="147" r="24" fill="#079976"/>
 <path d="M271 147l8 8 15-17" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
 </g></svg>`
}
