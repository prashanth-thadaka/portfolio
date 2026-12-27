// Isometric server stack. The planes share the same perspective and bevel.
export function hostingScene(){
  const face='M146 146Q128 137 146 127L298 47Q322 34 346 47L498 127Q516 137 498 146L346 227Q322 240 298 227Z'
  const edge='M137 136V176Q137 184 149 191L298 271Q322 284 346 271L495 191Q507 184 507 176V136L322 221Z'
  const vents=Array.from({length:14},(_,i)=>`<rect x="${i*7}" width="3.5" height="17" rx="1.75"/>`).join('')
  const layer=(y,top=false)=>`<g transform="translate(0 ${y})">
    <path d="${edge}" fill="url(#vh-${top?'metal':'case'})"/>
    <path d="${face}" stroke="url(#vh-rim)" stroke-width="2" fill="url(#vh-${top?'porcelain':'lid'})"/>
    <path d="M152 184 300 263Q322 275 344 263L493 184" fill="none" stroke="#fff" stroke-opacity=".24"/>
    <g transform="matrix(1 .53 0 1 158 169)">
      <rect width="93" height="10" rx="5" fill="${top?'#798eb7':'#002679'}"/>
      <rect x="2" y="2" width="66" height="6" rx="3" fill="url(#vh-light)"/>
      <circle cx="121" cy="5" r="5" fill="#36e2b9"/><circle cx="136" cy="5" r="5" fill="${top?'#5271ae':'#85ceff'}"/>
    </g>
    <g transform="matrix(1 -.53 0 1 375 218)" fill="${top?'#849ece':'#001c73'}">${vents}</g>
  </g>`
  return `<div class="cloudArt" aria-hidden="true"><svg viewBox="0 0 640 470" fill="none">
    <defs>
      <linearGradient id="vh-case"><stop stop-color="#2672ff"/><stop offset=".44" stop-color="#1244dd"/><stop offset=".5" stop-color="#113fc2"/><stop offset=".56" stop-color="#062c9f"/><stop offset="1" stop-color="#124bed"/></linearGradient>
      <linearGradient id="vh-lid" x2=".35" y2="1"><stop stop-color="#0b3fc0"/><stop offset=".64" stop-color="#397bff"/><stop offset="1" stop-color="#7bcfff"/></linearGradient>
      <linearGradient id="vh-metal"><stop stop-color="#cfddfc"/><stop offset=".44" stop-color="#faffff"/><stop offset=".54" stop-color="#abc4f4"/><stop offset="1" stop-color="#dce9ff"/></linearGradient>
      <linearGradient id="vh-porcelain" x2=".75" y2="1"><stop stop-color="#fff"/><stop offset=".56" stop-color="#f8fbff"/><stop offset=".84" stop-color="#d5e6ff"/><stop offset="1" stop-color="#fff"/></linearGradient>
      <linearGradient id="vh-rim"><stop stop-color="#93d6ff"/><stop offset=".42" stop-color="#fff"/><stop offset="1" stop-color="#b6dcff"/></linearGradient>
      <linearGradient id="vh-light"><stop stop-color="#00caff"/><stop offset="1" stop-color="#baffff"/></linearGradient>
      <radialGradient id="vh-base"><stop stop-color="#1853d6" stop-opacity=".44"/><stop offset="1" stop-color="#2867ff" stop-opacity="0"/></radialGradient>
      <path id="vh-circuit" d="M4 302 142 230M120 455 262 380M457 144 618 59M459 350 610 430M54 98 179 165M450 98 539 145Q556 155 543 162L500 185"/>
    </defs>
    <ellipse cx="329" cy="336" rx="302" ry="129" fill="url(#vh-base)"/>
    <use href="#vh-circuit" stroke="#8faef4" stroke-width="1.3"/>
    <use href="#vh-circuit" class="pulseLine" stroke="#2668ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="22 158"/>
    <path d="${face}" transform="translate(-65 129) scale(1.2)" fill="#fff" fill-opacity=".23" stroke="#fff" stroke-width="2"/>
    <path d="${face}" transform="translate(-32 142) scale(1.1)" stroke="#689eff"/>
    ${layer(126)}${layer(63)}${layer(0,true)}
    <image href="assets/mark.svg" width="162" height="151" transform="matrix(1 .46 -.95 .5 316 63)"/>
    <g transform="translate(442 248)">
      <rect width="171" height="110" rx="18" fill="white" stroke="#e3ecff"/>
      <text x="19" y="30" fill="#142951" font-family="DM Sans,sans-serif" font-size="15" font-weight="600">Site traffic</text>
      <path d="M18 87 40 72 58 76 83 53 103 63 124 46 150 35V95H18Z" fill="#edf4ff"/>
      <path d="M18 87 40 72 58 76 83 53 103 63 124 46 150 35" stroke="#245bfa" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="150" cy="35" r="6" fill="#245bfa" stroke="#fff" stroke-width="2"/>
    </g>
  </svg>
  <span class="securityChip">[i:ShieldCheck] SSL secured</span>
  <span class="siteChip"><i></i> Website online</span></div>`
}
