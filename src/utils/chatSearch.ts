/** Finds text in the messages shown on the page, without changing their DOM. */

// Not on screen as text: diagrams, and the MathML copy KaTeX keeps for screen readers.
const HIDDEN = "svg, style, script, .katex-mathml";
const BLOCKS = "p, li, td, th, pre, h1, h2, h3, h4, h5, h6, div, blockquote";

/** Lower case, one character for one, so offsets still point into the original text. */
const fold = (text: string) =>
  Array.from(text, (c) => {
    const low = c.toLowerCase();
    return low.length === c.length ? low : c;
  }).join("");

/** One range per match under `root`, top to bottom. A match may run across formatting, such as bold. */
export function findMatches(root: ParentNode, query: string): Range[] {
  const needle = fold(query);
  if (!needle.trim()) return [];
  const matches: Range[] = [];

  root.querySelectorAll(".message-text").forEach((message) => {
    const walker = document.createTreeWalker(message, NodeFilter.SHOW_TEXT);
    const parts: { node: Text; start: number }[] = [];
    let text = "";
    let block: Element | null = null;

    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      if (node.parentElement?.closest(HIDDEN)) continue;
      const parent = node.parentElement?.closest(BLOCKS) ?? message;
      // Keeps the end of one paragraph from matching together with the start of the next.
      if (block && parent !== block) text += "\n";
      block = parent;
      parts.push({ node, start: text.length });
      text += node.data;
    }

    const haystack = fold(text);
    let part = 0;
    for (let at = haystack.indexOf(needle); at >= 0; at = haystack.indexOf(needle, at + needle.length)) {
      const end = at + needle.length;
      while (part + 1 < parts.length && parts[part + 1].start <= at) part++;
      let last = part;
      while (last + 1 < parts.length && parts[last + 1].start < end) last++;
      const range = document.createRange();
      range.setStart(parts[part].node, at - parts[part].start);
      range.setEnd(parts[last].node, end - parts[last].start);
      matches.push(range);
    }
  });

  return matches;
}
