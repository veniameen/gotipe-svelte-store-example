import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { render } from "svelte/server";
import App from "./.generated/App.server.mjs";

assert.equal(typeof window, "undefined");
assert.equal(typeof document, "undefined");
const { body } = render(App);
assert.match(body, /Captured once<\/dt><dd>null/);
assert.match(body, /Live store<\/dt><dd>creating/);
assert.match(body, /Paragraphs<\/dt><dd>0/);
assert.match(body, /button type="button" disabled[^>]*>Replace with two paragraphs/);
assert.match(body, /Ready instances: 0/);
await mkdir("output", { recursive: true });
await writeFile("output/server.json", `${JSON.stringify({ passed: true, body, scope: "Static server render without DOM; no editor created and no hydration claim" }, null, 2)}\n`);
console.log("Static server render passed: no DOM, no ready editor, empty store and disabled replacement.");
