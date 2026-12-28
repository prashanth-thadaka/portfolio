import { intro, btn, href, section, featuresGrid, split, head, common, checks } from '../ui.mjs'
import { controlPanel } from '../components/cpanel.mjs'
import { reader, list } from '../components/context.mjs'

export function cpanel() {
  return (
    intro(
      'cpanel',
      'Learn your way |around cPanel.',
      'Explore the Tools menu, set up business email, publish a site or find a backup. Follow a guide at your own pace.',
      true,
      btn('#tour', '[i:Compass] Explore cPanel') + btn('host#hosting', 'Compare plans', 'outline'),
    ) +
    controlPanel() +
    split(
      head(
        'Recovery',
        'Know what you can restore.',
        'Before a major change, check JetBackup for restore points and confirm how long they remain available.',
      ) + href('migrate', 'Plan a full site move', 'link margin'),
      checks([
        'Save a separate copy of the current files and database.',
        'Match related files and data to the same point in time.',
        'Check for orders or messages received since that backup.',
        'Test the recovered page and confirm recent records are intact.',
      ]),
      'tint',
    ) +
    common('Help with your control panel', [
      [
        'Where do I sign in?',
        'Use the cPanel link in your hosting welcome email. If you cannot find it, contact support with your domain and account email. Never include your password.',
      ],
      [
        'Why is a tool missing?',
        'The tools shown depend on the package, theme and permissions. Search cPanel by tool name, then confirm availability with support.',
      ],
      [
        'Does creating a mailbox change my email provider?',
        'Incoming mail follows the MX records for your domain. If another provider already handles mail, keep that setup until you plan a mailbox move.',
      ],
    ])
  )
}

export function migrate() {
  return (
    intro(
      'migrate',
      'Move your site with |a clear plan.',
      'Keep your current site running while you prepare the new one. Agree on what moves, test the copy and choose a time to switch traffic.',
      true,
      btn('hub#migration', '[i:ListChecks] Assess my move') + btn('host#hosting', 'Compare hosting', 'outline'),
    ) +
    section(
      'What needs to move?',
      'Start with the parts you use.',
      featuresGrid([
        [
          'FolderOpen',
          'Static websites',
          'Collect the public files, redirects and form destinations. Check that file names and links still match on the new server.',
        ],
        [
          'Database',
          'WordPress and stores',
          'Include the database, uploads, theme and plugins. Schedule a final sync or pause new orders briefly so you can reconcile every sale.',
        ],
        [
          'Mail',
          'Business email',
          'Decide whether the mail provider stays the same. For a mail move, count mailboxes, aliases and stored messages before you plan the transfer.',
        ],
      ]),
    ) +
    reader(
      'move',
      'Six stages of migration',
      'How your website moves to Veehoster',
      [
        [
          'ClipboardList',
          'Request',
          'Tell us what you run',
          'List the domain, current platform, site size and email provider. Mention any busy periods and the next renewal date.',
          'Leave passwords out of the enquiry. Agree on an access method with the team once the scope is clear.',
        ],
        [
          'CalendarDays',
          'Review & plan',
          'Choose the switch window',
          'Compare storage, software versions and database requirements. Agree on the scope, any fees and who will change DNS.',
          'Write down what would trigger a rollback and who can make that decision.',
        ],
        [
          'Archive',
          'Backup & transfer',
          'Copy the site and its data',
          'Keep a dated backup of files, databases and DNS records. Copy the site into the new account before directing visitors there.',
          'For a changing site, agree when to take the final database copy and how to handle new submissions.',
        ],
        [
          'ListChecks',
          'Test & verify',
          'Rehearse a customer visit',
          'Use a preview address or a private test environment. Check navigation, media, forms, logins and mobile layouts.',
          'Test checkout in a sandbox and confirm the order appears once. Verify the correct inbox receives the confirmation.',
        ],
        [
          'Globe',
          'Go live',
          'Point visitors to the new host',
          'Complete the final sync and update only the agreed DNS records. Preserve mail settings if email stays with the same provider.',
          'Check HTTPS, redirects and both versions of the domain. Keep the previous hosting active while records update.',
        ],
        [
          'MessagesSquare',
          'Follow-up',
          'Check the first real activity',
          'Compare recent orders and messages across both systems. Review error logs with the support team.',
          'Confirm backups and account access before retiring the previous hosting. Remove temporary access when the move is complete.',
        ],
      ],
      'tint',
    ) +
    list(
      'migration',
      'Your transfer checklist',
      [
        'I can access the registrar and DNS settings.',
        'I have a current backup of files and data.',
        'I know where email will be delivered.',
        'The new site has passed a mobile and desktop review.',
        'The final sync, switch and rollback plan have owners.',
        'I have verified the live site, email and backups.',
      ],
      'host',
      'Review hosting options',
    ) +
    common('Before switching providers', [
      [
        'Do I need to transfer my domain?',
        'Usually you can keep your registrar and change only the DNS records for your website. If you also want to change registrars, '+href('transfer','review the domain transfer steps','link')+'.',
      ],
      [
        'Should I cancel my existing account?',
        'Wait until DNS changes have settled and you have checked that all data, email and services are working on the intended accounts.',
      ],
      [
        'Can my site stay online?',
        'A preview copy reduces disruption. Stores and membership sites may need a short pause to protect orders or account changes. Agree on timing before the switch.',
      ],
    ])
  )
}
