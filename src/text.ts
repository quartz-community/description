import type { Nodes } from "hast";

// Elements whose content a browser shows on its own line (or, for table cells, in its own
// cell), and `<br>`.
const BLOCK = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "br",
  "caption",
  "dd",
  "details",
  "div",
  "dl",
  "dt",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "summary",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
]);

const isBlock = (node: Nodes) => node.type === "element" && BLOCK.has(node.tagName);

/**
 * The page's text, as `hast-util-to-string` gives it (all text, nothing in between), except
 * that a line break separates a block element (paragraph, table cell, list item…) or `<br>`
 * from its neighbours where no whitespace does. Markdown's HTML has line breaks there already;
 * raw HTML such as `<td>one</td><td>two</td>` or `one<br>two` doesn't, and its words used to
 * run together in the search index ("onetwo"). Inline elements stay joined: `**bold**text`
 * is "boldtext", as in the page.
 */
export function pageText(node: Nodes): string {
  if (!("children" in node)) return "value" in node ? node.value : "";
  let out = "";
  let afterBlock = false;
  for (const child of node.children) {
    const text = pageText(child);
    const block = isBlock(child);
    if ((block || afterBlock) && text && out && !/\s$/.test(out) && !/^\s/.test(text)) {
      out += "\n";
    }
    out += text;
    if (block) afterBlock = true;
    else if (text) afterBlock = false;
  }
  return out;
}
