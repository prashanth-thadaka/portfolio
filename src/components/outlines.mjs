// All drawings share a 600 × 420 drafting grid. Routes and checks are the only moving parts.
const g = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const rect = (x, y, w, h, r = 10, c = 'paper') =>
  `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
const path = (d, c = '') => `<path d="${d}" class="${c}"/>`
const dot = (x, y, r = 4, c = 'point') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const label = (x, y, size, t) => `<text transform="translate(${x} ${y})" font-size="${Math.round(size * 8.5) / 10}">${t}</text>`
const stamp = (key, x, y, w) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 24 24">[i:${key}]</svg>`
const icon = (key, x, y, w = 96) =>
  rect(x + 5, y + 6, w, w, 18, 'back') +
  rect(x, y, w, w, 18) +
  stamp(key, x + w * 0.21, y + w * 0.21, w * 0.58)
const signal = (d) => path(d, 'track') + `<path d="${d}" pathLength="100" class="transit"/>`
const globe = (x, y, s) =>
  g(
    x,
    y,
    s,
    dot(0, 0, 90, 'paper') +
      `<ellipse rx="45" ry="90"/><ellipse rx="89" ry="38"/>` +
      path('M0 -90V90M-90 0H90M-69 -57Q0 -24 69 -57M-69 57Q0 24 69 57') +
      dot(39, -34, 7, 'beacon') +
      dot(-44, 33, 6, 'beacon'),
  )
const disk = (y, i) =>
  g(
    0,
    y,
    1,
    path('M0 6Q0 0 7 0L46 -23H192L158 0V54H7Q0 54 0 47Z', 'paper') +
      path('M158 0L192 -23Q198 -23 198 -15V25Q198 31 191 35L158 54Z', 'back') +
      rect(0, 0, 158, 54, 9) +
      dot(18, 27, 4, 'beacon') +
      dot(32, 27, 4, 'paper') +
      path('M66 23H139M66 31H139') +
      repeat(5, (j) => path('M' + (166 + j * 6) + ' ' + (15 - j * 3.5) + 'v13', 'fine')),
  )
const server = (x, y, s, n = 3) =>
  g(
    x,
    y,
    s,
    repeat(n, (i) => disk((n - 1 - i) * 63, i)),
  )
const browser = (inner) =>
  rect(9, 8, 370, 244, 15, 'back') +
  rect(0, 0, 370, 244, 15) +
  path('M0 34H370') +
  repeat(3, (i) => dot(18 + i * 13, 17, 3, i ? 'paper' : 'point')) +
  path('M304 17h46') +
  inner
const cursor =
  path('M0 0L22 74L34 49L59 74L74 59L48 34L74 21Z', 'back') +
  path('M-6 -6L16 68L28 43L53 68L68 53L42 28L68 15Z', 'paper')
const page = browser(
  path('M23 61H57M222 61h30m11 0h30m11 0h38M24 110h115m-115 17h86', 'bold') +
    path('M24 147h115m-115 8h91', 'fine') +
    rect(24, 177, 79, 23, 11, 'back') +
    path('M40 188h46m-5 -5l5 5l-5 5') +
    rect(170, 85, 174, 130, 4, 'skyline') +
    dot(297, 121, 15, 'paper') +
    path(
      'M171 199L234 121L302 214M261 158L276 144L343 209M212 149L229 142L239 151L247 139M170 215L212 179L254 215M288 214L316 183L344 214',
    ) +
    [
      [170, 85],
      [344, 85],
      [170, 215],
      [344, 215],
    ]
      .map(([x, y]) => rect(x - 4, y - 4, 8, 8, 1))
      .join(''),
)
const cloud =
  path('M21 68a21 21 0 1 1 2 -42a32 32 0 0 1 62 0a21 21 0 1 1 2 42Z', 'paper') +
  path('M35 27q5 -14 20 -14', 'fine')
const bill =
  rect(9, 9, 250, 296, 18, 'back') +
  rect(0, 0, 250, 296, 18) +
  label(24, 49, 23, 'Quotation') +
  path('M26 69H224M26 96h83m72 0h43M26 118h65m90 0h43M26 147h198', 'fine') +
  label(24, 227, 76, '30%') +
  label(28, 263, 16, 'Your commission')
const chart = browser(
  repeat(5, (i) => rect(36 + i * 64, 179 - i * 23, 36, 38 + i * 23, 4, i % 2 ? 'paper' : 'back')) +
    path('M30 135L100 99L160 113L232 75L295 60m-18 -10l18 10l-10 17', 'bold') +
    dot(100, 99) +
    dot(160, 113) +
    dot(232, 75),
)
const panel = browser(
  ['Mail', 'FolderOpen', 'Database', 'History']
    .map(
      (k, i) =>
        `<g class="module m${i}">${rect(24 + 84 * i, 78, 68, 68, 9)}${stamp(k, 37 + 84 * i, 91, 42)}${path('M' + (27 + 84 * i) + ' 167h60m-60 12h37', 'fine')}</g>`,
    )
    .join('') + path('M25 207H344', 'fine'),
)
const make = (key) => {
  switch (key) {
    case 'home':
      return (
        signal('M85 246V108Q85 45 151 45H485V110M550 140V280M470 359H121Q85 359 85 324') +
        g(122, 79, 1, page) +
        g(442, 8, 1.18, cloud) +
        globe(80, 251, 0.74) +
        server(363, 287, 1.04, 2) +
        g(295, 241, 0.85, cursor) +
        path('M275 245h-13m19 -12l-10 -10m22 6v-14', 'bold')
      )
    case 'partners':
      return (
        signal('M75 196V97Q75 67 111 67H505V331H96V252') +
        g(166, 55, 1.03, bill) +
        icon('UsersRound', 29, 145, 118) +
        icon('IndianRupee', 427, 217, 120) +
        icon('CircleCheck', 450, 31, 84)
      )
    case 'domains':
      return (
        signal('M94 227V75H509V314H99V241') +
        globe(301, 190, 1.65) +
        rect(79, 268, 437, 90, 45, 'back') +
        rect(75, 261, 437, 90, 45) +
        label(110, 319, 37, 'www.') +
        path('M205 319h100', 'fine') +
        label(311, 319, 37, '.com') +
        stamp('Search', 434, 281, 50) +
        icon('LockKeyhole', 423, 53, 84)
      )
    case 'host':
    case 'vps':
      return (
        signal('M111 98H475V334H110Z') +
        server(159, 126, 1.35) +
        g(385, 24, 1.43, cloud) +
        icon(key === 'host' ? 'ShieldCheck' : 'Cpu', 48, 210, 112) +
        icon(key === 'host' ? 'Gauge' : 'Terminal', 416, 270, 92)
      )
    case 'web':
      return (
        signal('M57 142V32H432Q526 32 526 127V235') +
        g(68, 54, 1.17, page) +
        g(322, 228, 1, cursor) +
        icon('PenTool', 435, 261, 102)
      )
    case 'cpanel':
    case 'console':
      return signal('M37 206V55H506V369H125V310') + g(71, 72, 1.17, panel) + icon('Settings2', 427, 295, 91)
    case 'migrate':
      return (
        signal('M128 216V87H474V211M92 303V364H496V306') +
        server(22, 205, 1.01, 2) +
        server(372, 205, 1.01, 2) +
        icon('ArrowRightLeft', 246, 178, 93) +
        g(245, 23, 1, cloud)
      )
    case 'growth':
    case 'cases':
      return (
        signal('M41 121V40H553V280') +
        g(60, 66, 1.16, chart) +
        icon(key === 'growth' ? 'Search' : 'ChartColumn', 429, 251, 106)
      )
    case 'software':
      return (
        g(
          70,
          75,
          1.17,
          browser(
            rect(22, 62, 91, 160, 6, 'back') +
              path('M37 85h58m-58 21h35m-35 21h52m-52 21h40') +
              stamp('CodeXml', 139, 90, 85) +
              rect(130, 185, 106, 16, 6) +
              rect(256, 62, 92, 76, 5) +
              rect(256, 149, 92, 73, 5),
          ),
        ) +
        signal('M174 42H548V295') +
        icon('Database', 421, 232, 115)
      )
    case 'industries':
      return (
        signal('M97 261V95H496V215') +
        rect(184, 51, 201, 293) +
        repeat(4, (i) => repeat(3, (j) => rect(210 + j * 52, 78 + i * 50, 29, 27, 2, 'back'))) +
        rect(249, 291, 67, 53, 3) +
        icon('Store', 45, 202, 146) +
        icon('Factory', 373, 157, 177) +
        path('M36 348H559')
      )
    case 'edu':
    case 'blog':
      return (
        signal('M62 246V60H529V287') +
        path('M300 148Q210 94 75 138V325Q210 281 300 343Q395 281 525 325V138Q395 94 300 148Z', 'back') +
        path('M300 133Q210 73 86 119V303Q210 265 300 327Q395 265 514 303V119Q395 73 300 133V327', 'paper') +
        stamp(key === 'edu' ? 'GraduationCap' : 'Newspaper', 114, 139, 147) +
        repeat(5, (i) => path('M338 ' + (160 + i * 23) + 'q54 -25 128 -13', 'fine')) +
        icon('Bookmark', 428, 36, 80)
      )
    case 'careers':
      return (
        signal('M61 191V69H505V268') +
        rect(143, 44, 272, 326) +
        stamp('UserRound', 170, 64, 73) +
        path('M261 94h116m-116 18h76M177 167H382M177 192H330M177 237H376M177 259H280M177 301H310') +
        icon('BriefcaseBusiness', 348, 202, 169)
      )
    case 'email':
      return (
        signal('M87 150V63H483V346H83V211') +
        rect(110, 96, 363, 236, 18) +
        path('M116 103L269 231Q292 249 314 231L467 103M117 322L239 207M466 322L345 207') +
        icon('ShieldCheck', 389, 232, 123) +
        icon('AtSign', 49, 52)
      )
    case 'store':
      return (
        signal('M176 326V377H443V278') +
        g(35, 68, 1.12, page) +
        rect(387, 103, 161, 269, 22) +
        path('M442 122h46M445 351h43') +
        stamp('ShoppingBag', 418, 144, 96) +
        rect(409, 271, 118, 41, 10, 'back') +
        stamp('Check', 454, 275, 31)
      )
    case 'identity':
      return (
        rect(101, 52, 250, 322) +
        stamp('Diamond', 131, 86, 47) +
        path('M202 102h108m-108 13h57M135 163h177m-177 22h177m-177 22h102M135 298h38M135 320h77', 'fine') +
        rect(235, 232, 270, 147) +
        stamp('Diamond', 260, 275, 51) +
        path('M337 280h135m-135 18h86m-86 18h106')
      )
    case 'print':
      return (
        rect(128, 27, 308, 352) +
        rect(157, 48, 308, 352) +
        rect(179, 72, 261, 166, 4, 'skyline') +
        path('M182 222L254 114L354 237M315 189L342 159L438 238M180 270h174M180 284h143', 'bold') +
        path('M180 319h102m-102 12h102m-102 12h55m78 -24h123m-123 12h123m-123 12h78', 'fine') +
        dot(389, 116, 21, 'paper')
      )
    case 'branding':
      return (
        signal('M67 210V41H543V277') +
        g(
          95,
          69,
          1.05,
          browser(
            path('M54 190Q185 -57 315 190M71 75H300') +
              rect(66, 70, 10, 10, 1) +
              rect(295, 70, 10, 10, 1) +
              dot(185, 75, 6) +
              dot(54, 190, 6) +
              dot(315, 190, 6),
          ),
        ) +
        icon('PenTool', 247, 194, 113) +
        icon('Palette', 425, 247)
      )
    default: {
      const [first, main, last] = {
        ai: ['Mail', 'Workflow', 'UserRoundCheck'],
        software: ['Database', 'PanelsTopLeft', 'CodeXml'],
        industries: ['Store', 'Building2', 'Factory'],
        brands: ['GraduationCap', 'Shapes', 'HeartHandshake'],
        edu: ['BookOpen', 'GraduationCap', 'CalendarDays'],
        impact: ['UsersRound', 'HeartHandshake', 'Megaphone'],
        about: ['CodeXml', 'UsersRound', 'Globe'],
        careers: ['FolderOpen', 'BriefcaseBusiness', 'Send'],
        blog: ['BookOpen', 'Newspaper', 'Bookmark'],
        faq: ['Search', 'MessagesSquare', 'CircleHelp'],
        lost: ['Search', 'Map', 'House'],
      }[key] || ['Globe', 'PanelsTopLeft', 'Server']
      return (
        signal('M90 178V83H307V338H510V160M93 192V339H190M510 181V83H406') +
        icon(first, 31, 137, 114) +
        icon(main, 182, 89, 233) +
        icon(last, 451, 187, 114) +
        dot(190, 339, 5) +
        dot(406, 83, 5)
      )
    }
  }
}
export function drawing(key) {
  return `<svg class="vhArt blueprint" viewBox="0 0 600 420" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><g class="guideLines">${path('M53 50H560M25 372H562M135 14V393M493 31V398')}${[
    [54, 50],
    [135, 372],
    [493, 50],
    [562, 372],
    [35, 139],
    [345, 27],
    [225, 395],
    [557, 200],
  ]
    .map(([x, y]) => path('M' + x + ' ' + y + 'm-5 0h10m-5 -5v10', 'cross'))
    .join('')}</g>${make(key)}</svg>`
}
