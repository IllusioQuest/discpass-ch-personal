// Deploys the built site to Cloudflare Workers (static assets, ADR-0014),
// using the configuration in wrangler.jsonc.
//
// Credentials come from the environment or from
// ~/.config/discpass/cloudflare.env (CLOUDFLARE_API_TOKEN,
// CLOUDFLARE_ACCOUNT_ID) — never from the repository.
// Wrangler runs via npx at a pinned version; it is not a project dependency.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const WRANGLER = 'wrangler@4.173.1';
const envFile = join(homedir(), '.config', 'discpass', 'cloudflare.env');

if (!process.env.CLOUDFLARE_API_TOKEN && existsSync(envFile)) process.loadEnvFile(envFile);
for (const key of ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID']) {
  if (!process.env[key]) {
    console.error(`✗ ${key} is not set (environment or ${envFile}).`);
    process.exit(1);
  }
}

const extra = process.argv.slice(2); // e.g. --dry-run
const result = spawnSync('npx', ['--yes', WRANGLER, 'deploy', ...extra], {
  stdio: 'inherit',
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
});
process.exit(result.status ?? 1);
