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

## Telling the customer

Run `migrate-6.sql` once (`migrate-5.sql` made columns that are no longer used). A customer may leave a number and pick WhatsApp or SMS (`orders.via`). The kitchen button opens the message already written, on the café's own WhatsApp or phone, and staff press send. `sms` = 0 in `meta` hides SMS. Android phones can also get a web alert for one order.

## Order links and receipts

Every order has its own address, `/#order/JSIJF2` (the code without `EZ-`). Prices are kept with each line (`p`) so an old receipt never changes. `receipt.js` makes one drawing for the screen, printer, PDF and picture. Keep the title "Order Receipt" and the BIR line: only a system registered with the BIR may print "Invoice" or "Official Receipt".

## Email

Run `migrate-7.sql` once. The café's own Gmail sends the emails through a small Google Apps Script web app (100 a day on a free account). The owner makes it in Owner, Customers; its link and key are in `meta` under `mail`. Without it, staff send from a Gmail window. `MAILMOCK` is only for local tests.

## Speed

`tools/pack_avif.py` makes a small .avif next to every .webp; newer phones get it, older ones keep the .webp (`EZI` and `EZSRC` in index.html). Run it again after changing a picture. Drawings use `EZLOOP`, so they stop when they are off the screen.
