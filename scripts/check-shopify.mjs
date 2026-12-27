// Checks the Shopify connection: npm run check:shopify
import { existsSync, readFileSync } from 'node:fs';

for (const file of ['.env.local', '.env']) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (m) process.env[m[1]] ??= m[2];
  }
}
const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/\/+$/, '');
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
if (!domain || !token) {
  console.error('Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN in .env.local first.');
  process.exit(1);
}
const url = `${/^https?:/.test(domain) ? domain : `https://${domain}`}/api/2026-04/graphql.json`;
const header = token.startsWith('shpat_') ? 'Shopify-Storefront-Private-Token' : 'X-Shopify-Storefront-Access-Token';

async function run(query) {
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json', [header]: token }, body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}. Check the domain and token.`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

let failed = false;
async function check(label, query, read, hint) {
  try {
    const result = read(await run(query));
    if (result === null) console.log(`WARN  ${label}: ${hint}`);
    else console.log(`OK    ${label}: ${result}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${label}: ${error.message}\n      ${hint}`);
  }
}

await check('Connection', '{ shop { name } }', (d) => d.shop.name, 'Check the store domain, then copy the token again from the Headless channel.');
if (failed) process.exit(1);
await check('Products', '{ products(first: 5) { nodes { title } } }',
  (d) => (d.products.nodes.length ? d.products.nodes.map((p) => p.title).join(', ') : null),
  'No products are published to the Headless sales channel.');
await check('Inventory', '{ products(first: 1) { nodes { variants(first: 1) { nodes { quantityAvailable } } } } }',
  () => 'readable', 'Enable unauthenticated_read_product_inventory in the Headless channel.');
await check('Fit metafields', '{ products(first: 50) { nodes { metafield(namespace: "custom", key: "fit_indicator") { value } } } }',
  (d) => { const n = d.products.nodes.filter((p) => p.metafield).length; return n ? `set on ${n} products` : null; },
  'No product returned custom.fit_indicator. Add it and turn on Storefront API access for the definition.');
await check('Menu', '{ menu(handle: "main-menu") { items { title } } }',
  (d) => d.menu?.items.map((i) => i.title).join(', ') ?? null, 'No menu with the handle main-menu. The site uses "Shop all".');
process.exit(failed ? 1 : 0);
