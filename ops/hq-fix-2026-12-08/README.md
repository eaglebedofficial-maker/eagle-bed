# HQ artifact fix, 8 Dec 2026

Owner reported Eagle Bed HQ "not working". Published as version 1796722575-c81c (v63).

Faults found
1. Shopify retired two connector tools the page still called: `run-analytics-query` (all ShopifyQL:
   Business pulse, CEO scoreboard, sales funnel, agents' analytics tool) and `search_products`
   (product search, Cinema Studio bed finder, agents' product tool). Every call failed.
2. Two top-level functions were both named `renderCmd` (office command-centre table and CEO tab).
   The later one won, so the Agents table and the stats strip on the Office tab were always empty.

Fixes
- `shopifyQL()` now runs through `graphql_query` -> `shopifyqlQuery`, converting rows (now objects
  keyed by column) back to arrays, and surfacing parseErrors.
- `shopifyProducts()` now uses a `graphql_query` products query returning the same fields.
- Office renderer renamed `renderCC`; callers updated. CEO tab keeps `renderCmd`.
- Capability declaration: Shopify tools reduced to graphql_query + graphql_mutation.

Checked: syntax, page start in the viewer, Agents table populated, CEO tab draws; both new
queries ran against the live store.
