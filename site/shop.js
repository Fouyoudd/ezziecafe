/* The café's back office numbers: supplies, recipes, and what each order uses.
   Everything here is a SAMPLE until the owner types the real amounts, recipes and costs.
   have / low are in the unit shown (g, ml or pcs). cost is pesos per one unit. */
window.EZSHOP = (() => {
/* the free 8th drink is not confirmed by the owner. Set to true to bring the stamp card back everywhere */
const OFFER = false; document.documentElement.classList.toggle('nooffer', !OFFER);
/* sample delivery rules until the owner saves their own: pesos and kilometres by road */
const DLV = { on: true, base: 30, upto: 2, per: 10, max: 5, min: 150 };
const LINKS = { g: 'https://search.google.com/local/writereview?placeid=ChIJfXNavCJvVTIRiJ5kRwUxxr0', f: 'https://www.facebook.com/profile.php?id=61590320235919' };
const GROUPS = ['Coffee and drinks', 'Milk and cream', 'Fruit and vegetables', 'Meat and eggs', 'Bread and dry goods', 'Sauces and toppings', 'Cups and packaging'];
const SUPPLY = {}; `beans|Coffee beans|g|0|3000|800|0.9
sugar|Sugar|g|0|5000|1500|0.09
ice|Ice|g|0|20000|6000|0.01
soda|Soda water|ml|0|6000|1500|0.06
matcha|Matcha powder|g|0|250|60|3.2
milk|Fresh milk|ml|1|14000|4000|0.1
almond|Almond milk|ml|1|3000|1000|0.22
condensed|Condensed milk|ml|1|3000|800|0.19
whip|Whipped cream|g|1|900|250|0.45
icecream|Vanilla ice cream|g|1|1500|400|0.28
cheddar|Cheddar cheese|g|1|1800|500|0.55
mozza|Mozzarella|g|1|2400|600|0.6
avocado|Avocado|pcs|2|14|4|35
strawberry|Strawberries|pcs|2|100|25|6
lemon|Lemon|pcs|2|10|3|15
banana|Banana|pcs|2|12|4|7
blueberry|Blueberries|g|2|700|200|0.9
tomato|Tomato|g|2|1200|300|0.08
onion|Onion|g|2|1000|300|0.12
cabbage|Cabbage|g|2|2000|500|0.07
cucumber|Cucumber|g|2|1500|400|0.06
mushroom|Mushrooms|g|2|700|200|0.25
garlic|Garlic|g|2|600|150|0.15
basil|Basil|g|2|60|15|0.6
chicken|Chicken|g|3|12000|3000|0.2
pork|Pork|g|3|2400|600|0.32
beef|Beef|g|3|720|750|0.45
ground|Ground beef|g|3|900|250|0.4
ham|Ham|g|3|800|200|0.4
bacon|Bacon|g|3|600|150|0.6
pepperoni|Pepperoni|g|3|500|120|0.7
egg|Eggs|pcs|3|60|18|9
rice|Rice, uncooked|g|4|12000|3000|0.055
brioche|Brioche bread|pcs|4|32|8|14
bread|Loaf bread|pcs|4|36|10|5
dough|Pizza dough|pcs|4|8|3|38
pancake|Pancake mix|g|4|2200|500|0.13
waffle|Waffle mix|g|4|2600|600|0.14
chips|Corn chips|g|4|1200|300|0.22
fries|Frozen fries|g|4|4500|1000|0.14
oreo|Oreo cookies|pcs|4|60|15|4
flour|Flour|g|4|3000|800|0.06
oil|Cooking oil|ml|5|5000|1200|0.11
nutella|Nutella|g|5|900|250|0.6
syrup|Strawberry syrup|ml|5|1200|300|0.35
maple|Maple syrup|ml|5|700|200|0.5
choco|Chocolate sauce|ml|5|700|200|0.35
teriyaki|Teriyaki sauce|ml|5|1500|400|0.25
buffalo|Buffalo sauce|ml|5|900|250|0.35
tomatos|Tomato sauce|ml|5|1500|400|0.12
cheeses|Cheese sauce|ml|5|2400|600|0.25
butter|Butter|g|5|900|250|0.55
cup|Cups|pcs|6|150|40|3.5
straw|Straws|pcs|6|200|50|0.6
box|Food boxes|pcs|6|90|25|6
napkin|Napkins|pcs|6|400|100|0.25`.split('\n').forEach(l => { const [id, name, unit, g, have, low, cost] = l.split('|'); SUPPLY[id] = { id, name, unit, g: +g, have: +have, low: +low, cost: +cost } });
/* what one serving uses */
const RECIPE = {}; `latte beans18 milk150 condensed30 ice120 cup1 straw1
icedcoffee beans18 milk40 sugar15 ice150 cup1 straw1
matcha matcha5 milk180 strawberry1 sugar12 ice120 cup1 straw1
oreo oreo4 nutella25 milk150 whip30 ice120 cup1 straw1
avocado avocado1 milk120 condensed30 sugar10 ice150 cup1 straw1
soda syrup35 strawberry2 soda200 lemon0.25 ice120 cup1 straw1
pizza dough1 tomatos80 mozza120 pepperoni40 basil3 box1 napkin2
eggdrop brioche2 egg2 ham40 cheddar25 butter8 box1 napkin1
grilled bread2 cheddar40 mozza40 butter12 box1 napkin1
nachos chips100 ground60 tomato40 onion25 cheeses60 box1 napkin2
fries fries180 cheeses60 bacon25 oil30 box1 napkin2
pancakes pancake130 egg1 milk100 blueberry50 butter10 sugar15 box1 napkin1
icewaffle waffle110 egg1 icecream90 banana1 choco20 box1 napkin1
chickwaffle waffle110 egg1 chicken150 maple30 flour25 oil40 box1 napkin2
friedchicken chicken220 rice90 cucumber50 flour30 oil50 box1 napkin2
buffalo chicken200 rice90 cucumber50 buffalo40 flour25 oil40 box1 napkin2
porkteri pork160 rice90 cabbage60 teriyaki45 oil10 box1 napkin1
chickteri chicken170 rice90 cabbage60 teriyaki45 oil10 box1 napkin1
beef beef150 rice90 garlic12 mushroom40 oil10 box1 napkin1`.split('\n').forEach(l => { const [id, ...r] = l.split(' '); RECIPE[id] = Object.fromEntries(r.map(x => { const [, k, n] = /^([a-z]+)([\d.]+)$/.exec(x); return [k, +n] })) });
const num = t => { const n = parseFloat(String(t).replace(/[,\s₱]/g, '')); return Number.isFinite(n) ? n : NaN }; /* 1,000 is one thousand */
const day = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
const fresh = () => ({ demo: true, sup: Object.fromEntries(Object.values(SUPPLY).map(s => [s.id, { have: s.have, low: s.low, cost: s.cost, full: Math.max(s.have, s.low * 3) }])), rec: JSON.parse(JSON.stringify(RECIPE)), log: [], spend: [], team: [], shifts: [], drawer: {}, done: {}, links: { ...LINKS }, dlv: { ...DLV }, asks: [], vat: false, sms: true });
/* one cart line: a large drink uses 30% more, almond milk replaces fresh milk */
const need = (S, l) => { const o = {}; for (const [k, n] of Object.entries(S.rec[l.id] || {})) { const pc = SUPPLY[k]?.unit === 'pcs', a = l.lg && !pc ? n * 1.3 : n, kk = l.al && k === 'milk' ? 'almond' : k; o[kk] = (o[kk] || 0) + a } return o };
const total = (S, lines) => { const o = {}; for (const l of lines) for (const [k, n] of Object.entries(need(S, l))) o[k] = Math.round(((o[k] || 0) + n * l.q) * 100) / 100; return o };
const short = (S, lines) => { const t = total(S, lines); return Object.keys(t).find(k => (S.sup[k]?.have ?? 0) + 1e-6 < t[k]) || null };
const can = (S, id) => { let n = Infinity, by = ''; for (const [k, a] of Object.entries(S.rec[id] || {})) if (a > 0) { const c = Math.floor(((S.sup[k]?.have ?? 0) + 1e-6) / a); if (c < n) { n = c; by = k } } return { n: n === Infinity ? 999 : n, by } };
const cost = (S, lines) => Object.entries(total(S, lines)).reduce((s, [k, n]) => s + n * (S.sup[k]?.cost || 0), 0);
const take = (S, used, sign = -1) => { for (const [k, n] of Object.entries(used)) if (S.sup[k]) S.sup[k].have = Math.max(0, Math.round((S.sup[k].have + sign * n) * 100) / 100) };
const amount = (n, u) => { const f = v => v.toLocaleString('en-PH', { maximumFractionDigits: 2 }); return u === 'g' && n >= 1000 ? f(n / 1000) + ' kg' : u === 'ml' && n >= 1000 ? f(n / 1000) + ' L' : f(n) + ' ' + (u === 'pcs' && n === 1 ? 'pc' : u) };
/* Senior and PWD: 20% off their own food. With VAT in the prices, the 12% comes out first */
const cut20 = S => S.vat ? 1 - .8 / 1.12 : .2;
return { OFFER, cut20, LINKS, DLV, GROUPS, SUPPLY, RECIPE, num, day, fresh, need, total, short, can, cost, take, amount };
})();
