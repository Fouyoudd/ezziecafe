/* Some phones have an app that forces every website dark. It can paint our pale backgrounds dark and leave the dark text on top, so nobody can read it.
   When the page itself was made dark, this finds text that is too close to its background and makes it light. On a normal phone it stops at the first check. */
(() => {
const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }, bgOf = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > .6) return lum(c) } return 1 };
let t = 0, n = 0;
function fix() {
  t = 0; if (bgOf(document.body) > .25) return; const todo = [];
  for (const e of document.querySelectorAll('body *')) { if (e.closest('svg,canvas,script,style,#rcb') || !(e.classList.contains('logo') || e.matches('input,select,textarea') || [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim())) || !e.offsetParent) continue; const b = e.classList.contains('logo') ? bgOf(e.parentElement) : bgOf(e); if (b > .18) continue; const logo = e.classList.contains('logo'), c = lum(rgb(getComputedStyle(e)[logo ? 'backgroundColor' : 'color'])); if ((Math.max(c, b) + .05) / (Math.min(c, b) + .05) < 4.5) todo.push([e, logo]) }
  for (const [e, logo] of todo) { e.style.setProperty('color', '#f6efdd', 'important'); if (logo) e.style.setProperty('background-color', '#f6efdd', 'important') }
}
const soon = () => { t ||= setTimeout(fix, 250) };
addEventListener('load', soon); addEventListener('ez-view', soon); [600, 1500, 3500].forEach(m => setTimeout(fix, m));
/* such an app adds its own styles to the head, sometimes late; and new cards appear while the page is used */
new MutationObserver(() => { if (n++ < 200) soon() }).observe(document.head, { childList: true });
document.addEventListener('click', () => setTimeout(soon, 300));
})();
