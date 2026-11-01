import fs from 'node:fs';
import path from 'node:path';

const host = 'phantombladezero.live';
const origin = `https://${host}`;
const key = '4b8caab463e52ea4840b3d67365e365d';
const routes = process.argv.slice(2);

if (
  routes.length === 0 ||
  routes.some((route) => !/^\/[a-z0-9/-]+$/.test(route))
) {
  throw new Error(
    'Pass one or more published URL paths, for example /de/guides/guide/getting-started'
  );
}

const keyFile = path.join(process.cwd(), 'public', `${key}.txt`);
if (fs.readFileSync(keyFile, 'utf8').trim() !== key) {
  throw new Error('IndexNow key file does not match the configured key');
}

const keyResponse = await fetch(`${origin}/${key}.txt`);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  throw new Error('IndexNow key is not available on the production domain');
}

const sitemapResponse = await fetch(`${origin}/sitemap.xml`);
if (!sitemapResponse.ok) throw new Error('Production sitemap is unavailable');
const sitemap = await sitemapResponse.text();
const urlList = [...new Set(routes.map((route) => `${origin}${route}`))];
for (const url of urlList) {
  if (!sitemap.includes(`<loc>${url}</loc>`)) {
    throw new Error(`URL is absent from the production sitemap: ${url}`);
  }
}

const payload = JSON.stringify({ host, key, urlList });
for (const endpoint of [
  'https://yandex.com/indexnow',
  'https://api.indexnow.org/indexnow',
]) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: payload,
  });
  console.log(
    `${endpoint}: ${response.status} ${response.statusText}; URLs=${urlList.length}`
  );
  if (![200, 202].includes(response.status)) {
    throw new Error(`IndexNow submission failed: ${endpoint}`);
  }
}
