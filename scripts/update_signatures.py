"""Run on the private scanning host using its installed FreshClam configuration."""
import os
from pathlib import Path
import shutil
import subprocess
from private_scan import signature_age

if __name__ == '__main__':
    executable = shutil.which('freshclam')
    if not executable:
        raise SystemExit('FreshClam is missing from the scanning host.')
    folder = Path(os.environ.get('CLAMAV_DB', '/var/lib/clamav')).resolve(strict=True)
    subprocess.run([executable, '--datadir=' + str(folder), '--quiet'], check=True, timeout=600)
    print(f'Verified daily database age {signature_age(folder):.1f} hours')
