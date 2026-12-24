/* Cache de assets de Pobrecraft.
   GitHub Pages envia "no-store": el navegador no guarda las imagenes.
   Este service worker las guarda y las sirve al instante en cada visita.
   Sube CACHE_VERSION cuando cambies imagenes, scripts o JSON. */
const CACHE_VERSION = 'v5';
const CACHE_NAME = 'pobrecraft-' + CACHE_VERSION;
const SCOPE = self.registration.scope;
const ASSETS = [
  "index.html",
  "tarjetas-datos.js",
  "enlaces.js",
  "link.json",
  "requisitos.json",
  "canaima3-1.png",
  "img/3DP Net.webp",
  "img/7zip.webp",
  "img/Arcuz II Dungeons.webp",
  "img/Bandicam.webp",
  "img/CS2D.webp",
  "img/Call of Duty 1.webp",
  "img/Call of Duty 2.webp",
  "img/Camtasia Studio 8.webp",
  "img/Castle Crashers.webp",
  "img/Chaos Legion.webp",
  "img/Classicube.webp",
  "img/Colin McRae Rally 2.webp",
  "img/Command and Conquer Generals.webp",
  "img/Command and Conquer Red Alert 2.webp",
  "img/Condition Zero.webp",
  "img/Counter Strike Source.webp",
  "img/Crystal Disk Info.webp",
  "img/Cuphead.webp",
  "img/Directx 9.webp",
  "img/Dragonball z budokai x.webp",
  "img/Driver Booster.webp",
  "img/Duck Game.webp",
  "img/Epic Battle Fantasy.webp",
  "img/F.lux.webp",
  "img/FIFA 06.webp",
  "img/FIFA 07.webp",
  "img/FIFA 10.webp",
  "img/FIFA 2004.webp",
  "img/FIFA 2005.webp",
  "img/FIFA World Cup 2002.webp",
  "img/FIFA08.webp",
  "img/Five Nights at Freddys.webp",
  "img/FlatOut.webp",
  "img/Ford Racing 2.webp",
  "img/Ford Racing 3.webp",
  "img/Fraps.webp",
  "img/Fruit ninja.webp",
  "img/GTA 3.webp",
  "img/GTA Vice City.webp",
  "img/Half Life 2.webp",
  "img/Half life.webp",
  "img/Happy Wheels.webp",
  "img/Hitman 2 Silent Assassin.webp",
  "img/Hollow Knight.webp",
  "img/Hulk.webp",
  "img/Increase Fps X .webp",
  "img/Juiced.webp",
  "img/Luxor.webp",
  "img/Mario Kart 64.webp",
  "img/Max Payne 1.webp",
  "img/Midnight Club II.webp",
  "img/Moto Racer 2.webp",
  "img/Need for Speed Carbon.webp",
  "img/Need for Speed Most Wanted 2005.webp",
  "img/Need for Speed Undercover.webp",
  "img/Need for Speed Underground 2.webp",
  "img/Need for Speed Underground.webp",
  "img/Need for Speed hot pursuit 2.webp",
  "img/Panda Dome.webp",
  "img/Peggle Deluxe.webp",
  "img/Pes 5.webp",
  "img/Pes 6.webp",
  "img/Pes 8.webp",
  "img/Photoshop CS2.webp",
  "img/Photoshop CS4.webp",
  "img/Photoshop CS6.webp",
  "img/Photoshop.webp",
  "img/Quake III arena.webp",
  "img/Race Driver GRID.webp",
  "img/RonyaSoft CD DVD Label Maker.webp",
  "img/SPP-087-B.webp",
  "img/SPP-Containment Breach.webp",
  "img/Smart Defrag.webp",
  "img/Sonic CD.webp",
  "img/Street Fighter III.webp",
  "img/Street Racing Syndicate.webp",
  "img/Subway Surfers.webp",
  "img/Super Smash Flash 2.webp",
  "img/Terraria.webp",
  "img/The Simpsons Hit and Run.webp",
  "img/Toca2.webp",
  "img/UltraISO.webp",
  "img/UnderCover 10.webp",
  "img/Undertale.png",
  "img/Undertale.webp",
  "img/Unpark CPU.webp",
  "img/Unturned .webp",
  "img/Unturned.webp",
  "img/VLC media player.webp",
  "img/Virtual Cop 2.webp",
  "img/WinRaR.webp",
  "img/Zumas Revenge.webp",
  "img/age of empires II.webp",
  "img/asalto.webp",
  "img/canada.webp",
  "img/counter.webp",
  "img/cpu z.webp",
  "img/doom.webp",
  "img/drivers.webp",
  "img/editor.webp",
  "img/flash.webp",
  "img/fredy.webp",
  "img/google driver.webp",
  "img/gta.webp",
  "img/halo.webp",
  "img/icon.webp",
  "img/java.webp",
  "img/loquendo.webp",
  "img/mediafire.webp",
  "img/minecraft.webp",
  "img/mypal.webp",
  "img/pack.webp",
  "img/paint.webp",
  "img/papa.webp",
  "img/pivot.webp",
  "img/pixeldrain.webp",
  "img/plantas xd.webp",
  "img/portada-pobrecraft.jpeg",
  "img/rufus.webp",
  "img/vice city.webp",
  "img/videopad.webp",
  "img/warcraft.webp",
  "img/windows 10.webp",
  "img/windows 7.webp",
  "img/windows 8.webp",
  "img/windows xp.webp",
  "img-Android/GTA San Andreas .webp",
  "img-Android/GTA Vice City.webp"
];

function assetUrl(path) {
  return new URL(path, SCOPE).href;
}

let cachePromise = null;
function getCache() {
  if (!cachePromise) cachePromise = caches.open(CACHE_NAME);
  return cachePromise;
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    const queue = ASSETS.map(assetUrl);
    let index = 0;
    async function worker() {
      while (index < queue.length) {
        const url = queue[index++];
        try {
          if (await cache.match(url)) continue;
          const res = await fetch(new Request(url, { cache: 'reload' }));
          if (res && res.ok) await cache.put(url, res);
        } catch (err) {}
      }
    }
    const workers = [];
    for (let i = 0; i < 6; i++) workers.push(worker());
    await Promise.all(workers);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (key) {
      if (key.indexOf('pobrecraft-') === 0 && key !== CACHE_NAME) return caches.delete(key);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // HTML desde cache al instante; se actualiza en segundo plano.
    const cacheP = getCache();
    const freshP = fetch(req).then(function (res) {
      if (res && res.ok) {
        const copiaReq = res.clone();
        const copiaIndex = res.clone();
        cacheP.then(function (cache) {
          cache.put(req, copiaReq).catch(function () {});
          cache.put(assetUrl('index.html'), copiaIndex).catch(function () {});
        }).catch(function () {});
      }
      return res;
    });
    event.waitUntil(freshP.then(function () {}, function () {}));
    event.respondWith((async function () {
      const cache = await cacheP;
      let cached = null;
      try {
        cached = (await cache.match(req, { ignoreSearch: true })) || (await cache.match(assetUrl('index.html')));
      } catch (err) {}
      if (cached) return cached;
      try {
        return await freshP;
      } catch (err) {
        return (await caches.match(assetUrl('index.html'))) || Response.error();
      }
    })());
    return;
  }

  const isImage = url.pathname.indexOf(new URL('img/', SCOPE).pathname) === 0;
  const isAsset = isImage || ASSETS.some(function (path) { return assetUrl(path) === url.href; });
  if (!isAsset) return;

  event.respondWith((async function () {
    const cache = await getCache();
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return Response.error();
    }
  })());
});
