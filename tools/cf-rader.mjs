// Mäter DO-rader skrivna per dygn och server. Skriver aldrig ut token.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const kand = [path.join(process.env.APPDATA || '', 'xdg.config/.wrangler/config/default.toml'), path.join(os.homedir(), '.wrangler/config/default.toml'), path.join(os.homedir(), 'AppData/Roaming/xdg.config/.wrangler/config/default.toml')];
const fil = kand.find(f => fs.existsSync(f)); if (!fil) throw new Error('ingen wrangler-config');
const token = /oauth_token\s*=\s*"([^"]+)"/.exec(fs.readFileSync(fil, 'utf8'))?.[1]; if (!token) throw new Error('ingen token');
const h = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const acc = (await (await fetch('https://api.cloudflare.com/client/v4/accounts', { headers: h })).json()).result[0].id;
const ns = (await (await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc}/workers/durable_objects/namespaces?per_page=100`, { headers: h })).json()).result || [];
const namn = Object.fromEntries(ns.map(n => [n.id, n.script || n.name]));
const dagar = process.argv.slice(2);
for (const d of dagar) {
  const q = `query($a:String!,$d:Date!){viewer{accounts(filter:{accountTag:$a}){durableObjectsPeriodicGroups(limit:1000,filter:{date:$d}){sum{rowsWritten} dimensions{namespaceId}}}}}`;
  const r = await (await fetch('https://api.cloudflare.com/client/v4/graphql', { method: 'POST', headers: h, body: JSON.stringify({ query: q, variables: { a: acc, d } }) })).json();
  if (r.errors) { console.log(d, 'FEL', JSON.stringify(r.errors).slice(0, 200)); continue; }
  const per = {}; for (const g of r.data.viewer.accounts[0].durableObjectsPeriodicGroups) { const k = namn[g.dimensions.namespaceId] || g.dimensions.namespaceId; per[k] = (per[k] || 0) + g.sum.rowsWritten; }
  const tot = Object.values(per).reduce((a, b) => a + b, 0);
  console.log(`${d} totalt ${tot}`); for (const [k, v] of Object.entries(per).sort((a, b) => b[1] - a[1])) if (v) console.log(`  ${k}: ${v}`);
}
