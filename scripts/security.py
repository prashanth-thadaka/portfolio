"""Scan tracked source and both release outputs on a trusted build host."""
from datetime import datetime, timezone, timedelta
import os
from pathlib import Path
import subprocess
import tempfile

for folder in ('dist', 'build/production'):
    if not (Path(folder) / 'server/index.js').is_file():
        raise SystemExit('Build and verify both releases first with npm run check:release')
subprocess.run(['npm', 'audit', '--audit-level=moderate'], check=True)
with tempfile.TemporaryDirectory() as tmp:
    snapshot = Path(tmp) / 'snapshot'
    subprocess.run(['git', 'checkout-index', '--all', '--prefix=' + str(snapshot) + '/'], check=True)
    scan = ['clamscan', '--recursive', '--infected', '--alert-exceeds-max=yes',
            '--max-filesize=128M', '--max-scansize=256M']
    if os.getenv('CLAMAV_DB'):
        scan.extend(['--database', os.environ['CLAMAV_DB']])
    subprocess.run(scan + [str(snapshot), 'dist', 'build/production'], check=True)
    if os.environ.get('VH_REQUIRE_FRESH_SCAN') == 'true':
        folder = Path(os.environ.get('CLAMAV_DB', '/var/lib/clamav'))
        signatures = [p for p in (folder / 'daily.cld', folder / 'daily.cvd') if p.is_file()]
        if not signatures:
            raise SystemExit('Cannot verify ClamAV signature age')
        for path in signatures:
            with path.open('rb') as f:
                built = f.read(512).split(b':')[1].decode('ascii')
            age = datetime.now(timezone.utc) - datetime.strptime(built, '%d %b %Y %H-%M %z')
            if not timedelta() <= age <= timedelta(hours=72):
                raise SystemExit('Update ClamAV signatures before release')
