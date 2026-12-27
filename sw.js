/* Cockpit de Carreira: guarda o app no aparelho para abrir na hora e sem internet.
   MARCA muda quando qualquer arquivo muda (npm run marca; o teste confere). É ela que faz o navegador perceber a versão nova,
   que fica esperando até a pessoa tocar em "Atualizar" ou fechar o app. */
const VERSAO = '1.0.0';
const MARCA = 'f355a2488c';
const GUARDADO = `cockpit-carreira-${VERSAO}-${MARCA}`;
const ARQUIVOS = [
  './',
  'manifest.json',
  'css/estilo.css',
  'js/tema.js',
  'js/texto.js',
  'js/datas.js',
  'js/modelo.js',
  'js/habilidades.js',
  'js/registros.js',
  'js/perfil.js',
  'js/plano.js',
  'js/revisoes.js',
  'js/resumos.js',
  'js/publico.js',
  'js/backup.js',
  'js/exemplos.js',
  'js/loja.js',
  'js/ui.js',
  'js/app.js',
  'js/versoes.js',
  'js/tela-versoes.js',
  'js/tela-registro.js',
  'js/tela-linha.js',
  'js/tela-painel.js',
  'js/tela-perfil.js',
  'js/tela-habilidades.js',
  'js/tela-plano.js',
  'js/tela-revisoes.js',
  'js/tela-resumos.js',
  'js/tela-ajustes.js',
  'js/inicio.js',
  'fontes/bricolage.woff2',
  'fontes/figtree.woff2',
  'icones/icone.svg',
  'icones/icone-180.png',
  'icones/icone-192.png',
  'icones/icone-512.png'
];

self.addEventListener('install', (ev) => ev.waitUntil((async () => {
  const c = await caches.open(GUARDADO);
  // 'reload' ignora o cache comum do navegador: nada de misturar arquivo velho com novo.
  await c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })));
})()));

self.addEventListener('activate', (ev) => ev.waitUntil((async () => {
  // Outros apps moram no mesmo endereço (github.io): só mexe no que é deste.
  const antigos = (await caches.keys()).filter((n) => n.startsWith('cockpit-carreira-') && n !== GUARDADO);
  for (const n of antigos) await caches.delete(n);
  await self.clients.claim();
  // Outra aba parada na versão anterior gravaria por cima sem conhecer os campos novos: todas mudam juntas.
  if (antigos.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));

self.addEventListener('message', (ev) => { if (ev.data === 'atualizar') self.skipWaiting(); });

self.addEventListener('fetch', (ev) => {
  const { request } = ev;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.url.endsWith('?nova')) return; // o resumo da versão nova vem da rede, não da cópia antiga
  ev.respondWith((async () => {
    const c = await caches.open(GUARDADO);
    const achado = await c.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true });
    return achado || fetch(request);
  })());
});
