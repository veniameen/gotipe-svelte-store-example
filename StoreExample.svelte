<script>
  import { MinimalPreset } from "@gotipe/core/presets";
  import { createEditorState } from "@gotipe/svelte";
  import { onDestroy } from "svelte";
  import SharedStoreView from "./SharedStoreView.svelte";

  export let invalidDocument = false;
  export let onready;
  export let onretired;
  export let onfailure;

  export const store = createEditorState({
    extensions: [MinimalPreset],
    engine: "js",
    content: invalidDocument
      ? { version: 1, blocks: [{ id: "invalid", type: "not-in-schema", attrs: {}, content: [], children: [] }] }
      : "<p>One paragraph.</p>",
    onError: (error) => onfailure?.(error),
  });

  // Deliberately capture once so the difference from $store is visible.
  const { editor: capturedEditor } = store;
  let showFirstView = true;
  let announcedEditor = null;
  const unsubscribe = store.subscribe(({ editor }) => {
    if (editor && editor !== announcedEditor) {
      announcedEditor = editor;
      onready?.(editor);
    }
  });

  onDestroy(() => {
    unsubscribe();
    const retiring = store.editor;
    store.destroy();
    onretired?.(retiring ? retiring.isDestroyed : null);
  });
</script>

<section aria-label="Live editor store">
  <h2>Read the current store</h2>
  <dl>
    <div><dt>Captured once</dt><dd>{capturedEditor ? "ready" : "null"}</dd></div>
    <div><dt>Live store</dt><dd>{$store.error ? "failed" : $store.editor ? "ready" : "creating"}</dd></div>
    <div><dt>Paragraphs</dt><dd>{$store.state?.blocks.length ?? 0}</dd></div>
  </dl>
  <p>The captured value stays null. The subscribed values follow editor creation and updates.</p>
  <button
    type="button"
    disabled={!$store.editor}
    onclick={() => $store.editor?.setContent("<p>First.</p><p>Second.</p>")}
  >Replace with two paragraphs</button>
  {#if $store.error}
    <p role="alert">Could not create the editor: {$store.error.message}</p>
  {/if}
  <h3>Current document JSON</h3>
  <p>This is read-only output from the editor, not an editable document surface.</p>
  <pre aria-label="Current document JSON"><code>{$store.editor ? JSON.stringify($store.editor.getJSON(), null, 2) : "No editor yet."}</code></pre>
  <h3>Two views, one editor</h3>
  <p>Add a paragraph from either view and watch both counts. Remove the first view and try another edit in the second.</p>
  <button type="button" onclick={() => { showFirstView = !showFirstView; }}>
    {showFirstView ? "Remove first view" : "Restore first view"}
  </button>
  {#if showFirstView}
    <SharedStoreView {store} name="First view" />
  {/if}
  <SharedStoreView {store} name="Second view" />
</section>
