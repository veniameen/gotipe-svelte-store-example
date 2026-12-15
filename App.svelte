<script>
  import { tick } from "svelte";
  import StoreExample from "./StoreExample.svelte";

  let mounted = true;
  let invalidDocument = false;
  let changing = false;
  let readyCount = 0;
  let cleanupCount = 0;
  let errorCount = 0;
  let previousDestroyed;

  async function change(next) {
    if (changing) return;
    changing = true;
    mounted = false;
    await tick();
    invalidDocument = next === "invalid";
    mounted = next !== "unmount";
    changing = false;
  }

  function retired(destroyed) {
    cleanupCount += 1;
    previousDestroyed = destroyed;
  }
</script>

{#if mounted}
  <StoreExample
    {invalidDocument}
    onready={() => { readyCount += 1; }}
    onretired={retired}
    onfailure={() => { errorCount += 1; }}
  />
{:else}
  <p role="status">The component is unmounted. Mount a fresh store to start again.</p>
{/if}

<section aria-labelledby="lifecycle-title">
  <h2 id="lifecycle-title">Try cleanup and recovery</h2>
  <p>These controls discard the current document. A fresh mount brings back the starting text.</p>
  <div class="controls">
    <button type="button" disabled={changing || !mounted} onclick={() => change("unmount")}>Unmount component</button>
    <button type="button" disabled={changing} onclick={() => change("valid")}>Mount fresh store</button>
    <button type="button" disabled={changing} onclick={() => change("invalid")}>Try invalid document</button>
  </div>
  <p id="lifecycle-status" aria-live="polite">Ready instances: {readyCount}. Component cleanups: {cleanupCount}. Creation errors: {errorCount}.</p>
  <p>Previous editor destroyed: {previousDestroyed === undefined ? "not checked yet" : previousDestroyed === null ? "no ready editor to check" : previousDestroyed ? "yes" : "no"}.</p>
  {#if invalidDocument && mounted}
    <p>The invalid fixture uses an unregistered block type. Mount a fresh store to recover.</p>
  {/if}
</section>
