/* Reads the order QR with the camera inside our own page. On iPhone this matters: the camera app opens links in Safari or in its own small browser,
   and neither can send alerts. Scanned here, the order stays in the Home Screen app, which can. */
window.EZSCAN = (() => {
const $ = i => document.getElementById(i), O = window.EZORDER; let stream = null, busy = false, det = null, lib = null, on = false; const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
const load = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = () => ok(window.jsQR); s.onerror = () => { lib = null; no(Error('no reader')) }; document.head.append(s) });
const codeOf = t => (/(?:[?&]s=|^)(EZ-[A-Z0-9]{5,8})\b/i.exec(String(t || '').trim()) || [])[1];
const say = t => $('scmsg').textContent = t;
async function read(src, w, h) { if (!w || !h) return ''; const k = Math.min(1, 900 / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k); g.drawImage(src, 0, 0, cv.width, cv.height); if (det) { try { const r = await det.detect(cv); if (r[0]) return r[0].rawValue } catch { det = null } } const q = await load(), d = g.getImageData(0, 0, cv.width, cv.height); return q(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' })?.data || '' }
function found(t) { const c = codeOf(t); if (!c) { if (t) say('That is not an Ezzie order QR. Try the one on the cashier\'s screen.'); return false } navigator.vibrate?.(60); close(); O.open(c); return true }
async function look() { const v = $('scv'); if (!on) return; if (v.readyState >= 2 && !busy) { busy = true; try { if (found(await read(v, v.videoWidth, v.videoHeight))) return } catch { say('The QR reader could not load. Type the code instead.') } finally { busy = false } } if (on) setTimeout(look, 140) }
function close() { on = false; stream?.getTracks().forEach(t => t.stop()); stream = null; const v = $('scv'); v.srcObject = null; if ($('scan').open) $('scan').close() }
async function open() {
  if (on) return; on = true; say('Point at the QR on the cashier\'s screen.'); $('scan').classList.remove('nocam'); $('scan').showModal(); load().catch(() => { }); try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) det = new BarcodeDetector({ formats: ['qr_code'] }) } catch { }
  try { if (!navigator.mediaDevices?.getUserMedia) throw Error('none'); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); if (!on) return s.getTracks().forEach(t => t.stop()); stream = s; const v = $('scv'); v.srcObject = s; await v.play(); look() } catch (e) { if (!on) return; $('scan').classList.add('nocam'); say(e.name === 'NotAllowedError' ? 'The camera is blocked. Take a photo of the QR, or type the code under it.' : 'The camera did not open. Take a photo of the QR, or type the code under it.') }
}
document.addEventListener('click', e => { if (e.target.closest('[data-scan]')) open(); if (e.target.closest('#scx')) close() });
document.addEventListener('change', async e => { if (e.target.id !== 'scf') return; const f = e.target.files[0]; e.target.value = ''; if (!f) return; say('Reading the photo…'); const i = new Image(), u = URL.createObjectURL(f); i.src = u; try { await i.decode(); if (!found(await read(i, i.naturalWidth, i.naturalHeight)) && !/not an Ezzie/.test($('scmsg').textContent)) say('No QR found in that photo. Move closer and try again.') } catch { say('That photo could not be read.') } URL.revokeObjectURL(u) });
document.addEventListener('submit', e => { if (e.target.id !== 'sccf') return; e.preventDefault(); let c = $('sccode').value.trim().toUpperCase().replace(/\s/g, ''); if (c && !c.startsWith('EZ')) c = 'EZ-' + c; if (!found(c)) say('Type the code under the QR, like EZ-AB12CD.') });
$('scan').addEventListener('cancel', close); $('scan').addEventListener('close', close); document.addEventListener('visibilitychange', () => { if (document.hidden && on) close() });
return { open, codeOf, read };
})();
