# Server

`worker.js` runs on Cloudflare Pages (project `ezzie-cafe`) and handles everything under `/api/`. Data is in a D1 database, binding `DB`, made with `schema.sql`.

Two secrets are set on the Pages project and are not in this repository:

- `PEPPER`: a long random text mixed into every password hash. Changing it makes all passwords invalid.
- `SETUP`: the SHA-256 of the owner's recovery code (capital letters and numbers only).

To run it on a computer: copy `site/` to a folder, add `worker.js` as `_worker.js` and `routes.json` as `_routes.json`, then use `wrangler pages dev` with a local D1 database.

Without this server the site still works as a demo that saves in one browser.

## Delivery

Run `migrate-4.sql` once. A customer's request waits in `asks` until the cashier accepts it; then it becomes a normal order. Phone, address and pin are erased at delivery. The rules (fees, distance, smallest order) are in `meta` under `dlv`. The map data is made by `tools/make_town.py` from Overture Maps (© OpenStreetMap contributors, ODbL).

## Senior and PWD discount

20% off the lines marked for the senior or PWD, or off their share of shared food. With `vat` = 1 in `meta` the 12% VAT comes out first (RMC 38-2012).

## What gets erased

`tidy()` runs at most once an hour: contact details after a day, names after 30 days. The privacy note in `index.html` promises these times, so change both together. D1 keeps its own restore copies for 7 days (free plan) or 30 days (paid).

## Alerts on a locked phone

Run `migrate-5.sql` once. iPhones only allow web alerts from the Home Screen, and that app has its own memory. So Safari and the Home Screen app share a random phone id (`dev`, passed as `/?d=`), and `phones` keeps one push address per id. Any order opened in Safari then also alerts the Home Screen app. The manifest has no `start_url` on purpose: the icon must open the address with the id.
