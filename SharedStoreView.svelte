<script>
  let { store, name } = $props();
  let editor = $state.raw(null);
  let paragraphs = $state(0);

  // Svelte calls the returned unsubscribe when this view leaves the page
  // or starts observing a different store. The owner keeps the editor.
  $effect(() => store.subscribe((snapshot) => {
    editor = snapshot.editor;
    paragraphs = snapshot.state?.blocks.length ?? 0;
  }));
</script>

<div role="group" aria-label={name}>
  <h4>{name}</h4>
  <p>Paragraphs: <output>{paragraphs}</output></p>
  <button
    type="button"
    disabled={!editor}
    onclick={() => editor.chain().insertBlockAfter("paragraph").run()}
  >Add paragraph</button>
</div>
