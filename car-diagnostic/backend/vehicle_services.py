"""Official vehicle data (NHTSA) and read-only OBD through car-use.

Privacy: VIN decoding sends only the first 11 characters (manufacturer,
vehicle descriptor, check digit, model year, plant). The serial number is
never sent anywhere.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import urllib.error
import urllib.parse
import urllib.request

UA = {"User-Agent": "car-diagnostic/1.0"}
VPIC = "https://vpic.nhtsa.dot.gov/api/vehicles"
RECALLS = "https://api.nhtsa.gov/recalls/recallsByVehicle"
COMPLAINTS = "https://api.nhtsa.gov/complaints/complaintsByVehicle"


class ServiceError(Exception):
    pass


def _get(url: str, timeout: int = 15) -> dict:
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read())
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
        raise ServiceError(f"NHTSA could not be reached ({getattr(e, 'reason', e)})") from e


def decode_vin_prefix(vin: str) -> dict:
    vin = re.sub(r"[^A-HJ-NPR-Z0-9]", "", vin.upper())
    if len(vin) < 11:
        raise ServiceError("At least the first 11 VIN characters are needed")
    partial = vin[:11] + "******"  # serial masked before it leaves this machine
    d = _get(f"{VPIC}/DecodeVinValuesExtended/{urllib.parse.quote(partial)}?format=json")
    r = (d.get("Results") or [{}])[0]
    keep = ["Make", "Model", "ModelYear", "Trim", "Series", "BodyClass", "DisplacementL", "EngineCylinders",
            "EngineModel", "FuelTypePrimary", "ElectrificationLevel", "TransmissionStyle", "DriveType",
            "PlantCountry", "Manufacturer", "VehicleType", "ErrorText"]
    return {"source": "NHTSA vPIC (DecodeVinValuesExtended), first 11 VIN characters only",
            "url": "https://vpic.nhtsa.dot.gov/decoder/",
            "fields": {k: r.get(k) for k in keep if r.get(k) not in (None, "", "Not Applicable")}}


def recalls(make: str, model: str, year: str) -> dict:
    q = urllib.parse.urlencode({"make": make, "model": model, "modelYear": year})
    d = _get(f"{RECALLS}?{q}")
    items = [{"campaign": x.get("NHTSACampaignNumber"), "component": x.get("Component"),
              "summary": (x.get("Summary") or "")[:600], "consequence": (x.get("Consequence") or "")[:400],
              "remedy": (x.get("Remedy") or "")[:300], "date": x.get("ReportReceivedDate")}
             for x in d.get("results", [])]
    return {"source": "NHTSA recalls API (US-market campaigns)",
            "url": f"https://www.nhtsa.gov/recalls?{q}", "count": len(items), "items": items[:25]}


def complaints(make: str, model: str, year: str) -> dict:
    q = urllib.parse.urlencode({"make": make, "model": model, "modelYear": year})
    d = _get(f"{COMPLAINTS}?{q}")
    comps: dict[str, int] = {}
    for x in d.get("results", []):
        for c in (x.get("components") or "").split(","):
            c = c.strip()
            if c:
                comps[c] = comps.get(c, 0) + 1
    top = sorted(comps.items(), key=lambda kv: -kv[1])[:12]
    return {"source": "NHTSA complaints API (owner reports, unverified by NHTSA)",
            "url": f"https://www.nhtsa.gov/vehicle/{year}/{urllib.parse.quote(make)}/{urllib.parse.quote(model)}",
            "count": len(d.get("results", [])), "by_component": [{"component": c, "count": n} for c, n in top]}


# --------------------------------------------------------------------- car-use
# One fixed, read-only script. The browser never sends code: it only picks a
# simulator scenario or the configured adapter.
OBD_SCRIPT = r'''
import json
out = {}
def safe(name, fn):
    try:
        out[name] = fn()
    except Exception as e:
        out[name] = {"error": str(e)[:200]}
safe("vehicle", lambda: car().describe())
safe("vin", lambda: vin_info())
safe("dtcs", lambda: dtcs())
safe("freeze_frame", lambda: freeze_frame())
safe("readiness", lambda: readiness())
def live():
    names = ["rpm","speed","coolant","load","stft1","ltft1","battery","iat","maf","throttle","o2_b1s1","o2_b1s2"]
    vals = {}
    for n in names:
        try:
            r = read(n)
            vals[n] = {"value": getattr(r, "value", None), "unit": getattr(r, "unit", "")}
        except Exception as e:
            vals[n] = {"value": None, "unit": "", "note": str(e)[:80]}
    return vals
safe("live", live)
safe("maker", lambda: maker_info())
print("@@JSON@@" + json.dumps(out, default=str))
'''

SCENARIO_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,40}$")


def caruse_path() -> str | None:
    return shutil.which("car-use")


def obd_scenarios() -> list[dict]:
    exe = caruse_path()
    if not exe:
        return []
    r = subprocess.run([exe, "scenarios"], capture_output=True, text=True, timeout=30)
    out = []
    for line in r.stdout.splitlines():
        parts = line.split(None, 1)
        if len(parts) == 2 and SCENARIO_RE.match(parts[0]):
            out.append({"id": parts[0], "label": parts[1].strip()})
    return out


def obd_snapshot(scenario: str | None) -> dict:
    exe = caruse_path()
    if not exe:
        raise ServiceError("car-use is not installed. Install with: uv tool install git+https://github.com/october-dev/car-use")
    args = [exe]
    if scenario:
        if not SCENARIO_RE.match(scenario):
            raise ServiceError("Invalid scenario name")
        args += ["--sim", scenario]
    r = subprocess.run(args, input=OBD_SCRIPT, capture_output=True, text=True, timeout=120)
    marker = r.stdout.rfind("@@JSON@@")
    if marker < 0:
        raise ServiceError("car-use did not return data: " + (r.stderr or r.stdout)[-400:])
    raw = r.stdout[marker + 8:]
    # Mask the serial part of any full VIN before it leaves this process.
    raw = re.sub(r"\b([A-HJ-NPR-Z0-9]{11})[A-HJ-NPR-Z0-9]{6}\b", r"\1******", raw)
    data = json.loads(raw)
    if isinstance(data.get("vin"), dict):
        data["vin"].pop("serial", None)  # the serial number is the identifying part
    data["read_only"] = True
    data["source"] = "car-use (read-only: describe, vin_info, dtcs, freeze_frame, readiness, read)"
    return data
