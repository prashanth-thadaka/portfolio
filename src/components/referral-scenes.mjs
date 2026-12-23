// Geometric product illustrations sized to Studio's hero grid.
const rect = (x, y, w, h, r = 12, fill = '#fff') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const txt = (x, y, s, n = 17, c = '#122557', weight = 700) =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${Math.round(n * 8.5) / 10}" font-weight="${weight}">${s}</text>`
const tile = (content, cls = '') => `<g class="${cls}" filter="url(#lift)">${content}</g>`
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const blue = 'url(#blueGlass)'
const tick = (x, y) =>
  `<g transform="translate(${x} ${y})">${circle(0, 0, 15, '#d5f9ef')}<path class="inkTick" d="m-7 0 5 5 9-10" fill="none" stroke="#009d79" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`
const avatar = (x, y) =>
  `<g transform="translate(${x} ${y})">${circle(0, 0, 23, '#e3edff')}${circle(0, -6, 6, '#3368ee')}<path d="M-12 11a12 11 0 0 1 24 0" fill="#3368ee"/></g>`
const chrome = (x, y, w) =>
  [0, 1, 2].map((i) => circle(x + i * 13, y, 4, ['#5b8eff', '#9ab8f9', '#cfdef8'][i])).join('') +
  rect(x + 68, y - 6, w - 125, 12, 6, '#e9f0fe')
function scene(title, body) {
  return `<svg class="vhArt" viewBox="0 0 660 484" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="blueGlass" x1=".1" y1="0" x2=".83" y2="1"><stop stop-color="#479bff"/><stop offset=".5" stop-color="#215ef5"/><stop offset="1" stop-color="#1535b8"/></linearGradient>
 <linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#c7dbff"/></linearGradient>
 <linearGradient id="glassChart" x2="0" y2="1"><stop stop-color="#40c4ff" stop-opacity=".62"/><stop offset="1" stop-color="#5e80ff" stop-opacity="0"/></linearGradient>
 <filter id="lift" x="-50%" y="-50%" width="200%" height="230%"><feDropShadow dx="0" dy="15" stdDeviation="14" flood-color="#1243af" flood-opacity=".17"/><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#123694" flood-opacity=".07"/></filter>
 </defs>${circle(340, 237, 216, '#b5d5ff61')}
 <g fill="none" stroke="#729cee" stroke-width="1.4"><ellipse cx="330" cy="239" rx="315" ry="154" transform="rotate(-23 330 239)" stroke-dasharray="5 7" class="routeDash"/><ellipse cx="340" cy="239" rx="240" ry="218" opacity=".48"/></g>${body}</svg>`
}
export const cpanelScene = (panels) =>
  scene(
    'A cPanel workspace showing eight common website tools',
    `
 ${tile(rect(66, 68, 525, 340, 22) + chrome(90, 92, 480) + rect(84, 118, 489, 271, 14, '#f2f7ff') + rect(84, 118, 102, 271, 14, blue) + txt(100, 157, 'cPanel', 20, 'white') + txt(208, 155, 'Website tools', 20))}
 ${[0, 1, 2, 3, 4].map((i) => rect(102, 188 + 32 * i, 63, 7, 4, '#d3e9ff')).join('')}
 ${panels
   .map(
     (
       [icon, t],
       i,
     ) => `<g class="cpItem cp${i}" transform="translate(${203 + (i % 2) * 179} ${170 + Math.floor(i / 2) * 47})">
 ${rect(0, 0, 168, 40, 9)}
 <svg x="12" y="10" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1851bd" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="#i-${icon}"/></svg>
 ${txt(42, 26, t, 16)}</g>`,
   )
   .join('')}
 ${tile(rect(362, 371, 262, 54, 17) + tick(390, 398) + txt(418, 404, 'SSL certificate active', 16), 'vhFloat')}`,
  )
