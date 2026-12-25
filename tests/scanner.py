"""Local scanner contract tests use harmless fixtures. No production scanner or user upload is involved."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import private_scan


class AttachmentTests(unittest.TestCase):
    def test_types(self):
        self.assertEqual(private_scan.media_type(b"Simple document"), "text/plain")
        self.assertEqual(private_scan.media_type(Path("src/assets/favicon.png").read_bytes()), "image/png")
        self.assertEqual(private_scan.media_type(Path("src/assets/share.jpg").read_bytes()), "image/jpeg")
        for data, kind in [(b"", "text/plain"), (b"not an image", "image/png"),
                           (b"\x00bad", "text/plain"), (b"x" * 524289, "text/plain")]:
            with self.assertRaises(ValueError):
                private_scan.scan(data, kind)

    def test_missing_stale_and_future_rejected(self):
        with tempfile.TemporaryDirectory() as path:
            folder = Path(path)
            with self.assertRaises(ValueError):
                private_scan.signature_age(folder)
            for age in [73, -4, 1]:
                now = datetime.now(timezone.utc) - timedelta(hours=age)
                (folder / "daily.cvd").write_bytes(now.strftime("test:%d %b %Y %H-%M %z:").encode())
                if age == 1:
                    self.assertLess(private_scan.signature_age(folder), 2)
                else:
                    with self.assertRaises(ValueError):
                        private_scan.signature_age(folder)

    @patch.object(private_scan, "signature_age", return_value=1)
    @patch.object(private_scan.subprocess, "run")
    def test_scanner_errors_block_storage(self, invoke, _age):
        for status in [0, 1, 2]:
            invoke.return_value.returncode = status
            result = private_scan.scan(b"Project notes", "text/plain")
            self.assertEqual(result["clean"], status == 0)
            self.assertEqual(invoke.call_args.kwargs["input"], b"Project notes")


if __name__ == "__main__":
    unittest.main()
