"""Offline v49 handoff checks. Run from a trusted development checkout with Python 3."""
import csv
import re
import sqlite3
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
BRANCH = "https://github.com/prashanth-thadaka/portfolio/blob/veehoster-development/"


def require(ok, detail):
    if not ok:
        raise SystemExit("FAIL " + str(detail))


def rows(file):
    with (HERE / file).open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def schema(folder):
    """Use only an isolated in-memory database and trusted project migrations."""
    migrations = sorted(folder.glob("*.sql"))
    require(len(migrations) == 21, folder)
    db = sqlite3.connect(":memory:")
    try:
        db.execute("PRAGMA foreign_keys = ON")
        db.execute("PRAGMA trusted_schema = OFF")
        blocked = (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH)
        db.set_authorizer(lambda op, *_: sqlite3.SQLITE_DENY if op in blocked else sqlite3.SQLITE_OK)
        for file in migrations:
            db.executescript(file.read_text(encoding="utf-8"))
        require(db.execute("PRAGMA integrity_check").fetchall() == [("ok",)], folder)
        require(not db.execute("PRAGMA foreign_key_check").fetchall(), folder)
        return db.execute("SELECT type, name, sql FROM sqlite_master ORDER BY type, name").fetchall()
    finally:
        db.close()


def main():
    routes = rows("09-ROUTES.csv")
    require(len(routes) == len({r["URL path"] for r in routes}) == 60, "route count")
    for row in routes:
        path = row["URL path"].lstrip("/")
        file = path if path.endswith(".html") else path + "index.html"
        require(row["Tracked HTML"] == file and (ROOT / file).is_file(), file)
        require(row["GitHub source URL"] == BRANCH + file, file)

    checks = rows("11-LAUNCH-CHECKS.csv")
    business = (ROOT / "server/business.mjs").read_text(encoding="utf-8")
    release_items = re.search(r"const releaseItems=\[(.*?)\]", business, flags=re.S)
    require(release_items and len(checks) == 30, "launch register")
    require(re.findall(r"'([^']+)'", release_items[1]) == [r["Owner check"] for r in checks],
            "launch register names")

    for doc in [ROOT / "CONTINUE.md", *HERE.rglob("*.md")]:
        for target in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf-8")):
            if not target.startswith(("https://", "http://", "#")):
                require((doc.parent / target.split("#")[0]).exists(), f"{doc.name} -> {target}")
    app = schema(ROOT / "drizzle")
    require(app == schema(HERE / "demo/fresh-drizzle"), "fresh schema differs from v49")
    require(sum(kind == "table" for kind, _, _ in app) == 79, "table count")
    print("Verified v49 handoff links, 60 routes, 30 checks and two matching 79-table schemas.")


if __name__ == "__main__":
    main()
