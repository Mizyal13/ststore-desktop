const { contextBridge, ipcRenderer } = require('electron')
const CFG = require('./app-config.json')

function siapkan(init = {}) {
  const headers = {}
  const h = init.headers || {}
  if (typeof h.forEach === 'function') h.forEach((v, k) => { headers[k] = v })
  else Object.assign(headers, h)
  let body = init.body
  if (body instanceof URLSearchParams) body = body.toString()
  else if (body && typeof body !== 'string' && typeof body.arrayBuffer === 'function') body = null
  return { method: init.method || 'GET', headers, body }
}

async function proxy(alamat, init = {}) {
  const raw = await ipcRenderer.invoke('app:proxy', alamat, siapkan(init))
  const bytes = Uint8Array.from(atob(raw.body || ''), (c) => c.charCodeAt(0))
  return {
    ok: raw.status >= 200 && raw.status < 300,
    status: raw.status,
    statusText: raw.statusText,
    url: alamat,
    headers: { get: (k) => raw.headers[String(k).toLowerCase()] || '' },
    json: async () => JSON.parse(new TextDecoder().decode(bytes) || 'null'),
    text: async () => new TextDecoder().decode(bytes),
    arrayBuffer: async () => bytes.buffer,
  }
}

const fetchAsli = window.fetch.bind(window)

window.fetch = (input, init) => {
  const alamat = typeof input === 'string' ? input : (input && input.url) || ''
  const cocok = alamat.match(/^https:\/\/(?:store|id|obrol|office|mail)\.selatantech\.com(\/.*)$/)
  if (cocok) return proxy(cocok[1], init)
  return fetchAsli(input, init)
}

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  id: CFG.id,
  scheme: CFG.scheme,
  redirectUri: CFG.redirectUri || `${CFG.scheme}://${CFG.id}${CFG.basePath || '/'}oidc-callback`,
  openAuth: (url) => ipcRenderer.invoke('app:open-auth', url),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  installed: () => ipcRenderer.invoke('app:installed'),
  openApp: (id) => ipcRenderer.invoke('app:open-app', id),
  installDesktop: (id) => ipcRenderer.invoke('app:install-desktop', id),
  apiFetch: proxy,
})
