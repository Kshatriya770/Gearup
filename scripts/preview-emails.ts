/** Render: npm run email:preview. Send: add -- --send --to <address>. Status: add -- --status --to <address>. */
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { config } from 'dotenv';
import { getEmailPreviews } from '../src/lib/email-previews';
import { defaultEmailBrand } from '../src/lib/email-templates';

config({ path: '.env.local', quiet: true });
const args = process.argv.slice(2);
const send = args.includes('--send');
const statusOnly = args.includes('--status');
const recipient = args.includes('--to') ? args[args.indexOf('--to') + 1]?.trim() : undefined;
const output = resolve(process.cwd(), '../reports/gearup-email-designs-2026-12-02');
const sender = 'GearUp Motorcycles <sales@gearupmotorcycles.co.uk>';
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
type Delivery = { key: string; subject: string; id: string; acceptedAt: string; lastEvent?: string };
type Manifest = { recipient: string; sender: string; deliveries: Delivery[] };

async function main() {
  if ((send || statusOnly) && (!recipient || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(recipient))) throw new Error('Supply exactly one preview recipient with --to.');
  if (send && statusOnly) throw new Error('Choose --send or --status, not both.');
  const previews = getEmailPreviews();
  const logo = (await readFile(resolve('public/assets/images/logo/gearup-logo-email.png'))).toString('base64');
  await mkdir(output, { recursive: true });
  const display = previews.map((preview, index) => ({ ...preview, number: index + 1, html: preview.html.replace('cid:gearup-logo', `data:image/png;base64,${logo}`) }));
  for (const preview of display) {
    await writeFile(resolve(output, `${preview.key}.html`), preview.html);
    await writeFile(resolve(output, `${preview.key}.txt`), preview.text);
  }
  const embedded = JSON.stringify(display).replace(/</g, '\\u003c');
  const gallery = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GearUp · Email designs</title><style>
*{box-sizing:border-box}body{margin:0;background:#eeede9;color:#18181b;font-family:Arial,Helvetica,sans-serif}header{padding:24px 32px;background:#09090b;color:white;border-top:5px solid #e1141b;display:flex;align-items:center;gap:32px;flex-wrap:wrap}header img{width:180px}h1{font-size:25px;margin:0 0 8px}header p{font-size:13px;color:#c9c9cc;margin:0}.layout{display:grid;grid-template-columns:290px minmax(0,1fr)}aside{background:white;padding:24px 16px;height:calc(100vh - 132px);overflow:auto;position:sticky;top:0}aside h2{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#888;margin:24px 12px 10px}.template{display:block;width:100%;text-align:left;border:0;background:transparent;padding:11px 12px;margin:3px 0;border-radius:6px;cursor:pointer;color:#333;font-size:13px;line-height:18px}.template.active{background:#fff0f0;color:#b9161d;font-weight:bold}.template span{color:#777;font-size:11px}main{min-width:0;padding:28px}nav{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}nav button,nav a{background:white;border:1px solid #d7d5cf;border-radius:6px;padding:9px 13px;color:#222;text-decoration:none;cursor:pointer;font:13px Arial}nav button.selected{background:#09090b;color:white;border-color:#09090b}#subject{font-size:14px;margin:0 0 8px;font-weight:bold}#meta{font-size:12px;color:#666;margin-bottom:22px;line-height:20px}iframe{display:block;width:100%;max-width:760px;border:0;margin:auto;transition:max-width .15s}#plain{display:none;max-width:760px;margin:auto;background:white;padding:28px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;font:14px/1.7 monospace}footer{font-size:12px;color:#666;text-align:center;padding:22px}@media(max-width:800px){.layout{display:block}aside{height:210px;position:relative;border-bottom:1px solid #ccc}main{padding:18px 8px}header{padding:20px;gap:18px}h1{font-size:20px}}
</style></head><body><header><img src="data:image/png;base64,${logo}" alt="GearUp Motorcycles"><div><h1>Every message. One GearUp.</h1><p>${previews.length} customer and staff email previews · 2 December 2026 · Sample data only</p></div></header><div class="layout"><aside id="menu" aria-label="Email templates"></aside><main><nav aria-label="Preview options"><button id="desktop" class="selected" onclick="size('desktop')">Desktop</button><button id="mobile" onclick="size('mobile')">Mobile · 375px</button><button id="text" onclick="size('text')">Plain text</button><a id="open" target="_blank" rel="noopener">Open HTML</a></nav><p id="subject"></p><div id="meta"></div><iframe id="preview" title="Selected GearUp email preview" sandbox="allow-same-origin allow-popups"></iframe><pre id="plain"></pre></main></div><footer>Preview links use the existing GearUp review site. Account links and references are fictional; no live transactions were created.</footer><script>
const emails=${embedded}; let current=0; let mode='desktop'; const frame=document.getElementById('preview');
const menu=document.getElementById('menu');let group='';emails.forEach((email,index)=>{if(group!==email.group){group=email.group;const h=document.createElement('h2');h.textContent=group;menu.appendChild(h)}const button=document.createElement('button');button.className='template';button.textContent=String(index+1).padStart(2,'0')+'  '+email.title;button.onclick=()=>select(index);menu.appendChild(button)});
function height(){try{frame.style.height=(frame.contentDocument.documentElement.scrollHeight+8)+'px'}catch{frame.style.height='1400px'}}
function select(index){current=index;const email=emails[index];document.querySelectorAll('.template').forEach((button,i)=>button.classList.toggle('active',i===index));document.getElementById('subject').textContent='Subject: '+email.subject;document.getElementById('meta').textContent='From: ${sender} · '+email.audience+' version · '+(new TextEncoder().encode(email.html).length/1024).toFixed(1)+' KB incl. browser logo';document.getElementById('plain').textContent=email.text;const open=document.getElementById('open');if(open.dataset.blob)URL.revokeObjectURL(open.dataset.blob);open.href=URL.createObjectURL(new Blob([email.html],{type:'text/html'}));open.dataset.blob=open.href;frame.srcdoc=email.html;location.hash=email.key}
function size(next){mode=next;['desktop','mobile','text'].forEach(id=>document.getElementById(id).classList.toggle('selected',id===mode));frame.style.display=mode==='text'?'none':'block';frame.style.maxWidth=mode==='mobile'?'375px':'760px';document.getElementById('plain').style.display=mode==='text'?'block':'none';setTimeout(height,180)}frame.onload=height;window.addEventListener('resize',height);select(Math.max(0,emails.findIndex(email=>email.key===location.hash.slice(1))));
</script></body></html>`;
  await writeFile(resolve(output, 'index.html'), gallery);
  console.log(`Rendered ${previews.length} email designs: ${output}/index.html`);
  if (!send && !statusOnly) return;
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) throw new Error('RESEND_API_KEY is missing.');
  const recipientHash = createHash('sha256').update(recipient!).digest('hex').slice(0, 12);
  const manifestPath = resolve(output, `delivery-${recipientHash}.json`);
  let manifest: Manifest = { recipient: recipient!, sender, deliveries: [] };
  try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')); } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  if (manifest.recipient !== recipient || manifest.sender !== sender) throw new Error('Preview recipient does not match the saved delivery manifest.');
  const save = () => writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  async function request(path: string, method = 'GET', body?: object, idempotencyKey?: string) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const response = await fetch(`https://api.resend.com${path}`, {
        method, signal: AbortSignal.timeout(20000),
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      if ((response.status === 429 || response.status >= 500) && attempt < 3) {
        await delay(Math.max(Number(response.headers.get('retry-after')) || 2 ** attempt, 1) * 1000); continue;
      }
      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { name?: string };
        throw new Error(`Resend ${method} ${path}: HTTP ${response.status} (${result.name || 'request failed'})`);
      }
      return await response.json() as { id: string; last_event?: string };
    }
    throw new Error('Resend retry limit reached.');
  }
  if (send) {
    for (const [index, preview] of previews.entries()) {
      if (manifest.deliveries.some(item => item.key === preview.key)) { console.log(`Already sent ${preview.key}; skipping.`); continue; }
      const subject = `[GearUp preview ${String(index + 1).padStart(2, '0')}/${previews.length}] ${preview.title}`;
      const payload = {
        from: sender, to: [recipient!], reply_to: defaultEmailBrand.email, subject, html: preview.html, text: preview.text,
        attachments: [{ filename: 'gearup-logo.png', content: logo, content_id: 'gearup-logo', content_type: 'image/png' }],
      };
      const fingerprint = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
      const result = await request('/emails', 'POST', payload, `gearup-designs-2026-12-02-${fingerprint}`);
      if (!result.id) throw new Error('Resend did not return an email ID.');
      manifest.deliveries.push({ key: preview.key, subject, id: result.id, acceptedAt: new Date().toISOString(), lastEvent: 'accepted' });
      await save();
      console.log(`Accepted ${index + 1}/${previews.length}: ${preview.title}`);
      await delay(1100);
    }
    await delay(4000);
  }
  for (const delivery of manifest.deliveries) {
    const result = await request(`/emails/${encodeURIComponent(delivery.id)}`);
    delivery.lastEvent = result.last_event || 'unknown';
    await save();
    console.log(`${delivery.key}: ${delivery.lastEvent}`);
    await delay(1100);
  }
  console.log(`Status saved: ${manifestPath}`);
}

main().catch(error => { console.error(error instanceof Error ? error.message : 'Email preview failed'); process.exitCode = 1; });
