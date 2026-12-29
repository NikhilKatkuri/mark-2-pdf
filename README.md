# MARK2PDF

A privacy-first Markdown studio for producing printable documents in the browser. Built with React, TypeScript, and Vite. Licensed under MIT.

## Run locally

Install Node.js 24 or newer, then run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Paste Markdown into the editor or open a local Markdown file. Choose a theme and page setup, then select **Export PDF**. In the browser print dialog, choose **Save as PDF**. The PDF uses native text and vector rendering where supported by the browser.

## Features

- Resizable editor and live preview, with syntax coloring and line numbers
- Optional cleanup on paste and a manual cleanup button
- Markdown tables, task lists, footnotes, code highlighting, KaTeX math, and lazy-loaded Mermaid diagrams
- Five themes, A4/Letter/A3, orientation, margins, running header/footer, and page numbers
- Visual page separators, wrapping table cells, and print styles
- Markdown, standalone HTML, and Word exports
- Automatic local draft and settings restoration, plus manual IndexedDB snapshots
- Installable offline PWA in production builds
- Document metrics and custom print CSS

## Build and verify

```sh
npm test
npm run build
npm run preview
```

The build creates `dist/`. Serve it over HTTPS or localhost to enable the service worker. The development server does not enable offline caching.

## Static deployment

Publish the contents of `dist/` to Cloudflare Pages, GitHub Pages, Vercel, or another static host. Use `npm ci && npm run build` as the build command and `dist` as the output directory. Vite uses a relative base for subdirectory hosting. No backend or environment variables are required.

## Privacy and security

Document content is processed locally. There are no accounts, analytics, remote fonts, or document uploads. Markdown HTML is disabled, rendered output is sanitized, remote Markdown images are replaced with text, and Mermaid uses strict security mode. Local storage and IndexedDB are accessible to other users of the same browser profile. Clearing site data removes saved drafts and snapshots. Export anything you need to retain.

The application includes a Content Security Policy in `index.html`. For production, configure equivalent HTTP response headers at the host, including a frame-ancestors restriction. The development server needs inline scripts for Vite refresh.

## Browser considerations

For best results, use a recent Chromium-based browser. Native printing determines the final page breaks and whether running headers, footers, and page counters are supported. Disable the browser's own headers and footers in the print dialog if they duplicate the document settings. Preview page breaks and page counts are estimates.

Word export converts common text, headings, lists, and tables. Complex diagrams, nested formatting, and mathematical layout may differ from the preview. HTML export includes rendered diagrams when available. Wide tables wrap to the available width; landscape orientation provides additional room.

## License

MIT. See LICENSE.

