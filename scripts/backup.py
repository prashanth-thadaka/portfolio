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


def application_schema(db):
    tables = db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    return {name: db.execute('SELECT name, type, "notnull", pk FROM pragma_table_info(?) ORDER BY cid',
                             (name,)).fetchall() for name, in tables}


def required_schema():
    # Use the migrations from the same revision as the export. Ignore host bookkeeping tables.
    migrations = Path(__file__).resolve().parents[1] / 'drizzle'
    reference = sqlite3.connect(':memory:')
    try:
        for file in sorted(migrations.glob('*.sql')):
            reference.executescript(file.read_text(encoding='utf-8'))
        schema = application_schema(reference)
        if not {'shop_orders', 'client_accounts', 'launch_modes', 'private_files'} <= schema.keys():
            raise ValueError('Missing application migrations')
        return schema
    finally:
        reference.close()


def verify(sql):
    # Execute only trusted operator exports, in a disposable database with file access disabled.
    db = sqlite3.connect(':memory:')
    denied = (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH)
    db.set_authorizer(lambda op, *_: sqlite3.SQLITE_DENY if op in denied else sqlite3.SQLITE_OK)
    try:
        db.execute('PRAGMA trusted_schema=OFF')
        db.executescript(sql)
        tables = application_schema(db)
        expected = required_schema()
        if any(tables.get(name) != columns for name, columns in expected.items()):
            raise ValueError('Restore schema does not match this application revision')
        if db.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
            raise ValueError('Incomplete or invalid backup')
        if db.execute('PRAGMA foreign_key_check').fetchone():
            raise ValueError('Broken database references')
        print('Restore drill passed for', len(expected), 'tables')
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
