#!/usr/bin/env python3
"""AI Car Diagnostic - local server.

Serves the web app and the endpoints that need this machine:
  GET  /api/health             what is available (AI provider, OBD, data)
  POST /api/ai                 {prompt, images?, schema?, effort?}  -> {result}
  POST /api/research           {query}                              -> {text, sources}
  POST /api/vin                {vin}  (only the first 11 chars are sent on)
  POST /api/recalls            {make, model, year}                  -> recalls + complaint summary
  POST /api/obd                {scenario?}  read-only car-use snapshot
  GET  /api/obd/scenarios

Run:  python3 server.py  [--port 8765]
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import threading
import time
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from backend import ai as ai_mod  # noqa: E402
from backend import vehicle_services as vs  # noqa: E402

WEB = ROOT / "web"
MAX_BODY = 40 * 1024 * 1024

_provider = None
_provider_lock = threading.Lock()
_scenarios_cache: dict = {}


def provider():
    global _provider
    with _provider_lock:
        if _provider is None:
            _provider = ai_mod.get_provider()
        return _provider


class Handler(SimpleHTTPRequestHandler):
    server_version = "CarDiagnostic/1.0"

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(WEB), **kw)

    def log_message(self, fmt, *args):  # quieter log, no request bodies
        sys.stderr.write("%s %s\n" % (self.log_date_time_string(), fmt % args))

    def end_headers(self):
        if self.path.startswith("/data/"):
            self.send_header("Cache-Control", "public, max-age=3600")
        super().end_headers()

    # ------------------------------------------------------------ helpers
    def _json(self, code: int, obj) -> None:
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ValueError("Request too large")
        return json.loads(self.rfile.read(n) or b"{}")

    # ------------------------------------------------------------ routes
    def do_GET(self):
        if self.path == "/api/health":
            p = provider()
            return self._json(200, {
                "mode": "local",
                "ai": {"provider": p.name if p else None, "model": getattr(p, "model", None),
                       "research": bool(p)},
                "obd": {"available": bool(vs.caruse_path())},
                "nhtsa": True,
            })
        if self.path == "/api/obd/scenarios":
            if "list" not in _scenarios_cache:
                _scenarios_cache["list"] = vs.obd_scenarios()
            return self._json(200, {"scenarios": _scenarios_cache["list"]})
        if self.path.startswith("/api/"):
            return self._json(404, {"error": "not found"})
        return super().do_GET()

    def do_POST(self):
        try:
            body = self._body()
        except (ValueError, json.JSONDecodeError) as e:
            return self._json(400, {"error": str(e)})
        t0 = time.time()
        try:
            if self.path == "/api/ai":
                p = provider()
                if not p:
                    return self._json(503, {"error": "No AI provider configured. Run `ant auth login` or set ANTHROPIC_API_KEY (or GEMINI_API_KEY)."})
                images = ai_mod.decode_images(body.get("images"))
                result = p.json(str(body.get("prompt", ""))[:400000], images, body.get("schema"),
                                body.get("effort", "high"))
                return self._json(200, {"result": result, "provider": p.name, "model": p.model,
                                        "ms": int((time.time() - t0) * 1000)})
            if self.path == "/api/research":
                p = provider()
                if not p:
                    return self._json(503, {"error": "No AI provider configured for web research."})
                return self._json(200, p.research(str(body.get("query", ""))[:4000]))
            if self.path == "/api/vin":
                return self._json(200, vs.decode_vin_prefix(str(body.get("vin", ""))))
            if self.path == "/api/recalls":
                mk, md, yr = (str(body.get(k, "")).strip() for k in ("make", "model", "year"))
                if not (mk and md and yr.isdigit()):
                    return self._json(400, {"error": "make, model and year are required"})
                out = {"recalls": None, "complaints": None, "errors": []}
                for key, fn in (("recalls", vs.recalls), ("complaints", vs.complaints)):
                    try:
                        out[key] = fn(mk, md, yr)
                    except vs.ServiceError as e:
                        out["errors"].append(str(e))
                return self._json(200, out)
            if self.path == "/api/obd":
                scen = body.get("scenario") or None
                return self._json(200, vs.obd_snapshot(scen))
        except ai_mod.AIError as e:
            return self._json(502, {"error": str(e)})
        except vs.ServiceError as e:
            return self._json(502, {"error": str(e)})
        except Exception as e:  # keep the server alive, report the failure
            return self._json(500, {"error": f"{type(e).__name__}: {e}"})
        return self._json(404, {"error": "not found"})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", 8765)))
    ap.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    args = ap.parse_args()
    if not (WEB / "data" / "dtc" / "P.json").exists():
        print("Data not built yet. Run: python3 tools/build_data.py", file=sys.stderr)
    srv = ThreadingHTTPServer((args.host, args.port), Handler)
    p = provider()
    print(f"AI Car Diagnostic on http://{args.host}:{args.port}  (AI: {p.name + ' ' + p.model if p else 'none'}, "
          f"car-use: {'yes' if vs.caruse_path() else 'no'})", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
