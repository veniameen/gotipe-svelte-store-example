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

<main>
  <header>
    <p>GoTipe · Svelte 5</p>
    <h1>Read the live editor store</h1>
    <p>A small example of asynchronous creation, subscriptions and component cleanup.</p>
    <p><code>{"const { editor } = store"}</code> captures a value once. Use <code>$store.editor</code> in a Svelte template to observe updates.</p>
  </header>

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
    <p>These controls discard the current document. A fresh mount starts with one paragraph.</p>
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

  <footer>
    <p>This example has no editable renderer, persistence, backend or analytics.</p>
    <p>The example, GoTipe core and Svelte adapter are MIT-licensed. GoTipe's ready-made editor UI and themes have separate commercial licenses and are not included.</p>
    <p><a href="https://gotipe.com/docs/frameworks/svelte-solid/?utm_source=github_pages&utm_medium=referral&utm_campaign=svelte_shared_store#share-one-svelte-store-between-two-views">Share one Svelte store between two views</a> · <a href="https://github.com/veniameen/gotipe-svelte-store-example">Example source</a> · <a href="https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=demo_result.yml">Report a demo result</a> · <a href="https://github.com/veniameen/gotipe">GoTipe source</a> · <a href="https://gotipe.com/docs/resources/licensing/">Licensing</a></p>
    <p>Maintained by a GoTipe maintainer with AI assistance.</p>
  </footer>
</main>
