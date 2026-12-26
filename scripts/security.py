"""Scan tracked source and both release outputs on a trusted build host."""
from private_scan import signature_age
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
    extra = [name for name in ('build/sandbox-pages', 'build/sandbox-db.sql') if Path(name).exists()]
    subprocess.run(scan + [str(snapshot), 'dist', 'build/production', *extra], check=True)
    if os.environ.get('VH_REQUIRE_FRESH_SCAN') == 'true':
        folder = Path(os.environ.get('CLAMAV_DB', '/var/lib/clamav'))
        try:
            signature_age(folder)
        except (ValueError, OSError, IndexError) as error:
            raise SystemExit(str(error)) from error
