# Bifröst

The website for **Bifröst**: send files and clipboard text between a Windows laptop and an Android phone over your own Wi-Fi.

- Android app: [vaujx/Bifrost-android](https://github.com/vaujx/Bifrost-android)
- Windows app: [vaujx/Bifrost-pc](https://github.com/vaujx/Bifrost-pc)

This repository (`vaujx/Bifrost`) is a plain static site. No build step, no dependencies.

## Publish it (GitHub Pages)

1. Push these files to the root of the `Bifrost` repository, on the `main` branch.
2. On GitHub open **Settings → Pages**.
3. Under **Build and deployment** choose **Deploy from a branch**, pick `main` and `/ (root)`, then Save.
4. After a minute the site is live at `https://vaujx.github.io/Bifrost/`.

## Latest releases update themselves

The page asks GitHub for the newest release of each app every time someone visits (cached for 10 minutes in their browser). To ship a new version:

1. Open the app's repository → **Releases → Draft a new release**.
2. Create a tag such as `v1.1.0`, attach the file, and publish.
   - Android repo: attach the `.apk` (for example `Bifrost.apk`).
   - Windows repo: attach the `.exe` installer (a `.msi` or `.zip` also works).

The website picks the right file by extension, shows the version, date, size and download count, and updates the buttons. Nothing here needs editing.

## Add your screenshots

Put four images in `assets/screenshots/`:

| File | Shown under |
| --- | --- |
| `screenshot1.png` | On your phone (first) |
| `screenshot2.png` | On your phone (second) |
| `screenshot3.png` | On your laptop (first) |
| `screenshot4.png` | On your laptop (second) |

- `.png`, `.jpg`, `.jpeg` and `.webp` all work. Use the same base name.
- Phone shots look best at roughly 1080 × 2280 (portrait). Laptop shots at 16:10, for example 1920 × 1200.
- Until a file exists, a "Screenshot coming soon" placeholder shows. Clicking a real screenshot opens it full size.

## Add your demo videos

Put two videos in `assets/videos/`:

| File | Shown |
| --- | --- |
| `android-demo.mp4` | Phone demo (portrait, 9:16) |
| `pc-demo.mp4` | Laptop demo (landscape, 16:10) |

- Optional: add `android-demo.webm` / `pc-demo.webm` for broader support.
- Optional: add `android-demo.jpg` / `pc-demo.jpg` as the preview image shown before playing.
- GitHub rejects files over 100 MB. Keep each video under that (H.264, 1080p, a few minutes is usually 10 to 40 MB).
- Until a file exists, a "Demo video coming soon" placeholder shows.

## Settings

Everything you might change sits at the top of `js/main.js` (GitHub username, repository names, cache time, accepted image and video types). If you rename a repository, update it there and in the links in `index.html`.

## Folder layout

```
index.html
css/style.css
js/main.js
assets/
  icon.png  favicon.png  apple-touch-icon.png  og.png
  screenshots/   screenshot1..4
  videos/        android-demo.mp4  pc-demo.mp4
.nojekyll
```

## Notes

- GitHub allows 60 anonymous API requests per hour per visitor. The page caches results, and if GitHub can't be reached the buttons fall back to each repository's "latest release" page.
- The social preview image is `assets/og.png` (1200 × 630). Replace it with a screenshot-based card whenever you like.
