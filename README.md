# Tran Khanh Huy · Video Portfolio

A cinematic, JSON-driven portfolio presentation with a browser preview and an HTML → PNG frames → H.264 MP4 rendering pipeline.

## Requirements
- Node.js 18+
- FFmpeg installed and available as `ffmpeg` on your PATH
- Chromium (installed by Playwright)

## Quick start

```bash
npm install
npx playwright install chromium
npm run validate
npm run preview
```

Open `http://localhost:4173` to preview the 60-second animation.

Render an MP4:

```bash
npm run render
```

Output: `output/tran-khanh-huy-portfolio.mp4`

Render another JSON file or choose a custom output path:

```bash
node scripts/render.js examples/portfolio.json output/custom.mp4
```

## Customize
Edit `examples/portfolio.json`. It is the source of truth for the render script: dimensions, frame rate, duration, scene timing and content. Text is escaped before it is inserted into the DOM.

Supported scene types: `intro`, `role`, `about`, `skills`, `projects`, `stats`, `contact`.

## Rendering notes
- The timeline is time-addressable: `window.seekTo(seconds)` computes the visual state directly.
- Rendering captures one frame per timestamp and encodes those frames with FFmpeg.
- The animation timeline is deterministic for a given script and browser environment. MP4 files are not guaranteed to be byte-identical across different FFmpeg, Chromium, font or operating-system versions.
- FFmpeg is a system dependency; it is not installed by `npm install`.
- Google Fonts are used for preview/render when network access is available. System fallbacks are provided.

## Project layout

```text
src/       HTML, CSS, scene templates and timeline engine
scripts/   validation, preview server and MP4 renderer
examples/  editable portfolio JSON
output/    rendered MP4 files
```

## License
MIT
