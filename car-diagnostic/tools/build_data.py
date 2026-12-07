#!/usr/bin/env python3
"""Compile the installed automotive resources into the app's data files.

Nothing here is invented: every record comes from an installed source and keeps
its source tag.

  dtc-database   (Wal33D/dtc-database)   SQLite, generic + manufacturer DTCs
  vehicle-db     (driveforgelabs)        TSV, DTCs with per-row provenance
  opendbc        (commaai)               Honda/Acura platforms, ECUs, DBC messages
  car-use        (october-dev)           maker packs, facts tagged verified/common/unverified
  vehicle-diagnostics (K0rsantan)        EV fault families, diagnostic trees, OBD guide
  automotive-ai-skills (shoka-jp)        specialist skill workflows and limits

Paths can be overridden with environment variables (see SOURCES below).
Output goes to web/data/.
"""
from __future__ import annotations

import glob
import json
import os
import re
import sqlite3
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "web" / "data"
REPO = ROOT.parent

SOURCES = {
    "DTC_DATABASE": os.environ.get("DTC_DATABASE", "/root/dtc-database/data/dtc_codes.db"),
    "VEHICLE_DB": os.environ.get("VEHICLE_DB", "/root/vehicle-db"),
    "OPENDBC": os.environ.get("OPENDBC", "/root/opendbc"),
    "SKILLS": os.environ.get("SKILLS_DIR", str(REPO / ".claude" / "skills")),
    "CARUSE_PACKS": os.environ.get("CARUSE_PACKS", ""),
}

# Manufacturer names in the sources -> one canonical make, so a Honda lookup
# also sees Acura-only rows flagged as sister-brand data.
MAKE_ALIASES = {
    "CHEVY": "CHEVROLET", "VW": "VOLKSWAGEN", "MERCEDES": "MERCEDES-BENZ",
}
SISTER_BRANDS = {
    "HONDA": ["ACURA"], "ACURA": ["HONDA"],
    "TOYOTA": ["LEXUS"], "LEXUS": ["TOYOTA"],
    "NISSAN": ["INFINITI"], "INFINITI": ["NISSAN"],
    "FORD": ["LINCOLN", "MERCURY"], "LINCOLN": ["FORD", "MERCURY"], "MERCURY": ["FORD", "LINCOLN"],
    "CHEVROLET": ["GM", "GMC", "BUICK", "CADILLAC", "PONTIAC", "OLDSMOBILE", "SATURN"],
    "GM": ["CHEVROLET", "GMC", "BUICK", "CADILLAC", "PONTIAC", "OLDSMOBILE", "SATURN"],
    "VOLKSWAGEN": ["AUDI"], "AUDI": ["VOLKSWAGEN"],
    "CHRYSLER": ["DODGE", "JEEP", "PLYMOUTH"], "DODGE": ["CHRYSLER", "JEEP", "PLYMOUTH"],
    "JEEP": ["CHRYSLER", "DODGE"], "KIA": ["HYUNDAI"], "HYUNDAI": ["KIA"],
}


def canon(make: str) -> str:
    m = make.strip().upper()
    return MAKE_ALIASES.get(m, m)


def log(msg: str) -> None:
    print(msg, file=sys.stderr)


# --------------------------------------------------------------------- DTCs
def build_dtcs() -> dict:
    codes: dict[str, dict] = {}

    def add(code: str, make: str, desc: str, src: str) -> None:
        code = code.strip().upper()
        if not re.fullmatch(r"[PBCU][0-9A-F]{4}", code) or not desc.strip():
            return
        rec = codes.setdefault(code, {"g": [], "m": {}})
        desc = re.sub(r"\s+", " ", desc).strip()
        target = rec["g"] if make == "GENERIC" else rec["m"].setdefault(make, [])
        for entry in target:
            if entry[0].lower() == desc.lower():
                if src not in entry[1]:
                    entry[1].append(src)
                return
        target.append([desc, [src]])

    db = SOURCES["DTC_DATABASE"]
    if Path(db).exists():
        con = sqlite3.connect(db)
        n = 0
        for code, make, desc in con.execute(
                "select code, manufacturer, description from dtc_definitions where locale='en'"):
            mk = canon(make)
            if mk == "OTHER":  # unattributed manufacturer rows: keep, clearly labelled
                mk = "UNATTRIBUTED"
            add(code, mk, desc, "dtc-database")
            n += 1
        log(f"dtc-database: {n} rows")
    else:
        log(f"WARNING dtc-database not found at {db}")

    vdb = Path(SOURCES["VEHICLE_DB"]) / "data" / "dtc"
    if vdb.exists():
        n = 0
        for f in sorted(vdb.glob("*.tsv")):
            for line in f.read_text(encoding="utf-8").splitlines():
                if not line or line.startswith("#"):
                    continue
                parts = line.split("\t")
                if len(parts) < 3:
                    continue
                code, make, desc = parts[0], parts[1], parts[2]
                prov = parts[3] if len(parts) > 3 else ""
                add(code, canon(make), desc, "vehicle-db" + (f" ({prov.split(':')[0]})" if prov else ""))
                n += 1
        log(f"vehicle-db: {n} rows")
    else:
        log(f"WARNING vehicle-db not found at {vdb}")

    (OUT / "dtc").mkdir(parents=True, exist_ok=True)
    counts = {}
    for letter in "PBCU":
        part = {c: r for c, r in sorted(codes.items()) if c[0] == letter}
        counts[letter] = len(part)
        (OUT / "dtc" / f"{letter}.json").write_text(json.dumps(part, separators=(",", ":")))
    makes = sorted({m for r in codes.values() for m in r["m"]})
    meta = {
        "codes": len(codes), "by_letter": counts, "makes": makes,
        "sister_brands": SISTER_BRANDS,
        "sources": {
            "dtc-database": "github.com/Wal33D/dtc-database (MIT). Collection method undocumented upstream.",
            "vehicle-db": "github.com/driveforgelabs/vehicle-db (MIT). Rows tagged 'upstream' were imported from dtc-database.",
        },
        "caveat": "Descriptions come from community-maintained databases, not OEM service information. "
                  "Manufacturer-specific meanings must be confirmed against the maker's service data.",
    }
    (OUT / "dtc-meta.json").write_text(json.dumps(meta, indent=1))
    log(f"DTC total: {len(codes)} codes")
    return meta


# ------------------------------------------------------------- Honda / opendbc
HONDA_SCRIPT = r'''
import json, re
from opendbc.car.honda.values import CAR
from opendbc.car.honda.fingerprints import FW_VERSIONS
from opendbc.car.structs import CarParams
E = CarParams.Ecu
names = {}
for n in dir(E):
    if n.startswith("_"): continue
    v = getattr(E, n)
    if isinstance(v, int): names[v] = n
out = []
for c in CAR:
    cfg = c.config
    docs = [d.name for d in cfg.car_docs]
    ecus = {}
    for (ecu, addr, sub) in FW_VERSIONS.get(c, {}):
        ecus.setdefault(names.get(ecu, str(ecu)), []).append(hex(addr))
    out.append({
        "platform": c.name,
        "family": type(cfg).__name__.replace("PlatformConfig", "").replace("Honda", ""),
        "models": docs,
        "dbc": {str(k.value if hasattr(k, "value") else k): v for k, v in cfg.dbc_dict.items()},
        "ecus": {k: sorted(set(v)) for k, v in sorted(ecus.items())},
    })
print(json.dumps(out))
'''

DIAG_MSG = re.compile(r"WHEEL|SPEED|STEER|BRAKE|ENGINE|GEARBOX|POWERTRAIN|SCM|VSA|ABS|EPS|KINEMATICS|GAS|DOOR|SEATBELT|ACC|CRUISE|LKAS|CAMERA|RADAR|BATTERY|TPMS|HUD|STALK|LIGHT", re.I)


def parse_dbc(path: Path) -> list[dict]:
    msgs, cur = [], None
    for line in path.read_text(encoding="latin-1").splitlines():
        m = re.match(r"BO_ (\d+) (\w+): (\d+) (\w+)", line)
        if m:
            cur = {"id": hex(int(m.group(1)) & 0x1FFFFFFF), "name": m.group(2), "len": int(m.group(3)),
                   "sender": m.group(4), "signals": []}
            msgs.append(cur)
            continue
        s = re.match(r"\s+SG_ (\w+)", line)
        if s and cur is not None:
            cur["signals"].append(s.group(1))
    return [m for m in msgs if DIAG_MSG.search(m["name"])]


def build_honda() -> None:
    odbc = Path(SOURCES["OPENDBC"])
    py = odbc / ".venv" / "bin" / "python"
    platforms = []
    if py.exists():
        r = subprocess.run([str(py), "-c", HONDA_SCRIPT], cwd=odbc, capture_output=True, text=True, timeout=120)
        if r.returncode == 0:
            platforms = json.loads(r.stdout)
        else:
            log("WARNING opendbc Honda extraction failed: " + r.stderr[-400:])
    else:
        log(f"WARNING opendbc venv not found at {py}")

    dbcs = {}
    for p in platforms:
        for name in p["dbc"].values():
            f = odbc / "opendbc" / "dbc" / f"{name}.dbc"
            if name not in dbcs and f.exists():
                dbcs[name] = parse_dbc(f)
    honda = {
        "source": "commaai/opendbc (MIT): opendbc/car/honda/values.py, fingerprints.py and Honda DBC files",
        "note": "opendbc lists the platforms openpilot supports and the ECUs that answered firmware queries on "
                "real cars. Model-year ranges are opendbc's, mostly North American; UK/EU builds can differ.",
        "platforms": platforms,
        "dbc_messages": dbcs,
    }
    (OUT / "honda.json").write_text(json.dumps(honda, separators=(",", ":")))
    log(f"opendbc Honda: {len(platforms)} platforms, {len(dbcs)} DBC files")


# ------------------------------------------------------------- car-use packs
def find_packs() -> Path | None:
    cands = [SOURCES["CARUSE_PACKS"]] if SOURCES["CARUSE_PACKS"] else []
    cands += glob.glob(os.path.expanduser("~/.local/share/uv/tools/car-use/lib/python*/site-packages/car_use/makers/packs"))
    cands += glob.glob("/usr/lib/python3*/site-packages/car_use/makers/packs")
    cands += glob.glob(os.path.expanduser("~/.local/lib/python3*/site-packages/car_use/makers/packs"))
    for c in cands:
        if c and Path(c).is_dir():
            return Path(c)
    return None


def build_makers() -> None:
    packs = find_packs()
    makers = []
    if packs:
        for f in sorted(packs.glob("*.md")):
            text = f.read_text(encoding="utf-8")
            front = re.search(r"\+\+\+(.*?)\+\+\+", text, re.S)
            meta = {}
            if front:
                for line in front.group(1).strip().splitlines():
                    k, _, v = line.partition("=")
                    try:
                        meta[k.strip()] = json.loads(v.strip())
                    except json.JSONDecodeError:
                        meta[k.strip()] = v.strip().strip('"')
            facts, section = [], ""
            for line in text[front.end() if front else 0:].splitlines():
                if line.startswith("## "):
                    section = line[3:].strip()
                m = re.match(r"- (.*?)\s*\[(verified|common|unverified)\]\s*$", line)
                if m:
                    facts.append({"section": section, "text": m.group(1), "tag": m.group(2)})
            makers.append({"make": meta.get("make", f.stem), "aliases": meta.get("aliases", []),
                           "wmi": meta.get("wmi", []), "facts": facts})
        log(f"car-use maker packs: {len(makers)}")
    else:
        log("WARNING car-use maker packs not found (install car-use or set CARUSE_PACKS)")
    (OUT / "makers.json").write_text(json.dumps(
        {"source": "october-dev/car-use maker packs; tags: verified/common/unverified", "makers": makers}, indent=1))


# ------------------------------------------------------------- knowledge
def md_sections(text: str, level: str = "## ") -> list[dict]:
    out, cur = [], None
    for line in text.splitlines():
        if line.startswith(level) and not line.startswith(level + "#"):
            cur = {"title": line[len(level):].strip(), "text": ""}
            out.append(cur)
        elif cur is not None:
            cur["text"] += line + "\n"
    return [s for s in out if s["title"].lower() != "table of contents"]


def readme_core(text: str) -> str:
    """Keep the parts of a skill README that steer a diagnosis: what it does, workflow, limits."""
    keep, on = [], False
    for line in text.splitlines():
        if line.startswith("## "):
            t = line.lower()
            on = any(w in t for w in ("capabilit", "workflow", "limitation", "safety", "what it", "how to use", "context"))
        if on:
            keep.append(line)
    return "\n".join(keep).strip()[:4500]


SKILL_ROUTES = {
    # skill folder -> words in the case that make it relevant
    "obd2-diagnostic-assistant": ["dtc", "code", "check engine", "engine light", "mil", "obd", "fuel trim", "freeze frame", "p0", "p1", "p2"],
    "vehicle-troubleshooting": ["*"],
    "mechanic-assistant": ["replace", "repair", "fix", "torque", "install"],
    "ev-assistant": ["ev", "electric", "hybrid", "charging", "charge port", "high voltage", "e:hev", "phev", "battery pack", "range"],
    "diesel-specialist": ["diesel", "dpf", "egr", "adblue", "glow plug", "i-dtec", "tdi", "cdti", "regen"],
    "tire-wheel-advisor": ["tyre", "tire", "tpms", "wheel", "puncture", "alignment"],
    "body-paint-assistant": ["dent", "scratch", "paint", "rust", "panel", "bodywork"],
    "car-audio-electronics": ["radio", "stereo", "infotainment", "speaker", "amplifier", "dash cam", "parasitic", "accessory"],
    "repair-estimate-reviewer": ["invoice", "quote", "estimate", "garage bill"],
    "service-intake-assistant": ["intermittent", "sometimes", "garage visit"],
    "vehicle-recall-checker": ["recall", "campaign", "airbag", "takata", "service bulletin", "tsb"],
    "used-car-inspector": ["buying", "inspection", "used car", "pre-purchase"],
    "towing-trailer-advisor": ["tow", "trailer", "hitch", "caravan"],
    "motorcycle-mechanic": ["motorcycle", "motorbike", "scooter"],
    "classic-car-restorer": ["classic", "carburettor", "carburetor", "points ignition"],
    "commercial-vehicle-assistant": ["truck", "lorry", "hgv", "air brake", "van fleet"],
    "vehicle-maintenance-planner": ["service due", "maintenance", "service history", "oil change"],
}


def build_knowledge() -> None:
    sk = Path(SOURCES["SKILLS"])
    kdir = OUT / "knowledge"
    kdir.mkdir(parents=True, exist_ok=True)
    vd = sk / "vehicle-diagnostics" / "references"
    trees = []
    if vd.exists():
        for fname, key in (("diagnostic-trees.md", "trees"), ("ev-diagnostic-trees.md", "ev_trees"),
                           ("obd2-guide.md", "obd2")):
            p = vd / fname
            if p.exists():
                secs = md_sections(p.read_text(encoding="utf-8"))
                (kdir / f"{key}.json").write_text(json.dumps(
                    {"source": f"K0rsantan/vehicle-diagnostics references/{fname}", "sections": secs}, indent=1))
                trees.append(key)
        for fname in ("ev-safety-and-scope.md",):
            p = vd / fname
            if p.exists():
                (kdir / "ev_safety.json").write_text(json.dumps(
                    {"source": f"K0rsantan/vehicle-diagnostics references/{fname}", "text": p.read_text(encoding="utf-8")[:6000]}))
        ev = sk / "vehicle-diagnostics" / "data" / "ev_fault_families.json"
        if ev.exists():
            (OUT / "ev_faults.json").write_text(json.dumps(
                {"source": "K0rsantan/vehicle-diagnostics data/ev_fault_families.json",
                 "families": json.loads(ev.read_text(encoding="utf-8"))}, separators=(",", ":")))
    else:
        log(f"WARNING vehicle-diagnostics skill not found under {sk}")

    skills = {}
    for name, words in SKILL_ROUTES.items():
        p = sk / name / "README.md"
        if p.exists():
            skills[name] = {"words": words, "text": readme_core(p.read_text(encoding="utf-8")),
                            "source": f"shoka-jp/automotive-ai-skills skills/{name}"}
    (kdir / "skills.json").write_text(json.dumps(skills, indent=1))
    log(f"knowledge: {trees} + {len(skills)} specialist skills")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    meta = build_dtcs()
    build_honda()
    build_makers()
    build_knowledge()
    manifest = {"built_from": SOURCES, "dtc_codes": meta["codes"]}
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=1))
    log("done -> " + str(OUT))


if __name__ == "__main__":
    main()
