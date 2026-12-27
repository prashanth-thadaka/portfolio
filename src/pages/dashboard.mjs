import { currents, passArt } from '../components/access-art.mjs'
import { icon } from '../ui.mjs'
export function dashboard() {
  return `<section class="portal"><div class="wrap">
 <div id="portalContent"><h1>Partner dashboard</h1><p role="status">Opening your workspace…</p></div>
 <template id="portalWelcome">${currents('dashboard')}${passArt()}</template><template id="portalIcons">${['Bell', 'BookOpen','PanelLeft', 'ArrowUpRight', 'ShoppingBag', 'Server', 'Globe', 'ReceiptText', 'TrendingUp', 'UsersRound', 'Building2','MessageCircle','CalendarPlus','History','Ban','Columns3', 'ListChecks', 'X', 'CalendarClock', 'ChartColumn', 'ChevronRight', 'ArrowRight', 'Eye', 'EyeOff', 'UserRound', 'Info', 'UserPlus', 'LogIn', 'LogOut', 'ClipboardList', 'Wallet', 'BadgeIndianRupee', 'LayoutDashboard', 'Copy', 'RefreshCw', 'FileDown', 'Clock', 'LockKeyhole', 'Handshake', 'Send', 'ChevronDown', 'CircleCheck', 'ShieldCheck', 'Search', 'KeyRound', 'Mail', 'Plus', 'IndianRupee'].map((i) => `<span data-symbol="${i}">${icon(i)}</span>`).join('')}</template>
 </div></section>`
}
