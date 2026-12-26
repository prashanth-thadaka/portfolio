import { cartCatalog } from '../src/components/cart.mjs'
import fs from 'node:fs'
import { gzipSync } from 'node:zlib'
import { brand, legacy, routes, webRedirects } from '../src/config.mjs'
const redirects = Object.fromEntries(
  Object.entries(legacy).map(([name, dest]) => {
    const [key, fragment] = dest.split('#')
    return ['/' + name + '.html', '/' + routes[key][0] + (fragment ? '#' + fragment : '')]
  }),
)
for (const [old, section] of Object.entries(webRedirects)) {
  for (const suffix of ['', '/', '/index.html'])
    redirects['/' + old + suffix] = '/' + routes.web[0] + '#' + section
}
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  avif: 'image/avif',
  jpg: 'image/jpeg',
  png: 'image/png',
  txt: 'text/plain',
  xml: 'application/xml',
}
const production = process.argv[2]==='production'
const fixture = process.argv[2]==='test'
if(fixture)fs.mkdirSync('build/test',{recursive:true})
const dir=production?'build/production':'dist'
const files = {}
for (const name of fs.readdirSync(dir, { recursive: true })) {
  const type = types[name.split('.').at(-1)]
  if (!name.startsWith('server/')&&!name.startsWith('.openai/')&&type && fs.statSync(dir+'/' + name).isFile())
    files['/' + name] = [type, gzipSync(fs.readFileSync(dir+'/' + name), { level: 9 }).toString('base64')]
}
const source = (name) => fs.readFileSync('server/' + name + '.mjs', 'utf8')
fs.mkdirSync(dir+'/server', { recursive: true })
fs.mkdirSync(dir+'/.openai', { recursive: true })
if (!production&&fs.existsSync('.openai/hosting.json')) fs.copyFileSync('.openai/hosting.json', 'dist/.openai/hosting.json')
fs.cpSync('drizzle', dir+'/.openai/drizzle', { recursive: true })
fs.writeFileSync(
  fixture?'build/test/index.mjs':dir+'/server/index.js',
  'const fixtureBuild='+fixture+'\n'+
  'const productionBuild='+production+'\n'+
  'const files=' +
    JSON.stringify(files) +
    '\n' +
    fs.readFileSync('src/scripts/hub-model.mjs','utf8').replace(/^export /gm,'') + '\n' +
    fs.readFileSync('src/scripts/crm-model.mjs','utf8').replace(/^export /gm,'') + '\n' +
    fs.readFileSync('src/scripts/messages-model.mjs','utf8').replace(/^export /gm,'') + '\n' +
    'const setupBrand='+JSON.stringify({name:brand.name,email:brand.mail})+'\n'+
    'const cartCatalog='+JSON.stringify(cartCatalog)+'\n' +
    fs.readFileSync('src/scripts/cart-model.mjs','utf8').replace(/^export /gm,'') + '\n' +
    fs.readFileSync('src/scripts/domain-name.mjs','utf8').replace(/^export /gm,'') + '\n' +
    source('providers') + '\n' +
    source('access') + '\n' +
    source('fulfillment') + '\n' +
    source('registration') + '\n' +
    source('payments') + '\n' +
    source('billing') + '\n' +
    source('renewals') + '\n' +
    fs.readFileSync('src/scripts/setup-model.mjs','utf8').replace(/^export /gm,'')+'\n'+
    source('onboarding') + '\n' +
    source('success') + '\n' + source('resilience') + '\n' + source('organisation') + '\n' + source('monitor') + '\n' + source('care') + '\n' + source('projects') + '\n' +
    source('commercial') + '\n' +
    source('launch') + '\n' +
    source('editorial') + '\n' +
    source('preflight').replace('export function launchIssues','function launchIssues') + '\n' +
    source('business') + '\n' +
    source('finance') + '\n' +
    source('service-desk') + '\n' +
    source('experience') + '\n' +
    source('operations') + '\n' +
    source('clients') + '\n' +
    source('orders') + '\n' +
    source('registrar') + '\n' +
    source('messages') + '\n' +
    source('owner-billing') + '\n' +
    source('crm') + '\n' +
    source('inquiries') + '\n' +
    source('foundation')+'\n'+
    (production?'':source('demo')) + '\n' +
    source('api').replace('export async function handle', 'async function handle') +
    '\n' +
    source('worker').replace(/\/\*ALIASES\*\/\s*\{\}/, () => JSON.stringify(redirects)),
)
