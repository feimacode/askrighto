// Shared helpers for the course-link experiments. Polite: >=1.5s between requests to a host, robots-aware by caller.
import { createRequire } from 'node:module';
export const UA = 'AskRightoResearchProbe/0.1 (+https://askrighto.com.au; one-off link research)';
const last = new Map();
export async function polite(url) {
  const h = new URL(url).host; const now = Date.now(); const gap = /(^|\.)unsw\.edu\.au$/.test(h) ? 10500 : 1500; // UNSW robots.txt: Crawl-delay 10
  const wait = (last.get(h) ?? 0) + gap - now;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last.set(h, Date.now());
}
export async function get(url, { maxBytes = 400_000, timeout = 20000, headers = {} } = {}) {
  await polite(url);
  const t0 = Date.now();
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(timeout), headers: { 'user-agent': UA, accept: 'text/html,application/xml,*/*', ...headers } });
    const buf = Buffer.from(await res.arrayBuffer());
    return { url, final: res.url, status: res.status, ms: Date.now() - t0, headers: Object.fromEntries(res.headers), body: buf.subarray(0, maxBytes).toString('utf8'), bytes: buf.length };
  } catch (e) { return { url, status: 0, error: String(e.cause?.code ?? e.message), ms: Date.now() - t0, headers: {}, body: '' }; }
}
// Heuristic bot-check fingerprint from status/headers/body. Never used to bypass anything.
export function botCheck(r) {
  const h = r.headers ?? {}; const b = (r.body ?? '').slice(0, 200000); const out = [];
  if (/cloudflare/i.test(h.server ?? '') || h['cf-ray']) out.push('cloudflare-edge');
  if (/just a moment|cf-chl|challenge-platform|Attention Required/i.test(b)) out.push('cloudflare-challenge');
  if (/akamai/i.test(h.server ?? '') || h['x-akamai-transformed'] || /AkamaiGHost/i.test(h.server ?? '')) out.push('akamai-edge');
  if (/_abck|bm-verify|Reference&#32;&#35;|Access Denied.*errors\.edgesuite/is.test(b) || /errors\.edgesuite\.net/.test(b)) out.push('akamai-block');
  if (/g-recaptcha|hcaptcha|h-captcha|turnstile/i.test(b)) out.push('captcha-widget');
  if (/px-captcha|perimeterx|datadome|incapsula|imperva/i.test(b + JSON.stringify(h))) out.push('other-bot-vendor');
  return out;
}
export const textOf = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export function pw() {
  const req = createRequire('/home/iven/toys/inkview/node_modules/');
  return req('playwright');
}
export const CHROMIUM = '/home/iven/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome';
