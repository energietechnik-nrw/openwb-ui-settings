// Baut die Textvorschläge aus "texts.json" in den Demonstrator ein, ohne den Quelltext der Oberfläche zu ändern:
// Jeder Text mit Vorschlag wird beim Bauen durch eine Auswahl "neu oder original" ersetzt.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "vue/compiler-sfc";

const ATTRIBUTES = [
  "title",
  "placeholder",
  "description",
  "unit",
  "save-label",
  "reset-label",
  "label",
  "text",
  "button-text",
  "no-elements-message",
];
const INLINE_TAGS =
  "br a b strong i em code span font-awesome-icon ul ol li p openwb-base-copy-to-clipboard small sub sup u h1 h2 h3 h4".split(
    " ",
  );
const NODE = { ELEMENT: 1, TEXT: 2, INTERPOLATION: 5, ATTRIBUTE: 6, DIRECTIVE: 7 };
const STRING = /(["'`])((?:(?!\1)(?:\\.|[^\\]))*)\1/gs;

const root = fileURLToPath(new URL("../src/", import.meta.url));
const controls = fileURLToPath(new URL("./texts.js", import.meta.url));

export const normalize = (text) =>
  text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/( ⏎ ?)+$/, "")
    .replace(/^(⏎ )+/, "");

// text without markup: "⏎" is a line break, "•" a list entry
export function plainText(node) {
  if (node.type === NODE.TEXT) return node.content;
  if (node.type === NODE.INTERPOLATION) return `{${normalize(node.content.loc.source)}}`;
  if (node.type !== NODE.ELEMENT) return "";
  if (node.tag === "br") return " ⏎ ";
  const text = node.children.map(plainText).join("");
  if (node.tag === "li") return ` • ${text}`;
  return node.tag === "p" ? `${text} ⏎ ` : text;
}

const isSlot = (node) =>
  node.type === NODE.ELEMENT && node.tag === "template" && node.loc.source.startsWith("<template #");

// finds all texts of a component, "found" returns nothing or the replacement for the given range
export function findTexts(source, found) {
  const { descriptor } = parse(source, { sourceMap: false });
  const edits = [];
  const edit = (start, end, replacement) => {
    if (replacement !== undefined) edits.push([start, end, replacement]);
  };
  const walk = (node) => {
    if (node.type !== NODE.ELEMENT) return;
    for (const prop of node.props) {
      const { start, end } = prop.loc;
      if (prop.type === NODE.ATTRIBUTE && prop.value && ATTRIBUTES.includes(prop.name)) {
        edit(start.offset, end.offset, found("attribute", normalize(prop.value.content), prop));
      } else if (prop.type === NODE.DIRECTIVE && prop.name === "bind" && prop.exp) {
        const { source: expression, start: expressionStart } = prop.exp.loc;
        for (const match of expression.matchAll(STRING)) {
          const offset = expressionStart.offset + match.index;
          edit(offset, offset + match[0].length, found("expression", normalize(match[2]), match));
        }
      }
    }
    const content = node.children.filter((child) => !isSlot(child));
    const isText =
      content.some((child) => [NODE.TEXT, NODE.INTERPOLATION].includes(child.type) && normalize(plainText(child))) ||
      (content.length > 0 && content.every((child) => child.type !== NODE.ELEMENT || INLINE_TAGS.includes(child.tag)));
    if (isText) {
      const text = normalize(content.map(plainText).join(""));
      const start = content[0].loc.start.offset;
      const end = content.at(-1).loc.end.offset;
      const contiguous = !node.children.some(
        (child) => isSlot(child) && child.loc.start.offset > start && child.loc.end.offset < end,
      );
      const replacement = contiguous && text ? found("content", text, source.slice(start, end), content) : undefined;
      if (replacement !== undefined) {
        edit(start, end, replacement);
        node.children.filter(isSlot).forEach(walk);
        return;
      }
    }
    node.children.forEach(walk);
  };
  descriptor.template?.ast?.children.forEach(walk);
  for (const script of [descriptor.script, descriptor.scriptSetup]) {
    for (const match of script?.content.matchAll(STRING) ?? []) {
      const offset = script.loc.start.offset + match.index;
      edit(offset, offset + match[0].length, found("script", normalize(match[2]), match));
    }
  }
  return { edits, script: descriptor.script ?? descriptor.scriptSetup };
}

const quoted = (text) => `'${text.replace(/'/g, "\\'").replace(/"/g, "&quot;")}'`;

export function transform(source, texts) {
  const { edits, script } = findTexts(source, (kind, text, match) => {
    if (!Object.hasOwn(texts, text)) return undefined;
    const suggestion = texts[text];
    switch (kind) {
      case "attribute":
        return `:${match.name}="$newTexts ? ${quoted(suggestion)} : ${quoted(match.value.content)}"`;
      case "expression":
        return `($newTexts ? ${match[1] === "`" ? `\`${suggestion}\`` : quoted(suggestion)} : ${match[0]})`;
      case "content":
        return `<template v-if="$newTexts">${suggestion}</template><template v-else>${match}</template>`;
      default:
        return `(newTexts.value ? ${match[1] === "`" ? `\`${suggestion}\`` : JSON.stringify(suggestion)} : ${match[0]})`;
    }
  });
  if (script && edits.some(([start]) => start >= script.loc.start.offset && start < script.loc.end.offset)) {
    edits.push([
      script.loc.start.offset,
      script.loc.start.offset,
      `\nimport { newTexts } from ${JSON.stringify(controls)};`,
    ]);
  }
  return edits
    .sort((a, b) => b[0] - a[0])
    .reduce((result, [start, end, replacement]) => result.slice(0, start) + replacement + result.slice(end), source);
}

export default function textSuggestions() {
  const texts = JSON.parse(readFileSync(new URL("./texts.json", import.meta.url), "utf8"));
  return {
    name: "text-suggestions",
    enforce: "pre",
    transform(source, id) {
      if (id === `${root}main.js`) {
        return source.replace(
          'vApp.mount("#app");',
          `import { installTexts } from ${JSON.stringify(controls)};\ninstallTexts(vApp);\nvApp.mount("#app");`,
        );
      }
      if (!id.startsWith(root) || !id.endsWith(".vue")) return undefined;
      const file = id.slice(root.length);
      const result = texts[file] ? transform(source, texts[file]) : source;
      return file === "components/OpenwbPageNavbar.vue"
        ? result.replace('<div id="info-target" />', '<text-switch />\n    <div id="info-target" />')
        : result;
    },
  };
}
