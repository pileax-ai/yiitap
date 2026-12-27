# React Demo

Demo application for `@yiitap/react` (the React implementation of the Yiitap
editor), ported from `apps/vue`.

## Routes

- `/` — full editor demo (`YiiEditor`): all extensions, custom database block,
  AI menu/block (OpenAI compatible streaming), Yjs + Hocuspocus collaboration,
  find & replace, document TOC, settings drawer and demo content fixtures.
- `/code/editor` — standalone code editor demo (`YiiCodeEditor`).

## Development

```shell
# from the repository root
pnpm install
pnpm dev-react
```

Or from this directory:

```shell
vite
vite build
vite preview
```

In dev mode `@yiitap/react` is aliased to `packages/react/src/index.ts` so the
library can be edited without rebuilding it. Production builds use the built
package (`packages/react/dist` + `dist/react.css`), so run
`pnpm -F @yiitap/react build` first.

## Notes

- Collaboration requires a Hocuspocus server (default `ws://localhost:9621`),
  configurable in the settings drawer. The demo does not ship a server.
- Demo content lives in `src/data` and was copied from `apps/vue/src/data`.
- Demo settings (locale, content source, AI option, collaboration token) are
  persisted in `localStorage` (`yiitap.*` keys) and `?source=` URL param.
- The editor is remounted when toggling *Editable* (content is preserved via
  the latest JSON snapshot). This works around an upstream `@yiitap/react`
  issue where the callout popover (`disable={!isEditable}`) unmounts a DOM
  node that tippy.js has reparented into its popper.
