"""AI providers for the local server.

Claude is the primary provider (Anthropic Python SDK; credentials from
ANTHROPIC_API_KEY or an `ant auth login` profile). Gemini is a fallback
for environments that only have a Gemini key (GEMINI_API_KEY).

Every provider exposes:
  json(prompt, images, schema)  -> dict     structured answer
  research(query)               -> {text, sources:[{title,url}]}
Sources come only from the provider's real search results, never from the
model's own text.
"""
from __future__ import annotations

import base64
import json
import os
import re
import urllib.error
import urllib.request

CLAUDE_MODEL = os.environ.get("DIAG_CLAUDE_MODEL", "claude-opus-5-5")
GEMINI_MODEL = os.environ.get("DIAG_GEMINI_MODEL", "gemini-flash-latest")


class AIError(Exception):
    pass


def _parse_json(text: str):
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    m = re.search(r"```(?:json)?\s*(.*?)```", text, re.S)
    if m:
        try:
            return json.loads(m.group(1))
        except json.JSONDecodeError:
            pass
    start = min([i for i in (text.find("{"), text.find("[")) if i >= 0], default=-1)
    end = max(text.rfind("}"), text.rfind("]"))
    if start >= 0 and end > start:
        return json.loads(text[start:end + 1])
    raise AIError("The model did not return JSON")


# --------------------------------------------------------------------- Claude
class ClaudeProvider:
    name = "claude"

    def __init__(self):
        import anthropic  # imported lazily so the server runs without it
        self.anthropic = anthropic
        self.client = anthropic.Anthropic()
        self.model = CLAUDE_MODEL

    def _content(self, prompt: str, images):
        blocks = []
        for img in images or []:
            blocks.append({"type": "image", "source": {"type": "base64", "media_type": img["mime"], "data": img["data"]}})
        blocks.append({"type": "text", "text": prompt})
        return blocks

    def _call(self, **kw):
        a = self.anthropic
        try:
            with self.client.beta.messages.stream(
                model=self.model,
                max_tokens=kw.pop("max_tokens", 32000),
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
                **kw,
            ) as stream:
                msg = stream.get_final_message()
        except a.AuthenticationError as e:
            raise AIError("Claude credentials were rejected. Run `ant auth login` or set ANTHROPIC_API_KEY.") from e
        except a.RateLimitError as e:
            raise AIError("Claude rate limit reached. Try again shortly.") from e
        except a.BadRequestError as e:
            raise AIError(f"Claude rejected the request: {e.message}") from e
        except a.APIStatusError as e:
            raise AIError(f"Claude API error {e.status_code}: {e.message}") from e
        except a.APIConnectionError as e:
            raise AIError("Could not reach the Claude API.") from e
        if msg.stop_reason == "refusal":
            raise AIError("Claude declined this request.")
        return msg

    def json(self, prompt: str, images=None, schema=None, effort: str = "high"):
        kw = dict(messages=[{"role": "user", "content": self._content(prompt, images)}],
                  output_config={"effort": effort})
        if schema:
            kw["output_config"]["format"] = {"type": "json_schema", "schema": schema}
        msg = self._call(**kw)
        if msg.stop_reason == "max_tokens":
            raise AIError("The answer was cut short; try with fewer attachments.")
        text = "".join(b.text for b in msg.content if b.type == "text")
        return _parse_json(text)

    def research(self, query: str):
        messages = [{"role": "user", "content": query}]
        tools = [{"type": "web_search_20260318", "name": "web_search", "max_uses": 6}]
        sources, texts = [], []
        for _ in range(4):  # resume pause_turn a few times at most
            msg = self._call(messages=messages, tools=tools, output_config={"effort": "medium"}, max_tokens=16000)
            for b in msg.content:
                if b.type == "web_search_tool_result" and isinstance(b.content, list):
                    for r in b.content:
                        if getattr(r, "type", "") == "web_search_result":
                            sources.append({"title": r.title, "url": r.url})
                elif b.type == "text":
                    texts.append(b.text)
            if msg.stop_reason != "pause_turn":
                break
            messages.append({"role": "assistant", "content": msg.content})
        return {"text": "\n".join(texts).strip(), "sources": _dedupe(sources)}


# --------------------------------------------------------------------- Gemini
class GeminiProvider:
    name = "gemini"

    def __init__(self):
        self.key = os.environ["GEMINI_API_KEY"]
        self.model = GEMINI_MODEL

    def _post(self, body: dict) -> dict:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                     headers={"Content-Type": "application/json", "x-goog-api-key": self.key})
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            raise AIError(f"Gemini API error {e.code}: {e.read()[:300].decode(errors='replace')}") from e
        except urllib.error.URLError as e:
            raise AIError(f"Could not reach the Gemini API: {e.reason}") from e

    def _parts(self, prompt, images):
        parts = [{"inline_data": {"mime_type": i["mime"], "data": i["data"]}} for i in images or []]
        parts.append({"text": prompt})
        return parts

    def json(self, prompt: str, images=None, schema=None, effort: str = "high"):
        if schema:
            prompt += "\n\nReturn ONLY one JSON object matching this JSON Schema:\n" + json.dumps(schema)
        body = {"contents": [{"role": "user", "parts": self._parts(prompt, images)}],
                "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2}}
        d = self._post(body)
        try:
            text = "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"])
        except (KeyError, IndexError) as e:
            raise AIError("Gemini returned no answer: " + json.dumps(d)[:300]) from e
        return _parse_json(text)

    def research(self, query: str):
        body = {"contents": [{"role": "user", "parts": [{"text": query}]}], "tools": [{"google_search": {}}]}
        d = self._post(body)
        cand = (d.get("candidates") or [{}])[0]
        text = "".join(p.get("text", "") for p in cand.get("content", {}).get("parts", []))
        sources = []
        for ch in cand.get("groundingMetadata", {}).get("groundingChunks", []):
            w = ch.get("web") or {}
            if w.get("uri"):
                sources.append({"title": w.get("title") or w["uri"], "url": w["uri"]})
        return {"text": text.strip(), "sources": _dedupe(sources)}


def _dedupe(sources):
    seen, out = set(), []
    for s in sources:
        if s["url"] not in seen and s["url"].startswith("https://"):
            seen.add(s["url"])
            out.append(s)
    return out[:12]


def _claude_credentials_present() -> bool:
    if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN"):
        return True
    return os.path.isdir(os.path.expanduser("~/.config/anthropic"))


class ReplayProvider:
    """TEST ONLY: answers from tests/fixtures/replay.json. Enabled solely by DIAG_AI_PROVIDER=replay."""
    name = "replay"
    model = "TEST FIXTURES (not a real AI)"

    def __init__(self):
        import json as _j, re as _re
        self._re = _re
        path = os.path.join(os.path.dirname(__file__), "..", "tests", "fixtures", "replay.json")
        with open(path, encoding="utf-8") as f:
            self._data = _j.load(f)

    def json(self, prompt: str, images=None, schema=None, effort: str = "high"):
        import copy
        task = "image" if "TASK: Analyse image" in prompt else "document" if "TASK: Extract diagnostic evidence" in prompt else "diagnosis"
        for r in self._data["rules"]:
            if r["task"] == task and self._re.search(r["match"], prompt, self._re.I):
                return copy.deepcopy(self._data[r["file"]])
        raise AIError("No replay fixture matches")

    def research(self, query: str):
        return {"text": "", "sources": []}


def get_provider():
    """Claude when its SDK and credentials are available, else Gemini, else None."""
    want = os.environ.get("DIAG_AI_PROVIDER", "auto").lower()
    if want == "replay":
        return ReplayProvider()
    if want in ("auto", "claude") and _claude_credentials_present():
        try:
            return ClaudeProvider()
        except Exception:  # SDK missing or unusable
            if want == "claude":
                raise
    if want in ("auto", "gemini") and os.environ.get("GEMINI_API_KEY"):
        return GeminiProvider()
    return None


def decode_images(images):
    """Validate the base64 images the browser sent."""
    out = []
    for i in images or []:
        mime = i.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp", "image/gif"):
            raise AIError(f"Unsupported image type {mime}")
        base64.b64decode(i["data"][:64] + "==", validate=False)
        out.append({"mime": mime, "data": i["data"]})
    return out
