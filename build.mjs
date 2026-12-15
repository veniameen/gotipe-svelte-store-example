import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { compile } from "svelte/compiler";
import { build } from "esbuild";
import { playgroundUrl } from "./playground.mjs";

const warnings = [];
await rm("dist", { recursive: true, force: true });
await Promise.all([".generated", "dist", "output"].map((path) => mkdir(path, { recursive: true })));
const components = ["App", "StoreExample", "SharedStoreView", "Typing", "Notes"];
for (const name of components) {
  const source = await readFile(`${name}.svelte`, "utf8");
  for (const generate of ["client", "server"]) {
    const result = compile(source, { filename: `${name}.svelte`, generate, css: "injected", dev: false });
    warnings.push(...result.warnings.map(({ code, message }) => ({ name, generate, code, message })));
    const code = result.js.code.replace(/(\.\/\w+)\.svelte(?=['"])/g, `$1.${generate}.mjs`);
    await writeFile(`.generated/${name}.${generate}.mjs`, code);
  }
}
await writeFile("output/compile.json", `${JSON.stringify({ warnings }, null, 2)}\n`);
if (warnings.length) throw new Error("Review output/compile.json before accepting compiler warnings");
await build({
  entryPoints: ["main.mjs"],
  bundle: true,
  format: "esm",
  platform: "browser",
  outfile: "dist/app.js",
  define: { "process.env.NODE_ENV": '"production"' },
});
for (const [page, example] of [["index.html", "store"], ["typing.html", "typing"]]) {
  const html = await readFile(page, "utf8");
  await writeFile("dist/" + page, html.replace("{{PLAYGROUND_URL}}", await playgroundUrl(example)));
}
await cp("styles.css", "dist/styles.css");
await cp("media", "dist/media", { recursive: true });
console.log("Built the static browser example and separate client/server test modules; no compiler warnings.");
