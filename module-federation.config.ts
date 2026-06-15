import { createModuleFederationConfig } from "@module-federation/vite";

export default createModuleFederationConfig({
  name: "demo",
  filename: "remoteEntry.js",
  manifest: true,
  exposes: {
    "./app": "./app/app.ts",
  },
});
