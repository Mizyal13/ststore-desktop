// Selatan Tech Desktop: thin Electron shell yang membuka aplikasi web resmi.
// Source: https://github.com/Mizyal13/ststore-desktop (MIT)
const path = require('node:path')
const fs = require('node:fs')
const fsp = require('node:fs/promises')
const { Readable } = require('node:stream')
const { pipeline } = require('node:stream/promises')
const { app, BrowserWindow, ipcMain, shell } = require('electron')

const CFG = require('./app-config.json')
const SITE = 'https://store.selatantech.com'

function hostDiizinkan(url) {
  try {
    return /^https:\/\/(?:store|id|obrol|office|mail|build)\.selatantech\.com\//.test(new URL(url).href)
  } catch {
    return false
  }
}

async function upstream(target, opsi = {}) {
  if (!hostDiizinkan(target)) throw new Error('Host tidak diizinkan')
  const res = await fetch(target, {
    method: opsi.method || 'GET',
    headers: opsi.headers || {},
    body: opsi.body,
    redirect: 'follow',
  })
  const data = await res.arrayBuffer()
  const headers = {}
  for (const [k, v] of res.headers.entries()) {
    if (['content-encoding', 'content-length', 'transfer-encoding', 'connection'].includes(k.toLowerCase())) continue
    headers[k] = v
  }
  return {
    status: res.status,
    statusText: res.statusText,
    headers,
    body: Buffer.from(data).toString('base64'),
  }
}

function registerFile(id) {
  return /^[a-z0-9-]+$/.test(id || '')
}

ipcMain.handle('app:proxy', async (_e, alamat, opsi = {}) => {
  const target = /^https:\/\//.test(alamat) ? alamat : SITE + (alamat.startsWith('/') ? alamat : '/' + alamat)
  return upstream(target, opsi)
})

ipcMain.handle('app:open-auth', async (_e, alamat) => {
  if (!hostDiizinkan(alamat)) return false
  await shell.openExternal(alamat)
  return true
})

ipcMain.handle('app:open-external', async (_e, alamat) => {
  if (!/^https:\/\//.test(alamat)) return false
  await shell.openExternal(alamat)
  return true
})

ipcMain.handle('app:installed', async () => [])

ipcMain.handle('app:open-app', async (_e, id) => {
  if (!registerFile(id)) return false
  if (id === CFG.id && win) {
    win.focus()
    return true
  }
  await shell.openExternal(`${SITE}/app/${id}?desktop=1`)
  return false
})

// Unduh .exe aplikasi dari situs resmi lalu langsung jalankan (install -> buka).
ipcMain.handle('app:install-desktop', async (_e, id) => {
  if (!registerFile(id)) return { ok: false, message: 'Id aplikasi tidak sah' }
  const folder = path.join(app.getPath('downloads'), 'STstore Desktop')
  const dest = path.join(folder, `${id}.exe`)
  try {
    await fsp.mkdir(folder, { recursive: true })
    const res = await fetch(`${SITE}/windows/${id}.exe`, { redirect: 'follow' })
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
    await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest))
    const err = await shell.openPath(dest)
    if (err) return { ok: true, path: dest, message: 'Berkas tersimpan, tapi gagal dibuka: ' + err }
    return { ok: true, path: dest }
  } catch (e) {
    return { ok: false, message: 'Gagal mengunduh: ' + (e && e.message ? e.message : e) }
  }
})

// Callback OIDC dari browser sistem memakai custom scheme (mis. stgulir://gulir/apps/gulir/oidc-callback).
// Jendela Electron memuat situs https, jadi scheme diterjemahkan dulu ke URL https yang sama.
function keHttps(url) {
  if (!url || !url.startsWith(CFG.scheme + '://')) return url
  try {
    const u = new URL(url)
    return SITE + u.pathname + u.search + u.hash
  } catch {
    return url
  }
}

let win = null

function buatJendela() {
  win = new BrowserWindow({
    width: 1120,
    height: 780,
    minWidth: 420,
    minHeight: 520,
    title: CFG.name,
    backgroundColor: '#0f1115',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })
  win.setMenuBarVisibility(false)
  win.loadURL(CFG.webUrl)
  win.on('closed', () => { win = null })
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('https://id.selatantech.com/')) {
      e.preventDefault()
      shell.openExternal(url)
    }
  })
}

const terkunci = app.requestSingleInstanceLock()

if (!terkunci) {
  app.quit()
} else {
  app.on('second-instance', (_e, argv) => {
    const balik = argv.find((a) => a.startsWith(CFG.scheme + '://'))
    if (balik && win) win.loadURL(keHttps(balik))
    else if (win) win.focus()
  })
  app.on('open-url', (e, url) => {
    e.preventDefault()
    if (win) win.loadURL(keHttps(url))
  })
  app.whenReady().then(() => {
    app.setAsDefaultProtocolClient(CFG.scheme, process.env.PORTABLE_EXECUTABLE_FILE || process.execPath)
    buatJendela()
    app.on('activate', () => { if (!win) buatJendela() })
  })
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
