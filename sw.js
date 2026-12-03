const cachePrefix = 'traderswift-wallet:' + self.registration.scope + ':';
const cacheName = cachePrefix + '1f6f185d6f0f331d';
const assets = [{"name":"app.37a1565f70c1a822.js","integrity":"sha256-N6FWX3DBqCLMV87cVXbW/YC37N/Dbu82FZHzCcg4DSc="},{"name":"app.ddf8f79325742958.css","integrity":"sha256-3fj3kyV0KVgJpdZyCPsKMRmDfflWJxD1uXBTipD/aeA="},{"name":"approval.html","integrity":"sha256-CLStN/7jwkavBq5vlL8VG4HqUSO9W+41Zd2MdQd9vTc="},{"name":"charts.html","integrity":"sha256-qvm/OfnBOigXsb1ogq59MjH4v5Z9UADIGb/WEEtqK/c="},{"name":"frame-guard.4831d1f5ddee1642.js","integrity":"sha256-SDHR9d3uFkIbovCyOY0tVZxZxyp4+VUDyLY3PaFtxhA="},{"name":"icon-192.png","integrity":"sha256-UjKT4JSgUFWNkhVosUoxMjxlMCfD20QD76rAmICwMiI="},{"name":"icon-512.png","integrity":"sha256-qp9GAptW3f3nwNnpXhgJztoD5usxCf2oAGuCQwI3UhA="},{"name":"icon.svg","integrity":"sha256-Czex5xd2UE37z7/+F8FrG30Q64L9KjTiAcHiahhkoqU="},{"name":"index.html","integrity":"sha256-BRc1EmJKQ3JbVxkA13u15JP20svJNC1FYTx28di3Hzw="},{"name":"manifest.webmanifest","integrity":"sha256-thim4d9MhhMF9BtUTXiTPImbfRDuSH9lNPFg7xHNf6Y="},{"name":"signals.html","integrity":"sha256-uc8K94KIJxhm2iYGm2IN22kj9VkbIZItC1AhTpnybm4="},{"name":"solve.html","integrity":"sha256-E/x+jk+aICIMoImBIywkFEXE7T2bu6tk0uN8131dY/E="}];
const assetUrls = new Map(assets.map(asset => [new URL(asset.name, self.registration.scope).href, asset]));
async function verified(response, asset) {
  if (!response.ok || response.redirected || response.type === 'opaque') throw new Error('Offline asset unavailable');
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if ('sha256-' + btoa(String.fromCharCode(...digest)) !== asset.integrity) throw new Error('Offline asset integrity mismatch');
  return response;
}
async function download(url, asset) {
  return verified(await fetch(new Request(url, { cache: 'reload', redirect: 'error', integrity: asset.integrity })), asset);
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    for (const [url, asset] of assetUrls) await cache.put(url, await download(url, asset));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
    for (const client of await self.clients.matchAll({ type: 'window' })) {
      if (client.url.startsWith(self.registration.scope)) void client.navigate(client.url).catch(() => {});
    }
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.href === new URL('wallet-build-version', self.registration.scope).href) {
    event.respondWith(Promise.resolve(new Response('1f6f185d6f0f331d', { headers: { 'Cache-Control': 'no-store' } })));
    return;
  }
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  const asset = assetUrls.get(url.href);
  if (!asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(url.href);
    return cached ? verified(cached, asset) : download(url.href, asset);
  })());
});
