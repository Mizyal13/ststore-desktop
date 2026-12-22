// Build exe portable untuk satu atau beberapa aplikasi.
// Pemakaian: node scripts/build.mjs [id ...] [--out <folder>]
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://store.selatantech.com'
const args = process.argv.slice(2)
let outDir = ''
const minta = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') { outDir = path.resolve(args[++i] || ''); continue }
  if (args[i].startsWith('--')) continue
  minta.push(args[i])
}

const DAFTAR = [
  { id: 'gulir', name: 'Gulir' },
  { id: 'rana', name: 'Rana' },
  { id: 'utas', name: 'Utas' },
  { id: 'hadir', name: 'Hadir' },
  { id: 'lapak', name: 'Lapak' },
  { id: 'stmail', name: 'STmail' },
  { id: 'stbrowser', name: 'STbrowser' },
  { id: 'obrol', name: 'Obrol' },
  { id: 'ststore', name: 'STstore Desktop', basePath: '/apps/ststore/' },
  { id: 'office', name: 'Selatan Office 3D', basePath: '/', url: 'https://office.selatantech.com/office' },
  { id: 'lpstudio', name: 'LP Studio', basePath: '/', url: 'https://build.selatantech.com/' },
].map((a) => ({ ...a, basePath: a.basePath || `/apps/${a.id}/`, scheme: a.scheme || `st${a.id}` }))

const dipilih = minta.length ? minta : DAFTAR.map((a) => a.id)
const unknown = dipilih.filter((id) => !DAFTAR.some((a) => a.id === id))
if (unknown.length) {
  console.error('App tidak dikenal: ' + unknown.join(', '))
  console.error('Pilihan: ' + DAFTAR.map((a) => a.id).join(', '))
  process.exit(1)
}

for (const id of dipilih) {
  const app = DAFTAR.find((a) => a.id === id)
  const dir = path.join(ROOT, 'out', id)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(path.join(dir, 'build'), { recursive: true })
  fs.copyFileSync(path.join(ROOT, 'template', 'main.cjs'), path.join(dir, 'main.cjs'))
  fs.copyFileSync(path.join(ROOT, 'template', 'preload.cjs'), path.join(dir, 'preload.cjs'))
  fs.copyFileSync(path.join(ROOT, 'icons', `${id}.png`), path.join(dir, 'build/icon.png'))

  const cfg = {
    id: app.id,
    name: app.name,
    scheme: app.scheme,
    basePath: app.basePath,
    type: 'hosted',
    webUrl: app.url || `${SITE}${app.basePath}`,
    redirectUri: app.id === 'ststore'
      ? 'ststore://ststore/auth/callback'
      : `${app.scheme}://${app.id}${app.basePath}oidc-callback`,
    site: SITE,
  }
  fs.writeFileSync(path.join(dir, 'app-config.json'), JSON.stringify(cfg, null, 2) + '\n')

  const pkg = {
    name: `selatantech-${app.id}`,
    version: '1.0.0',
    private: true,
    main: 'main.cjs',
    devDependencies: { electron: '38.8.6' },
    build: {
      electronVersion: '38.8.6',
      appId: `com.selatantech.desktop.${app.id}`,
      productName: app.name,
      directories: { output: path.join('..', '..', 'release', app.id), buildResources: 'build' },
      files: ['**/*', '!build/**'],
      win: {
        target: [{ target: 'portable', arch: ['x64'] }],
        icon: 'build/icon.png',
        artifactName: `${app.id}-1.0.0.exe`,
        ...(process.env.WIN_PUBLISHER_NAME ? { publisherName: process.env.WIN_PUBLISHER_NAME } : {}),
      },
      protocols: [{ name: `${app.name} URL`, schemes: [app.scheme] }],
      compression: 'maximum',
    },
  }
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')

  console.log(`\n== Pack Windows ${app.id} ==`)
  // Jalankan CLI lewat node, bukan shim .bin (shim .cmd tidak bisa di-spawn di Windows).
  const cli = path.join(ROOT, 'node_modules', 'electron-builder', 'out', 'cli', 'cli.js')
  execFileSync(process.execPath, [cli, '--win', 'portable', '--x64'], {
    cwd: dir,
    stdio: 'inherit',
  })
  const hasil = path.join(ROOT, 'release', app.id, `${app.id}-1.0.0.exe`)
  if (outDir) {
    fs.mkdirSync(outDir, { recursive: true })
    fs.copyFileSync(hasil, path.join(outDir, `${app.id}.exe`))
  }
  console.log(`Selesai ${app.id}: ${hasil}`)
}
