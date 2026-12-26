import assert from "node:assert/strict";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const html = await readFile(new URL("./dist/index.html", import.meta.url), "utf8");
const page = "https://veniameen.github.io/gotipe-svelte-store-example/";
const dom = new JSDOM(html, { url: page, pretendToBeVisual: true });
for (const key of ["window", "document", "Node", "Element", "HTMLElement", "Text", "Comment", "Event", "MouseEvent", "MutationObserver", "AbortController", "AbortSignal", "navigator", "DOMParser"]) {
  Object.defineProperty(globalThis, key, { configurable: true, value: dom.window[key] });
}
globalThis.getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
const { mount, unmount, tick, flushSync } = await import("svelte");
const { default: Typing } = await import("./.generated/Typing.client.mjs");
const { default: App } = await import("./.generated/App.client.mjs");
const { default: StoreExample } = await import("./.generated/StoreExample.client.mjs");
const { default: SharedStoreView } = await import("./.generated/SharedStoreView.client.mjs");
const { createEditorState } = await import("@gotipe/svelte");
const { MinimalPreset } = await import("@gotipe/core/presets");
const results = [];
const target = document.querySelector("#app");
const waitFor = async (predicate) => {
  const deadline = Date.now() + 2000;
  while (!predicate()) {
    if (Date.now() >= deadline) throw new Error("Expected example state did not settle within two seconds");
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  await tick();
};
const button = (label) => [...target.querySelectorAll("button")].find((item) => item.textContent.trim() === label);
const click = async (label) => {
  const item = button(label);
  assert(item, `Missing button: ${label}`);
  assert.equal(item.disabled, false, `Disabled button: ${label}`);
  item.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await tick();
};
const value = (label) => [...target.querySelectorAll("dl div")].find((item) => item.querySelector("dt")?.textContent === label)?.querySelector("dd")?.textContent;

try {
  const header = document.querySelector("main > header");
  const footer = document.querySelector("main > footer");
  assert.ok(header && footer, "Missing the initial explanation or footer");
  assert.match(header.textContent, /const \{ editor \} = store/);
  assert.match(header.textContent, /\$store\.editor/);
  assert.match(footer.textContent, /AI assistance/);
  assert.match(footer.textContent, /commercial licenses/);
  assert.equal(target.childElementCount, 0);
  assert.ok(document.querySelector("noscript a").href.endsWith("/media/shared-store.mp4"));
  const links = [...footer.querySelectorAll("a")].map((link) => link.href);
  assert.ok(links.includes("https://gotipe.com/docs/frameworks/svelte-solid/?utm_source=github_pages&utm_medium=referral&utm_campaign=svelte_shared_store#share-one-svelte-store-between-two-views"));
  assert.ok(links.includes("https://gotipe.com/docs/resources/licensing/"));

  const meta = (key) => document.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.content;
  assert.equal(document.querySelector('link[rel="canonical"]').href, page);
  assert.equal(meta("og:url"), page);
  assert.match(meta("description"), /Svelte 5/);
  assert.equal(meta("twitter:card"), "summary_large_image");
  for (const channel of ["og", "twitter"]) {
    assert.equal(meta(`${channel}:title`), document.title);
    assert.equal(meta(`${channel}:description`), meta("description"));
    assert.equal(meta(`${channel}:image`), "https://gotipe.com/brand/social-preview.png");
    assert.match(meta(`${channel}:image:alt`), /GoTipe/);
  }
  results.push("The generated page includes the store explanation, guide and sharing metadata before mounting.");

  const app = mount(App, { target });
  assert.equal(document.querySelectorAll("h1").length, 1);
  assert.equal(document.querySelectorAll("footer").length, 1);
  flushSync();
  assert.equal(value("Captured once"), "null");
  assert.equal(value("Live store"), "creating");
  assert.equal(value("Paragraphs"), "0");
  assert.equal(button("Replace with two paragraphs").disabled, true);
  results.push("Initial state: captured null, live creating, zero paragraphs and disabled replacement.");

  await waitFor(() => value("Live store") === "ready");
  assert.equal(value("Captured once"), "null");
  assert.equal(value("Paragraphs"), "1");
  const jump = () => target.querySelector('a[href="#two-views"]');
  assert.ok(jump());
  assert.equal(target.querySelectorAll("h3#two-views").length, 1);
  assert.match(target.textContent, /Start at 1 in each view/);
  await click("Replace with two paragraphs");
  assert.match(target.textContent, /Start at 1 in each view/);
  assert.match(target.textContent, /Mount fresh store/);
  assert.equal(value("Paragraphs"), "2");
  const snapshot = JSON.parse(target.querySelector("pre code").textContent);
  assert.equal(snapshot.blocks.length, 2);
  assert.deepEqual(snapshot.blocks.map((block) => block.content.map((span) => span.text).join("")), ["First.", "Second."]);
  assert.equal(value("Captured once"), "null");
  results.push("Live subscription changes one paragraph to two; JSON is actual editor output and captured value stays null.");

  await click("Unmount component");
  assert.equal(target.querySelector('[aria-label="Live editor store"]'), null);
  assert.match(target.textContent, /Previous editor destroyed: yes/);
  assert.equal(button("Unmount component").disabled, true);
  assert.equal(jump(), null);
  await click("Mount fresh store");
  await waitFor(() => value("Live store") === "ready");
  assert.equal(value("Paragraphs"), "1");
  assert.match(target.textContent, /Ready instances: 2/);
  results.push("Unmount removes the child and observes destruction; remount creates a fresh one-paragraph document.");

  await click("Try invalid document");
  await waitFor(() => value("Live store") === "failed");
  assert.match(target.querySelector('[role="alert"]').textContent, /Could not create the editor/);
  assert.equal(button("Replace with two paragraphs").disabled, true);
  assert.match(target.textContent, /Creation errors: 1/);
  assert.equal(jump(), null);
  await click("Mount fresh store");
  await waitFor(() => value("Live store") === "ready");
  assert.equal(value("Paragraphs"), "1");
  assert.equal(target.querySelector('[role="alert"]'), null);
  assert.ok(jump());
  const template = "demo_result.yml";
  const reportUrl = `https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=${template}`;
  const report = [...footer.querySelectorAll("a")].find((link) => link.textContent === "Report a demo result");
  assert.equal(report?.href, reportUrl);
  const readme = await readFile(new URL("./README.md", import.meta.url), "utf8");
  assert.ok(readme.includes(`[Report a demo result](${reportUrl})`));
  await access(new URL(`./.github/ISSUE_TEMPLATE/${template}`, import.meta.url));
  results.push("The demo and README open the same result form from this repository.");

  await unmount(app);
  assert.equal(target.textContent, "");
  results.push("Real schema creation failure is visible, replacement stays disabled, and fresh mount recovers.");

  const child = mount(StoreExample, { target });
  await waitFor(() => child.store.editor !== null);
  const store = child.store;
  const retired = store.editor;
  const view = (name) => target.querySelector(`[role="group"][aria-label="${name}"]`);
  const count = (name) => view(name).querySelector("output").textContent;
  const edit = async (name) => {
    view(name).querySelector("button").click();
    await tick();
  };
  // Observe another instance of the same view to check its subscription
  // directly. An edit after each removal must never reach a retired view.
  let subscriptions = 0;
  let cleanups = 0;
  let deliveries = 0;
  const observedStore = {
    subscribe(listener) {
      subscriptions += 1;
      const off = store.subscribe((snapshot) => { deliveries += 1; listener(snapshot); });
      return () => { cleanups += 1; off(); };
    },
  };
  let paragraphs = 1;
  for (let cycle = 1; cycle <= 10; cycle += 1) {
    const observer = mount(SharedStoreView, { target, props: { store: observedStore, name: "Observer" } });
    await tick();
    assert.equal(subscriptions, cycle);
    assert.equal(count("Observer"), String(paragraphs));
    await edit("First view");
    paragraphs += 1;
    assert.equal(count("First view"), String(paragraphs));
    assert.equal(count("Second view"), String(paragraphs));
    assert.equal(count("Observer"), String(paragraphs));

    await click("Remove first view");
    assert.equal(view("First view"), null);
    assert.equal(count("Second view"), String(paragraphs));
    assert.equal(store.editor, retired);
    assert.equal(retired.isDestroyed, false);
    await unmount(observer);
    assert.equal(cleanups, cycle);
    const before = deliveries;
    await edit("Second view");
    paragraphs += 1;
    assert.equal(count("Second view"), String(paragraphs));
    assert.equal(store.state.blocks.length, paragraphs);
    assert.equal(deliveries, before);

    await click("Restore first view");
    assert.equal(store.editor, retired);
    assert.equal(count("First view"), String(paragraphs));
    assert.equal(count("Second view"), String(paragraphs));
  }
  results.push("Ten sibling remounts keep the same editor. Both views agree after every survivor edit.");
  results.push("Each observer unsubscribes exactly once and receives no edits after unmount.");

  const observed = [];
  const off = store.subscribe((state) => observed.push(state));
  await unmount(child);
  assert.equal(retired.isDestroyed, true);
  assert.equal(store.editor, null);
  assert.equal(store.state, undefined);
  assert.equal(observed.at(-1).editor, null);
  off();
  results.push("Component cleanup destroys the actual editor and publishes the null/undefined terminal store state.");

  const lifecycle = [];
  let lateEditor;
  const late = createEditorState({ extensions: [MinimalPreset], engine: "js", onCreate: ({ editor }) => { lateEditor = editor; lifecycle.push("created"); }, onDestroy: () => lifecycle.push("destroyed") });
  const lateValues = [];
  const stopLate = late.subscribe((state) => lateValues.push(state));
  late.destroy();
  await waitFor(() => lifecycle.includes("destroyed"));
  assert.deepEqual(lifecycle, ["created", "destroyed"]);
  assert.equal(lateEditor.isDestroyed, true);
  assert(lateValues.every((state) => state.editor === null));
  stopLate();
  results.push("Destroy before initialization settles retires the late editor without exposing it through the store.");

  const errors = [];
  const failed = createEditorState({ extensions: [MinimalPreset], engine: "js", content: { version: 1, blocks: [{ id: "bad", type: "not-in-schema", attrs: {}, content: [], children: [] }] }, onError: (error) => errors.push(error) });
  await waitFor(() => failed.error !== null);
  assert.equal(failed.error.code, "VALIDATION_ERROR");
  assert.equal(errors.length, 1);
  assert.equal(errors[0], failed.error);
  assert.equal(failed.editor, null);
  failed.destroy();
  results.push("Invalid schema reports the same VALIDATION_ERROR once through onError and the store.");

  const typing = mount(Typing, { target });
  await waitFor(() => target.querySelector(".notes .bold"));
  const notes = target.querySelector('.notes[role="textbox"]');
  assert.equal(notes.textContent.trim(), "Hello from Svelte.");
  assert.equal(notes.querySelector("p[data-block-id]").dataset.blockType, "paragraph");
  const bold = notes.querySelector(".bold");
  assert.equal(bold.textContent, "Svelte");
  assert.match(getComputedStyle(bold).fontWeight, /^(bold|700)$/);
  assert.equal(notes.getAttribute("contenteditable"), "true");
  await unmount(typing);
  assert.equal(target.textContent, "");
  assert.notEqual(notes.getAttribute("contenteditable"), "true");
  results.push("Typing mounts one editable paragraph with visible bold marks and releases it on unmount.");

  const { testPanel } = await import("./test/panel.mjs");
  await testPanel();
  results.push("The standalone panel check catches stale counts, a leaked listener, double cleanup and premature destruction.");

  await mkdir("output", { recursive: true });
  await writeFile("output/client.json", `${JSON.stringify({ passed: results.length, results, environment: "Svelte client runtime in jsdom; not native browser acceptance" }, null, 2)}\n`);
  console.log(results.join("\n"));
} finally {
  dom.window.close();
}
