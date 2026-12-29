# Contributing to Make 2 PDF

Thanks for helping improve Make 2 PDF. This project is client-only and privacy-first: please keep all document processing in the browser and avoid adding telemetry, accounts, or remote document services.

## Getting started

1. Fork and clone the repository.
2. Install dependencies with `pnpm install` (Node.js 20.9+).
3. Run `pnpm dev` and open http://localhost:3000.

## Before opening a pull request

Run all checks:

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Guidelines

- Keep the document theme tokens (`--doc-*`) independent from the application shell tokens (`--gem-sys-*`).
- Add new document themes in `src/features/docs/themes/tokens.ts` with a complete `DocumentTokens` object.
- Scope any user-provided CSS to `.doc-scope` and block unsafe constructs.
- Browser-only libraries (CodeMirror, `docx`, IndexedDB) must never be evaluated during SSR; use `'use client'` and `next/dynamic(..., { ssr: false })` where needed.
- Add unit tests for changes to token merging, Markdown rendering, persistence, or DOCX conversion under `tests/`.
- Keep accessibility in mind: semantic elements, labels, keyboard navigation, and visible focus states.

## Reporting issues

Include the browser and version, steps to reproduce, and whether the issue affects the editor, preview, persistence, PDF printing, or Word export. Note that PDF layout depends on the browser's native print engine.

## License

By contributing, you agree that your contributions are licensed under the MIT License.
