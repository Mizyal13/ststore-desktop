# Selatan Tech Desktop

Thin Windows desktop shell (Electron) untuk aplikasi Selatan Tech. Aplikasi dimuat dari situs resmi, jadi update langsung tanpa rebuild dan tidak ada kode aplikasi yang dibundel ke dalam exe.

Daftar aplikasi: Gulir, Rana, Utas, Hadir, Lapak, STmail, STbrowser, Obrol, STstore Desktop, Selatan Office 3D.

## Unduh

https://store.selatantech.com/windows

## Build lokal

```bash
npm ci
node scripts/build.mjs gulir          # hasil di release/gulir/
node scripts/build.mjs gulir rana --out dist
```

Butuh Node.js 20+ dan electron-builder (sudah di devDependencies).

## Struktur

- `template/main.cjs`, `template/preload.cjs`: shell Electron.
- `scripts/build.mjs`: generate config per app lalu pakai electron-builder (target portable x64).
- `icons/`: ikon aplikasi (MIT, bagian dari repo ini).
- `.github/workflows/build.yml`: build di GitHub Actions, lalu minta tanda tangan ke SignPath (kalau secret tersedia).

## Code signing policy

Free code signing provided by SignPath.io, certificate by SignPath Foundation.

- Committers and reviewers: [Mizyal13](https://github.com/Mizyal13)
- Approvers: [Mizyal13](https://github.com/Mizyal13)
- Privacy policy: https://store.selatantech.com/privasi/

Setiap rilis ditandatangani lewat SignPath hanya dari build GitHub Actions repo ini.

## Lisensi

MIT, lihat `LICENSE`.
