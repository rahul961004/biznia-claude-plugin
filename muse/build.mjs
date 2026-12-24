// Rebuilds the Muse tool documentation from the Biznia server's own tool list.
//   node muse/build.mjs                 read the live server
//   node muse/build.mjs --from x.json   read a saved {customer:{init,tools},business:{init,tools}}
//   node muse/build.mjs --check         change nothing; fail if the docs are out of date
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ENDPOINTS = {
  customer: 'https://biznia-mcp.vercel.app/api/mcp',
  business: 'https://biznia-mcp.vercel.app/api/mcp/business',
};
const args = process.argv.slice(2);
const check = args.includes('--check');
const from = args.includes('--from') ? args[args.indexOf('--from') + 1] : null;
const effects = JSON.parse(readFileSync(join(HERE, 'effects.json'), 'utf8'));
const read = (f) => readFileSync(join(HERE, f), 'utf8');

async function rpc(url, method, params) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!r.ok) throw new Error(`${method} on ${url}: HTTP ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(`${method} on ${url}: ${j.error.message}`);
  return j.result;
}
async function load() {
  if (from) return JSON.parse(readFileSync(from, 'utf8'));
  const out = {};
  for (const [s, url] of Object.entries(ENDPOINTS)) {
    out[s] = {
      init: await rpc(url, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'biznia-docs', version: '1' } }),
      tools: (await rpc(url, 'tools/list', {})).tools,
    };
  }
  return out;
}

const problems = [];
const cell = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
const typeOf = (p) => (p.enum ? p.enum.map((e) => `\`${e}\``).join(', ')
  : p.type === 'array' ? `list of ${p.items?.type || 'items'}`
    : Array.isArray(p.type) ? p.type.join(' or ') : p.type || 'any');
const LABEL = { R: 'Read', W: 'Write', S: 'Sensitive write' };

function toolSection(t) {
  const ro = t.annotations?.readOnlyHint === true;
  const e = effects[t.name];
  if (!ro && !e) problems.push(`${t.name}: the server says it writes, but effects.json has no entry for it`);
  if (ro && e) problems.push(`${t.name}: the server says it only reads, but effects.json lists it as a write`);
  const cls = ro ? 'R' : e?.[0] || 'W';
  const props = Object.entries(t.inputSchema?.properties || {});
  const req = new Set(t.inputSchema?.required || []);
  const lines = [`### ${t.name}`, '', `**${t.title}** · ${LABEL[cls]}`, '', t.description.trim(), ''];
  lines.push(`**Side effects:** ${ro ? 'None. Reads data only.' : e?.[1] || 'MISSING'}`, '');
  if (!props.length) lines.push('**Inputs:** none.', '');
  else {
    lines.push('| Input | Type | Required | Meaning |', '|---|---|---|---|');
    for (const [k, p] of props) lines.push(`| \`${k}\` | ${cell(typeOf(p))} | ${req.has(k) ? 'yes' : 'no'} | ${cell(p.description)} |`);
    lines.push('');
  }
  return { cls, text: lines.join('\n') };
}

function build(surface, data) {
  const { tools, init } = data[surface];
  if (!tools?.length) throw new Error(`${surface}: the server returned no tools`);
  if (tools.length > 200) problems.push(`${surface}: ${tools.length} tools, Muse allows 200`);
  const sections = tools.map((t) => ({ t, ...toolSection(t) }));
  const n = (c) => sections.filter((s) => s.cls === c).length;
  const table = ['| Tool | What it is | Class |', '|---|---|---|',
    ...sections.map((s) => `| [\`${s.t.name}\`](#${s.t.name}) | ${cell(s.t.title)} | ${LABEL[s.cls]} |`)].join('\n');
  return [
    '<!-- Made by muse/build.mjs. Do not edit: change intro.md, effects.json or the server, then run it again. -->',
    read(`${surface}/intro.md`).trim(), '',
    read('common.md').trim().replaceAll('{{ENDPOINT}}', ENDPOINTS[surface]).replaceAll('{{VERSION}}', init.serverInfo.version), '',
    '## Tools', '',
    `${tools.length} tools: ${n('R')} read, ${n('W')} write, ${n('S')} sensitive write.`, '',
    '- **Read**: returns data and changes nothing.',
    '- **Write**: changes data the signed-in person controls.',
    '- **Sensitive write**: books or orders, leads to a payment or refund, sends an email or message, publishes, records consent, or cannot be undone. The person should confirm first.', '',
    table, '', '## Tool reference', '',
    sections.map((s) => s.text).join('\n'),
  ].join('\n').trimEnd() + '\n';
}

// Muse's form limits, checked on the answers in form.json.
function checkForm(surface, data) {
  const f = JSON.parse(read(`${surface}/form.json`));
  const names = new Set(data[surface].tools.map((t) => t.name));
  if (f.connector_name.length > 80) problems.push(`${surface}: connector name is over 80 characters`);
  if (/meta|facebook|instagram|whatsapp|threads|muse/i.test(f.connector_name)) problems.push(`${surface}: connector name uses a Meta brand`);
  if (f.mcp_endpoint !== ENDPOINTS[surface]) problems.push(`${surface}: endpoint does not match`);
  for (const [k, v] of Object.entries(f)) if (typeof v === 'string' && v.length > 10000) problems.push(`${surface}: ${k} is over 10,000 characters`);
  for (const p of f.example_prompts) {
    if (p.text.length > 120) problems.push(`${surface}: example prompt over 120 characters: ${p.text}`);
    for (const t of p.tools) if (!names.has(t)) problems.push(`${surface}: example prompt uses unknown tool ${t}`);
  }
  // Every tool must be exercised in the reviewer guide.
  const guide = read(`${surface}/REVIEWER-GUIDE.md`);
  for (const t of names) if (!guide.includes(`\`${t}\``)) problems.push(`${surface}: REVIEWER-GUIDE.md does not cover ${t}`);
  for (const [, t] of guide.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) if (!names.has(t) && !['is_test'].includes(t)) problems.push(`${surface}: REVIEWER-GUIDE.md names unknown tool ${t}`);
}

const data = await load();
const all = new Set(Object.values(data).flatMap((d) => d.tools.map((t) => t.name)));
for (const k of Object.keys(effects)) if (!all.has(k)) problems.push(`effects.json: ${k} is no longer on the server`);
const out = {};
for (const s of Object.keys(ENDPOINTS)) { out[s] = build(s, data); checkForm(s, data); }
if (check) for (const s of Object.keys(out)) {
  const f = join(HERE, s, 'TOOLS.md');
  if (!existsSync(f) || readFileSync(f, 'utf8') !== out[s]) problems.push(`${s}/TOOLS.md is out of date: run node muse/build.mjs`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (!check) for (const s of Object.keys(out)) writeFileSync(join(HERE, s, 'TOOLS.md'), out[s]);
console.log(Object.keys(out).map((s) => `${s}: ${data[s].tools.length} tools`).join(', '), check ? 'up to date' : 'written');
