<script>
  import { onDestroy, onMount } from "svelte";

  let { store, problem, inspect } = $props();
  let initial = $state(0);
  const stale = $derived(problem === "stale" || (problem === "last" && initial === 21));
  onMount(() => {
    inspect(store);
    initial = store.state.blocks.length;
  });
  onDestroy(() => {
    if (problem === "destroy") store.destroy();
  });
  $effect(() => {
    if (problem === "leak") store.subscribe(() => {});
    if (problem === "double") {
      const stop = store.subscribe(() => {});
      return () => { stop(); stop(); };
    }
  });
</script>

<span data-count>{stale && initial ? initial : $store.state.blocks.length}</span>
