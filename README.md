# GoTipe + Svelte: read the live editor store

A small Svelte 5 example for an editor that appears to stay `null`. It shows creation,
live store updates and cleanup. It has no editable document renderer.

[Open the live demo](https://veniameen.github.io/gotipe-svelte-store-example/) or
[watch two views share one editor (17-second video)](https://veniameen.github.io/gotipe-svelte-store-example/media/shared-store.mp4).

## Change the example in your browser

[Edit the code in Svelte Playground][playground]. Open `StoreExample.svelte` and
change `<p>One paragraph.</p>` to `<p>One paragraph.</p><p>Extra.</p>`.
Both views should start at 2. Add a paragraph in the first view, remove that
view and add another paragraph in the second. Restore the first view. Both
should show 4. Reopen the original link to start at 1 again.

The link contains the sample source. Svelte Playground loads the packages
online. Use sample text only. For a local copy with the tested lockfile and
checks, use the repository ZIP below.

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

The hosted demo keeps its document in memory. Unmounting discards it.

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

After changing a component, CSS, the license or dependency pins, run
`node playground.mjs --update-readme` from the repository root. The build
generates the demo link from the same files. The Playground uses small
aliases for the pinned adapter, preset and JavaScript engine.
`npm test` decodes both links and checks the sources and imports.

It also builds the components, checks the static HTML, runs the Svelte client in jsdom,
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

[playground]: https://svelte.dev/playground/hello-world?version=5.59.2#H4sIAAAAAAAAE70623Ibt5K_0qZdKfIcXiT5koQi6dASbXNXIlUkHa8rkwdwpodEPASmAIwkLg-_a9_Pl201gLlJcnyytbt-sDWNRt_RN_nQEGyHjX7jg1zxFOGf_wVzgbC8xcQgaCMVtsHcSbjleKcb7UbME9SN_m-H_OI4TRvthtmn9KHtvUa7oWWmQoIMdKh4akaBAOC7VCoDQaPb02afoO6GWgeN88rZAQwPv8IRYiV3EHiCdZwlSTW5Z7s0wRyv26tCu5VrdDFBAzuZCYMRDMGoDM9zMBe3LOHRpQyzHQoDQ4hZosvzcMvEhovNowOFLNpfEFEYwkmJnyATWfr4AJWS6jE4VXjLZaYvURsl9xh5kZneixDiTISGS-HEwKbAe9OCAyEA8BiauXgtUGgyJc7dUUXqQluomKBUBYDdMW6s2ZstD3psFGIMw-EQgoY_9D6pUrVIzyxSJiy4QHrSjEenaqGkQsMVRs0ot0Whas2qfx_CqSf7yHowhKhiSctj0CtiMBCH5zzORT4SwqAaOI7q4YH-RweWwvp8eGi2YDiCQzUErExwrGBaVYYH_0NxEDOeZApLIpW4qBLpjQJx6GOi0UmZgpIJDoOGNsxkOmiMVluEUO5SKchFXIO3OUZduLb0GMQK9dY9YzAStGHKANswLrqDXkosejy2bhhodE5girNOwtaYJBit98OgkfAYw32YYMdwk2DQsI95sD0DHj15vFL73GPARAQKQ3mLaj_obc_c3ZSk1yS_MEomGiKuQ6YiMKRUphSpFHnzd2HsFbH6OS003HGzBSkQUqbYRrF063UCGET8FsKEaT0MGjkPLzfAYJ0ZIwVQzhoGDfcVNEgGtk7IaUW0_uMf8CwPFpAiTHj4NXedf5KVWG8dR5_cz6VjBj1H_y_z_jY___xax5Fzc8XJ_wfciufeOlrH-u_COzWWg17Eb72LH0ZHHrg-wvgtiZTKhFOiHi3oLQEX2jARou7DoXxdxy5cFIHuA4swqlmBcBQyG8L2SRFC-baOZWykoxufNQAjbqQqM0YfDk9klOEQMhFhzAVG8BaChpBUFzD8ihHs0QQN6D-ViYZDEFmS-CsuW-QsjXQUvnGXruxR21O6HDRKBWwGe5ihf_ihltTyJ1Z4K-b3JlMImUYNTEAmFG64NqgwgnUiw682SL6ZOfwTLoVweWPQ82nD5tbBs04nEL6TQF-gU4UpIy72vY6nwLTmzsvdQFxPV3DFQxQaicKFTPeKb7YGmmELzk7O3sCvKDjbcQGLPYuEvCW0G1Q7rjX5mmvYosL1HjaKkf5tEh1BxhTCakPtiwQm9pCi0lKAXBvGBT1uBqFM94GQMZgt16BlbO6YQpuzmNYy5IwKWx7pLrhsAwRNSlRBY-mvBI2W5RMhSwLBhc1j-aHVXGbUMmijuLVXG7gIkywiOfLjhO-4Z0LXrR10IIwkr7WtsG3YyYjH9C9a3dJsnXC9bdOTNoqvM4Nt0AS0Nm2TLj2pQGOSBCKUKUcNVuFSPotE0qdkVuMNpQlyt5W7ui5cByLOlOB6i_ZSJEFLy_MPDA1BCD-WSSLvSLtQioiTUrpPrqOgZGt5i1Yf52shDQ-d2a0j0tK9_khvWZLAGr3VMAIugFVVUiQBhZXhLAHqE4nlQ1W7VoSPE1jO368-jxcTmC7hZjH_dXo5uYSgMV7CdBk02vB5uvo4_7SCz-PFYjxbfYH5exjPvsC_T2eXbZj8x81islzCfBGI6fXN1XRy2Ybp7OLq0-V09gHefVrBbL6Cq-n1dDW5hNUciKenNZ0sidr1ZHHxcTxbjd9Nr6arL-1AvJ-uZkT1_XwBY7gZL1bTi09X4wXcfFrczJcTGM8uYTafTWfvF9PZh8n1ZLbqwnQGszlMfp3MVrD8OL66Il6BGH9afZwvSES4mN98WUw_fFzBx_nV5WSxhHcTuJqO311NHK_ZF7i4Gk-v23A5vh5_mNhb89XHySIQhOcEhM8fJwQjjuMZjC9W0_mMNLmYz1aL8cWqDav5YlXc_TxdTtowXkyXZJP3i_l1OxBk0_l7wpnO6OJs4siQvaHmmPnCfn9aTgqKcDkZX01nH5Z02WqZY3cD0emMAtE4tovBpNrX_cUJ5QDXXPAdS24UajTlOPLLRhqeYi-UCnupPXw0wIRUhnBi8_zSMIOPrz811RxACl8AvjP-bCmdWu1-5XhXmYDqBw-HILy317839FTQfMP7FNg2tY8PfHdb5xhKoY0vJcPH5mn6Hh_vDQptEwX8VrP_722PQa0KUkX8QwcND6T2DoXpP1TKnQK8hQPcoiLCfThtu2JHLA7Ao351nmnbEugKrulw0dHhFneMDpgxtqE4tkt-v_3ehnDLk0ihoC84_g7HnCtRGaSj-eP2NJdbigl1J31o2i7FNl2FAd92PdQiH1veoL0eXGLC16iYwWQPIUttVZeCcqTLvBGPY1RIEBsZL5zhuYZbrvk6oRwI3icH3470c0qR8wscYegcVsypeivv3nOljY25B0M0E0JmIiyuu8bnvGSUCcrOoeJrzCl3C0izmcsBRzcUlfOth__wQ45B4-UDdsWUCE8I4q6d5wg-pMm-7q4_OdbsXLzEZrMqUEWLYlR2-tkH4cZbp1yNrQP5LrO4WTyjt91mcf9tQarLK_1g3xrU3bRS1mbaJ2a3YdC44reYW81KUA5uttuuzVp-esjnsyjJJwjq5weRGV34ALGxNuhFZjSIotHhQdxQ32oNnHeuWZIEjeOgF0WjcjaokLVCeuY5zRfehPQALEV6FBhZki-q5n3EzuYWLjZ_yvImf4_6EUsaUfBt16WIboJiY7bw9i2cPCQ36HkL-TY7NwPcsiQjhdheW5d1gY6LsPEI2vdHuXvCfHKhFihLI2ZQlwOLH9usFg8mOQcsx7lnNfsUS4faZFdDedvVaC5cSmvalGUfuWU-SEdLpPbNJ66WpTdaYJqw0HW1djWYVgxamQXtnFL1ZTGZ5KsMlqAyQWN0IbMkAjtV2eJgIzPPTLVw6O5Qa7bB44M5hKL65ejiweIA_m05nw1625elq7imTEgx05Ei2YPMTJoZlylLrm0rDBP2k0xbktSZilmIlXGSBobqu3tSiqAxGoQywjK68wim0y717mLD432zdtzdoKHzZqtto6kNZy0b6DOZh84eTdeGu6U-oKZklNtjle9t23ZP4m5U7TGOImCl_5wZkJstKnvRxuMdM-EW1tJsIaThUHdhgTvq4G2jT-FSIhu1ByakpUD8wM9CuhJI4tuLiQehenhUdp7VALQs88_7UMekzOClLCX0WWKBriRWD1wMPQrfGtE8fh82YAdL7gjUdw6Dxvsqv96DKP3OXffeqperE3atu60T-lcbXKrWh3yvT6RsqX-RKplqX5nssjovny9sSuwqdtcsK5DdWxePvsBqnlT6FP8bhJAliXbjrN1PY1TrBe62KNzMZyMoQXaLDj1lG_SkbP2yKz-51qhu3eye9zm-drlEK-8EKviKmOrKc7YdzwuMYwyNr-iPWhAtWKq30lTrfWGF_LBe1msmKFC-WUN88X5cvWlZ6TPiRsksLVZkNqEcyEtH_6ZfjdznoLd9VWyzCjH6MHD5bHQoZTsOeh74Pyoof1ZJvHXDLeOi2epyoVGZd6T4ODaomkGjECNotLoqE01fQyjxFGeVZ5dX2Gqku18VlQEeal2N7r6S0jiPhTKRynXt2IfE7hYipr5ay3c6FFJ9eB6zmMU_FzCBCQHtHw80eG_68Pzs5OzkFD1slxnaDz5__eb1m9cnHriWKkLVh-fhT-FPYQ5NuPjah-enP75iP-d8Yhlmug_Pf2Qvz9Y5TZ2yEPtwqnCXQ3YsSXL4Sfd1eZLQLis_OSvhikWcKNeR7Zh0mt5XuXvoywJ6xyOz7cOrn8qLVEQ6WyTL9eHspE6xODjtvn59HohjIH7ZYcQZNFOFMSrdqXuAbO-b84qXKq44fXP65vT1eQl1zqgYvuKO-CQ-wZ8LaO6Q8CQ8Wf9YgAuXvDl5c_L6pwLuncJehW-8n6tuiV6yHHy0iv0NDrCW9x3N_5OLTR8c2c5a3p8TxlpGezjAjqkNF304OYc1C7_S6xVRH26ZajodW-cuKHMYqdI6h1gK04nZjif7Pui9NrjrZLwNmgnd0ah4fA41i7vbFVDLirFjXFgx7nNnOkT70Tov5GOZkeeQsiiyyjgkG0utc6C9bpzIu86dYmmfVqV3tFG1DLbIIlRt8DWoDbGUBlWhesemuUK-MkadfPlccnjSPAKT1jnkDitVbIGWtLN2EHdeIBYB707dV-ubypEOp23YnrVh-xIOdasKqXYssUiMFjdVT1G8uPu-VTlYr9GaYYuKm6cd-_-uZpkvWg80DzOlSb5UcmFQVVTp5-n9oc72SVWuRhizLDH2at_lEL9DoG1VZlxCcXfLFFPXy8Ipyhx6R8axRvPELculW_xC8EBFKE3Yvg9xgvfn9m8fovT3OWzox8dmsHSipEpgo3j0XXyqwn-NaeW68eHRufOhtZZJ5I6iep44BoImBvdo68-7knwrz_I7r_d_Ka6OgSie9pMxcawXZVqAliX5j1pF9mu_-ib06R3qLyfd0-6b3h9uiVpl4Jer3-XxLyxqPZPqurbKiUUsNaj-kjZ_ute1_E49n9_bDZZwpuk_zRxqYnkrdi27pxbLpRXqOL7DLySn0-PxvwEYL9FRyiMAAA
