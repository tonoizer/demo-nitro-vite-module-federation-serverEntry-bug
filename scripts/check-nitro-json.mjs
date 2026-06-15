import { readFile } from "node:fs/promises";

const path = ".output/nitro.json";

let buildInfo;
try {
  buildInfo = JSON.parse(await readFile(path, "utf8"));
} catch {
  console.error(`Missing ${path}. Run pnpm build first.`);
  process.exit(1);
}

const { serverEntry } = buildInfo;
const looksWrong = serverEntry && !/(^|\/)index\.mjs$/.test(serverEntry);

console.log(`nitro.json serverEntry: ${serverEntry ?? "(missing)"}`);
console.log(
  looksWrong
    ? "BUG: serverEntry is not server/index.mjs — vite preview will not work."
    : "OK: serverEntry points at the Nitro server bundle."
);
process.exit(looksWrong ? 1 : 0);
