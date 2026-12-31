# Server

`worker.js` runs on Cloudflare Pages (project `ezzie-cafe`) and handles everything under `/api/`. Data is in a D1 database, binding `DB`, made with `schema.sql`.

Two secrets are set on the Pages project and are not in this repository:

- `PEPPER`: a long random text mixed into every password hash. Changing it makes all passwords invalid.
- `SETUP`: the SHA-256 of the owner's recovery code (capital letters and numbers only).

To run it on a computer: copy `site/` to a folder, add `worker.js` as `_worker.js` and `routes.json` as `_routes.json`, then use `wrangler pages dev` with a local D1 database.

Without this server the site still works as a demo that saves in one browser.

## Delivery

Run `migrate-4.sql` once. A customer's request waits in `asks` until the cashier accepts it; then it becomes a normal order. Phone, address and pin are erased at delivery. The rules (fees, distance, smallest order) are in `meta` under `dlv`. The map data is made by `tools/make_town.py` from Overture Maps (© OpenStreetMap contributors, ODbL).
