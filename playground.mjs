import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const read = async (file) => (await readFile(file, "utf8")).replaceAll("\r\n", "\n");

// The Playground reads a gzip-compressed project from the URL fragment.
// Include only the public sample files. No editor state or user data goes into this URL.
export async function playgroundUrl(example) {
  const typing = example === "typing";
  if (!typing && example !== "store") throw new Error("Unknown example " + example);
  const entry = typing ? "Typing" : "App";
  const { dependencies } = JSON.parse(await read("package.json"));
  const core = "@gotipe/core@" + dependencies["@gotipe/core"];
  const adapter = "@gotipe/svelte@" + dependencies["@gotipe/svelte"];
  const files = [];
  for (const name of typing ? ["Typing", "Notes"] : ["App", "StoreExample", "SharedStoreView"]) {
    let source = await read(name + ".svelte");
    if (name === entry) {
      source = source.replace("<script>", '<script>\n  import "./styles.css";');
      source += "\n<!--\nGoTipe example prepared with AI assistance.\n" + await read("LICENSE") + "-->\n";
    }
    files.push({ name: name === entry ? "App" : name, type: "svelte", source });
  }
  files.push({ name: "styles", type: "css", source: await read("styles.css") });

  // Route the adapter's own core import through the same version as the preset.
  // This example uses the JS engine and does not need the optional WASM module.
  const aliases = {};
  for (const [specifier, name, symbol, target] of [
    ["@gotipe/core", "core", "createEditor", core + "/js"],
    ["@gotipe/core/presets", "presets", "MinimalPreset", core + "/presets"],
    ["@gotipe/svelte", "adapter", "createEditorState", adapter],
  ]) {
    aliases[specifier] = name + ".js";
    files.push({ name, type: "js", source: 'export { ' + symbol + ' } from "' + target + '";\n' });
  }
  const name = typing ? "GoTipe · Undo in a Svelte editor" : "GoTipe · One Svelte store, two views";
  const project = { name, files, aliases };
  const fragment = gzipSync(JSON.stringify(project)).toString("base64url");
  return "https://svelte.dev/playground/hello-world?version=" + dependencies.svelte + "#" + fragment;
}

if (import.meta.main && process.argv[2] === "--update-readme") {
  let readme = await read("README.md");
  for (const [label, example] of [["playground", "store"], ["typing", "typing"]]) {
    const marker = new RegExp("^\\[" + label + "\\]: \\S+$", "gm");
    if (readme.match(marker)?.length !== 1) throw new Error("Expected one " + label + " reference.");
    readme = readme.replace(marker, "[" + label + "]: " + await playgroundUrl(example));
  }
  await writeFile("README.md", readme);
}
