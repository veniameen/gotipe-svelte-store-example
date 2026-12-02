import { mount } from "svelte";
import App from "./.generated/App.client.mjs";

const target = document.querySelector("#app");
if (!target) throw new Error("The example needs an #app element");
mount(App, { target });
