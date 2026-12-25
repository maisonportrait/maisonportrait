// Builds the booth and publishes it to Cloudflare, using only the account and token in this
// project's .env file. Without them it stops before doing anything, so a Cloudflare login
// left on this computer by another project is never used.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const file = new URL('../.env', import.meta.url);
const env = {};
if (fs.existsSync(file)) {
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const missing = ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'].filter((k) => !env[k]);
if (missing.length) {
  console.error(`Not deployed: ${missing.join(' and ')} missing from .env.`);
  console.error('Copy .env.example to .env and fill it in with the Maison Portrait Cloudflare account.');
  process.exit(1);
}

// The project token goes in, and every other Cloudflare setting from the shell is left out.
const childEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('CLOUDFLARE_')));
Object.assign(childEnv, {
  CLOUDFLARE_ACCOUNT_ID: env.CLOUDFLARE_ACCOUNT_ID,
  CLOUDFLARE_API_TOKEN: env.CLOUDFLARE_API_TOKEN,
  WRANGLER_SEND_METRICS: 'false',
  WRANGLER_HIDE_BANNER: 'true',
});

const run = (cmd) => {
  const r = spawnSync(cmd, { stdio: 'inherit', shell: true, env: childEnv });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run('npm run build');
run('npx wrangler whoami');
run('npx wrangler deploy');
