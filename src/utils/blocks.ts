/**
 * Writes every `<gita>` and `<timeline>` block as one line inside a `<div>`, so Markdown passes it
 * to the browser's HTML parser whole. Streamdown adds blank lines inside a custom tag that spans
 * lines, and the model may glue a block to a sentence or indent it; either would break the block up.
 */
const TAGS = ["gita", "timeline"];

const isFence = (line: string) => line.startsWith("```") || line.startsWith("~~~");

/** Whether `at` is inside a fenced block or an inline code span. */
function inCode(markdown: string, at: number) {
  const lines = markdown.slice(0, at).split("\n");
  const current = lines.pop()!;
  let fence = "";
  for (const line of lines.map((l) => l.trimStart())) {
    if (!fence && isFence(line)) fence = line.slice(0, 3);
    else if (fence && line.startsWith(fence)) fence = "";
  }
  return fence !== "" || current.split("`").length % 2 === 0;
}

/** Joins the lines of a block. A line break that belongs to a text is kept as `&#10;`. */
const oneLine = (body: string) =>
  body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce((text, line) => text + (!text || text.endsWith(">") || line.startsWith("<") ? "" : "&#10;") + line, "");

function isolate(markdown: string, tag: string) {
  const open = `<${tag}>`;
  const close = `</${tag}>`;
  let out = "";
  let copied = 0;
  for (let at = markdown.indexOf(open); at >= 0; at = markdown.indexOf(open, Math.max(at + 1, copied))) {
    if (inCode(markdown, at)) continue;
    const start = at + open.length;
    const end = markdown.indexOf(close, start);
    const rest = markdown.slice(start).trimStart();
    // Never closed and no element inside: the reply only mentions the tag.
    if (end < 0 && rest && !rest.startsWith("<")) continue;
    const body = oneLine(markdown.slice(start, end < 0 ? markdown.length : end));
    out += `${markdown.slice(copied, at).trimEnd()}\n\n<div>${open}${body}${end < 0 ? "" : `${close}</div>`}\n\n`;
    copied = end < 0 ? markdown.length : end + close.length;
  }
  return (out + markdown.slice(copied).trimStart()).trim();
}

export const isolateBlocks = (markdown: string) => TAGS.reduce(isolate, markdown);
