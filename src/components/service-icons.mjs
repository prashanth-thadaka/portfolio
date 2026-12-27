// Keep the catalogue drawings on the same grid and stroke scale as the site icons.
const drawings = {
  web: `<rect x="3" y="5" width="34" height="30" rx="5"/><path d="M3 14h34M9 9h.1m4 0h.1M15 14v21M21 21h10m-10 6h6"/>`,
  host: `<rect x="4" y="5" width="32" height="12" rx="3"/><rect x="4" y="23" width="32" height="12" rx="3"/><path d="M10 11h.1m5 0h.1M10 29h.1m5 0h.1M26 11h4M26 29h4"/>`,
  software: `<rect x="3" y="5" width="34" height="30" rx="5"/>
    <path d="M3 13h34M9 9h.1m4 0h.1M14 20l-4 4 4 4m12-8 4 4-4 4m-4-10-4 12"/>`,
  growth: `<path d="M5 34h30M8 29v-5m8 5V18m8 11v-6m8 6V15"/>
    <path d="m5 18 10-9 8 6L34 5m-8 0h8v8"/>`,
  branding: `<path d="m5 5 23 6 3 12-8 8-12-3L5 5Zm0 0 11 11"/>
    <circle cx="19" cy="19" r="4"/>
    <path d="m22 32 10-10a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L26 36a2 2 0 0 1-3 0l-1-1a2 2 0 0 1 0-3Z"/>`,
  ai: `<rect x="3" y="4" width="12" height="12" rx="3"/>
    <rect x="25" y="24" width="12" height="12" rx="3"/>
    <path d="M15 10h12M9 16v10m4 4h12m6-16v10m-2 6 1.6 1.6L34 28"/>
    <circle cx="31" cy="10" r="4"/><circle cx="9" cy="30" r="4"/>`,
  domains: `<circle cx="20" cy="20" r="17"/><ellipse cx="20" cy="20" rx="8" ry="17"/>
    <path d="M3 20h34M7 10q13 6 26 0M7 30q13-6 26 0"/>`,
  vps: `<path d="M7 27a9 9 0 0 1 2-17 12 12 0 0 1 22 4 7 7 0 0 1 3 13"/>
    <rect x="10" y="23" width="20" height="12" rx="3"/><path d="M15 29h4m5 0h.4"/>`,
  email: `<path d="M17 31H7a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v6M4 9l15 11L34 9M5 29l9-10"/>
    <path d="M29 18q4 3 8 3c0 8-2 12-8 16-6-4-8-8-8-16q4 0 8-3Zm-3 9 2 2 4-4"/>`,
}

export function serviceIcon(key) {
  const id = `service-stroke-${key}`
  if (!drawings[key]) throw new Error(`Unknown service icon: ${key}`)
  return `<svg width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="url(#${id})" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
    <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="6" y1="34" x2="34" y2="5">
      <stop stop-color="var(--mark-start)"/><stop offset="1" stop-color="var(--mark-end)"/>
    </linearGradient></defs>${drawings[key]}
  </svg>`
}
