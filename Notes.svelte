<script>
  import { MinimalPreset } from "@gotipe/core/presets";
  import { createEditorState } from "@gotipe/svelte";
  import { onMount } from "svelte";

  let surface;
  let editor = $state.raw(null);
  let blocks = $state.raw([]);
  let failure = $state("");

  onMount(() => {
    const store = createEditorState({
      extensions: [MinimalPreset],
      engine: "js",
      content: "<p>Hello from <strong>Svelte</strong>.</p>",
      onError: (error) => { failure = error.message; },
    });
    const unsubscribe = store.subscribe((value) => {
      editor = value.editor;
      blocks = value.state?.blocks ?? [];
    });
    return () => {
      unsubscribe();
      store.destroy();
    };
  });

  $effect(() => {
    const current = editor;
    if (!current) return;
    current.mount(surface);
    return () => current.unmount();
  });

  const spans = (block) => Array.isArray(block.content) ? block.content.filter((span) => span.text) : [];
  const has = (span, type) => span.marks.some((mark) => mark.type === type);
</script>

{#if failure}
  <p role="alert">Could not open the editor. {failure}</p>
{:else if !editor}
  <p role="status">Opening the editor…</p>
{/if}
<div bind:this={surface} class="notes" role="textbox" aria-multiline="true" aria-label="Notes">
  {#each blocks as block (block.renderKey ? `${block.id}:${block.renderKey}` : block.id)}
    <p data-block-id={block.id} data-block-type={block.type}>
      {#each spans(block) as span}
        <span class:bold={has(span, "bold")} class:italic={has(span, "italic")}>{span.text}</span>
      {:else}
        <br data-gotipe-trailing-break />
      {/each}
    </p>
  {/each}
</div>

<style>
  .notes { white-space: pre-wrap; overflow-wrap: anywhere; }
  .bold { font-weight: bold; }
  .italic { font-style: italic; }
</style>
