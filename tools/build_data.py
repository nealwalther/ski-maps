#!/usr/bin/env python3
"""Write data.json, which the page reads, from a dump of the saved daily reports.

Usage: python3 tools/build_data.py DUMP.txt
DUMP.txt holds one JSON object per line with "id" and "data".
Nothing is written if the dump looks incomplete.
"""
import datetime, json, pathlib, re, sys

PRE = ["", "boyne-", "highlands-", "crystal-", "pns-"]
ID = re.compile(r"(boyne-|highlands-|crystal-|pns-)?(current|\d{4}-\d\d-\d\d)")
TEXT = ["reportDate", "checkedAt", "base", "newSnow", "surface", "snow7", "night", "note"]


def clean(key, d):
    if not key.endswith("current"):
        return {"runs": int(d["runs"]), "lifts": int(d["lifts"])}
    out = {k: str(d[k])[:200] for k in TEXT if k in d}
    for k in ("openRuns", "openLifts"):
        out[k] = [str(x)[:80] for x in d[k]]
    for k in ("snowPast", "snowNext"):
        if k in d:
            out[k] = [{"date": str(x["date"])[:10], "in": float(x["in"])} for x in d[k]]
    if "snowToday" in d:
        out["snowToday"] = float(d["snowToday"])
    return out


def main():
    docs = {}
    for line in pathlib.Path(sys.argv[1]).read_text().splitlines():
        line = line.strip()
        if not line.startswith("{"):
            continue
        row = json.loads(line)
        if ID.fullmatch(str(row.get("id", ""))):
            docs[row["id"]] = clean(row["id"], row["data"])
    path = pathlib.Path(__file__).resolve().parent.parent / "data.json"
    old = json.loads(path.read_text())["docs"] if path.exists() else {}
    missing = [p + "current" for p in PRE if p + "current" not in docs] + [k for k in old if k not in docs]
    if missing:
        sys.exit("Not written. Missing: " + ", ".join(missing))
    if docs == old:
        return print("No change.")
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    path.write_text(json.dumps({"updated": now, "docs": dict(sorted(docs.items()))}, indent=1) + "\n")
    print("Wrote", len(docs), "records.")


main()
