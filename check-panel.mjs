import { mount, tick, unmount } from "svelte";
import { MinimalPreset } from "@gotipe/core/presets";
import { createEditorState } from "@gotipe/svelte";

// Run in a DOM test with the client runtime. Only the test owns this disposable store.
export async function checkPanel(Panel, {
  props = {},
  readCount = (root) => Number(root.querySelector("output")?.textContent),
} = {}) {
  if (typeof document === "undefined" || typeof window === "undefined") {
    throw new Error("Run checkPanel in a browser or a client test with a DOM.");
  }
  const store = createEditorState({
    extensions: [MinimalPreset],
    engine: "js",
    content: "<p>Disposable note.</p>",
  });
  const root = document.createElement("div");
  let subscriptions = 0;
  let releases = 0;
  let deliveries = 0;
  let cycle = 0;
  let panel;
  function verify(ok, reason) {
    if (!ok) throw new Error(`Panel cycle ${cycle}: ${reason}`);
  }
  // Forward live getters. Spreading the store would freeze the initial state.
  const tracked = {
    get editor() { return store.editor; },
    get state() { return store.state; },
    get error() { return store.error; },
    destroy: () => store.destroy(),
    subscribe(listener) {
      subscriptions += 1;
      const off = store.subscribe((value) => {
        deliveries += 1;
        listener(value);
      });
      let closed = false;
      return () => {
        verify(!closed, "the same subscription was released twice");
        closed = true;
        releases += 1;
        off();
      };
    },
  };
  let stop;
  let timer;
  try {
    document.body.append(root);
    const editor = await new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Timed out waiting for the GoTipe editor.")), 5000);
      stop = store.subscribe((value) => {
        if (value.error) reject(value.error);
        if (value.editor) resolve(value.editor);
      });
    });
    clearTimeout(timer);
    let count = 1;
    const ownerAlive = () => verify(store.editor === editor && !editor.isDestroyed,
      "the panel destroyed the shared editor");
    const show = async () => {
      panel = mount(Panel, { target: root, props: { ...props, store: tracked } });
      await tick();
      ownerAlive();
      verify(subscriptions > releases, "no active subscription to the supplied store");
      verify(readCount(root) === count, `expected ${count} paragraphs on mount`);
    };
    const close = async () => {
      const current = panel;
      panel = undefined;
      await unmount(current);
      ownerAlive();
      verify(subscriptions === releases, "a subscription was still active after unmount");
    };
    const edit = async () => {
      editor.chain().insertBlockAfter("paragraph").run();
      await tick();
      count += 1;
      ownerAlive();
      verify(store.state.blocks.length === count, "the owner could not add a paragraph");
    };

    await show();
    while (cycle < 10) {
      cycle += 1;
      await edit();
      verify(readCount(root) === count, `expected ${count} paragraphs after the owner edit`);
      await close();
      const before = deliveries;
      await edit();
      verify(deliveries === before, "the removed panel received another update");
      await show();
    }
    // A final mount could show the latest value and still ignore later updates.
    verify(editor.undo(), "the owner could not undo the last edit");
    await tick();
    ownerAlive();
    verify(store.state.blocks.length === count - 1 && readCount(root) === count - 1,
      "the panel missed undo after the last remount");
    verify(editor.redo(), "the owner could not restore the last edit");
    await tick();
    ownerAlive();
    verify(store.state.blocks.length === count && readCount(root) === count,
      "the panel missed redo after the last remount");
    await close();
    return { remounts: cycle, paragraphs: count, subscriptions, releases };
  } finally {
    clearTimeout(timer);
    try {
      if (panel) await unmount(panel);
    } finally {
      root.remove();
      stop?.();
      store.destroy();
    }
  }
}
