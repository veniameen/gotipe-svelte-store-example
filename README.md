# GoTipe + Svelte: read the live editor store

A small Svelte 5 example for an editor that appears to stay `null`. It shows creation,
live store updates and cleanup. A second example lets you type in a paragraph and undo the edit.

[Open the live demo](https://veniameen.github.io/gotipe-svelte-store-example/) or
[watch two views share one editor (17-second video)](https://veniameen.github.io/gotipe-svelte-store-example/media/shared-store.mp4).

Already have a Svelte panel? [Test it against ten unmounts and returns](#test-a-panel-in-your-app)
with a disposable editor, then check undo and redo.

## Try a Svelte 5 rich text editor

[Open the typing demo](https://veniameen.github.io/gotipe-svelte-store-example/typing.html)
or [edit the typing example in Svelte Playground][typing]. Put the caret after
**Sv** in **Svelte** and type `x`. You should see “Hello from **Svxelte**.”
Press Ctrl+Z (⌘Z on Mac). The word should read **Svelte** again with all six
letters in bold. Use sample text. Reloading discards your changes.

[Notes.svelte](./Notes.svelte) is the entire renderer for this example. Copy it
into a Svelte 5 app with `@gotipe/core` and `@gotipe/svelte` installed.
Import it from the same directory and render `<Notes />` as in
[Typing.svelte](./Typing.svelte). The component draws paragraphs, bold and italic
text. It mounts one editable surface. GoTipe handles input, selection and undo.
For the DOM contract, see [Render the document yourself](https://gotipe.com/docs/frameworks/svelte-solid/#render-the-document-yourself).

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

Open `http://127.0.0.1:5490/` for the store or `http://127.0.0.1:5490/typing.html` for typing.
To use another port, run `npm run preview -- 5491`.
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
5. From a fresh mount, click **Try two views of one editor**. Choose **Add paragraph** in
   the first view. Both counts reach 2. Choose **Remove first view**. The second
   view still shows 2. Choose **Add paragraph** in that view to reach 3.
   **Restore first view** shows the same 3 paragraphs. Repeat the two edits,
   removing the first view between them. After restoring it, both counts should
   be 5. **Unmount component** destroys the shared editor.
   To use this pattern in your app, see [Share one Svelte store between two views](https://gotipe.com/docs/frameworks/svelte-solid/?utm_source=github&utm_medium=referral&utm_campaign=svelte_shared_store#share-one-svelte-store-between-two-views).

The hosted demo keeps its document in memory. Unmounting discards it.

[Report a demo result](https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=demo_result.yml)
on GitHub if you like. For typing, say what happened to the word and its formatting.
For the store, include the two counts from the second view or the step where you got stuck.
The form is public. Leave out private documents and credentials.

The static page explains the store and links to the guide and report form before
the component mounts. With JavaScript disabled, the video remains available.

## Check your own Svelte app

You can ask before installing. One sentence about the behavior you need is enough.
Both links open public GitHub forms. Leave out private code, documents and credentials.

- [Sharing a store between panels](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Svelte%20shared%20store).
  In a local preview, open a disposable note. Close one panel while the parent
  stays mounted. Edit the note in the remaining panel, then reopen the first.
  Did the edit reach both panels? If the second panel stopped updating, check
  which component called `store.destroy()`.
- [Typing and undo](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Svelte%20typing%20and%20undo).
  Try an edit inside a formatted word with your renderer. Undo it once.
  Which letters and formatting came back?

## Test a panel in your app

A panel can show the right number when it reopens and still miss the next edit.
To check that case, copy [check-panel.mjs](./check-panel.mjs) and the [MIT notice](./LICENSE)
into your test directory. The helper uses Svelte 5, `@gotipe/core` and `@gotipe/svelte`.
It creates its own in-memory note. Use a panel that reads a `store` prop and
shows a paragraph count. Keep any application saving or network hooks off for this test.

For example, if your panel is `Outline.svelte` and renders the count as
`<span data-count>1</span>`, save this as `outline.test.js` beside it. Use a Vitest project
with the Svelte plugin, a DOM environment such as jsdom and the Svelte
browser runtime. In a separate client test config, set `resolve.conditions`
to `["browser"]` if Vitest resolves Svelte's server runtime.

```js
import { test, expect } from "vitest";
import Outline from "./Outline.svelte";
import { checkPanel } from "./check-panel.mjs";

test("the outline follows the same editor after reopening", async () => {
  const result = await checkPanel(Outline, {
    props: { heading: "Outline" },
    readCount: (root) => Number(root.querySelector("[data-count]").textContent),
  });
  expect(result.paragraphs).toBe(21);
});
```

Change the import, props and selector to match your panel. Omit `readCount` if
the first `<output>` contains just the number. Run `npx vitest run outline.test.js`
from your project with Vitest installed.

The owner adds one paragraph with the panel open and another while it is closed.
After ten returns, undo takes the count from 21 to 20 and redo restores 21.
The helper checks the displayed count after a Svelte tick, the editor identity
and the panel's subscriptions through the supplied store. It doesn't inspect
other event listeners, measure memory or test typing.

If the editor died when the panel closed, move `store.destroy()` to the owner.
If a subscription stayed active, return the unsubscribe function from
[`$effect` as in the sample](./SharedStoreView.svelte). For a stale count,
check that the panel reads `$store.state` or subscribes to changes.

[Share what happened in your app](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Svelte%20shared%20store).
What needed to keep working when one panel closed? Did it still work after
reopening? One sentence is enough. The reply is public. Omit private code and data.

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
not Markdown. The store page displays read-only JSON. The separate typing page uses
the same packages with its own renderer. Neither demo saves the document.

[The client test](./test-client.mjs) repeats this cycle ten times. One paragraph
plus two edits per cycle gives 21 paragraphs in both views. A separate instance
of the same view counts its subscriptions and cleanups. Each time it leaves,
the next edit must reach the surviving view without notifying the removed one.

## Package and checks

Runtime pins: `@gotipe/core` **0.1.6**, `@gotipe/svelte` **0.1.1**, Svelte **5.59.2**.
Build/test pins: esbuild **0.28.1**, jsdom **26.1.0**. The lockfile records the complete
dependency tree, including GoTipe Markdown **0.1.3**. The package is private to prevent
accidental npm publication.

After changing a component, CSS, the license or dependency pins, run
`node playground.mjs --update-readme` from the repository root. The build
generates the two demo links from the same files. The Playground uses small
aliases for the pinned adapter, preset and JavaScript engine.
`npm test` decodes links from both pages and the README and checks the sources and imports.

It also builds the components, checks the static HTML, runs the Svelte client in jsdom,
and checks a separate server render without DOM globals. Client cases cover pending
and ready state, replacement, unmount/remount, visible failure/recovery, actual editor
destruction, independent view cleanup, edits through the remaining view, late
initialization after destroy, the creation-error callback and the typing component’s
initial text, bold span and cleanup. Test real keystrokes and IME in your target browser.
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

[playground]: https://svelte.dev/playground/hello-world?version=5.59.2#H4sIAAAAAAAAE70623Ibt5K_0qZdKfIcXiT5koQi6dASbXNXJlUknWwqkwdwpodEPASmAIwkLg-_a9_3y7YawNwoOT7ZOrt5cMxGo-_d6O7xoSHYDhv9xge54inCf_8XzAXC8g4Tg6CNVNgGcy_hjuO9brQbMU9QN_q_HfKL4zRttBtmn9IPbe812g0tMxUSZKBDxVMzCgQA36VSGQga3Z42-wR1N9Q6aFxWzg5gePgFjhAruYPAE6zjLEmqyQPbpQnmeN1eFdqtXKOLCRrYyUwYjGAIRmV4mYO5uGMJj65lmO1QGBhCzBJdnodbJjZcbB4dKGTR_oqIwhDOSvwEmcjSxweolFSPwanCOy4zfY3aKLnHyIvM9F6EEGciNFwKJwY2BT6YFhwIAYDH0MzFa4FCkylx6Y4qUhfaQsUEpSoA7J5xY83ebHnQY6MQYxgOhxA0_KH3SZWqRXpmkTJhwQXSk2Y8OlULJRUarjBqRrktClVrVv37EM492UfWgyFEFUtaHoNeEYOBODzncS7ykRAG1cBxVA8n-h8dWArr8-Gh2YLhCA7VELAywbGCaVUZHvxfioOY8SRTWBKpxEWVSG8UiEMfE41OyhSUTHAYNLRhJtNBY7TaIoRyl0pBLuIavM0x6sInS49BrFBvXRqDkaANUwbYhnHRHfRSYtHjsXXDQKNzAlOcdRK2xiTBaL0fBo2ExxjuwwQ7hpsEg4ZN5sH2Anj05PFK7XOPARMRKAzlHar9oLe9cHdTkl6T_MIomWiIuA6ZisCQUplSpFLkzd-FsVfE6gdrxcVGw5qFXyy-1Ypiy-CD8XoBDCJ-B2HCtB4GjZyPlx1gsM6MkQKobg2DhvsVNEgOtk7IcUXE_uMf8CwPGJAiTHj4JXefT8tKvLeOo8_u76VzBj1H_y_z_jo_n4Kt48i5uuLo_wNuRcq3jta5_nfhoRrLQS_id97NpxGSB6-PMn5HIqUy4VSsRwvKJ-BCGyZC1H04lBl27MJVEew-uAijWhkIRyGzYWzTihDK_DqWsZGObn3lAIy4kaqsGn04PFFVhkPIRIQxFxjBWwgaQtLbgOEXjGCPJmhA_6lqNByCyJLEX3EVI2dppKPwlbt0ZY_antLloFEqYKvYaZX-7rtaYcvTrPBWzB9MphAyjRqYgEwo3HBtUGEE60RSOu1T_Gr18GlcCuFqx6DnS4etr4NnnU4gfDeB_pFOFaaMuNxzs4XxFJjW3Hm5G4hP0xXc8BCFRqJwJdO94putgWbYgouzizfwMwrOdlzAYs8iIe8I7RbVjmtNvuYatqhwvYeNYqR_m0RHkDGFsNpQCyOBiT2kqLQUINeGcUHJzSCU6T4QMgaz5Rq0jM09U2jrFtNahpzR45ZHugsu2wRBk4pP0Fj6K0GjZflEyJJAcGFrU35oNZcZtQ3aKG7t1QYuwiSLSI78OOE77pnQdWsHHQgjyWttK2wbdjLiMf0frW5ptk643rYppY3i68xgGzQBrU3bpEtPKtCYJIEIZcpRg1W4lM8ikfQpmdV4Q2mC3G_lrq4L14GIMyW43qK9FEnQ0vL8A0NDEMKPZZLIe9IulCLipJTuk-soKNla3qHVx_laSMNDZ3briLR0rz_SW5YksEZvNYyAC2BVlRRJQGFlOEuAekVieapq14rwcQLL-fvVL-PFBKZLuF3Mf55eT64haIyXMF0GjTb8Ml19nH9ewS_jxWI8W_0K8_cwnv0K_z6dXbdh8h-3i8lyCfNFIKafbm-mk-s2TGdXN5-vp7MP8O7zCmbzFdxMP01Xk2tYzYF4elrTyZKofZosrj6OZ6vxu-nNdPVrOxDvp6sZUX0_X8AYbseL1fTq8814AbefF7fz5QTGs2uYzWfT2fvFdPZh8mkyW3VhOoPZHCY_T2YrWH4c39wQr0CMP68-zhckIlzNb39dTD98XMHH-c31ZLGEdxO4mY7f3Uwcr9mvcHUznn5qw_X40_jDxN6arz5OFoEgPCcg_PJxQjDiOJ7B-Go1nc9Ik6v5bLUYX63asJovVsXdX6bLSRvGi-mSbPJ-Mf_UDgTZdP6ecKYzujibODJkb6g5Zr6wvz8vJwVFuJ6Mb6azD0u6bLXMsbuB6HRGgWgc28VwUu3t_uKUcoBPXPAdS24VajTlSPLTRhqeYi-UCnupPXw0xIT0DOHE1vmlYQYfX39qsjmAFP4B-MYItKVyarX7meN9ZQqqH5wOQvhgr39r8Kmg-ab3KbBtbB8f-A63zjGUQhv_lAwfm6fp-3x8MCi0LRTwW83-v7c9BrUqSC_iHzpoeCC1dyhM_1QpdwrwFg5wh4oI9-G87R47YnEAHvWrM03bPoHuwTUdLjo63OKO0QEzxjYUx3bJ77ff2xBueRIpFPQLjr_DMedKVAbpiObplCm2USzdusczl1uKCXUnfWjaLsU2XYUB33Y91CIfW96gvR5cY8LXqJjBZA8hS-2rLgXVSFd5Ix7HqJAgNjJeOMNzDXdc83VCNRC8Tw6-HennlCLnFzjC0DmsmFX1Vt6_50obG3MngzQTQmYiLK67xqe865v0-gTsRMgE1e1Q8TXmPLsFpNnMJWwTEUolNzmVQ7Dvp777Lu-saAY9kacYJeEJSd21yxzhVFbLtuuCppug2Jhtgevzg5zl-PiTY81pRVo3m1XhK4oXs7czic0uNy87e9REdCDfshY3i5x8220W998WpLq80lz2rXfcTStlbUh-YhgcBo0bfoe5ha0E5SRoW_fa8OZHET_w2X71RVWTskUdMNgqjIdB47m5lx27aPJDZLF4ojdcipz7oMdGsMaYYlphmrDQTn8U-PnIeNKj0jiY5AMRjSeDyIyufLzb1Bn0IjMaRNHocJIG1IZbF-eNeJYkQeM46EXRqBx1KmStmbz6Oc1cdcpnS5FyHCNLsmaWR-xsqeRi86csb_Pyoh-xtLH7th688PYtnJ2SG_S8hfzUkJsB7liS2SF7r23QdIGOi8D1CNq3e3mAhPkgRh1dlkbMoC7nLz-FWi1OBlMHLKfTZ0-FzcmgWkN529VorlyFbtoKbGuWZT5IR0ukbtTX4ZalN1rYIHJNug26tGLQymhbC2PyZRHF-XaGJahM0BhdySyJwA6J9q2z0ZkX2lo4dHeoNdvg8XHIbl-Ork52IfBvy_ls0Nu-LF3FNRV2ipmOFMkeZGbSzLjCX3JtW2GYsD_JtCVJnamYhViZjmn-qWb-k1IEjdEglBGW0Z1HMJ12aRQRGx7vm7Xj7gYNnTdbbRtNbbho2UCfyTx09mi6Ntwt9QH1WN8oItuXbtFQqR9g2JqLCB-GQaNzTvUkryXtWiXxlrS2XLr1mIFD7QU40qCBLNza-12YxrCXGbDETfM7FqFfleg2jWkwoCorNk-tZvwJrJFyxQ7V1Fw-WbusTFdbKSskx1FUBmdJzk-bMQW6l_KdNFsISQIbHOH2RCv4O5wfu7DAHQ1i9dtu-o0iYCWznId2-QML9IuBp_jqrY1_ahges704VlX8ynrqJMMPj5qPZzUArU1H-Zt8qONSSfVqloL68pprUT3Io6q-R7PRVyNcNHqD03b8YIkegaaQYdB4X-Xay-nlaf7t-65k1Qk8sXypDT51iv_s7EOd2iH_7EOkbBf4IlUy1b7PsN8y8sbphWuNFLtvlv2E_axRFNACq3lWaWH9B6aQJYl2mw77-QKjWjN4v0Xh1gE2KhNkd-jQU7ZBT8p2I0wZDXKtUd25tU7eAvtOxD1a8l6ggi-Iqa6URtsMv8A4xtD4_uxRD6oFS_VWmmr3VlghP6w3aTUTFChffY99K_a4F6M9tn9dNkpmabE9tcX5QF46-j7s1cj9HPS2r4pFZyFGHwbubRgdStmOg54H_q8e5z97lb11wy3jotnqcqFRmXek-Dg2qJpBoxAjaLS6KhNN_x6fVLkiD_NupRrp7ktiGeCh1tXo7ispjfNYKBOp3ECHfUjs2ili6ou1fKdDIdWH5zGLWfxjAROYEND-54H0maEPzy_OLs7O0cN2maHV8fPXb16_eX3mgWupIlR9eB7-EP4Q5tCEiy99eH7-_Sv2Y84nlmGm-_D8e_byYp3T1CkLsQ_nCnc5ZMeSJIefdV-XJwmtOfOTixKuWMSJch3ZTtDn6UOVu4e-LKD3PDLbPrz6obxID3Jni2S5Plyc1SkWB-fd168vA3EMxE87jDiDZqowRqU7dQ-Q7f1YVvFSxRXnb87fnL--LKHOGRXDV9wRn8Vn-GMBzR0SnoVn6-8LcOGSN2dvzl7_UMC9U9ir8I33c9Ut0UuWg49Wsb_BAdbyoaP5f3Kx6YMj21nLh0vCWMtoDwfYMbXhog9nl_ZjFWWviPpwx1TT6di6dEGZw0iV1iXEUphOzHY82fdB77XBXSfjbdBM6I5GxeNLqFnc3a6AWlaMHePCivGQO9Mh2h-ty0I-lhl5CSmLIquMQ7Kx1LoEWvnHibzv3CuW9mmLfk_LdstgiyxCmsvRL7RjKQ2qQvWOLXOFfGWMOvnyKfPwpHkEJq1LyB1WqtgCLelzhoO48wKxCHh36n61vqoc6XDehu1FG7Yv4VC3qpBqxxKLxGinV_UUxYu77_uXg_UabaC2qLh52rH_72qW9aJ1onmYKU3ypZILg6qiSj8v76c625SqXI0wZlli7NW-qyF-vUSLzMy4guLuliWmrpeFU5Q59I6MY43miVuWS7f4XnygRyhN2L4PcYIPl_ZPH6L05yVs6K-PzWDpREmVwEbx6Jv49Ar_NaaV68aHR-feh9ZaJpE7iup14hgImr5c0tbTu1J8K2n5jez9F8XVMRBFaj8ZE-QcIQ1qWxj_lbHc4aIaSBWzVrsAWsaXPcAftRbAr6DrW_mn9_k_nXXPu296f7iFfpWBX_R_k8c_8dHAM6l-OqhyYhFLDaq_pM2ffmOw_M49n9_bDZZwpukfcR1qYnkrdi27pz5ylFao4_iRopCcTo_H_wGgDYW8WiYAAA
[typing]: https://svelte.dev/playground/hello-world?version=5.59.2#H4sIAAAAAAAAE71Yb3LjthW_ygudD1IrUbZ37Wwo2RutLa85sSWPJGe7Xe5MIPJRwhoCOABoWdVopgfoAXqCXqHfe5ScpAOApCjHSZqZTP3BIn_v_x8AD9x4nCzRC7z3YkozhP_8G-55IoByIDB5RKYRMKFaSK_lpZSh8oJPm1Kon2Vey9PrzLwoy-21PCVyGRukp2JJM30ecQC6zITUEHl-R-k1Q-XHSkVet0YbCo0KUimWls2--k6rZex1Kn0R7ymMNRUciKSkzcgM2VnkTeUacp6IyLNGe9n5BaPxA8xQrxA56AVCT2kp-Pz8sdcpnoDwpIJxB1NeoS4VO9IMmVj5MF1nCL2HWXL-1OuYH7_XyZxpF02n9GMoVpBJVMqxX2jJ_vxXJwNCOvCnf_yzgjjcktiH6QIBn7QkwFBrlKAWImcJJFSRLEMi93x_7mXBrDRlDGYIM8GSnYfZ-b1CUGSZMQSNT9qHMTJBEsrnoBdUAT45YkJVTGSiYC1yCfGC8DmqQlGvU1TCleWrdjviRTOV4pnEjEhMYEX1AvohEKWo0oTH6Ef8NpzCDY2RKzQaLkS2lnS-0NCIm3B8eHwKPyCnZEk5jNck4eLRsN2hXFKlTAdQBQuUOFvDXBKuMWlBKhFBpMZVOccWaAGEryFDqQQHMdOEchMlgVhk64iL1AWsRKpXRKLNKlFKxJRoTCARcb5EroltObsOoGGaKfImhUjkNa2dBAmLOHW9VhJt5CLXIFFpSW2-WkB5zHKb7ZLM6JIWRoy4zYOKuBaQK2xZZ1uwFAlNzS_a2LJ8xqhatEyVtKSzXGMLlAFtTlsmlo6QoJCxiMcio6jABrzzzzIZ7zOTVl0kShlktRDL_VioiniaS07VAq1QIkAJa_MLxtoghj8VjImViS4WPKEmKBWY0pmeJjPxiDYeV2suNI1d2m0hsl15C5JaENfELmuY2D2qHpI0Hpi20pQwMFuKMfk8VN-6cD2Ayehq-qE_HkA4gbvx6IfwcnAJkdefQDiJvBZ8CKfXo_spfOiPx_3h9COMrqA__Ajfh8PLFgz-cjceTCYwGkc8vL27CQeXLQiHFzf3l-HwPby7n8JwNIWb8DacDi5hOgJjs9AVDiZG2-1gfHHdH07778KbcPqxFfGrcDo0Wq9GY-jDXX88DS_ub_pjuLsf340mA-gPL2E4GobDq3E4fD-4HQynPoRDGI5g8MNgOIXJdf_mxtiKeP9-ej0aGxfhYnT3cRy-v57C9ejmcjCewLsB3IT9dzcDZ2v4ES5u-uFtCy77t_33Ays1ml4PxhE3fM5B-HA9MJix2B9C_2IajoYmkovRcDruX0xbMB2Np5Xsh3AyaEF_HE5MTq7Go9tWxE1OR1eGJxwaweHAqTH5hr3CjMb2_X4yqDTC5aB_Ew7fT4ywjbLk9iPebp9H3Nu2qvPJ7sG_84TawC3ldEnYnUSFGrblifTdXGiaYScWEjuZJT47wDYQSyQaB_bAnGii8efitQOtJij4rch5zVqNzTAy1KBymZIYu-W7O5fhDL5WxpQvyarBc8aaFceMifhB7XN8-ryjp4SyXGLF0Ii8yGsWJguXGo0mnJ3DxkBglrLSoLSwUj8Lt1GwgTm0kCu75uHTXkY_tyoePqccA4i8LyryKjgWXCPXBu9l59fImHBZ-YVjzh1EO3nBB1IKGUADza9zvxarRf0lKkXm2IVtIbh1eSljzLnZTWJJZ0bGRuxXSKPxSFiO9czArh6W5rvXbkmtauGoNt9v_QJ9-xY-fe4-80OiziWHxr6Vml-NZqXd-ZeY00WsK3xrf7dlRb_GNMX4xYrGuZTItclO3W2aQuOrgtYsHCqz5FB_aZuk6M0XXS85c-54m_teFS2VEW6y07AZsXJ9Kcnap8r-OtwveqMJb2EP8FPKNMpGw-ix0ubBN1NNE4Iyuc7UglhDhqEFZmvY8S-JfFC-EktsNMyzpZgH3_DB2dmZE3g-jW4OaFp22NYNVyAFw7PIIwyljrzzCzuKcaFBZMUk6lLtw6aUdBPVJkCm0OT-K8fxTKNpnVxF3vkoQ-5mtVLXT3__V6GjQ9NtxHsJfYQZ5UlgTtWzTVGmLcSMKHUWedzskJFXqjb5momnyHNj9TJnmjLKLUnmWOLluD100nb73BwgiRdlmxPlnop6-hJ5gvJ7XMNb-PHrjQNpsg3K54ph-yMEUNKbW9dPvQwSoknb4m2anO001AmmNiXJPG_Py_VReGe7rGwxouz7tuQB6Jl3l5vAzMpnmwVRRaNEnkEir1kkL6CaMBrvszjMMJ1vqgbc9jrmeeeLrW_d7Ey6KNwR0daSmKzP2zOJ5KG4Q1jJjomizEkxx1dgr5PQx-JyZK5YlurbCsMGVguqsa0yEmNgJvL2SpKsC-IRZcrEyr4GZkpemWG6C9aKb2I2m6fgur1CM6oF9hZR0l3AJYc1G4ADLUuvU7pSP5fdDXB3MMdK1U_lQAqh3f4UCyZkW8ULXGIAzM6KCZEPdjm32xmZYwAHKUlJ-m2FcWQGtH8FaOoQwMHx4fHhERbYMteYBHBwcnpyenJYgDMhE5QBHMRv4jdxiTLKHwI4OPrmNfm2tJOKOFcBHHxDXh3PSp1Ffo8kLktkSRgr8UP_ZEdh5m5SUo53uCQJNZr3me1JeZQ91a0X6KsKXdFELwJ4_WYnGIsE24uidMeH-xorwpF_ctKNzFr4bokJJdDIJKYoVXu_AondFG1palWqleLo9Oj06KS7Q10xaomvlSM9TA_x2wotCxIfxoezbyq4Ksnp4enhyZsKL4pCXsenRZ3rZUlekRLe2sD-BBuYiae2on-jfG7a2Khtz8ST7dSZSNawMZv9nPIADrswI_HDXIqcJwE8EtlwMTa7rilLzB4xXdf_KVlStg5ArZXGZTunLVCEq7ZCSdMu7GXcSdegpnVjSSi3bjyVxXSM9qXZrfwjuRZdyEiS2GAck-2l5q8v6gWSBGULilt7C1IhzIeFMnS3lVb-7XrU-Vd-dtm8mB6OrNmFsmC7EJugBKNJgTh6xVg1vKO6t-YvBmdiOGrB4rgFi1ew2c8qF3JJmGUiZh6vV8r0i5Of5VrbGEzVAqB8gZLqlwv7fw9zt180n0Ue51IZ_zJBuUZZCyUw34NmDJPnMdslVRNNMCU501Y0cHvII1V0xtBcQnLtNhQnu9ti9uOyuOkyx94WaapQvyBlrdgJTQpmzqCEqoyRdQApw6eu_V-0qDuM5ubx52mwehJWVzCXNPlNfjP8_D6jNXH9i8dekuzvE9uIZxKLRbu_vGubb21Z_sbq_YP6ahvxamm_2BOmOOV08Mf2cpvyeiPV0lqfAsxFejcDfNkbAfDphRv1y3fx7w79I_-088VdxusGikv6b9r4Hy78hZH6tb9uiSQk0yh_VzS_-n3A2jsq7HxueYRRoszH982eW0UWfWvupQ8Uuyzs8xSfQirPDXW7_S9RXdVMDhgAAA
