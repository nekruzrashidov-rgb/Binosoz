// Local stand for the audit: its own database and port, all roles from the development seeder.
//   node audit/stand.mjs            start (keep the window open, Ctrl+C stops it)
// The connection string comes from AUDIT_DB or from the project's user-secrets; only the database name is replaced
// (AUDIT_DB_NAME, by default binosoz_audit_front). Passwords are random and live in audit/.stand.json (git-ignored).
// E-mail, Telegram and SMS are switched off here, whatever the user-secrets say: nothing leaves this computer.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const api = resolve(here, '../../../../backend/src/Sitora.WebApi');
const file = join(here, '.stand.json');
const PORT = process.env.AUDIT_PORT || '5731';

const pass = () => 'Au1!' + randomBytes(12).toString('base64url');
const PEOPLE = {
  owner: 'admin@sitora.local', manager: 'manager@sitora.local', accountant: 'accountant@sitora.local', content: 'content@sitora.local',
  superadmin: 'superadmin@binosoz.tj', objectadmin: 'objectadmin@sitora.local', demo: 'demo-manager@binosoz.tj', buyer: 'demo-buyer@binosoz.tj',
  // The second builder has a building and nothing else: the empty states of every staff section.
  empty: 'owner@second-builder.tj',
};
let stand = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
if (!stand) {
  stand = { base: `http://localhost:${PORT}`, users: {}, jwt: randomBytes(48).toString('base64'), enc: randomBytes(32).toString('base64') };
  for (const [k, email] of Object.entries(PEOPLE)) stand.users[k] = { email, password: pass() };
}
stand.base = `http://localhost:${PORT}`;
writeFileSync(file, JSON.stringify(stand, null, 2));

let cs = process.env.AUDIT_DB;
if (!cs) {
  const out = execFileSync('dotnet', ['user-secrets', 'list', '--project', api], { encoding: 'utf8' });
  cs = (out.match(/^ConnectionStrings:Default = (.+)$/m) || [])[1];
}
if (!cs) throw new Error('Set AUDIT_DB (connection string of a local PostgreSQL)');
if (!/(Host|Server)=(localhost|127\.0\.0\.1)/i.test(cs)) throw new Error('The audit runs on a local database only');
cs = cs.trim().replace(/Database=[^;]*/i, 'Database=' + (process.env.AUDIT_DB_NAME || 'binosoz_audit_front'));

const u = stand.users;
const env = {
  ...process.env, ASPNETCORE_ENVIRONMENT: 'Development', ConnectionStrings__Default: cs, Jwt__Key: stand.jwt, Encryption__Key: stand.enc,
  SEED_ADMIN_PASSWORD: u.owner.password, SEED_MANAGER_PASSWORD: u.manager.password, SEED_ACCOUNTANT_PASSWORD: u.accountant.password,
  SEED_CONTENT_PASSWORD: u.content.password, SEED_SUPERADMIN_PASSWORD: u.superadmin.password,
  SEED_STAFF_OBJECTADMIN_EMAIL: u.objectadmin.email, SEED_STAFF_OBJECTADMIN_PASSWORD: u.objectadmin.password,
  SEED_STAFF_MANAGER_EMAIL: ' ', SEED_STAFF_MANAGER_PASSWORD: ' ', SEED_STAFF_ACCOUNTANT_EMAIL: ' ', SEED_STAFF_ACCOUNTANT_PASSWORD: ' ',
  SEED_STAFF_CONTENT_EMAIL: ' ', SEED_STAFF_CONTENT_PASSWORD: ' ', ADMIN_EMAIL: ' ', ADMIN_PASSWORD: ' ',
  SEED_DEMO_ACCOUNTS: 'true', SEED_DEMO_BUYER_PASSWORD: u.buyer.password, SEED_DEMO_MANAGER_PASSWORD: u.demo.password,
  SEED_SECONDBUILDER_OWNER_PASSWORD: u.empty.password,
  Auth__DemoPasswordLogin: 'true', Auth__DevFixedCodeForAnyEmail: 'true',
  Email__Provider: 'Dev', Smtp__Host: ' ', Telegram__BotToken: ' ', Telegram__Gateway__Token: ' ',
  // The assistant's window is drawn only with a key; the audit never sends a question.
  Claude__ApiKey: 'audit-placeholder', Hangfire__ServerEnabled: 'false', Payments__MockEnabled: 'true',
  Storage__Provider: 'Local', Storage__RootPath: join(tmpdir(), 'binosoz-audit-storage'), Redis__ConnectionString: ' ',
  RateLimiting__LoginPerMinute: '100000', RateLimiting__SmsPerHour: '100000', RateLimiting__PublicFormsPerHour: '100000',
  RateLimiting__AnonymousPerMinute: '1000000', RateLimiting__UserPerMinute: '1000000', RateLimiting__VerifyPerMinute: '100000',
  Auth__EmailCodesPerMinute: '100', Auth__EmailCodesPerHour: '1000',
};
const p = spawn('dotnet', ['run', '--no-launch-profile', ...(process.env.AUDIT_NO_BUILD ? ['--no-build'] : []), '--urls', stand.base], { cwd: api, env, stdio: 'inherit' });
p.on('exit', (c) => process.exit(c ?? 0));
