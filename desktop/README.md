# Sanatan AI - desktop

Welcome to the Sanatan AI desktop edition. This is a small application built using tauri

## Features
- **Redirect:** Redirects you to Sanatan AI if you are online
- **Offline Support:** Supports offline GUI empowering a PWA like feature.
- **Minimal size:** Very less application size.
- **Eye catching:** Built with eye catching desins and animations.
- **Fast ⚡:** Very fast opening application.

## Releases
The **Desktop release** workflow (`.github/workflows/desktop-release.yml`) runs when `desktop/` changes on `main`, or manually from the Actions tab, where the release can be marked as a pre-release.

It builds the Windows NSIS and MSI installers, downloads the latest APK from [thesanatanai/sanatan-android](https://github.com/thesanatanai/sanatan-android), and publishes them with their SHA-256 checksums as release `desktop-v<major>.<minor>.<run number>`.
