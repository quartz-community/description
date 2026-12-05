import { describe, expect, it } from "vitest";
import type { ElementContent, Root } from "hast";
import { pageText } from "../src/text";

const t = (value: string): ElementContent => ({ type: "text", value });
const el = (tagName: string, ...children: ElementContent[]): ElementContent => ({
  type: "element",
  tagName,
  properties: {},
  children,
});
const root = (...children: ElementContent[]): Root => ({ type: "root", children });

describe("pageText", () => {
  it("separates the cells and rows of a raw HTML table", () => {
    const table = el(
      "table",
      el("tr", el("td", t("one")), el("td", t("two"))),
      el("tr", el("th", t("three")), el("td", el("strong", t("four")))),
    );
    expect(pageText(root(table))).toBe("one\ntwo\nthree\nfour");
  });

  it("breaks the line at <br> and around blocks next to inline text", () => {
    expect(pageText(root(el("p", t("one"), el("br"), t("two"))))).toBe("one\ntwo");
    expect(pageText(root(t("before"), el("div", t("inside")), t("after")))).toBe(
      "before\ninside\nafter",
    );
  });

  it("keeps inline elements joined, as on the page", () => {
    expect(
      pageText(root(el("p", el("strong", t("bold")), t("text H"), el("sub", t("2")), t("O")))),
    ).toBe("boldtext H2O");
  });

  it("adds nothing where Markdown's HTML has whitespace already", () => {
    const markdownTable = el(
      "table",
      t("\n"),
      el("tr", t("\n"), el("td", t("gamma")), t("\n"), el("td", t("delta")), t("\n")),
      t("\n"),
    );
    expect(pageText(root(el("p", t("one")), t("\n"), el("p", t("two")), markdownTable))).toBe(
      "one\ntwo\n\ngamma\ndelta\n\n",
    );
  });

  it("skips empty blocks without doubling the separator", () => {
    expect(pageText(root(el("p", t("one")), el("div"), el("p", t("two"))))).toBe("one\ntwo");
  });
});
