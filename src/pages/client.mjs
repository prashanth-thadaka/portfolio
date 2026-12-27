import {currents,passArt} from '../components/access-art.mjs'
import {href,icon,review} from '../ui.mjs'

export function client(){
  const symbols=['BookOpen','PanelLeft', 'Search', 'TrendingUp', 'Shield', 'ExternalLink','LayoutDashboard','ShoppingBag','Server','Globe','ReceiptText','Wallet','CalendarClock','ChevronRight',
    'RefreshCw','LogOut','LogIn','Plus','FileDown','Printer','X','Mail','LockKeyhole','KeyRound','ArrowRight',
    'CalendarPlus','Clock','Headset','Check','ShieldCheck','ArrowUpRight','Bell','Inbox','CircleCheck','Eye','EyeOff']
  return `<section class="portal"><div class="wrap">
    <div id="portalContent"><h1>Client Dashboard</h1><p role="status">Opening your dashboard…</p></div>
    <template id="clientBrand">${currents('client')}${passArt()}</template>
    <template id="clientLinks">${href('pricing','[i:Plus] Add service','btn primary')}${href('contact?service=access','[i:Headset] Get help','link')}
      ${href('cpanel#tour','[i:Server] cPanel guide','link')}${review?href('client?demo=1','Try the dashboard demo','link'):''}</template>
    <template id="clientIcons">${symbols.map(i=>`<span data-icon="${i}">${icon(i)}</span>`).join('')}</template>
  </div></section>`
}
