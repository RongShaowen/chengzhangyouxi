const CACHE = "qinglan-stage1-v4";
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./python-worker.js",
  "./sqljs/sql-wasm.js",
  "./sqljs/sql-wasm.wasm",
  "./sqljs/sql-wasm-browser.js",
  "./sqljs/sql-wasm-browser.wasm",
];

// 构建后的入口脚本和样式带哈希，文件名写不进这份清单。
// 安装时读一次 index.html，把它引用的本地资源一起缓存，第二次打开断网也能起页面。
async function precacheShell() {
  const cache = await caches.open(CACHE);
  await cache.addAll(PRECACHE);
  const indexRes = await cache.match("./index.html");
  if (!indexRes) return;
  const html = await indexRes.text();
  const urls = new Set();
  const attr = /(?:src|href)="([^"]+)"/g;
  let match;
  while ((match = attr.exec(html))) {
    const url = match[1];
    if (!(url.startsWith("./") || url.startsWith("/"))) continue;
    if (!/\.(?:js|css|png|svg|webmanifest|json|wasm|zip)$/.test(url.split("?")[0])) continue;
    urls.add(url);
  }
  await Promise.all(
    [...urls].map(async (url) => {
      try {
        await cache.add(url);
      } catch {
        /* 单个资源缓存失败不影响其它资源 */
      }
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === "navigate") {
          const shell = await caches.match("./index.html");
          if (shell) return shell;
        }
        return Response.error();
      }),
  );
});
