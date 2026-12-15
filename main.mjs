import { mount } from "svelte";
import App from "./.generated/App.client.mjs";
import Typing from "./.generated/Typing.client.mjs";

const target = document.querySelector("#app");
if (!target) throw new Error("The example needs an #app element");
mount(target.dataset.example === "typing" ? Typing : App, { target });
