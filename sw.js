const CACHE = 'royal-flush-v1';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./dist/bundle.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./assets/audio/button_click.wav",
  "./assets/audio/card_deal.wav",
  "./assets/audio/card_flip.wav",
  "./assets/audio/card_peek.wav",
  "./assets/audio/card_shuffle.wav",
  "./assets/audio/chip_clink.wav",
  "./assets/audio/chip_pot_win.wav",
  "./assets/audio/chip_stack.wav",
  "./assets/audio/fold.wav",
  "./assets/audio/lose_tone.wav",
  "./assets/audio/lounge_bgm.mp3",
  "./assets/audio/showdown_reveal.wav",
  "./assets/audio/turn_chime.wav",
  "./assets/audio/win_chime.wav",
  "./assets/backgrounds/felt_matte.png",
  "./assets/backgrounds/table_bg.png",
  "./assets/fonts/Spectral-Bold.ttf",
  "./assets/fonts/Spectral-Regular.ttf",
  "./assets/sprites/avatar_julian.png",
  "./assets/sprites/avatars_4x1.png",
  "./assets/sprites/card_back.png",
  "./assets/sprites/chips_4x1.png"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : undefined))
  );
});
