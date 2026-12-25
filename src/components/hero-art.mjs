// Every illustration shares a single, private SVG coordinate system per document.
const navy = '#102852',
  blue = '#184eca',
  mint = '#037869',
  paper = '#fff',
  sky = '#e9f1ff'
const edge = 'url(#vx-edge)',
  ink = 'url(#vx-ink)',
  mist = 'url(#vx-mist)'
const series = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const box = (x, y, w, h, r = 16, fill = paper, line = 'none', weight = 1.6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${line}" stroke-width="${weight}"/>`
const dot = (x, y, r, fill = blue, line = 'none', weight = 1.8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${line}" stroke-width="${weight}"/>`
const path = (d, stroke = edge, width = 2, fill = 'none', cls = '') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" pathLength="1" class="${cls}"/>`
const line = (d, c = edge, w = 3) => path(d, c, w, 'none', 'vx-trace')
const label = (x, y, value, size = 18, color = navy, weight = 600) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${Math.min(21, Math.round(size * 8.5) / 10)}" font-weight="${weight}">${value}</text>`
const symbol = (x, y, k, size = 24, color = blue) =>
  `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8"><use href="#i-${k}"/></svg>`
const at = (x, y, inner, extra = '') => `<g transform="translate(${x} ${y}) ${extra}">${inner}</g>`
const raise = (inner, cls = '') => `<g filter="url(#vx-shadow)" class="${cls}">${inner}</g>`
const pop = (inner) => `<g class="vx-reveal">${inner}</g>`
const route = (d) =>
  path(d, '#78a5eb66', 1.6) +
  path(d, edge, 2.5, 'none', 'vx-current') +
  path(d, '#28bdfa', 5, 'none', 'vx-packet')
const check = (x, y) => dot(x, y, 15, '#c6f9e6') + line(`M${x - 7} ${y}l5 5 9-11`, mint, 3.4)
const chip = (x, y, w, k, t, c = blue) =>
  pop(
    raise(
      at(
        x,
        y,
        box(0, 0, w, 60, 17, paper, '#d7e5fb') +
          box(10, 10, 40, 40, 12, c === mint ? '#dcf9ee' : sky) +
          symbol(18, 18, k, 24, c) +
          label(61, 37, t, 18),
      ),
    ),
  )
const chrome = (x, y, w) =>
  series(3, (i) => dot(x + 14 * i, y, 4.5, ['#6095fc', '#96baff', '#c1d6ff'][i])) +
  box(x + 56, y - 6, w - 105, 12, 6, '#e9effc') +
  symbol(x + w - 27, y - 10, 'LockKeyhole', 18, '#7091c5')
const windowCard = (x, y, w, h, inner) =>
  at(x, y, raise(box(0, 0, w, h, 22, paper, '#c9dbff') + chrome(24, 24, w - 40) + inner))
const dotGrid = (x, y) => box(x, y, 128, 96, 0, 'url(#vx-dots)')
const gradient = (name, colors) =>
  `<linearGradient id="vx-${name}" x2=".95" y2=".65">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const paint = `<defs>
${gradient('edge', ['#28c8ed', '#4f8bff', '#7751ed']) + gradient('ink', ['#4ca4ff', '#2458ed', '#1634a4']) + gradient('mist', ['#fff', '#daeaff']) + gradient('sky', ['#edf6ff', '#c9eaff', '#90c3ff'])}
<pattern id="vx-dots" width="16" height="16" patternUnits="userSpaceOnUse">${dot(4, 4, 1.5, '#6291dc77')}</pattern>
<filter id="vx-shadow" x="-45%" y="-55%" width="190%" height="235%"><feDropShadow dx="0" dy="12" stdDeviation="13" flood-color="#092a79" flood-opacity=".15"/><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#24418c" flood-opacity=".09"/></filter></defs>`
const ring = (x, y, r) => dot(x, y, r, 'none', '#79a8ee55', 1.4)
const background = () => ring(354, 226, 194) + ring(354, 226, 216) + dotGrid(52, 54) + dotGrid(505, 283)
function skyline() {
  return `<defs><clipPath id="vx-pane">${box(0, 0, 422, 237, 10)}</clipPath>
  <linearGradient id="vx-light"><stop stop-color="#f4faff"/><stop offset=".35" stop-color="#f1f9ff" stop-opacity=".91"/><stop offset=".75" stop-color="#d5eeff" stop-opacity="0"/></linearGradient></defs>
  <g clip-path="url(#vx-pane)"><image href="assets/glass.webp" x="0" y="0" width="422" height="237" preserveAspectRatio="xMidYMid slice"/>
  ${box(0, 0, 422, 237, 0, 'url(#vx-light)')}
  </g>`
}
function website(key) {
  const home = key === 'home',
    design = key === 'web'
  const preview = windowCard(
    94,
    66,
    454,
    318,
    at(
      16,
      50,
      skyline() +
        label(22, 34, 'FORM  /  SPACE', 13, blue, 700) +
        label(22, 77, 'Architecture', 25, navy, 700) +
        label(22, 105, '&amp; interiors', 25, navy, 700) +
        box(22, 120, 112, 32, 7, navy) +
        label(35, 141, 'View projects', 13, paper, 500),
    ) +
      box(23, 299, 86, 5, 3, '#c1d4ff') +
      box(122, 299, 114, 5, 3, sky),
  )
  const phone = at(
    455,
    148,
    raise(
      box(0, 0, 152, 273, 25, paper, '#7697d6', 2) +
        box(48, 10, 56, 6, 4, navy) +
        `<clipPath id="phone-pane">${box(10, 26, 132, 154, 13)}</clipPath>
        <image href="assets/glass.webp" x="10" y="26" width="132" height="154" clip-path="url(#phone-pane)" preserveAspectRatio="xMidYMid slice"/>` +
        box(18, 35, 116, 24, 7, '#fff') +
        label(27, 52, 'FORM / SPACE', 13) +
        box(19, 198, 85, 7, 4, '#9fbeec') +
        box(19, 214, 110, 7, 4, sky) +
        box(19, 232, 56, 22, 11, ink),
      'vx-reveal',
    ),
  )
  const rack = raise(
    at(
      26,
      286,
      series(
        3,
        (i) =>
          box(0, i * 35, 158, 37, 10, mist, '#8cb2fc') +
          `<g class="vx-led">${dot(19, i * 35 + 18, 4.5, '#0dc699')}</g>` +
          box(34, i * 35 + 15, 49, 6, 3, '#81a7e7') +
          series(5, (j) => box(106 + j * 8, i * 35 + 12, 3, 12, 1.5, blue)),
      ),
    ),
  )
  const chart = raise(
    at(
      433,
      270,
      box(0, 0, 205, 140, 19, paper, '#cee2ff') +
        label(20, 35, 'Site traffic', 17) +
        symbol(162, 15, 'ChartNoAxesCombined') +
        series(3, (i) => path(`M20 ${65 + i * 25}h165`, '#e8efff', 1.5)) +
        path('M20 112Q45 79 67 93T107 77T147 71L185 51V119H20Z', 'none', 0, '#cfe8ff') +
        line('M20 112Q45 79 67 93T107 77T147 71L185 51', edge, 4) +
        pop(dot(185, 51, 6, blue, paper, 2)),
    ),
    'vx-reveal',
  )
  return (
    background() +
    route(
      'M82 254H50Q28 254 28 232V156Q28 131 54 131H95M540 143H606Q631 143 631 168V259M190 352V401Q190 425 214 425H384Q409 425 409 400V354',
    ) +
    preview +
    (home ? chart : phone) +
    (home
      ? rack
      : chip(
          24,
          330,
          design ? 204 : 183,
          design ? 'PenTool' : 'PanelTop',
          design ? 'Responsive' : 'Page layout',
        )) +
    chip(
      385,
      29,
      220,
      home ? 'CircleCheck' : 'Layers',
      home ? 'Website online' : design ? 'Design review' : 'Site preview',
      home ? mint : blue,
    ) +
    (home
      ? pop(at(302, 328, raise(box(0, 0, 71, 71, 20, ink) + symbol(14, 14, 'ShieldCheck', 43, paper))))
      : line('M74 96V49H128M566 301V366H509'))
  )
}
function earth(key) {
  const transfer = key === 'transfer',
    dark = !transfer
  const sphere = at(
    346,
    213,
    `<g transform="rotate(-21)"><circle r="162" fill="${dark ? '#113b85' : '#ebf3ff'}" stroke="${edge}" stroke-width="3"/>
 <g fill="none" stroke="${dark ? '#80c7ff' : '#5797ef'}" stroke-width="1.4" opacity=".73">${[48, 95, 135].map((w) => `<ellipse rx="${w}" ry="162"/>`).join('')}
 ${[-119, -65, 0, 65, 119]
   .map((y) => {
     const a = Math.sqrt(162 ** 2 - y * y)
     return path(`M${-a} ${y}q${a} ${y * 0.39} ${2 * a} 0`, dark ? '#87d8ff' : '#5797ef', 1.6)
   })
   .join('')}</g></g>`,
  )
  return (
    dotGrid(52, 70) +
    ring(346, 213, 191) +
    sphere +
    line('M187 180Q318 -4 482 116M242 320Q390 349 471 161', edge, 4) +
    series(4, (i) => {
      const [x, y] = [
        [187, 180],
        [482, 116],
        [242, 320],
        [471, 161],
      ][i]
      return dot(x, y, 16, '#39d6ff40') + pop(dot(x, y, 7, '#21c9f3', paper, 3))
    }) +
    raise(
      at(
        61,
        195,
        box(0, 0, 472, 83, 42, paper, edge, 2) +
          symbol(26, 24, 'Globe', 34) +
          label(76, 52, 'yourbrand.com', 29) +
          box(401, 11, 60, 60, 30, ink) +
          symbol(415, 25, transfer ? 'ArrowRightLeft' : 'Search', 32, paper),
      ),
    ) +
    (transfer
      ? chip(399, 323, 215, 'ShieldCheck', 'DNS records', mint) +
        chip(44, 76, 190, 'LockKeyhole', 'Domain lock')
      : chip(400, 337, 191, 'Link', 'Connect DNS') +
        raise(at(495, 65, box(0, 0, 93, 55, 16, mist) + label(26, 37, '.in', 27, blue))))
  )
}
function servers(key) {
  const virtual = key === 'vps',
    migrate = key === 'migrate'
  function blade(y, i) {
    return at(
      0,
      y,
      raise(
        path(
          'M170 99V49H509V99Q507 108 493 113L357 168Q342 173 325 168L186 113Q171 108 170 99Z',
          '#7da6f4',
          2,
          i === 1 ? ink : mist,
        ) +
          path(
            'M177 43 323 -12Q339 -18 356 -12L504 43Q518 50 503 57L355 116Q340 122 324 116L178 57Q163 51 177 43Z',
            edge,
            2.6,
            i === 2 ? ink : mist,
          ) +
          path('M340 119v50', '#97bde9', 1.3) +
          series(3, (j) =>
            dot(196 + j * 17, 83 + j * 6, 4.5, j === 0 ? '#27ddb0' : i === 1 ? '#cae5ff' : '#5187dd'),
          ) +
          series(10, (j) => path(`M${391 + 10 * j} ${112 - j * 4}v14`, i === 1 ? '#c8e0ff' : blue, 3)) +
          (i === 2 ? path('M280 48 320 63 375 28 398 37 324 84 257 58Z', 'none', 0, paper) : ''),
        'vx-blade vx-blade' + i,
      ),
    )
  }
  return (
    ring(345, 215, 197) +
    dotGrid(78, 62) +
    dotGrid(459, 306) +
    route(
      'M166 198H75Q46 198 46 222V301Q46 324 73 324H192M487 237H590Q614 237 614 209V117Q614 92 589 92H469M298 340V388Q298 415 324 415H488',
    ) +
    blade(211, 0) +
    blade(139, 1) +
    blade(67, 2) +
    chip(
      36,
      56,
      virtual ? 185 : 164,
      virtual ? 'Settings2' : migrate ? 'ArchiveRestore' : 'Cloud',
      virtual ? 'CPU &amp; RAM' : migrate ? 'Backup' : 'Hosting',
    ) +
    chip(
      437,
      276,
      177,
      virtual ? 'HardDrive' : migrate ? 'ArrowRightLeft' : 'PanelTop',
      virtual ? 'Storage' : migrate ? 'Transfer' : 'cPanel',
    ) +
    pop(
      raise(
        at(48, 253, box(0, 0, 90, 90, 24, mist, edge) + symbol(20, 20, migrate ? 'Files' : 'ShieldCheck', 50)),
      ),
    ) +
    (migrate
      ? chip(311, 365, 194, 'CircleCheck', 'Test &amp; verify', mint)
      : dot(513, 415, 7, '#3ec7fd', paper, 2))
  )
}

function referrals() {
  const steps = [
    ['UserPlus', 'Referral received'],
    ['FileText', 'Quotation shared'],
    ['Wallet', 'Commission'],
  ]
  return (
    dotGrid(24, 84) +
    dotGrid(520, 280) +
    ring(338, 219, 191) +
    route('M122 335C-36 235 86 30 300 47S640 138 613 251Q590 362 380 397') +
    windowCard(
      141,
      53,
      394,
      314,
      box(17, 49, 360, 244, 14, '#f2f7ff') +
        label(42, 86, 'Partner dashboard', 21) +
        line('M64 126V231', edge, 2.7) +
        steps
          .map(([k, n], i) =>
            at(
              64,
              127 + i * 52,
              dot(0, 0, 20, paper, '#bed4ff') +
                symbol(-11, -11, k, 22) +
                label(39, 6, n, 17) +
                (i === 0 ? check(269, 0) : ''),
            ),
          )
          .join(''),
    ) +
    chip(32, 58, 186, 'Handshake', 'New client') +
    raise(
      at(
        40,
        326,
        box(0, 0, 218, 91, 18, paper, '#cfdefb') +
          label(20, 31, 'Example quotation', 16, '#465d80') +
          label(20, 67, '₹50,000', 28, navy, 700),
      ),
    ) +
    line('M260 370H325l-12-12m12 12-12 12', edge, 4) +
    pop(
      raise(
        at(
          341,
          316,
          box(0, 0, 283, 131, 22, ink) +
            label(22, 36, 'Your commission', 18, paper) +
            label(22, 81, '₹15,000', 38, paper, 700) +
            label(22, 109, '30% of quotation', 16, '#ecf6ff') +
            symbol(235, 21, 'BadgeIndianRupee', 34, paper),
        ),
      ),
    ) +
    raise(at(502, 88, dot(29, 26, 36, mist, edge, 2) + symbol(11, 7, 'Users', 36)))
  )
}
function media(key) {
  const [file, k, tag, badge, name] = {
    about: ['collaborate', 'Users', 'One team', 'Workflow', 'Project plan'],
    industries: ['teamwork', 'Building2', 'Business', 'Layers', 'Services'],
    careers: ['teamwork', 'BriefcaseBusiness', 'Your work', 'MessageSquare', 'Introduction'],
    edu: ['eduwebs-1120', 'School', 'Admissions', 'CalendarCheck', 'Campus visit'],
    impact: ['impactwebs-1120', 'Heart', 'Programmes', 'HandHeart', 'Volunteer'],
    brands: ['impactwebs-1120', 'GraduationCap', 'EduWebs', 'Heart', 'ImpactWebs'],
    learning: ['eduwebs-1120', 'BookOpen', 'Courses', 'CalendarDays', 'Book a visit'],
    store: ['shop', 'ShoppingBag', 'Catalogue', 'CreditCard', 'Checkout'],
    commerce: ['shop', 'Boxes', 'Stock check', 'Truck', 'Delivery'],
    branding: ['design', 'PenTool', 'Brand identity', 'Palette', 'Colour system'],
  }[key]
  return (
    dotGrid(52, 80) +
    dotGrid(500, 296) +
    route(
      'M133 273H76Q43 273 43 242V116Q43 78 80 78H265M405 360V392Q405 415 430 415H560Q613 415 613 362V208H497',
    ) +
    at(
      93,
      53,
      raise(
        box(0, 0, 476, 327, 30, paper, '#cedffe') +
          `<clipPath id="vx-photo">${box(10, 10, 456, 307, 22)}</clipPath><image href="assets/${file}.webp" x="10" y="10" width="456" height="307" clip-path="url(#vx-photo)" preserveAspectRatio="xMidYMid slice"/>`,
      ),
    ) +
    line('M110 167V112Q110 71 151 71H292M551 251V328Q551 362 510 362H428', '#ffffffca', 2) +
    chip(22, 293, 210, badge, name, mint) +
    chip(384, 31, 232, k, tag) +
    (key === 'branding'
      ? raise(
          at(
            396,
            312,
            box(0, 0, 212, 74, 18) +
              series(4, (i) => dot(35 + i * 47, 37, 20, ['#152751', '#176bee', '#80daed', '#ffbe88'][i])),
          ),
        )
      : at(488, 283, raise(dot(34, 34, 40, ink, paper, 3) + symbol(14, 14, badge, 40, paper))))
  )
}
function workflow(key) {
  const [icons, names, detail] = {
    ai: [['MessageSquare', 'Bot', 'UserRoundCheck'], ['Enquiry', 'AI draft', 'Review'], 'Human review'],
    purpose: [['Inbox', 'Bot', 'CircleCheck'], ['Request', 'Routing', 'Approval'], 'Approved reply'],
    technology: [['PanelTop', 'CodeXml', 'Database'], ['Front end', 'Application', 'Data'], 'Storage layer'],
    development: [['ClipboardList', 'Workflow', 'Database'], ['Web form', 'Workflow', 'Records'], 'Database'],
    workspace: [['Inbox', 'UserRoundCheck', 'CheckCheck'], ['Incoming', 'Assigned', 'Resolved'], 'Handover'],
    modern: [['Archive', 'GitBranch', 'Rocket'], ['Existing', 'Test copy', 'Release'], 'New version'],
    software: [['Users', 'Blocks', 'ChartColumn'], ['Your team', 'Workspace', 'Reports'], 'Analytics'],
  }[key]
  const dark = ['ai', 'development', 'workspace'].includes(key)
  return (
    ring(335, 220, 195) +
    dotGrid(480, 48) +
    dotGrid(20, 276) +
    route('M108 201V94Q108 74 130 74H289Q332 74 332 118V330Q332 378 380 378H530Q563 378 563 345V228') +
    series(3, (i) =>
      at(
        26 + 214 * i,
        154 + (i === 1 ? -40 : 0),
        raise(
          box(0, 0, 177, 158, 21, i === 1 ? ink : paper, edge, 2) +
            box(55, 23, 67, 67, 20, i === 1 ? '#ffffff25' : sky) +
            symbol(68, 36, icons[i], 41, i === 1 ? paper : blue) +
            '<g text-anchor="middle">' +
            label(88, 126, names[i], 19, i === 1 ? paper : navy) +
            '</g>',
          'vx-blade vx-blade' + i,
        ),
      ),
    ) +
    series(2, (i) => line(`M${206 + i * 214} 217h29m-10-10 10 10-10 10`, dark ? '#58dfff' : edge, 4)) +
    pop(check(540, 378)) +
    dot(108, 74, 7, '#4dadff', paper, 2) +
    chip(363, 33, 218, icons[2], detail, mint)
  )
}
function workspace(key) {
  const [heading, items, stamp, tag] = {
    cpanel: ['cPanel', ['Mailboxes', 'File Manager', 'Databases'], 'ArchiveRestore', 'Backups'],
    email: [
      'Business inbox',
      ['New enquiry', 'Project update', 'Meeting request'],
      'ShieldCheck',
      'Email security',
    ],
    blog: [
      'Insights',
      ['Plan a launch', 'Budget for renewals', 'Design for clarity'],
      'BookOpen',
      'Read a guide',
    ],
    help: ['Help centre', ['Search articles', 'Check your setup', 'Open a ticket'], 'BookOpen', 'Find an answer'],
    status: ['Service updates', ['Hosting', 'Domain services', 'Email and billing'], 'Activity', 'Incident history'],
    maintenance: ['Website care', ['Check the backup', 'Test the update', 'Review changes'], 'ShieldCheck', 'Recovery plan'],
    assurance: ['Before you order', ['Review the price', 'Check renewal terms', 'Confirm activation'], 'ShieldCheck', 'Your checklist'],
    faq: [
      'Help centre',
      ['Where are my files?', 'Can I use my domain?', 'How do I migrate?'],
      'Search',
      'Find an answer',
    ],
    clarity: [
      'Page hierarchy',
      ['What you offer', 'Who it helps', 'How to start'],
      'MousePointerClick',
      'Clear actions',
    ],
    dynamic: ['Publishing', ['Edit the draft', 'Preview changes', 'Publish'], 'CalendarCheck', 'Schedule'],
    staticweb: ['Your website', ['Home', 'Services', 'Contact'], 'Globe', 'Website pages'],
    account: ['Account access', ['Partner dashboard', 'Hosting account', 'Access help'], 'KeyRound', 'Sign in'],
    cases: ['Hosting plans', ['Launch', 'Grow', 'Scale'], 'TableProperties', 'Compare'],
    lost: ['Page not found', ['Go to home', 'Search services', 'Contact support'], 'Compass', 'Find a page'],
  }[key]
  return (
    ring(334, 213, 188) +
    dotGrid(60, 81) +
    dotGrid(486, 267) +
    route(
      'M107 114H68Q40 114 40 142V292Q40 320 79 320H140M494 337H587Q613 337 613 306V150Q613 117 574 117H520',
    ) +
    windowCard(
      105,
      54,
      446,
      320,
      box(16, 47, 414, 256, 15, '#eef4ff') +
        label(42, 89, heading, 23) +
        items
          .map((text, i) =>
            at(
              35,
              108 + i * 61,
              box(0, 0, 376, 51, 11, paper, i === 1 ? edge : '#d7e5fc') +
                symbol(
                  15,
                  13,
                  key === 'faq' ? 'CircleHelp' : key === 'email' ? 'Mail' : [stamp, 'PanelTop', 'Layers'][i],
                  24,
                ) +
                label(57, 32, text, 18) +
                symbol(335, 15, 'ChevronRight', 22),
            ),
          )
          .join(''),
    ) +
    chip(388, 340, 240, stamp, tag, mint) +
    raise(at(64, 51, box(-14, -14, 80, 80, 20, ink) + symbol(5, 5, stamp, 42, paper))) +
    pop(path('M452 253 493 271 476 277 467 295Z', paper, 3, blue))
  )
}
function analytics() {
  return (
    background() +
    route('M81 320H35V95H125M522 125H616V340H540') +
    windowCard(
      83,
      67,
      465,
      301,
      label(31, 93, 'Search visibility', 24) +
        series(4, (i) => path(`M32 ${132 + i * 38}h396`, '#dae6ff', 1.7)) +
        [35, 66, 50, 76, 65, 102, 81, 107, 125, 141]
          .map((h, i) => box(41 + i * 38, 267 - h, 22, h, 5, '#dceaff'))
          .join('') +
        line('M38 238L90 202 131 213 196 155 257 182 317 129 352 134 414 78M384 78H414V108', edge, 6),
    ) +
    chip(35, 317, 222, 'Search', 'Search terms') +
    chip(372, 34, 238, 'ChartSpline', 'Organic traffic') +
    pop(
      raise(
        at(
          474,
          243,
          dot(28, 28, 47, mist, edge, 5) +
            path('M61 61 99 99', blue, 13) +
            symbol(5, 5, 'MousePointerClick', 45),
        ),
      ),
    )
  )
}
const scenes = {
  home: website,
  web: website,
  portfolio: website,
  host: servers,
  managed: servers,
  vps: servers,
  migrate: servers,
  domains: earth,
  transfer: earth,
  partners: referrals,
  growth: analytics,
}
for (const k of [
  'industries',
  'about',
  'careers',
  'edu',
  'impact',
  'brands',
  'learning',
  'store',
  'commerce',
  'branding',
])
  scenes[k] = media
for (const k of ['ai', 'purpose', 'technology', 'development', 'workspace', 'modern', 'software'])
  scenes[k] = workflow
export function heroArt(key) {
  const content = (scenes[key] || workspace)(key)
  return `<svg viewBox="0 0 660 454" class="vx-scene" data-scene="${key}" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">${paint}${content}</svg>`
}
export function collectSymbols(body, symbols) {
  for (const [, name] of body.matchAll(/<use href="#i-([A-Za-z0-9]+)"/g)) symbols.add(name)
}

// Compact illustrations keep transactional and reference pages close to the task.
export function vignette(key, k) {
  const rows =
    key === 'pricing'
      ? series(3, (i) =>
          at(
            34 + i * 80,
            66 - i * 15,
            box(0, 0, 70, 71 + 15 * i, 10, i === 1 ? ink : paper, edge) +
              symbol(22, 10, ['Sprout', 'Layers', 'Rocket'][i], 24, i === 1 ? paper : blue) +
              series(2 + i, (j) => box(13, 43 + j * 11, 42 - j * 5, 4, 2, i === 1 ? paper : '#9cb6e3')),
          ),
        )
      : at(
          91,
          14,
          raise(
            box(0, 0, 118, 125, 17, mist, '#9ebff3') +
              symbol(40, 18, k, 38) +
              series(3, (i) => box(20, 69 + i * 14, 78 - i * 12, 6, 3, '#9bbaec')),
          ),
        )
  return `<svg class="vx-scene vx-small" data-scene="${key}" viewBox="0 0 300 170" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paint}${route('M70 104H29Q13 104 13 87V54Q13 36 35 36H193M230 57H271Q289 57 289 74V106Q289 120 272 120H192')}${rows}${pop(check(231, 113))}</svg>`
}
