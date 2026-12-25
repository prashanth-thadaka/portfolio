"""Scheduled D1 export and isolated recovery drill. Never writes to the source database."""
import argparse
import datetime
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import tempfile
from cryptography.fernet import Fernet

REQUIRED = {'shop_orders', 'client_accounts', 'ticket_posts', 'service_setup', 'access_events', 'client_factors',
            'book_versions', 'ledger_entries', 'business_documents', 'launch_modes', 'referred_orders',
            'journey_drafts','campaign_clicks','campaign_sales','commission_cases','failure_log','service_changes','recovery_events',
            'team_grants','customer_documents','policy_receipts','delivery_choices','site_authority',
            'shared_plans','managed_sites','migration_events','project_pages','service_backups','project_events','recovery_carts', 'private_files', 'sale_lines', 'supplier_quotes', 'settlement_checks', 'publications'}


def verify(sql):
    # Execute only trusted operator exports, in a disposable database with file access disabled.
    db = sqlite3.connect(':memory:')
    denied = (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH)
    db.set_authorizer(lambda op, *_: sqlite3.SQLITE_DENY if op in denied else sqlite3.SQLITE_OK)
    try:
        db.execute('PRAGMA trusted_schema=OFF')
        db.executescript(sql)
        tables = {name for (name,) in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        if not REQUIRED <= tables or db.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
            raise ValueError('Incomplete or invalid backup')
        if db.execute('PRAGMA foreign_key_check').fetchone():
            raise ValueError('Broken database references')
        db.execute('SELECT assignee,priority,version FROM client_requests LIMIT 0')
        print('Restore drill passed for', len(tables), 'tables')
    finally:
        db.close()


def backup(source, folder, cipher):
    if not folder.is_absolute() or folder.resolve().is_relative_to(Path(__file__).resolve().parents[1]):
        raise ValueError('Use a private absolute directory outside this repository')
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    if folder.stat().st_mode & 0o077:
        raise ValueError('The backup directory must be private')
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    target = folder / ('veehoster-' + stamp + '.sql.enc')
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        export = Path(tmp) / 'snapshot.sql'
        if source:
            with sqlite3.connect(source.resolve().as_uri() + '?mode=ro', uri=True) as db:
                export.write_text('\n'.join(db.iterdump()), encoding='utf8')
        else:
            name = os.environ['VH_D1_DATABASE']
            if not re.fullmatch(r'[a-zA-Z0-9_][a-zA-Z0-9_-]{0,62}', name):
                raise ValueError('Check database name')
            subprocess.run(['wrangler', 'd1', 'export', name, '--remote', '--output', str(export)], check=True)
        verify(export.read_text(encoding='utf8'))
        encrypted = Path(tmp) / 'snapshot.enc'
        encrypted.write_bytes(cipher.encrypt(export.read_bytes()))
        os.link(encrypted, target)
        print('Encrypted snapshot saved', target.name)


if __name__ == '__main__':
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--remote', action='store_true')
    mode.add_argument('--local', type=Path)
    mode.add_argument('--drill', type=Path)
    args = parser.parse_args()
    cipher = Fernet(os.environ['VH_BACKUP_KEY'].encode('ascii'))
    if args.drill:
        verify(cipher.decrypt(args.drill.read_bytes()).decode('utf8'))
    else:
        backup(args.local, Path(os.environ['VH_BACKUP_DIR']), cipher)
