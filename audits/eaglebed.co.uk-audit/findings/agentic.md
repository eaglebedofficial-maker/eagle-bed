# Agent readiness (agentic) - eaglebed.co.uk - checked 2026-11-29

Browser sandbox note: Chromium ran without its sandbox (tooling runs as root); agent_ux_check rendered pages unsandboxed.

## Scores
- Lighthouse Agentic Browsing: NOT MEASURED (X/N unavailable). PSI mobile and desktop both returned HTTP 429 (shared daily quota, no API key). No percentage given.
- Agent-UX heuristic (separate from Lighthouse): home 100/100, product page (cambridge-storage-panel-bed-frame) 100/100, status complete. 0 unnamed interactive nodes in the a11y tree (home 1119 nodes, 127 interactive, 49 buttons; PDP 1234 nodes, 151 interactive, 76 buttons).
- Area score: 80/100.

## What already works
- Server-rendered: 1261 words without JS; unknown URLs return real 404 (no catch-all).
- robots.txt: reachable, `User-agent: *` Allow /, cart/checkout/account/orders disallowed, references /agents.md, /.well-known/ucp and /api/ucp/mcp, sitemap declared.
- /agents.md (Shopify-managed) and /sitemap_agentic_discovery.xml (200, lists only /agents.md).
- /.well-known/ucp: valid JSON, version 2026-08-25, 13 capabilities (checkout, cart, catalog search/lookup, fulfillment, discount, order, identity linking), 0 structural issues (ucp_check.py). Home responds with `Link: </.well-known/ucp>; rel="ucp"`.
- UCP MCP endpoint https://www.eaglebed.co.uk/api/ucp/mcp answers JSON-RPC tools/list (get_checkout etc.) - live.
- OAuth protected-resource and authorization-server metadata present and valid (RFC 9728 / 8414).
- llms.txt and llms-full.txt both 200 text/markdown; Lighthouse llms.txt rule: pass.
- WebMCP: Shopify's platform script feature-detects navigator.modelContext.registerTool on the PDP (draft W3C CG proposal, checked 2026-09-23). Not testable at runtime here (no Chromium with WebMCP).
- PDP semantics: Size options are native radio inputs in a `<fieldset class="eb3d-opt"><legend>Size`; quantity input has aria-label; add-to-basket is a real `<button type="submit" name="add">`; search input labelled.
- Access policy: training = no named rules (falls to `*` Allow); search = allowed (`*`), Googlebot etc. not blocked; user-triggered (ChatGPT-User, Claude-User, Perplexity-User, Google-Agent) = not blocked; vendor behaviour varies (Claude-User honours robots, Perplexity-User/Google-Agent generally ignore).

## Findings
1. [Medium] UCP profile advertises the myshopify.com host, not the custom domain. /.well-known/ucp lists endpoint `https://0whctf-mu.myshopify.com/api/ucp/mcp` and supported_versions URLs on that host, while robots.txt and agents.md say `https://www.eaglebed.co.uk/api/ucp/mcp`. Agents following the profile reach a host that is not the brand domain (unreachable from this sandbox, HTTP 403 by proxy, so not verified). Fix: platform-generated; check Shopify admin > Settings > Domains that www.eaglebed.co.uk is the primary domain, then recheck; otherwise raise with Shopify Support. Not editable in theme.
2. [Medium] llms.txt is a byte-for-byte copy of agents.md (Shopify shop-skill instructions), not a site map for LLMs: no H1 about Eagle Bed products, no links to collections, delivery, returns, size guide. 10 "malformed-link" format warnings (bare URLs in policies list). Fix: Shopify cannot serve a custom /llms.txt natively; options are a URL redirect/app proxy, or accept as is. Low-effort improvement: none in theme; treat as opportunity (Google ignores llms.txt).
3. [Medium] Lighthouse Agentic Browsing could not be scored. Fix: add a Google API key (`/seo google setup`) or rerun after quota reset: `lighthouse_agentic.py https://www.eaglebed.co.uk --strategy both --json`.
4. [Low] No Content-Signal line in robots.txt (draft, Cloudflare Content Signals Policy, checked 2026-09-23; Google does not act on it). robots.txt is Shopify-generated: add via theme `templates/robots.txt.liquid` only if you want to state e.g. `Content-Signal: search=yes, ai-input=yes, ai-train=no`. No named AI groups either; policy is "everything allowed" by default. Decide deliberately.
5. [Low] No Markdown delivery: `Accept: text/markdown` on a PDP returns text/html; /products/x.md is 404; /index.md returns HTML. Opportunity only. Note `/products/<handle>.json` (200) and `.js` give structured product data already.
6. [Low] WebMCP form annotations: 2 forms (/search, newsletter eb3d-news-form) lack toolname/tooldescription attributes; 0 first-party registerTool calls. Draft standard; opportunity only. Theme: theme/layout/theme.liquid or the search/newsletter sections.
7. [Low] PDP radio inputs are bound to a placeholder form (`form="eb3d-noop-template--...__main"`, 5 noop forms); 6 inputs flagged "without aria" by the heuristic although each radio has an id and the fieldset has a legend. Confirm labels are `<label for>` associated; agents using the a11y tree scored 0 unnamed nodes, so impact is low. The Bold (bcpo) options app markup was not present in server HTML (98 "Bold" string hits are CSS/JS, no bcpo-specific inputs found); I could not verify the app's rendered selectors for custom options. Recommend a manual render check of a PDP with bcpo options.
8. [Info] No /.well-known/ai-catalog.json, api-catalog, agent-card.json, mcp, mcp.json (all 404); SKILL.md not on-site (agents.md points at shop.com/SKILL.md). Absence is an opportunity, not a defect; ai-catalog is a draft.

## Standards status (facts dated 2026-09-23 in plugin vendor matrix)
WebMCP: W3C CG draft. Content-Signal: Cloudflare/IETF draft. ai-catalog.json: draft. UCP: open protocol, Shopify-implemented, versioned 2026-08-25. llms.txt: community proposal, Google ignores. No ranking/citation/traffic claims.
