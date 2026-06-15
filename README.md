# Nitro + Vite + Module Federation repro

Minimal repro for a **Nitro + `@module-federation/vite`** integration bug: production `vite preview` breaks because `.output/nitro.json` points at the wrong server entry.

## Stack

- [Nitro](https://nitro.build/) via `nitro/vite`
- [Vite](https://vite.dev/) 8
- [@module-federation/vite](https://module-federation.io/) — exposes `./app` from `app/app.ts`

## Issue 1: `vite preview` is broken (Nitro bug)

After `pnpm build`, inspect `.output/nitro.json`:

```json
{
  "serverEntry": "server/_chunks/app.mjs"
}
```

That path is the **Module Federation expose chunk** (`app/app.ts`), not the Nitro server bundle.

The real server entry is `server/index.mjs` (see `.output/server/.vite/manifest.json` — both chunks have `"isEntry": true`).

`vite preview` reads `nitro.json` and loads `serverEntry` as the fetch handler. The expose chunk only exports `setupApp` — no `fetch` — so preview serves **404 for `/` and `/api/*`**.

### Reproduce

```bash
pnpm install
pnpm build
cat .output/nitro.json   # serverEntry points at _chunks/app.mjs
pnpm preview             # open http://localhost:3000 — 404 on / and /api/hello
```

### Workaround

Run the actual server bundle directly:

```bash
pnpm preview:workaround   # node .output/server/index.mjs
```

### Root cause (Nitro)

When multiple Rollup entry chunks exist, Nitro picks the wrong one for `nitro.json.serverEntry`. Module Federation marks expose chunks as entries alongside `server/index.mjs`.

Upstream fix: prefer `index.mjs` when resolving the server entry (`src/build/info.ts` → `resolveNitroServerEntryFileName`).

## Issue 2: Module Federation + Nitro Vite plugin

This is not a Module Federation bug on its own — MF correctly creates extra entry chunks for remotes/exposes. The breakage happens because **Nitro's build metadata does not account for MF's additional entry points**.

`pnpm dev` works because the dev server proxies to Nitro directly and does not rely on `nitro.json`.

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Works — Vite dev + Nitro proxy |
| `pnpm build` | Builds client + Nitro server (but writes wrong `serverEntry`) |
| `pnpm preview` | **Broken** — uses wrong entry from `nitro.json` |
| `pnpm preview:workaround` | **Works** — runs `server/index.mjs` directly |
| `pnpm check` | Prints `nitro.json` `serverEntry` and whether it looks wrong |

## Expected fix

`nitro.json` should contain:

```json
{
  "serverEntry": "server/index.mjs"
}
```

Then `vite preview` should serve the SPA and `/api/hello` correctly.
