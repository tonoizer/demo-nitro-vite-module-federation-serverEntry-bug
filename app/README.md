# App entry

`app/app.ts` is exposed via Module Federation (`./app` in `module-federation.config.ts`).

That expose becomes an extra Rollup **entry chunk** (`server/_chunks/app.mjs` in the Nitro server build). Nitro then mistakenly writes that chunk into `.output/nitro.json` as `serverEntry`, which breaks `vite preview`.

See the [root README](../README.md) for full repro steps.
