"""Offline drill with synthetic records and a temporary key. No provider traffic."""
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory
from cryptography.fernet import Fernet

with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    env = dict(os.environ, VH_BACKUP_DIR=str(folder/'store'),
               VH_BACKUP_KEY=Fernet.generate_key().decode('ascii'))
    db = folder/'sample.db'
    with sqlite3.connect(db) as conn:
        for migration in sorted(Path('drizzle').glob('*.sql')):
            conn.executescript(migration.read_text())
        conn.execute("INSERT INTO journey_counts VALUES('2026-12-01','Cart',7)")
    command = [sys.executable, 'scripts/backup.py']
    subprocess.run(command+['--local', str(db)], env=env, check=True)
    saved, = (folder/'store').glob('*.enc')
    subprocess.run(command+['--drill', str(saved)], env=env, check=True)
    assert b'journey_counts' not in saved.read_bytes()
    env['VH_BACKUP_KEY'] = Fernet.generate_key().decode('ascii')
    assert subprocess.run(command+['--drill', str(saved)], env=env, stderr=subprocess.DEVNULL).returncode != 0
    print('Recovery and wrong-key rejection passed')
