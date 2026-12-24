// Umschalter "Originaltexte / optimierte Texte" für den Demonstrator
import { h, ref } from "vue";
import "./texts.css";

export const newTexts = ref(localStorage.getItem("demoNewTexts") === "true");

const TextSwitch = () =>
  h(
    "button",
    {
      type: "button",
      class: ["text-switch", { optimized: newTexts.value }],
      title: "Zwischen Originaltexten und optimierten Texten wechseln",
      onClick() {
        newTexts.value = !newTexts.value;
        localStorage.setItem("demoNewTexts", newTexts.value);
      },
    },
    [h("small", "Texte "), h("span", newTexts.value ? "Optimiert" : "Original")],
  );

export function installTexts(app) {
  Object.defineProperty(app.config.globalProperties, "$newTexts", { get: () => newTexts.value });
  app.component("TextSwitch", TextSwitch);
}
