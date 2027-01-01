// Cache the complete game after the first online visit.
const CACHE = 'open-frontier-offline-v6';
const FILES = [
 './sandbox.html','./sandbox.js','./tools.js','./tool-models.js','./tool-data.js','./wilderness.html','./wilderness.js','./home.html','./index.html','./style.css','./main.js',
 './world-life.js','./gameplay-systems.js','./construction.js','./mig-monument.js',
 './progression.js','./npc-citizens.js','./jobs-expanded.js','./missions.js','./player-profile.js',
 './city/index.js','./city/layout.js','./city/materials.js','./city/batch.js','./city/signs.js',
 './city/buildings.js','./city/districts.js','./city/landmarks.js','./city/nature.js','./city/roads.js',
 './vendor/three.module.js','./vendor/loaders/GLTFLoader.js','./vendor/utils/BufferGeometryUtils.js',
 './assets/zero-to-legend-logo.svg','./assets/model.glb'
];
self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
 event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('open-frontier-offline-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
 if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
 event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request)));
});
