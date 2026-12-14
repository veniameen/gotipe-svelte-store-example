# GoTipe + Svelte: read the live editor store

A small Svelte 5 example for an editor that appears to stay `null`. It shows creation,
live store updates and cleanup. It has no editable document renderer.

[Open the live demo](https://veniameen.github.io/gotipe-svelte-store-example/) or
[watch two views share one editor (17-second video)](https://veniameen.github.io/gotipe-svelte-store-example/media/shared-store.mp4).

## Run

Use Node.js **24.12.0** (also recorded in `.nvmrc`) and npm.

[Download the source ZIP](https://github.com/veniameen/gotipe-svelte-store-example/archive/refs/heads/main.zip),
extract it and open a terminal in `gotipe-svelte-store-example-main`, the folder
containing `package.json`. This works without Git or a GitHub account.

If you prefer Git, clone the repository instead.

```sh
git clone https://github.com/veniameen/gotipe-svelte-store-example.git
cd gotipe-svelte-store-example
```

From either project folder, install the dependencies, run the checks and start the preview.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run preview
```

Open `http://127.0.0.1:5490/`. To use another port, run `npm run preview -- 5491`.
Stop the preview with Ctrl+C. After a change, run `npm run build` and restart
the preview. No Python, API key or backend is needed.

The GitHub Actions workflow runs the checks in copies too. Only the original
`veniameen/gotipe-svelte-store-example` repository publishes the demo to GitHub Pages.

## Try it

1. Compare **Captured once: null** with **Live store: ready** and **Paragraphs: 1**.
2. Click **Replace with two paragraphs**. The count becomes 2 and the read-only JSON
   contains `First.` and `Second.`. The captured value stays null.
3. **Unmount component** removes the child. The previous editor should report destroyed.
   **Mount fresh store** creates another editor with the original one-paragraph document.
4. **Try invalid document** supplies an unregistered block type. The actual creation
   error appears and replacement is disabled. Mount a fresh store to recover.
5. From a fresh mount, find **Two views, one editor**. Choose **Add paragraph** in
   the first view. Both counts reach 2. Choose **Remove first view**. The second
   view still shows 2. Choose **Add paragraph** in that view to reach 3.
   **Restore first view** shows the same 3 paragraphs. **Unmount component** destroys the shared editor.
   To use this pattern in your app, see [Share one Svelte store between two views](https://gotipe.com/docs/frameworks/svelte-solid/?utm_source=github&utm_medium=referral&utm_campaign=svelte_shared_store#share-one-svelte-store-between-two-views).

The controls discard the current document. Nothing is saved or sent to a service.

[Report a demo result](https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=demo_result.yml)
on GitHub. Include the two counts from the second view or the step where you got stuck.
The form is public. Leave out private documents and credentials.

The static page explains the store and links to the guide and report form before
the component mounts. With JavaScript disabled, the video remains available.

## The integration point

`StoreExample.svelte` deliberately includes the one-time read:

```js
const { editor: capturedEditor } = store;
```

Use `$store.editor` and `$store.state` in a Svelte template to follow updates. Reading
`store.editor` later gets its current value, but an ordinary getter read does not subscribe.
Imperative consumers can call `store.subscribe(...)` and retain its unsubscribe function.

`StoreExample.svelte` creates one store and passes it to both instances of
[`SharedStoreView.svelte`](./SharedStoreView.svelte). Each view calls
`store.subscribe(...)` in a Svelte effect and returns the unsubscribe function.
Removing a view detaches only that subscription. The sibling can keep editing.
When the app unmounts `StoreExample`, that owner releases its observer and calls
`store.destroy()`. Svelte manages the owner's separate template subscription.
Options apply at creation. Recovery creates a new store rather than changing options on
the failed instance. Creation errors are separate from an editor that is still starting.

The JavaScript engine is explicit. Initial strings and `setContent` strings are HTML,
not Markdown. This example does not test typing, selection, IME, hydration, persistence
or a cross-browser matrix. Svelte's adapter supplies state and lifecycle; a document
renderer would be additional application code.

## Package and checks

Runtime pins: `@gotipe/core` **0.1.6**, `@gotipe/svelte` **0.1.1**, Svelte **5.59.2**.
Build/test pins: esbuild **0.28.1**, jsdom **26.1.0**. The lockfile records the complete
dependency tree, including GoTipe Markdown **0.1.3**. The package is private to prevent
accidental npm publication.

`npm test` builds the components, checks the static HTML, runs the Svelte client in jsdom,
and checks a separate server render without DOM globals. Client cases cover pending
and ready state, replacement, unmount/remount, visible failure/recovery, actual editor
destruction, independent view cleanup, edits through the remaining view, late
initialization after destroy, and the creation-error callback.
These are consumer checks, not GoTipe library CI or native-browser evidence.

Generated test modules stay in `.generated/`, results in `output/`, and browser assets in
`dist/`; all are ignored. Only the browser assets belong in static hosting. The plain
compiler/esbuild setup keeps this troubleshooting example small; it is not a SvelteKit starter.

## License and disclosure

Original example code and CSS are MIT-licensed; see `LICENSE`. GoTipe core and the Svelte
adapter are MIT. GoTipe's ready-made editor UI and themes have separate commercial
licenses and are not imported here. Dependency packages retain their own licenses.

Maintained by a GoTipe maintainer with AI assistance.

- [Svelte integration guide](https://gotipe.com/docs/frameworks/svelte-solid/)
- [GoTipe source](https://github.com/veniameen/gotipe)
- [Licensing](https://gotipe.com/docs/resources/licensing/)
