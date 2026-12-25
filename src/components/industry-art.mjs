// The five mini sites use an original illustration inside the same browser frame.
const windows = (x,y,cols,rows,dx=34,dy=40) =>
  Array.from({length:cols*rows},(_,i)=>`<g transform="translate(${x+i%cols*dx} ${y+Math.floor(i/cols)*dy})">
   <rect width="21" height="27" rx="2" fill="url(#landGlass)"/><path d="M10 0v27M0 10h21" stroke="white" stroke-opacity=".65" stroke-width="2"/>
   <rect x="-3" y="27" width="27" height="3" fill="#adc1e3"/></g>`).join('')
const tree = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="-42" rx="18" ry="39" fill="#228e8c"/><ellipse cx="-6" cy="-49" rx="14" ry="30" fill="#55c6a1"/><path d="M0 0v-56m0 33-10-13m10 2 10-13" fill="none" stroke="#235577" stroke-width="3" stroke-linecap="round"/></g>`
const school = `<path fill="#fff4da" d="M94 122h292v115H94z"/><path fill="#ef7854" d="M78 130h324l-27-34H108z"/>
<path fill="#963e48" opacity=".45" d="M94 130h292v7H94z"/>
${windows(111,146,2,2)}${windows(313,146,2,2)}
<path fill="#ffc86e" d="M181 238V110l59-43 59 43v128z"/>
<path d="M172 115l68-52 68 52" stroke="#dc6549" stroke-width="13" stroke-linejoin="round" fill="none"/>
<path d="M240 61V16" stroke="#364d87" stroke-width="4"/><path fill="#f46752" d="M242 17q17-6 39 4l-9 10 9 9q-24-9-39-3z"/>
<circle cx="240" cy="120" r="23" fill="white" stroke="#e29941" stroke-width="5"/><path d="M240 105v15l10 6" stroke="#173679" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="M213 232v-44a27 27 0 0 1 54 0v44Z" fill="url(#landGlass)"/><path d="M240 163v68m-26-42h52" stroke="white" stroke-width="3"/>
<path d="M197 239v-10h86v10z" fill="#8fa7cd"/>${tree(87,239,1.2)}${tree(391,239,1.38)}${tree(417,240,.8)}`
const clinic = `<rect x="83" y="96" width="314" height="142" rx="10" fill="#fafcff"/>
<path d="M83 112h314v13H83zm0 56h314v10H83z" fill="#c3d9ed"/>
${windows(100,133,3,2,30,50)}${windows(298,133,3,2,30,50)}
<rect x="180" y="40" width="120" height="198" rx="12" fill="#93bade"/><rect x="177" y="35" width="114" height="202" rx="10" fill="white"/>
<circle cx="234" cy="79" r="29" fill="#d6f7f4"/><path fill="#0a9a9d" d="M227 59h14v13h13v14h-13v13h-14V86h-13V72h13z"/>
<rect x="194" y="118" width="80" height="113" fill="url(#landGlass)"/><path d="M234 118v114m-40-85h80" stroke="white" stroke-width="4"/>
<path fill="#138fa5" d="M163 167h142v13H163z"/><path fill="#b1d5ec" d="M169 180h131v6H169z"/>${tree(89,239,1.25)}${tree(382,240)}${tree(414,240,1.5)}`
const villa = `<path fill="#f8fafc" d="M111 238V64h218v174Z"/><path fill="#c4d5eb" d="M329 64l45 27v147h-45Z"/>
<path fill="#293c5e" d="M93 58h236l58 31v11l-58-26H93z"/><rect x="128" y="80" width="168" height="67" fill="url(#landGlass)"/>
<path d="M166 80v64m44-64v64m44-64v64" stroke="#25446c" stroke-width="5"/>
<path fill="#c47e45" d="M266 76h55v161h-55z"/>${Array.from({length:7},(_,i)=>`<path stroke="#f7bb74" stroke-width="3" d="M${271+i*7} 76v161"/>`).join('')}
<path fill="#fff" d="M85 142h314v95H85z"/><path d="M85 154h314" stroke="#d6e3ee" stroke-width="6"/>
<rect x="99" y="162" width="147" height="75" fill="url(#landGlass)"/><path stroke="#283f5c" stroke-width="4" d="M135 162v75m37-75v75m37-75v75"/>
<path fill="#bf723b" d="M269 162h49v75h-49z"/><path d="M280 185v32" stroke="white" stroke-width="3"/>
<rect x="333" y="162" width="54" height="75" fill="#3c5570"/><path fill="#aedcf2" fill-opacity=".6" stroke="#5778a2" stroke-width="2" d="M108 115h156v26H108z"/>
${tree(72,240,1.6)}${tree(386,241,1.34)}${tree(412,241,.85)}`
const cafe = `<path fill="#ffe0a4" d="M100 82h280v157H100z"/><rect x="98" y="54" width="284" height="40" rx="5" fill="#245955"/>
<path stroke="#ffdf91" stroke-width="4" d="M126 74h85m60 0h85"/><path d="M228 66h19v10q0 8-9 8t-10-8z" fill="white"/><circle cx="248" cy="73" r="5" stroke="white" fill="none" stroke-width="3"/>
<rect x="114" y="129" width="93" height="86" rx="4" fill="url(#landGlass)"/><rect x="275" y="129" width="91" height="86" rx="4" fill="url(#landGlass)"/>
<path fill="#215753" d="M215 237V134h52v103Z"/><rect x="223" y="146" width="36" height="55" rx="2" fill="#8bcbc1"/>
<path stroke="#fff9dc" stroke-width="4" d="M160 139v78m161-78v78M113 177h94m68 0h92"/>
${Array.from({length:10},(_,i)=>`<path d="M${100+i*28} 94h28l${(i-4)*4} 32v5a16 16 0 0 1-32 0v-5z" fill="${i%2?'#fff5d8':'#ed7053'}"/>`).join('')}
<path d="M98 208h82m-41 0v30m155-30h82m-41 0v30" stroke="#764935" stroke-linecap="round" stroke-width="6"/>
${tree(72,239,1.13)}${tree(402,239,1.3)}`
const store = `<circle cx="240" cy="130" r="117" fill="#e0ddff"/><circle cx="240" cy="130" r="94" fill="none" stroke="white" stroke-width="2" stroke-dasharray="6 8"/>
<ellipse cx="245" cy="231" rx="150" ry="12" fill="#6b62b1" opacity=".18"/>
<g transform="rotate(-12 242 140)">
<path d="M118 92q-18 39-13 94l268 2q8-34-54-45l-78-63q-16-13-26 13-32 38-64-3-21-25-33 2" fill="#435bda"/>
<path d="M118 94q8-22 27-6 40 59 83 1l47 42-59 45H106z" fill="#a0c6ff"/>
<path d="M111 122q53-11 78 54h-85Z" fill="#2645aa"/><path d="m184 176 66-65 34 26-45 39z" fill="#f5faff"/>
<path d="M265 118q51 24 87 37 22 8 21 30H241Z" fill="#5975ed"/>
<path d="M104 174q156 16 270 3l4 16q-30 25-135 15l-142-10Z" fill="#fff" stroke="#c5c9ec" stroke-width="3"/>
<path stroke="white" stroke-width="7" stroke-linecap="round" d="m234 88-16 13m33 0-16 14m33-1-16 14m33-1-16 14"/>
<path stroke="#e89731" stroke-width="8" d="M111 106q20-14 40 10" fill="none"/></g>
<path fill="#ff9d64" d="m353 63 5-13 6 13 13 6-13 6-6 14-5-14-13-6zM110 77l4-9 4 9 8 4-8 4-4 8-4-8-8-4z"/>`

export function sectorArt(key) {
  const artwork={schools:school,healthcare:clinic,realestate:villa,restaurants:cafe,ecommerce:store,colleges:school,coaching:school,clinics:clinic,localbusiness:store,hotels:villa,consultants:school}[key]
  return `<svg class="vx-scene" data-scene="${key}" viewBox="0 0 480 260" aria-hidden="true">
  <defs><linearGradient id="landGlass" x2=".55" y2="1"><stop stop-color="#264f85"/><stop offset="1" stop-color="#7fc9ee"/></linearGradient></defs>
  ${key==='ecommerce'?'':`<circle cx="383" cy="56" r="30" fill="#ffdb87"/><path d="M-20 198Q70 92 233 190Q370 95 500 149V260H-20" fill="#acdcd8"/>
    <path fill="#79c3ae" d="M-10 196Q80 170 206 211Q401 144 490 201v59H-10Z"/>
    <g class="landCloud" fill="white"><path d="M23 74q4-15 18-13 8-31 38-7 22-6 27 20Z"/><path d="M293 39q4-10 16-10 7-24 28-6 18-2 21 16Z"/></g>
    <path d="M0 236h480v24H0Z" fill="#bcdcdf"/>`}
  <g class="landDrawing">${artwork}</g></svg>`
}
