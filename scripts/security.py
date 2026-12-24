"""Scan tracked source and both release outputs on a trusted build host."""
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
