"""Loopback-only adapter for VH_SCANNER. Expose through a private, authenticated binding only."""
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json
import os
import subprocess

LIMIT = 512 * 1024
DATABASE = Path(os.environ.get("CLAMAV_DB", "/var/lib/clamav"))


def signature_age(folder):
    ages = []
    for name in ("daily.cld", "daily.cvd"):
        path = folder / name
        if not path.is_file():
            continue
        with path.open("rb") as source:
            stamp = source.read(512).split(b":")[1].decode("ascii")
        built = datetime.strptime(stamp, "%d %b %Y %H-%M %z")
        age = (datetime.now(timezone.utc) - built).total_seconds() / 3600
        if not 0 <= age <= 72:
            raise ValueError("Update ClamAV signatures before release")
        ages.append(age)
    if not ages:
        raise ValueError("Cannot verify ClamAV signature age")
    return max(ages)


def media_type(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n") and data[12:16] == b"IHDR" and data.endswith(b"IEND\xaeB\x60\x82"):
        return "image/png"
    if data.startswith(b"\xff\xd8\xff") and data.endswith(b"\xff\xd9"):
        return "image/jpeg"
    value = data.decode("utf-8")
    if any(ord(c) < 32 and c not in "\n\t\r" for c in value):
        raise ValueError("Unsupported data")
    return "text/plain"


def scan(data, content_type):
    if not 0 < len(data) <= LIMIT or media_type(data) != content_type:
        raise ValueError("Invalid attachment")
    age = signature_age(DATABASE)
    result = subprocess.run(["clamscan", "--database", str(DATABASE), "--alert-exceeds-max=yes",
                             "--max-filesize=1M", "--max-scansize=8M", "-"], input=data,
                            timeout=12, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return {"type": content_type, "clean": result.returncode == 0, "signatureAgeHours": age}


class Scanner(BaseHTTPRequestHandler):
    def log_message(self, *_args):
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(14)

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if self.path != "/scan" or self.headers.get("Transfer-Encoding") or not 0 < size <= LIMIT:
                raise ValueError()
            data = self.rfile.read(size)
            if len(data) != size:
                raise ValueError()
            result = scan(data, self.headers.get("Content-Type"))
            status = 200 if result["clean"] else 422
        except (ValueError, IndexError, OSError, subprocess.SubprocessError):
            status, result = 503, {"clean": False}
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(json.dumps(result).encode("ascii"))


if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8347), Scanner).serve_forever()
