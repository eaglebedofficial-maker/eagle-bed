# AI Car Diagnostic

An evidence-first vehicle diagnostic web app. Add photos, documents (PDF, TXT, CSV, JSON), voice notes,
trouble codes and a vehicle profile, and get a diagnosis that shows its safety level, its evidence, a
confidence figure with reasons, ranked causes, tests, repair, parts, UK cost and sources. A report can
be exported as a PDF.

It runs in three modes from the same front end (`web/`):

| Mode | How | AI | Web research, NHTSA, live OBD |
|---|---|---|---|
| Local server (full) | `server.py` | Claude (or Gemini) | yes |
| Claude artifact | published page | Claude on your claude.ai account | no (installed databases only) |
| Offline | open with no AI | none: database results only | no |

## Run it (local server, full features)

```bash
cd car-diagnostic
python3 -m venv .venv
.venv/bin/pip install anthropic
python3 tools/build_data.py          # rebuilds web/data/ (already built and committed)
ant auth login                       # or: export ANTHROPIC_API_KEY=...
.venv/bin/python server.py           # http://127.0.0.1:8765
```

`server.py --port 9000` changes the port. `DIAG_AI_PROVIDER=claude|gemini|auto` picks the AI
(`GEMINI_API_KEY` for Gemini).

Rebuilding `web/data/` needs the source datasets. Their default paths can be overridden with
environment variables:

- `/root/dtc-database` (`DTC_DATABASE`)
- `/root/vehicle-db` (`VEHICLE_DB`)
- `/root/opendbc` with its DBC generator run (`OPENDBC`)
- the installed skills (`SKILLS_DIR`)
- car-use maker packs (`CARUSE_PACKS`)

Live OBD reading needs the `car-use` CLI on PATH. It is read-only: it never clears codes, flashes or
codes modules, or controls the car.

## Tests

```bash
node --test tests/*.test.mjs                                   # pipeline and safeguards (23 tests)
DIAG_AI_PROVIDER=replay .venv/bin/python server.py --port 8765 &
node tests/e2e.mjs http://127.0.0.1:8765 ./shots               # browser end-to-end (Playwright)
```

`DIAG_AI_PROVIDER=replay` answers from `tests/fixtures/replay.json`. Those answers are labelled TEST
FIXTURE and deliberately include errors (a fabricated source, a torque figure, an unverified part
number, overconfidence, a too-low safety level) so the tests can prove the safeguards catch them.
It is never used outside tests.

## Safeguards (deterministic, not left to the AI)

- **Safety:** a rules engine sets a minimum safety level from symptoms, codes and lamps, and the
  AI cannot lower it.
- **Evidence gate:** a vague case with no codes, photos or documents gets requests for evidence,
  not a guessed diagnosis.
- **Confidence limits:** confidence is capped when the vehicle is unknown, there is no objective
  evidence, evidence conflicts, no code meaning is verified, attachments failed, or nothing has
  been measured. Cause percentages appear only when there is objective evidence.
- **DTC meanings:** these come only from the installed databases, and manufacturer-specific codes
  need a make match.
- **Unverified details:** torque figures and part numbers that don't come from your documents are
  flagged, and citations to sources that were not consulted are removed.
- **Privacy:** the full VIN is never stored or sent; only the first 11 characters are kept.
  The registration is never sent.
