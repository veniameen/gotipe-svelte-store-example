import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { JSDOM } from "jsdom";

const read = async (file) => (await readFile(file, "utf8")).replaceAll("\r\n", "\n");
const { dependencies } = JSON.parse(await read("package.json"));
const readme = await read("README.md");
const store = new JSDOM(await read("dist/index.html")).window.document;
const typing = new JSDOM(await read("dist/typing.html")).window.document;
const demoUrl = "https://veniameen.github.io/gotipe-svelte-store-example/typing.html";
assert.ok(store.querySelector('a[href="./typing.html"]'));
assert.ok(typing.querySelector('a[href="./"]'));
assert.equal(typing.querySelector("#app").dataset.example, "typing");
assert.equal(typing.querySelector('link[rel="canonical"]').href, demoUrl);
assert.ok(readme.includes("(" + demoUrl + ")"));
assert.match(readme, /\[Edit the code in Svelte Playground\]\[playground\]/);
assert.match(readme, /\[edit the typing example in Svelte Playground\]\[typing\]/);
assert.match(typing.querySelector("footer").textContent, /AI assistance/);
const demoForm = "https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=demo_result.yml";
assert.ok(readme.includes(`[Report a demo result](${demoForm})`));
for (const [page, title] of [[store, "Svelte shared store"], [typing, "Svelte typing and undo"]]) {
  const help = "https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=" +
    encodeURIComponent(title);
  const routes = [...page.querySelectorAll('footer a[href*="/issues/new?"]')];
  assert.deepEqual(routes.map((link) => link.href).sort(), [demoForm, help].sort(), title);
  const link = routes.find((entry) => entry.href === help);
  assert.match(link.textContent, /your (?:own )?Svelte app/i);
  assert.match(link.closest("p").textContent, /public/i);
  assert.ok(readme.includes(`](${help})`));
}

function decode(link) {
  const url = new URL(link);
  assert.equal(url.href.split("#")[0], "https://svelte.dev/playground/hello-world?version=" + dependencies.svelte);
  assert.match(url.hash, /^#[A-Za-z0-9_-]+$/);
  return JSON.parse(gunzipSync(Buffer.from(url.hash.slice(1), "base64url"), { maxOutputLength: 65536 }));
}

async function checkProject(page, entry, sources, pattern) {
  const links = page.querySelectorAll('a[href^="https://svelte.dev/playground/"]');
  assert.equal(links.length, 1, "The page needs one direct Playground link.");
  const definitions = [...readme.matchAll(pattern)];
  assert.equal(definitions.length, 1, "README needs one matching Playground URL.");
  const [link] = definitions;
  const project = decode(links[0].href);
  assert.deepEqual(decode(link[1]), project, "Run node playground.mjs --update-readme after source changes.");
  const files = Object.fromEntries(project.files.map(({ name, type, source }) => [name + "." + type, source]));
  assert.equal(project.files.length, sources.length + 4);
  assert.equal(Object.keys(files).length, sources.length + 4);
  assert.equal(project.files[0].name, "App");
  const app = files["App.svelte"];
  const styles = '  import "./styles.css";\n';
  assert.ok(app.includes(styles));
  assert.ok(app.replace(styles, "").startsWith(await read(entry)));
  assert.ok(files["App.svelte"].includes(await read("LICENSE")));
  assert.match(files["App.svelte"], /AI assistance/);
  for (const name of sources) {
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
}

await checkProject(store, "App.svelte", ["StoreExample.svelte", "SharedStoreView.svelte", "styles.css"], /^\[playground\]: (\S+)$/gm);
await checkProject(typing, "Typing.svelte", ["Notes.svelte", "styles.css"], /^\[typing\]: (\S+)$/gm);
const form = await read(".github/ISSUE_TEMPLATE/demo_result.yml");
assert.match(form, /^ +- Svelte Playground$/m);
assert.match(form, /^ +- My own Svelte app$/m);
assert.ok(form.includes("https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Svelte)"));
console.log("Playground links decode to the same Svelte sources, license and pinned package imports.");
