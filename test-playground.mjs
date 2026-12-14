import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { JSDOM } from "jsdom";

const read = async (file) => (await readFile(file, "utf8")).replaceAll("\r\n", "\n");
const { dependencies } = JSON.parse(await read("package.json"));
const page = new JSDOM(await read("dist/index.html")).window.document;
const links = page.querySelectorAll('a[href^="https://svelte.dev/playground/"]');
assert.equal(links.length, 1, "The static demo needs a direct Playground link.");
const readme = await read("README.md");
const definitions = [...readme.matchAll(/^\[playground\]: (\S+)$/gm)];
assert.equal(definitions.length, 1, "README needs one Playground URL.");
const [link] = definitions;
assert.match(readme, /\[Edit the code in Svelte Playground\]\[playground\]/);

function decode(link) {
  const url = new URL(link);
  assert.equal(url.href.split("#")[0], "https://svelte.dev/playground/hello-world?version=" + dependencies.svelte);
  assert.match(url.hash, /^#[A-Za-z0-9_-]+$/);
  return JSON.parse(gunzipSync(Buffer.from(url.hash.slice(1), "base64url"), { maxOutputLength: 65536 }));
}

const project = decode(links[0].href);
assert.deepEqual(decode(link[1]), project, "Run node playground.mjs --update-readme after source changes.");
const files = Object.fromEntries(project.files.map(({ name, type, source }) => [name + "." + type, source]));
assert.equal(project.files.length, 7);
assert.equal(Object.keys(files).length, 7);
assert.equal(project.files[0].name, "App");
const app = files["App.svelte"];
const styles = '  import "./styles.css";\n';
assert.ok(app.includes(styles));
assert.ok(app.replace(styles, "").startsWith(await read("App.svelte")));
assert.ok(files["App.svelte"].includes(await read("LICENSE")));
assert.match(files["App.svelte"], /AI assistance/);
for (const name of ["StoreExample.svelte", "SharedStoreView.svelte", "styles.css"]) {
  assert.equal(files[name], await read(name));
}
assert.deepEqual(project.aliases, {
  "@gotipe/core": "core.js",
  "@gotipe/core/presets": "presets.js",
  "@gotipe/svelte": "adapter.js",
});
const core = "@gotipe/core@" + dependencies["@gotipe/core"];
const adapter = "@gotipe/svelte@" + dependencies["@gotipe/svelte"];
assert.equal(files["core.js"], 'export { createEditor } from "' + core + '/js";\n');
assert.equal(files["presets.js"], 'export { MinimalPreset } from "' + core + '/presets";\n');
assert.equal(files["adapter.js"], 'export { createEditorState } from "' + adapter + '";\n');
assert.match(await read(".github/ISSUE_TEMPLATE/demo_result.yml"), /^ +- Svelte Playground$/m);
console.log("Playground links decode to the same Svelte sources, license and pinned package imports.");
