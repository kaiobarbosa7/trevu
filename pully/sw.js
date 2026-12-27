// Recebe os avisos do Pully com o site fechado (iPhone na Tela de Início, computador e Android pelo navegador).
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('push', (e) => {
  let a = {}
  try { a = e.data.json() } catch {}
  const dados = a.dados || {}
  // o iPhone exige mostrar todo aviso que chega; mensagens da mesma pessoa ficam juntas
  e.waitUntil(self.registration.showNotification(a.titulo || 'Pully', { body: a.corpo || 'Você tem um aviso novo', icon: './icone-192.png', badge: './icone-192.png', data: dados, ...(dados.quem ? { tag: 'conversa-' + dados.quem, renotify: true } : {}) }))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const dados = e.notification.data || {}
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const minha = abertas.find((c) => c.url.startsWith(self.registration.scope))
    if (minha) { minha.postMessage({ aviso: dados }); return minha.focus() }
    return self.clients.openWindow('./?aviso=' + encodeURIComponent(JSON.stringify(dados)))
  })())
})
