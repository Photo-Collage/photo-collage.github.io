<p align="center">
  <a href="https://photo-collage.github.io"><img src="docs/readme/banner.jpg" alt="Photo Collage: make a photo collage in a minute" width="100%"></a>
</p>

<h1 align="center">Photo Collage</h1>

<p align="center">
  <b>A free photo collage maker that works right in your browser.</b><br>
  No sign-up. No watermark. Your photos never leave your device.
</p>

<p align="center">
  <a href="https://github.com/Photo-Collage/photo-collage.github.io/stargazers"><img src="https://img.shields.io/github/stars/Photo-Collage/photo-collage.github.io?style=social" alt="GitHub stars"></a>
  <a href="https://github.com/Photo-Collage/photo-collage.github.io/actions/workflows/deploy.yml"><img src="https://github.com/Photo-Collage/photo-collage.github.io/actions/workflows/deploy.yml/badge.svg" alt="Deploy status"></a>
</p>

<p align="center">
  <a href="https://photo-collage.github.io"><b>Make a collage now</b></a>
  &nbsp;·&nbsp;
  <a href="https://photo-collage.github.io/studio/">Open the editor</a>
  &nbsp;·&nbsp;
  Android app coming soon
</p>

<p align="center">
  <img src="docs/readme/examples.jpg" alt="Collages made with Photo Collage: a travel scrapbook page, a wedding theme, a sunflower frame and a lemon pattern background" width="100%">
</p>

## Why people use it

Most collage apps ask you to create an account, then stamp their logo on your picture, then upload your photos to someone else's server. This one does none of that.

Open the site, drop in your photos and you get a finished collage in seconds. The layout is picked for you based on the shape of your photos. Change anything you like, then save it in full quality.

Everything happens on your own device. Close the tab and nothing is left anywhere.

## What you can make

**Classic collages.** Over 30 layouts for 1 to 16 photos, custom grids up to 10 by 10, or photos stitched edge to edge. Drag the lines between photos to resize them, and swap photos by dragging one onto another.

**Scrapbook pages.** Twelve illustrated themes, from travel and weddings to birthdays, pets and Christmas. Your photos slip into the page at a tilt, under washi tape and stickers, like a real paper album.

**Frames and backgrounds.** Twenty decorative frames: roses, sunflowers, Polaroid, film strip, neon and more. Forty backgrounds too, with patterns such as gingham, lemons and terrazzo, plus textures like watercolor paper, linen and glitter.

**Stickers and emoji.** More than 200 hand-drawn stickers in nine packs, and 150 emoji. Move, resize, rotate and mirror them.

**Text.** Captions in four fonts, any color, with a shadow or a label behind the words.

**The right size for any place.** Square for Instagram, 9:16 for Stories and Reels, 4:5, 16:9, A4 for printing and more. Save as JPG, PNG or WebP up to 4320 pixels, copy to the clipboard or share straight from your phone.

## Quick tools

Each of these opens the editor already set up for the job.

| Tool | Good for |
| :--- | :--- |
| [9 photo collage](https://photo-collage.github.io/9-photo-collage/) | A 3 by 3 grid for a trip, a year or a feed |
| [Photo stitcher](https://photo-collage.github.io/photo-stitcher/) | Joining screenshots or panoramas into one long image |
| [Story collage](https://photo-collage.github.io/story-collage/) | Vertical 9:16 collages for Stories and Reels |
| [Side by side photos](https://photo-collage.github.io/side-by-side-photos/) | Before and after, then and now |
| [Photo grid](https://photo-collage.github.io/photo-grid/) | Any number of rows and columns |
| [Photo overlay](https://photo-collage.github.io/photo-overlay/) | A photo on top of a photo, with a frame and shadow |
| [Collage with text](https://photo-collage.github.io/collage-with-text/) | Invitations, announcements and captions |

## In your language

The site speaks 29 languages: English, Spanish, Portuguese, French, German, Italian, Dutch, Polish, Turkish, Russian, Ukrainian, Arabic, Hindi, Indonesian, Japanese, Korean, Simplified and Traditional Chinese, Vietnamese, Thai, Hebrew, Persian, Swedish, Czech, Romanian, Greek, Hungarian, Malay and Bengali. It opens in your browser's language on the first visit.

If you like it, a star on GitHub helps other people find it.

## On your phone

The editor is built for touch: pinch to zoom a photo, drag to move it, and use the bottom bar for layouts, design, stickers and text. You can also add the site to your home screen.

A native Android app with the same editor is on its way to Google Play. It saves straight to your gallery and works on tablets too.

---

## For developers

The site is a static [Astro](https://astro.build) build with a hand-written TypeScript canvas editor. There is no backend. The Android app wraps the same editor with [Capacitor](https://capacitorjs.com).

### Commands

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | Build the site to `./dist/` |
| `npm run preview` | Preview the build |
| `npm run build:app` | Build the app bundle and sync it into `android/` |
| `npm run android` | Open the Android project in Android Studio |
| `python3 scripts/seo-audit.py dist` | SEO check of the build (see SEO-AUDIT.md) |

### Structure

```text
src/
  components/      page shell, landing, tool pages, studio, editor markup, app home
  scripts/
    layout.ts      layout tree, templates, ratios
    editor.ts      state, canvas rendering, stickers, text, themes, export
    native.ts      save to gallery and share inside the Android app
  data/scrap.json  photo spots of every scrapbook theme
  tools.ts         tool pages and their editor presets
  i18n/            copy for all 29 languages
  pages/           every page in every language, sitemap
public/assets/     stickers, frames, backgrounds, themes, demo and hero photos
android/           Capacitor project and Google Play graphics
scripts/           build helpers, image prompts, SEO audit
```

### Adding things

- **A tool page:** add an entry to `TOOLS` in `src/tools.ts` and its copy under `tools` in every `src/i18n/site/<code>.ts`.
- **A language:** copy `src/i18n/en.ts` and `src/i18n/site/en.ts` to `<code>.ts`, translate them, and add the language to `LANGS` and `SITE` in `src/i18n/index.ts`. Pages, hreflang tags, the sitemap and the language menu pick it up on their own.
- **Stickers, frames or backgrounds:** drop WebP files into the matching folder under `public/assets/`. The editor lists them at build time.

### Deploy

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. In the repository settings, set **Pages > Source** to **GitHub Actions**.
