/** The parts of a `<gita>` card. `\n` in them is already a real line break. */
export interface Shloka {
  heading: string;
  shloka: string;
  meaning?: string;
}

const WIDTH = 1080;
const PAD = 90;
const FONT = '"Noto Sans Devanagari", "Noto Sans", system-ui, sans-serif';

/** Breaks the text into lines no wider than `max`, keeping the author's own line breaks. */
export function wrapLines(text: string, max: number, measure: (line: string) => number) {
  return text.split("\n").flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > max) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
    return lines;
  });
}

/** Draws the card, with the app's name, as a PNG. */
export function shlokaImage({ heading, shloka, meaning }: Shloka): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("No canvas"));

  const blocks = [
    { text: heading, size: 46, weight: 700, color: "#ff9933" },
    { text: shloka, size: 52, weight: 500, color: "#fff7ed" },
    { text: meaning ?? "", size: 36, weight: 400, color: "#d6c7b8" },
  ]
    .filter((block) => block.text)
    .map((block) => {
      const font = `${block.weight} ${block.size}px ${FONT}`;
      context.font = font;
      const lines = wrapLines(block.text, WIDTH - PAD * 2, (line) => context.measureText(line).width);
      return { ...block, font, lines, lineHeight: block.size * 1.6 };
    });

  const gap = 56;
  const text = blocks.reduce((sum, b) => sum + b.lines.length * b.lineHeight + gap, 0);
  canvas.width = WIDTH;
  canvas.height = Math.max(WIDTH, Math.ceil(text + PAD * 2 + 80));

  const background = context.createLinearGradient(0, 0, WIDTH, canvas.height);
  background.addColorStop(0, "#3a220f");
  background.addColorStop(1, "#140d08");
  context.fillStyle = background;
  context.fillRect(0, 0, WIDTH, canvas.height);
  context.fillStyle = "#ff9933";
  context.fillRect(0, 0, 14, canvas.height);

  context.textAlign = "center";
  context.textBaseline = "middle";
  let y = (canvas.height - 80 - text + gap) / 2;
  for (const block of blocks) {
    context.font = block.font;
    context.fillStyle = block.color;
    for (const line of block.lines) {
      context.fillText(line, WIDTH / 2, y + block.lineHeight / 2);
      y += block.lineHeight;
    }
    y += gap;
  }
  context.font = `600 32px ${FONT}`;
  context.fillStyle = "#ff9933";
  context.fillText("Sanatan AI · sanatan.shivam.click", WIDTH / 2, canvas.height - 60);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No image"))), "image/png"),
  );
}

/** Opens the system share sheet with the card, or saves it where there is none. */
export async function shareShloka(card: Shloka) {
  const file = new File([await shlokaImage(card)], "shloka.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as Error).name !== "AbortError") throw error;
    }
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
