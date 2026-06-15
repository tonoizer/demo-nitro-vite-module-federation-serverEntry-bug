import { defineConfig } from "vite";
import { federation } from "@module-federation/vite";
import { nitro } from "nitro/vite";
import moduleFederationConfig from "./module-federation.config.ts";

// Nitro + @module-federation/vite: MF expose chunks become extra Rollup entries.
// Nitro may write the wrong chunk to .output/nitro.json → vite preview breaks.
// See README.md and run `pnpm check` after build.
export default defineConfig({
  plugins: [nitro(), federation(moduleFederationConfig)],
  server: {
    origin: "http://localhost:3000",
  },
  resolve: {
    tsconfigPaths: true,
  },
});
