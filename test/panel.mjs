import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { compile } from "svelte/compiler";
import { checkPanel } from "../check-panel.mjs";
import SharedStoreView from "../.generated/SharedStoreView.client.mjs";

const source = await readFile(new URL("./Panel.svelte", import.meta.url), "utf8");
const { js, warnings } = compile(source, { filename: "Panel.svelte", generate: "client" });
assert.deepEqual(warnings, []);
await writeFile(new URL("../.generated/Panel.client.mjs", import.meta.url), js.code);
const { default: Panel } = await import("../.generated/Panel.client.mjs");
const expected = { remounts: 10, paragraphs: 21, subscriptions: 11, releases: 11 };

export async function testPanel() {
  const size = document.body.childElementCount;
  assert.deepEqual(await checkPanel(SharedStoreView, { props: { name: "Observer" } }), expected);
  for (const [problem, message] of [
    ["leak", /subscription was still active after unmount/],
    ["destroy", /panel destroyed the shared editor/],
    ["stale", /expected 2 paragraphs after the owner edit/],
    ["double", /same subscription was released twice/],
    ["last", /panel missed undo after the last remount/],
    ["none", null],
  ]) {
    const editors = new Set();
    const result = checkPanel(Panel, {
      props: { problem, inspect: (store) => editors.add(store.editor) },
      readCount: (root) => Number(root.querySelector("[data-count]").textContent),
    });
    if (message) await assert.rejects(result, message);
    else assert.deepEqual(await result, expected);
    assert.equal(editors.size, 1);
    assert.equal([...editors][0].isDestroyed, true);
    assert.equal(document.body.childElementCount, size);
  }
}
