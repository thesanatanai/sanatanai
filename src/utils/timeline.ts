/**
 * A `<timeline>` holds JSON, which Markdown and HTML parsing both damage: they drop the backslash
 * of `\"` (which cuts a string short), read `a<b` as a tag and split the block at blank lines.
 * So before rendering, its contents are turned into hex digits, which nothing rewrites, and are
 * turned back when the timeline is drawn.
 */

/** Code (left as it is), or a timeline that may still be arriving. */
const blocks = /(^[ \t]*(`{3,}|~{3,})[\s\S]*?(?:^[ \t]*\2|(?![\s\S]))|(`+)(?:(?!\n\n)[\s\S])*?\3)|<timeline\s*>((?:(?!<timeline\b)[\s\S])*?)(<\/timeline\s*>|(?![\s\S]))/gim;

const encode = (text: string) =>
  Array.from({ length: text.length }, (_, i) => text.charCodeAt(i).toString(16).padStart(4, "0")).join("");

export function protectTimelines(markdown: string) {
  return markdown.replace(blocks, (match, code, _fence, _tick, body: string, close: string, at: number) => {
    if (code !== undefined) return match;
    // Never closed and not JSON: the reply only mentions the tag.
    if (!close && !/^\s*(?:\[|`|<|$)/.test(body)) return match;
    // A closing tag that is only half written is not part of the JSON.
    const json = close ? body : body.replace(/<\/?[a-z]*$/i, "");
    // A block element cannot sit inside a paragraph, so it gets its own.
    const before = /(^|\n)[ \t]*$/.test(markdown.slice(0, at)) ? "" : "\n\n";
    const after = /^[ \t]*(\n|$)/.test(markdown.slice(at + match.length)) ? "" : "\n\n";
    return `${before}<timeline>${encode(json)}</timeline>${after}`;
  });
}

/** The JSON of a protected timeline, from what the renderer passes to the component. */
export function readTimeline(children: unknown): string {
  const hex = textOf(children).replace(/[^0-9a-f]/g, "");
  return (hex.match(/.{4}/g) ?? []).map((unit) => String.fromCharCode(parseInt(unit, 16))).join("");
}

/** While a reply streams in, its text is wrapped in elements that animate it. */
function textOf(node: unknown): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(textOf).join("");
  return textOf((node as { props?: { children?: unknown } } | null | undefined)?.props?.children ?? "");
}
